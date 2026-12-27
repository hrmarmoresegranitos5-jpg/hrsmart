/* vida.js — animações e "Funções do sistema" do painel no padrão HR (Biblioteca 111 e princípio "básico ligado, resto em liga/desliga").
   Animações: aviso que quica, ✓ que se desenha, total que conta, sino que balança com pedido novo, abas e listas que entram,
   botão que afunda ao tocar, campo com erro que treme. Tudo some com "reduzir movimento" ou com a chave Animações desligada.
   Funções: chaves bonitas que ligam/desligam partes do sistema NESTE aparelho (guardado no aparelho). */
import { ajudaTela } from './codigos.js?v=27';
const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
const FUNCOES = [
  { k: 'anim', t: 'Animações', d: 'Movimentos suaves nas telas, avisos e botões', ic: '✨', padrao: '1' },
  { k: 'som', t: 'Som do leitor', d: 'Bip ao ler a etiqueta no Vender', ic: '🔊', padrao: '1' },
  { k: 'balcao', t: 'Abrir no modo balcão', d: 'O Vender já abre em tela cheia para o caixa', ic: '🧾', padrao: '0', ls: 'bc-balcao' },
  { k: 'carne', t: 'Vender no carnê', d: 'Mostra a forma Carnê no Vender', ic: '📒', padrao: '1' },
  { k: 'orc', t: 'Orçamentos', d: 'Fazer orçamento no Vender e enviar no WhatsApp', ic: '📄', padrao: '1' },
  { k: 'pedidos', t: 'Pedidos do site', d: 'Aba Pedidos no menu', ic: '🛍️', padrao: '1', aba: 'pedidos' },
  { k: 'avaliacoes', t: 'Avaliações', d: 'Aprovar as avaliações do site e saber quando chega uma', ic: '⭐', padrao: '1', aba: 'avaliacoes' },
  { k: 'niver', t: 'Aniversários', d: 'Aba Aniversários no menu', ic: '🎂', padrao: '1', aba: 'niver' },
  { k: 'nfc', t: 'Plaquinha NFC', d: 'Aba Plaquinha no menu', ic: '📡', padrao: '1', aba: 'nfc' },
  { k: 'resultados', t: 'Resultados', d: 'Aba Resultados (gráficos e metas) no menu', ic: '📈', padrao: '1', aba: 'resultados' }
];
const chave = f => f.ls || 'bc-f-' + f.k;
const ligado = f => (LS(chave(f)) ?? f.padrao) === '1';
const reduz = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function aplica() {
  const on = k => ligado(FUNCOES.find(f => f.k === k));
  document.documentElement.classList.toggle('sem-anim', !on('anim'));
  FUNCOES.filter(f => f.aba).forEach(f => document.querySelectorAll(`[data-tab="${f.aba}"]`).forEach(b => { b.hidden = !on(f.k); }));
  const c = document.querySelector('#vdFormas [data-f="carne"]'); if (c) c.hidden = !on('carne');
  ['vdOrc', 'vdOrcs'].forEach(i => { const b = document.getElementById(i); if (b) b.hidden = !on('orc'); });
}

function cartaoFuncoes() {
  const tab = document.getElementById('tab-dados'), save = document.getElementById('save'); if (!tab || !save || document.getElementById('ljFuncoes')) return;
  const det = document.createElement('details'); det.className = 'lj-g'; det.id = 'ljFuncoes';
  det.innerHTML = `<summary><span class="lj-ic">⚙️</span><span class="lj-tx"><b>Funções do sistema</b><small>Ligue só o que a loja usa · vale neste aparelho</small></span><i class="lj-seta">›</i></summary>
    <div class="lj-c vf-lista">${FUNCOES.map(f => `<label class="vf"><span class="vf-ic">${f.ic}</span><span class="vf-tx"><b>${f.t}</b><small>${f.d}</small></span><input type="checkbox" data-vf="${f.k}"${ligado(f) ? ' checked' : ''}><i class="vf-sw" aria-hidden="true"></i></label>`).join('')}</div>`;
  const bar = save.closest('.lj-salvar') || save;
  bar.parentElement.insertBefore(det, bar);
  det.addEventListener('change', e => {
    const i = e.target.closest('[data-vf]'); if (!i) return; e.stopPropagation();
    const f = FUNCOES.find(x => x.k === i.dataset.vf); LS(chave(f), i.checked ? '1' : '0'); aplica();
    const lb = i.closest('.vf'); lb.classList.remove('vf-pop'); void lb.offsetWidth; lb.classList.add('vf-pop');
  });
  det.addEventListener('input', e => { if (e.target.closest('[data-vf]')) e.stopPropagation(); }, true);
}

/* teclado do celular aberto: o menu some e a barra de botões volta pro fim da página, pra não cobrir o campo que está sendo preenchido */
function teclado() {
  const vv = window.visualViewport; if (!vv) return; let cheia = innerHeight, larg = innerWidth;
  const campo = () => { const a = document.activeElement; return !!a && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,[contenteditable]'); };
  const ve = () => {
    if (innerWidth !== larg) { larg = innerWidth; cheia = innerHeight; } cheia = Math.max(cheia, innerHeight);
    document.documentElement.classList.toggle('teclado', innerWidth < 900 && campo() && cheia - vv.height * vv.scale > 150);
  };
  vv.addEventListener('resize', ve); addEventListener('focusin', () => setTimeout(ve, 60)); addEventListener('focusout', () => setTimeout(ve, 60));
}

/* total que conta até o valor (no Vender) */
function totalQueConta() {
  const t = document.getElementById('vdTot'); if (!t || t.dataset.vida) return; t.dataset.vida = 1;
  const num = s => +String(s).replace(/[^\d,-]/g, '').replace(',', '.') || 0, fmt = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  let ultimo = num(t.textContent), escrito = '', raf = 0;
  new MutationObserver(() => {
    if (t.textContent === escrito) return; const alvo = num(t.textContent); if (alvo === ultimo) return;
    const de = ultimo; ultimo = alvo;
    if (reduz() || document.documentElement.classList.contains('sem-anim')) return;
    cancelAnimationFrame(raf); const t0 = performance.now(), dur = 420;
    const passo = agora => { const k = Math.min(1, (agora - t0) / dur), e = 1 - Math.pow(1 - k, 3); escrito = fmt(k < 1 ? de + (alvo - de) * e : alvo); t.textContent = escrito; if (k < 1) raf = requestAnimationFrame(passo); };
    raf = requestAnimationFrame(passo);
    t.classList.remove('vd-pulo'); void t.offsetWidth; t.classList.add('vd-pulo');
  }).observe(t, { childList: true, characterData: true, subtree: true });
}

/* sino que balança quando chega pedido novo do site */
function sinoPedidos() {
  let antes = -1;
  window.bcPedidos = n => {
    document.querySelectorAll('[data-tab="pedidos"]').forEach(b => {
      let bd = b.querySelector('.vf-bd'); if (!bd) { bd = document.createElement('i'); bd.className = 'vf-bd'; b.appendChild(bd); }
      bd.textContent = n > 9 ? '9+' : n; bd.hidden = !n;
      if (antes >= 0 && n > antes) { b.classList.remove('vf-sino'); void b.offsetWidth; b.classList.add('vf-sino'); }
    });
    antes = n;
  };
}

/* campo com erro treme: quando aparece um aviso de erro, o campo que estava em uso treme e fica vermelho */
function erroTreme() {
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.addedNodes) {
      if (!(n instanceof HTMLElement) || !n.classList.contains('toast-error')) continue;
      const a = document.activeElement; if (!a || !a.matches('input,select,textarea')) continue;
      a.classList.remove('vf-erro'); void a.offsetWidth; a.classList.add('vf-erro');
      setTimeout(() => a.classList.remove('vf-erro'), 2400);
    }
  }).observe(document.body, { childList: true, subtree: true });
}

/* cartão de ajuda (padrão 49) no topo de cada tela */
const AJ_TELAS = { vender: 'vender', produtos: 'produtos', clientes: 'clientes', caixa: 'caixa', dados: 'loja', pedidos: 'pedidos', avaliacoes: 'avaliacoes', niver: 'niver', nfc: 'nfc' };
function ajudas() {
  Object.entries(AJ_TELAS).forEach(([tab, k]) => {
    const p = document.getElementById('tab-' + tab); if (!p || p.querySelector(':scope > .aj-tela')) return;
    const w = document.createElement('div'); w.className = 'aj-tela'; w.innerHTML = ajudaTela(k); p.insertBefore(w, p.firstChild);
  });
}
/* barra do celular (padrão 53): marcador que desliza até a aba, encolhe ao rolar, ícone pula ao tocar */
function barra() {
  const nav = document.querySelector('.admin-tabs'); if (!nav || nav.dataset.vfBarra) return; nav.dataset.vfBarra = 1;
  const cel = matchMedia('(max-width: 699px)');
  const m = document.createElement('i'); m.className = 'vf-marca'; nav.appendChild(m);
  /* altura real da pílula (com a borda do iPhone): as barras de botões e a apresentação ficam sempre acima dela */
  let maxH = 0;
  const altura = () => { if (!cel.matches || nav.classList.contains('vf-encolhe')) return; const r = nav.getBoundingClientRect(); if (!r.height || r.top < innerHeight / 2) return; const h = Math.ceil(innerHeight - r.top); if (Math.abs(h - maxH) > 1) { maxH = h; document.documentElement.style.setProperty('--nav-h', h + 'px'); } };
  try { new ResizeObserver(altura).observe(nav); } catch (_) { /* navegador antigo */ }
  addEventListener('resize', () => { maxH = 0; altura(); }); setTimeout(altura, 400); setTimeout(altura, 1500);
  const poe = () => {
    if (!cel.matches) { m.hidden = true; return; } m.hidden = false;
    let a = nav.querySelector('.tab.active'); if (!a || getComputedStyle(a).display === 'none') a = nav.querySelector('.tab-mais.active') || nav.querySelector('.tab-mais');
    if (!a || !a.offsetWidth) return; m.style.left = a.offsetLeft + 'px'; m.style.width = a.offsetWidth + 'px';
  };
  nav.addEventListener('click', e => { const t = e.target.closest('.tab'); if (!t) return; t.classList.remove('vf-pula'); void t.offsetWidth; t.classList.add('vf-pula'); setTimeout(poe, 30); });
  new MutationObserver(() => requestAnimationFrame(poe)).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', poe); cel.addEventListener?.('change', poe); setTimeout(poe, 300);
  let y0 = scrollY, ac = 0;
  addEventListener('scroll', () => {
    if (!cel.matches) return; const y = scrollY, d = y - y0; y0 = y;
    if (y < 80 || y + innerHeight > document.documentElement.scrollHeight - 40) { ac = 0; nav.classList.remove('vf-encolhe'); return; }
    ac = (d > 0) === (ac > 0) ? ac + d : d; if (ac > 30) nav.classList.add('vf-encolhe'); else if (ac < -16) nav.classList.remove('vf-encolhe');
  }, { passive: true });
}
/* preço à vista e a prazo lado a lado: mostra a sugestão do à vista pelo desconto da loja e preenche com 1 toque */
function precos() {
  const pr = document.getElementById('productPrice'), vi = document.getElementById('productVista'), dica = document.getElementById('productVistaDica'); if (!pr || !vi || vi.dataset.vf) return; vi.dataset.vf = 1;
  const atual = () => {
    const p = +pr.value || 0, dc = +(document.getElementById('pixDiscount')?.value || 0); const sug = p > 0 && dc > 0 ? Math.floor(p * (1 - dc / 100) * 100) / 100 : 0;
    vi.placeholder = sug ? 'Sugestão: ' + sug.toFixed(2).replace('.', ',') : (p ? 'Mesmo preço (sem desconto)' : 'Usa o desconto da loja');
    const v = +vi.value || 0;
    dica.innerHTML = v > 0 && p > 0 ? (v < p ? `À vista <b>${Math.round((1 - v / p) * 100)}% mais barato</b> que a prazo` : v > p ? '<b style="color:#c0392b">À vista está mais caro que a prazo</b>' : 'Mesmo preço à vista e a prazo')
      : sug ? `<button type="button" class="linkbtn" id="productVistaUsa">Usar ${sug.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} (${dc}% de desconto)</button>` : '';
  };
  const g = pr.closest('.pr-grid'), lb = vi.closest('label'); if (g && lb) { g.appendChild(lb); lb.classList.add('pr-vista'); pr.closest('label').classList.add('pr-prazo'); }
  pr.addEventListener('input', atual); vi.addEventListener('input', atual); setInterval(() => { if (document.activeElement !== vi && document.activeElement !== pr) atual(); }, 1500);
  dica.addEventListener('click', e => { if (e.target.id === 'productVistaUsa') { vi.value = vi.placeholder.replace(/[^\d,]/g, '').replace(',', '.'); vi.dispatchEvent(new Event('input', { bubbles: true })); } });
  atual();
}
export function initVida() {
  if (document.documentElement.dataset.vida) return; document.documentElement.dataset.vida = 1;
  document.documentElement.classList.add('vida');
  cartaoFuncoes(); sinoPedidos(); erroTreme(); barra(); precos(); teclado();
  const tenta = () => { totalQueConta(); aplica(); ajudas(); };
  tenta(); setTimeout(tenta, 800); setTimeout(tenta, 2500);
  Object.keys(AJ_TELAS).forEach(t => { const p = document.getElementById('tab-' + t); if (p) new MutationObserver(() => ajudas()).observe(p, { childList: true }); });
  // o Vender é desenhado depois do login: aplica de novo quando ele aparece
  const v = document.getElementById('tab-vender'); if (v) new MutationObserver(() => { tenta(); }).observe(v, { childList: true });
}
