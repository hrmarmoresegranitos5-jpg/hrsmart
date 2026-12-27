/* ============================================================
   codigos.js — códigos de barra da Armazém da Grife
   • cada peça (tamanho/cor) tem o seu código: gera um novo ou usa o da etiqueta que já existe
   • imprime etiquetas (impressora térmica de etiqueta ou folha A4)
   • aba Vender: bipa a peça, monta a venda e baixa o estoque sozinho
   • bipou em qualquer tela: abre a peça (preço, estoque, foto)
   O leitor de código do notebook funciona como um teclado: digita o número e aperta Enter.
   ============================================================ */
import { comPriv } from './privado.js?v=1';
import { toast, confirmDialog, openSheet, icon, desligada } from './ui.js';
import { criaFila, ENVIA, semRede, comPrazo, provisorio } from './fila.js?v=2';
import { imprimeHtml, cupomHtml, noPrograma, papel, vias } from './imprimir.js?v=17';
import { escolherCliente, montaParcelas, venc30, imprimeCarne, entradaMercadoria, pecaNova, carneBloqueio, temCpf, pedeCpf, imprimirCarneOpcoes, localizarVenda } from './gestao.js?v=29';

import { ligaOrcamento, orcamentoVendido } from './orcamento.js?v=15';

let D = null;              // { db, fs, products(), edit(id), C, email() }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const hojeStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const limpa = c => String(c || '').trim().replace(/\s+/g, '');
const KEY_UNICO = '_';     // peça sem tamanho/cor
const rotulo = k => k === KEY_UNICO ? '' : String(k).split('|').filter(Boolean).join(' · ');
const precoDe = p => (p.onSale && p.salePrice > 0 ? +p.salePrice : +p.price) || 0;
let ACRESC = 0;   // % a mais no cartão (Dados da loja → vendas); arredonda pra cima no real
export const precoCartao = v => ACRESC > 0 ? Math.ceil(v * (1 + ACRESC / 100)) : v;
const ehCartao = f => f === 'debito' || f === 'credito';
/* Cartão parcelado (Dados da loja → Cartão, ou "Condições" no Vender). Fica em settings/vendas.cartao.
   max: até quantas vezes · semJuros: até aqui a loja paga a taxa da maquininha (cliente paga o preço normal)
   taxas: tabela da maquininha { debito, 1..12 } em % · margem: % a mais que a loja põe em cima da taxa, só acima do sem juros
   Acima do sem juros o cliente paga a taxa: cobrado = preço × (1 + margem) ÷ (1 − taxa), assim a loja recebe o preço cheio (+ margem). */
const TAXAS0 = { debito: 0, ...Object.fromEntries(Array.from({ length: 12 }, (_, k) => [String(k + 1), 0])) };
let CRED = { max: 10, semJuros: 3, margem: 0, taxas: { ...TAXAS0 } };
function normCred(c) { // aceita o formato antigo (c1/c2/c7) e completa a tabela
  const t = { ...TAXAS0, ...(c.taxas || {}) }; const o = c.taxas || {};
  if (o.c1 != null && !o['1']) t['1'] = +o.c1 || 0; for (let k = 2; k <= 12; k++) if (!(c.taxas || {})[String(k)] && (k <= 6 ? o.c2 : o.c7) != null) t[String(k)] = +(k <= 6 ? o.c2 : o.c7) || 0;
  delete t.c1; delete t.c2; delete t.c7;
  return { max: Math.max(1, Math.min(12, +c.max || 10)), semJuros: Math.max(1, Math.min(12, +c.semJuros || 1)), margem: +c.margem || 0, taxas: t };
}
window.bcTaxasOk = () => Object.values(CRED.taxas).some(v => +v > 0);
const taxaMaq = (forma, n) => forma === 'debito' ? +CRED.taxas.debito || 0 : +CRED.taxas[String(Math.max(1, n || 1))] || 0;
function condCartao(base, n) {
  n = Math.max(1, Math.min(+CRED.max || 1, n | 0)); const comJ = n > (+CRED.semJuros || 1), tx = taxaMaq('credito', n);
  const cobrado = comJ ? Math.ceil(base * (1 + (+CRED.margem || 0) / 100) / (1 - Math.min(tx, 90) / 100) / n * 100) / 100 * n : base;
  const c = Math.round(cobrado * 100) / 100;
  return { n, parcela: Math.round(c / n * 100) / 100, cobrado: c, juros: Math.round((c - base) * 100) / 100, comJuros: comJ && c > base, taxa: tx };
}
const cobradoAgora = () => V.forma === 'credito' && total() > 0 ? condCartao(total(), V.parc).cobrado : total();
export const formaTxt = v => Array.isArray(v.pagamentos) && v.pagamentos.length > 1 ? v.pagamentos.map(p => (FORMAS[p.forma] || p.forma) + ' ' + brl(p.valor)).join(' + ') : v.forma === 'credito' && v.parcelasCartao > 1 ? `Crédito ${v.parcelasCartao}x` : (FORMAS[v.forma] || '');
const ehVista = f => f === 'pix' || f === 'dinheiro';
// preço à vista da peça (Pix/dinheiro), se o dono colocou; senão o preço normal
const precoForma = it => it.dev ? it.preco : ehCartao(V.forma) ? precoCartao(it.preco) : (ehVista(V.forma) && it.vista > 0 ? it.vista : it.preco);

/* ---------------------------------------------------------------- */
/* Desenho do código de barras (EAN-13 e Code 128) em SVG             */
/* ---------------------------------------------------------------- */
const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = EAN_L.map(p => p.split('').reverse().map(b => b === '1' ? '0' : '1').join('')); // G = R ao contrário
const EAN_R = EAN_L.map(p => p.split('').map(b => b === '1' ? '0' : '1').join(''));
const EAN_PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
export const eanCheck = d12 => { let s = 0; for (let i = 0; i < 12; i++) s += (+d12[i]) * (i % 2 ? 3 : 1); return String((10 - (s % 10)) % 10); };
export const eanValido = c => /^\d{13}$/.test(c) && eanCheck(c.slice(0, 12)) === c[12];
const ean8Valido = c => { if (!/^\d{8}$/.test(c)) return false; let s = 0; for (let i = 0; i < 7; i++) s += (+c[i]) * (i % 2 ? 1 : 3); return String((10 - (s % 10)) % 10) === c[7]; };
const ean8Bits = c => { let b = '101'; for (let i = 0; i < 4; i++) b += EAN_L[+c[i]]; b += '01010'; for (let i = 4; i < 8; i++) b += EAN_R[+c[i]]; return b + '101'; };
function eanBits(c) {
  const par = EAN_PAR[+c[0]];
  let b = '101';
  for (let i = 1; i <= 6; i++) b += (par[i - 1] === 'L' ? EAN_L : EAN_G)[+c[i]];
  b += '01010';
  for (let i = 7; i <= 12; i++) b += EAN_R[+c[i]];
  return b + '101';
}
const C128 = ['212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213', '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132', '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211', '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313', '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331', '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111', '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214', '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111', '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141', '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141', '114131', '311141', '411131', '211412', '211214', '211232', '2331112'];
function c128Bits(txt) {
  // números de tamanho par usam o conjunto C (código mais curto); o resto, o conjunto B
  const soNum = /^\d+$/.test(txt) && txt.length % 2 === 0 && txt.length >= 4;
  const vals = soNum ? [105, ...txt.match(/\d\d/g).map(Number)] : [104, ...[...txt].map(ch => Math.max(0, Math.min(94, ch.charCodeAt(0) - 32)))];
  let soma = vals[0]; for (let i = 1; i < vals.length; i++) soma += vals[i] * i;
  vals.push(soma % 103, 106);
  let b = '';
  vals.forEach(v => { [...C128[v]].forEach((w, i) => { b += (i % 2 ? '0' : '1').repeat(+w); }); });
  return b;
}
/* SVG com as barras (quiet zone incluída). alt = altura em "módulos". */
export function barSvg(code, { alt = 50, texto = true } = {}) {
  const e8 = ean8Valido(code), ean = !e8 && eanValido(code), bits = e8 ? ean8Bits(code) : ean ? eanBits(code) : c128Bits(code), q = 10, w = bits.length + q * 2;
  let r = '';
  for (let i = 0; i < bits.length;) {
    if (bits[i] === '1') { let j = i; while (bits[j] === '1') j++; const longa = ean && (i < 3 || (i >= 45 && i < 50) || i >= 92); r += `<rect x="${q + i}" y="0" width="${j - i}" height="${alt + (longa && texto ? 5 : 0)}"/>`; i = j; }
    else i++;
  }
  const h = alt + (texto ? 12 : 0);
  const t = !texto ? '' : ean
    ? `<text x="${q - 2}" y="${alt + 10}" text-anchor="end">${code[0]}</text><text x="${q + 3 + 21}" y="${alt + 10}" text-anchor="middle">${code.slice(1, 7)}</text><text x="${q + 50 + 21}" y="${alt + 10}" text-anchor="middle">${code.slice(7)}</text>`
    : `<text x="${w / 2}" y="${alt + 10}" text-anchor="middle">${esc(code)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" shape-rendering="crispEdges"><rect width="${w}" height="${h}" fill="#fff"/><g fill="#000">${r}</g><g font-family="Arial,Helvetica,sans-serif" font-size="9" fill="#000">${t}</g></svg>`;
}

/* Código novo de uso interno da loja: EAN-13 começando com 2 (faixa reservada pra uso da própria loja) */
export async function codigoNovo(usados = new Set()) {
  for (let t = 0; t < 30; t++) {
    let d = '2' + String(Math.floor(Math.random() * 1e11)).padStart(11, '0');
    d += eanCheck(d);
    if (usados.has(d) || D.products().some(p => (p.codes || []).includes(d))) continue;
    try { if (await achaPorCodigo(d, true)) continue; } catch (e) { /* sem internet: segue com o sorteio, chance de repetir é mínima */ }
    return d;
  }
  throw new Error('sem código livre');
}
/* Código curto (EAN-8, 8 números): 2 + corpo da peça (4) + tamanho/cor (2) + dígito de conferência.
   Todos os tamanhos/cores da mesma peça saem com o mesmo começo, e a etiqueta fica pequena. */
const ean8Check = d7 => { let s = 0; for (let i = 0; i < 7; i++) s += (+d7[i]) * (i % 2 ? 1 : 3); return String((10 - (s % 10)) % 10); };
const ehCurtoLoja = c => /^2\d{7}$/.test(c) && ean8Valido(c);
const ehLongoLoja = c => /^2\d{11,12}$/.test(c); // código longo gerado pelo sistema (começa com 2)
export async function codigoCurto(usados = new Set()) {
  const loja = new Set(D.products().flatMap(p => p.codes || []));
  const ocupado = async c => usados.has(c) || loja.has(c) || await achaPorCodigo(c, true).then(Boolean).catch(() => false);
  let corpo = [...usados].find(ehCurtoLoja)?.slice(1, 5);
  for (let t = 0; t < 40 && !corpo; t++) { const c = String(Math.floor(Math.random() * 1e4)).padStart(4, '0'); if (![...loja].some(x => ehCurtoLoja(x) && x.slice(1, 5) === c)) corpo = c; }
  if (corpo) for (let v = 1; v < 100; v++) { const d = '2' + corpo + String(v).padStart(2, '0'), cod = d + ean8Check(d); if (!(await ocupado(cod))) return cod; }
  return codigoNovo(usados); // mais de 99 tamanhos/cores na mesma peça: usa o código longo
}

/* ---------------------------------------------------------------- */
/* Procurar a peça pelo código                                        */
/* ---------------------------------------------------------------- */
/* Código antigo guardado na peça inteira (ou numa combinação que mudou): aponta para os tamanhos/cores que existem hoje,
   senão a venda não baixaria o estoque. */
const combina = (a, b) => { const [s1, c1] = a === KEY_UNICO ? ['', ''] : String(a).split('|'), [s2, c2] = b === KEY_UNICO ? ['', ''] : String(b).split('|'); return (!s1 || !s2 || s1 === s2) && (!c1 || !c2 || c1 === c2); };
function chavesReais(p, ks) {
  const vs = Object.keys(p.variants || {}); if (!vs.length || !ks.length) return ks;
  const ok = ks.filter(k => vs.includes(k)); if (ok.length) return ok;
  const par = vs.filter(v => ks.some(k => combina(k, v))); return par.length ? par : vs;
}
export async function achaPorCodigo(code, soServidor = false) {
  code = limpa(code); if (!code) return null;
  // a etiqueta do SMB sai com zero na frente (07250189) e o cadastro guarda sem (7250189): vale dos dois jeitos
  const sem0 = c => String(c).replace(/^0+(?=\d)/, ''), alvo = sem0(code);
  const casa = p => { const b = p.barcodes || {}; const ks = chavesReais(p, Object.keys(b).filter(k => sem0(limpa(b[k])) === alvo)); return ks.length ? { p, key: ks[0], keys: ks } : null; };
  if (!soServidor) for (const p of D.products()) { const r = casa(p); if (r) return r; }
  const { getDocs, query, collection, where, limit } = D.fs;
  const tenta = [...new Set([code, alvo, '0' + alvo, '00' + alvo])].slice(0, 10);
  const snap = await getDocs(query(collection(D.db, 'products'), where('codes', 'array-contains-any', tenta), limit(1)));
  if (snap.empty) return null;
  return casa(comPriv({ id: snap.docs[0].id, ...snap.docs[0].data() }));
}
/* Só os tamanhos/cores que têm no estoque, na ordem P, M, G...; os zerados ficam atrás de "Ver sem estoque" */
const ORDEM = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG', 'G1', 'G2', 'G3', 'G4'];
const pesoTam = k => { const s = String(k).split('|')[0].trim().toUpperCase(), i = ORDEM.indexOf(s); return i >= 0 ? i : 100 + (parseFloat(s) || 0); };
function chipsEstoque(p, combos, todos, attr = '') {
  const cs = [...combos].sort((a, b) => pesoTam(a.key) - pesoTam(b.key) || String(a.label).localeCompare(String(b.label))), com = cs.filter(c => +qtdDe(p, c.key) > 0), fora = cs.length - com.length;
  const chip = c => `<button type="button" class="chip${+qtdDe(p, c.key) > 0 ? '' : ' zero'}" ${attr} data-k="${esc(c.key)}">${esc(c.label || (attr ? 'Adicionar' : 'Esta peça'))} (${qtdDe(p, c.key)})</button>`;
  return (todos ? cs : com).map(chip).join('') + (!todos && fora ? `${com.length ? '' : '<span class="hint">Sem estoque agora.</span>'}<button type="button" class="linkbtn vd-zero" data-zero="${esc(p.id)}">Ver sem estoque (${fora})</button>` : '');
}
/* Peça com o mesmo código em várias cores/tamanhos: pergunta qual foi (mostra o estoque de cada) */
function escolheVariacao(r) {
  if (!r || !(r.keys?.length > 1)) return Promise.resolve(r);
  return new Promise(ok => openSheet({ title: r.p.name || 'Qual foi?', onClose: () => ok(null), build(body, { close }) {
    body.innerHTML = `<p class="hint">Este código é o mesmo para várias cores/tamanhos. Toque no que está na mão:</p><div class="chips" style="flex-wrap:wrap"></div>`;
    const cx = body.querySelector('.chips'), ks = r.keys.map(k => ({ key: k, label: rotulo(k) }));
    cx.innerHTML = chipsEstoque(r.p, ks, V.devolver);
    cx.onclick = e => { if (e.target.closest('[data-zero]')) { cx.innerHTML = chipsEstoque(r.p, ks, true); return; } const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; ok({ ...r, key: k, keys: [k] }); close(); };
  } }));
}
export async function achaEscolhe(code) { return escolheVariacao(await achaPorCodigo(code)); }
const qtdDe = (p, key) => key === KEY_UNICO ? (+p.stock || 0) : (+(p.variants || {})[key] || 0);
function combosDe(p) {
  const v = p.variants && Object.keys(p.variants).length ? Object.keys(p.variants) : [];
  return v.length ? v.map(k => ({ key: k, label: rotulo(k) })) : [{ key: KEY_UNICO, label: '' }];
}

/* ---------------------------------------------------------------- */
/* Formulário do produto: códigos de cada tamanho/cor                  */
/* ---------------------------------------------------------------- */
let formCodes = {}, vistos = new Set();
/* Tamanho/cor que acabou de aparecer recebe o código que a peça já tinha (o da etiqueta colada), em vez de ficar vazio */
function herdaCodigos(lista) {
  const ks = lista.map(c => c.key);
  ks.forEach(k => {
    if (vistos.has(k)) return; vistos.add(k); if (formCodes[k]) return;
    const de = Object.keys(formCodes).find(o => formCodes[o] && !ks.includes(o) && combina(o, k));
    if (de) formCodes[k] = formCodes[de];
  });
}
export function formCodesAgora() { lerLinhas(); return Object.fromEntries(Object.entries(formCodes).filter(x => x[1]).sort((a, b) => a[0] < b[0] ? -1 : 1)); }
export function setFormCodes(obj) { formCodes = { ...(obj || {}) }; vistos = new Set(); const r = document.getElementById('codeRows'); if (r) r.innerHTML = ''; }
export function getFormCodes(combos) {
  lerLinhas();
  const keys = combos.length ? combos.map(c => c.key) : [KEY_UNICO], out = {};
  keys.forEach(k => { const c = limpa(formCodes[k]); if (c) out[k] = c; });
  return { barcodes: out, codes: [...new Set(Object.values(out))] };
}
function lerLinhas() { document.querySelectorAll('#codeRows input[data-k]').forEach(i => { formCodes[i.dataset.k] = limpa(i.value); }); }
export function renderFormCodes(combos, ler = true) {
  const box = document.getElementById('codeBox'); if (!box) return;
  if (ler) lerLinhas();
  const lista = combos.length ? combos : [{ key: KEY_UNICO, label: 'Esta peça' }];
  herdaCodigos(lista);
  const cods = lista.map(c => formCodes[c.key]).filter(Boolean), repete = new Set(cods).size < cods.length;
  box.innerHTML = `<div class="cb-h"><div><b>${icon('tag', 18)}Códigos de barra</b><small>Bipe a etiqueta que já está na peça ou toque no + para gerar. Cada tamanho/cor tem o seu, todos com o mesmo começo e só 8 números.</small></div></div>
    <div id="codeRows" class="cb-rows">${lista.map(c => `<div class="cb-row"><span>${esc(c.label || 'Esta peça')}</span><input data-k="${esc(c.key)}" value="${esc(formCodes[c.key] || '')}" placeholder="Bipe ou digite" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="40"><button type="button" class="ibtn" data-gerar="${esc(c.key)}" title="Gerar código">${icon('plus', 18)}</button></div>`).join('')}</div>
    ${repete ? '<p class="hint cb-rep">Mesmo código em mais de uma cor ou tamanho: a etiqueta colada continua valendo e o caixa pergunta qual saiu. Para separar, toque no + da linha.</p>' : ''}
    <div class="cb-acts"><button type="button" class="btn btn-soft" id="cbGerarTodos">Gerar os que faltam</button>${lista.length > 1 ? `<button type="button" class="btn btn-soft" id="cbUmSo">Mesmo código para todas as cores e tamanhos</button>` : ''}${Object.values(formCodes).some(ehLongoLoja) ? `<button type="button" class="btn btn-soft" id="cbCurtos">Trocar por códigos curtos</button>` : ''}<button type="button" class="btn btn-soft" id="cbImprimir">${icon('tag', 18)}Imprimir etiquetas</button></div>`;
  box.querySelectorAll('[data-gerar]').forEach(b => b.onclick = async () => {
    lerLinhas(); const usados = new Set(Object.values(formCodes).filter(Boolean));
    try { formCodes[b.dataset.gerar] = await codigoCurto(usados); renderFormCodes(combos, false); } catch (e) { toast('Não consegui gerar o código. Tente de novo.', { type: 'error' }); }
  });
  box.querySelector('#cbGerarTodos').onclick = async () => {
    lerLinhas(); const usados = new Set(Object.values(formCodes).filter(Boolean)); let n = 0;
    for (const c of lista) if (!formCodes[c.key]) { formCodes[c.key] = await codigoCurto(usados); usados.add(formCodes[c.key]); n++; }
    renderFormCodes(combos, false); toast(n ? n + (n === 1 ? ' código gerado.' : ' códigos gerados.') + ' Salve o produto pra guardar.' : 'Todas já têm código.', { type: n ? 'success' : 'info' });
  };
  const um = box.querySelector('#cbUmSo');
  if (um) um.onclick = async () => {
    lerLinhas();
    const ok = await confirmDialog({ title: 'Um código só para a peça?', message: 'Todas as cores e tamanhos ficam com o mesmo código de barras (8 números). Na hora de vender, o caixa pergunta qual cor/tamanho foi, pra baixar o estoque certo. Etiquetas antigas desta peça param de funcionar.', confirmText: 'Usar um código só' });
    if (!ok) return;
    let cod = Object.values(formCodes).find(c => ehCurtoLoja(c || ''));
    if (!cod) { try { cod = await codigoCurto(new Set()); } catch (e) { return toast('Não consegui gerar o código. Tente de novo.', { type: 'error' }); } }
    lista.forEach(c => { formCodes[c.key] = cod; });
    renderFormCodes(combos, false); toast('Pronto: ' + cod + ' em todas. Salve o produto.', { type: 'success' });
  };
  const bc = box.querySelector('#cbCurtos');
  if (bc) bc.onclick = async () => {
    lerLinhas();
    const ok = await confirmDialog({ title: 'Trocar por códigos curtos?', message: 'Os códigos gerados pelo sistema (13 números) viram códigos de 8 números, todos com o mesmo começo. Etiquetas já coladas com o código antigo param de funcionar: imprima as novas depois de salvar. Códigos de fornecedor não mudam.', confirmText: 'Trocar' });
    if (!ok) return;
    const longos = lista.filter(c => ehLongoLoja(formCodes[c.key] || ''));
    longos.forEach(c => { formCodes[c.key] = ''; });
    const usados = new Set(Object.values(formCodes).filter(Boolean)); let n = 0;
    try { for (const c of longos) { formCodes[c.key] = await codigoCurto(usados); usados.add(formCodes[c.key]); n++; } }
    catch (e) { toast('Não consegui gerar todos. Tente de novo.', { type: 'error' }); }
    renderFormCodes(combos, false); toast(n + (n === 1 ? ' código trocado.' : ' códigos trocados.') + ' Salve o produto e imprima as etiquetas novas.', { type: 'success' });
  };
  box.querySelector('#cbImprimir').onclick = () => {
    lerLinhas(); const p = D.formProduct();
    if (!Object.values(formCodes).some(Boolean)) return toast('Gere ou bipe os códigos primeiro.', { type: 'error' });
    abrirImpressao({ ...p, barcodes: { ...formCodes } });
  };
  // o leitor digita e aperta Enter: pula pra próxima linha sem enviar o formulário
  box.querySelectorAll('#codeRows input').forEach((i, n, all) => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (all[n + 1] || i).focus(); } }));
}

/* Ao salvar: quem não tem código ganha um sozinho (sem precisar tocar em Gerar) */
export async function geraFaltantes(combos) {
  if (!document.getElementById('codeRows')) return 0;
  lerLinhas(); const lista = combos.length ? combos : [{ key: KEY_UNICO }], usados = new Set(Object.values(formCodes).filter(Boolean)); let n = 0;
  for (const c of lista) if (!formCodes[c.key]) { try { formCodes[c.key] = await codigoCurto(usados); usados.add(formCodes[c.key]); n++; } catch (e) { /* sem internet: fica sem código, dá pra gerar depois */ } }
  if (n) renderFormCodes(combos, false);
  return n;
}

/* Antes de salvar: o mesmo código não pode estar em outra peça */
export async function confereRepetidos(id, codes) {
  for (const c of codes) {
    const r = await achaPorCodigo(c).catch(() => null);
    if (r && r.p.id !== id) return `O código ${c} já está na peça “${r.p.name}”${r.key !== KEY_UNICO ? ' (' + rotulo(r.key) + ')' : ''}.`;
  }
  return ''; // o mesmo código em várias cores/tamanhos da mesma peça é permitido (o caixa pergunta qual foi)
}

/* ---------------------------------------------------------------- */
/* Etiquetas                                                           */
/* ---------------------------------------------------------------- */
const TAMANHOS = { '40x25': [40, 25], '50x30': [50, 30], '58x30': [58, 30], '33x22': [33, 22], '60x40': [60, 40], 'a4': [210, 297] };
const LS_ET = 'bc-etiqueta';
export function abrirImpressao(p) {
  { const b = { ...(p.barcodes || {}) }; combosDe(p).forEach(c => { if (!b[c.key]) { const o = Object.keys(b).find(k => b[k] && combina(k, c.key)); if (o) b[c.key] = b[o]; } }); p = { ...p, barcodes: b }; }
  const combos = combosDe(p).filter(c => (p.barcodes || {})[c.key]);
  if (!combos.length) return toast('Esta peça ainda não tem código. Abra o produto e toque em Gerar.', { type: 'error' });
  let pref = {}; try { pref = JSON.parse(localStorage.getItem(LS_ET)) || {}; } catch (e) { /* sem acesso */ }
  openSheet({ title: 'Imprimir etiquetas', build(body, { close }) {
    body.innerHTML = `<p class="hint">${esc(p.name)} · ${brl(precoDe(p))}</p>
      <div class="field"><span class="lbl">Tamanho da etiqueta</span><div class="chips" id="etTam">${Object.keys(TAMANHOS).map(k => `<button type="button" class="chip${(pref.tam || '40x25') === k ? ' on' : ''}" data-t="${k}">${k === 'a4' ? 'Folha A4' : k === '58x30' ? 'Bobina 58 mm' : k.replace('x', ' × ') + ' mm'}</button>`).join('')}</div></div>
      <label class="checkline"><input type="checkbox" id="etPreco" ${pref.preco ? 'checked' : ''}> Mostrar o preço na etiqueta (deixe desligado se você escreve o preço no tag)</label>
      <label class="checkline"><input type="checkbox" id="etPreta" ${pref.preta ? 'checked' : ''}> Etiqueta preta (fundo preto, código num quadro branco: combina com o tag preto)</label>
      <div class="et-prev">${etiquetaHtml(p, { code: p.barcodes[combos[0].key], label: combos[0].label }, !!pref.preco, !!pref.preta)}</div>
      <p class="sec">Quantas etiquetas de cada</p>
      <div class="vgrid">${combos.map(c => `<div class="vrow"><span>${esc(c.label || 'Esta peça')}<small style="display:block;color:var(--muted)">${esc(p.barcodes[c.key])}</small></span><div class="vstep"><button type="button" class="ibtn" data-d="-1">${icon('minus', 18)}</button><input type="number" min="0" step="1" inputmode="numeric" data-k="${esc(c.key)}" value="${Math.max(qtdDe(p, c.key), 1)}"><button type="button" class="ibtn" data-d="1">${icon('plus', 18)}</button></div></div>`).join('')}</div>
      <div class="form-actions" style="margin-top:14px"><button type="button" class="primary" id="etGo">${icon('tag', 18)}Imprimir</button></div>
      <p class="hint">Na janela da impressora, escolha a impressora de etiquetas, margens <b>Nenhuma</b> e escala <b>100%</b>.</p>`;
    const prev = () => { body.querySelector('.et-prev').innerHTML = etiquetaHtml(p, { code: p.barcodes[combos[0].key], label: combos[0].label }, body.querySelector('#etPreco').checked, body.querySelector('#etPreta').checked); };
    body.querySelector('#etPreco').onchange = prev; body.querySelector('#etPreta').onchange = prev;
    body.querySelector('#etTam').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; body.querySelectorAll('#etTam .chip').forEach(x => x.classList.toggle('on', x === b)); };
    body.querySelector('.vgrid').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = b.parentElement.querySelector('input'); i.value = Math.max(0, (+i.value || 0) + (+b.dataset.d)); };
    body.querySelector('#etGo').onclick = () => {
      const tam = body.querySelector('#etTam .on')?.dataset.t || '40x25', preco = body.querySelector('#etPreco').checked, preta = body.querySelector('#etPreta').checked;
      try { localStorage.setItem(LS_ET, JSON.stringify({ tam, preco, preta })); } catch (e) { /* sem acesso */ }
      const itens = []; body.querySelectorAll('.vgrid input[data-k]').forEach(i => { for (let n = 0; n < (+i.value || 0); n++) itens.push({ code: p.barcodes[i.dataset.k], label: rotulo(i.dataset.k) }); });
      if (!itens.length) return toast('Escolha pelo menos uma etiqueta.', { type: 'error' });
      imprimir(p, itens, tam, preco, preta); close();
    };
  } });
}
/* Igual à etiqueta do SMB: nome da peça em maiúsculas em cima, o código de barras e os números espaçados embaixo */
function etiquetaHtml(p, it, preco, preta = false) {
  const nome = String(p.name || '').toUpperCase() + (it.label ? ' ' + String(it.label).toUpperCase() : '');
  return `<div class="et${preta ? ' preta' : ''}"><div class="p">${esc(nome)}</div><div class="bc">${barSvg(it.code, { texto: false })}</div><div class="num">${esc(String(it.code).split('').join(' '))}</div>${preco ? (ACRESC ? `<div class="v2"><span>Cartão ${brl(precoCartao(precoDe(p)))}</span><b>À vista ${brl(precoDe(p))}</b></div>` : `<div class="v">${brl(precoDe(p))}</div>`) : ''}</div>`;
}
function imprimir(p, itens, tam, preco, preta = false) {
  const a4 = tam === 'a4', bob = tam === '58x30', [w0, h] = TAMANHOS[a4 ? '40x25' : tam], w = bob ? 48 : w0, fs = Math.max(6, Math.round(h / 3.4));
  const css = `@page{size:${a4 ? 'A4' : (bob ? 58 : w) + 'mm ' + h + 'mm'};margin:${a4 ? '8mm' : 0}}*{box-sizing:border-box;margin:0;padding:0}body{font-family:Arial,Helvetica,sans-serif;color:#000;font-weight:700;-webkit-print-color-adjust:exact}
    ${a4 ? `.folha{display:grid;grid-template-columns:repeat(4,${w + 6}mm);gap:2mm 2mm}.et{border:.2mm dashed #bbb}` : '.et{page-break-after:always;break-after:page}'}
    .et{width:${a4 ? w + 6 : w}mm;height:${a4 ? h + 4 : h}mm;${bob ? 'margin:0 auto;' : ''}padding:1.2mm 2mm;display:flex;flex-direction:column;align-items:center;overflow:hidden}
    .p{font-size:${fs}px;line-height:1.12;font-weight:800;text-align:center;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;width:100%;margin-bottom:.6mm}
    .bc{flex:1;min-height:0;max-height:52%;display:flex;width:60%;margin:.5mm auto}.bc svg{width:100%;height:100%}
    .et.preta{background:#000;color:#fff}.et.preta .bc{background:#fff;padding:.6mm 1mm;border-radius:.8mm;max-height:58%}
    .num{font-size:${fs * .95}px;font-weight:600;letter-spacing:.06em;line-height:1.1;margin-top:.4mm}
    .v{font-size:${fs * 1.35}px;font-weight:800;text-align:right;line-height:1}.v2{display:flex;justify-content:space-between;align-items:baseline;gap:4px;line-height:1}.v2 span{font-size:${fs * .9}px}.v2 b{font-size:${fs * 1.1}px;font-weight:800}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas · ${esc(p.name)}</title><style>${css}</style></head><body>${a4 ? '<div class="folha">' : ''}${itens.map(it => etiquetaHtml(p, it, preco, preta)).join('')}${a4 ? '</div>' : ''}<script>onload=()=>{setTimeout(()=>{print()},250)};onafterprint=()=>close()<\/script></body></html>`;
  imprimeHtml(html);
}

/* ---------------------------------------------------------------- */
/* Leitor de código: bipou em qualquer tela                            */
/* ---------------------------------------------------------------- */
function escutaLeitor() {
  let buf = '', ult = 0, tempos = [], tFim = 0;
  const fecha = () => { const ok = buf.length >= 4 && tempos.length >= 3 && tempos.reduce((a, b) => a + b, 0) / tempos.length < 90; const c = buf; buf = ''; tempos = []; if (ok) bipou(c); return ok; };
  document.addEventListener('keydown', e => {
    const alvo = e.target, digitando = alvo && (alvo.matches('input,textarea,select,[contenteditable]'));
    if (digitando && alvo.id !== 'vdScan') return;            // está escrevendo num campo: deixa
    if (alvo && alvo.id === 'vdScan') return;                 // a aba Vender cuida do próprio campo
    const agora = performance.now();
    if (agora - ult > 150) { buf = ''; tempos = []; }
    ult = agora; clearTimeout(tFim);
    if (e.key === 'Enter' || e.key === 'Tab') { if (buf && fecha()) e.preventDefault(); return; }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (buf) tempos.push(agora - (escutaLeitor.t || agora)); escutaLeitor.t = agora; buf += e.key;
      tFim = setTimeout(() => { if (buf.length >= 6 && /^\d+$/.test(buf)) fecha(); }, 300);   // leitor configurado sem Enter no fim
    }
  }, true);
}
async function bipou(code) {
  const vender = !document.getElementById('tab-vender')?.hidden;
  if (vender) return adicionaPorCodigo(code);
  const r = await achaPorCodigo(code).catch(() => null);
  if (!r) return codigoDesconhecido(code);
  mostraPeca(r.p, r.keys?.length > 1 ? null : r.key);
}
function mostraPeca(p, key) {
  openSheet({ title: p.name || 'Peça', build(body, { close }) {
    const vs = combosDe(p);
    body.innerHTML = `<div class="pc-top">${p.image ? `<img src="${esc(p.image)}" alt="">` : `<div class="ph">${icon('camera', 26)}</div>`}<div><b class="pc-preco">${brl(precoDe(p))}</b>${p.onSale && p.salePrice > 0 ? `<s>${brl(p.price)}</s>` : ''}<small>${esc(p.category || '')}${p.model ? ' · ' + esc(p.model) : ''}</small>${key && key !== KEY_UNICO ? `<span class="pc-tag">Bipada: ${esc(rotulo(key))}</span>` : ''}</div></div>
      <p class="sec">Estoque</p><div class="pc-est">${vs.map(c => `<div class="${c.key === key ? 'on' : ''}"><span>${esc(c.label || 'Total')}</span><b class="${qtdDe(p, c.key) ? '' : 'zero'}">${qtdDe(p, c.key)}</b></div>`).join('')}</div>
      <div class="form-actions pc-acts"><button type="button" class="primary" id="pcVender">${icon('plus', 18)}Vender esta peça</button><button type="button" class="secondary" id="pcEt">${icon('tag', 18)}Etiqueta</button><button type="button" class="secondary" id="pcEd">Editar</button></div>`;
    body.querySelector('#pcVender').onclick = () => { close(); document.querySelector('[data-tab="vender"]').click(); addCarrinho(p, key || combosDe(p)[0].key); };
    body.querySelector('#pcEt').onclick = () => { close(); abrirImpressao(p); };
    body.querySelector('#pcEd').onclick = () => { close(); D.edit(p.id); };
  } });
}
/* Etiqueta que ainda não está ligada a nenhuma peça (ex.: impressa no sistema antigo) */
export function codigoDesconhecido(code) {
  openSheet({ title: 'Código novo', build(body, { close }) {
    body.innerHTML = `<p class="hint">O código <b>${esc(code)}</b> ainda não está em nenhuma peça. Escolha a peça e o tamanho/cor pra ligar a etiqueta. Depois é só bipar.</p>
      <button type="button" class="primary" id="cdNova" style="width:100%;margin-bottom:10px">${icon('plus', 18)}É uma peça nova: cadastrar</button>
      <input id="cdBusca" placeholder="Ou procure a peça que já existe" autocomplete="off"><div id="cdLista" class="cd-lista"></div>`;
    body.querySelector('#cdNova').onclick = () => { close(); pecaNova(code, p => { if (!document.getElementById('tab-vender')?.hidden) addCarrinho(p, KEY_UNICO); else mostraPeca(p, KEY_UNICO); }); };
    const lista = body.querySelector('#cdLista'), busca = body.querySelector('#cdBusca');
    const pinta = () => {
      const t = busca.value.trim().toLowerCase();
      const ps = D.products().filter(p => !t || String(p.name + ' ' + (p.model || '') + ' ' + (p.category || '')).toLowerCase().includes(t)).slice(0, 30);
      lista.innerHTML = ps.map(p => `<button type="button" class="cd-p" data-id="${esc(p.id)}">${p.image ? `<img src="${esc(p.image)}" alt="">` : '<i></i>'}<span><b>${esc(p.name)}</b><small>${brl(precoDe(p))}</small></span></button>`).join('') || '<p class="hint">Nenhuma peça com esse nome.</p>';
    };
    busca.oninput = pinta; pinta(); setTimeout(() => busca.focus(), 50);
    lista.onclick = e => {
      const b = e.target.closest('[data-id]'); if (!b) return;
      const p = D.products().find(x => x.id === b.dataset.id), vs = combosDe(p);
      if (vs.length === 1) return liga(p, vs[0].key);
      lista.innerHTML = `<p class="sec">${esc(p.name)}: qual tamanho/cor?</p><div class="chips">${vs.map(c => `<button type="button" class="chip" data-k="${esc(c.key)}">${esc(c.label)}${p.barcodes?.[c.key] ? ' ✓' : ''}</button>`).join('')}</div>`;
      lista.onclick = ev => { const c = ev.target.closest('[data-k]'); if (c) liga(p, c.dataset.k); };
    };
    async function liga(p, key) {
      const velho = (p.barcodes || {})[key];
      if (velho && velho !== code && !(await confirmDialog({ title: 'Trocar o código?', message: `${rotulo(key) || 'Esta peça'} já tem o código ${velho}. Trocar pelo ${code}?`, confirmText: 'Trocar' }))) return;
      const barcodes = { ...(p.barcodes || {}), [key]: code };
      try {
        await D.fs.updateDoc(D.fs.doc(D.db, 'products', p.id), { barcodes, codes: [...new Set(Object.values(barcodes))] });
        p.barcodes = barcodes; p.codes = Object.values(barcodes);
        close(); toast('Etiqueta ligada à peça. Pode bipar.', { type: 'success' });
        if (!document.getElementById('tab-vender')?.hidden) addCarrinho(p, key); else mostraPeca(p, key);
      } catch (e) { console.error(e); toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
    }
  } });
}

/* ---------------------------------------------------------------- */
/* Aba Vender                                                          */
/* ---------------------------------------------------------------- */
const V = { cart: [], forma: 'pix', desconto: 0, cliente: null, devolver: false, vendas: [], unsub: null, parc: 1, div: false, forma2: 'dinheiro', val1: '' };
/* pagamento dividido: a venda guarda pagamentos [{forma, valor}]; vendas antigas têm só forma + total */
export const partesPag = v => Array.isArray(v.pagamentos) && v.pagamentos.length ? v.pagamentos : [{ forma: v.forma, valor: +v.total || 0 }];
const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Cartão de débito', credito: 'Cartão de crédito', carne: 'Carnê' };
export function addCarrinho(p, key) {
  if (desligada(p) && !V.devolver) return toast(`${p.name} está desativada. Para vender, toque em Reativar em Produtos › Desativadas.`, { type: 'error', duration: 7000 });
  const dev = V.devolver; V.devolver = false;
  const it = V.cart.find(x => x.pid === p.id && x.key === key && !!x.dev === dev);
  if (it) it.qtd++;
  else V.cart.push({ pid: p.id, key, nome: p.name, label: rotulo(key), code: (p.barcodes || {})[key] || (p.barcodes || {})[KEY_UNICO] || '', preco: precoDe(p), vista: (+p.precoVista > 0 && !(p.onSale && p.salePrice > 0) && +p.precoVista < precoDe(p)) ? +p.precoVista : 0, foto: p.image || '', qtd: 1, custo: +p.custo || 0, ...(dev ? { dev: true } : {}) });
  const tem = qtdDe(p, key), noCarrinho = V.cart.filter(x => x.pid === p.id && x.key === key && !x.dev).reduce((a, b) => a + b.qtd, 0);
  if (dev) toast(`Devolução: ${p.name} volta pro estoque ao finalizar.`, { type: 'info' });
  else if (noCarrinho > tem) toast(`Atenção: o estoque diz ${tem} de ${p.name}${rotulo(key) ? ' ' + rotulo(key) : ''}.`, { type: 'info' });
  else { try { navigator.vibrate && navigator.vibrate(30); } catch (e) { /* */ } }
  V.novo = V.cart.find(x => x.pid === p.id && x.key === key && !!x.dev === dev); beep(); pintaVender(); V.novo = null;
}
export function beep() { try { if (localStorage.getItem('bc-f-som') === '0') return; } catch (_) { /* nada */ } try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 1400; g.gain.value = .08; o.start(); o.stop(a.currentTime + .09); } catch (e) { /* */ } }
async function adicionaPorCodigo(code) {
  code = limpa(code); if (!code) return;
  const r = await achaPorCodigo(code).catch(() => null);
  if (!r) return codigoDesconhecido(code);
  const e = await escolheVariacao(r); if (e) addCarrinho(e.p, e.key);
}
const sinal = it => it.dev ? -1 : 1;
const subtotal = () => V.cart.reduce((a, b) => a + precoForma(b) * b.qtd * sinal(b), 0);
// quanto o cliente economiza pagando à vista (preço cheio − à vista); 0 quando a forma não é à vista ou não há preço à vista
const descontoAVista = () => ehVista(V.forma) ? Math.round(V.cart.reduce((a, x) => a + (!x.dev && x.vista > 0 && x.vista < x.preco ? (x.preco - x.vista) * x.qtd : 0), 0) * 100) / 100 : 0;
const total = () => { const t = Math.round((subtotal() - (+V.desconto || 0)) * 100) / 100; return subtotal() >= 0 ? Math.max(0, t) : t; };
function pintaCartao(box) {
  const cb = box.querySelector('#vdCredBox'), base = total(), cred = V.forma === 'credito' && base > 0;
  cb.hidden = !cred && !(V.forma === 'debito' && base > 0 && taxaMaq('debito') > 0);
  if (cb.hidden) return;
  box.querySelector('.vd-cred-t').hidden = !cred; box.querySelector('#vdParcs').hidden = !cred;
  const aj = box.querySelector('#vdCredAj'); if (aj && !aj.firstElementChild) aj.innerHTML = ajudaCartao('venda'); if (aj) aj.hidden = !cred;
  const pct = v => String(v).replace('.', ',') + '%';
  if (!cred) { const t = taxaMaq('debito'); box.querySelector('#vdCredRes').innerHTML = `<div class="vd-cr-l"><span>Cai na sua conta</span><b>${brl(base * (1 - t / 100))}</b></div><div class="vd-cr-n">Taxa do débito ${pct(t)}</div>`; return; }
  V.parc = Math.max(1, Math.min(+CRED.max || 1, V.parc || 1));
  box.querySelector('#vdParcs').innerHTML = Array.from({ length: +CRED.max || 1 }, (_, k) => { const c = condCartao(base, k + 1); return `<button type="button" class="vd-pc${c.n === V.parc ? ' on' : ''}${c.comJuros ? ' cj' : ''}" data-parc="${c.n}" aria-pressed="${c.n === V.parc}" aria-label="${c.n}x de ${brl(c.parcela)}${c.comJuros ? ' com juros' : ' sem juros'}"><b>${c.n}x</b><span>${brl(c.parcela)}</span></button>`; }).join('');
  const c = condCartao(base, V.parc), t = taxaMaq('credito', c.n);
  box.querySelector('#vdCredRes').innerHTML = `<div class="vd-cr-top"><span class="vd-cr-tag ${c.comJuros ? 'j' : 's'}">${c.n === 1 ? 'À vista' : c.comJuros ? 'Com juros' : 'Sem juros'}</span><div class="vd-cr-big">${c.n}x de <b>${brl(c.parcela)}</b></div></div>
    ${c.comJuros ? `<div class="vd-cr-l"><span>Cliente paga no total</span><b>${brl(c.cobrado)}</b></div><div class="vd-cr-l"><span>Juros</span><b>${brl(c.juros)}</b></div>` : ''}
    ${t ? `<div class="vd-cr-l ok"><span>Cai na sua conta</span><b>${brl(c.cobrado * (1 - t / 100))}</b></div>` : ''}
    <div class="vd-cr-n">${(+CRED.semJuros || 1) > 1 ? `Sem juros até ${CRED.semJuros}x` : 'Sem juros só no 1x'}${t ? ` · taxa da maquininha em ${c.n}x: ${pct(t)}` : ''}${c.comJuros && +CRED.margem ? ` + ${pct(CRED.margem)} da loja` : ''}</div>`;
}
// Cards de condições do cartão: aparecem em Dados da loja e na janelinha "Condições" do Vender
/* Ajuda inteligente + apresentação (princípio 49, igual à padaria v65: boxAjuda / tour / posTour)
   • fechada = 1 linha "💡 título · como funciona"; toca e abre a lista; "Entendi, não mostrar mais" some; o ? traz de volta
   • "▶ Me mostrar" abre a Apresentação: card com "Apresentação · 2/6", barra de progresso, contorno no que explica, sobe se o alvo estiver embaixo, minimiza */
const AJ_CARTAO = {
  config: { t: 'Configurar o cartão', l: ['Abra o app da sua maquininha e procure "Taxas" ou "Tarifas".', 'Copie a taxa do débito e de cada parcela (1x a 12x) na Tabela da maquininha.', 'Em "Sem juros até", escolha até quantas vezes a loja paga a taxa.', 'Acima disso o cliente paga a taxa e você recebe o valor cheio.', 'Toque em Salvar: vale na hora no caixa e no site.'],
    passos: [['Parcelar em até', 'Até quantas vezes a loja aceita no crédito. Use − e + ou digite.', '[data-k="max"]'], ['Sem juros até', 'Até aqui o cliente paga o preço normal e a loja paga a taxa da maquininha.', '[data-k="sem"]'], ['Sua margem acima', 'Opcional: uma porcentagem a mais só nas vezes com juros. Deixe 0 para só repassar a taxa.', '[data-k="mar"]'], ['Tabela da maquininha', 'Copie do app da maquininha a taxa do débito e de cada parcela. O cliente não vê.', '.cc-card:nth-of-type(2) h4'], ['Confira o exemplo', 'Mostra quanto o cliente paga e quanto cai na sua conta numa venda de R$ 100.', '[data-ex2]'], ['Salvar', 'Toque aqui. Vale na hora no caixa (Vender) e no site da loja.', '[data-salvar]']] },
  venda: { t: 'Venda no cartão', l: ['Toque em quantas vezes o cliente quer pagar.', 'Valor verde = sem juros. Laranja = o cliente paga a taxa.', 'Confira o total com o cliente antes de finalizar.', '"Cai na sua conta" é só pra você.'],
    passos: [['Escolha as vezes', 'Toque em quantas vezes o cliente quer pagar. Cada botão já mostra o valor da parcela.', '#vdParcs'], ['Verde e laranja', 'Verde = sem juros. Laranja = acima do sem juros: o cliente paga a taxa da maquininha.', '#vdParcs .vd-pc.cj, #vdParcs .vd-pc'], ['Confira com o cliente', 'Aqui aparece a parcela, o total e quanto cai na sua conta (só você vê).', '#vdCredRes'], ['Mudar as taxas', 'Toque em Taxas e parcelas para mudar parcelas, sem juros e a tabela da maquininha.', '#vdCredCfg']] }
};
Object.assign(AJ_CARTAO, {
  vender: { t: 'Vender no caixa', l: ['Bipe a etiqueta ou digite o nome. F3 abre a lista de peças.', 'Toque na forma de pagamento. Dá para dividir em 2 formas.', 'No carnê, escolha o cliente; depois abre a impressão.', 'Fazer orçamento monta a mensagem e envia no WhatsApp, sem mexer no estoque.', 'Finalizar baixa o estoque e soma no caixa.'],
    passos: [['Bipe a peça', 'O leitor já fica pronto aqui. Também aceita nome ou código.', '#vdScan'], ['Total', 'O valor da venda aparece aqui, grande.', '.vd-pag .vd-t'], ['Forma de pagamento', 'Toque na forma. Para dividir, use o botão logo abaixo.', '#vdFormas'], ['Orçamento', 'Coloque as peças e toque aqui, ou em Orçamentos lá em cima, para enviar o preço ao cliente. O estoque não muda.', '#vdOrc'], ['Finalizar', 'Confere e baixa o estoque. F4 faz o mesmo.', '#vdFim']] },
  produtos: { t: 'Produtos', l: ['Procure, edite, imprima a etiqueta ou apague cada peça.', '📷 Nota do fornecedor cadastra peças pela foto da nota.', 'Os filtros mostram sem foto, com estoque e esgotadas.'],
    passos: [['Procurar', 'Digite o nome ou bipe a etiqueta da peça.', '#plBusca'], ['Nota do fornecedor', 'Tire foto da nota: a IA lê as peças e prepara o cadastro.', '#plNota'], ['Nova peça', 'Cadastre uma peça nova com fotos, tamanhos e cores.', '#plNova'], ['Filtros', 'Veja só as peças sem foto, com estoque ou esgotadas.', '#plFiltro']] },
  clientes: { t: 'Clientes e carnê', l: ['Toque no cliente para ver carnês, compras e cobrar no WhatsApp.', 'Receber dá baixa na parcela e imprime o recibo.', 'Novo cliente: nome e WhatsApp; o resto em "Mais informações".'],
    passos: [['Resumo', 'Quanto há para receber e quanto está atrasado.', '#clResumo'], ['Procurar', 'Ache o cliente pelo nome ou WhatsApp.', '#clBusca'], ['Novo cliente', 'Cadastro rápido; CPF e endereço ficam em Mais informações.', '#clNovo']] },
  caixa: { t: 'Caixa do dia', l: ['Abra o caixa com o troco de manhã.', 'Lance despesas, sangrias e entradas pelos botões.', 'No fim do dia, Fechar caixa confere o dinheiro da gaveta.'],
    passos: [['Resumo do dia', 'Vendas por forma de pagamento e dinheiro na gaveta.', '#cxResumo'], ['Lançamentos', 'Despesa, sangria e entrada de dinheiro.', '#cxEntrada'], ['Fechar caixa', 'Conte o dinheiro e confira com o sistema.', '#cxFechar']] },
  pedidos: { t: 'Pedidos do site', l: ['Os pedidos feitos pelo site aparecem aqui.', 'Mude o status conforme for atendendo.', '"Confirmar venda" baixa o estoque e lança no caixa.'],
    passos: [['Pedidos', 'Cada pedido com nome, WhatsApp e valor.', '#adminOrders']] },
  avaliacoes: { t: 'Avaliações do site', l: ['Com foto, a avaliação espera o seu sim. Só com texto, ela entra direto no site.', 'O número vermelho no menu avisa quando chega uma nova.', 'Apague só ofensa, propaganda ou dado pessoal.'],
    passos: [['Esperando', 'Avaliação com foto fica aqui até você aprovar.', '[data-av-f="espera"]'], ['Aprovar ou apagar', 'Toque na foto para ver maior. Aprovar manda para o site em alguns minutos.', '#avLista'], ['No site', 'Tudo o que os clientes já leem na loja.', '[data-av-f="site"]'], ['Pedir avaliação', 'Abre o WhatsApp com o convite pronto. Mande para quem acabou de comprar.', '#avPede']] },
  niver: { t: 'Aniversários', l: ['Aparecem os clientes com data de nascimento cadastrada.', 'Mande o aviso pro WhatsApp da loja e escolha o presente.', 'O site mostra o presente para o cliente no dia do aniversário.'],
    passos: [['Aniversariantes de hoje', 'Quem faz aniversário hoje.', '#niverHoje'], ['Aviso', 'Manda a lista pro WhatsApp da loja.', '#niverAviso']] },
  nfc: { t: 'Plaquinha NFC', l: ['Escolha o que aparece quando o cliente encosta o celular na plaquinha do balcão.', 'WhatsApp, Instagram, endereço e Pix vêm da aba Loja.', 'O Wi-Fi só aparece se você ligar.'],
    passos: [['Plaquinha', 'Cor, foto e frase de boas-vindas.', '#tab-nfc']] },
  loja: { t: 'Dados da loja', l: ['"Falta configurar" mostra o que ainda precisa preencher.', 'Toque num cartão para abrir, mude e toque em Salvar.', '"Funções do sistema" liga e desliga partes do painel.'],
    passos: [['Falta configurar', 'Toque num item e o campo certo abre.', '#todo'], ['Cartões', 'Cada assunto num cartão: abre e fecha ao tocar.', '.lj-g'], ['Funções do sistema', 'Ligue só o que a loja usa.', '#ljFuncoes'], ['Salvar', 'Fica sempre embaixo e avisa quando falta salvar.', '.lj-salvar']] }
});
export const ajudaTela = k => AJ_CARTAO[k] ? ajudaCartao(k) : '';
const ajVisto = k => { try { return localStorage.getItem('bc_aj_' + k) === '1'; } catch (e) { return false; } };
const AJ_ABERTA = new Set();
function ajudaCartao(k) {
  const a = AJ_CARTAO[k];
  if (ajVisto(k)) return `<div class="aj-volta-l"><button type="button" class="aj-volta" data-aj-volta="${k}" aria-label="Mostrar ajuda: ${a.t}">?</button></div>`;
  const ab = AJ_ABERTA.has(k);
  return `<div class="aj-smart${ab ? ' aberto' : ''}" data-aj="${k}"><button type="button" class="aj-cab" data-aj-tog="${k}" aria-expanded="${ab}"><span class="aj-ic">💡</span><b>${a.t}</b><span class="aj-ver">${ab ? 'fechar' : 'como funciona'}</span></button>
    ${ab ? `<ul>${a.l.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="aj-pe"><button type="button" class="aj-bt" data-aj-tour="${k}">▶ Me mostrar</button><button type="button" class="aj-bt" data-aj-ok="${k}">Entendi, não mostrar mais</button></div>` : ''}</div>`;
}
function trocaAjuda(el, k) { const d = document.createElement('div'); d.innerHTML = ajudaCartao(k); el.replaceWith(d.firstElementChild); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-aj-tog],[data-aj-ok],[data-aj-volta],[data-aj-tour]'); if (!t) return;
  const k = t.dataset.ajTog || t.dataset.ajOk || t.dataset.ajVolta || t.dataset.ajTour, box = t.closest('[data-aj]') || t.closest('.aj-volta-l');
  if (t.dataset.ajTour) return tourCartao(k, 0, t.closest('.cc, .vd-cred, .sheet, .tab-panel, body'));
  if (t.dataset.ajTog) AJ_ABERTA.has(k) ? AJ_ABERTA.delete(k) : AJ_ABERTA.add(k);
  if (t.dataset.ajOk) { try { localStorage.setItem('bc_aj_' + k, '1'); } catch (er) {} AJ_ABERTA.delete(k); }
  if (t.dataset.ajVolta) { try { localStorage.removeItem('bc_aj_' + k); } catch (er) {} AJ_ABERTA.add(k); }
  trocaAjuda(box, k);
});
let TOUR = null;
function posTourC() {
  const el = document.getElementById('tour'); if (!el || el.classList.contains('compacto')) return;
  const a = document.querySelector('.tour-alvo'); el.classList.remove('em-cima'); if (!a) return;
  const r = a.getBoundingClientRect(); if (r.top + r.height / 2 > innerHeight * .5 && r.height < innerHeight * .7) el.classList.add('em-cima');
}
addEventListener('resize', posTourC); addEventListener('scroll', posTourC, true);
function fimTourC() { TOUR = null; document.getElementById('tour')?.remove(); document.querySelectorAll('.tour-alvo').forEach(x => x.classList.remove('tour-alvo')); }
function tourCartao(k, i, raiz) {
  const P = AJ_CARTAO[k].passos; i = Math.max(0, Math.min(P.length - 1, i)); raiz = raiz || TOUR?.raiz || document; TOUR = { k, i, raiz, min: TOUR?.min && TOUR.k === k };
  const [t, x, sel] = P[i];
  document.querySelectorAll('.tour-alvo').forEach(e => e.classList.remove('tour-alvo'));
  let el = document.getElementById('tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Apresentação'); document.body.append(el); }
  el.className = TOUR.min ? 'compacto' : '';
  el.innerHTML = `<div class="tour-cab"><span>Apresentação · ${i + 1}/${P.length}</span><span class="tour-ics"><button type="button" class="tour-ic" data-t="min" aria-label="${TOUR.min ? 'Abrir' : 'Minimizar'}">${TOUR.min ? '▴' : '▾'}</button><button type="button" class="tour-ic" data-t="x" aria-label="Fechar">✕</button></span></div>
    <div class="tour-bar"><i style="width:${((i + 1) / P.length) * 100}%"></i></div><h3>${esc(t)}</h3><div class="tour-x">${esc(x)}</div>
    <div class="tour-bts">${i ? '<button type="button" class="aj-bt" data-t="ant">Voltar</button>' : '<span></span>'}<button type="button" class="aj-bt pri" data-t="prox">${i === P.length - 1 ? 'Terminar' : 'Próximo'}</button></div>`;
  el.querySelector('[data-t=x]').onclick = fimTourC;
  el.querySelector('[data-t=min]').onclick = () => { TOUR.min = !TOUR.min; tourCartao(k, i); };
  el.querySelector('[data-t=prox]').onclick = () => i === P.length - 1 ? fimTourC() : tourCartao(k, i + 1);
  el.querySelector('[data-t=ant]')?.addEventListener('click', () => tourCartao(k, i - 1));
  setTimeout(() => { const base = raiz.isConnected ? raiz : document; let a = base.querySelector(sel) || document.querySelector(sel); if (a && a.matches('input')) a = a.closest('.cc-row') || a; if (a && a.matches('h4')) a = a.closest('.cc-card') || a;
    if (a) { a.classList.add('tour-alvo'); a.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } posTourC(); setTimeout(posTourC, 450); }, 120);
}
function cardsCartaoHtml() {
  const step = (k, l, v, min, max, st, un) => `<div class="cc-step" data-min="${min}" data-max="${max}" data-st="${st}"><button type="button" class="cc-b" data-d="-1" aria-label="Diminuir ${l}">−</button><label class="cc-v"><input data-k="${k}" type="text" inputmode="decimal" value="${String(v).replace('.', ',')}" aria-label="${l}"><span>${un}</span></label><button type="button" class="cc-b" data-d="1" aria-label="Aumentar ${l}">+</button></div>`;
  const campo = (k, l, dica, v, min, max, st, un) => `<div class="cc-row"><div class="cc-tx"><b>${l}</b><small>${dica}</small></div>${step(k, l, v, min, max, st, un)}</div>`;
  const linhaT = (k, l) => `<div class="cc-row cc-tr" data-linha="${k}"><div class="cc-tx"><b>${l}</b><small data-sj></small></div>${step('t' + k, 'Taxa ' + l, CRED.taxas[k] || 0, 0, 40, 0.01, '%')}</div>`;
  return `${ajudaCartao('config')}<section class="cc-card"><h4>💳 Parcelamento no crédito</h4><p class="cc-sub">Vale no caixa (Vender) e no site da loja.</p>
      ${campo('max', 'Parcelar em até', 'Máximo de vezes no crédito', CRED.max, 1, 12, 1, 'x')}
      ${campo('sem', 'Sem juros até', 'Até aqui a loja paga a taxa e o cliente paga o preço normal', CRED.semJuros, 1, 12, 1, 'x')}
      ${campo('mar', 'Sua margem acima', 'Porcentagem a mais em cima da taxa, só nas vezes com juros. 0 = só repassa a taxa', CRED.margem, 0, 20, 0.5, '%')}
      <p class="cc-ex" data-ex></p></section>
    <section class="cc-card cc-tabela"><h4>🏦 Tabela da maquininha</h4><p class="cc-sub">Copie as taxas do app da sua maquininha. O cliente não vê.</p>
      <p class="cc-dica">Toque no número, digite a taxa (ex.: 3,49) e aperte <b>Enter ↵</b> para ir à próxima.</p>
      <p class="cc-aviso" data-zero hidden>⚠️ Ainda está tudo em 0%. Copie as taxas do app da maquininha para o cálculo ficar certo.</p>
      ${linhaT('debito', 'Débito')}${Array.from({ length: 12 }, (_, k) => linhaT(String(k + 1), k ? `Crédito ${k + 1}x` : 'Crédito à vista (1x)')).join('')}
      <p class="cc-sub cc-esc" data-esc></p>
      <p class="cc-ex" data-ex2></p></section>
    <div class="cc-salvar"><span data-pend>Tudo salvo</span><button type="button" class="primary cc-ok" data-salvar>Salvar condições do cartão</button></div>`;
}
function ligaCardsCartao(root, depois) {
  const num = k => +String(root.querySelector(`[data-k="${k}"]`).value).replace(',', '.') || 0, pct = v => String(Math.round(v * 100) / 100).replace('.', ',') + '%';
  const ler = () => { const max = Math.max(1, Math.min(12, Math.round(num('max')) || 1)); return { max, semJuros: Math.max(1, Math.min(max, Math.round(num('sem')) || 1)), margem: Math.max(0, Math.min(20, num('mar'))), taxas: Object.fromEntries(Object.keys(TAXAS0).map(k => [k, Math.max(0, Math.min(40, num('t' + k)))])) }; };
  const ex = () => {
    const c = ler();
    root.querySelector('[data-ex]').innerHTML = `<b>O cliente vê:</b> até ${c.max}x${c.semJuros > 1 ? `, sem juros até ${c.semJuros}x` : ''}${c.max > c.semJuros ? `; de ${c.semJuros + 1}x em diante com a taxa da maquininha${c.margem ? ` + ${pct(c.margem)}` : ''}` : ''}.`;
    root.querySelectorAll('.cc-tr').forEach(r => { const k = r.dataset.linha, n = +k; const fora = n > c.max, sj = k === 'debito' || n <= c.semJuros; r.classList.toggle('fora', fora); r.querySelector('[data-sj]').textContent = fora ? 'Não oferece' : k === 'debito' ? 'A loja paga' : sj ? 'Sem juros · a loja paga' : `Cliente paga · ${pct(c.taxas[k] + 0)}${c.margem ? ' + ' + pct(c.margem) : ''}`; r.querySelector('[data-sj]').className = fora ? '' : sj ? 'pg-loja' : 'pg-cli'; });
    const esc = root.querySelector('[data-esc]'); if (esc) esc.textContent = c.max < 12 ? `Parcelas acima de ${c.max}x estão escondidas. Para oferecer mais, aumente "Parcelar em até".` : '';
    const z = root.querySelector('[data-zero]'); if (z) z.hidden = ['debito', ...Array.from({ length: c.max }, (_, k) => String(k + 1))].some(k => +c.taxas[k] > 0);
    const n = Math.min(c.max, Math.max(c.semJuros + 1, 2)), t = c.taxas[String(n)];
    const salvo = CRED; CRED = c; const r = condCartao(100, n), r1 = condCartao(100, Math.min(c.semJuros, c.max)); CRED = salvo;
    root.querySelector('[data-ex2]').innerHTML = `<b>Exemplo, venda de R$ 100:</b><br>${c.semJuros > 1 ? `• em ${r1.n}x sem juros: cliente paga R$ 100, cai na conta ≈ <b>${brl(100 * (1 - (c.taxas[String(r1.n)] || 0) / 100))}</b><br>` : ''}${c.max > c.semJuros ? `• em ${n}x: cliente paga <b>${brl(r.cobrado)}</b>, cai na conta ≈ <b>${brl(r.cobrado * (1 - t / 100))}</b>` : ''}`;
  };
  root.querySelectorAll('.cc-step').forEach(st => {
    const inp = st.querySelector('input'), mi = +st.dataset.min, ma = +st.dataset.max, pa = +st.dataset.st;
    const lim = () => { const x = +String(inp.value).replace(',', '.') || 0; st.querySelector('[data-d="-1"]').disabled = x <= mi; st.querySelector('[data-d="1"]').disabled = x >= ma; };
    lim(); inp.addEventListener('input', lim);
    st.addEventListener('click', e => { const bt = e.target.closest('[data-d]'); if (!bt) return; const v = Math.round(Math.max(mi, Math.min(ma, (+String(inp.value).replace(',', '.') || 0) + pa * +bt.dataset.d)) * 100) / 100; inp.value = String(v).replace('.', ','); ex(); lim(); });
    inp.addEventListener('input', ex);
    let segura = false;
    inp.addEventListener('focus', () => { try { inp.select(); } catch (_) { /* nada */ } segura = true; });
    inp.addEventListener('mouseup', e => { if (segura) { e.preventDefault(); segura = false; } });
    inp.addEventListener('keydown', () => { segura = false; });
    inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; e.preventDefault(); const vis = [...root.querySelectorAll('.cc-step input')].filter(x => x.offsetParent); const p = vis[vis.indexOf(inp) + 1]; if (p) { p.focus(); p.select(); } else root.querySelector('[data-salvar]').focus(); });
  });
  const pend = root.querySelector('[data-pend]'), marca = on => { root.classList.toggle('cc-mudou', on); if (pend) pend.textContent = on ? 'Alterações não salvas' : 'Tudo salvo'; };
  root.addEventListener('input', () => marca(true)); root.addEventListener('click', e => { if (e.target.closest('[data-d]')) marca(true); });
  ex();
  root.querySelector('[data-salvar]').onclick = async e => {
    const novo = ler();
    // o site mostra "em até Nx sem juros": só promete sem juros o que é sem juros
    const loja = novo.semJuros > 1 ? { installments: novo.semJuros, installmentMode: 'no_interest' } : { installments: novo.max, installmentMode: 'with_interest' };
    const bt = e.target; bt.disabled = true; bt.textContent = 'Salvando…';
    try {
      await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'vendas'), { cartao: novo }, { merge: true });
      await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'store'), loja, { merge: true });
      CRED = novo; const ii = document.getElementById('installments'), im = document.getElementById('installmentMode'); if (ii) ii.value = loja.installments; if (im) im.value = loja.installmentMode;
      bt.textContent = 'Salvo ✓'; bt.classList.add('ok'); marca(false); if (window.renderTodo) window.renderTodo(); setTimeout(() => { bt.disabled = false; bt.textContent = 'Salvar condições do cartão'; bt.classList.remove('ok'); }, 1600);
      pintaVender(); if (!root.closest('#cartaoCards')) pintaCardsLoja(); toast(`Crédito em até ${novo.max}x, sem juros até ${novo.semJuros}x.`, { type: 'success' }); if (depois) depois();
    } catch (err) { bt.disabled = false; bt.textContent = 'Salvar condições do cartão'; toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
  };
}
function pintaCardsLoja() { const r = document.getElementById('cartaoCards'); if (!r || r.contains(document.activeElement)) return; r.innerHTML = cardsCartaoHtml(); ligaCardsCartao(r); }
function condicoesCartao() {
  openSheet({ title: 'Condições do cartão', build(b, { close }) { b.innerHTML = `<div class="cc">${cardsCartaoHtml()}</div>`; ligaCardsCartao(b, close); } });
}
function pintaVender() {
  const box = document.getElementById('tab-vender'); if (!box) return;
  const itens = V.cart.map((it, i) => `<div class="vd-it${it === V.novo ? ' novo' : ''}${it.dev ? ' dev' : ''}">${it.foto ? `<img src="${esc(it.foto)}" alt="">` : '<i></i>'}<div class="vd-n"><b>${esc(it.nome)}</b><small>${esc(it.label || '')}${it.label && it.code ? ' · ' : ''}${esc(it.code)}</small></div>
    <div class="vstep"><button type="button" class="ibtn" data-q="${i}" data-d="-1">${icon('minus', 16)}</button><input type="number" min="1" value="${it.qtd}" data-qi="${i}"><button type="button" class="ibtn" data-q="${i}" data-d="1">${icon('plus', 16)}</button></div>
    <b class="vd-v">${it.dev ? '<small>devolvida</small>- ' : ''}${brl(precoForma(it) * it.qtd)}${ehCartao(V.forma) && ACRESC && !it.dev ? '<small class="cart">preço cartão</small>' : ''}</b><button type="button" class="ibtn" data-rm="${i}" title="Tirar">${icon('x', 16)}</button></div>`).join('');
  box.querySelector('#vdItens').innerHTML = itens || `<div class="empty-state">${icon('tag', 30)}<b>Bipe a etiqueta da peça</b><span>Ou digite o código / o nome da peça no campo acima.</span></div>`;
  box.querySelector('#vdSub').textContent = brl(subtotal());
  box.querySelector('#vdTot').textContent = brl(total());
  box.querySelector('#vdQtd').textContent = V.cart.reduce((a, b) => a + b.qtd, 0);
  box.querySelectorAll('#vdFormas .chip').forEach(b => b.classList.toggle('on', b.dataset.f === V.forma));
  const podeDiv = V.forma !== 'carne' && total() > 0; if (!podeDiv) V.div = false;
  box.querySelector('#vdDivBox').hidden = !podeDiv; box.querySelector('#vdDivC').hidden = !V.div; box.querySelector('#vdDivTg').classList.toggle('on', V.div);
  box.querySelector('#vdDivTg span').textContent = V.div ? 'Pagar tudo numa forma só' : 'Dividir em 2 formas de pagamento';
  if (V.div) {
    if (V.forma2 === V.forma || V.forma2 === 'carne') V.forma2 = ['dinheiro', 'pix', 'debito', 'credito'].find(f => f !== V.forma);
    const sel = box.querySelector('#vdDivF2'); sel.innerHTML = ['pix', 'dinheiro', 'debito', 'credito'].filter(f => f !== V.forma).map(f => `<option value="${f}"${f === V.forma2 ? ' selected' : ''}>${FORMAS[f]}</option>`).join('');
    const d = divisao(); box.querySelector('#vdDivN1').textContent = FORMAS[V.forma]; box.querySelector('#vdDivN2').textContent = FORMAS[V.forma2]; box.querySelector('#vdDivR').textContent = brl(d.v2);
    box.querySelector('#vdDivR').classList.toggle('falta', !d.ok && d.v1 > 0);
  }
  box.querySelector('#vdTrocoBox').hidden = !(V.div ? (V.forma === 'dinheiro' || V.forma2 === 'dinheiro') : V.forma === 'dinheiro') || total() < 0;
  box.querySelector('#vdCarneBox').hidden = V.forma !== 'carne';
  pintaCartao(box); if (V.div) { const cb = box.querySelector('#vdCredBox'); if (cb) cb.hidden = true; }
  if (V.forma === 'carne') { const ent = +box.querySelector('#vdEnt').value || 0, n = +box.querySelector('#vdParc').value || 1, resto = Math.max(0, total() - ent); if (!box.querySelector('#vdVenc').value) box.querySelector('#vdVenc').value = venc30(); box.querySelector('#vdCarneRes').innerHTML = `${n}x de <b>${brl(resto / n)}</b>${ent ? ` + entrada de ${brl(ent)}` : ''}${V.cliente ? '' : ' · <b style="color:var(--bad)">escolha o cliente</b>'}`; }
  box.querySelector('#vdCliBtn span').textContent = V.cliente ? V.cliente.nome : (V.forma === 'carne' ? 'Escolher o cliente' : 'Cliente (opcional)');
  box.querySelector('#vdCliBtn').classList.toggle('on', !!V.cliente); box.querySelector('#vdCliX').hidden = !V.cliente;
  box.querySelector('#vdDev').classList.toggle('on', V.devolver);
  box.querySelector('.vd-t span').textContent = total() < 0 ? 'Devolver ao cliente' : 'Total';
  box.querySelector('#vdTot').textContent = brl(Math.abs(cobradoAgora()));
  { const rec = +box.querySelector('#vdRec').value || 0, tr = rec - dinheiroDevido(); box.querySelector('#vdTroco').textContent = rec ? (tr >= 0 ? brl(tr) : 'falta ' + brl(-tr)) : 'R$ 0,00'; box.querySelector('#vdTroco').classList.toggle('falta', rec > 0 && tr < 0); }
  { const f = box.querySelector('#vdFim'); f.textContent = V.salvando ? 'Finalizando…' : V.cart.length ? 'Finalizar · ' + (V.div ? '2 formas' : FORMAS[V.forma]) : 'Finalizar venda'; } // mostra a forma escolhida: não finaliza na errada sem perceber
  box.querySelector('#vdFim').disabled = !V.cart.length || V.salvando; box.querySelector('#vdOrc').disabled = !V.cart.length || V.salvando;
  if (!V.cart.length) V.orcId = '';
  // vendas do dia
  const todas = comFila(V.vendas, hojeStr()), ok = todas.filter(v => v.status !== 'cancelada'), tot = ok.reduce((a, b) => a + (+b.total || 0), 0);
  const porForma = Object.keys(FORMAS).map(f => [f, ok.reduce((a, v) => a + partesPag(v).filter(p => p.forma === f).reduce((s, p) => s + (+p.valor || 0), 0), 0)]).filter(x => x[1] > 0);
  /* canceladas ficam numa parte separada, fechada: não misturam com as vendas de verdade */
  const dia = todas.slice().sort((a, b) => String(b.em).localeCompare(String(a.em))), canc = dia.filter(v => v.status === 'cancelada'), abre = box.querySelector('#vdHoje .vd-canc')?.open;
  const liV = v => `<div class="vd-venda${v.status === 'cancelada' ? ' canc' : ''}"><span>${new Date(v.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><div><b>${(v.itens || []).map(x => esc(x.nome) + (x.label ? ' ' + esc(x.label) : '') + (x.qtd > 1 ? ' ×' + x.qtd : '')).join(', ')}</b><small>${v.espera ? '<em class="vd-esp">Aguardando internet</em> · ' : numVenda(v) ? 'nº ' + numVenda(v) + ' · ' : ''}${formaTxt(v)}${v.cliente ? ' · ' + esc(v.cliente) : ''}${v.status === 'cancelada' ? ' · cancelada' : ''}</small></div><b>${brl(v.total)}</b>${v.status === 'cancelada' ? '' : `<span class="vd-va"><button type="button" class="linkbtn" data-cupom="${esc(v.id)}">Cupom</button><button type="button" class="linkbtn" data-cancela="${esc(v.id)}">Cancelar</button></span>`}</div>`;
  const guard = FILA.lista(), ruim = guard.find(x => x.erro), muitas = guard.length > 1;
  const nome = guard.every(x => !x.tipo) ? ['venda guardada', 'vendas guardadas', 'Sobe sozinha', 'Sobem sozinhas'] : ['lançamento guardado', 'lançamentos guardados', 'Sobe sozinho', 'Sobem sozinhos'];
  const aviso = !guard.length ? '' : `<p class="vd-espera" role="status">${guard.length} ${nome[+muitas]} neste aparelho. ${ruim ? `${muitas ? 'Algum não subiu' : 'Não subiu'}: não limpe os dados dele e fale com o suporte.` : `${nome[2 + muitas]} quando a internet voltar.`}</p>`;
  box.querySelector('#vdHoje').innerHTML = aviso + `<div class="vd-resumo"><div><small>Vendido hoje</small><b>${brl(tot)}</b></div><div><small>Vendas</small><b>${ok.length}</b></div><div><small>Peças</small><b>${ok.reduce((a, v) => a + (v.itens || []).reduce((s, x) => s + (+x.qtd || 0), 0), 0)}</b></div></div>
    ${porForma.length ? `<p class="hint">${porForma.map(([f, v]) => `${FORMAS[f]}: <b>${brl(v)}</b>`).join(' · ')}</p>` : ''}
    ${dia.filter(v => v.status !== 'cancelada').map(liV).join('')}${canc.length ? `<details class="vd-canc"${abre ? ' open' : ''}><summary>Vendas canceladas <b>${canc.length}</b></summary><div>${canc.map(liV).join('')}</div></details>` : ''}`;
}
function montaVender() {
  const box = document.getElementById('tab-vender'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="vd-top"><b>${esc(D.C.name || '')}</b><span id="vdRelogio"></span><button type="button" id="vdSaiBalcao">Sair do modo balcão</button></div>
    <div class="vd-bar"><button type="button" class="vd-op" id="vdBalcao">${icon('tag', 18)}<span>Modo balcão</span></button><button type="button" class="vd-op" id="vdLoc">${icon('tag', 18)}<span>Localizar venda</span></button><button type="button" class="vd-op" id="vdOrcs">${icon('orc', 18)}<span>Orçamentos</span></button><button type="button" class="vd-op" id="vdFecha">${icon('sliders', 18)}<span>Resumo do dia</span></button><button type="button" class="vd-op" id="vdEntrada">${icon('plus', 18)}<span>Entrada de mercadoria</span></button>
      <details class="vd-aj"><summary>${icon('printer', 18)}<span>Cupom e impressora</span></summary><div class="vd-aj-c"><label class="checkline vd-cupom"><input type="checkbox" id="vdCupomOn"> Imprimir cupom ao finalizar</label><label class="vd-aj-l">Papel<select id="vdPapel" title="Largura do papel do cupom"><option value="58">58 mm</option><option value="80">80 mm</option></select></label><label class="vd-acr" title="Quanto a mais no cartão (débito e crédito). 0 = mesmo preço">Acréscimo no cartão<input id="vdAcr" type="number" min="0" max="50" step="0.5" inputmode="decimal">%</label><label class="vd-acr" title="Número que sai no cupom da próxima venda">Próxima venda nº<input id="vdProx" type="number" min="1" max="999999" step="1" inputmode="numeric" style="width:104px"></label>
        <div class="vd-imp" id="vdImp" hidden><b>🖨️ Impressoras deste computador</b><label class="vd-imp-l"><span>Cupom e bobina <small>cupom, carnê 80 mm, etiqueta em rolo</small></span><select id="vdImpT"></select></label><label class="vd-imp-l"><span>Folha A4 <small>carnê A4, promissória, etiquetas Pimaco</small></span><select id="vdImpA"></select></label><label class="vd-imp-l"><span>Vias do cupom <small>quantas cópias sai de cada cupom</small></span><select id="vdImpV"><option value="1">1 via</option><option value="2">2 vias</option><option value="3">3 vias</option></select></label><div class="vd-imp-b"><button type="button" class="btn btn-soft" id="vdImpTT">Testar cupom</button><button type="button" class="btn btn-soft" id="vdImpTA">Testar A4</button></div><small>Imprime direto, sem a tela do Windows. Fica lembrado neste computador.</small></div>
        <details class="vd-kiosk" id="vdKiosk"><summary>💡 Imprimir direto, sem a tela do Windows · como fazer</summary><ol>
          <li><b>Jeito fácil:</b> instale o programa <b>Armazém da Grife Painel</b> no notebook (peça o instalador à HR Smart). Nele, cada impressão vai sozinha para a impressora certa.</li>
          <li><b>Sem o programa:</b> no Windows, <b>Configurações › Bluetooth e dispositivos › Impressoras</b>, desligue <b>"Permitir que o Windows gerencie minha impressora padrão"</b> e defina a <b>HPRT MPT-II</b> como padrão.</li>
          <li>Feche <b>todas</b> as janelas do Chrome/Edge. No atalho do painel › <b>Propriedades</b> › fim do <b>Destino</b>, dê um espaço e escreva <code>--kiosk-printing</code> › <b>OK</b>.</li>
          <li>Para A4 (carnê A4, etiquetas Pimaco), use outro atalho sem <code>--kiosk-printing</code>.</li></ol></details></div></details>
      <small class="vd-atalhos">F2 código · F3 procurar · F4 finalizar · F8 limpar</small></div>
    <div class="vd-scan">${icon('tag', 22)}<input id="vdScan" placeholder="Bipe a etiqueta ou digite o código / nome" autocomplete="off" spellcheck="false"><div class="vd-sbt"><button type="button" class="btn btn-soft" id="vdAdd">${icon('plus', 16)}<span>Adicionar</span></button><button type="button" class="btn btn-soft vd-proc" id="vdProc" title="Procurar peça na lista (F3)">${icon('tag', 16)}<span>Procurar</span></button><button type="button" class="btn btn-soft vd-devbtn" id="vdDev" title="A próxima peça bipada entra como devolução/troca">${icon('volta', 16)}<span>Devolução</span></button></div></div>
    <div id="vdSug" class="cd-lista" hidden></div>
    <div class="vd-grid"><div class="vd-cart"><div class="vd-cab"><span>Peça</span><span>Qtd</span><span>Valor</span></div><div id="vdItens"></div></div>
    <aside class="vd-pag"><div class="vd-l vd-t"><span>Total</span><b id="vdTot">R$ 0,00</b></div>
      <div class="vd-mini"><div><small>Peças</small><b id="vdQtd">0</b></div><div><small>Subtotal</small><b id="vdSub">R$ 0,00</b></div><label><small>Desconto R$</small><input id="vdDesc" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label></div>
      <p class="vd-tit">Forma de pagamento</p>
      <div class="chips" id="vdFormas">${Object.entries(FORMAS).map(([k, v]) => `<button type="button" class="chip" data-f="${k}">${v}</button>`).join('')}</div>
      <div class="vd-div" id="vdDivBox"><button type="button" class="vd-div-tg" id="vdDivTg">➗ <span>Dividir em 2 formas de pagamento</span></button><div class="vd-div-c" id="vdDivC" hidden>
        <label class="vd-l"><span>Valor no <b id="vdDivN1">Pix</b></span><input id="vdDivV" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label>
        <div class="vd-l"><span>O resto em</span><select id="vdDivF2"></select></div>
        <div class="vd-l vd-div-r"><span>Valor no <b id="vdDivN2"></b></span><b id="vdDivR">R$ 0,00</b></div></div></div>
      <div class="vd-troco" id="vdTrocoBox" hidden><label class="vd-l"><span>Recebido (R$)</span><input id="vdRec" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label><div class="vd-l"><span>Troco</span><b id="vdTroco">R$ 0,00</b></div></div>
      <div class="vd-carne" id="vdCarneBox" hidden><div class="vd-l"><span>Entrada (R$)</span><input id="vdEnt" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></div><div class="vd-l"><span>Parcelas</span><select id="vdParc">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}x</option>`).join('')}</select></div><div class="vd-l"><span>1º vencimento</span><input id="vdVenc" type="date"></div><p class="hint" id="vdCarneRes"></p></div>
      <div class="vd-cred" id="vdCredBox" hidden><div class="vd-cred-t"><span>Em quantas vezes?</span><button type="button" class="linkbtn" id="vdCredCfg">Taxas e parcelas</button></div><div id="vdCredAj"></div><div class="vd-parcs" id="vdParcs"></div><div class="vd-cred-res" id="vdCredRes"></div></div>
      <div class="vd-vend" id="vdVendBox" hidden><span>Quem vendeu</span><div class="chips" id="vdVend"></div></div>
      <div class="vd-cli"><button type="button" class="btn btn-soft" id="vdCliBtn">${icon('plus', 16)}<span>Cliente (opcional)</span></button><button type="button" class="ibtn" id="vdCliX" hidden title="Tirar cliente">${icon('x', 16)}</button></div>
      <div class="vd-fim"><button type="button" class="primary" id="vdFim">Finalizar venda</button><button type="button" class="btn btn-soft" id="vdOrc">${icon('orc', 18)}<span>Fazer orçamento</span></button><button type="button" class="linkbtn" id="vdLimpa">Limpar</button></div></aside></div>
    <p class="sec">Vendas de hoje</p><div id="vdHoje"></div>`;
  const scan = box.querySelector('#vdScan'), sug = box.querySelector('#vdSug');
  const envia = async () => {
    const t = scan.value.trim(); if (!t) { scan.focus(); toast('Bipe a etiqueta ou digite o nome da peça.', { type: 'info' }); return; } scan.value = ''; sug.hidden = true;
    if (/^[\w-]{4,}$/.test(t) && /\d/.test(t)) {
      const r = await achaPorCodigo(t).catch(() => null);
      if (r) { const e = await escolheVariacao(r); if (e) addCarrinho(e.p, e.key); return; }
      if (/^\d+$/.test(t)) return codigoDesconhecido(t);
    }
    procuraNome(t);
  };
  let tScan = 0, tIni = 0;
  scan.addEventListener('keydown', e => {
    if (e.key === 'Enter' || (e.key === 'Tab' && scan.value.trim())) { e.preventDefault(); clearTimeout(tScan); envia(); return; }
    if (!scan.value) tIni = performance.now();
  });
  scan.addEventListener('input', () => { clearTimeout(tScan); const v = scan.value.trim(); if (/^\d{6,}$/.test(v) && (performance.now() - tIni) / v.length < 60) tScan = setTimeout(envia, 350); });
  // na aba Vender o campo fica sempre pronto pro leitor
  box.addEventListener('click', e => { if (!e.target.closest('input,select,textarea,button,a,label') && !window.getSelection()?.toString()) scan.focus(); });
  scan.addEventListener('input', () => { const t = scan.value.trim(); if (t.length >= 2 && !/^\d+$/.test(t)) procuraNome(t, true); else sug.hidden = true; });
  box.querySelector('#vdAdd').onclick = envia;
  box.querySelector('#vdProc').onclick = () => procuraTabela();
  box.querySelector('#vdLoc').onclick = () => localizarVenda();
  box.querySelector('#vdDivTg').onclick = () => { V.div = !V.div; if (V.div && !V.val1) V.val1 = ''; if (V.div && V.forma === 'credito') V.parc = 1; pintaVender(); if (V.div) setTimeout(() => box.querySelector('#vdDivV').focus(), 30); };
  box.querySelector('#vdDivV').addEventListener('input', e => { V.val1 = e.target.value; pintaVender(); });
  box.querySelector('#vdDivF2').onchange = e => { V.forma2 = e.target.value; pintaVender(); };
  // Pesquisa de produtos (F3), como no SMB: tabela com código, descrição, preço, estoque e categoria
  function procuraTabela() {
    const todos = D.products().filter(p => !desligada(p) || V.devolver).sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'pt-BR'));
    const est = p => combosDe(p).reduce((a, c) => a + (+qtdDe(p, c.key) || 0), 0);
    openSheet({ title: 'Procurar peça', build(body, { close }) {
      body.innerHTML = `<div class="pt-top"><input id="ptBusca" type="search" placeholder="Código, nome ou categoria" autocomplete="off"><label class="checkline pt-so"><input type="checkbox" id="ptSo" checked> Só com estoque</label></div>
        <div class="pt-tab"><div class="pt-h"><span>Código</span><span>Descrição</span><span>Preço</span><span>Estoque</span><span>Categoria</span></div><div id="ptLista"></div></div><p class="hint">Clique na peça para pôr na venda. ↑ ↓ e Enter também funcionam.</p>`;
      const inp = body.querySelector('#ptBusca'), lista = body.querySelector('#ptLista'), so = body.querySelector('#ptSo'); let sel = 0, vis = [];
      const pinta = () => {
        const t = inp.value.trim().toLowerCase(), dig = t.replace(/\D/g, '');
        vis = todos.filter(p => (!so.checked || est(p) > 0) && (!t || [p.name, p.model, p.category, ...(p.codes || [])].join(' ').toLowerCase().includes(t) || (dig.length >= 3 && (p.codes || []).some(c => String(c).includes(dig))))).slice(0, 200);
        sel = Math.min(sel, Math.max(0, vis.length - 1));
        lista.innerHTML = vis.map((p, i) => { const e = est(p); return `<button type="button" class="pt-r${i === sel ? ' on' : ''}" data-i="${i}"><span>${esc((p.codes || [])[0] || '—')}</span><b>${esc(p.name || '')}</b><span>${brl(precoDe(p))}</span><span class="${e ? '' : 'z'}">${e}</span><span>${esc(p.category || '')}</span></button>`; }).join('') || '<p class="hint" style="padding:12px">Nenhuma peça encontrada.</p>';
      };
      const usa = async i => { const p = vis[i]; if (!p) return; close(); const cs = combosDe(p), com = cs.filter(c => +qtdDe(p, c.key) > 0), ks = (com.length ? com : cs).map(c => c.key); const e = await escolheVariacao({ p, key: ks[0], keys: ks }); if (e) addCarrinho(e.p, e.key); scan.focus(); };
      inp.oninput = () => { sel = 0; pinta(); }; so.onchange = pinta;
      inp.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(vis.length - 1, sel + 1); pinta(); lista.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); pinta(); lista.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); usa(sel); } };
      lista.onclick = e => { const b = e.target.closest('[data-i]'); if (b) usa(+b.dataset.i); };
      pinta(); setTimeout(() => inp.focus(), 60);
    } });
  }
  const semEst = new Set(); // peças em que ele pediu para ver também os tamanhos zerados
  let ultimaBusca = '';
  const semAcento = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function procuraNome(t, soLista) {
    ultimaBusca = t; const ts = semAcento(t).split(/\s+/).filter(Boolean); // acha com ou sem acento e com as palavras em qualquer ordem
    const ps = D.products().filter(p => { if (desligada(p) && !V.devolver) return false; const n = semAcento(p.name + ' ' + (p.model || '')); return ts.every(x => n.includes(x)); }).slice(0, 12);
    if (!ps.length) { sug.hidden = soLista ? true : false; if (!soLista) sug.innerHTML = '<p class="hint">Nenhuma peça encontrada.</p>'; return; }
    sug.hidden = false;
    sug.innerHTML = ps.map(p => `<div class="cd-p">${p.image ? `<img src="${esc(p.image)}" alt="">` : '<i></i>'}<span><b>${esc(p.name)}</b><small>${brl(precoDe(p))}</small></span><div class="chips">${chipsEstoque(p, combosDe(p), V.devolver || semEst.has(p.id), `data-pid="${esc(p.id)}"`)}</div></div>`).join('');
  }
  sug.onclick = e => { const z = e.target.closest('[data-zero]'); if (z) { semEst.add(z.dataset.zero); procuraNome(ultimaBusca, true); return; } const b = e.target.closest('[data-pid]'); if (!b) return; addCarrinho(D.products().find(p => p.id === b.dataset.pid), b.dataset.k); scan.value = ''; sug.hidden = true; scan.focus(); };
  box.querySelector('#vdItens').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = V.cart[+q.dataset.q]; it.qtd = Math.max(1, it.qtd + (+q.dataset.d)); pintaVender(); }
    if (rm) { V.cart.splice(+rm.dataset.rm, 1); pintaVender(); }
  });
  box.querySelector('#vdItens').addEventListener('change', e => { const i = e.target.closest('[data-qi]'); if (i) { V.cart[+i.dataset.qi].qtd = Math.max(1, Math.floor(+i.value || 1)); pintaVender(); } });
  box.querySelector('#vdDesc').oninput = e => { V.desconto = Math.max(0, +e.target.value || 0); pintaVender(); };
  box.querySelector('#vdVend').onclick = e => { const b = e.target.closest('[data-vend]'); if (!b) return; V.vendedor = V.vendedor === b.dataset.vend ? '' : b.dataset.vend; try { localStorage.setItem('bc-vendedor', V.vendedor); } catch (_) {} pintaVend(); };
  box.querySelector('#vdFormas').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { V.forma = b.dataset.f; pintaVender(); } };
  box.querySelector('#vdParcs').onclick = e => { const b = e.target.closest('[data-parc]'); if (b) { V.parc = +b.dataset.parc; pintaVender(); } };
  box.querySelector('#vdCredCfg').onclick = () => condicoesCartao();
  box.querySelector('#vdLimpa').onclick = async () => { if (V.cart.length && !(await confirmDialog({ title: 'Limpar a venda?', confirmText: 'Limpar' }))) return; V.cart = []; V.desconto = 0; box.querySelector('#vdDesc').value = ''; V.cliente = null; pintaVender(); scan.focus(); };
  box.querySelector('#vdFim').onclick = finalizar;
  ligaOrcamento({ D, V, box, precoDe, rotulo, precos: precosOrcamento, cabecalho, cupom: (t, c) => janelaImpressao(t, c), pinta: pintaVender });
  box.querySelector('#vdRec').oninput = pintaVender;
  ['#vdEnt', '#vdParc', '#vdVenc'].forEach(q => box.querySelector(q).addEventListener('input', pintaVender));
  box.querySelector('#vdCliBtn').onclick = () => escolherCliente(c => { V.cliente = c; pintaVender(); scan.focus(); }, { obrigaTel: V.forma === 'carne', obrigaCpf: V.forma === 'carne' });
  box.querySelector('#vdCliX').onclick = () => { V.cliente = null; pintaVender(); };
  box.querySelector('#vdDev').onclick = () => { V.devolver = !V.devolver; pintaVender(); scan.focus(); if (V.devolver) toast('Bipe a peça que o cliente está devolvendo.', { type: 'info' }); };
  box.querySelector('#vdEntrada').onclick = () => entradaMercadoria();
  box.querySelector('#vdAcr').onchange = async e => {
    const v = Math.max(0, Math.min(50, +e.target.value || 0)); ACRESC = v; pintaVender();
    try { await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'vendas'), { acrescimoCartao: v }, { merge: true }); toast(v ? `Cartão com ${v}% a mais (arredonda pra cima no real).` : 'Cartão com o mesmo preço.', { type: 'success' }); } catch (err) { toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
  };
  { // notebook: o painel do Total cabe na parte visível da janela, com Finalizar e Fazer orçamento no pé
    const pg = box.querySelector('.vd-pag'), cabe = () => { if (innerWidth < 860 || !pg.offsetParent) { pg.style.removeProperty('--vd-alt'); return; } const a = Math.max(270, innerHeight - Math.max(12, pg.parentElement.getBoundingClientRect().top) - 12); pg.style.setProperty('--vd-alt', a + 'px'); };
    let q = 0; const pede = () => { if (!q) q = requestAnimationFrame(() => { q = 0; cabe(); }); };
    addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); { const ro = new ResizeObserver(pede); ro.observe(box); ro.observe(document.body); } pede();
  }
  box.querySelector('#vdProx').onchange = e => mudaProximo(e.target);
  box.querySelector('.vd-aj').addEventListener('toggle', e => { if (e.target.open) pintaProximo(); });
  // cupom e papel lembrados neste computador
  const cup = box.querySelector('#vdCupomOn'), pap = box.querySelector('#vdPapel');
  try { cup.checked = localStorage.getItem('bc-cupom') === '1'; pap.value = localStorage.getItem('bc-papel') || '58'; } catch (e) { /* */ }
  cup.onchange = () => { try { localStorage.setItem('bc-cupom', cup.checked ? '1' : '0'); } catch (e) { /* */ } };
  pap.onchange = () => { try { localStorage.setItem('bc-papel', pap.value); } catch (e) { /* */ } };
  if (noPrograma()) montaImpressoras(box);
  box.querySelector('#vdFecha').onclick = fechamento;
  // modo balcão: só a tela de vender, grande, em tela cheia (fica lembrado neste computador)
  const balcao = on => {
    document.body.classList.toggle('modo-balcao', on);
    try { localStorage.setItem('bc-balcao', on ? '1' : '0'); } catch (e) { /* */ }
    if (on) { document.querySelector('[data-tab="vender"]')?.click(); try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch (e) { /* */ } setTimeout(() => scan.focus(), 80); }
    else { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) { /* */ } }
  };
  box.querySelector('#vdBalcao').onclick = () => balcao(true);
  box.querySelector('#vdSaiBalcao').onclick = () => balcao(false);
  try { if (localStorage.getItem('bc-balcao') === '1') setTimeout(() => balcao(true), 300); } catch (e) { /* */ }
  setInterval(() => { const r = document.getElementById('vdRelogio'); if (r) r.textContent = new Date().toLocaleString('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit' }); }, 1000);
  // atalhos do teclado do caixa
  document.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'F2') { e.preventDefault(); scan.focus(); scan.select(); }
    if (e.key === 'F4') { e.preventDefault(); if (V.cart.length) finalizar(); }
    if (e.key === 'F3') { e.preventDefault(); procuraTabela(); }
    if (e.key === 'F8') { e.preventDefault(); box.querySelector('#vdLimpa').click(); }
  });
  box.querySelector('#vdHoje').addEventListener('click', e => { const b = e.target.closest('[data-cancela]'); if (b) cancelar(b.dataset.cancela); const c = e.target.closest('[data-cupom]'); if (c) { const v = comFila(V.vendas, hojeStr()).find(x => x.id === c.dataset.cupom); if (v) imprimeCupom(v); } });
  pintaVender();
}
/* Orçamento: quanto fica à vista, no cartão sem juros e no carnê, com os mesmos preços e descontos do caixa */
function precosOrcamento() {
  const f0 = V.forma, em = f => { V.forma = f; const t = total(); V.forma = f0; return t; };
  const vista = em('pix'), prazo = em('carne'), cartao = em('credito'), n = Math.max(1, Math.min(+CRED.semJuros || 1, +CRED.max || 1));
  return { vista, prazo, cartao, vezes: n, parcela: condCartao(cartao, n).parcela };
}
function divisao() {
  const t = Math.round(total() * 100) / 100, v1 = Math.round((+String(V.val1).replace(',', '.') || 0) * 100) / 100, v2 = Math.round((t - v1) * 100) / 100;
  return { t, v1, v2, ok: v1 > 0 && v2 > 0 };
}
const dinheiroDevido = () => { if (!V.div) return total(); const d = divisao(); return V.forma === 'dinheiro' ? d.v1 : V.forma2 === 'dinheiro' ? d.v2 : 0; };
/* Número da venda: só números, em sequência, continuando de onde o SMB parou (última venda lá: 000737).
   O contador anda dentro da mesma transação da venda: não repete nem pula, mesmo com dois aparelhos vendendo juntos. */
const NUM0 = 737;
export const numVenda = v => +v?.numero > 0 ? String(v.numero).padStart(6, '0') : '';
const refContador = () => D.fs.doc(D.db, 'settings', 'contadores');
async function lerContador(tx) { const s = await tx.get(refContador()); return (s.exists() && +s.data().venda) || NUM0; }
async function pintaProximo() { const i = document.getElementById('vdProx'); if (!i || document.activeElement === i) return; try { const s = await D.fs.getDoc(refContador()); i.dataset.ult = (s.exists() && +s.data().venda) || NUM0; i.value = +i.dataset.ult + 1; } catch (e) { /* sem internet: fica vazio */ } }
async function mudaProximo(i) {
  const n = Math.floor(+i.value || 0), ult = +i.dataset.ult || NUM0; if (n === ult + 1) return;
  if (n < 1 || n > 999999) { toast('Coloque um número de 1 a 999999.', { type: 'error' }); return pintaProximo(); }
  if (n <= ult && !(await confirmDialog({ title: 'Voltar a numeração?', message: `A última venda foi a ${String(ult).padStart(6, '0')}. Voltando para ${String(n).padStart(6, '0')}, pode haver duas vendas com o mesmo número.`, confirmText: 'Voltar' }))) { i.blur(); return pintaProximo(); }
  try { await D.fs.setDoc(refContador(), { venda: n - 1 }, { merge: true }); i.dataset.ult = n - 1; toast('A próxima venda sai com o número ' + String(n).padStart(6, '0') + '.', { type: 'success' }); } catch (e) { toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
}
/* ---------- Gravar a venda (na hora ou depois, vinda da fila sem internet) ---------- */
/* soma q em cada peça vendida e devolve { variants, stock } (nunca fica negativo) */
function estoqueCom(p, itens, sinal) {
  const variants = { ...(p.variants || {}) }; let stock = +p.stock || 0;
  itens.forEach(x => { const q = x.qtd * (x.dev ? -1 : 1) * sinal; if (x.key === KEY_UNICO || !Object.keys(variants).length) stock = Math.max(0, stock - q); else variants[x.key] = Math.max(0, (+variants[x.key] || 0) - q); });
  if (Object.keys(variants).length) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
  return { variants, stock };
}
async function gravaVenda(item) {
  const { runTransaction, doc } = D.fs, { id: vid, dados, carne } = item, ref = doc(D.db, 'vendas', vid); let venda = null;
  await runTransaction(D.db, async tx => {
    const feito = await tx.get(ref); if (feito.exists()) { venda = feito.data(); return; } // a tentativa anterior já tinha entrado
    const ids = [...new Set(dados.itens.map(x => x.pid))], snaps = {};
    for (const id of ids) snaps[id] = await tx.get(doc(D.db, 'products', id));
    venda = { ...dados, ...(item.tentou ? { prov: provisorio(vid) } : {}), numero: await lerContador(tx) + 1 };
    for (const id of ids) if (snaps[id].exists()) tx.update(doc(D.db, 'products', id), { ...estoqueCom(snaps[id].data(), dados.itens.filter(x => x.pid === id), 1), updatedAt: new Date().toISOString() });
    tx.set(ref, venda); tx.set(refContador(), { venda: venda.numero }, { merge: true });
    if (carne) tx.set(doc(D.db, 'carnes', carne.id), { ...carne.data, numero: venda.numero });
  });
  return { ...venda };
}
/* outros lançamentos que também esperam a internet: cancela (aqui), parcela e entrada (gestao.js) */
export const filaDe = tipo => FILA.lista().filter(x => (x.tipo || 'venda') === tipo);
export const marcaFila = (id, d) => FILA.marca(id, d);
/* grava na hora; sem internet ou travada, guarda para subir depois (o id é o mesmo, então nunca entra duas vezes) */
export async function fazOuGuarda(item) {
  let guardar = !navigator.onLine || FILA.lista().length > 0;   // com algo na fila, entra atrás para manter a ordem
  if (!guardar) try { return { r: await comPrazo(ENVIA[item.tipo](item), 9000) }; } catch (e) { if (!semRede(e)) throw e; guardar = item.tentou = true; }
  if (!FILA.poe(item)) throw Object.assign(new Error('sem espaço'), { code: 'sem-espaco' });
  FILA.roda(); return { espera: true };
}
const FILA = criaFila('bc-fila-vendas', {
  pode: () => !!V.unsub && !V.salvando,
  envia: async item => {
    if (item.tipo) return ENVIA[item.tipo](item);
    await gravaVenda(item); if (item.orc) orcamentoVendido(item.orc, item.id);
    if (item.carne && item.boleto && window.bcAsaas) window.bcAsaas.gerarNaVenda(item.carne.id).catch(() => toast(`O boleto do carnê de ${item.dados.cliente} não foi gerado. Gere em Carnês.`, { type: 'info', duration: 7000 }));
  },
  mudou: n => { if (n) toast(n === 1 ? 'O que estava guardado já subiu.' : `Os ${n} lançamentos guardados já subiram.`, { type: 'success' }); if (D && V.unsub) pintaVender(); dispatchEvent(new Event('bc-fila')); }
});
export const vendasGuardadas = () => FILA.lista().length;
/* vendas do dia = o que está no banco + o que ainda espera a internet neste aparelho */
export const comFila = (l, dia) => {
  const fora = new Set(filaDe('cancela').map(x => x.vendaId));
  return [...l, ...filaDe('venda').filter(x => x.dados.data === dia && !l.some(v => v.id === x.id)).map(x => ({ ...x.dados, id: x.id, prov: provisorio(x.id), espera: true }))].map(v => fora.has(v.id) ? { ...v, status: 'cancelada', espera: true } : v);
};
/* estoque na tela deste aparelho enquanto a venda não sobe (sinal 1 = vendeu, -1 = desfez) */
export function baixaAqui(itens, sinal) { D.products().forEach(p => { const its = itens.filter(x => x.pid === p.id); if (its.length) Object.assign(p, estoqueCom(p, its, sinal)); }); }
/* produtos que acabaram de chegar do banco ainda não contam as vendas que esperam aqui */
export function descontaFila(ps) {
  const l = [...filaDe('venda').filter(x => !V.vendas.some(v => v.id === x.id)).map(x => [x.dados.itens, 1]), ...filaDe('cancela').map(x => [x.itens, -1]), ...filaDe('entrada').map(x => [x.linhas, -1])]; if (!l.length) return ps;
  return ps.map(p => l.reduce((a, [its, s]) => { const m = its.filter(x => x.pid === p.id); return m.length ? { ...a, ...estoqueCom(a, m, s) } : a; }, p));
}
async function finalizar() {
  if (!V.cart.length || V.salvando) return; // salvando: um toque = uma venda
  if (D.lida && !(D.lida('vendas') && D.lida('store'))) return toast('Ainda estou lendo os preços e as taxas da loja. Espere um pouco e toque de novo.', { type: 'error' });
  if (V.forma === 'carne') {
    if (!V.cliente) { toast('No carnê, escolha o cliente.', { type: 'error' }); return document.getElementById('vdCliBtn').click(); }
    if (!temCpf(V.cliente)) return pedeCpf(V.cliente, c => { V.cliente = c; pintaVender(); document.getElementById('vdFim')?.focus(); });
    if (!(total() > 0)) return toast('Carnê só para venda com valor a pagar.', { type: 'error' });
    { const ent = +(document.getElementById('vdEnt') || {}).value || 0, msg = carneBloqueio(V.cliente, Math.max(0, total() - ent)); if (msg) return toast(msg, { type: 'error', duration: 8000 }); }
  }
  if (V.div) { const d = divisao(); if (!d.ok) { document.getElementById('vdDivV')?.focus(); return toast(`Coloque quanto vai no ${FORMAS[V.forma]} (menos que ${brl(d.t)}). O resto vai no ${FORMAS[V.forma2]}.`, { type: 'error', duration: 7000 }); } }
  { const rec = +document.getElementById('vdRec').value || 0, dv = dinheiroDevido(); if ((V.div ? dv > 0 : V.forma === 'dinheiro') && rec > 0 && rec < dv) return toast(`O valor recebido (${brl(rec)}) é menor que o valor em dinheiro (${brl(dv)}).`, { type: 'error' }); }
  const btn = document.getElementById('vdFim'); V.salvando = true; btn.disabled = true; btn.textContent = 'Finalizando…';
  const { doc, collection } = D.fs, ref = doc(collection(D.db, 'vendas'));
  let venda = { itens: V.cart.map(x => ({ pid: x.pid, key: x.key, nome: x.nome, label: x.label, code: x.code, preco: precoForma(x), qtd: x.qtd, ...(x.custo ? { custo: x.custo } : {}), ...(x.dev ? { dev: true } : {}) })), ...(V.vendedor ? { vendedor: V.vendedor } : {}), subtotal: subtotal(), desconto: +V.desconto || 0, total: total(), descontoVista: descontoAVista(),
    forma: V.forma, cliente: V.cliente ? V.cliente.nome : '', clienteId: V.cliente ? V.cliente.id : '', em: new Date().toISOString(), data: hojeStr(), por: D.email(), status: 'ok' };
  if (V.div) {
    const d = divisao(); venda.pagamentos = [{ forma: V.forma, valor: d.v1 }, { forma: V.forma2, valor: d.v2 }];
    const liq = venda.pagamentos.reduce((a, p) => a + (ehCartao(p.forma) ? p.valor * (1 - taxaMaq(p.forma, 1) / 100) : p.valor), 0), tx1 = venda.pagamentos.map(p => ehCartao(p.forma) ? taxaMaq(p.forma, 1) : 0).find(Boolean);
    if (tx1) Object.assign(venda, { taxaMaquina: tx1, liquidoMaquina: Math.round(liq * 100) / 100 });
  } else if (V.forma === 'credito' && venda.total > 0) { const c = condCartao(venda.total, V.parc); Object.assign(venda, { parcelasCartao: c.n, valorParcela: c.parcela, jurosCartao: c.juros, total: c.cobrado }); }
  if (!V.div && ehCartao(V.forma) && venda.total > 0) { const t = taxaMaq(V.forma, venda.parcelasCartao || 1); if (t) Object.assign(venda, { taxaMaquina: t, liquidoMaquina: Math.round(venda.total * (1 - t / 100) * 100) / 100 }); }
  let carne = null;
  if (V.forma === 'carne') {
    const ent = Math.min(total(), Math.max(0, +document.getElementById('vdEnt').value || 0)), n = +document.getElementById('vdParc').value || 1;
    const cref = doc(collection(D.db, 'carnes')); venda.carneId = cref.id; venda.entrada = ent;
    carne = { ref: cref, data: { clienteId: V.cliente.id, clienteNome: V.cliente.nome, telefone: V.cliente.telefone || '', vendaId: ref.id, total: venda.total, entrada: ent, parcelas: montaParcelas(Math.round((venda.total - ent) * 100) / 100, n, document.getElementById('vdVenc').value || venc30()), status: 'aberto', data: hojeStr(), em: venda.em, por: D.email() } };
  }
  try {
    const item = { id: ref.id, em: venda.em, dados: venda, orc: V.orcId || '', carne: carne ? { id: carne.ref.id, data: carne.data } : null, boleto: !!(carne && window.bcAsaas && window.bcAsaas.querVenda()) };
    /* sem internet (ou travada): a venda fica guardada aqui e sobe sozinha depois */
    let guardar = !navigator.onLine;
    if (!guardar) try { venda = await comPrazo(gravaVenda(item), 9000); } catch (e) { if (!semRede(e)) throw e; guardar = item.tentou = true; }
    if (guardar) {
      if (!FILA.poe(item)) throw Object.assign(new Error('sem espaço'), { code: 'sem-espaco' });
      venda = { ...venda, prov: provisorio(ref.id), espera: true }; baixaAqui(venda.itens, 1);
    }
    const rec = +document.getElementById('vdRec').value || 0; venda.recebido = (V.div ? dinheiroDevido() > 0 : venda.forma === 'dinheiro') ? rec : 0; if (V.div) venda.dinheiroParte = dinheiroDevido();
    /* carnê no navegador: uma janela só com todos os papéis (o cupom vira um dos botões); no programa o cupom sai direto na térmica */
    const cupomJa = document.getElementById('vdCupomOn')?.checked && (!carne || noPrograma());
    if (cupomJa) { imprimeCupom({ ...venda, id: ref.id, parcelas: carne?.data.parcelas }); }
    if (carne) { const asa = !venda.espera && window.bcAsaas && window.bcAsaas.querVenda(), cid = carne.ref.id, cdata = carne.data;
      (asa ? window.bcAsaas.gerarNaVenda(cid).then(() => D.fs.getDoc(D.fs.doc(D.db, 'carnes', cid))).then(s => s.exists() ? s.data() : cdata).catch(() => cdata) : Promise.resolve(cdata))
        .then(dados => setTimeout(() => imprimirCarneOpcoes({ id: cid, ...dados }, { ...venda, id: ref.id }), cupomJa ? 1500 : 300)); }
    if (V.orcId && !venda.espera) orcamentoVendido(V.orcId, ref.id);
    V.cart = []; V.desconto = 0; V.cliente = null; V.devolver = false; V.parc = 1; V.div = false; V.val1 = ''; if (V.forma === 'carne') V.forma = 'pix';
    ['vdDesc', 'vdRec', 'vdEnt', 'vdVenc', 'vdDivV'].forEach(i => { const el = document.getElementById(i); if (el) el.value = ''; });
    toast(venda.espera ? `Sem internet: ${venda.total < 0 ? 'a devolução' : 'a venda'} de ${brl(Math.abs(venda.total))} ficou guardada neste aparelho e sobe sozinha quando a conexão voltar.` : venda.total < 0 ? `Devolução registrada: devolver ${brl(-venda.total)} ao cliente. Estoque atualizado.` : carne ? `Venda no carnê de ${venda.cliente} registrada (${carne.data.parcelas.length}x). Estoque atualizado.` : `Venda de ${brl(venda.total)}${venda.parcelasCartao > 1 ? ` em ${venda.parcelasCartao}x de ${brl(venda.valorParcela)}` : ''} finalizada. Estoque atualizado.`, { type: 'success', duration: 6000 });
  } catch (e) {
    console.error(e);
    toast(e.code === 'sem-espaco' ? 'Este aparelho está sem espaço para guardar a venda. Ela continua na tela: finalize quando a internet voltar.' : /permission/i.test(e.code || e.message) ? 'O banco ainda não liberou as vendas. Avise o suporte (regras do Firestore).' : 'Não consegui finalizar: confira a internet e tente de novo. Nada foi baixado do estoque.', { type: 'error', duration: 9000 });
  } finally { V.salvando = false; pintaVender(); document.getElementById('vdScan')?.focus(); }
}
/* Cupom (não fiscal) e fechamento do caixa na impressora térmica do balcão */
/* programa do Windows: escolher a térmica e a A4 uma vez, com teste */
async function montaImpressoras(box) {
  const area = box.querySelector('#vdImp'), sT = box.querySelector('#vdImpT'), sA = box.querySelector('#vdImpA');
  box.querySelector('#vdKiosk').hidden = true; area.hidden = false;
  const r = await window.hrDesktop.impressoras().catch(() => null);
  if (!r || !r.ok) { area.querySelector('small').textContent = 'Não consegui ler as impressoras do Windows.'; return; }
  const acha = re => (r.lista.find(p => re.test(p.nome)) || {}).nome || '';
  const esc0 = { termica: r.escolha.termica || acha(/hprt|mpt|pos|58|80|t[eé]rmic|thermal/i), a4: r.escolha.a4 || acha(/epson|l3250|hp |canon|brother/i) };
  const op = v => '<option value="">— escolher —</option>' + r.lista.map(p => `<option value="${esc(p.nome)}"${p.nome === v ? ' selected' : ''}>${esc(p.nome)}${p.padrao ? ' (padrão)' : ''}</option>`).join('');
  sT.innerHTML = op(esc0.termica); sA.innerHTML = op(esc0.a4);
  const salva = async () => { const s = await window.hrDesktop.salvaImpressoras({ termica: sT.value, a4: sA.value }); if (s && s.ok) toast('Impressoras salvas neste computador.', { type: 'success' }); };
  if (!r.escolha.termica || !r.escolha.a4) await window.hrDesktop.salvaImpressoras(esc0);
  sT.onchange = sA.onchange = salva;
  const sV = box.querySelector('#vdImpV'); sV.value = String(vias()); sV.onchange = () => { try { localStorage.setItem('bc-vias', sV.value); } catch (e) { /* */ } toast('Vias do cupom: ' + sV.value + '.', { type: 'success', duration: 1600 }); };
  box.querySelector('#vdImpTT').onclick = () => janelaImpressao('Teste', '<p class="c gg">ARMAZÉM DA GRIFE</p><hr><p class="c b">Teste de impressão</p><p class="c">Se saiu inteiro, está certo.</p><hr><div class="l"><span>Largura</span><span>' + papel() + ' mm</span></div><p class="c p">' + new Date().toLocaleString('pt-BR') + '</p>');
  box.querySelector('#vdImpTA').onclick = () => imprimeHtml('<!doctype html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:15mm}body{font:16px Arial}h1{font-size:28px}</style></head><body><h1>Armazém da Grife</h1><p>Teste de impressão A4. Se esta folha saiu na Epson, está certo.</p><p>' + new Date().toLocaleString('pt-BR') + '</p></body></html>');
}

function janelaImpressao(titulo, corpo) { imprimeHtml(cupomHtml(esc(titulo), corpo)); }
const cabecalho = () => { const a = document.getElementById('address')?.value || D.C.defaults?.address || '', w = document.getElementById('whatsapp')?.value || D.C.defaults?.whatsapp || '', ig = (document.getElementById('instagram')?.value || D.C.defaults?.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '@').replace(/\/$/, '');
  return `<div class="c gg">${esc(String(D.C.name || 'Armazém da Grife').toUpperCase())}</div><div class="c p">${esc(a)}</div>${w ? `<div class="c p">WhatsApp ${esc(String(w).replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3'))}</div>` : ''}${ig ? `<div class="c p">${esc(ig)}</div>` : ''}<hr>`; };
/* Cupom no estilo do sistema antigo do dono (SMB): título grande, itens em tabela, totais alinhados, cliente e vendedor, prazo de troca */
export function imprimeCupom(v) {
  const dt = new Date(v.em), n2 = x => (+x || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const itens = (v.itens || []).map(x => `<div class="sm-it">${x.code ? `<div>${esc(x.code)}</div>` : ''}<div>${x.dev ? 'DEVOLVIDA: ' : ''}${esc(x.nome)}${x.label ? ' ' + esc(x.label) : ''}</div><div class="l"><span>${x.qtd} UN x ${n2(x.preco)}</span><span>${x.dev ? '-' : ''}${n2(x.preco * x.qtd)}</span></div></div>`).join('');
  const linha = (a, b, cl = '') => `<div class="l ${cl}"><span>${a}</span><span>${b}</span></div>`;
  const pag = v.forma === 'carne'
    ? linha('Carnê', '') + (v.entrada ? linha('Entrada', brl(v.entrada)) : '') + (v.parcelas || []).map(p => linha(`${p.n}/${v.parcelas.length} · ${p.venc.split('-').reverse().join('/')}`, brl(p.valor))).join('')
    : Array.isArray(v.pagamentos) && v.pagamentos.length > 1 ? v.pagamentos.map(p => linha((FORMAS[p.forma] || p.forma).toUpperCase(), brl(p.valor))).join('')
    : linha((FORMAS[v.forma] || '').toUpperCase(), '') + (v.parcelasCartao > 1 ? linha(`${v.parcelasCartao}x de ${brl(v.valorParcela)}`, v.jurosCartao > 0 ? 'com juros' : 'sem juros') + (v.jurosCartao > 0 ? linha('Juros do parcelamento', brl(v.jurosCartao)) : '') : '');
  const pago = v.recebido || (v.forma !== 'carne' ? Math.abs(v.total) : 0), troco = v.recebido > (v.dinheiroParte ?? v.total) ? v.recebido - (v.dinheiroParte ?? v.total) : 0;
  const hora = dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  /* Cupom no estilo do sistema antigo (SMB): letra serifada, sem caixas, totais alinhados à direita */
  janelaImpressao('Cupom', `<div class="sm"><div class="sm-cab"><img class="sm-logo" alt="" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACAAQAAAADrRVxmAAADNUlEQVR4XtVVO24UQRB93bvybmBpJySy9wgbEiA8AQfhGGQ7EhfxMZzRAQGhD0DQIsERGiNLtFHvFHr1esYLN6Ale2dq6veqXlUHw98n/vO+CB7X8xfzU4GNnprJZ+B5kI6LJz7tzjR+UvDkCjK557+TbFxP1tf+2GLweBw3oXUP1MUk0TLL3DUSdsAV4F7l82hmyb1SULGiePTUaFJxSd1LlJZYwQEoWCmM0b+ZfaeTZpIDgK/AgWHoI10AmIAtkgTD1nOBisZizPH5EKm8b/UcRjepBGZ02Bf5CIP7BPbVBcxPXrvJBaPSB+O6ICtcBtYmH/xQMFI6UJA6QK/8yj+lUYCARIEXLruwgesZtPM4GVE5yrN/skl1fh1Yqp1FTCyP4V0DuFAqssFdAaywBxUTezNuZgbVQENsK01muiX3EoW+RAVfaDmuBXeiiaekpFzDceatA45xziN1wvyGApajJRXIpexturHRSWLRK2HoZ99n4+GtASzdEIpZJf55GqpKcJbpS87yUfzH0TSna/agmRC1uub4pUEorTfNhOkLrgQq1tJfYNgDz/1jCKFvJv1CJBd4jj6IzcfEnOQHca6lnVed2Bp4+SAUzfXLulASs4BtunWaOAuzQxkCI/dLTU+4AO6chXtnasVWkVWqPR5wwFQBYlFz0WsAqME2pWVoLO8qubny7uAY1euJ065S2LgpwUYO5IQjxEKy5j0b8YkaZTWubBC/38IoyBvTBhmugkUyb3sSWfsf8pxR8aqhp8BS9yDK7Z/4OgE3vkq4hVaN/H1rPdaIpMFNS9JbzrKVtksrOGI+so28gt+HeybOl76TcWrDEnxMLUclLoaT/HGeMrIgApdniXMbearzutf6VDHMrDQBRHuzMTj5j+yiH66nCPyeZ8fXU4Tdcb/6SUTHIFzRfmVcM0pFeJ6j+rasiL9k8eSFtIJdVmK+m7kduiwW33ohbcQxOVpngIGKyr34fRKRV214vrQip41lKjfQEYklPvX41obMPvq1x+OgYbt2zc13lB20tuf9qAFSWxx08Hk7kS/BZ0hUZCqtbm1MSe8PLVQLiY1uAPk4O2dLSef/EfwBuqMD3YqPmEwAAAAASUVORK5CYII="><div class="sm-txt">${cabecalho().replace('<hr>', '')}</div></div><hr>
    <div class="c sm-tt">CUPOM DE VENDA</div>
    <div class="l"><span>${dt.toLocaleDateString('pt-BR')}</span><span>HORA ${hora}</span></div>
    <div class="l"><span>${numVenda(v) ? 'Número ' + numVenda(v) : v.prov ? 'Número provisório ' + esc(v.prov) : 'Número —'}</span><span></span></div><hr>
    ${itens}<hr>
    ${v.desconto || v.descontoVista ? linha('Total Venda', brl((+v.subtotal || 0) + (+v.descontoVista || 0))) : ''}${v.descontoVista ? linha('Desconto à vista', '- ' + brl(v.descontoVista), 'g') : ''}${v.desconto ? linha('Total Desc.', '- ' + brl(v.desconto)) : ''}
    ${linha(v.total < 0 ? 'DEVOLVIDO' : 'Total Líquido', brl(Math.abs(v.total)), 'g')}
    ${pag}${troco ? linha('Valor Pago', brl(pago)) + linha('Troco', brl(troco)) : ''}<hr>
    ${linha('Cliente', esc(v.cliente || 'CLIENTE PADRÃO'))}${v.vendedor ? linha('Vendedor', esc(v.vendedor)) : ''}<hr>
    <div class="c">${esc(D.C.thanks || 'Obrigado, volte sempre!')}</div><div class="c p">Para trocar, traga este cupom e a peça com a etiqueta</div></div>`);
}
function fechamento() {
  const todas = comFila(V.vendas, hojeStr()), ok = todas.filter(v => v.status !== 'cancelada'), canc = todas.filter(v => v.status === 'cancelada');
  const tot = ok.reduce((a, b) => a + (+b.total || 0), 0), pecas = ok.reduce((a, v) => a + (v.itens || []).reduce((s, x) => s + (+x.qtd || 0), 0), 0);
  const porForma = Object.keys(FORMAS).map(f => [FORMAS[f], ok.filter(v => partesPag(v).some(p => p.forma === f)).map(v => ({ total: partesPag(v).filter(p => p.forma === f).reduce((s, p) => s + (+p.valor || 0), 0) }))]).filter(x => x[1].length);
  const agora = new Date();
  janelaImpressao('Fechamento do caixa', `${cabecalho()}<div class="c b">FECHAMENTO DO CAIXA</div><div class="c">${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><hr>
    ${porForma.map(([n, vs]) => `<div class="l"><span>${n} (${vs.length})</span><span>${brl(vs.reduce((a, b) => a + (+b.total || 0), 0))}</span></div>`).join('') || '<div class="c">Nenhuma venda hoje</div>'}
    <hr><div class="l g"><span>TOTAL</span><span>${brl(tot)}</span></div><div class="l"><span>Vendas</span><span>${ok.length}</span></div><div class="l"><span>Peças</span><span>${pecas}</span></div>${canc.length ? `<div class="l"><span>Canceladas</span><span>${canc.length}</span></div>` : ''}
    <hr><div class="c">Conferido por: ____________________</div>`);
}
async function cancelar(id) { const v = comFila(V.vendas, hojeStr()).find(x => x.id === id); if (v) return cancelarVenda(v); }
// cancela uma venda de qualquer dia (usado também na lista de vendas do Caixa)
export async function cancelarVenda(v, semPerguntar = false) {
  if (!v || v.status === 'cancelada') return;
  if (!semPerguntar && !(await confirmDialog({ title: 'Cancelar esta venda?', message: `${brl(v.total)} · as peças voltam pro estoque.`, confirmText: 'Cancelar venda', cancelText: 'Voltar', danger: true }))) return;
  { const f = FILA.tem(v.id);   // ainda não subiu: é só tirar da fila (se já começou a subir, o cancelamento vai atrás dela)
    if (f && (!f.tentou || /permission/.test(f.erro)) && !FILA.rodando() && !FILA.lista().some(x => x.tipo === 'parcela' && x.carneId === v.carneId)) { baixaAqui(v.itens, -1); FILA.tira(v.id); return toast('Venda cancelada. As peças voltaram pro estoque.', { type: 'success' }); } }
  try {
    const { espera } = await fazOuGuarda({ id: 'x_' + v.id, tipo: 'cancela', em: new Date().toISOString(), vendaId: v.id, carneId: v.carneId || '', itens: v.itens || [] });
    if (espera) baixaAqui(v.itens, -1);
    toast('Venda cancelada. As peças voltaram pro estoque.' + (espera ? ' Vai para a nuvem quando a internet voltar.' : ''), { type: 'success' });
  } catch (e) { console.error(e); toast(e.code === 'sem-espaco' ? 'Este aparelho está sem espaço para guardar. Cancele quando a internet voltar.' : 'Não consegui cancelar. Confira a internet.', { type: 'error' }); }
}
ENVIA.cancela = async item => {
  const { runTransaction, doc } = D.fs, vref = doc(D.db, 'vendas', item.vendaId);
  await runTransaction(D.db, async tx => {
    const at = await tx.get(vref); if (!at.exists()) throw new Error('a venda ainda não subiu'); if (at.data().status === 'cancelada') return; // já cancelada: não devolve o estoque duas vezes
    const ids = [...new Set(item.itens.map(x => x.pid))], snaps = {};
    for (const pid of ids) snaps[pid] = await tx.get(doc(D.db, 'products', pid));
    for (const pid of ids) if (snaps[pid].exists()) tx.update(doc(D.db, 'products', pid), { ...estoqueCom(snaps[pid].data(), item.itens.filter(x => x.pid === pid), -1), updatedAt: new Date().toISOString() });
    tx.update(vref, { status: 'cancelada', canceladaEm: item.em });
    if (item.carneId) tx.update(doc(D.db, 'carnes', item.carneId), { status: 'cancelado', canceladoEm: item.em });
  });
  if (item.carneId && window.bcAsaas && window.bcAsaas.conectado()) window.bcAsaas.cancelarCarne(item.carneId);
};
function escutaVendas() {
  if (V.unsub) V.unsub();
  const { onSnapshot, query, collection, where } = D.fs;
  V.unsub = onSnapshot(query(collection(D.db, 'vendas'), where('data', '==', hojeStr())), s => { V.vendas = s.docs.map(d => ({ id: d.id, ...d.data() })); pintaVender(); }, e => console.warn('vendas', e.code));
}

/* ---------------------------------------------------------------- */
export function initCodigos(deps) {
  D = deps; montaVender(); escutaLeitor();
  document.querySelector('[data-tab="vender"]')?.addEventListener('click', () => setTimeout(() => document.getElementById('vdScan')?.focus(), 60));
}
// vendedores (comissão): settings/vendas.vendedores = [{ nome, pct }]
export let VENDEDORES = [];
export function setVendedores(l) { VENDEDORES = Array.isArray(l) ? l.filter(v => v && v.nome) : []; pintaVend(); }
function pintaVend() {
  const box = document.getElementById('vdVendBox'), ch = document.getElementById('vdVend'); if (!box || !ch) return;
  box.hidden = !VENDEDORES.length;
  if (V.vendedor === undefined) { try { V.vendedor = localStorage.getItem('bc-vendedor') || ''; } catch (_) { V.vendedor = ''; } }
  if (V.vendedor && !VENDEDORES.some(v => v.nome === V.vendedor)) V.vendedor = '';
  ch.innerHTML = VENDEDORES.map(v => `<button type="button" class="chip${V.vendedor === v.nome ? ' on' : ''}" data-vend="${esc(v.nome)}">${esc(v.nome)}</button>`).join('');
}
export async function onLogin() {
  escutaVendas(); setTimeout(FILA.roda, 2500);
  try { const s = await D.fs.getDoc(D.fs.doc(D.db, 'settings', 'vendas')); ACRESC = s.exists() ? (+s.data().acrescimoCartao || 0) : 0; if (s.exists() && s.data().cartao) CRED = normCred(s.data().cartao); setVendedores(s.exists() ? s.data().vendedores : []); } catch (e) { /* segue */ }
  const i = document.getElementById('vdAcr'); if (i) i.value = ACRESC; pintaVender(); pintaCardsLoja(); if (window.renderTodo) window.renderTodo();
}
export function onLogout() { if (V.unsub) V.unsub(); V.unsub = null; V.vendas = []; V.cart = []; V.cliente = null; pintaVender(); }

/* Pedido do site → venda: baixa o estoque (tamanho e cor certos) e entra no caixa, uma vez só */
const formaDoPedido = t => { const s = String(t || '').toLowerCase(); return /pix/.test(s) ? 'pix' : /d[eé]bito/.test(s) ? 'debito' : /cart|cr[eé]d/.test(s) ? 'credito' : /dinh/.test(s) ? 'dinheiro' : 'pix'; };
export async function vendaDoPedido(o) {
  if (!o || o.vendaId) return null;
  const { runTransaction, doc, collection } = D.fs, ref = doc(collection(D.db, 'vendas')), oref = doc(D.db, 'orders', o.id);
  const itens0 = (o.items || []).map(i => ({ pid: i.productId, size: i.size || '', color: i.color || '', nome: i.name || 'Peça', preco: +i.price || 0, qtd: +i.qty || 1 }));
  let venda = null;
  await runTransaction(D.db, async tx => {
    const os = await tx.get(oref); if (os.exists() && os.data().vendaId) throw new Error('ja');
    const ids = [...new Set(itens0.map(x => x.pid).filter(Boolean))], snaps = {};
    for (const id of ids) snaps[id] = await tx.get(doc(D.db, 'products', id));
    const numero = await lerContador(tx) + 1, itens = [];
    for (const id of ids) {
      const s = snaps[id]; if (!s.exists()) continue;
      const p = comPriv(s.data(), id), variants = { ...(p.variants || {}) }; let stock = +p.stock || 0; const temVar = Object.keys(variants).length;
      itens0.filter(x => x.pid === id).forEach(x => {
        let key = KEY_UNICO;
        if (temVar) { key = Object.keys(variants).find(k => { const [ks, kc] = k.split('|'); return (!x.size || ks === x.size) && (!x.color || kc === x.color) && (+variants[k] || 0) > 0; }) || Object.keys(variants).find(k => { const [ks, kc] = k.split('|'); return (!x.size || ks === x.size) && (!x.color || kc === x.color); }) || KEY_UNICO; }
        if (key === KEY_UNICO || !temVar) stock = Math.max(0, stock - x.qtd); else variants[key] = Math.max(0, (+variants[key] || 0) - x.qtd);
        itens.push({ pid: id, key, nome: x.nome, label: rotulo(key), code: (p.barcodes || {})[key] || '', preco: x.preco, qtd: x.qtd, ...(+p.custo > 0 ? { custo: +p.custo } : {}) });
      });
      if (temVar) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
      tx.update(doc(D.db, 'products', id), { variants, stock, updatedAt: new Date().toISOString() });
    }
    itens0.filter(x => !x.pid || !snaps[x.pid]?.exists()).forEach(x => itens.push({ pid: x.pid || '', key: KEY_UNICO, nome: x.nome, label: [x.size, x.color].filter(Boolean).join(' · '), code: '', preco: x.preco, qtd: x.qtd }));
    const total = Math.round(itens.reduce((a, x) => a + x.preco * x.qtd, 0) * 100) / 100;
    venda = { itens, subtotal: total, desconto: 0, total: +o.total || total, forma: formaDoPedido(o.payment), cliente: o.customer?.name || '', clienteId: '', telefone: o.customer?.phone || '', em: new Date().toISOString(), data: hojeStr(), por: D.email(), status: 'ok', origem: 'site', pedidoId: o.id, pedidoCode: o.code || '' };
    venda.numero = numero; tx.set(ref, venda); tx.set(refContador(), { venda: numero }, { merge: true });
    tx.update(oref, { vendaId: ref.id, status: ['Recebido', 'Aguardando confirmação'].includes(o.status) ? 'Confirmado' : o.status, updatedAt: new Date().toISOString() });
  });
  return { id: ref.id, ...venda };
}
export async function cancelaVendaDoPedido(o) {
  if (!o?.vendaId) return;
  const s = await D.fs.getDoc(D.fs.doc(D.db, 'vendas', o.vendaId)); if (!s.exists()) return;
  const v = { id: s.id, ...s.data() }; if (v.status === 'cancelada') return;
  await cancelarVenda(v, true);
}
