/* ============================================================
   gestao.js — o que o dono usava no SMB Store, dentro do painel:
   • Clientes (rápido: só nome e WhatsApp quando precisar) com histórico e quanto deve
   • Carnê / contas a receber: parcelas, receber, recibo, cobrança no WhatsApp
   • Caixa: abertura, despesas, sangria, suprimento, fechamento e fluxo do mês
   • Entrada de mercadoria (compras): bipa e soma no estoque
   ============================================================ */
import { poePriv, apaga } from './privado.js?v=1';
import { clientesPlanilha } from './clientes-planilha.js?v=1';
import { toast, confirmDialog, openSheet, icon } from './ui.js';
import { imprimeHtml, cupomHtml, noPrograma } from './imprimir.js?v=16';
import { ENVIA } from './fila.js?v=2';
import { numVenda, imprimeCupom, cancelarVenda, partesPag, comFila, fazOuGuarda, filaDe, marcaFila, baixaAqui } from './codigos.js?v=27';
import { initNotaFoto, entradaPorFoto } from './notafoto.js?v=11';

const pl = (n, s, p) => (+n === 1 ? '1 ' + s : (+n || 0) + ' ' + (p || s + 's'));
let D = null;
const G = { clientes: [], carnes: [], mov: [], vendasDia: [], dia: '', unsubs: [], mes: null, per: 'dia', ano: 0, cache: {} };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const hoje = () => ymd(new Date());
const dBr = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const telFmt = t => { const n = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : t || ''; };
const waLink = (tel, msg) => { let n = String(tel || '').replace(/\D/g, ''); if (n && n.length <= 11) n = '55' + n; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg); };
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const FORMAS = { dinheiro: 'Dinheiro', pix: 'Pix', debito: 'Cartão de débito', credito: 'Cartão de crédito' };
const FORMA_TXT = { ...FORMAS, boleto: 'Boleto Asaas', pixasaas: 'Pix (Asaas)', asaas: 'Asaas' };
const CAT_DESP = ['Fornecedor', 'Aluguel', 'Energia / água', 'Internet / telefone', 'Embalagens', 'Funcionário', 'Retirada do dono', 'Outros'];
const addDias = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const addMes = (s, n) => { const d = new Date(s + 'T12:00:00'), dia = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(dia, ult)); return ymd(d); };
const r2 = v => Math.round(v * 100) / 100;

/* ---------------------------------------------------------------- */
/* Clientes                                                           */
/* ---------------------------------------------------------------- */
export const clientes = () => G.clientes;
export const devendo = id => G.carnes.filter(c => c.clienteId === id && c.status === 'aberto').reduce((a, c) => a + (c.parcelas || []).filter(p => !p.pago).reduce((s, p) => s + (+p.valor || 0), 0), 0);
const atrasadas = id => G.carnes.filter(c => (!id || c.clienteId === id) && c.status === 'aberto').flatMap(c => (c.parcelas || []).filter(p => !p.pago && p.venc < hoje()).map(p => ({ ...p, carne: c })));

/* Escolher cliente (na venda): busca rápida ou cadastro só com nome e WhatsApp */
export const clientePorId = id => G.clientes.find(c => c.id === id) || null;
export function escolherCliente(cb, { obrigaTel = false, obrigaCpf = false } = {}) {
  openSheet({ title: 'Cliente', build(body, { close }) {
    body.innerHTML = `<input id="ecBusca" placeholder="Nome ou WhatsApp" autocomplete="off"><div id="ecLista" class="cd-lista"></div>
      <p class="sec">Cliente novo</p><div class="ec-novo"><input id="ecNome" placeholder="Nome" maxlength="60" autocomplete="off"><input id="ecTel" placeholder="WhatsApp (com DDD)" inputmode="tel" maxlength="20" autocomplete="off">${obrigaCpf ? '<input id="ecCpf" placeholder="CPF (obrigatório no carnê)" inputmode="numeric" maxlength="18" autocomplete="off">' : ''}<button type="button" class="primary" id="ecSalvar">Usar</button></div>`;
    const busca = body.querySelector('#ecBusca'), lista = body.querySelector('#ecLista');
    const pinta = () => {
      const t = norm(busca.value), dig = busca.value.replace(/\D/g, '');
      const cs = G.clientes.filter(c => !t || norm(c.nome).includes(t) || (dig.length >= 3 && String(c.telefone || '').replace(/\D/g, '').includes(dig))).slice(0, 25);
      lista.innerHTML = cs.map(c => { const dv = devendo(c.id); return `<button type="button" class="cd-p" data-id="${esc(c.id)}"><i class="ec-av">${esc((c.nome || '?').trim()[0] || '?')}</i><span><b>${esc(c.nome)}</b><small>${esc(telFmt(c.telefone))}${dv ? ` · <em class="dev">deve ${brl(dv)}</em>` : ''}${c.bloqueado ? ' · <em class="dev">carnê bloqueado</em>' : ''}${obrigaCpf && !temCpf(c) ? ' · <em class="dev">sem CPF</em>' : ''}</small></span></button>`; }).join('') || (t ? '<p class="hint">Ninguém com esse nome. Cadastre embaixo.</p>' : '');
      if (t && !/\d/.test(t)) body.querySelector('#ecNome').value = busca.value.trim().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
      if (dig.length >= 8) body.querySelector('#ecTel').value = busca.value.trim();
    };
    busca.oninput = pinta; pinta(); setTimeout(() => busca.focus(), 60);
    lista.onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const c = G.clientes.find(x => x.id === b.dataset.id); close(); if (obrigaCpf && !temCpf(c)) return pedeCpf(c, cb); cb(c); };
    body.querySelector('#ecSalvar').onclick = async () => {
      const nome = body.querySelector('#ecNome').value.trim(), tel = body.querySelector('#ecTel').value.replace(/\D/g, '');
      if (nome.length < 2) return toast('Escreva o nome do cliente.', { type: 'error' });
      if (obrigaTel && tel.length < 10) return toast('No carnê, coloque o WhatsApp com DDD pra poder cobrar.', { type: 'error' });
      let extra;
      if (obrigaCpf) { const v = body.querySelector('#ecCpf').value, erro = erroCpf(v); if (erro) { body.querySelector('#ecCpf').focus(); return toast(erro, { type: 'error', duration: 7000 }); } extra = { cpf: cpfFmt(v) }; }
      const c = await salvaCliente({ nome, telefone: tel, extra });
      if (c) { close(); cb(c); }
    };
  } });
}
/* venda a prazo só com CPF (ou CNPJ) válido no cadastro */
export const temCpf = c => { const a = c && (G.clientes.find(x => x.id === c.id) || c); return !!(a && soDig(a.cpf) && docValido(a.cpf)); };
function erroCpf(v, id) {
  if (!soDig(v)) return 'Venda a prazo só com CPF. Digite o CPF do cliente.';
  if (!docValido(v)) return 'Esse CPF não confere. Confira os números.';
  const o = G.clientes.find(x => x.id !== id && soDig(x.cpf) === soDig(v));
  return o ? `Esse CPF já está no cadastro de ${o.nome}. Escolha esse cliente na lista.` : '';
}
export function pedeCpf(c, cb) {
  const a = G.clientes.find(x => x.id === c.id) || c;
  openSheet({ title: 'CPF para vender a prazo', build(body, { close }) {
    body.innerHTML = `<p class="hint"><b>${esc(a.nome)}</b> está sem CPF no cadastro. No carnê ele é obrigatório e fica guardado para as próximas vendas.</p><div class="ec-novo"><input id="pcCpf" placeholder="000.000.000-00" aria-label="CPF ou CNPJ" inputmode="numeric" maxlength="18" autocomplete="off"><button type="button" class="primary" id="pcOk">Salvar CPF</button></div>`;
    const i = body.querySelector('#pcCpf'), ok = body.querySelector('#pcOk'); setTimeout(() => i.focus(), 60);
    i.onblur = () => { i.value = cpfFmt(i.value); }; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok.click(); } };
    ok.onclick = async () => {
      const erro = erroCpf(i.value, a.id); if (erro) { i.focus(); return toast(erro, { type: 'error', duration: 7000 }); }
      ok.disabled = true; const cpf = cpfFmt(i.value), n = await salvaCliente({ nome: a.nome, telefone: a.telefone, extra: { cpf } }, a.id); ok.disabled = false;
      if (n) { const g = G.clientes.find(x => x.id === a.id); if (g) g.cpf = cpf; close(); toast('CPF salvo.', { type: 'success' }); cb({ ...a, ...n, cpf }); }
    };
  } });
}
async function salvaCliente(dados, id) {
  const { doc, collection, setDoc } = D.fs;
  const ref = id ? doc(D.db, 'clientes', id) : doc(collection(D.db, 'clientes'));
  const c = { nome: dados.nome, telefone: dados.telefone || '', ...(dados.nascimento ? { nascimento: dados.nascimento, mmdd: dados.nascimento.slice(5) } : {}), ...(dados.extra || {}), ...(id ? {} : { criadoEm: new Date().toISOString(), origem: 'painel' }) };
  try { await setDoc(ref, c, { merge: true }); const atual = { id: ref.id, ...(G.clientes.find(x => x.id === ref.id) || {}), ...c }; if (!id) G.clientes.unshift(atual); return atual; }
  catch (e) { console.error(e); toast('Não consegui salvar o cliente. Confira a internet.', { type: 'error' }); return null; }
}

/* ---------------------------------------------------------------- */
/* Carnê                                                               */
/* ---------------------------------------------------------------- */
export function montaParcelas(valor, n, primeiro) {
  const base = Math.floor(valor / n * 100) / 100, out = [];
  for (let i = 0; i < n; i++) out.push({ n: i + 1, valor: i === n - 1 ? r2(valor - base * (n - 1)) : base, venc: addMes(primeiro, i), pago: false });
  return out;
}
export const venc30 = () => addDias(hoje(), 30);
async function receberParcela(carne, n, forma) {
  const p = (carne.parcelas || []).find(x => x.n === n); if (!p || p.pago) throw new Error('já paga');
  const boleto = p.asaas && p.asaas.id && !['DELETED', 'REFUNDED'].includes(p.asaas.status) ? p.asaas.id : '';
  if (boleto && !window.bcAsaas) throw new Error('Essa parcela tem boleto no Asaas e o painel não conseguiu falar com ele. Atualize a página.');
  const item = { id: D.fs.doc(D.fs.collection(D.db, 'caixa')).id, tipo: 'parcela', em: new Date().toISOString(), data: hoje(), carneId: carne.id, clienteId: carne.clienteId, clienteNome: carne.clienteNome, n, de: carne.parcelas.length, valor: +p.valor, forma, boleto, por: D.email() };
  const { espera, r } = await fazOuGuarda(item);
  return espera ? { ...p, pago: true, pagoEm: item.em, forma, espera: true } : r;
}
const descParcela = x => `Carnê ${x.clienteNome} · parcela ${x.n}/${x.de}`;
/* Recebeu no balcão. Pode ter sido sem internet: se nesse meio-tempo a parcela foi paga por outro caminho, o dinheiro entra no caixa do mesmo jeito, marcado para conferir */
ENVIA.parcela = async item => {
  const { runTransaction, doc } = D.fs, ref = doc(D.db, 'carnes', item.carneId), mref = doc(D.db, 'caixa', item.id); let rec = null, repetida = false;
  if (item.boleto && !item.baixou) {
    if (!window.bcAsaas) throw new Error('Asaas ainda não abriu');
    const b = await window.bcAsaas.baixa(item.boleto); // o Asaas para de cobrar; se já foi paga lá, não deixa receber duas vezes
    if (b.jaPaga && b.status !== 'RECEIVED_IN_CASH') { window.bcAsaas.sincronizar(true); if (!item.depois) throw Object.assign(new Error('Essa parcela já foi paga pelo boleto do Asaas. Atualizando…'), { jaPaga: true }); repetida = true; }
    else { item.baixou = true; marcaFila(item.id, { baixou: true }); }
  }
  await runTransaction(D.db, async tx => {
    const ja = await tx.get(mref), s = await tx.get(ref); if (!s.exists()) throw new Error('carnê não existe');
    const c = s.data(), ps = (c.parcelas || []).map(p => ({ ...p })), p = ps.find(x => x.n === item.n); rec = { ...p }; if (ja.exists()) return; // a tentativa anterior já tinha entrado
    const mov = { tipo: 'recebimento', data: item.data, em: item.em, valor: item.valor, forma: item.forma, desc: descParcela(item), carneId: item.carneId, clienteId: item.clienteId, por: item.por };
    if (!p || p.pago || repetida) { if (!item.depois) throw new Error('já paga'); repetida = true; return void tx.set(mref, { ...mov, desc: mov.desc + ' · esta parcela já estava paga, confira com o cliente', conferir: true }); }
    p.pago = true; p.pagoEm = item.em; p.forma = item.forma; if (item.baixou && p.asaas) p.asaas = { ...p.asaas, status: 'RECEIVED_IN_CASH' }; rec = { ...p };
    const quitado = ps.every(x => x.pago);
    tx.update(ref, { parcelas: ps, ...(c.status === 'cancelado' ? {} : { status: quitado ? 'quitado' : 'aberto' }), ...(quitado ? { quitadoEm: item.em } : {}) });
    tx.set(mref, mov);
  });
  if (repetida) toast(`${item.clienteNome}: a parcela ${item.n} já estava paga. O valor recebido sem internet está no Caixa para você conferir.`, { type: 'info', duration: 15000 });
  return rec;
};
ENVIA.entrada = async item => {
  const { runTransaction, doc } = D.fs, cref = doc(D.db, 'compras', item.id);
  await runTransaction(D.db, async tx => {
    if ((await tx.get(cref)).exists()) return; // a tentativa anterior já tinha entrado
    const ids = [...new Set(item.linhas.map(l => l.pid))], snaps = {};
    for (const id of ids) snaps[id] = await tx.get(doc(D.db, 'products', id));
    for (const id of ids) {
      const s = snaps[id]; if (!s.exists()) continue;
      const p = s.data(), variants = { ...(p.variants || {}) }; let stock = +p.stock || 0; const custo = item.linhas.find(l => l.pid === id && l.custo > 0)?.custo;
      item.linhas.filter(l => l.pid === id).forEach(l => { if (l.key === '_' || !Object.keys(variants).length) stock += l.qtd; else variants[l.key] = (+variants[l.key] || 0) + l.qtd; });
      if (Object.keys(variants).length) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
      tx.update(doc(D.db, 'products', id), { variants, stock, ...(custo ? apaga('custo') : {}), updatedAt: new Date().toISOString() });
      if (custo) poePriv(tx, id, { custo });
    }
    tx.set(cref, { fornecedor: item.forn, itens: item.linhas, total: item.total, data: item.data, em: item.em, por: item.por });
    if (item.pago && item.total > 0) tx.set(doc(D.db, 'caixa', 'c_' + item.id), despEntrada(item));
  });
};
const despEntrada = x => ({ tipo: 'despesa', categoria: 'Fornecedor', forma: 'dinheiro', valor: x.total, desc: 'Mercadoria' + (x.forn ? ' · ' + x.forn : ''), data: x.data, em: x.em, compraId: x.id, por: x.por });
/* o que ainda espera a internet já aparece nos carnês e no Caixa */
function carnesComFila(l) {
  const canc = new Set(filaDe('cancela').map(x => x.carneId).filter(Boolean)), rec = filaDe('parcela');
  return [...l, ...filaDe('venda').filter(x => x.carne && !l.some(c => c.id === x.carne.id)).map(x => ({ id: x.carne.id, ...x.carne.data, espera: true }))].filter(c => !canc.has(c.id)).map(c => {
    const r = rec.filter(x => x.carneId === c.id); if (!r.length) return c;
    const parcelas = c.parcelas.map(p => { const x = !p.pago && r.find(y => y.n === p.n); return x ? { ...p, pago: true, pagoEm: x.em, forma: x.forma, espera: true } : p; });
    return { ...c, parcelas, status: parcelas.every(p => p.pago) ? 'quitado' : c.status };
  });
}
const movComFila = (l, dia) => [...l, ...filaDe('parcela').filter(x => x.data === dia && !l.some(m => m.id === x.id)).map(x => ({ id: x.id, tipo: 'recebimento', data: x.data, em: x.em, valor: x.valor, forma: x.forma, desc: descParcela(x), espera: true })),
  ...filaDe('entrada').filter(x => x.pago && x.total > 0 && x.data === dia && !l.some(m => m.id === 'c_' + x.id)).map(x => ({ id: 'c_' + x.id, ...despEntrada(x), espera: true }))];
const numDoc = c => +c?.numero > 0 ? String(c.numero).padStart(6, '0') : '';
export function imprimeCarne(c) {
  const ps = c.parcelas || [];
  janela('Carnê', `${cab()}<div class="c b">CARNÊ DE PAGAMENTO</div><div class="c">${esc(c.clienteNome)}${c.telefone ? ' · ' + esc(telFmt(c.telefone)) : ''}</div><div class="c">Compra de ${dBr(c.data)} · total ${brl(c.total)}${c.entrada ? ` · entrada ${brl(c.entrada)}` : ''}</div>${c.numero ? `<div class="c">Venda nº ${numDoc(c)}</div>` : ''}<hr>
    ${ps.map(p => `<div class="pc"><div class="l"><span>Parcela ${p.n}/${ps.length}</span><span class="g">${brl(p.valor)}</span></div><div class="l"><span>Vence</span><span>${dBr(p.venc)}</span></div>${p.asaas && p.asaas.linha && !p.pago ? `<div class="p" style="overflow-wrap:anywhere">Boleto: ${esc(p.asaas.linha)}</div>` : ''}${p.pago ? `<div class="l"><span>PAGO</span><span>${dBr(ymd(new Date(p.pagoEm)))}</span></div>` : '<div style="margin-top:2mm">Pago em ____/____/______</div><div style="margin-top:3mm">Ass. ________________</div>'}</div>`).join('')}
    <hr><div class="c">Pague em dia e continue comprando no carnê.</div><div class="c p">Não é documento fiscal</div>`);
}
/* ---------- Impressões do carnê (como no SMB Store): escolha, carnê A4, capa A4 e nota promissória ---------- */
const EXT_UN = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const EXT_DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const EXT_CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
function ate999(n) {
  if (n === 100) return 'cem'; const c = Math.floor(n / 100), r = n % 100, p = [];
  if (c) p.push(EXT_CT[c]); if (r) p.push(r < 20 ? EXT_UN[r] : EXT_DZ[Math.floor(r / 10)] + (r % 10 ? ' e ' + EXT_UN[r % 10] : ''));
  return p.join(' e ');
}
function inteiroExtenso(n) {
  if (!n) return 'zero'; const mi = Math.floor(n / 1e6), mil = Math.floor(n % 1e6 / 1000), r = n % 1000, p = [];
  if (mi) p.push(mi === 1 ? 'um milhão' : ate999(mi) + ' milhões');
  if (mil) p.push(mil === 1 ? 'mil' : ate999(mil) + ' mil');
  if (r) p.push(ate999(r));
  return p.length > 1 && (r < 100 || r % 100 === 0) && r ? p.slice(0, -1).join(' ') + ' e ' + p[p.length - 1] : p.join(' ');
}
export function valorExtenso(v) {
  const t = Math.round((+v || 0) * 100), re = Math.floor(t / 100), ce = t % 100, p = [];
  if (re) p.push(inteiroExtenso(re) + (re === 1 ? ' real' : (re % 1e6 === 0 ? ' de reais' : ' reais')));
  if (ce) p.push(inteiroExtenso(ce) + (ce === 1 ? ' centavo' : ' centavos'));
  return p.join(' e ') || 'zero reais';
}
const MESES_EXT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataExtenso = iso => { const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number); return `${d === 1 ? 'Ao 1º dia' : 'Aos ' + d + ' dias'} do mês de ${MESES_EXT[m - 1]} do ano de ${inteiroExtenso(a)}`; };
function lojaInfo() {
  const v = id => (document.getElementById(id)?.value || '').trim();
  return { nome: v('razaoSocial') || D.C.name || '', fantasia: D.C.name || '', doc: v('documento'), end: v('address') || D.C.defaults?.address || '', zap: v('whatsapp') || D.C.defaults?.whatsapp || '' };
}
function cliInfo(c) {
  const x = G.clientes.find(y => y.id === c.clienteId) || {};
  const end = [x.endereco, x.numero].filter(Boolean).join(', ') + (x.complemento ? ' – ' + x.complemento : '');
  return { nome: x.nome || c.clienteNome || '', cpf: x.cpf ? cpfFmt(x.cpf) : '', end: end || '', bairro: x.bairro || '', cidade: [x.cidade, x.uf].filter(Boolean).join(' – '), tel: x.telefone || c.telefone || '' };
}
function a4Html(titulo, corpo) {
  const css = `@page{size:A4;margin:10mm}*{box-sizing:border-box;margin:0;padding:0;color:#000}body{font:12px/1.35 Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .pg{page-break-after:always}.pg:last-child{page-break-after:auto}
    .np{border:2px solid #000;padding:4mm 6mm;margin-bottom:5mm;page-break-inside:avoid;position:relative;height:84mm;overflow:hidden}
    .np h2{font:800 17px Arial;letter-spacing:.08em;text-align:center;margin-bottom:3mm}
    .np .top{display:flex;justify-content:space-between;gap:4mm;margin-bottom:3mm}.np .bx{border:1.5px solid #000;padding:1.5mm 3mm;font-weight:700;font-size:13px}.np .bx small{display:block;font-weight:400;font-size:9px;text-transform:uppercase;letter-spacing:.05em}
    .np .txt{font-size:13px;line-height:1.55}.np .ext{font-weight:800;text-transform:uppercase}
    .np .dados{display:grid;grid-template-columns:auto 1fr;gap:1mm 3mm;margin-top:3mm;font-size:12px}.np .dados b{font-weight:700}
    .np .ass{display:flex;justify-content:space-between;align-items:flex-end;margin-top:7mm;gap:8mm}.np .ass .l{flex:1;border-top:1px solid #000;text-align:center;padding-top:1mm;font-weight:700}
    .corte{border-top:1px dashed #000;margin:-2.5mm 0 2.5mm;height:0}
    .fc{border:1.5px solid #000;height:66mm;margin-bottom:3mm;break-inside:avoid;display:grid;grid-template-columns:50mm 1fr;overflow:hidden}.fc small{display:block;font-size:8px;line-height:1.2;color:#333}
    .fc .li{border-bottom:1px solid #000;padding:.8mm 1.6mm;min-height:7.6mm;font-size:11px}.fc .li b{font-size:13px}.fc .li .v{font-size:15px;font-weight:800;text-align:right;display:block}.fc .li:last-child{border-bottom:0}
    .fc .cv{border-right:1.5px dashed #000;display:flex;flex-direction:column}.fc .cv .li:last-child{flex:1}.fc .dir{display:grid;grid-template-columns:1fr 40mm}.fc .m{border-right:1px solid #000;display:flex;flex-direction:column}.fc .m .li:last-child{flex:1}
    .fc .d2{display:grid;grid-template-columns:1fr 1fr}.fc .d3{display:grid;grid-template-columns:1fr 1fr 1fr}.fc .d2>.li,.fc .d3>.li{border-bottom:1px solid #000}.fc .d2>.li+.li,.fc .d3>.li+.li{border-left:1px solid #000}
    .cp{border:1.5px solid #000;height:66mm;margin-bottom:3mm;break-inside:avoid;padding:5mm 6mm;display:grid;grid-template-columns:44mm 1fr;gap:6mm;align-items:center}.cp img{width:44mm;height:44mm;object-fit:contain;border-radius:3mm}.cp h1{font:800 26px Arial,sans-serif;margin-bottom:2mm}.cp p{font-size:13px;line-height:1.45}.cp .cl{border-top:1.5px solid #000;margin-top:2.5mm;padding-top:2mm;font-size:13px;line-height:1.45}`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${titulo}</title><style>${css}</style></head><body>${corpo}</body></html>`;
}
function promissoriaA4(c, ps) {
  const L = lojaInfo(), K = cliInfo(c), N = (c.parcelas || []).length, emi = c.data || hoje();
  const uma = p => `<div class="np"><h2>NOTA PROMISSÓRIA</h2>
    <div class="top"><div class="bx"><small>Nº parcela</small>${p.n}/${N}</div><div class="bx"><small>Vencimento</small>${dBr(p.venc)}</div><div class="bx"><small>Valor</small>${brl(p.valor)}</div></div>
    <p class="txt">${dataExtenso(p.venc)}, pagarei(emos) por esta única via de NOTA PROMISSÓRIA a <b>${esc(L.nome)}</b>${L.doc ? ` – CPF/CNPJ ${esc(L.doc)}` : ''} ou à sua ordem a quantia de <span class="ext">*** ${esc(valorExtenso(p.valor))} ***</span> em moeda corrente nacional.</p>
    <div class="dados"><b>Pagável em:</b><span>${esc(L.end || L.fantasia)}</span><b>Emitente:</b><span>${esc(K.nome)}</span><b>CPF/CNPJ:</b><span>${esc(K.cpf || '________________________')}</span><b>Endereço:</b><span>${esc(K.end || '________________________________________')}</span><b>Bairro / Cidade:</b><span>${esc([K.bairro, K.cidade].filter(Boolean).join(' · ') || '________________________')}</span></div>
    <div class="ass"><span>Emissão: ${dBr(emi)}</span><div class="l">${esc(K.nome)}</div></div></div>`;
  return a4Html('Promissória', ps.map((p, i) => uma(p) + (i % 3 !== 2 && i < ps.length - 1 ? '<div class="corte"></div>' : '')).join(''));
}
function promissoria80(c, ps) {
  const L = lojaInfo(), K = cliInfo(c), N = (c.parcelas || []).length;
  return cupomHtml('Promissória', ps.map(p => `<div class="c gg">NOTA PROMISSÓRIA</div><div class="l"><span>Parcela</span><span class="b">${p.n}/${N}</span></div><div class="l"><span>Vencimento</span><span class="b">${dBr(p.venc)}</span></div><div class="l"><span>Valor</span><span class="g">${brl(p.valor)}</span></div><hr>
    <div>${dataExtenso(p.venc)}, pagarei(emos) por esta única via de NOTA PROMISSÓRIA a <b>${esc(L.nome)}</b>${L.doc ? ` – CPF/CNPJ ${esc(L.doc)}` : ''} ou à sua ordem a quantia de <b>*** ${esc(valorExtenso(p.valor).toUpperCase())} ***</b> em moeda corrente nacional.</div><hr>
    <div><b>Emitente:</b> ${esc(K.nome)}</div><div><b>CPF:</b> ${esc(K.cpf || '______________')}</div><div><b>End.:</b> ${esc(K.end || '______________')}</div>${K.bairro ? `<div><b>Bairro:</b> ${esc(K.bairro)}</div>` : ''}
    <div style="margin-top:9mm;border-top:1px solid #000" class="c">Assinatura do emitente</div><div class="c p">Emissão ${dBr(c.data || hoje())}</div><hr class="f"><div style="height:6mm"></div>`).join(''));
}
/* folheto de cada parcela, no modelo do SMB: canhoto da loja à esquerda e via do cliente à direita (4 por folha A4) */
function folhetos(c) {
  const L = lojaInfo(), K = cliInfo(c), ps = c.parcelas || [], N = ps.length, num = numDoc(c);
  const li = (t, v, cl = '') => `<div class="li"><small>${t}</small>${v ? `<span class="${cl}">${v}</span>` : ''}</div>`;
  return ps.map(p => { const val = `<span class="v">${brl(p.valor)}</span>`, venc = `<b>${dBr(p.venc)}</b>`, pago = p.pago ? `<b>${dBr(ymd(new Date(p.pagoEm)))}</b>` : '';
    return `<div class="fc"><div class="cv"><div class="d2">${li('Parcela', `<b>${p.n}/${N}</b>`)}${li('Vencimento', venc)}</div>${li('(=) Valor da parcela', val)}${li('(+) Multa / juros', '')}${li('(=) Valor cobrado', '')}<div class="d2">${li('Nº da venda', num)}${li('Pago em', pago)}</div>${li('Cliente', `<b>${esc(K.nome)}</b>`)}</div>
      <div class="dir"><div class="m">${li('Local de pagamento', `<b>${esc(L.fantasia)}</b>${L.end ? ' · ' + esc(L.end) : ''}`)}<div class="d3">${li('Data da compra', dBr(c.data))}${li('Nº da venda', num)}${li('Total da compra', brl(c.total))}</div>${li('Cliente', `<b>${esc(K.nome)}</b>${K.cpf ? ' · CPF ' + esc(K.cpf) : ''}`)}${K.end ? li('Endereço', esc([K.end, K.bairro, K.cidade].filter(Boolean).join(' · '))) : ''}${p.asaas && p.asaas.linha && !p.pago ? li('Boleto (linha digitável)', esc(p.asaas.linha)) : ''}${li('Recebido por', '')}</div>
      <div><div class="d2">${li('Parcela', `<b>${p.n}/${N}</b>`)}${li('Vencimento', dBr(p.venc))}</div>${li('(=) Valor da parcela', val)}${li('(−) Desconto', '')}${li('(+) Multa / juros', '')}${li('(=) Valor cobrado', '')}${li('Pago em', pago)}</div></div></div>`; }).join('');
}
function capa(c) {
  const L = lojaInfo(), K = cliInfo(c), ps = c.parcelas || [];
  return `<div class="cp"><img src="${new URL('./icon-512.png', location.href).href}" alt=""><div><h1>Carnê de Pagamento</h1><p><b>${esc(L.fantasia)}</b>${L.end ? '<br>' + esc(L.end) : ''}${L.zap ? '<br>Fone: ' + esc(telFmt(L.zap)) : ''}</p>
    <div class="cl"><b>${esc(K.nome)}</b><br>Compra de ${dBr(c.data)}${numDoc(c) ? ' · venda nº ' + numDoc(c) : ''}<br>Total ${brl(c.total)}${c.entrada ? ` · entrada ${brl(c.entrada)}` : ''} · ${pl(ps.length, 'parcela')}</div></div></div>`;
}
const carneA4 = c => a4Html('Carnê', folhetos(c));
const capaA4 = c => a4Html('Capa do carnê', capa(c));
const completoA4 = c => a4Html('Carnê completo', capa(c) + folhetos(c));
export function imprimirCarneOpcoes(c, venda) {
  if (!c) return;
  const abertas = (c.parcelas || []).filter(p => !p.pago), ps = abertas.length ? abertas : (c.parcelas || []), K = cliInfo(c), prog = noPrograma();
  const bt = (q, t, s) => `<button type="button" class="imp-b" data-q="${q}">${icon('printer', 22)}<b>${t}</b><small>${s}</small></button>`;
  openSheet({ title: venda ? 'Venda feita. O que imprimir?' : 'Imprimir carnê', build(body) {
    body.innerHTML = `<p class="hint">${esc(K.nome)} · ${pl((c.parcelas || []).length, 'parcela')}${K.cpf ? '' : ' · <b>sem CPF no cadastro</b> (a promissória sai com o espaço em branco)'}</p>
      <p class="ec-g">Impressora pequena (cupom)</p>${prog ? '' : '<p class="hint">Na tela que abrir, em Impressora, escolha a pequena (HPRT).</p>'}<div class="imp-g">${c.vendaId || venda ? bt('cupom', 'Cupom da venda', 'Peças, total e parcelas') : ''}${bt('c80', 'Carnê', 'Todas as parcelas')}${bt('p80', 'Promissória', 'Uma por parcela')}</div>
      <p class="ec-g">Folha A4</p>${prog ? '' : '<p class="hint">Na tela que abrir, em Impressora, escolha a EPSON.</p>'}<div class="imp-g">${bt('tudo', 'Carnê completo', 'Capa e parcelas juntas')}${bt('ca4', 'Só as parcelas', '4 por folha')}${bt('capa', 'Só a capa', 'Mesmo tamanho do carnê')}${bt('pa4', 'Promissória', '3 por folha, com linha de corte')}</div>`;
    body.onclick = async e => {
      const b = e.target.closest('[data-q]'); if (!b || b.disabled) return; const q = b.dataset.q;
      if (q === 'cupom') {
        b.disabled = true;
        try { let v = venda; if (!v) { const s = await D.fs.getDoc(D.fs.doc(D.db, 'vendas', c.vendaId)); if (!s.exists()) throw new Error('venda não achada'); v = { id: s.id, ...s.data() }; } imprimeCupom({ ...v, parcelas: c.parcelas }); }
        catch (err) { console.error(err); toast('Não achei essa venda. Confira a internet.', { type: 'error' }); }
        b.disabled = false; return;
      }
      if (q === 'c80') imprimeCarne(c); else if (q === 'p80') imprimeHtml(promissoria80(c, ps)); else imprimeHtml(q === 'tudo' ? completoA4(c) : q === 'ca4' ? carneA4(c) : q === 'pa4' ? promissoriaA4(c, ps) : capaA4(c));
    };
  } });
}
function imprimeRecibo(c, p) {
  janela('Recibo', `${cab()}<div class="c b">RECIBO</div><div class="c">${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><hr>
    <div>Recebi de <b>${esc(c.clienteNome)}</b> o valor de</div><div class="c g">${brl(p.valor)}</div><div>referente à parcela ${p.n}/${(c.parcelas || []).length} do carnê da compra de ${dBr(c.data)} (${FORMAS[p.forma] || p.forma}).</div>
    <hr><div class="l"><span>Ainda falta</span><span class="b">${brl((c.parcelas || []).filter(x => !x.pago && x.n !== p.n).reduce((a, x) => a + (+x.valor || 0), 0))}</span></div><hr><div class="c">${esc(D.C.name)}</div>`);
}
function cobrar(c, parcelas) {
  const total = parcelas.reduce((a, p) => a + (+p.valor || 0), 0), cli = G.clientes.find(x => x.id === c.clienteId) || {};
  const msg = `Olá, ${String(c.clienteNome || '').split(' ')[0]}! Tudo bem? Aqui é da ${D.C.name} 😊\nPassando pra lembrar ${parcelas.length > 1 ? 'das parcelas do seu carnê' : 'da parcela do seu carnê'}: ${parcelas.map(p => `${p.n}ª (${dBr(p.venc)}) ${brl(p.valor)}`).join(', ')}${parcelas.length > 1 ? `, total ${brl(total)}` : ''}.\nPode pagar aqui na loja ou no Pix. Qualquer coisa é só chamar!`;
  window.open(waLink(cli.telefone || c.telefone, msg), '_blank', 'noopener');
}

/* ---------------------------------------------------------------- */
/* Aba Clientes                                                        */
/* ---------------------------------------------------------------- */
function pintaClientes() {
  const box = document.getElementById('tab-clientes'); if (!box || !box.dataset.ok) return;
  const t = norm(box.querySelector('#clBusca').value), filtro = box.querySelector('#clFiltro .on')?.dataset.f || 'todos';
  const aberto = G.carnes.filter(c => c.status === 'aberto'), totalAberto = aberto.reduce((a, c) => a + (c.parcelas || []).filter(p => !p.pago).reduce((s, p) => s + (+p.valor || 0), 0), 0);
  const atr = atrasadas(), atrV = atr.reduce((a, p) => a + (+p.valor || 0), 0), hojeV = aberto.flatMap(c => (c.parcelas || []).filter(p => !p.pago && p.venc === hoje()));
  box.querySelector('#clResumo').innerHTML = `<div><small>A receber</small><b>${brl(totalAberto)}</b></div><div class="${atr.length ? 'alerta' : ''}"><small>Atrasado</small><b>${brl(atrV)}</b><em>${pl(atr.length, 'parcela')}</em></div><div><small>Vence hoje</small><b>${brl(hojeV.reduce((a, p) => a + p.valor, 0))}</b><em>${pl(hojeV.length, 'parcela')}</em></div><div><small>Clientes</small><b>${G.clientes.length}</b></div>`;
  let cs = G.clientes.slice();
  if (filtro === 'devendo') cs = cs.filter(c => devendo(c.id) > 0);
  if (filtro === 'atraso') cs = cs.filter(c => atrasadas(c.id).length);
  if (filtro === 'semcpf') cs = cs.filter(c => !temCpf(c));
  if (t) cs = cs.filter(c => norm(c.nome).includes(t) || String(c.telefone || '').replace(/\D/g, '').includes(t.replace(/\D/g, '') || '§'));
  cs.sort((a, b) => (atrasadas(b.id).length - atrasadas(a.id).length) || (devendo(b.id) - devendo(a.id)) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  box.querySelector('#clLista').innerHTML = cs.slice(0, 300).map(c => { const dv = devendo(c.id), at = atrasadas(c.id).length; return `<button type="button" class="cl-it${at ? ' atr' : ''}" data-cl="${esc(c.id)}"><i class="ec-av">${esc((c.nome || '?').trim()[0] || '?')}</i><span><b>${esc(c.nome)}</b><small>${esc(telFmt(c.telefone)) || 'sem WhatsApp'}</small></span>${dv ? `<em class="dev">${at ? pl(at, 'atrasada') + ' · ' : ''}deve ${brl(dv)}</em>` : ''}</button>`; }).join('') || '<div class="empty-state"><b>Nenhum cliente aqui</b><span>Cadastre na hora da venda ou no botão Novo cliente.</span></div>';
  if (!cs.length) { const q = box.querySelector('#clBusca').value.trim(); box.querySelector('#clLista').innerHTML = `<button type="button" class="cl-novo" data-novo><span>${icon('plus', 22)}</span><b>${q ? `Cadastrar “${esc(q)}”` : 'Cadastrar o primeiro cliente'}</b><small>${q ? 'Ninguém com esse nome ainda. Toque para cadastrar agora.' : 'Nome e WhatsApp, leva 10 segundos.'}</small></button>`; }
}
function montaClientes() {
  const box = document.getElementById('tab-clientes'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="g-resumo" id="clResumo"></div>
    <div class="g-bar"><input id="clBusca" type="search" placeholder="Procurar cliente" autocomplete="off"><button type="button" class="primary" id="clNovo">${icon('plus', 18)}Novo cliente</button></div>
    <div class="chips" id="clFiltro"><button type="button" class="chip on" data-f="todos">Todos</button><button type="button" class="chip" data-f="devendo">Devendo</button><button type="button" class="chip" data-f="atraso">Em atraso</button><button type="button" class="chip" data-f="semcpf">Sem CPF</button></div>
    <button type="button" class="linkbtn cp-abre" id="clPlan">Completar CPF e endereço com a planilha</button>
    <div id="clLista" class="cl-lista"></div>`;
  box.querySelector('#clPlan').onclick = () => clientesPlanilha(D, { docValido, cpfFmt });
  box.querySelector('#clBusca').oninput = pintaClientes;
  box.querySelector('#clFiltro').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; box.querySelectorAll('#clFiltro .chip').forEach(x => x.classList.toggle('on', x === b)); pintaClientes(); };
  box.querySelector('#clNovo').onclick = () => { const t = box.querySelector('#clBusca').value.trim(); editaCliente(novoDe(t)); };
  box.querySelector('#clLista').onclick = e => { if (e.target.closest('[data-novo]')) return editaCliente(novoDe(box.querySelector('#clBusca').value.trim())); const b = e.target.closest('[data-cl]'); if (b) abreCliente(b.dataset.cl); };
  pintaClientes();
}
const novoDe = t => /^[\d\s()+-]{8,}$/.test(t) ? { telefone: t.replace(/\D/g, '') } : { nome: t.replace(/(^|\s)\S/g, x => x.toUpperCase()) };
/* Cadastro completo (o que o dono tinha no SMB Store). Só nome e WhatsApp à vista;
   o resto fica em "Mais informações", fechado, para o balcão continuar rápido. */
const EXTRA = ['cpf', 'rg', 'email', 'fone', 'cep', 'endereco', 'numero', 'complemento', 'bairro', 'cidade', 'uf', 'mae', 'pai', 'obs'];
const soDig = v => String(v || '').replace(/\D/g, '');
const cpfFmt = v => { const d = soDig(v); return d.length === 11 ? d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : d.length === 14 ? d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : String(v || ''); };
function docValido(v) {
  const d = soDig(v); if (!d) return true;
  const dv = (base, pesos) => { const s = base.split('').reduce((a, n, i) => a + +n * pesos[i], 0) % 11; return s < 2 ? 0 : 11 - s; };
  if (d.length === 11) { if (/^(\d)\1+$/.test(d)) return false; const p = [10, 9, 8, 7, 6, 5, 4, 3, 2]; return dv(d.slice(0, 9), p) === +d[9] && dv(d.slice(0, 10), [11, ...p]) === +d[10]; }
  if (d.length === 14) { if (/^(\d)\1+$/.test(d)) return false; const p = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; return dv(d.slice(0, 12), p) === +d[12] && dv(d.slice(0, 13), [6, ...p]) === +d[13]; }
  return false;
}
export function carneBloqueio(c, valor) {
  if (!c) return '';
  const atual = G.clientes.find(x => x.id === c.id) || c, nome = String(atual.nome || '').split(' ')[0];
  if (atual.bloqueado) return `${nome} está bloqueado para carnê. Para liberar: Clientes › ${nome} › Editar › Mais informações.`;
  const lim = +atual.limite || 0; if (!lim) return '';
  const disp = Math.max(0, lim - devendo(atual.id));
  return valor > disp + 0.001 ? `Passa do limite de ${nome}: limite ${brl(lim)}, disponível ${brl(disp)}. Peça uma entrada maior ou aumente o limite.` : '';
}
function editaCliente(c = {}) {
  const tem = EXTRA.some(k => c[k]) || c.limite || c.bloqueado;
  const f = (k, l, extra = '') => `<label>${l}<input data-x="${k}" value="${esc(c[k] || '')}" autocomplete="off" ${extra}></label>`;
  const dv = c.id ? devendo(c.id) : 0;
  openSheet({ title: c.id ? 'Editar cliente' : 'Novo cliente', build(body, { close }) {
    body.classList.add('ec-form');
    body.innerHTML = `<label>Nome<input id="ecN" value="${esc(c.nome || '')}" maxlength="60"></label><label>WhatsApp (com DDD)<input id="ecT" value="${esc(c.telefone || '')}" inputmode="tel" maxlength="20"></label><label>Aniversário (opcional)<input id="ecA" type="date" value="${esc(c.nascimento || '')}"></label>
      <details class="ec-mais"${tem ? ' open' : ''}><summary><span>➕ Mais informações</span><small>CPF, endereço, e-mail, limite do carnê…</small></summary>
        <p class="ec-g">🪪 Documentos</p><div class="ec-2">${f('cpf', 'CPF ou CNPJ', 'inputmode="numeric" maxlength="18"')}${f('rg', 'RG', 'maxlength="20"')}</div>
        <p class="ec-g">📞 Contato</p><div class="ec-2">${f('email', 'E-mail', 'type="email" inputmode="email" maxlength="80"')}${f('fone', 'Telefone fixo', 'inputmode="tel" maxlength="20"')}</div>
        <p class="ec-g">🏠 Endereço</p><div class="ec-2">${f('cep', 'CEP', 'inputmode="numeric" maxlength="9" placeholder="Preenche sozinho"')}<label class="ec-cep-st"><small data-cepst>Digite o CEP e o endereço aparece.</small></label></div>
        ${f('endereco', 'Rua / avenida', 'maxlength="120"')}<div class="ec-2">${f('numero', 'Número', 'maxlength="10"')}${f('complemento', 'Complemento', 'maxlength="60"')}</div>
        <div class="ec-3">${f('bairro', 'Bairro', 'maxlength="60"')}${f('cidade', 'Cidade', 'maxlength="60"')}${f('uf', 'UF', 'maxlength="2" style="text-transform:uppercase"')}</div>
        <p class="ec-g">📒 Carnê</p><div class="ec-2"><label>Limite de crédito (R$)<input id="ecLim" type="text" inputmode="decimal" value="${c.limite ? String(c.limite).replace('.', ',') : ''}" placeholder="Sem limite"></label><label class="ec-sw"><span>Bloquear carnê</span><input id="ecBloq" type="checkbox"${c.bloqueado ? ' checked' : ''}></label></div>
        <p class="ec-lim" data-lim></p>
        <p class="ec-g">👪 Referências (para cobrança)</p><div class="ec-2">${f('mae', 'Nome da mãe', 'maxlength="80"')}${f('pai', 'Nome do pai', 'maxlength="80"')}</div>
        <label>Observações<textarea data-x="obs" rows="2" maxlength="300">${esc(c.obs || '')}</textarea></label>
        <p class="hint">Preencha só o que for usar. Tudo aparece em “Dados do cliente (LGPD)” e é apagado se o cliente pedir.</p>
      </details><div class="form-actions"><button type="button" class="primary" id="ecOk">Salvar</button></div>`;
    const nI = body.querySelector('#ecN'), tI = body.querySelector('#ecT'), x = k => body.querySelector(`[data-x="${k}"]`);
    setTimeout(() => (c.nome && !c.telefone ? tI : nI).focus(), 80);
    nI.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); tI.focus(); } };
    tI.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); body.querySelector('#ecOk').click(); } };
    x('cpf').onblur = () => { x('cpf').value = cpfFmt(x('cpf').value); x('cpf').classList.toggle('erro', !docValido(x('cpf').value)); };
    const lim = body.querySelector('#ecLim'), limTxt = () => { const v = +String(lim.value).replace(/\./g, '').replace(',', '.') || 0; body.querySelector('[data-lim]').textContent = v ? `Deve hoje ${brl(dv)} · pode comprar mais ${brl(Math.max(0, v - dv))} no carnê.` : (dv ? `Deve hoje ${brl(dv)} no carnê.` : ''); };
    lim.oninput = limTxt; limTxt();
    let ultimoCep = '';
    x('cep').oninput = async () => {
      const d = soDig(x('cep').value); if (d.length > 5) x('cep').value = d.slice(0, 5) + '-' + d.slice(5, 8);
      const st = body.querySelector('[data-cepst]'); if (d.length !== 8 || d === ultimoCep) return; ultimoCep = d; st.textContent = 'Procurando o CEP…';
      try {
        const r = await fetch(`https://viacep.com.br/ws/${d}/json/`); const j = await r.json(); if (j.erro) throw new Error('cep');
        [['endereco', j.logradouro], ['bairro', j.bairro], ['cidade', j.localidade], ['uf', j.uf]].forEach(([k, v]) => { if (v && !x(k).value.trim()) x(k).value = v; });
        st.textContent = '✓ Endereço preenchido. Falta o número.'; x('numero').focus();
      } catch (e) { st.textContent = 'Não achei esse CEP. Preencha o endereço à mão.'; }
    };
    body.querySelector('#ecOk').onclick = async e => {
      const nome = nI.value.trim(); if (nome.length < 2) return toast('Escreva o nome.', { type: 'error' });
      if (!docValido(x('cpf').value)) { body.querySelector('.ec-mais').open = true; x('cpf').focus(); return toast('Esse CPF/CNPJ não confere. Confira os números.', { type: 'error' }); }
      const em = x('email').value.trim(); if (em && !/^\S+@\S+\.\S+$/.test(em)) { body.querySelector('.ec-mais').open = true; x('email').focus(); return toast('E-mail incompleto.', { type: 'error' }); }
      const extra = Object.fromEntries(EXTRA.map(k => [k, String(x(k).value || '').trim()]));
      extra.cpf = cpfFmt(extra.cpf); extra.uf = extra.uf.toUpperCase(); extra.cep = soDig(extra.cep);
      extra.limite = Math.max(0, +String(lim.value).replace(/\./g, '').replace(',', '.') || 0); extra.bloqueado = body.querySelector('#ecBloq').checked;
      const bt = e.target; bt.disabled = true; bt.textContent = 'Salvando…';
      const r = await salvaCliente({ nome, telefone: tI.value.replace(/\D/g, ''), nascimento: body.querySelector('#ecA').value, extra }, c.id);
      bt.disabled = false; bt.textContent = 'Salvar';
      if (r) { if (c.id) Object.assign(G.clientes.find(y => y.id === c.id) || {}, r); close(); toast('Cliente salvo.', { type: 'success' }); pintaClientes(); }
    };
  } });
}
/* ---------- LGPD: ver, corrigir, mandar cópia e excluir (anonimizar) os dados de um cliente ---------- */
const ROTULOS = { nome: 'Nome', telefone: 'WhatsApp', nascimento: 'Nascimento', cpf: 'CPF/CNPJ', rg: 'RG', email: 'E-mail', fone: 'Telefone fixo', endereco: 'Endereço', numero: 'Número', complemento: 'Complemento', bairro: 'Bairro', cidade: 'Cidade', uf: 'UF', cep: 'CEP', mae: 'Mãe', pai: 'Pai', obs: 'Observações', limite: 'Limite do carnê', bloqueado: 'Carnê bloqueado', origem: 'Veio de', createdAt: 'Cadastrado em', consentimentoEm: 'Aceitou a privacidade em', politicaVersao: 'Versão da política' };
const dataHora = v => { const d = new Date(v); return isNaN(d) ? String(v || '') : d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }); };
function dadosCliente(c, compras = []) {
  const meus = G.carnes.filter(x => x.clienteId === c.id), dv = devendo(c.id);
  const linhas = Object.entries(ROTULOS).filter(([k]) => c[k]).map(([k, r]) => [r, /Em$|createdAt/.test(k) ? dataHora(c[k]) : k === 'telefone' ? telFmt(c[k]) : k === 'nascimento' ? dBr(c[k]) : k === 'limite' ? brl(+c[k]) : k === 'bloqueado' ? 'Sim' : k === 'origem' ? (c[k] === 'site' ? 'Cadastro no site' : c[k]) : c[k]]);
  const resumo = () => [`Dados que a ${D.C.name} tem sobre você:`, ...linhas.map(([r, v]) => `• ${r}: ${v}`), `• Compras registradas: ${compras.length}`, `• Carnês: ${meus.length}${dv ? ` (em aberto: ${brl(dv)})` : ''}`, '', 'Para corrigir ou apagar, é só responder esta mensagem.'].join('\n');
  openSheet({ title: 'Dados do cliente (LGPD)', build(body, { close }) {
    body.innerHTML = `<p class="hint">Tudo o que a loja guarda sobre <b>${esc(c.nome)}</b>. O cliente pode pedir para ver, corrigir ou apagar.</p>
      <div class="lg-tab">${linhas.map(([r, v]) => `<div><small>${esc(r)}</small><b>${esc(v)}</b></div>`).join('')}<div><small>Compras</small><b>${pl(compras.length, 'compra')}</b></div><div><small>Carnês</small><b>${meus.length}${dv ? ' · deve ' + brl(dv) : ''}</b></div>${c.consentimentoEm ? '' : '<div><small>Aceite da privacidade</small><b>Cadastrado no balcão (sem aceite pelo site)</b></div>'}</div>
      <div class="form-actions lg-acts">${c.telefone ? `<a class="secondary" target="_blank" rel="noopener" href="${esc(waLink(c.telefone, resumo()))}">Mandar cópia no WhatsApp</a>` : ''}<button type="button" class="secondary" id="lgEd">Corrigir dados</button><button type="button" class="danger" id="lgDel">Excluir cliente</button></div>
      <p class="hint">Excluir apaga todos os dados pessoais (nome, WhatsApp, documentos, endereço…). As vendas continuam no caixa como “Cliente removido”, para os relatórios não mudarem.</p>`;
    body.querySelector('#lgEd').onclick = () => { close(); editaCliente(c); };
    body.querySelector('#lgDel').onclick = () => {
      if (dv > 0) return toast(`${c.nome.split(' ')[0]} ainda deve ${brl(dv)} no carnê. Receba ou cancele o carnê antes de excluir.`, { type: 'error', duration: 7000 });
      openSheet({ title: 'Excluir cliente?', build(b2, { close: fecha }) {
        b2.innerHTML = `<p>Os dados pessoais de <b>${esc(c.nome)}</b> serão apagados de vez: cadastro, pedidos do site, orçamentos e avise-me. Isso não tem volta.</p><p class="hint">As ${pl(compras.length, 'compra')} continuam no caixa como “Cliente removido”.</p><label class="dialog-field">Para confirmar, escreva <b>EXCLUIR</b><input id="lgConf" type="text" autocomplete="off" autocapitalize="characters"></label><div class="form-actions"><button type="button" class="secondary" id="lgNao">Voltar</button><button type="button" class="danger" id="lgSim" disabled>Excluir de vez</button></div>`;
        const inp = b2.querySelector('#lgConf'), sim = b2.querySelector('#lgSim');
        inp.oninput = () => { sim.disabled = inp.value.trim().toUpperCase() !== 'EXCLUIR'; };
        b2.querySelector('#lgNao').onclick = fecha;
        sim.onclick = async () => {
          sim.disabled = true; sim.textContent = 'Excluindo…';
          try { const n = await anonimizaCliente(c); fecha(); close(); toast(`Cliente excluído. ${pl(n, 'registro')} ficaram como “Cliente removido”.`, { type: 'success', duration: 6000 }); pintaClientes(); }
          catch (e) { console.error(e); sim.disabled = false; sim.textContent = 'Excluir de vez'; toast(e.code === 'permission-denied' ? 'Sem permissão. Entre com o Gmail do dono.' : 'Não consegui excluir. Confira a internet e tente de novo.', { type: 'error' }); }
        };
        setTimeout(() => inp.focus(), 80);
      } });
    };
  } });
}
async function anonimizaCliente(c) {
  const { doc, collection, query, where, getDocs, updateDoc, setDoc } = D.fs, REM = 'Cliente removido', em = new Date().toISOString();
  const tel = String(c.telefone || '').replace(/\D/g, ''), fim = tel.slice(-8);
  const mesmoTel = t => fim.length >= 8 && String(t || '').replace(/\D/g, '').endsWith(fim);
  let n = 0; const up = async (ref, dados) => { await updateDoc(ref, dados); n++; };
  for (const col of ['vendas', 'carnes', 'orcamentos']) {
    const s = await getDocs(query(collection(D.db, col), where('clienteId', '==', c.id)));
    for (const d of s.docs) await up(d.ref, col === 'vendas' ? { cliente: REM, clienteNome: REM } : col === 'orcamentos' ? { cliente: REM, telefone: '', obs: '' } : { clienteNome: REM, telefone: '' });
  }
  if (fim.length >= 8) {
    const so = await getDocs(collection(D.db, 'orders'));
    for (const d of so.docs) { const o = d.data(); if (mesmoTel(o.customer?.phone)) await up(d.ref, { customer: { name: REM, phone: '', address: '' } }); }
    const oc = await getDocs(collection(D.db, 'orcamentos'));
    for (const d of oc.docs) { const o = d.data(); if (o.clienteId !== c.id && mesmoTel(o.telefone)) await up(d.ref, { cliente: REM, telefone: '', obs: '' }); }
    const sa = await getDocs(collection(D.db, 'avisos'));
    for (const d of sa.docs) { const a = d.data(); if (mesmoTel(a.phone)) await up(d.ref, { name: REM, phone: '', status: a.status === 'aberto' ? 'removido' : a.status }); }
  }
  await setDoc(doc(D.db, 'clientes', c.id), { nome: REM, telefone: '', nascimento: '', mmdd: '', endereco: '', consentimento: false, removido: true, removidoEm: em }, { merge: false });
  // registro da ação sensível (quem, quando, o quê) — sem dados pessoais
  await setDoc(doc(collection(D.db, 'registros')), { acao: 'cliente_excluido_lgpd', clienteId: c.id, registrosAnonimizados: n, por: D.email(), em });
  G.clientes = G.clientes.filter(x => x.id !== c.id);
  return n;
}
async function abreCliente(id) {
  const c = G.clientes.find(x => x.id === id); if (!c) return;
  let compras = [];
  try { const { getDocs, query, collection, where } = D.fs; const s = await getDocs(query(collection(D.db, 'vendas'), where('clienteId', '==', id))); compras = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(v => v.status !== 'cancelada').sort((a, b) => String(b.em).localeCompare(String(a.em))); } catch (e) { console.warn(e); }
  openSheet({ title: c.nome, build(body, { close }) {
    const pinta = () => {
      const meus = G.carnes.filter(x => x.clienteId === id && x.status !== 'cancelado').sort((a, b) => String(b.em).localeCompare(String(a.em)));
      const gasto = compras.reduce((a, v) => a + (+v.total || 0), 0), dv = devendo(id), atr = atrasadas(id);
      body.innerHTML = `<div class="cl-top"><div><small>WhatsApp</small><b>${esc(telFmt(c.telefone)) || '—'}</b></div><div><small>Comprou</small><b>${brl(gasto)}</b><em>${pl(compras.length, 'compra')}</em></div><div class="${dv ? 'alerta' : ''}"><small>Deve</small><b>${brl(dv)}</b>${atr.length ? `<em>${pl(atr.length, 'atrasada')}</em>` : ''}</div></div>
        <div class="pc-acts">${c.telefone ? `<a class="secondary" target="_blank" rel="noopener" href="${esc(waLink(c.telefone, 'Olá, ' + c.nome.split(' ')[0] + '! Aqui é da ' + D.C.name + ' 😊'))}">WhatsApp</a>` : ''}${atr.length ? '<button type="button" class="primary" id="clCobrar">Cobrar atrasadas</button>' : ''}<button type="button" class="secondary" id="clEd">Editar</button><button type="button" class="secondary" id="clDados">Dados do cliente (LGPD)</button></div>
        ${meus.length ? '<p class="sec">Carnês</p>' : ''}${meus.map(m => `<div class="cn"><div class="cn-h"><b>Compra de ${dBr(m.data)} · ${brl(m.total)}</b><span class="${m.status === 'quitado' ? 'ok' : ''}">${m.status === 'quitado' ? 'Quitado' : 'Em aberto'}</span><button type="button" class="linkbtn" data-imp="${esc(m.id)}">Imprimir carnê</button>${window.bcAsaas ? window.bcAsaas.carne(m) : ''}</div>
          ${(m.parcelas || []).map(p => `<div class="cn-p${p.pago ? ' pago' : p.venc < hoje() ? ' atr' : ''}"><span>${p.n}/${m.parcelas.length}</span><span>vence ${dBr(p.venc)}</span><b>${brl(p.valor)}</b>${p.pago ? `<small>${p.espera ? '<em class="vd-esp">aguardando internet</em> · ' : ''}pago ${dBr(String(p.pagoEm).slice(0, 10))} · ${FORMA_TXT[p.forma] || ''}</small>` : `<button type="button" class="btn btn-soft" data-rec="${esc(m.id)}" data-n="${p.n}">Receber</button>`}${window.bcAsaas ? window.bcAsaas.parcela(m, p) : ''}</div>`).join('')}</div>`).join('')}
        <p class="sec">Compras</p>${compras.slice(0, 30).map(v => `<div class="vd-venda"><span>${dBr(v.data)}</span><div><b>${(v.itens || []).map(x => esc(x.nome) + (x.qtd > 1 ? ' ×' + x.qtd : '')).join(', ')}</b><small>${FORMAS[v.forma] || (v.forma === 'carne' ? 'Carnê' : '')}</small></div><b>${brl(v.total)}</b></div>`).join('') || '<p class="hint">Nenhuma compra registrada ainda.</p>'}`;
      body.querySelector('#clEd').onclick = () => { close(); editaCliente(c); };
      body.querySelector('#clDados').onclick = () => { close(); dadosCliente(c, compras); };
      body.querySelector('#clCobrar')?.addEventListener('click', () => { const por = {}; atr.forEach(p => { (por[p.carne.id] = por[p.carne.id] || { c: p.carne, ps: [] }).ps.push(p); }); const [primeiro] = Object.values(por); cobrar(primeiro.c, Object.values(por).flatMap(x => x.ps)); });
      body.querySelectorAll('[data-imp]').forEach(b => b.onclick = () => imprimirCarneOpcoes(G.carnes.find(x => x.id === b.dataset.imp)));
      body.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => {
        const m = G.carnes.find(x => x.id === b.dataset.rec), n = +b.dataset.n, p = m.parcelas.find(x => x.n === n);
        openSheet({ title: `Receber parcela ${n}/${m.parcelas.length}`, build(b2, { close: fecha }) {
          b2.innerHTML = `<p class="hint">${esc(m.clienteNome)} · vence ${dBr(p.venc)}</p><div class="pc-preco" style="margin:6px 0 12px">${brl(p.valor)}</div><div class="chips" id="rcF">${Object.entries(FORMAS).map(([k, v], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-f="${k}">${v}</button>`).join('')}</div><label class="checkline"><input type="checkbox" id="rcImp" checked> Imprimir recibo</label><div class="form-actions"><button type="button" class="primary" id="rcOk">Confirmar recebimento</button></div>`;
          b2.querySelector('#rcF').onclick = e => { const x = e.target.closest('[data-f]'); if (x) b2.querySelectorAll('#rcF .chip').forEach(y => y.classList.toggle('on', y === x)); };
          b2.querySelector('#rcOk').onclick = async e => {
            const bt = e.currentTarget; bt.disabled = true; const forma = b2.querySelector('#rcF .on').dataset.f;
            try { const r = await receberParcela(m, n, forma); fecha(); toast(`Parcela recebida: ${brl(r.valor)}.${r.espera ? ' Vai para a nuvem quando a internet voltar.' : ''}`, { type: 'success' }); if (b2.querySelector('#rcImp').checked) imprimeRecibo(m, r); }
            catch (err) { console.error(err); bt.disabled = false; toast(err.jaPaga || /Asaas/.test(err.message) ? err.message : 'Não consegui registrar. Confira a internet.', { type: 'error', duration: 9000 }); }
          };
        } });
      });
    };
    pinta(); G.redesenhaCliente = pinta;
  }, onClose: () => { G.redesenhaCliente = null; } });
}

/* ---------------------------------------------------------------- */
/* Aba Caixa (abertura, despesas, sangria, fechamento, fluxo do mês)   */
/* ---------------------------------------------------------------- */
function resumoDia() {
  const vs = G.vendasDia.filter(v => v.status !== 'cancelada'), mv = G.mov.filter(m => !m.estornado);
  const porForma = {}; Object.keys(FORMAS).forEach(f => { porForma[f] = 0; });
  vs.forEach(v => { if (v.forma === 'carne') { if (v.entrada) porForma.dinheiro += +v.entrada; } else partesPag(v).forEach(p => { porForma[p.forma] = (porForma[p.forma] || 0) + (+p.valor || 0); }); });
  const rec = {}; mv.filter(m => m.tipo === 'recebimento').forEach(m => { rec[m.forma] = (rec[m.forma] || 0) + (+m.valor || 0); });
  const taxaAsaas = mv.filter(m => m.tipo === 'recebimento' && m.forma === 'asaas').reduce((a, m) => a + (m.taxa != null ? +m.taxa : m.liquido != null ? (+m.valor || 0) - +m.liquido : 0), 0);
  const soma = t => mv.filter(m => m.tipo === t).reduce((a, m) => a + (+m.valor || 0), 0);
  const despDin = mv.filter(m => m.tipo === 'despesa' && m.forma === 'dinheiro').reduce((a, m) => a + (+m.valor || 0), 0);
  const abertura = soma('abertura'), sangria = soma('sangria'), suprimento = soma('suprimento'), despesas = soma('despesa');
  const vendido = vs.reduce((a, v) => a + (+v.total || 0), 0), recebido = Object.values(rec).reduce((a, b) => a + b, 0);
  const gaveta = abertura + (porForma.dinheiro || 0) + (rec.dinheiro || 0) + suprimento - sangria - despDin;
  return { vs, mv, porForma, rec, taxaAsaas, abertura, sangria, suprimento, despesas, vendido, recebido, gaveta, fechamento: mv.filter(m => m.tipo === 'fechamento').pop() };
}
function pintaCaixa() {
  const box = document.getElementById('tab-caixa'); if (!box || !box.dataset.ok) return;
  const R = resumoDia(), ehHoje = G.dia === hoje();
  box.querySelector('#cxResumo').innerHTML = `<div><small>Vendido</small><b>${brl(R.vendido)}</b><em>${pl(R.vs.length, 'venda')}</em></div><div><small>Recebido de carnê</small><b>${brl(R.recebido)}</b></div><div><small>Despesas</small><b>${brl(R.despesas)}</b></div><div class="destaque"><small>Dinheiro na gaveta</small><b>${brl(R.gaveta)}</b><em>${R.fechamento ? 'fechado: contou ' + brl(R.fechamento.contado) : 'esperado agora'}</em></div>`;
  box.querySelector('#cxFormas').innerHTML = Object.entries(FORMAS).map(([k, n]) => `<div class="vd-l"><span>${n}</span><b>${brl((R.porForma[k] || 0) + (R.rec[k] || 0))}</b></div>`).join('') + (R.abertura ? `<div class="vd-l"><span>Troco de abertura</span><b>${brl(R.abertura)}</b></div>` : '') + (R.rec.asaas ? `<div class="vd-l"><span>Boleto/Pix Asaas <small>(na conta Asaas${R.taxaAsaas ? ' · taxa ' + brl(R.taxaAsaas) + ' · cai ' + brl(R.rec.asaas - R.taxaAsaas) : ''})</small></span><b>${brl(R.rec.asaas)}</b></div>` : '');
  const TIPO = { abertura: 'Abertura', despesa: 'Despesa', sangria: 'Sangria (tirou)', suprimento: 'Suprimento (colocou)', recebimento: 'Recebimento carnê', fechamento: 'Fechamento' };
  box.querySelector('#cxMov').innerHTML = R.mv.concat(G.mov.filter(m => m.estornado)).sort((a, b) => String(b.em).localeCompare(String(a.em))).map(m => `<div class="vd-venda${m.estornado ? ' canc' : ''}"><span>${new Date(m.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><div><b>${TIPO[m.tipo] || m.tipo}${m.categoria ? ' · ' + esc(m.categoria) : ''}</b><small>${esc(m.desc || '')}${m.forma ? ' · ' + (FORMAS[m.forma] || m.forma) : ''}</small></div><b class="${['despesa', 'sangria'].includes(m.tipo) ? 'neg' : ''}">${m.tipo === 'fechamento' ? brl(m.contado) : (['despesa', 'sangria'].includes(m.tipo) ? '- ' : '') + brl(m.valor)}</b>${m.espera ? '<em class="vd-esp">Aguardando internet</em>' : m.estornado || m.tipo === 'recebimento' || m.tipo === 'fechamento' ? '' : `<button type="button" class="linkbtn" data-est="${esc(m.id)}">Desfazer</button>`}</div>`).join('') || '<p class="hint">Nada lançado neste dia.</p>';
  pintaVendasDia();
  box.querySelector('#cxAbrir').hidden = !ehHoje || R.abertura > 0;
  box.querySelectorAll('.cx-hoje').forEach(b => { b.disabled = !ehHoje; });
}
function montaCaixa() {
  const box = document.getElementById('tab-caixa'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="cx-per" role="tablist"><button type="button" data-per="dia" class="on">Dia</button><button type="button" data-per="mes">Mês</button><button type="button" data-per="ano">Ano</button></div>
    <div id="cxPerBox" hidden></div>
    <div id="cxDiaBox">
    <div class="g-bar"><button type="button" class="btn btn-soft cx-seta" data-dmv="-1" aria-label="Dia anterior">‹</button><input type="date" id="cxDia" value="${hoje()}"><button type="button" class="btn btn-soft cx-seta" data-dmv="1" aria-label="Próximo dia">›</button><button type="button" class="primary cx-hoje" id="cxAbrir">Abrir o caixa</button></div>
    <div class="g-resumo" id="cxResumo"></div>
    <div class="cx-acts"><button type="button" class="btn btn-soft cx-hoje" data-lanca="despesa">${icon('minus', 18)}Despesa</button><button type="button" class="btn btn-soft cx-hoje" data-lanca="sangria">Sangria (tirar)</button><button type="button" class="btn btn-soft cx-hoje" data-lanca="suprimento">Suprimento (colocar)</button><button type="button" class="btn btn-soft" id="cxEntrada">${icon('plus', 18)}Entrada de mercadoria</button><button type="button" class="btn btn-soft" id="cxNota">📷 Entrada pela foto da nota</button><button type="button" class="primary cx-hoje" id="cxFechar">Fechar o caixa</button></div>
    <div class="cx-grid"><div><p class="sec">Por forma de pagamento</p><div class="vd-pag" id="cxFormas"></div></div><div><p class="sec">Lançamentos do dia</p><div id="cxMov"></div></div></div>
    <p class="sec">Vendas do dia <span id="cxVdN" class="muted"></span></p><div id="cxHoras"></div><div id="cxVendas"></div>
    </div>`;
  box.querySelectorAll('[data-per]').forEach(b => b.onclick = () => trocaPer(b.dataset.per));
  box.querySelectorAll('[data-dmv]').forEach(b => b.onclick = () => { const d = new Date(G.dia + 'T12:00:00'); d.setDate(d.getDate() + +b.dataset.dmv); const k = ymd(d); if (k > hoje()) return; G.dia = k; box.querySelector('#cxDia').value = k; escutaDia(); });
  box.querySelector('#cxVendas').onclick = e => { const x = e.target.closest('[data-vd]'); if (x) abreVenda(G.vendasDia.find(v => v.id === x.dataset.vd)); };
  box.querySelector('#cxPerBox').onclick = e => {
    const mv = e.target.closest('[data-pmv]'); if (mv) { if (G.per === 'mes') { const [y, m] = G.mes.split('-').map(Number), d = new Date(y, m - 1 + +mv.dataset.pmv, 1); const k = ymd(d).slice(0, 7); if (k <= hoje().slice(0, 7)) { G.mes = k; pintaPer(); } } else { const y = G.ano + +mv.dataset.pmv; if (y <= +hoje().slice(0, 4)) { G.ano = y; pintaPer(); } } return; }
    const dd = e.target.closest('[data-ir-dia]'); if (dd) { G.dia = dd.dataset.irDia; box.querySelector('#cxDia').value = G.dia; trocaPer('dia'); escutaDia(); return; }
    const mm = e.target.closest('[data-ir-mes]'); if (mm) { G.mes = mm.dataset.irMes; trocaPer('mes'); }
  };
  box.querySelector('#cxDia').onchange = e => { G.dia = e.target.value || hoje(); escutaDia(); };
  box.querySelector('#cxAbrir').onclick = () => lancar('abertura');
  box.querySelectorAll('[data-lanca]').forEach(b => b.onclick = () => lancar(b.dataset.lanca));
  box.querySelector('#cxFechar').onclick = fecharCaixa;
  box.querySelector('#cxEntrada').onclick = () => entradaMercadoria();
  box.querySelector('#cxNota').onclick = () => entradaPorFoto();
  box.querySelector('#cxMov').onclick = async e => { const b = e.target.closest('[data-est]'); if (!b) return; if (!(await confirmDialog({ title: 'Desfazer este lançamento?', confirmText: 'Desfazer', danger: true }))) return; try { await D.fs.updateDoc(D.fs.doc(D.db, 'caixa', b.dataset.est), { estornado: true }); } catch (err) { toast('Não consegui desfazer.', { type: 'error' }); } };
}
function lancar(tipo) {
  const T = { abertura: ['Abrir o caixa', 'Quanto tem de troco na gaveta?'], despesa: ['Lançar despesa', ''], sangria: ['Sangria', 'Dinheiro que saiu da gaveta (ex.: levou pro banco)'], suprimento: ['Suprimento', 'Dinheiro que entrou na gaveta (ex.: troco)'] }[tipo];
  openSheet({ title: T[0], build(body, { close }) {
    body.innerHTML = `${T[1] ? `<p class="hint">${T[1]}</p>` : ''}<label>Valor (R$)<input id="lcV" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label>
      ${tipo === 'despesa' ? `<div class="field"><span class="lbl">Categoria</span><div class="chips" id="lcC">${CAT_DESP.map((c, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><label>Descrição (opcional)<input id="lcD" maxlength="80" placeholder="Ex.: conta de luz de novembro"></label><div class="field"><span class="lbl">Pagou com</span><div class="chips" id="lcF"><button type="button" class="chip on" data-f="dinheiro">Dinheiro do caixa</button><button type="button" class="chip" data-f="pix">Pix</button><button type="button" class="chip" data-f="debito">Cartão</button></div></div>` : `<label>Observação (opcional)<input id="lcD" maxlength="80"></label>`}
      <div class="form-actions"><button type="button" class="primary" id="lcOk">Salvar</button></div>`;
    body.querySelectorAll('.chips').forEach(ch => ch.onclick = e => { const x = e.target.closest('.chip'); if (x) ch.querySelectorAll('.chip').forEach(y => y.classList.toggle('on', y === x)); });
    setTimeout(() => body.querySelector('#lcV').focus(), 60);
    body.querySelector('#lcOk').onclick = async () => {
      const valor = r2(+body.querySelector('#lcV').value || 0); if (!(valor > 0) && tipo !== 'abertura') return toast('Informe o valor.', { type: 'error' });
      const m = { tipo, valor, data: hoje(), em: new Date().toISOString(), desc: body.querySelector('#lcD')?.value.trim() || '', por: D.email(),
        ...(tipo === 'despesa' ? { categoria: body.querySelector('#lcC .on').dataset.c, forma: body.querySelector('#lcF .on').dataset.f } : { forma: 'dinheiro' }) };
      try { await D.fs.setDoc(D.fs.doc(D.fs.collection(D.db, 'caixa')), m); close(); toast('Lançado.', { type: 'success' }); } catch (e) { console.error(e); toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
    };
  } });
}
function fecharCaixa() {
  const R = resumoDia();
  openSheet({ title: 'Fechar o caixa', build(body, { close }) {
    body.innerHTML = `<div class="vd-pag">${Object.entries(FORMAS).map(([k, n]) => `<div class="vd-l"><span>${n}</span><b>${brl((R.porForma[k] || 0) + (R.rec[k] || 0))}</b></div>`).join('')}<div class="vd-l"><span>Despesas</span><b>- ${brl(R.despesas)}</b></div><div class="vd-l vd-t"><span>Dinheiro esperado na gaveta</span><b>${brl(R.gaveta)}</b></div></div>
      <label>Quanto tem de dinheiro na gaveta agora? (R$)<input id="fcC" type="number" min="0" step="0.01" inputmode="decimal"></label><p class="hint" id="fcDif"></p>
      <div class="form-actions"><button type="button" class="primary" id="fcOk">Fechar e imprimir</button></div>`;
    const inp = body.querySelector('#fcC'), dif = body.querySelector('#fcDif');
    inp.oninput = () => { const d = r2((+inp.value || 0) - R.gaveta); dif.innerHTML = inp.value === '' ? '' : d === 0 ? '<b style="color:var(--ok)">Bateu certinho ✓</b>' : d > 0 ? `<b style="color:var(--ok)">Sobrando ${brl(d)}</b>` : `<b style="color:var(--bad)">Faltando ${brl(-d)}</b>`; };
    setTimeout(() => inp.focus(), 60);
    body.querySelector('#fcOk').onclick = async () => {
      if (inp.value === '') return toast('Conte o dinheiro e informe o valor.', { type: 'error' });
      const contado = r2(+inp.value), m = { tipo: 'fechamento', valor: 0, contado, esperado: r2(R.gaveta), diferenca: r2(contado - R.gaveta), vendido: r2(R.vendido), recebido: r2(R.recebido), despesas: r2(R.despesas), data: G.dia, em: new Date().toISOString(), por: D.email() };
      try { await D.fs.setDoc(D.fs.doc(D.fs.collection(D.db, 'caixa')), m); close(); imprimeFechamento(R, m); toast('Caixa fechado.', { type: 'success' }); } catch (e) { console.error(e); toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
    };
  } });
}
function imprimeFechamento(R, m) {
  const desp = R.mv.filter(x => x.tipo === 'despesa');
  janela('Fechamento do caixa', `${cab()}<div class="c b">FECHAMENTO DO CAIXA</div><div class="c">${dBr(G.dia)} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><hr>
    ${R.abertura ? `<div class="l"><span>Abertura (troco)</span><span>${brl(R.abertura)}</span></div>` : ''}
    ${Object.entries(FORMAS).map(([k, n]) => `<div class="l"><span>${n}</span><span>${brl((R.porForma[k] || 0) + (R.rec[k] || 0))}</span></div>`).join('')}
    <div class="l"><span>Vendas (${R.vs.length})</span><span>${brl(R.vendido)}</span></div><div class="l"><span>Recebido de carnê</span><span>${brl(R.recebido)}</span></div>
    ${desp.length ? '<hr>' + desp.map(d => `<div class="l"><span>${esc(d.categoria || 'Despesa')}${d.desc ? ' · ' + esc(d.desc) : ''}</span><span>- ${brl(d.valor)}</span></div>`).join('') : ''}
    ${R.sangria ? `<div class="l"><span>Sangria</span><span>- ${brl(R.sangria)}</span></div>` : ''}${R.suprimento ? `<div class="l"><span>Suprimento</span><span>${brl(R.suprimento)}</span></div>` : ''}
    <hr><div class="l b"><span>Esperado na gaveta</span><span>${brl(m.esperado)}</span></div><div class="l b"><span>Contado</span><span>${brl(m.contado)}</span></div><div class="l g"><span>${m.diferenca === 0 ? 'Bateu' : m.diferenca > 0 ? 'Sobrou' : 'Faltou'}</span><span>${brl(Math.abs(m.diferenca))}</span></div>
    <hr><div class="c">Conferido por: ____________________</div>`);
}
/* ---------- Caixa: Dia / Mês / Ano com gráficos e cada venda ---------- */
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const MES3 = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const FNOME = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', carne: 'Carnê' };
const FCOR = { pix: '#2aa198', dinheiro: '#2f7d57', debito: '#3b6fb6', credito: '#7b4fa3', carne: '#c62828' };
const valorVenda = v => v.forma === 'carne' ? (+v.total || 0) : (+v.total || 0);
const hm = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
const resumoItens = v => (v.itens || []).map(x => `${x.qtd > 1 ? x.qtd + '× ' : ''}${x.dev ? 'Devolvida: ' : ''}${x.nome}${x.label ? ' (' + x.label + ')' : ''}`).join(', ');
const pct = (a, b) => b > 0 ? Math.round((a - b) / b * 100) : null;
const varTxt = (a, b, rot) => { const p = pct(a, b); return p == null ? '' : `<em class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}% ${rot}</em>`; };

function trocaPer(per) {
  G.per = per; const box = document.getElementById('tab-caixa'); if (!box) return;
  box.querySelectorAll('[data-per]').forEach(b => b.classList.toggle('on', b.dataset.per === per));
  box.querySelector('#cxDiaBox').hidden = per !== 'dia'; box.querySelector('#cxPerBox').hidden = per === 'dia';
  if (!G.mes) G.mes = G.dia.slice(0, 7); if (!G.ano) G.ano = +G.dia.slice(0, 4);
  if (per !== 'dia') pintaPer();
}

// gráfico de barras em SVG: barras = [{ r: 'rótulo', v: valor, v2?: comparação, t: 'dica', at: 'data-x="..."' }]
function barrasSvg(barras, { cor = '#151515', cor2 = '#a3a3a3', alt = 190 } = {}) {
  const n = barras.length || 1, PL = 50, W = PL + Math.max(270, n * (barras.some(b => b.v2 != null) ? 34 : 24)), H = alt, base = H - 22, topo = 14;
  const mx = Math.max(1, ...barras.map(b => Math.max(b.v || 0, b.v2 || 0))), esc2 = v => (base - topo) * (v / mx);
  const lw = (W - PL) / n, dupla = barras.some(b => b.v2 != null), bw = Math.min(26, lw * (dupla ? .36 : .62));
  const linhas = [0.25, 0.5, 0.75, 1].map(f => `<line x1="${PL}" x2="${W}" y1="${base - (base - topo) * f}" y2="${base - (base - topo) * f}" class="gl"/><text x="${PL - 4}" y="${base - (base - topo) * f + 3}" class="gt">${mx * f >= 1000 ? 'R$ ' + (mx * f / 1000).toFixed(1).replace('.', ',') + ' mil' : 'R$ ' + Math.round(mx * f)}</text>`).join('');
  const bs = barras.map((b, i) => {
    const cx = PL + lw * i + lw / 2, h1 = esc2(b.v || 0), h2 = esc2(b.v2 || 0);
    const r1 = `<rect x="${dupla ? cx - bw - 1 : cx - bw / 2}" y="${base - h1}" width="${bw}" height="${Math.max(h1, b.v ? 2 : 0)}" rx="3" fill="${cor}"/>`;
    const r2 = dupla ? `<rect x="${cx + 1}" y="${base - h2}" width="${bw}" height="${Math.max(h2, b.v2 ? 2 : 0)}" rx="3" fill="${cor2}"/>` : '';
    return `<g class="bar" ${b.at || ''}><title>${esc(b.t || '')}</title><rect x="${PL + lw * i}" y="0" width="${lw}" height="${H}" fill="transparent"/>${r1}${r2}<text x="${cx}" y="${H - 6}" class="bt">${esc(b.r)}</text></g>`;
  }).join('');
  return `<div class="cx-graf"><svg viewBox="0 0 ${W} ${H}" ${n <= 16 ? 'width="100%"' : `width="${W}"`} height="${H}" preserveAspectRatio="none" role="img">${linhas}${bs}</svg></div>`;
}
// barras horizontais por forma de pagamento
function formasHtml(porF) {
  const tot = Object.values(porF).reduce((a, b) => a + b, 0) || 1;
  return `<div class="cx-formas">${Object.entries(porF).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([f, v]) => `<div><span><i style="background:${FCOR[f] || '#888'}"></i>${FNOME[f] || f}</span><div class="cx-fb"><b style="width:${Math.round(v / tot * 100)}%;background:${FCOR[f] || '#888'}"></b></div><strong>${brl(v)}</strong><small>${Math.round(v / tot * 100)}%</small></div>`).join('') || '<p class="hint">Sem vendas.</p>'}</div>`;
}
function topPecas(vs, n = 8) {
  const m = {}; vs.forEach(v => (v.itens || []).forEach(x => { if (x.dev) return; const k = x.nome || 'Peça'; m[k] = m[k] || { q: 0, v: 0 }; m[k].q += +x.qtd || 0; m[k].v += (+x.preco || 0) * (+x.qtd || 0); }));
  const l = Object.entries(m).sort((a, b) => b[1].q - a[1].q || b[1].v - a[1].v).slice(0, n);
  return l.length ? `<div class="cx-top">${l.map(([k, x], i) => `<div><span>${i + 1}º</span><b>${esc(k)}</b><small>${pl(x.q, 'peça')}</small><strong>${brl(x.v)}</strong></div>`).join('')}</div>` : '<p class="hint">Sem vendas.</p>';
}
async function buscaPeriodo(ini, fim) {
  const k = ini + fim; G.cache = G.cache || {};
  if (G.cache[k]) return G.cache[k];
  const { getDocs, query, collection, where } = D.fs;
  const [vs, ms] = await Promise.all([getDocs(query(collection(D.db, 'vendas'), where('data', '>=', ini), where('data', '<=', fim))), getDocs(query(collection(D.db, 'caixa'), where('data', '>=', ini), where('data', '<=', fim)))]);
  const r = { vs: vs.docs.map(d => ({ id: d.id, ...d.data() })).filter(v => v.status !== 'cancelada'), ms: ms.docs.map(d => d.data()).filter(m => !m.estornado) };
  if (fim < hoje()) G.cache[k] = r; // período que já passou não muda: guarda
  return r;
}
const somaF = vs => { const o = {}; vs.forEach(v => { if (v.forma === 'carne') o.carne = (o.carne || 0) + valorVenda(v); else partesPag(v).forEach(p => { o[p.forma] = (o[p.forma] || 0) + (+p.valor || 0); }); }); return o; };
const kpis = (vs, ms, ant, rot) => {
  const tot = vs.reduce((a, v) => a + valorVenda(v), 0), pecas = vs.reduce((a, v) => a + (v.itens || []).reduce((s, x) => s + (x.dev ? 0 : +x.qtd || 0), 0), 0);
  const desp = ms.filter(m => m.tipo === 'despesa').reduce((a, m) => a + (+m.valor || 0), 0), rec = ms.filter(m => m.tipo === 'recebimento').reduce((a, m) => a + (+m.valor || 0), 0);
  const tAnt = ant ? ant.vs.reduce((a, v) => a + valorVenda(v), 0) : null;
  return `<div class="g-resumo cx-k"><div class="destaque"><small>Vendido</small><b>${brl(tot)}</b>${tAnt != null ? varTxt(tot, tAnt, rot) : ''}</div><div><small>Vendas</small><b>${vs.length}</b><em class="n">${pecas} peças</em></div><div><small>Ticket médio</small><b>${brl(vs.length ? tot / vs.length : 0)}</b></div><div><small>Recebido de carnê</small><b>${brl(rec)}</b></div><div><small>Despesas</small><b>${brl(desp)}</b></div><div><small>Saldo</small><b>${brl(tot + rec - desp)}</b></div></div>`;
};
async function pintaPer() {
  const box = document.getElementById('cxPerBox'); if (!box) return;
  const per = G.per, H = hoje();
  const nav = per === 'mes'
    ? `<div class="cx-nav"><button type="button" class="btn btn-soft" data-pmv="-1">‹</button><b>${MESES[+G.mes.slice(5) - 1]} ${G.mes.slice(0, 4)}</b><button type="button" class="btn btn-soft" data-pmv="1" ${G.mes >= H.slice(0, 7) ? 'disabled' : ''}>›</button></div>`
    : `<div class="cx-nav"><button type="button" class="btn btn-soft" data-pmv="-1">‹</button><b>${G.ano}</b><button type="button" class="btn btn-soft" data-pmv="1" ${G.ano >= +H.slice(0, 4) ? 'disabled' : ''}>›</button></div>`;
  box.innerHTML = nav + '<div class="hr-esq">' + '<div><i></i><span><b></b><b></b></span></div>'.repeat(3) + '</div>';
  const pedido = per + G.mes + G.ano; G.pedido = pedido;
  try {
    if (per === 'mes') {
      const [y, m] = G.mes.split('-').map(Number), ini = G.mes + '-01', fim = G.mes + '-31', antK = ymd(new Date(y, m - 2, 1)).slice(0, 7);
      const [r, ant] = await Promise.all([buscaPeriodo(ini, fim), buscaPeriodo(antK + '-01', antK + '-31')]); if (G.pedido !== pedido) return;
      if (G.mes === H.slice(0, 7)) ant.vs = ant.vs.filter(v => +String(v.data).slice(8) <= +H.slice(8)); // mês em andamento: compara até o mesmo dia
      const nd = new Date(y, m, 0).getDate(), dias = Array.from({ length: nd }, (_, i) => G.mes + '-' + String(i + 1).padStart(2, '0'));
      const porD = {}; r.vs.forEach(v => { porD[v.data] = (porD[v.data] || 0) + valorVenda(v); });
      const melhor = Object.entries(porD).sort((a, b) => b[1] - a[1])[0];
      box.innerHTML = nav + kpis(r.vs, r.ms, ant, 'vs. ' + MESES[+antK.slice(5) - 1].toLowerCase() + (G.mes === H.slice(0, 7) ? ' até dia ' + +H.slice(8) : '')) +
        `<p class="sec">Vendas por dia${melhor ? ` <span class="muted">· melhor dia ${dBr(melhor[0]).slice(0, 5)} (${brl(melhor[1])})</span>` : ''}</p>` +
        barrasSvg(dias.filter(d => d <= H).map(d => ({ r: d.slice(8), v: porD[d] || 0, t: `${dBr(d)}: ${brl(porD[d] || 0)} · toque para ver as vendas`, at: `data-ir-dia="${d}"` }))) +
        `<div class="cx-2"><div><p class="sec">Por forma de pagamento</p>${formasHtml(somaF(r.vs))}</div><div><p class="sec">Peças que mais saíram</p>${topPecas(r.vs)}</div></div>` +
        `<p class="sec">Dias do mês</p><div class="cx-lista">${dias.filter(d => porD[d]).reverse().map(d => `<button type="button" data-ir-dia="${d}"><span>${dBr(d).slice(0, 5)} · ${['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][new Date(d + 'T12:00:00').getDay()]}</span><small>${pl(r.vs.filter(v => v.data === d).length, 'venda')}</small><b>${brl(porD[d])}</b></button>`).join('') || '<p class="hint">Nenhuma venda neste mês.</p>'}</div>`;
    } else {
      const ini = G.ano + '-01-01', fim = G.ano + '-12-31';
      const [r, ant] = await Promise.all([buscaPeriodo(ini, fim), buscaPeriodo((G.ano - 1) + '-01-01', (G.ano - 1) + '-12-31')]); if (G.pedido !== pedido) return;
      const antK = G.ano === +H.slice(0, 4) ? { ...ant, vs: ant.vs.filter(v => String(v.data).slice(5) <= H.slice(5)) } : ant; // ano em andamento: até a mesma data
      const pm = vs => { const o = Array(12).fill(0); vs.forEach(v => { o[+String(v.data).slice(5, 7) - 1] += valorVenda(v); }); return o; };
      const a1 = pm(r.vs), a0 = pm(ant.vs), ult = G.ano === +H.slice(0, 4) ? +H.slice(5, 7) : 12;
      box.innerHTML = nav + kpis(r.vs, r.ms, antK, 'vs. ' + (G.ano - 1) + (antK !== ant ? ' até hoje' : '')) +
        `<p class="sec">Vendas por mês <span class="leg"><i style="background:#151515"></i>${G.ano} <i style="background:#a3a3a3"></i>${G.ano - 1}</span></p>` +
        barrasSvg(MES3.slice(0, ult).map((n, i) => ({ r: n, v: a1[i], v2: a0[i], t: `${MESES[i]}: ${brl(a1[i])} (${G.ano - 1}: ${brl(a0[i])}) · toque para abrir o mês`, at: `data-ir-mes="${G.ano}-${String(i + 1).padStart(2, '0')}"` }))) +
        `<div class="cx-2"><div><p class="sec">Por forma de pagamento</p>${formasHtml(somaF(r.vs))}</div><div><p class="sec">Peças que mais saíram no ano</p>${topPecas(r.vs, 10)}</div></div>` +
        `<p class="sec">Meses</p><div class="cx-lista">${MES3.map((n, i) => i).filter(i => a1[i] || a0[i]).reverse().map(i => `<button type="button" data-ir-mes="${G.ano}-${String(i + 1).padStart(2, '0')}"><span>${MESES[i]}</span><small>${pl(r.vs.filter(v => +String(v.data).slice(5, 7) === i + 1).length, 'venda')}${a0[i] ? ' · ' + varTxt(a1[i], a0[i], 'vs. ' + (G.ano - 1)) : ''}</small><b>${brl(a1[i])}</b></button>`).join('') || '<p class="hint">Nenhuma venda neste ano.</p>'}</div>`;
    }
  } catch (e) { console.warn('caixa período', e); if (G.pedido === pedido) box.innerHTML = nav + '<p class="hint">Não consegui carregar. Confira a internet.</p>'; }
}
// lista de cada venda do dia escolhido, com gráfico por hora
function pintaVendasDia() {
  const box = document.getElementById('cxVendas'); if (!box) return;
  const vs = [...G.vendasDia].sort((a, b) => String(b.em).localeCompare(String(a.em))), ok = vs.filter(v => v.status !== 'cancelada');
  document.getElementById('cxVdN').textContent = vs.length ? `· ${pl(ok.length, 'venda')}${vs.length > ok.length ? ` · ${pl(vs.length - ok.length, 'cancelada')}` : ''}` : '';
  const porH = {}; ok.forEach(v => { const h = new Date(v.em).getHours(); porH[h] = (porH[h] || 0) + valorVenda(v); });
  const hs = Object.keys(porH).map(Number); const hi = Math.min(8, ...hs), hf = Math.max(18, ...hs);
  document.getElementById('cxHoras').innerHTML = ok.length > 1 ? barrasSvg(Array.from({ length: hf - hi + 1 }, (_, i) => hi + i).map(h => ({ r: h + 'h', v: porH[h] || 0, t: `${h}h: ${brl(porH[h] || 0)}` })), { alt: 140 }) : '';
  const canc = vs.filter(v => v.status === 'cancelada'), abre = box.querySelector('.vd-canc')?.open, li = v => `<button type="button" class="vd-venda cx-vd${v.status === 'cancelada' ? ' canc' : ''}" data-vd="${esc(v.id)}"><span>${hm(v.em)}</span><div><b>${esc(resumoItens(v) || 'Venda')}</b><small>${esc(v.cliente || 'Cliente não informado')} · ${FNOME[v.forma] || v.forma || ''}${v.status === 'cancelada' ? ' · cancelada' : ''}</small></div><b class="${v.total < 0 ? 'neg' : ''}">${brl(v.total)}</b></button>`;
  box.innerHTML = (ok.map(li).join('') || '<p class="hint">Nenhuma venda neste dia.</p>') + (canc.length ? `<details class="vd-canc"${abre ? ' open' : ''}><summary>Vendas canceladas <b>${canc.length}</b></summary><div>${canc.map(li).join('')}</div></details>` : '');
}
/* Localizar venda (como no SMB): procura por período, cliente, peça/código e forma; inclui as canceladas ("vendas excluídas") */
export function localizarVenda() {
  const hj = hoje(), menos = n => { const d = new Date(hj + 'T12:00:00'); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
  let cache = { ini: '', lista: [] };
  openSheet({ title: 'Localizar venda', build(body) {
    body.innerHTML = `<div class="lv-f"><input id="lvTxt" type="search" placeholder="Cliente, peça, código ou nº da venda" autocomplete="off">
      <select id="lvPer"><option value="0">Hoje</option><option value="7" selected>Últimos 7 dias</option><option value="30">Últimos 30 dias</option><option value="90">Últimos 3 meses</option><option value="d">Um dia…</option></select><input id="lvDia" type="date" hidden value="${hj}">
      <select id="lvForma"><option value="">Todas as formas</option>${Object.entries(FNOME).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>
      <label class="checkline lv-ex"><input type="checkbox" id="lvExc"> Só canceladas (excluídas)</label></div>
      <div class="lv-res" id="lvRes"><div class="hr-esq">${'<div><i></i><span><b></b><b></b></span></div>'.repeat(4)}</div></div>`;
    const $b = s => body.querySelector(s), txt = $b('#lvTxt'), per = $b('#lvPer'), dia = $b('#lvDia'), fo = $b('#lvForma'), exc = $b('#lvExc'), res = $b('#lvRes');
    const pinta = () => {
      const t = norm(txt.value.trim()), um = per.value === 'd' ? dia.value : '';
      const vs = cache.lista.filter(v => (!um || v.data === um) && (!fo.value || partesPag(v).some(p => p.forma === fo.value)) && (exc.checked ? v.status === 'cancelada' : true)
        && (!t || norm([v.cliente, ...(v.itens || []).map(x => x.nome + ' ' + (x.code || ''))].join(' ')).includes(t) || (/^\d+$/.test(t) && +v.numero === +t) || String(v.id).toLowerCase().includes(t)))
        .sort((a, b) => String(b.em).localeCompare(String(a.em)));
      const ok = vs.filter(v => v.status !== 'cancelada'), tot = ok.reduce((a, v) => a + (+v.total || 0), 0);
      res.innerHTML = vs.length ? `<p class="lv-tot">${pl(vs.length, 'venda')}${exc.checked ? '' : ` · total ${brl(tot)}`}</p><div class="lv-h"><span>Data</span><span>Cliente / peças</span><span>Pagamento</span><span>Total</span></div>` + vs.slice(0, 300).map(v => `<button type="button" class="lv-r${v.status === 'cancelada' ? ' canc' : ''}" data-v="${esc(v.id)}"><span>${dBr(v.data)}<small>${hm(v.em)}${numVenda(v) ? ' · nº ' + numVenda(v) : ''}</small></span><span><b>${esc(v.cliente || 'Cliente balcão')}</b><small>${(v.itens || []).map(x => esc(x.nome) + (x.qtd > 1 ? ' ×' + x.qtd : '')).join(', ')}</small></span><span>${esc(Array.isArray(v.pagamentos) && v.pagamentos.length > 1 ? v.pagamentos.map(p => FNOME[p.forma] || p.forma).join(' + ') : (FNOME[v.forma] || v.forma || ''))}${v.status === 'cancelada' ? '<small class="lv-c">cancelada</small>' : ''}</span><b>${brl(v.total)}</b></button>`).join('')
        : '<div class="empty-state"><b>Nenhuma venda encontrada</b><span>Mude o período ou o que está procurando.</span></div>';
    };
    const carrega = async () => {
      const ini = per.value === 'd' ? dia.value : menos(+per.value || 0); if (!ini) return;
      if (cache.ini && cache.ini <= ini) return pinta();
      res.innerHTML = '<div class="hr-esq">' + '<div><i></i><span><b></b><b></b></span></div>'.repeat(3) + '</div>';
      try { const { getDocs, query, collection, where } = D.fs; const s = await getDocs(query(collection(D.db, 'vendas'), where('data', '>=', ini))); cache = { ini, lista: s.docs.map(d => ({ id: d.id, ...d.data() })) }; pinta(); }
      catch (e) { console.error(e); res.innerHTML = '<div class="empty-state"><b>Não consegui carregar</b><span>Confira a internet e tente de novo.</span></div>'; }
    };
    per.onchange = () => { dia.hidden = per.value !== 'd'; if (per.value === 'd') { cache = { ini: '', lista: [] }; } carrega(); };
    dia.onchange = () => { cache = { ini: '', lista: [] }; carrega(); };
    txt.oninput = pinta; fo.onchange = pinta; exc.onchange = pinta;
    res.onclick = e => { const b = e.target.closest('[data-v]'); if (b) abreVenda(cache.lista.find(v => v.id === b.dataset.v)); };
    carrega(); setTimeout(() => txt.focus(), 80);
  } });
}
function abreVenda(v) {
  if (!v) return;
  openSheet({ title: `Venda ${numVenda(v) ? numVenda(v) + ' · ' : v.espera ? 'aguardando internet · ' : 'das '}${hm(v.em)} · ${dBr(v.data)}`, build(body, { close }) {
    body.innerHTML = `<div class="vd-pag">${(v.itens || []).map(x => `<div class="vd-l"><span>${x.dev ? 'Devolvida: ' : ''}${x.qtd} × ${esc(x.nome)}${x.label ? ' · ' + esc(x.label) : ''}${x.code ? `<small> · cód ${esc(x.code)}</small>` : ''}</span><b>${brl((+x.preco || 0) * (+x.qtd || 0))}</b></div>`).join('')}
      ${v.desconto ? `<div class="vd-l"><span>Desconto</span><b>- ${brl(v.desconto)}</b></div>` : ''}<div class="vd-l vd-t"><span>Total</span><b>${brl(v.total)}</b></div>
      <div class="vd-l"><span>Pagamento</span><b>${Array.isArray(v.pagamentos) && v.pagamentos.length > 1 ? v.pagamentos.map(p => (FNOME[p.forma] || p.forma) + ' ' + brl(p.valor)).join(' + ') : (FNOME[v.forma] || v.forma || '—')}${v.forma === 'carne' && v.entrada ? ` (entrada ${brl(v.entrada)})` : ''}</b></div><div class="vd-l"><span>Cliente</span><b>${esc(v.cliente || '—')}</b></div>${v.por ? `<div class="vd-l"><span>Vendido por</span><b>${esc(String(v.por).split('@')[0])}</b></div>` : ''}
      ${v.status === 'cancelada' ? `<div class="vd-l"><span>Situação</span><b style="color:var(--bad)">Cancelada${v.canceladaEm ? ' em ' + dBr(v.canceladaEm.slice(0, 10)) : ''}</b></div>` : ''}</div>
      <div class="form-actions"><button type="button" class="btn btn-soft" id="avCupom">Reimprimir cupom</button>${v.status === 'cancelada' ? '' : '<button type="button" class="btn btn-soft" id="avCanc" style="color:var(--bad)">Cancelar venda</button>'}</div>`;
    body.querySelector('#avCupom').onclick = () => imprimeCupom(v);
    const c = body.querySelector('#avCanc'); if (c) c.onclick = async () => { close(); await cancelarVenda(v); };
  } });
}

const mesLogo = () => { if (G.per !== 'dia') { G.cache = {}; } };
/* venda feita sem internet entra no Caixa na hora */
addEventListener('bc-fila', () => { if (!G.unsubs.some(u => u.dia)) return; G.vendasDia = comFila(G.vendasBanco || [], G.dia); G.mov = movComFila(G.movBanco || [], G.dia); G.carnes = carnesComFila(G.carnesBanco || []); pintaCaixa(); pintaClientes(); G.redesenhaCliente && G.redesenhaCliente(); });
function escutaDia() {
  G.unsubs.filter(u => u.dia).forEach(u => u()); G.unsubs = G.unsubs.filter(u => !u.dia);
  const { onSnapshot, query, collection, where } = D.fs;
  const a = onSnapshot(query(collection(D.db, 'caixa'), where('data', '==', G.dia)), s => { G.movBanco = s.docs.map(d => ({ id: d.id, ...d.data() })); G.mov = movComFila(G.movBanco, G.dia); pintaCaixa(); mesLogo(); }, e => console.warn('caixa', e.code));
  const b = onSnapshot(query(collection(D.db, 'vendas'), where('data', '==', G.dia)), s => { G.vendasBanco = s.docs.map(d => ({ id: d.id, ...d.data() })); G.vendasDia = comFila(G.vendasBanco, G.dia); pintaCaixa(); mesLogo(); }, e => console.warn('vendas', e.code));
  a.dia = b.dia = true; G.unsubs.push(a, b);
}

/* ---------------------------------------------------------------- */
/* Entrada de mercadoria (compras)                                     */
/* ---------------------------------------------------------------- */
export function entradaMercadoria() {
  const linhas = [], idEntrada = D.fs.doc(D.fs.collection(D.db, 'compras')).id;
  openSheet({ title: 'Entrada de mercadoria', build(body, { close }) {
    body.innerHTML = `<button type="button" class="nf-atalho" id="emFoto"><span>📷</span><span><b>Tirar foto da nota do fornecedor</b><small>A IA lê as peças, tamanhos, cores e preços e já prepara o cadastro</small></span><i>›</i></button>
      <p class="hint">Ou bipe cada peça que chegou (cada bipe soma 1) ou procure pelo nome. No fim, toque em Somar no estoque.</p>
      <label>Fornecedor (opcional)<input id="emF" maxlength="60" autocomplete="off"></label>
      <div class="vd-scan em-scan"><input id="emS" placeholder="Bipe a etiqueta ou digite o código / nome" autocomplete="off"></div><div id="emSug" class="cd-lista" hidden></div>
      <div id="emL" class="vd-cart"></div>
      <label class="checkline"><input type="checkbox" id="emPago"> Paguei agora com dinheiro do caixa (lança como despesa)</label>
      <div class="vd-l vd-t"><span id="emQ">0 peças</span><b id="emT">R$ 0,00</b></div>
      <div class="form-actions"><button type="button" class="primary" id="emOk" disabled>Somar no estoque</button></div>`;
    body.querySelector('#emFoto').onclick = () => { close(); entradaPorFoto(); };
    const S = body.querySelector('#emS'), sug = body.querySelector('#emSug');
    const pinta = () => {
      body.querySelector('#emL').innerHTML = linhas.map((l, i) => `<div class="vd-it"><i></i><div class="vd-n"><b>${esc(l.nome)}</b><small>${esc(l.label || '')} ${esc(l.code || '')}${l.novo ? ' · peça nova' : ''}</small></div><div class="vstep"><button type="button" class="ibtn" data-q="${i}" data-d="-1">${icon('minus', 16)}</button><input type="number" min="1" value="${l.qtd}" data-qi="${i}"><button type="button" class="ibtn" data-q="${i}" data-d="1">${icon('plus', 16)}</button></div><label class="em-custo">Custo un.<input type="number" min="0" step="0.01" value="${l.custo || ''}" data-ci="${i}" placeholder="0,00"></label><button type="button" class="ibtn" data-rm="${i}">${icon('x', 16)}</button></div>`).join('') || '<p class="hint">Nenhuma peça ainda.</p>';
      const q = linhas.reduce((a, l) => a + l.qtd, 0), t = linhas.reduce((a, l) => a + l.qtd * (+l.custo || 0), 0);
      body.querySelector('#emQ').textContent = q + (q === 1 ? ' peça' : ' peças'); body.querySelector('#emT').textContent = brl(t); body.querySelector('#emOk').disabled = !linhas.length;
    };
    const add = (p, key, code) => { const l = linhas.find(x => x.pid === p.id && x.key === key); if (l) l.qtd++; else linhas.unshift({ pid: p.id, key, code: code || (p.barcodes || {})[key] || '', nome: p.name, label: key === '_' ? '' : String(key).split('|').filter(Boolean).join(' · '), qtd: 1, custo: p.custo || '' }); D.beep(); pinta(); };
    const envia = async () => {
      const t = S.value.trim(); if (!t) return; S.value = ''; sug.hidden = true;
      if (/\d{4,}/.test(t)) { const r = await D.achaPorCodigo(t).catch(() => null); if (r) return add(r.p, r.key, t); return pecaNova(t, p => add(p, '_', t)); }
      const ps = D.products().filter(p => norm(p.name).includes(norm(t))).slice(0, 8);
      sug.hidden = false; sug.innerHTML = ps.map(p => `<div class="cd-p"><span><b>${esc(p.name)}</b></span><div class="chips">${(p.variants && Object.keys(p.variants).length ? Object.keys(p.variants) : ['_']).map(k => `<button type="button" class="chip" data-pid="${esc(p.id)}" data-k="${esc(k)}">${esc(k === '_' ? 'Adicionar' : k.split('|').filter(Boolean).join(' · '))}</button>`).join('')}</div></div>`).join('') || '<p class="hint">Nenhuma peça com esse nome.</p>';
    };
    S.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); envia(); } });
    sug.onclick = e => { const b = e.target.closest('[data-pid]'); if (!b) return; add(D.products().find(p => p.id === b.dataset.pid), b.dataset.k); sug.hidden = true; S.focus(); };
    body.querySelector('#emL').addEventListener('click', e => { const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]'); if (q) { const l = linhas[+q.dataset.q]; l.qtd = Math.max(1, l.qtd + (+q.dataset.d)); pinta(); } if (rm) { linhas.splice(+rm.dataset.rm, 1); pinta(); } });
    body.querySelector('#emL').addEventListener('change', e => { const qi = e.target.closest('[data-qi]'), ci = e.target.closest('[data-ci]'); if (qi) linhas[+qi.dataset.qi].qtd = Math.max(1, Math.floor(+qi.value || 1)); if (ci) linhas[+ci.dataset.ci].custo = Math.max(0, +ci.value || 0); pinta(); });
    setTimeout(() => S.focus(), 80); pinta();
    body.querySelector('#emOk').onclick = async e => {
      e.currentTarget.disabled = true;
      const bt = e.currentTarget, total = r2(linhas.reduce((a, l) => a + l.qtd * (+l.custo || 0), 0));
      const item = { id: idEntrada, tipo: 'entrada', em: new Date().toISOString(), data: hoje(), forn: body.querySelector('#emF').value.trim(), pago: body.querySelector('#emPago').checked, total, por: D.email(), linhas: linhas.map(l => ({ pid: l.pid, key: l.key, nome: l.nome, label: l.label, code: l.code, qtd: l.qtd, custo: +l.custo || 0 })) };
      try {
        const { espera } = await fazOuGuarda(item); if (espera) baixaAqui(item.linhas, -1);
        close(); toast(`${linhas.reduce((a, l) => a + l.qtd, 0)} peças somadas no estoque.${espera ? ' Vai para a nuvem quando a internet voltar.' : ''}`, { type: 'success' });
      } catch (err) { console.error(err); bt.disabled = false; toast('Não consegui salvar a entrada. Confira a internet.', { type: 'error' }); }
    };
  } });
}
/* Etiqueta que o sistema não conhece: cadastra a peça na hora (nome, preço, categoria) */
export function pecaNova(code, cb) {
  openSheet({ title: 'Peça nova', build(body, { close }) {
    body.innerHTML = `<p class="hint">O código <b>${esc(code)}</b> ainda não está em nenhuma peça. Cadastre rapidinho (depois dá pra colocar foto, tamanhos e cores).</p>
      <label>Nome da peça<input id="pnN" maxlength="100" autocomplete="off"></label><label>Preço de venda (R$)<input id="pnP" type="number" min="0.01" step="0.01" inputmode="decimal"></label>
      <div class="field"><span class="lbl">Categoria</span><div class="chips" id="pnC">${D.categorias().map((c, i) => `<button type="button" class="chip${i ? '' : ' on'}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>
      <div class="form-actions"><button type="button" class="secondary" id="pnLiga">É uma peça que já existe</button><button type="button" class="primary" id="pnOk">Cadastrar</button></div>`;
    body.querySelector('#pnC').onclick = e => { const x = e.target.closest('.chip'); if (x) body.querySelectorAll('#pnC .chip').forEach(y => y.classList.toggle('on', y === x)); };
    setTimeout(() => body.querySelector('#pnN').focus(), 60);
    body.querySelector('#pnLiga').onclick = () => { close(); D.ligarCodigo(code); };
    body.querySelector('#pnOk').onclick = async () => {
      const nome = body.querySelector('#pnN').value.trim(), preco = r2(+body.querySelector('#pnP').value || 0);
      if (nome.length < 2 || !(preco > 0)) return toast('Coloque o nome e o preço.', { type: 'error' });
      const t = new Date().toISOString(), id = 'smb-' + code;
      const p = { name: nome, model: '', collection: '', category: body.querySelector('#pnC .on')?.dataset.c || 'Outros', description: '', price: preco, salePrice: 0, onSale: false, featured: false, matchWith: '', sizes: '', colors: '', stock: 0, variants: {}, image: '', images: [], colorPhotos: [], video: '', barcodes: { _: code }, codes: [code], createdAt: t, updatedAt: t };
      try { await D.fs.setDoc(D.fs.doc(D.db, 'products', id), p); close(); cb({ id, ...p }); } catch (e) { console.error(e); toast('Não consegui cadastrar. Confira a internet.', { type: 'error' }); }
    };
  } });
}

/* ---------------------------------------------------------------- */
/* Janela de impressão (mesmo formato do cupom)                        */
/* ---------------------------------------------------------------- */
function cab() { const a = document.getElementById('address')?.value || D.C.defaults?.address || '', w = document.getElementById('whatsapp')?.value || D.C.defaults?.whatsapp || ''; return `<div class="c g">${esc(D.C.name || '')}</div><div class="c">${esc(a)}</div>${w ? `<div class="c">WhatsApp ${esc(telFmt(w))}</div>` : ''}<hr>`; }
function janela(titulo, corpo) { imprimeHtml(cupomHtml(esc(titulo), corpo)); }

/* ---------------------------------------------------------------- */
export function initGestao(deps) {
  D = deps; G.dia = hoje(); initNotaFoto(deps); montaClientes(); montaCaixa();
}
export function gestaoLogin() {
  const { onSnapshot, query, collection, where, limit } = D.fs;
  G.unsubs.forEach(u => u()); G.unsubs = [];
  G.unsubs.push(onSnapshot(query(collection(D.db, 'clientes'), limit(2000)), s => { G.clientes = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.nome && !c.removido); pintaClientes(); }, e => console.warn('clientes', e.code)));
  G.unsubs.push(onSnapshot(query(collection(D.db, 'carnes'), where('status', 'in', ['aberto', 'quitado'])), s => {
    G.carnesBanco = s.docs.map(d => ({ id: d.id, ...d.data() })); G.carnes = carnesComFila(G.carnesBanco); pintaClientes(); G.redesenhaCliente && G.redesenhaCliente();
    const atr = atrasadas().length, b = document.getElementById('clBadge'); if (b) { b.hidden = !atr; b.textContent = atr > 9 ? '9+' : atr; }
  }, e => console.warn('carnes', e.code)));
  escutaDia();
}
export function gestaoLogout() { G.unsubs.forEach(u => u()); G.unsubs = []; G.clientes = []; G.carnes = []; G.mov = []; G.vendasDia = []; G.movBanco = G.carnesBanco = G.vendasBanco = []; }
