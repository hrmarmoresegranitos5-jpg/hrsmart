/* ============================================================
   ui.js — peças de interface do painel (sem Firebase aqui).
   Avisos (toast), confirmações, janelas deslizantes e botões
   com carregamento. Tudo no estilo do app, nada do navegador.
   ============================================================ */

const NS = 'http://www.w3.org/2000/svg';

/* Ícones (traço fino, herdam a cor do texto) */
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  alert: '<path d="M12 8v5"/><path d="M12 16.5v.01"/><path d="M10.3 4.6 3.5 16.4A2 2 0 0 0 5.2 19.5h13.6a2 2 0 0 0 1.7-3.1L13.7 4.6a2 2 0 0 0-3.4 0z"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5"/><path d="M12 8v.01"/>',
  trash: '<path d="M5 7h14"/><path d="M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7"/><path d="M6.5 7l.8 11.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/>',
  printer: '<path d="M7 9V4h10v5M7 17H5a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 5 9h14a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 19 17h-2"/><path d="M7 14h10v6H7z"/>',
  video: '<rect x="3.5" y="6.5" width="12" height="11" rx="2.5"/><path d="M15.5 10.5l5-2.5v8l-5-2.5"/>',
  edit: '<path d="M4.5 19.5l1-4L15.8 5.2a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L8.5 18.5z"/><path d="M14 7l3 3"/>',
  up: '<path d="M6 14l6-6 6 6"/>',
  down: '<path d="M6 10l6 6 6-6"/>',
  tag: '<path d="M3.5 12.5 12 4h7.5v7.5L11 20z"/><circle cx="15.5" cy="8.5" r="1.2"/>',
  bag: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  store: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M9.5 20v-5.5h5V20"/>',
  sliders: '<path d="M5 7h9M18 7h1M5 17h1M10 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  volta: '<path d="M9 7L4.5 11.5 9 16"/><path d="M5 11.5h9.5a4.5 4.5 0 0 1 0 9H12"/>',
  orc: '<path d="M6 3.5h8.5L19 8v12.5H6z"/><path d="M14 3.5V8.5h5"/><path d="M9 12.5h7M9 16h4.5"/>',
  external: '<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M17 14v3.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 5 17.5v-9A1.5 1.5 0 0 1 6.5 7H10"/>'
};

export const icon = (name, size = 20) =>
  `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const haptic = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* sem vibração */ } };

/* ---------- Avisos (toast) ---------- */
let stack = null;
const TOAST_ICON = { success: 'check', error: 'alert', info: 'info' };

export function toast(msg, opts = {}) {
  if (!msg) return;
  const { type = 'info', action = null, duration } = opts;
  if (!stack) {
    stack = el('div', 'toast-stack');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  if (type === 'success') stack.querySelectorAll('.toast-error').forEach(n => n.remove()); // o erro já foi resolvido
  // mesma mensagem já na tela: não empilha de novo, só tira a antiga (fica uma só, com o tempo renovado)
  [...stack.children].forEach(n => { if (n.querySelector('.toast-msg')?.textContent === msg) n.remove(); });
  while (stack.children.length >= 3) stack.firstChild.remove();

  const t = el('div', 'toast toast-' + type);
  t.setAttribute('role', type === 'error' ? 'alert' : 'status');
  t.innerHTML = `<span class="toast-ic">${icon(TOAST_ICON[type] || 'info', 18)}</span><span class="toast-msg"></span>`;
  t.querySelector('.toast-msg').textContent = msg;

  let timer;
  const close = () => {
    clearTimeout(timer);
    t.classList.add('out');
    setTimeout(() => t.remove(), 220);
  };
  if (action) {
    const b = el('button', 'toast-act');
    b.type = 'button';
    b.textContent = action.label;
    b.onclick = () => { close(); action.onClick && action.onClick(); };
    t.appendChild(b);
  }
  const x = el('button', 'toast-x', icon('x', 16));
  x.type = 'button';
  x.setAttribute('aria-label', 'Fechar aviso');
  x.onclick = close;
  t.appendChild(x);

  stack.appendChild(t);
  if (type === 'success') haptic(12);
  if (type === 'error') haptic([18, 40, 18]);
  const ms = duration ?? (type === 'error' ? 6500 : action ? 6000 : 3800);
  timer = setTimeout(close, ms);
  return close;
}

/* ---------- Janela base (diálogo e painel deslizante) ---------- */
let openCount = 0;
function mountLayer(node, onEsc) {
  const bg = el('div', 'layer');
  bg.appendChild(node);
  document.body.appendChild(bg);
  document.body.classList.add('no-scroll');
  openCount++;
  const prev = document.activeElement;
  requestAnimationFrame(() => bg.classList.add('in'));

  const keys = e => {
    if (e.key === 'Escape') { e.stopPropagation(); onEsc(); }
    if (e.key === 'Tab') { // mantém o foco dentro da janela
      const f = [...node.querySelectorAll('button,input,select,textarea,[href]')].filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  document.addEventListener('keydown', keys, true);

  const unmount = () => {
    document.removeEventListener('keydown', keys, true);
    bg.classList.remove('in');
    bg.classList.add('out');
    setTimeout(() => {
      bg.remove();
      if (--openCount <= 0) { openCount = 0; document.body.classList.remove('no-scroll'); }
      if (prev && prev.focus) prev.focus();
    }, 200);
  };
  return { bg, unmount };
}

/* Confirmação: devolve true (confirmou) ou false (cancelou/fechou). */
/* Peça desativada de propósito (sai do site e da venda, fica guardada). Diferente de "fora do site porque falta foto", que continua vendendo no balcão. */
export const desligada = p => !!p && (p.desativada === true || (p.desativada === undefined && p.active === false && p.origem !== 'nota' && !!(p.image || (p.images || []).length)));
/* escolhas: [{ v, t, cls }] em vez de Cancelar/Confirmar; devolve o v tocado, ou false */
export function confirmDialog({ escolhas, title, message = '', confirmText = 'Confirmar', cancelText = 'Cancelar', danger = false, hideCancel = false }) {
  return new Promise(resolve => {
    const box = el('div', 'dialog' + (danger ? ' danger' : ''));
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `<div class="dialog-ic">${icon(danger ? 'trash' : 'info', 26)}</div><h3 class="dialog-title"></h3><p class="dialog-msg"></p><div class="dialog-actions"></div>`;
    box.querySelector('.dialog-title').textContent = title;
    const msgEl = box.querySelector('.dialog-msg');
    if (message) msgEl.textContent = message; else msgEl.remove();
    const actions = box.querySelector('.dialog-actions');
    let done = false, layer;
    const finish = v => { if (done) return; done = true; layer.unmount(); resolve(v); };
    if (escolhas) {
      actions.classList.add('em-pe');
      escolhas.forEach(x => { const b = el('button', 'btn ' + (x.cls || 'btn-soft')); b.type = 'button'; b.textContent = x.t; b.onclick = () => finish(x.v); actions.appendChild(b); });
      layer = mountLayer(box, () => finish(false));
      layer.bg.addEventListener('pointerdown', e => { if (e.target === layer.bg) finish(false); });
      setTimeout(() => actions.firstChild.focus(), 30); return;
    }
    if (!hideCancel) {
      const c = el('button', 'btn btn-soft'); c.type = 'button'; c.textContent = cancelText; c.onclick = () => finish(false);
      actions.appendChild(c);
    }
    const ok = el('button', 'btn ' + (danger ? 'btn-danger' : 'btn-primary')); ok.type = 'button'; ok.textContent = confirmText; ok.onclick = () => finish(true);
    actions.appendChild(ok);
    layer = mountLayer(box, () => finish(false));
    layer.bg.addEventListener('pointerdown', e => { if (e.target === layer.bg) finish(false); });
    setTimeout(() => (danger && !hideCancel ? actions.firstChild : ok).focus(), 30);
  });
}

/* Pergunta com campo de texto: devolve o texto ou null. validate(texto) devolve mensagem de erro ou ''. */
export function promptDialog({ title, message = '', label = '', value = '', placeholder = '', confirmText = 'Salvar', maxLength = 40, validate }) {
  return new Promise(resolve => {
    const box = el('form', 'dialog');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.innerHTML = `<h3 class="dialog-title"></h3><p class="dialog-msg"></p><label class="dialog-field"><span></span><input type="text" autocomplete="off"><em class="dialog-err" role="alert"></em></label><div class="dialog-actions"></div>`;
    box.querySelector('.dialog-title').textContent = title;
    const msgEl = box.querySelector('.dialog-msg');
    if (message) msgEl.textContent = message; else msgEl.remove();
    box.querySelector('.dialog-field span').textContent = label;
    const input = box.querySelector('input'), err = box.querySelector('.dialog-err');
    input.value = value; input.placeholder = placeholder; input.maxLength = maxLength;
    const actions = box.querySelector('.dialog-actions');
    let done = false, layer;
    const finish = v => { if (done) return; done = true; layer.unmount(); resolve(v); };
    const c = el('button', 'btn btn-soft'); c.type = 'button'; c.textContent = 'Cancelar'; c.onclick = () => finish(null);
    const ok = el('button', 'btn btn-primary'); ok.type = 'submit'; ok.textContent = confirmText;
    actions.append(c, ok);
    input.addEventListener('input', () => { err.textContent = ''; input.classList.remove('bad'); });
    box.onsubmit = e => {
      e.preventDefault();
      const v = input.value.trim().replace(/\s+/g, ' ');
      const msg = !v ? 'Escreva um nome.' : (validate ? validate(v) : '');
      if (msg) { err.textContent = msg; input.classList.add('bad'); input.focus(); haptic(15); return; }
      finish(v);
    };
    layer = mountLayer(box, () => finish(null));
    layer.bg.addEventListener('pointerdown', e => { if (e.target === layer.bg) finish(null); });
    setTimeout(() => { input.focus(); input.select(); }, 40);
  });
}

/* Painel deslizante (de baixo para cima). build(content, api) monta o conteúdo. */
export function openSheet({ title, build, onClose }) {
  const sheet = el('div', 'sheet');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.innerHTML = `<div class="sheet-grab" aria-hidden="true"></div><div class="sheet-head"><h3></h3><button type="button" class="sheet-close" aria-label="Fechar">${icon('x', 20)}</button></div><div class="sheet-body"></div>`;
  sheet.querySelector('h3').textContent = title;
  const body = sheet.querySelector('.sheet-body');
  let layer, closed = false;
  const close = () => { if (closed) return; closed = true; layer.unmount(); onClose && onClose(); };
  sheet.querySelector('.sheet-close').onclick = close;
  layer = mountLayer(sheet, close);
  layer.bg.classList.add('sheet-layer');
  layer.bg.addEventListener('pointerdown', e => { if (e.target === layer.bg) close(); });
  build(body, { close });
  return { close };
}

/* Botão com carregamento: mostra o giro e bloqueia toques repetidos. */
export function setBusy(btn, on, label) {
  if (!btn) return;
  if (on) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.disabled = true;
    btn.classList.add('is-busy');
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span><span>' + escHtml(label || btn.dataset.label) + '</span>';
  } else {
    btn.disabled = false;
    btn.classList.remove('is-busy');
    btn.textContent = btn.dataset.label || btn.textContent;
    delete btn.dataset.label;
  }
}

/* Mensagem fixa dentro de um formulário (usada no login). */
export function setInline(node, msg, type = 'error') {
  if (!node) return;
  node.textContent = msg || '';
  node.classList.remove('err', 'ok');
  if (msg) node.classList.add(type === 'success' ? 'ok' : 'err');
}
