/* menus.js — animações de menu do Padrão HR (Biblioteca 113):
   • Ir para… (paleta de comandos): Ctrl+K ou "/" no notebook, botão 🔎 no topo; procura telas e ações.
   • Marcador que desliza na lateral do notebook (Side Rail Marker).
   • Chips que rolam sozinhos até o escolhido (Chip Scroller). */
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sem = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function vaiAba(k) { const b = document.querySelector(`.admin-tabs .tab[data-tab="${k}"]`); if (b) b.click(); }
function clica(aba, sel) {
  vaiAba(aba); let n = 0;
  const t = () => { const el = document.querySelector(sel); if (el && el.offsetParent) { el.click(); return; } if (++n < 8) setTimeout(t, 70); else el?.click(); };
  setTimeout(t, 60);
}
/* Teclas rápidas F1–F15 (como no SMB). F5 (atualizar) e F11 (tela cheia) ficam com o navegador. */
const vendaVisivel = () => { const b = document.getElementById('tab-vender'); return !!(b && !b.hidden && b.offsetParent); };
const naVenda = (sel, foco) => { if (vendaVisivel()) { const el = document.querySelector(sel); foco ? (el?.focus(), el?.select?.()) : el?.click(); return; } vaiAba('vender'); let n = 0; const t = () => { const el = document.querySelector(sel); if (el && el.offsetParent) { foco ? (el.focus(), el.select?.()) : el.click(); return; } if (++n < 20) setTimeout(t, 80); }; setTimeout(t, 80); };
export const TECLAS = [
  { k: 'F1', i: '⌨️', t: 'Todas as teclas rápidas', f: () => listaTeclas() },
  { k: 'F2', i: '🛒', t: 'Vender · bipar código', f: () => naVenda('#vdScan', true), venda: true },
  { k: 'F3', i: '🔎', t: 'Procurar peça', f: () => naVenda('#vdProc'), venda: true },
  { k: 'F4', i: '✅', t: 'Finalizar a venda', f: () => naVenda('#vdFim'), venda: true },
  { k: 'F5', i: '🔄', t: 'Atualizar a página', nativo: true },
  { k: 'F6', i: '🧾', t: 'Localizar venda', f: () => clica('vender', '#vdLoc') },
  { k: 'F7', i: '📷', t: 'Nota do fornecedor', f: () => clica('produtos', '#plNota') },
  { k: 'F8', i: '🧹', t: 'Limpar a venda', f: () => naVenda('#vdLimpa'), venda: true },
  { k: 'F9', i: '➕', t: 'Nova peça', f: () => clica('produtos', '#plNova') },
  { k: 'F10', i: '👤', t: 'Novo cliente', f: () => clica('clientes', '#clNovo') },
  { k: 'F11', i: '⛶', t: 'Tela cheia', nativo: true },
  { k: 'F12', i: '💵', t: 'Caixa do dia', f: () => vaiAba('caixa') },
  { k: 'F13', i: '🏷️', t: 'Etiquetas em folha', f: () => clica('produtos', '#etLoteBtn') },
  { k: 'F14', i: '📊', t: 'Resultados', f: () => vaiAba('resultados') },
  { k: 'F15', i: '🧭', t: 'Ir para… (procurar tela)', f: () => abrePaleta() },
];
function listaTeclas() {
  if (document.querySelector('.mn-teclas')) return;
  const fundo = document.createElement('div'); fundo.className = 'mn-fundo mn-teclas';
  fundo.innerHTML = `<div class="mn-caixa" role="dialog" aria-label="Teclas rápidas"><div class="mn-tt"><b>⌨️ Teclas rápidas</b><span>No teclado do notebook, aperte a tecla. Toque numa linha para usar agora.</span></div>
    <div class="mn-tk">${TECLAS.map(x => `<button type="button" data-k="${x.k}"${x.nativo ? ' disabled' : ''}><kbd>${x.k}</kbd><span>${x.i} ${x.t}</span>${x.nativo ? '<small>do navegador</small>' : ''}</button>`).join('')}</div>
    <p class="mn-dica">Algumas teclas pedem Fn junto (Fn + F2) em notebooks · F13 a F15 só em teclados que têm · Ctrl+K também abre o "Ir para"</p></div>`;
  document.body.appendChild(fundo); requestAnimationFrame(() => fundo.classList.add('on'));
  const fecha = () => { fundo.classList.add('sai'); setTimeout(() => fundo.remove(), reduz() ? 0 : 160); removeEventListener('keydown', esc, true); };
  const esc = e => { if (e.key === 'Escape' || e.key === 'F1') { e.preventDefault(); e.stopPropagation(); fecha(); } };
  addEventListener('keydown', esc, true);
  fundo.addEventListener('click', e => { if (e.target === fundo) return fecha(); const b = e.target.closest('[data-k]'); if (b && !b.disabled) { fecha(); TECLAS.find(x => x.k === b.dataset.k).f(); } });
}
const ACOES = [
  { i: '➕', t: 'Nova peça', p: 'cadastrar produto roupa', f: () => clica('produtos', '#plNova') },
  { i: '📷', t: 'Nota do fornecedor', p: 'foto nota entrada mercadoria', f: () => clica('produtos', '#plNota') },
  { i: '📄', t: 'Orçamentos', p: 'fazer orçamento preço cliente whatsapp enviar', f: () => clica('vender', '#vdOrcs') },
  { i: '🧾', t: 'Localizar venda', p: 'procurar venda cancelar reimprimir', f: () => clica('vender', '#vdLoc') },
  { i: '👤', t: 'Novo cliente', p: 'cadastrar cliente carne', f: () => clica('clientes', '#clNovo') },
];

function itens() {
  const abas = [...document.querySelectorAll('.admin-tabs .tab[data-tab]')]
    .filter(b => getComputedStyle(b).display !== 'none' && !b.hidden)
    .map(b => ({ i: '›', t: (b.querySelector('span')?.textContent || b.textContent).trim().replace(/\s+/g, ' '), p: 'tela aba ' + b.dataset.tab, f: () => vaiAba(b.dataset.tab), g: 'Telas' }));
  const tecla = t => (TECLAS.find(x => x.t === t || (t === 'Nova peça' && x.k === 'F9') || (t === 'Novo cliente' && x.k === 'F10')) || {}).k;
  const extra = TECLAS.filter(x => !x.nativo && ['F1', 'F2', 'F3', 'F4', 'F12', 'F13', 'F14'].includes(x.k)).map(x => ({ i: x.i, t: x.t, p: 'tecla atalho ' + x.k, f: x.f, tk: x.k, g: 'Teclas rápidas' }));
  return [...ACOES.map(a => ({ ...a, tk: tecla(a.t) || ({ 'Localizar venda': 'F6', 'Nota do fornecedor': 'F7' })[a.t], g: 'Ações' })), ...extra, ...abas.map(a => ({ ...a, tk: ({ caixa: 'F12', resultados: 'F14', vender: 'F2' })[a.p.split(' ').pop()] }))];
}

let aberto = null;
function abrePaleta() {
  if (aberto && aberto.isConnected) return;
  const fundo = document.createElement('div'); fundo.className = 'mn-fundo';
  fundo.innerHTML = `<div class="mn-caixa" role="dialog" aria-label="Ir para"><div class="mn-busca"><span aria-hidden="true">🔎</span><input type="text" enterkeyhint="go" placeholder="Ir para… (tela ou ação)" autocomplete="off" aria-label="Ir para"><kbd>Esc</kbd></div><div class="mn-lista" role="listbox"></div><p class="mn-dica">↑ ↓ para escolher · Enter para abrir</p></div>`;
  document.body.appendChild(fundo); aberto = fundo;
  const inp = fundo.querySelector('input'), lista = fundo.querySelector('.mn-lista');
  let vis = [], sel = 0;
  const desenha = () => {
    const q = sem(inp.value).trim();
    vis = itens().filter(x => !q || sem(x.t + ' ' + x.p).includes(q));
    sel = Math.min(sel, Math.max(0, vis.length - 1));
    let g0 = '';
    lista.innerHTML = vis.length ? vis.map((x, n) => { const g = x.g !== g0 ? `<p class="mn-g">${x.g}</p>` : ''; g0 = x.g;
      const tk = x.tk ? `<kbd class="mn-f">${x.tk}</kbd>` : '';
      return `${g}<button type="button" class="mn-it${n === sel ? ' on' : ''}" data-n="${n}" role="option"><span class="mn-ic">${x.i}</span><span class="mn-tx">${x.t}</span>${tk}</button>`; }).join('')
      : '<p class="mn-nada">Nada com esse nome. Tente “venda”, “cliente” ou “caixa”.</p>';
    lista.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
  };
  const fecha = () => { if (!aberto) return; fundo.classList.add('sai'); aberto = null; setTimeout(() => fundo.remove(), reduz() ? 0 : 160); };
  const vai = n => { const x = vis[n]; if (!x) return; fecha(); x.f(); };
  inp.addEventListener('input', () => { sel = 0; desenha(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, vis.length - 1); desenha(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); desenha(); e.preventDefault(); }
    else if (e.key === 'Enter') { vai(sel); e.preventDefault(); }
    else if (e.key === 'Escape') fecha();
  });
  lista.addEventListener('click', e => { const b = e.target.closest('.mn-it'); if (b) vai(+b.dataset.n); });
  fundo.addEventListener('click', e => { if (e.target === fundo) fecha(); });
  desenha(); requestAnimationFrame(() => { fundo.classList.add('on'); inp.focus(); });
}

function atalhos() {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase(), digitando = /input|textarea|select/i.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); abrePaleta(); return; }
    const tf = /^F\d{1,2}$/.test(e.key) && !e.ctrlKey && !e.altKey && !e.metaKey && TECLAS.find(x => x.k === e.key);
    if (tf && !tf.nativo && !document.querySelector('.sheet-layer, .mn-fundo:not(.mn-teclas)')) {
      if (tf.venda && vendaVisivel()) return; // a tela de venda já trata F2, F3, F4 e F8
      e.preventDefault(); tf.f(); return;
    }
    else if (k === '/' && !digitando && !document.querySelector('.sheet-layer')) { e.preventDefault(); abrePaleta(); }
  });
  const nav = document.querySelector('.admin-tabs'); if (!nav || nav.querySelector('.mn-abre')) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'mn-abre'; b.title = 'Ir para… (Ctrl+K)';
  b.innerHTML = '<span aria-hidden="true">🔎</span><span>Ir para</span><kbd>Ctrl K</kbd>';
  b.addEventListener('click', abrePaleta); nav.prepend(b);
}

/* marcador que desliza pela lateral do notebook */
function trilho() {
  const nav = document.querySelector('.admin-tabs'); if (!nav || nav.dataset.mnTrilho) return; nav.dataset.mnTrilho = 1;
  const pc = matchMedia('(min-width: 900px) and (orientation: landscape)');
  const m = document.createElement('i'); m.className = 'mn-trilho'; nav.appendChild(m);
  const poe = () => {
    const a = nav.querySelector('.tab.active');
    if (!pc.matches || !a || !a.offsetHeight || getComputedStyle(a).display === 'none') { m.hidden = true; return; }
    m.hidden = false; m.style.top = (a.offsetTop + 10) + 'px'; m.style.height = (a.offsetHeight - 20) + 'px';
  };
  new MutationObserver(() => requestAnimationFrame(poe)).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', poe); pc.addEventListener?.('change', poe); setTimeout(poe, 300);
}

/* chip escolhido rola até o meio da fileira */
function chips() {
  document.addEventListener('click', e => {
    const c = e.target.closest('button, a'); if (!c) return;
    const fila = c.parentElement; if (!fila || fila.scrollWidth <= fila.clientWidth + 4) return;
    if (getComputedStyle(fila).overflowX === 'visible') return;
    const alvo = c.offsetLeft - (fila.clientWidth - c.offsetWidth) / 2;
    fila.scrollTo({ left: alvo, behavior: reduz() ? 'auto' : 'smooth' });
  });
}

function marcaLateral() {
  Object.entries({ vender: 'F2', caixa: 'F12', resultados: 'F14' }).forEach(([t, k]) => { const b = document.querySelector(`.admin-tabs .tab[data-tab="${t}"]`); if (b) b.dataset.f = k; });
  const ir = document.querySelector('.mn-abre kbd'); if (ir) ir.textContent = 'Ctrl K';
  const at = document.querySelector('.vd-atalhos'); if (at && !at.dataset.f1) { at.dataset.f1 = 1; at.textContent = 'F2 código · F3 procurar · F4 finalizar · F8 limpar · F1 todas as teclas'; }
}
export function initMenus() { window.bcIrPara = abrePaleta; window.bcTeclas = listaTeclas; marcaLateral(); setTimeout(marcaLateral, 1500); atalhos(); trilho(); chips(); }
