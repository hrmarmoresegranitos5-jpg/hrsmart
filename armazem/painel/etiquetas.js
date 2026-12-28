/* ============================================================
   etiquetas.js — etiquetas de código de barras na folha PIMACO A4251 (A4, 65 por folha, 38,2 × 21,2 mm)
   Pra impressora comum (jato de tinta/laser, ex.: Epson L3250).
   • Escolhe as peças (ou vem pronto da entrada pela nota), quantas de cada tamanho/cor
   • Começa em qualquer etiqueta da folha (aproveita folha já usada)
   • Peça sem código ganha um na hora (e fica salvo na peça)
   • Ajuste fino em mm se a impressora puxar o papel um pouco torto
   Medidas oficiais A4251: margem de cima 10,7 mm, lateral 4,7 mm, passo 40,6 × 21,2 mm, 5 colunas × 13 linhas.
   ============================================================ */
import { toast, openSheet, icon } from './ui.js';
import { imprimeHtml } from './imprimir.js?v=17';
import { barSvg, codigoCurto } from './codigos.js?v=29';

const pl = (n, s, p) => (+n === 1 ? '1 ' + s : (+n || 0) + ' ' + (p || s + 's'));
let D = null;
const LS = 'bc-pimaco';
const F = { cols: 5, rows: 13, w: 38.2, h: 21.2, top: 10.7, left: 4.7, px: 40.6, py: 21.2 };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const rot = k => k === '_' ? '' : String(k || '').split('|').filter(Boolean).join(' ');
const combos = p => p.variants && Object.keys(p.variants).length ? Object.keys(p.variants) : ['_'];
const qtdDe = (p, k) => k === '_' ? (+p.stock || 0) : (+(p.variants || {})[k] || 0);
const preco = p => (p.onSale && p.salePrice > 0 ? +p.salePrice : +p.price) || 0;
const pref = () => { try { return { inicio: 1, dx: 0, dy: 0, preco: false, preta: true, ...(JSON.parse(localStorage.getItem(LS)) || {}) }; } catch (_) { return { inicio: 1, dx: 0, dy: 0, preco: false }; } };

export function initEtiquetas(deps) {
  D = deps;
  const f = document.getElementById('plFiltro');
  if (f && !document.getElementById('etLoteBtn')) {
    f.insertAdjacentHTML('beforebegin', `<button type="button" class="btn btn-soft et-lote-btn" id="etLoteBtn">${icon('tag', 16)}<span>Etiquetas em folha</span></button>`);
    document.getElementById('etLoteBtn').onclick = () => abrirLote();
  }
}

/* lista = [{ p, k, n }] já escolhida (ex.: vindo da nota). Sem lista: escolhe na tela. */
export async function abrirLote(lista = null) {
  let todos = [];
  try { todos = (await D.fs.getDocs(D.fs.collection(D.db, 'products'))).docs.map(d => ({ id: d.id, ...d.data() })); } catch (_) { todos = D.products(); }
  const sel = new Map(); // chave pid|k → { p, k, n }
  (lista || []).forEach(x => { const p = todos.find(t => t.id === x.p.id) || x.p; sel.set(p.id + '§' + x.k, { p, k: x.k, n: x.n }); });
  const P = pref();
  openSheet({ title: 'Etiquetas · folha Pimaco A4251', build(body, { close }) {
    let busca = '', rec = null, achadosAtuais = [];
    const addPeca = p => { const comEst = combos(p).filter(k => qtdDe(p, k) > 0); (comEst.length ? comEst : combos(p)).forEach(k => { const key = p.id + '§' + k; if (!sel.has(key)) sel.set(key, { p, k, n: comEst.length ? qtdDe(p, k) : 1 }); }); };
    const total = () => [...sel.values()].reduce((a, x) => a + (+x.n || 0), 0);
    const pinta = () => {
      const t = norm(busca), achadosBusca = t ? todos.filter(p => norm(p.name + ' ' + (p.model || '')).includes(t) || Object.values(p.barcodes || {}).some(c => String(c).includes(t))).slice(0, 12) : [];
      const hojeIni = new Date(); hojeIni.setHours(0, 0, 0, 0);
      const corte = rec === 0 ? hojeIni.getTime() : rec ? Date.now() - rec * 86400000 : 0;
      const achados = rec !== null ? todos.filter(p => p.createdAt && new Date(p.createdAt).getTime() >= corte).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))).slice(0, 60) : achadosBusca;
      achadosAtuais = achados;
      const chips = `<div class="et-rec" style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0">${[[0, 'Adicionadas hoje'], [7, 'Últimos 7 dias'], [null, 'Procurar peça']].map(([v, l]) => `<button type="button" class="btn ${rec === v ? '' : 'btn-soft'}" data-rec="${v === null ? '' : v}">${l}</button>`).join('')}</div>${rec !== null ? `<p class="hint">${achados.length ? pl(achados.length, 'peça') + ' cadastrada(s) nesse período.' : 'Nenhuma peça cadastrada nesse período.'}</p>${achados.length ? `<button type="button" class="btn btn-soft" data-addall>Colocar todas (${achados.length}) na folha</button>` : ''}` : ''}`;
      const n = total(), ini = +P.inicio || 1, folhas = Math.ceil((ini - 1 + n) / 65) || 1;
      body.innerHTML = `${chips}<p class="hint">Procure a peça: entram só os tamanhos e cores que têm estoque, já com a quantidade de cada um. Cada tamanho/cor tem o seu código.</p>
        <div class="et-busca"><input id="etB" placeholder="Procurar peça pelo nome ou código…" value="${esc(busca)}" autocomplete="off"></div>
        ${achados.length ? `<div class="et-ach">${achados.map(p => `<button type="button" data-add="${esc(p.id)}"><b>${esc(p.name)}</b><small>${combos(p).filter(k => qtdDe(p, k) > 0).length || 'nenhum'} tamanho/cor com estoque · ${combos(p).reduce((a, k) => a + qtdDe(p, k), 0)} peças</small><span>${icon('plus', 16)}</span></button>`).join('')}</div>` : ''}
        <div class="et-sel">${[...sel.entries()].map(([key, x]) => `<div><div><b>${esc(x.p.name)}</b><small>${esc(rot(x.k) || 'tamanho único')} · ${(x.p.barcodes || {})[x.k] ? esc(x.p.barcodes[x.k]) : '<i>sem código: gera na hora</i>'}</small></div><div class="vstep"><button type="button" class="ibtn" data-d="-1" data-key="${esc(key)}">${icon('minus', 16)}</button><input type="number" min="0" value="${x.n}" data-key="${esc(key)}"><button type="button" class="ibtn" data-d="1" data-key="${esc(key)}">${icon('plus', 16)}</button></div></div>`).join('') || '<p class="hint">Nenhuma peça escolhida. Procure acima.</p>'}</div>
        <p class="sec">Começar na etiqueta nº <b>${ini}</b> <small class="muted">(toque na folha: as cinzas já foram usadas)</small></p>
        <div class="et-folha">${Array.from({ length: 65 }, (_, i) => `<button type="button" data-ini="${i + 1}" class="${i + 1 < ini ? 'usada' : i + 1 < ini + n ? 'vai' : ''}"></button>`).join('')}</div>
        <label class="checkline"><input type="checkbox" id="etPreta" ${P.preta !== false ? 'checked' : ''}> Etiqueta preta (letra branca; o código fica num quadrinho branco pro leitor conseguir ler)</label>
        <label class="checkline"><input type="checkbox" id="etPr" ${P.preco ? 'checked' : ''}> Pôr o preço na etiqueta</label>
        <details class="et-aj"><summary>Ajuste fino (se sair torto)</summary><p class="hint">Imprima numa folha comum, ponha atrás da folha de etiquetas contra a luz e veja pra onde precisa mexer.</p>
          <div class="nf-pr"><label>Mover pra direita (mm)<input type="number" step="0.5" id="etDx" value="${P.dx}"></label><label>Mover pra baixo (mm)<input type="number" step="0.5" id="etDy" value="${P.dy}"></label></div></details>
        <div class="vd-l vd-t"><span>${pl(n, 'etiqueta')}</span><b>${pl(folhas, 'folha')}</b></div>
        <div class="form-actions"><button type="button" class="primary" id="etGo" ${n ? '' : 'disabled'}>${icon('tag', 18)}Imprimir</button></div>
        <p class="hint">Na janela de impressão: papel <b>A4</b>, escala <b>100% (tamanho real)</b>, margens <b>padrão</b>, sem "ajustar à página". Na Epson, ponha a folha com as etiquetas pra cima.</p>`;
      const b = body.querySelector('#etB'); b.oninput = () => { busca = b.value; const pos = b.selectionStart; pinta(); const nb = body.querySelector('#etB'); nb.focus(); nb.setSelectionRange(pos, pos); };
    };
    pinta();
    const salvaPref = () => { P.preco = body.querySelector('#etPr')?.checked || false; P.preta = !!body.querySelector('#etPreta')?.checked; P.dx = +body.querySelector('#etDx')?.value || 0; P.dy = +body.querySelector('#etDy')?.value || 0; try { localStorage.setItem(LS, JSON.stringify(P)); } catch (_) {} };
    body.addEventListener('click', async e => {
      const rb = e.target.closest('[data-rec]'); if (rb) { rec = rb.dataset.rec === '' ? null : +rb.dataset.rec; busca = ''; pinta(); return; }
      if (e.target.closest('[data-addall]')) { achadosAtuais.forEach(addPeca); salvaPref(); pinta(); return; }
      const add = e.target.closest('[data-add]');
      if (add) {
        /* só os tamanhos/cores que têm estoque, cada um com a quantidade que tem; peça zerada entra inteira com 1 */
        const p = todos.find(x => x.id === add.dataset.add), comEst = combos(p).filter(k => qtdDe(p, k) > 0);
        (comEst.length ? comEst : combos(p)).forEach(k => { const key = p.id + '§' + k; if (!sel.has(key)) sel.set(key, { p, k, n: comEst.length ? qtdDe(p, k) : 1 }); });
        if (!comEst.length) toast('Essa peça está sem estoque. Coloquei 1 etiqueta de cada tamanho/cor; tire as que não quiser.', { type: 'info' });
        busca = ''; salvaPref(); pinta(); return;
      }
      const d = e.target.closest('[data-d]'); if (d) { const x = sel.get(d.dataset.key); x.n = Math.max(0, (+x.n || 0) + +d.dataset.d); if (!x.n) sel.delete(d.dataset.key); salvaPref(); pinta(); return; }
      const ini = e.target.closest('[data-ini]'); if (ini) { P.inicio = +ini.dataset.ini; salvaPref(); pinta(); return; }
      if (e.target.closest('#etGo')) {
        salvaPref(); const bt = body.querySelector('#etGo'); bt.disabled = true; bt.textContent = 'Preparando…';
        try { await garanteCodigos([...sel.values()].filter(x => x.n > 0)); imprime([...sel.values()].filter(x => x.n > 0), P); close(); }
        catch (err) { console.error(err); bt.disabled = false; bt.textContent = 'Imprimir'; toast('Não consegui gerar os códigos. Confira a internet.', { type: 'error' }); }
      }
    });
    body.addEventListener('change', e => { const i = e.target.closest('input[data-key]'); if (i) { const x = sel.get(i.dataset.key); x.n = Math.max(0, Math.round(+i.value || 0)); if (!x.n) sel.delete(i.dataset.key); salvaPref(); pinta(); } else if (e.target.matches('#etPr,#etPreta,#etDx,#etDy')) salvaPref(); });
  } });
}

/* peça sem código naquele tamanho/cor: gera código curto (8 números, mesmo começo da peça) e salva na peça */
export async function garanteCodigos(itens) {
  const porP = new Map(); itens.forEach(x => { if (!(x.p.barcodes || {})[x.k]) { const l = porP.get(x.p.id) || { p: x.p, ks: [] }; l.ks.push(x.k); porP.set(x.p.id, l); } });
  const usados = new Set();
  for (const { p, ks } of porP.values()) {
    const bc = { ...(p.barcodes || {}) };
    const us = new Set([...usados, ...Object.values(bc).filter(Boolean)]); // mesmo começo dos códigos que a peça já tem
    for (const k of ks) { bc[k] = await codigoCurto(us); us.add(bc[k]); usados.add(bc[k]); }
    await D.fs.updateDoc(D.fs.doc(D.db, 'products', p.id), { barcodes: bc, codes: [...new Set(Object.values(bc))], updatedAt: new Date().toISOString() });
    p.barcodes = bc;
  }
}

function etq(p, k, comPreco) {
  const code = (p.barcodes || {})[k] || '', nome = (String(p.name || '') + (rot(k) ? ' ' + rot(k) : '')).toUpperCase();
  return `<div class="n">${esc(nome)}</div><div class="b">${barSvg(code, { texto: false })}</div><div class="c">${esc(code.split('').join(' '))}</div>${comPreco ? `<div class="v">${brl(preco(p))}</div>` : ''}`;
}
function imprime(itens, P) {
  const lista = []; itens.forEach(x => { for (let i = 0; i < x.n; i++) lista.push(x); });
  const ini = (+P.inicio || 1) - 1, dx = +P.dx || 0, dy = +P.dy || 0, folhas = [];
  lista.forEach((x, i) => { const pos = ini + i, f = Math.floor(pos / 65), j = pos % 65; (folhas[f] = folhas[f] || []).push({ x, col: j % F.cols, row: Math.floor(j / F.cols) }); });
  const css = `@page{size:210mm 297mm;margin:0}*{box-sizing:border-box;margin:0;padding:0}html,body{width:210mm}body{font-family:Arial,Helvetica,sans-serif;color:#000;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .folha{position:relative;width:210mm;height:297mm;overflow:hidden;page-break-after:always;break-after:page}.folha:last-child{page-break-after:auto;break-after:auto}
    .e{position:absolute;width:${F.w}mm;height:${F.h}mm;padding:1.3mm 1.6mm 1mm;display:flex;flex-direction:column;align-items:center;overflow:hidden}
    .n{font-size:6.3pt;font-weight:700;line-height:1.1;text-align:center;width:100%;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:4.6mm}
    .b{flex:1;min-height:0;width:66%;display:flex;margin:.6mm auto 0}.b svg{width:100%;height:100%}
    .c{font-size:6.3pt;letter-spacing:.04em;line-height:1;margin-top:.5mm}.v{font-size:7.5pt;font-weight:800;line-height:1;margin-top:.4mm}
    ${P.preta !== false ? `.e{background:#000;color:#fff;border-radius:1.8mm;padding:1.2mm 1.4mm 1mm;transform:scale(.975)}.n{color:#fff}.b{background:#fff;border-radius:1mm;padding:.7mm 2mm;width:72%}.c{color:#fff}.v{color:#fff}` : ''}
    @media screen{body{background:#888;padding:10px}.folha{background:#fff;margin:0 auto 10px}.e{outline:.2mm dashed #ccc}}`;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas Pimaco A4251</title><style>${css}</style></head><body>${folhas.map(f => `<div class="folha">${f.map(({ x, col, row }) => `<div class="e" style="left:${(F.left + col * F.px + dx).toFixed(2)}mm;top:${(F.top + row * F.py + dy).toFixed(2)}mm">${etq(x.p, x.k, P.preco)}</div>`).join('')}</div>`).join('')}<script>onload=()=>{setTimeout(()=>{print()},300)};onafterprint=()=>close()<\/script></body></html>`;
  imprimeHtml(html);
  // a próxima impressão começa logo depois (aproveita o resto da folha)
  const prox = (ini + lista.length) % 65 + 1; try { localStorage.setItem(LS, JSON.stringify({ ...P, inicio: prox })); } catch (_) {}
  toast(`Mandei ${pl(lista.length, 'etiqueta')} pra impressora. Na próxima, começa na nº ${prox}.`, { type: 'success', duration: 7000 });
}
