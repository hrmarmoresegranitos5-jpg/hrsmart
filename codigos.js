/* ============================================================
   codigos.js — códigos de barra da Belo Cavalheiro
   • cada peça (tamanho/cor) tem o seu código: gera um novo ou usa o da etiqueta que já existe
   • imprime etiquetas (impressora térmica de etiqueta ou folha A4)
   • aba Vender: bipa a peça, monta a venda e baixa o estoque sozinho
   • bipou em qualquer tela: abre a peça (preço, estoque, foto)
   O leitor de código do notebook funciona como um teclado: digita o número e aperta Enter.
   ============================================================ */
import { toast, confirmDialog, openSheet, icon } from './ui.js';
import { imprimeHtml, cupomHtml } from './imprimir.js?v=2';
import { escolherCliente, montaParcelas, venc30, imprimeCarne, entradaMercadoria, pecaNova } from './gestao.js?v=1';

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
const precoForma = it => ehCartao(V.forma) && !it.dev ? precoCartao(it.preco) : it.preco;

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
async function codigoNovo(usados = new Set()) {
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
async function codigoCurto(usados = new Set()) {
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
export async function achaPorCodigo(code, soServidor = false) {
  code = limpa(code); if (!code) return null;
  // a etiqueta do SMB sai com zero na frente (07250189) e o cadastro guarda sem (7250189): vale dos dois jeitos
  const sem0 = c => String(c).replace(/^0+(?=\d)/, ''), alvo = sem0(code);
  const casa = p => { const b = p.barcodes || {}; const ks = Object.keys(b).filter(k => sem0(limpa(b[k])) === alvo); return ks.length ? { p, key: ks[0], keys: ks } : null; };
  if (!soServidor) for (const p of D.products()) { const r = casa(p); if (r) return r; }
  const { getDocs, query, collection, where, limit } = D.fs;
  const tenta = [...new Set([code, alvo, '0' + alvo, '00' + alvo])].slice(0, 10);
  const snap = await getDocs(query(collection(D.db, 'products'), where('codes', 'array-contains-any', tenta), limit(1)));
  if (snap.empty) return null;
  return casa({ id: snap.docs[0].id, ...snap.docs[0].data() });
}
/* Peça com o mesmo código em várias cores/tamanhos: pergunta qual foi (mostra o estoque de cada) */
function escolheVariacao(r) {
  if (!r || !(r.keys?.length > 1)) return Promise.resolve(r);
  return new Promise(ok => openSheet({ title: r.p.name || 'Qual foi?', onClose: () => ok(null), build(body, { close }) {
    body.innerHTML = `<p class="hint">Este código é o mesmo para várias cores/tamanhos. Toque no que está na mão:</p><div class="chips" style="flex-wrap:wrap">${r.keys.map(k => `<button type="button" class="chip" data-k="${esc(k)}">${esc(rotulo(k) || 'Esta peça')} <small style="opacity:.7">(${qtdDe(r.p, k)})</small></button>`).join('')}</div>`;
    body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; ok({ ...r, key: k, keys: [k] }); close(); });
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
let formCodes = {};
export function setFormCodes(obj) { formCodes = { ...(obj || {}) }; const r = document.getElementById('codeRows'); if (r) r.innerHTML = ''; }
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
  box.innerHTML = `<div class="cb-h"><div><b>${icon('tag', 18)}Códigos de barra</b><small>Bipe a etiqueta que já está na peça ou toque em Gerar. Cada tamanho/cor tem o seu, todos com o mesmo começo e só 8 números.</small></div></div>
    <div id="codeRows" class="cb-rows">${lista.map(c => `<div class="cb-row"><span>${esc(c.label || 'Esta peça')}</span><input data-k="${esc(c.key)}" value="${esc(formCodes[c.key] || '')}" placeholder="Bipe ou toque em Gerar" inputmode="numeric" autocomplete="off" spellcheck="false" maxlength="40"><button type="button" class="ibtn" data-gerar="${esc(c.key)}" title="Gerar código">${icon('plus', 18)}</button></div>`).join('')}</div>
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
const V = { cart: [], forma: 'pix', desconto: 0, cliente: null, devolver: false, vendas: [], unsub: null };
const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Cartão de débito', credito: 'Cartão de crédito', carne: 'Carnê' };
export function addCarrinho(p, key) {
  const dev = V.devolver; V.devolver = false;
  const it = V.cart.find(x => x.pid === p.id && x.key === key && !!x.dev === dev);
  if (it) it.qtd++;
  else V.cart.push({ pid: p.id, key, nome: p.name, label: rotulo(key), code: (p.barcodes || {})[key] || '', preco: precoDe(p), foto: p.image || '', qtd: 1, ...(dev ? { dev: true } : {}) });
  const tem = qtdDe(p, key), noCarrinho = V.cart.filter(x => x.pid === p.id && x.key === key && !x.dev).reduce((a, b) => a + b.qtd, 0);
  if (dev) toast(`Devolução: ${p.name} volta pro estoque ao finalizar.`, { type: 'info' });
  else if (noCarrinho > tem) toast(`Atenção: o estoque diz ${tem} de ${p.name}${rotulo(key) ? ' ' + rotulo(key) : ''}.`, { type: 'info' });
  else { try { navigator.vibrate && navigator.vibrate(30); } catch (e) { /* */ } }
  V.novo = V.cart.find(x => x.pid === p.id && x.key === key && !!x.dev === dev); beep(); pintaVender(); V.novo = null;
}
export function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 1400; g.gain.value = .08; o.start(); o.stop(a.currentTime + .09); } catch (e) { /* */ } }
async function adicionaPorCodigo(code) {
  code = limpa(code); if (!code) return;
  const r = await achaPorCodigo(code).catch(() => null);
  if (!r) return codigoDesconhecido(code);
  const e = await escolheVariacao(r); if (e) addCarrinho(e.p, e.key);
}
const sinal = it => it.dev ? -1 : 1;
const subtotal = () => V.cart.reduce((a, b) => a + precoForma(b) * b.qtd * sinal(b), 0);
const total = () => { const t = Math.round((subtotal() - (+V.desconto || 0)) * 100) / 100; return subtotal() >= 0 ? Math.max(0, t) : t; };
function pintaVender() {
  const box = document.getElementById('tab-vender'); if (!box) return;
  const itens = V.cart.map((it, i) => `<div class="vd-it${it === V.novo ? ' novo' : ''}${it.dev ? ' dev' : ''}">${it.foto ? `<img src="${esc(it.foto)}" alt="">` : '<i></i>'}<div class="vd-n"><b>${esc(it.nome)}</b><small>${esc(it.label || '')}${it.label && it.code ? ' · ' : ''}${esc(it.code)}</small></div>
    <div class="vstep"><button type="button" class="ibtn" data-q="${i}" data-d="-1">${icon('minus', 16)}</button><input type="number" min="1" value="${it.qtd}" data-qi="${i}"><button type="button" class="ibtn" data-q="${i}" data-d="1">${icon('plus', 16)}</button></div>
    <b class="vd-v">${it.dev ? '<small>↩ devolvida</small>- ' : ''}${brl(precoForma(it) * it.qtd)}${ehCartao(V.forma) && ACRESC && !it.dev ? '<small class="cart">preço cartão</small>' : ''}</b><button type="button" class="ibtn" data-rm="${i}" title="Tirar">${icon('x', 16)}</button></div>`).join('');
  box.querySelector('#vdItens').innerHTML = itens || `<div class="empty-state">${icon('tag', 30)}<b>Bipe a etiqueta da peça</b><span>Ou digite o código / o nome da peça no campo acima.</span></div>`;
  box.querySelector('#vdSub').textContent = brl(subtotal());
  box.querySelector('#vdTot').textContent = brl(total());
  box.querySelector('#vdQtd').textContent = V.cart.reduce((a, b) => a + b.qtd, 0);
  box.querySelectorAll('#vdFormas .chip').forEach(b => b.classList.toggle('on', b.dataset.f === V.forma));
  box.querySelector('#vdTrocoBox').hidden = V.forma !== 'dinheiro' || total() < 0;
  box.querySelector('#vdCarneBox').hidden = V.forma !== 'carne';
  if (V.forma === 'carne') { const ent = +box.querySelector('#vdEnt').value || 0, n = +box.querySelector('#vdParc').value || 1, resto = Math.max(0, total() - ent); if (!box.querySelector('#vdVenc').value) box.querySelector('#vdVenc').value = venc30(); box.querySelector('#vdCarneRes').innerHTML = `${n}x de <b>${brl(resto / n)}</b>${ent ? ` + entrada de ${brl(ent)}` : ''}${V.cliente ? '' : ' · <b style="color:var(--bad)">escolha o cliente</b>'}`; }
  box.querySelector('#vdCliBtn span').textContent = V.cliente ? V.cliente.nome : (V.forma === 'carne' ? 'Escolher o cliente' : 'Cliente (opcional)');
  box.querySelector('#vdCliBtn').classList.toggle('on', !!V.cliente); box.querySelector('#vdCliX').hidden = !V.cliente;
  box.querySelector('#vdDev').classList.toggle('on', V.devolver);
  box.querySelector('.vd-t span').textContent = total() < 0 ? 'Devolver ao cliente' : 'Total';
  box.querySelector('#vdTot').textContent = brl(Math.abs(total()));
  { const rec = +box.querySelector('#vdRec').value || 0, tr = rec - total(); box.querySelector('#vdTroco').textContent = rec ? (tr >= 0 ? brl(tr) : 'falta ' + brl(-tr)) : 'R$ 0,00'; box.querySelector('#vdTroco').classList.toggle('falta', rec > 0 && tr < 0); }
  box.querySelector('#vdFim').disabled = !V.cart.length;
  // vendas do dia
  const ok = V.vendas.filter(v => v.status !== 'cancelada'), tot = ok.reduce((a, b) => a + (+b.total || 0), 0);
  const porForma = Object.keys(FORMAS).map(f => [f, ok.filter(v => v.forma === f).reduce((a, b) => a + (+b.total || 0), 0)]).filter(x => x[1] > 0);
  box.querySelector('#vdHoje').innerHTML = `<div class="vd-resumo"><div><small>Vendido hoje</small><b>${brl(tot)}</b></div><div><small>Vendas</small><b>${ok.length}</b></div><div><small>Peças</small><b>${ok.reduce((a, v) => a + (v.itens || []).reduce((s, x) => s + (+x.qtd || 0), 0), 0)}</b></div></div>
    ${porForma.length ? `<p class="hint">${porForma.map(([f, v]) => `${FORMAS[f]}: <b>${brl(v)}</b>`).join(' · ')}</p>` : ''}
    ${V.vendas.slice().sort((a, b) => String(b.em).localeCompare(String(a.em))).map(v => `<div class="vd-venda${v.status === 'cancelada' ? ' canc' : ''}"><span>${new Date(v.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><div><b>${(v.itens || []).map(x => esc(x.nome) + (x.label ? ' ' + esc(x.label) : '') + (x.qtd > 1 ? ' ×' + x.qtd : '')).join(', ')}</b><small>${FORMAS[v.forma] || ''}${v.cliente ? ' · ' + esc(v.cliente) : ''}${v.status === 'cancelada' ? ' · cancelada' : ''}</small></div><b>${brl(v.total)}</b>${v.status === 'cancelada' ? '' : `<span class="vd-va"><button type="button" class="linkbtn" data-cupom="${esc(v.id)}">Cupom</button><button type="button" class="linkbtn" data-cancela="${esc(v.id)}">Cancelar</button></span>`}</div>`).join('')}`;
}
function montaVender() {
  const box = document.getElementById('tab-vender'); if (!box || box.dataset.ok) return; box.dataset.ok = 1;
  box.innerHTML = `<div class="vd-top"><b>${esc(D.C.name || '')}</b><span id="vdRelogio"></span><button type="button" id="vdSaiBalcao">Sair do modo balcão</button></div>
    <div class="vd-bar"><button type="button" class="btn btn-soft" id="vdBalcao">${icon('tag', 18)}<span>Modo balcão</span></button><label class="checkline vd-cupom"><input type="checkbox" id="vdCupomOn"> Imprimir cupom ao finalizar</label><select id="vdPapel" title="Largura do papel do cupom"><option value="58">Papel 58 mm</option><option value="80">Papel 80 mm</option></select><label class="vd-acr" title="Quanto a mais no cartão (débito e crédito). 0 = mesmo preço">Cartão +<input id="vdAcr" type="number" min="0" max="50" step="0.5" inputmode="decimal">%</label><button type="button" class="btn btn-soft" id="vdEntrada">Entrada de mercadoria</button><button type="button" class="btn btn-soft" id="vdFecha">Resumo do dia</button><small class="vd-atalhos">F2 código · F4 finalizar · F8 limpar</small></div>
    <div class="vd-scan">${icon('tag', 22)}<input id="vdScan" placeholder="Bipe a etiqueta ou digite o código / nome" autocomplete="off" spellcheck="false"><button type="button" class="btn btn-soft" id="vdAdd">Adicionar</button><button type="button" class="btn btn-soft vd-devbtn" id="vdDev" title="A próxima peça bipada entra como devolução/troca">↩ Devolução</button></div>
    <div id="vdSug" class="cd-lista" hidden></div>
    <div class="vd-grid"><div class="vd-cart"><div id="vdItens"></div></div>
    <aside class="vd-pag"><div class="vd-l"><span>Peças</span><b id="vdQtd">0</b></div><div class="vd-l"><span>Subtotal</span><b id="vdSub">R$ 0,00</b></div>
      <label class="vd-l"><span>Desconto (R$)</span><input id="vdDesc" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label>
      <div class="vd-l vd-t"><span>Total</span><b id="vdTot">R$ 0,00</b></div>
      <div class="chips" id="vdFormas">${Object.entries(FORMAS).map(([k, v]) => `<button type="button" class="chip" data-f="${k}">${v}</button>`).join('')}</div>
      <div class="vd-troco" id="vdTrocoBox" hidden><label class="vd-l"><span>Recebido (R$)</span><input id="vdRec" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></label><div class="vd-l"><span>Troco</span><b id="vdTroco">R$ 0,00</b></div></div>
      <div class="vd-carne" id="vdCarneBox" hidden><div class="vd-l"><span>Entrada (R$)</span><input id="vdEnt" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0,00"></div><div class="vd-l"><span>Parcelas</span><select id="vdParc">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}"${i === 2 ? ' selected' : ''}>${i + 1}x</option>`).join('')}</select></div><div class="vd-l"><span>1º vencimento</span><input id="vdVenc" type="date"></div><p class="hint" id="vdCarneRes"></p></div>
      <div class="vd-cli"><button type="button" class="btn btn-soft" id="vdCliBtn">${icon('plus', 16)}<span>Cliente (opcional)</span></button><button type="button" class="ibtn" id="vdCliX" hidden title="Tirar cliente">${icon('x', 16)}</button></div>
      <button type="button" class="primary" id="vdFim">Finalizar venda</button><button type="button" class="linkbtn" id="vdLimpa">Limpar</button></aside></div>
    <p class="sec">Vendas de hoje</p><div id="vdHoje"></div>`;
  const scan = box.querySelector('#vdScan'), sug = box.querySelector('#vdSug');
  const envia = async () => {
    const t = scan.value.trim(); if (!t) return; scan.value = ''; sug.hidden = true;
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
  function procuraNome(t, soLista) {
    const ps = D.products().filter(p => String(p.name + ' ' + (p.model || '')).toLowerCase().includes(t.toLowerCase())).slice(0, 8);
    if (!ps.length) { sug.hidden = soLista ? true : false; if (!soLista) sug.innerHTML = '<p class="hint">Nenhuma peça encontrada.</p>'; return; }
    sug.hidden = false;
    sug.innerHTML = ps.map(p => `<div class="cd-p">${p.image ? `<img src="${esc(p.image)}" alt="">` : '<i></i>'}<span><b>${esc(p.name)}</b><small>${brl(precoDe(p))}</small></span><div class="chips">${combosDe(p).map(c => `<button type="button" class="chip${qtdDe(p, c.key) ? '' : ' zero'}" data-pid="${esc(p.id)}" data-k="${esc(c.key)}">${esc(c.label || 'Adicionar')} (${qtdDe(p, c.key)})</button>`).join('')}</div></div>`).join('');
  }
  sug.onclick = e => { const b = e.target.closest('[data-pid]'); if (!b) return; addCarrinho(D.products().find(p => p.id === b.dataset.pid), b.dataset.k); scan.value = ''; sug.hidden = true; scan.focus(); };
  box.querySelector('#vdItens').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const it = V.cart[+q.dataset.q]; it.qtd = Math.max(1, it.qtd + (+q.dataset.d)); pintaVender(); }
    if (rm) { V.cart.splice(+rm.dataset.rm, 1); pintaVender(); }
  });
  box.querySelector('#vdItens').addEventListener('change', e => { const i = e.target.closest('[data-qi]'); if (i) { V.cart[+i.dataset.qi].qtd = Math.max(1, Math.floor(+i.value || 1)); pintaVender(); } });
  box.querySelector('#vdDesc').oninput = e => { V.desconto = Math.max(0, +e.target.value || 0); pintaVender(); };
  box.querySelector('#vdFormas').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { V.forma = b.dataset.f; pintaVender(); } };
  box.querySelector('#vdLimpa').onclick = async () => { if (V.cart.length && !(await confirmDialog({ title: 'Limpar a venda?', confirmText: 'Limpar' }))) return; V.cart = []; V.desconto = 0; box.querySelector('#vdDesc').value = ''; box.querySelector('#vdCli').value = ''; pintaVender(); scan.focus(); };
  box.querySelector('#vdFim').onclick = finalizar;
  box.querySelector('#vdRec').oninput = pintaVender;
  ['#vdEnt', '#vdParc', '#vdVenc'].forEach(q => box.querySelector(q).addEventListener('input', pintaVender));
  box.querySelector('#vdCliBtn').onclick = () => escolherCliente(c => { V.cliente = c; pintaVender(); scan.focus(); }, { obrigaTel: V.forma === 'carne' });
  box.querySelector('#vdCliX').onclick = () => { V.cliente = null; pintaVender(); };
  box.querySelector('#vdDev').onclick = () => { V.devolver = !V.devolver; pintaVender(); scan.focus(); if (V.devolver) toast('Bipe a peça que o cliente está devolvendo.', { type: 'info' }); };
  box.querySelector('#vdEntrada').onclick = () => entradaMercadoria();
  box.querySelector('#vdAcr').onchange = async e => {
    const v = Math.max(0, Math.min(50, +e.target.value || 0)); ACRESC = v; pintaVender();
    try { await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'vendas'), { acrescimoCartao: v }, { merge: true }); toast(v ? `Cartão com ${v}% a mais (arredonda pra cima no real).` : 'Cartão com o mesmo preço.', { type: 'success' }); } catch (err) { toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
  };
  // cupom e papel lembrados neste computador
  const cup = box.querySelector('#vdCupomOn'), pap = box.querySelector('#vdPapel');
  try { cup.checked = localStorage.getItem('bc-cupom') === '1'; pap.value = localStorage.getItem('bc-papel') || '58'; } catch (e) { /* */ }
  cup.onchange = () => { try { localStorage.setItem('bc-cupom', cup.checked ? '1' : '0'); } catch (e) { /* */ } };
  pap.onchange = () => { try { localStorage.setItem('bc-papel', pap.value); } catch (e) { /* */ } };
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
    if (e.key === 'F8') { e.preventDefault(); box.querySelector('#vdLimpa').click(); }
  });
  box.querySelector('#vdHoje').addEventListener('click', e => { const b = e.target.closest('[data-cancela]'); if (b) cancelar(b.dataset.cancela); const c = e.target.closest('[data-cupom]'); if (c) { const v = V.vendas.find(x => x.id === c.dataset.cupom); if (v) imprimeCupom(v); } });
  pintaVender();
}
async function finalizar() {
  if (!V.cart.length) return;
  if (V.forma === 'carne') {
    if (!V.cliente) { toast('No carnê, escolha o cliente.', { type: 'error' }); return document.getElementById('vdCliBtn').click(); }
    if (!(total() > 0)) return toast('Carnê só para venda com valor a pagar.', { type: 'error' });
  }
  { const rec = +document.getElementById('vdRec').value || 0; if (V.forma === 'dinheiro' && rec > 0 && rec < total()) return toast(`O valor recebido (${brl(rec)}) é menor que o total (${brl(total())}).`, { type: 'error' }); }
  const btn = document.getElementById('vdFim'); btn.disabled = true; btn.textContent = 'Finalizando…';
  const { runTransaction, doc, collection } = D.fs, ref = doc(collection(D.db, 'vendas'));
  const venda = { itens: V.cart.map(x => ({ pid: x.pid, key: x.key, nome: x.nome, label: x.label, code: x.code, preco: precoForma(x), qtd: x.qtd, ...(x.dev ? { dev: true } : {}) })), subtotal: subtotal(), desconto: +V.desconto || 0, total: total(),
    forma: V.forma, cliente: V.cliente ? V.cliente.nome : '', clienteId: V.cliente ? V.cliente.id : '', em: new Date().toISOString(), data: hojeStr(), por: D.email(), status: 'ok' };
  let carne = null;
  if (V.forma === 'carne') {
    const ent = Math.min(total(), Math.max(0, +document.getElementById('vdEnt').value || 0)), n = +document.getElementById('vdParc').value || 1;
    const cref = doc(collection(D.db, 'carnes')); venda.carneId = cref.id; venda.entrada = ent;
    carne = { ref: cref, data: { clienteId: V.cliente.id, clienteNome: V.cliente.nome, telefone: V.cliente.telefone || '', vendaId: ref.id, total: venda.total, entrada: ent, parcelas: montaParcelas(Math.round((venda.total - ent) * 100) / 100, n, document.getElementById('vdVenc').value || venc30()), status: 'aberto', data: hojeStr(), em: venda.em, por: D.email() } };
  }
  try {
    await runTransaction(D.db, async tx => {
      const ids = [...new Set(venda.itens.map(x => x.pid))], snaps = {};
      for (const id of ids) snaps[id] = await tx.get(doc(D.db, 'products', id));
      for (const id of ids) {
        const s = snaps[id]; if (!s.exists()) continue;
        const p = s.data(), variants = { ...(p.variants || {}) }; let stock = +p.stock || 0;
        venda.itens.filter(x => x.pid === id).forEach(x => {
          const q = x.qtd * (x.dev ? -1 : 1);
          if (x.key === KEY_UNICO || !Object.keys(variants).length) stock = Math.max(0, stock - q);
          else { variants[x.key] = Math.max(0, (+variants[x.key] || 0) - q); }
        });
        if (Object.keys(variants).length) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
        tx.update(doc(D.db, 'products', id), { variants, stock, updatedAt: new Date().toISOString() });
      }
      tx.set(ref, venda);
      if (carne) tx.set(carne.ref, carne.data);
    });
    const rec = +document.getElementById('vdRec').value || 0; venda.recebido = venda.forma === 'dinheiro' ? rec : 0;
    if (document.getElementById('vdCupomOn')?.checked) { imprimeCupom({ ...venda, id: ref.id, parcelas: carne?.data.parcelas }); }
    if (carne && document.getElementById('vdCupomOn')?.checked) setTimeout(() => imprimeCarne({ id: carne.ref.id, ...carne.data }), 1500);
    V.cart = []; V.desconto = 0; V.cliente = null; V.devolver = false; if (V.forma === 'carne') V.forma = 'pix';
    ['vdDesc', 'vdRec', 'vdEnt', 'vdVenc'].forEach(i => { const el = document.getElementById(i); if (el) el.value = ''; });
    toast(venda.total < 0 ? `Devolução registrada: devolver ${brl(-venda.total)} ao cliente. Estoque atualizado.` : carne ? `Venda no carnê de ${venda.cliente} registrada (${carne.data.parcelas.length}x). Estoque atualizado.` : `Venda de ${brl(venda.total)} finalizada. Estoque atualizado.`, { type: 'success', duration: 6000 });
  } catch (e) {
    console.error(e);
    toast(/permission/i.test(e.code || e.message) ? 'O banco ainda não liberou as vendas. Avise o suporte (regras do Firestore).' : 'Não consegui finalizar: confira a internet e tente de novo. Nada foi baixado do estoque.', { type: 'error', duration: 9000 });
  } finally { btn.textContent = 'Finalizar venda'; pintaVender(); document.getElementById('vdScan')?.focus(); }
}
/* Cupom (não fiscal) e fechamento do caixa na impressora térmica do balcão */
function janelaImpressao(titulo, corpo) { imprimeHtml(cupomHtml(esc(titulo), corpo)); }
const cabecalho = () => { const a = document.getElementById('address')?.value || D.C.defaults?.address || '', w = document.getElementById('whatsapp')?.value || D.C.defaults?.whatsapp || '', ig = (document.getElementById('instagram')?.value || D.C.defaults?.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '@').replace(/\/$/, ''), h = document.getElementById('hours')?.value || '';
  return `<div class="c gg">${esc(String(D.C.name || '').toUpperCase())}</div><div class="c p">${esc(a)}</div>${w ? `<div class="c">WhatsApp ${esc(String(w).replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3'))}</div>` : ''}${ig ? `<div class="c p">Instagram ${esc(ig)}</div>` : ''}${h ? `<div class="c p">${esc(h)}</div>` : ''}<hr>`; };
export function imprimeCupom(v) {
  const dt = new Date(v.em), pecas = (v.itens || []).reduce((a, x) => a + (x.dev ? 0 : +x.qtd || 0), 0);
  const itens = (v.itens || []).map(x => `<div class="it"><div class="n">${x.dev ? '↩ DEVOLVIDA: ' : ''}${esc(x.nome)}${x.label ? ' · ' + esc(x.label) : ''}</div>${x.code ? `<div class="p">Cód ${esc(x.code)}</div>` : ''}<div class="d"><span>${x.qtd} x ${brl(x.preco)}</span><span>${x.dev ? '-' : ''}${brl(x.preco * x.qtd)}</span></div></div>`).join('');
  const lojaUrl = (D.C.urls && D.C.urls.loja || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  janelaImpressao('Cupom', `${cabecalho()}<div class="c inv">CUPOM DE VENDA</div><div class="l"><span>Nº ${esc(String(v.id || '').slice(-6).toUpperCase())}</span><span>${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span></div>${v.cliente ? `<div>Cliente: ${esc(v.cliente)}</div>` : ''}<hr>
    ${itens}<hr><div class="l"><span>Peças</span><span>${pecas}</span></div><div class="l"><span>Subtotal</span><span>${brl(v.subtotal)}</span></div>${v.desconto ? `<div class="l"><span>Desconto</span><span>- ${brl(v.desconto)}</span></div>` : ''}
    <hr class="f"><div class="l g"><span>${v.total < 0 ? 'DEVOLVIDO' : 'TOTAL'}</span><span>${brl(Math.abs(v.total))}</span></div><hr class="f">
    ${v.forma === 'carne' ? `<div class="b">Pagamento: Carnê</div>${v.entrada ? `<div class="l"><span>Entrada</span><span>${brl(v.entrada)}</span></div>` : ''}${(v.parcelas || []).map(p => `<div class="l"><span>${p.n}/${v.parcelas.length} vence ${p.venc.split('-').reverse().join('/')}</span><span>${brl(p.valor)}</span></div>`).join('')}` : `<div class="l"><span>Pagamento</span><span>${FORMAS[v.forma] || ''}</span></div>`}
    ${v.recebido ? `<div class="l"><span>Recebido</span><span>${brl(v.recebido)}</span></div>` : ''}${v.recebido > v.total ? `<div class="l b"><span>Troco</span><span>${brl(v.recebido - v.total)}</span></div>` : ''}
    <hr><div class="c b">${esc(D.C.thanks || 'Obrigado pela preferência!')}</div><div class="c p">Troca em até 5 dias com este cupom e a etiqueta na peça.</div>${lojaUrl ? `<div class="c p">Veja a coleção: ${esc(lojaUrl)}</div>` : ''}<div class="c p" style="margin-top:4px">Não é documento fiscal</div>`);
}
function fechamento() {
  const ok = V.vendas.filter(v => v.status !== 'cancelada'), canc = V.vendas.filter(v => v.status === 'cancelada');
  const tot = ok.reduce((a, b) => a + (+b.total || 0), 0), pecas = ok.reduce((a, v) => a + (v.itens || []).reduce((s, x) => s + (+x.qtd || 0), 0), 0);
  const porForma = Object.keys(FORMAS).map(f => [FORMAS[f], ok.filter(v => v.forma === f)]).filter(x => x[1].length);
  const agora = new Date();
  janelaImpressao('Fechamento do caixa', `${cabecalho()}<div class="c b">FECHAMENTO DO CAIXA</div><div class="c">${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</div><hr>
    ${porForma.map(([n, vs]) => `<div class="l"><span>${n} (${vs.length})</span><span>${brl(vs.reduce((a, b) => a + (+b.total || 0), 0))}</span></div>`).join('') || '<div class="c">Nenhuma venda hoje</div>'}
    <hr><div class="l g"><span>TOTAL</span><span>${brl(tot)}</span></div><div class="l"><span>Vendas</span><span>${ok.length}</span></div><div class="l"><span>Peças</span><span>${pecas}</span></div>${canc.length ? `<div class="l"><span>Canceladas</span><span>${canc.length}</span></div>` : ''}
    <hr><div class="c">Conferido por: ____________________</div>`);
}
async function cancelar(id) {
  const v = V.vendas.find(x => x.id === id); if (!v) return;
  if (!(await confirmDialog({ title: 'Cancelar esta venda?', message: `${brl(v.total)} · as peças voltam pro estoque.`, confirmText: 'Cancelar venda', cancelText: 'Voltar', danger: true }))) return;
  const { runTransaction, doc } = D.fs;
  try {
    await runTransaction(D.db, async tx => {
      const ids = [...new Set((v.itens || []).map(x => x.pid))], snaps = {};
      for (const pid of ids) snaps[pid] = await tx.get(doc(D.db, 'products', pid));
      for (const pid of ids) {
        const s = snaps[pid]; if (!s.exists()) continue;
        const p = s.data(), variants = { ...(p.variants || {}) }; let stock = +p.stock || 0;
        v.itens.filter(x => x.pid === pid).forEach(x => { const q = x.qtd * (x.dev ? -1 : 1); if (x.key === KEY_UNICO || !Object.keys(variants).length) stock = Math.max(0, stock + q); else variants[x.key] = Math.max(0, (+variants[x.key] || 0) + q); });
        if (Object.keys(variants).length) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
        tx.update(doc(D.db, 'products', pid), { variants, stock, updatedAt: new Date().toISOString() });
      }
      tx.update(doc(D.db, 'vendas', id), { status: 'cancelada', canceladaEm: new Date().toISOString() });
      if (v.carneId) tx.update(doc(D.db, 'carnes', v.carneId), { status: 'cancelado', canceladoEm: new Date().toISOString() });
    });
    toast('Venda cancelada. As peças voltaram pro estoque.', { type: 'success' });
  } catch (e) { console.error(e); toast('Não consegui cancelar. Confira a internet.', { type: 'error' }); }
}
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
export async function onLogin() {
  escutaVendas();
  try { const s = await D.fs.getDoc(D.fs.doc(D.db, 'settings', 'vendas')); ACRESC = s.exists() ? (+s.data().acrescimoCartao || 0) : 0; } catch (e) { /* segue */ }
  const i = document.getElementById('vdAcr'); if (i) i.value = ACRESC; pintaVender();
}
export function onLogout() { if (V.unsub) V.unsub(); V.unsub = null; V.vendas = []; V.cart = []; pintaVender(); }
