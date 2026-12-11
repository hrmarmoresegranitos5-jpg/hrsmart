/* ============================================================
   gestao.js — o que o Janiel usava no SMB Store, dentro do painel:
   • Clientes (rápido: só nome e WhatsApp quando precisar) com histórico e quanto deve
   • Carnê / contas a receber: parcelas, receber, recibo, cobrança no WhatsApp
   • Caixa: abertura, despesas, sangria, suprimento, fechamento e fluxo do mês
   • Entrada de mercadoria (compras): bipa e soma no estoque
   ============================================================ */
import { toast, confirmDialog, openSheet, icon } from './ui.js';
import { imprimeHtml, cupomHtml } from './imprimir.js?v=2';

let D = null;
const G = { clientes: [], carnes: [], mov: [], vendasDia: [], dia: '', unsubs: [], mes: null };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const hoje = () => ymd(new Date());
const dBr = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : '';
const telFmt = t => { const n = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return n.length === 11 ? `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}` : n.length === 10 ? `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}` : t || ''; };
const waLink = (tel, msg) => { let n = String(tel || '').replace(/\D/g, ''); if (n && n.length <= 11) n = '55' + n; return 'https://wa.me/' + n + '?text=' + encodeURIComponent(msg); };
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const FORMAS = { dinheiro: 'Dinheiro', pix: 'Pix', debito: 'Cartão de débito', credito: 'Cartão de crédito' };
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
export function escolherCliente(cb, { obrigaTel = false } = {}) {
  openSheet({ title: 'Cliente', build(body, { close }) {
    body.innerHTML = `<input id="ecBusca" placeholder="Nome ou WhatsApp" autocomplete="off"><div id="ecLista" class="cd-lista"></div>
      <p class="sec">Cliente novo</p><div class="ec-novo"><input id="ecNome" placeholder="Nome" maxlength="60" autocomplete="off"><input id="ecTel" placeholder="WhatsApp (com DDD)" inputmode="tel" maxlength="20" autocomplete="off"><button type="button" class="primary" id="ecSalvar">Usar</button></div>`;
    const busca = body.querySelector('#ecBusca'), lista = body.querySelector('#ecLista');
    const pinta = () => {
      const t = norm(busca.value), dig = busca.value.replace(/\D/g, '');
      const cs = G.clientes.filter(c => !t || norm(c.nome).includes(t) || (dig.length >= 3 && String(c.telefone || '').replace(/\D/g, '').includes(dig))).slice(0, 25);
      lista.innerHTML = cs.map(c => { const dv = devendo(c.id); return `<button type="button" class="cd-p" data-id="${esc(c.id)}"><i class="ec-av">${esc((c.nome || '?').trim()[0] || '?')}</i><span><b>${esc(c.nome)}</b><small>${esc(telFmt(c.telefone))}${dv ? ` · <em class="dev">deve ${brl(dv)}</em>` : ''}</small></span></button>`; }).join('') || (t ? '<p class="hint">Ninguém com esse nome. Cadastre embaixo.</p>' : '');
      if (t && !/\d/.test(t)) body.querySelector('#ecNome').value = busca.value.trim().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
      if (dig.length >= 8) body.querySelector('#ecTel').value = busca.value.trim();
    };
    busca.oninput = pinta; pinta(); setTimeout(() => busca.focus(), 60);
    lista.onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const c = G.clientes.find(x => x.id === b.dataset.id); close(); cb(c); };
    body.querySelector('#ecSalvar').onclick = async () => {
      const nome = body.querySelector('#ecNome').value.trim(), tel = body.querySelector('#ecTel').value.replace(/\D/g, '');
      if (nome.length < 2) return toast('Escreva o nome do cliente.', { type: 'error' });
      if (obrigaTel && tel.length < 10) return toast('No carnê, coloque o WhatsApp com DDD pra poder cobrar.', { type: 'error' });
      const c = await salvaCliente({ nome, telefone: tel });
      if (c) { close(); cb(c); }
    };
  } });
}
async function salvaCliente(dados, id) {
  const { doc, collection, setDoc } = D.fs;
  const ref = id ? doc(D.db, 'clientes', id) : doc(collection(D.db, 'clientes'));
  const c = { nome: dados.nome, telefone: dados.telefone || '', ...(dados.nascimento ? { nascimento: dados.nascimento } : {}), ...(id ? {} : { criadoEm: new Date().toISOString(), origem: 'painel' }) };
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
  const { runTransaction, doc, collection } = D.fs, ref = doc(D.db, 'carnes', carne.id), mref = doc(collection(D.db, 'caixa'));
  let rec = null;
  await runTransaction(D.db, async tx => {
    const s = await tx.get(ref); if (!s.exists()) throw new Error('carnê não existe');
    const c = s.data(), ps = (c.parcelas || []).map(p => ({ ...p })), p = ps.find(x => x.n === n);
    if (!p || p.pago) throw new Error('já paga');
    p.pago = true; p.pagoEm = new Date().toISOString(); p.forma = forma; rec = { ...p };
    const quitado = ps.every(x => x.pago);
    tx.update(ref, { parcelas: ps, status: quitado ? 'quitado' : 'aberto', ...(quitado ? { quitadoEm: new Date().toISOString() } : {}) });
    tx.set(mref, { tipo: 'recebimento', data: hoje(), em: new Date().toISOString(), valor: +p.valor, forma, desc: `Carnê ${c.clienteNome} · parcela ${n}/${ps.length}`, carneId: carne.id, clienteId: c.clienteId, por: D.email() });
  });
  return rec;
}
export function imprimeCarne(c) {
  const ps = c.parcelas || [];
  janela('Carnê', `${cab()}<div class="c b">CARNÊ DE PAGAMENTO</div><div class="c">${esc(c.clienteNome)}${c.telefone ? ' · ' + esc(telFmt(c.telefone)) : ''}</div><div class="c">Compra de ${dBr(c.data)} · total ${brl(c.total)}${c.entrada ? ` · entrada ${brl(c.entrada)}` : ''}</div><hr>
    ${ps.map(p => `<div class="l"><span>Parcela ${p.n}/${ps.length} · vence ${dBr(p.venc)}</span><span class="b">${brl(p.valor)}</span></div><div class="l" style="font-size:10px;margin-bottom:6px"><span>${p.pago ? 'PAGO em ' + dBr(String(p.pagoEm).slice(0, 10)) : 'Pago em ___/___ ass. ________'}</span></div>`).join('')}
    <hr><div class="c">Pague em dia e continue comprando no carnê 🤝</div><div class="c" style="font-size:10px">Não é documento fiscal</div>`);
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
  box.querySelector('#clResumo').innerHTML = `<div><small>A receber</small><b>${brl(totalAberto)}</b></div><div class="${atr.length ? 'alerta' : ''}"><small>Atrasado</small><b>${brl(atrV)}</b><em>${atr.length} parcela(s)</em></div><div><small>Vence hoje</small><b>${brl(hojeV.reduce((a, p) => a + p.valor, 0))}</b><em>${hojeV.length} parcela(s)</em></div><div><small>Clientes</small><b>${G.clientes.length}</b></div>`;
  let cs = G.clientes.slice();
  if (filtro === 'devendo') cs = cs.filter(c => devendo(c.id) > 0);
  if (filtro === 'atraso') cs = cs.filter(c => atrasadas(c.id).length);
  if (t) cs = cs.filter(c => norm(c.nome).includes(t) || String(c.telefone || '').replace(/\D/g, '').includes(t.replace(/\D/g, '') || '§'));
  cs.sort((a, b) => (atrasadas(b.id).length - atrasadas(a.id).length) || (devendo(b.id) - devendo(a.id)) || String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
  box.querySelector('#clLista').innerHTML = cs.slice(0, 300).map(c => { const dv = devendo(c.id), at = atrasadas(c.id).length; return `<button type="button" class="cl-it${at ? ' atr' : ''}" data-cl="${esc(c.id)}"><i class="ec-av">${esc((c.nome || '?').trim()[0] || '?')}</i><span><b>${esc(c.nome)}</b><small>${esc(telFmt(c.telefone)) || 'sem WhatsApp'}</small></span>${dv ? `<em class="dev">${at ? at + ' atrasada(s) · ' : ''}deve ${brl(dv)}</em>` : ''}</button>`; }).join('') || '<div class="empty-state"><b>Nenhum cliente aqui</b><span>Cadastre na hora da venda ou no botão Novo cliente.</span></div>';
  if (!cs.length) { const q = box.querySelector('#clBusca').value.trim(); box.querySelector('#clLista').innerHTML = `<button type="button" class="cl-novo" data-novo><span>${icon('plus', 22)}</span><b>${q ? `Cadastrar “${esc(q)}”` : 'Cadastrar o primeiro cliente'}</b><small>${q ? 'Ninguém com esse nome ainda. Toque para cadastrar agora.' : 'Nome e WhatsApp, leva 10 segundos.'}</small></button>`; }
}
function montaClientes() {
  const box = document.getElementById('tab-clientes'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="g-resumo" id="clResumo"></div>
    <div class="g-bar"><input id="clBusca" type="search" placeholder="Procurar cliente (nome ou WhatsApp)" autocomplete="off"><button type="button" class="primary" id="clNovo">${icon('plus', 18)}Novo cliente</button></div>
    <div class="chips" id="clFiltro"><button type="button" class="chip on" data-f="todos">Todos</button><button type="button" class="chip" data-f="devendo">Devendo</button><button type="button" class="chip" data-f="atraso">Em atraso</button></div>
    <div id="clLista" class="cl-lista"></div>`;
  box.querySelector('#clBusca').oninput = pintaClientes;
  box.querySelector('#clFiltro').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; box.querySelectorAll('#clFiltro .chip').forEach(x => x.classList.toggle('on', x === b)); pintaClientes(); };
  box.querySelector('#clNovo').onclick = () => { const t = box.querySelector('#clBusca').value.trim(); editaCliente(novoDe(t)); };
  box.querySelector('#clLista').onclick = e => { if (e.target.closest('[data-novo]')) return editaCliente(novoDe(box.querySelector('#clBusca').value.trim())); const b = e.target.closest('[data-cl]'); if (b) abreCliente(b.dataset.cl); };
  pintaClientes();
}
const novoDe = t => /^[\d\s()+-]{8,}$/.test(t) ? { telefone: t.replace(/\D/g, '') } : { nome: t.replace(/(^|\s)\S/g, x => x.toUpperCase()) };
function editaCliente(c = {}) {
  openSheet({ title: c.id ? 'Editar cliente' : 'Novo cliente', build(body, { close }) {
    body.innerHTML = `<label>Nome<input id="ecN" value="${esc(c.nome || '')}" maxlength="60"></label><label>WhatsApp (com DDD)<input id="ecT" value="${esc(c.telefone || '')}" inputmode="tel" maxlength="20"></label><label>Aniversário (opcional)<input id="ecA" type="date" value="${esc(c.nascimento || '')}"></label><div class="form-actions"><button type="button" class="primary" id="ecOk">Salvar</button></div>`;
    const nI = body.querySelector('#ecN'), tI = body.querySelector('#ecT');
    setTimeout(() => (c.nome && !c.telefone ? tI : nI).focus(), 80);
    nI.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); tI.focus(); } };
    tI.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); body.querySelector('#ecOk').click(); } };
    body.querySelector('#ecOk').onclick = async () => {
      const nome = body.querySelector('#ecN').value.trim(); if (nome.length < 2) return toast('Escreva o nome.', { type: 'error' });
      const r = await salvaCliente({ nome, telefone: body.querySelector('#ecT').value.replace(/\D/g, ''), nascimento: body.querySelector('#ecA').value }, c.id);
      if (r) { if (c.id) Object.assign(G.clientes.find(x => x.id === c.id) || {}, r); close(); toast('Cliente salvo.', { type: 'success' }); pintaClientes(); }
    };
  } });
}
async function abreCliente(id) {
  const c = G.clientes.find(x => x.id === id); if (!c) return;
  let compras = [];
  try { const { getDocs, query, collection, where } = D.fs; const s = await getDocs(query(collection(D.db, 'vendas'), where('clienteId', '==', id))); compras = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(v => v.status !== 'cancelada').sort((a, b) => String(b.em).localeCompare(String(a.em))); } catch (e) { console.warn(e); }
  openSheet({ title: c.nome, build(body, { close }) {
    const pinta = () => {
      const meus = G.carnes.filter(x => x.clienteId === id && x.status !== 'cancelado').sort((a, b) => String(b.em).localeCompare(String(a.em)));
      const gasto = compras.reduce((a, v) => a + (+v.total || 0), 0), dv = devendo(id), atr = atrasadas(id);
      body.innerHTML = `<div class="cl-top"><div><small>WhatsApp</small><b>${esc(telFmt(c.telefone)) || '—'}</b></div><div><small>Comprou</small><b>${brl(gasto)}</b><em>${compras.length} compra(s)</em></div><div class="${dv ? 'alerta' : ''}"><small>Deve</small><b>${brl(dv)}</b>${atr.length ? `<em>${atr.length} atrasada(s)</em>` : ''}</div></div>
        <div class="pc-acts">${c.telefone ? `<a class="secondary" target="_blank" rel="noopener" href="${esc(waLink(c.telefone, 'Olá, ' + c.nome.split(' ')[0] + '! Aqui é da ' + D.C.name + ' 😊'))}">WhatsApp</a>` : ''}${atr.length ? '<button type="button" class="primary" id="clCobrar">Cobrar atrasadas</button>' : ''}<button type="button" class="secondary" id="clEd">Editar</button></div>
        ${meus.length ? '<p class="sec">Carnês</p>' : ''}${meus.map(m => `<div class="cn"><div class="cn-h"><b>Compra de ${dBr(m.data)} · ${brl(m.total)}</b><span class="${m.status === 'quitado' ? 'ok' : ''}">${m.status === 'quitado' ? 'Quitado' : 'Em aberto'}</span><button type="button" class="linkbtn" data-imp="${esc(m.id)}">Imprimir carnê</button></div>
          ${(m.parcelas || []).map(p => `<div class="cn-p${p.pago ? ' pago' : p.venc < hoje() ? ' atr' : ''}"><span>${p.n}/${m.parcelas.length}</span><span>vence ${dBr(p.venc)}</span><b>${brl(p.valor)}</b>${p.pago ? `<small>pago ${dBr(String(p.pagoEm).slice(0, 10))} · ${FORMAS[p.forma] || ''}</small>` : `<button type="button" class="btn btn-soft" data-rec="${esc(m.id)}" data-n="${p.n}">Receber</button>`}</div>`).join('')}</div>`).join('')}
        <p class="sec">Compras</p>${compras.slice(0, 30).map(v => `<div class="vd-venda"><span>${dBr(v.data)}</span><div><b>${(v.itens || []).map(x => esc(x.nome) + (x.qtd > 1 ? ' ×' + x.qtd : '')).join(', ')}</b><small>${FORMAS[v.forma] || (v.forma === 'carne' ? 'Carnê' : '')}</small></div><b>${brl(v.total)}</b></div>`).join('') || '<p class="hint">Nenhuma compra registrada ainda.</p>'}`;
      body.querySelector('#clEd').onclick = () => { close(); editaCliente(c); };
      body.querySelector('#clCobrar')?.addEventListener('click', () => { const por = {}; atr.forEach(p => { (por[p.carne.id] = por[p.carne.id] || { c: p.carne, ps: [] }).ps.push(p); }); const [primeiro] = Object.values(por); cobrar(primeiro.c, Object.values(por).flatMap(x => x.ps)); });
      body.querySelectorAll('[data-imp]').forEach(b => b.onclick = () => imprimeCarne(G.carnes.find(x => x.id === b.dataset.imp)));
      body.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => {
        const m = G.carnes.find(x => x.id === b.dataset.rec), n = +b.dataset.n, p = m.parcelas.find(x => x.n === n);
        openSheet({ title: `Receber parcela ${n}/${m.parcelas.length}`, build(b2, { close: fecha }) {
          b2.innerHTML = `<p class="hint">${esc(m.clienteNome)} · vence ${dBr(p.venc)}</p><div class="pc-preco" style="margin:6px 0 12px">${brl(p.valor)}</div><div class="chips" id="rcF">${Object.entries(FORMAS).map(([k, v], i) => `<button type="button" class="chip${i ? '' : ' on'}" data-f="${k}">${v}</button>`).join('')}</div><label class="checkline"><input type="checkbox" id="rcImp" checked> Imprimir recibo</label><div class="form-actions"><button type="button" class="primary" id="rcOk">Confirmar recebimento</button></div>`;
          b2.querySelector('#rcF').onclick = e => { const x = e.target.closest('[data-f]'); if (x) b2.querySelectorAll('#rcF .chip').forEach(y => y.classList.toggle('on', y === x)); };
          b2.querySelector('#rcOk').onclick = async e => {
            e.currentTarget.disabled = true; const forma = b2.querySelector('#rcF .on').dataset.f;
            try { const r = await receberParcela(m, n, forma); fecha(); toast(`Parcela recebida: ${brl(r.valor)}.`, { type: 'success' }); if (b2.querySelector('#rcImp').checked) imprimeRecibo(m, r); }
            catch (err) { console.error(err); e.currentTarget.disabled = false; toast('Não consegui registrar. Confira a internet.', { type: 'error' }); }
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
  vs.forEach(v => { if (v.forma === 'carne') { if (v.entrada) porForma.dinheiro += +v.entrada; } else porForma[v.forma] = (porForma[v.forma] || 0) + (+v.total || 0); });
  const rec = {}; mv.filter(m => m.tipo === 'recebimento').forEach(m => { rec[m.forma] = (rec[m.forma] || 0) + (+m.valor || 0); });
  const soma = t => mv.filter(m => m.tipo === t).reduce((a, m) => a + (+m.valor || 0), 0);
  const despDin = mv.filter(m => m.tipo === 'despesa' && m.forma === 'dinheiro').reduce((a, m) => a + (+m.valor || 0), 0);
  const abertura = soma('abertura'), sangria = soma('sangria'), suprimento = soma('suprimento'), despesas = soma('despesa');
  const vendido = vs.reduce((a, v) => a + (+v.total || 0), 0), recebido = Object.values(rec).reduce((a, b) => a + b, 0);
  const gaveta = abertura + (porForma.dinheiro || 0) + (rec.dinheiro || 0) + suprimento - sangria - despDin;
  return { vs, mv, porForma, rec, abertura, sangria, suprimento, despesas, vendido, recebido, gaveta, fechamento: mv.filter(m => m.tipo === 'fechamento').pop() };
}
function pintaCaixa() {
  const box = document.getElementById('tab-caixa'); if (!box || !box.dataset.ok) return;
  const R = resumoDia(), ehHoje = G.dia === hoje();
  box.querySelector('#cxResumo').innerHTML = `<div><small>Vendido</small><b>${brl(R.vendido)}</b><em>${R.vs.length} venda(s)</em></div><div><small>Recebido de carnê</small><b>${brl(R.recebido)}</b></div><div><small>Despesas</small><b>${brl(R.despesas)}</b></div><div class="destaque"><small>Dinheiro na gaveta</small><b>${brl(R.gaveta)}</b><em>${R.fechamento ? 'fechado: contou ' + brl(R.fechamento.contado) : 'esperado agora'}</em></div>`;
  box.querySelector('#cxFormas').innerHTML = Object.entries(FORMAS).map(([k, n]) => `<div class="vd-l"><span>${n}</span><b>${brl((R.porForma[k] || 0) + (R.rec[k] || 0))}</b></div>`).join('') + (R.abertura ? `<div class="vd-l"><span>Troco de abertura</span><b>${brl(R.abertura)}</b></div>` : '');
  const TIPO = { abertura: 'Abertura', despesa: 'Despesa', sangria: 'Sangria (tirou)', suprimento: 'Suprimento (colocou)', recebimento: 'Recebimento carnê', fechamento: 'Fechamento' };
  box.querySelector('#cxMov').innerHTML = R.mv.concat(G.mov.filter(m => m.estornado)).sort((a, b) => String(b.em).localeCompare(String(a.em))).map(m => `<div class="vd-venda${m.estornado ? ' canc' : ''}"><span>${new Date(m.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><div><b>${TIPO[m.tipo] || m.tipo}${m.categoria ? ' · ' + esc(m.categoria) : ''}</b><small>${esc(m.desc || '')}${m.forma ? ' · ' + (FORMAS[m.forma] || m.forma) : ''}</small></div><b class="${['despesa', 'sangria'].includes(m.tipo) ? 'neg' : ''}">${m.tipo === 'fechamento' ? brl(m.contado) : (['despesa', 'sangria'].includes(m.tipo) ? '- ' : '') + brl(m.valor)}</b>${m.estornado || m.tipo === 'recebimento' || m.tipo === 'fechamento' ? '' : `<button type="button" class="linkbtn" data-est="${esc(m.id)}">Desfazer</button>`}</div>`).join('') || '<p class="hint">Nada lançado neste dia.</p>';
  box.querySelector('#cxAbrir').hidden = !ehHoje || R.abertura > 0;
  box.querySelectorAll('.cx-hoje').forEach(b => { b.disabled = !ehHoje; });
}
function montaCaixa() {
  const box = document.getElementById('tab-caixa'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="g-bar"><input type="date" id="cxDia" value="${hoje()}"><button type="button" class="primary cx-hoje" id="cxAbrir">Abrir o caixa</button></div>
    <div class="g-resumo" id="cxResumo"></div>
    <div class="cx-acts"><button type="button" class="btn btn-soft cx-hoje" data-lanca="despesa">${icon('minus', 18)}Despesa</button><button type="button" class="btn btn-soft cx-hoje" data-lanca="sangria">Sangria (tirar)</button><button type="button" class="btn btn-soft cx-hoje" data-lanca="suprimento">Suprimento (colocar)</button><button type="button" class="btn btn-soft" id="cxEntrada">${icon('plus', 18)}Entrada de mercadoria</button><button type="button" class="primary cx-hoje" id="cxFechar">Fechar o caixa</button></div>
    <div class="cx-grid"><div><p class="sec">Por forma de pagamento</p><div class="vd-pag" id="cxFormas"></div></div><div><p class="sec">Lançamentos do dia</p><div id="cxMov"></div></div></div>
    <p class="sec">Fluxo do mês</p><div id="cxMes" class="cx-mes"></div>`;
  box.querySelector('#cxDia').onchange = e => { G.dia = e.target.value || hoje(); escutaDia(); };
  box.querySelector('#cxAbrir').onclick = () => lancar('abertura');
  box.querySelectorAll('[data-lanca]').forEach(b => b.onclick = () => lancar(b.dataset.lanca));
  box.querySelector('#cxFechar').onclick = fecharCaixa;
  box.querySelector('#cxEntrada').onclick = () => entradaMercadoria();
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
async function pintaMes() {
  const box = document.getElementById('cxMes'); if (!box) return;
  const ini = G.dia.slice(0, 8) + '01', fim = G.dia.slice(0, 8) + '31';
  try {
    const { getDocs, query, collection, where } = D.fs;
    const [vs, ms] = await Promise.all([getDocs(query(collection(D.db, 'vendas'), where('data', '>=', ini), where('data', '<=', fim))), getDocs(query(collection(D.db, 'caixa'), where('data', '>=', ini), where('data', '<=', fim)))]);
    const dias = {};
    const dia = d => (dias[d] = dias[d] || { ent: 0, sai: 0 });
    vs.docs.map(d => d.data()).filter(v => v.status !== 'cancelada').forEach(v => { dia(v.data).ent += v.forma === 'carne' ? (+v.entrada || 0) : (+v.total || 0); });
    ms.docs.map(d => d.data()).filter(m => !m.estornado).forEach(m => { if (m.tipo === 'recebimento') dia(m.data).ent += +m.valor || 0; if (m.tipo === 'despesa') dia(m.data).sai += +m.valor || 0; });
    const ks = Object.keys(dias).sort(), te = ks.reduce((a, k) => a + dias[k].ent, 0), ts = ks.reduce((a, k) => a + dias[k].sai, 0), mx = Math.max(1, ...ks.map(k => Math.max(dias[k].ent, dias[k].sai)));
    box.innerHTML = `<div class="g-resumo"><div><small>Entrou no mês</small><b>${brl(te)}</b></div><div><small>Saiu (despesas)</small><b>${brl(ts)}</b></div><div class="destaque"><small>Saldo do mês</small><b>${brl(te - ts)}</b></div></div>
      <div class="cx-barras">${ks.map(k => `<div title="${dBr(k)}: entrou ${brl(dias[k].ent)}, saiu ${brl(dias[k].sai)}"><i class="e" style="height:${Math.round(dias[k].ent / mx * 100)}%"></i><i class="s" style="height:${Math.round(dias[k].sai / mx * 100)}%"></i><small>${k.slice(8)}</small></div>`).join('') || '<p class="hint">Sem movimento neste mês.</p>'}</div>`;
  } catch (e) { console.warn('mes', e); box.innerHTML = '<p class="hint">Não consegui carregar o mês.</p>'; }
}
let tMes = 0; const mesLogo = () => { clearTimeout(tMes); tMes = setTimeout(pintaMes, 1200); };
function escutaDia() {
  G.unsubs.filter(u => u.dia).forEach(u => u()); G.unsubs = G.unsubs.filter(u => !u.dia);
  const { onSnapshot, query, collection, where } = D.fs;
  const a = onSnapshot(query(collection(D.db, 'caixa'), where('data', '==', G.dia)), s => { G.mov = s.docs.map(d => ({ id: d.id, ...d.data() })); pintaCaixa(); mesLogo(); }, e => console.warn('caixa', e.code));
  const b = onSnapshot(query(collection(D.db, 'vendas'), where('data', '==', G.dia)), s => { G.vendasDia = s.docs.map(d => ({ id: d.id, ...d.data() })); pintaCaixa(); mesLogo(); }, e => console.warn('vendas', e.code));
  a.dia = b.dia = true; G.unsubs.push(a, b);
}

/* ---------------------------------------------------------------- */
/* Entrada de mercadoria (compras)                                     */
/* ---------------------------------------------------------------- */
export function entradaMercadoria() {
  const linhas = [];
  openSheet({ title: 'Entrada de mercadoria', build(body, { close }) {
    body.innerHTML = `<p class="hint">Bipe cada peça que chegou (cada bipe soma 1) ou procure pelo nome. No fim, toque em Somar no estoque.</p>
      <label>Fornecedor (opcional)<input id="emF" maxlength="60" autocomplete="off"></label>
      <div class="vd-scan em-scan"><input id="emS" placeholder="Bipe a etiqueta ou digite o código / nome" autocomplete="off"></div><div id="emSug" class="cd-lista" hidden></div>
      <div id="emL" class="vd-cart"></div>
      <label class="checkline"><input type="checkbox" id="emPago"> Paguei agora com dinheiro do caixa (lança como despesa)</label>
      <div class="vd-l vd-t"><span id="emQ">0 peças</span><b id="emT">R$ 0,00</b></div>
      <div class="form-actions"><button type="button" class="primary" id="emOk" disabled>Somar no estoque</button></div>`;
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
      const { runTransaction, doc, collection } = D.fs, cref = doc(collection(D.db, 'compras')), total = r2(linhas.reduce((a, l) => a + l.qtd * (+l.custo || 0), 0)), forn = body.querySelector('#emF').value.trim(), pago = body.querySelector('#emPago').checked;
      try {
        await runTransaction(D.db, async tx => {
          const ids = [...new Set(linhas.map(l => l.pid))], snaps = {};
          for (const id of ids) snaps[id] = await tx.get(doc(D.db, 'products', id));
          for (const id of ids) {
            const s = snaps[id]; if (!s.exists()) continue;
            const p = s.data(), variants = { ...(p.variants || {}) }; let stock = +p.stock || 0; const custo = linhas.find(l => l.pid === id && l.custo > 0)?.custo;
            linhas.filter(l => l.pid === id).forEach(l => { if (l.key === '_' || !Object.keys(variants).length) stock += l.qtd; else variants[l.key] = (+variants[l.key] || 0) + l.qtd; });
            if (Object.keys(variants).length) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
            tx.update(doc(D.db, 'products', id), { variants, stock, ...(custo ? { custo } : {}), updatedAt: new Date().toISOString() });
          }
          tx.set(cref, { fornecedor: forn, itens: linhas.map(l => ({ pid: l.pid, key: l.key, nome: l.nome, label: l.label, code: l.code, qtd: l.qtd, custo: +l.custo || 0 })), total, data: hoje(), em: new Date().toISOString(), por: D.email() });
          if (pago && total > 0) tx.set(doc(collection(D.db, 'caixa')), { tipo: 'despesa', categoria: 'Fornecedor', forma: 'dinheiro', valor: total, desc: 'Mercadoria' + (forn ? ' · ' + forn : ''), data: hoje(), em: new Date().toISOString(), compraId: cref.id, por: D.email() });
        });
        close(); toast(`${linhas.reduce((a, l) => a + l.qtd, 0)} peças somadas no estoque.`, { type: 'success' });
      } catch (err) { console.error(err); e.currentTarget.disabled = false; toast('Não consegui salvar a entrada. Confira a internet.', { type: 'error' }); }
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
  D = deps; G.dia = hoje(); montaClientes(); montaCaixa();
}
export function gestaoLogin() {
  const { onSnapshot, query, collection, where, limit } = D.fs;
  G.unsubs.forEach(u => u()); G.unsubs = [];
  G.unsubs.push(onSnapshot(query(collection(D.db, 'clientes'), limit(2000)), s => { G.clientes = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(c => c.nome); pintaClientes(); }, e => console.warn('clientes', e.code)));
  G.unsubs.push(onSnapshot(query(collection(D.db, 'carnes'), where('status', 'in', ['aberto', 'quitado'])), s => {
    G.carnes = s.docs.map(d => ({ id: d.id, ...d.data() })); pintaClientes(); G.redesenhaCliente && G.redesenhaCliente();
    const atr = atrasadas().length, b = document.getElementById('clBadge'); if (b) { b.hidden = !atr; b.textContent = atr > 9 ? '9+' : atr; }
  }, e => console.warn('carnes', e.code)));
  escutaDia();
}
export function gestaoLogout() { G.unsubs.forEach(u => u()); G.unsubs = []; G.clientes = []; G.carnes = []; G.mov = []; G.vendasDia = []; }
