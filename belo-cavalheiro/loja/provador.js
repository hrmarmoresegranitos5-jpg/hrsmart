/* Provador Virtual — front-end. Escuta o evento "le:pdp" disparado pelo store.js ao abrir um produto.
   A foto fica só na memória do navegador; nada é salvo em localStorage/IndexedDB. */
(() => {
  'use strict';
  const API = '/api/provador';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7.5a2 2 0 1 0-2-2"/><path d="M12 7.5v2L3 16.5a1.5 1.5 0 0 0 1 2.7h16a1.5 1.5 0 0 0 1-2.7L12 9.5"/></svg>';
  const DISCLAIMER = 'Imagem ilustrativa gerada por IA. O resultado pode variar e não substitui a conferência das medidas e informações do produto.';
  const MSG = {
    pose: 'Não conseguimos identificar seu corpo nesta foto. Use uma foto de frente, com o corpo inteiro visível.',
    moderation: 'Não foi possível processar esta foto ou peça. Tente com outra foto.',
    image: 'Não conseguimos ler esta foto. Tente com outra imagem.',
    unavailable: 'O provador está indisponível no momento. Você pode comprar normalmente.',
    timeout: 'A simulação demorou mais do que o esperado. Tente novamente.',
    generic: 'Não foi possível gerar a simulação. Tente novamente.',
    limit: 'Você atingiu o limite de simulações de hoje. Volte amanhã — a compra normal continua disponível.',
    limit_global: 'O provador está com muitos acessos agora. Tente novamente mais tarde.',
    busy: 'O provador está ocupado. Tente novamente em instantes.',
    too_large: 'A foto é grande demais. Escolha outra.',
    bad_type: 'Formato de imagem não aceito. Use JPEG, PNG ou WebP.',
    forbidden: 'Não foi possível iniciar o provador por aqui.',
    net: 'Sem conexão. Confira sua internet e tente de novo.'
  };
  const RECOVERABLE = new Set(['timeout', 'generic', 'busy', 'net', 'unavailable']);

  let cfgP = null;
  const loadCfg = () => cfgP || (cfgP = fetch(API + '/config').then((r) => r.json()).catch(() => ({ available: false })));
  const enabledFor = (c, p) => !!c.available && ((c.productIds || []).includes(p.id) || (c.categories || []).includes(p.category || 'Outros'));

  const st = { photo: null, consent: false, ctx: null, abort: null, last: null };
  let modal, body;

  /* ---------- Foto: valida, corrige orientação, reduz e remove metadados (EXIF/GPS) ---------- */
  async function prepare(file) {
    if (!file || !/^image\//.test(file.type)) throw 'bad_type';
    if (file.size > 30e6) throw 'too_large';
    let bmp;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
    catch (e) {
      bmp = await new Promise((ok, no) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => no('image'); i.src = u; });
    }
    const W = bmp.naturalWidth || bmp.width, H = bmp.naturalHeight || bmp.height;
    if (Math.min(W, H) < 320) throw 'small';
    const k = Math.min(1, 1296 / Math.max(W, H)), w = Math.round(W * k), h = Math.round(H * k);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    cv.getContext('2d').drawImage(bmp, 0, 0, w, h);
    const blob = await new Promise((ok) => cv.toBlob(ok, 'image/jpeg', 0.9));
    if (!blob) throw 'image';
    return { blob, url: URL.createObjectURL(blob), w, h };
  }
  const prepMsg = (c) => (c === 'small' ? 'A foto é muito pequena. Use uma imagem maior.' : MSG[c] || MSG.image);

  /* ---------- Modal ---------- */
  function ensureModal() {
    if (modal) return;
    modal = document.createElement('div');
    modal.className = 'pvm'; modal.hidden = true;
    modal.innerHTML = '<div class="pvm-card" role="dialog" aria-modal="true" aria-labelledby="pvT"><button type="button" class="pvm-x" aria-label="Fechar provador">×</button><div data-body></div></div>';
    document.body.appendChild(modal);
    body = $('[data-body]', modal);
    $('.pvm-x', modal).onclick = close;
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') {
        const f = [...modal.querySelectorAll('button:not([disabled]),input:not([hidden]),[tabindex="0"]')].filter((x) => x.offsetParent);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { z.focus(); e.preventDefault(); }
        else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); }
      }
    }, true);
  }
  const view = (html) => { body.innerHTML = html; const t = $('#pvT', body); if (t) t.focus({ preventScroll: true }); $('.pvm-card', modal).scrollTop = 0; };
  function open(ctx) { st.ctx = ctx; st.last = document.activeElement; ensureModal(); modal.hidden = false; viewUpload(); }
  function cancel() { if (st.abort) st.abort.abort(); st.abort = null; }
  function close() { cancel(); if (modal) modal.hidden = true; if (st.last && st.last.focus) st.last.focus(); }

  function viewUpload(err) {
    const has = !!st.photo;
    view(`<h2 id="pvT" tabindex="-1">Experimente antes de comprar!</h2>
<p class="pv-sub">Envie uma foto sua e veja como esta peça fica em você.</p>
<div class="pv-drop">${has ? `<img src="${st.photo.url}" alt="Prévia da sua foto"><button type="button" class="pv-btn3" data-pick style="width:auto;padding:0 20px">Trocar foto</button>` : `<div style="font-size:34px" aria-hidden="true">📷</div><b>Escolha uma foto do seu corpo</b><button type="button" class="pv-btn1" data-pick style="width:auto;padding:0 24px">Selecionar foto</button>`}</div>
<input type="file" accept="image/jpeg,image/png,image/webp,image/*" hidden data-file>
${err ? `<p class="pv-msg" role="alert">${esc(err)}</p>` : ''}
<div class="pv-tips"><b>Dicas para um melhor resultado</b><ul><li>Foto de frente</li><li>Boa iluminação</li><li>Corpo visível (inteiro)</li><li>Roupas mais ajustadas, sem objetos cobrindo</li></ul></div>
<label class="pv-consent"><input type="checkbox" data-consent ${st.consent ? 'checked' : ''}><span>Concordo em enviar esta foto para ser processada por inteligência artificial (serviço de terceiros, FASHN) apenas para gerar esta simulação. Tenho 18 anos ou mais, ou sou responsável pela pessoa na foto.</span></label>
<p class="pv-fine">A loja não guarda sua foto: ela é enviada só para gerar a imagem e some da sua tela ao fechar. Pelos termos do provedor, o resultado fica disponível por até 60 minutos e as imagens não são usadas para treinar modelos. Para tirar dúvidas ou pedir exclusão, fale conosco pelo WhatsApp.</p>
<div class="pv-stack"><button type="button" class="pv-btn1" data-go disabled>Gerar simulação</button></div>
<p class="pv-fine">${DISCLAIMER}</p>`);
    const file = $('[data-file]', body), go = $('[data-go]', body), chk = $('[data-consent]', body);
    const sync = () => { st.consent = chk.checked; go.disabled = !(st.photo && st.consent); };
    body.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => file.click()));
    file.onchange = async () => {
      const f = file.files && file.files[0]; if (!f) return;
      try { const p = await prepare(f); if (st.photo) URL.revokeObjectURL(st.photo.url); st.photo = p; viewUpload(); }
      catch (e) { viewUpload(prepMsg(e)); }
    };
    chk.onchange = sync; go.onclick = run; sync();
  }

  function viewLoading() {
    view(`<div class="pv-load" role="status" aria-live="polite"><div class="pv-ring"><i aria-hidden="true">👗</i></div><h2 id="pvT" tabindex="-1" style="margin:0">Gerando sua experiência virtual…</h2><p class="pv-sub" style="margin:0">Isso pode levar alguns segundos.</p><div class="pv-bar" aria-hidden="true"><i></i></div><button type="button" class="pv-btn3" data-cancel>Cancelar</button></div>`);
    $('[data-cancel]', body).onclick = () => { cancel(); viewUpload(); };
  }

  function viewError(code) {
    const retry = RECOVERABLE.has(code);
    view(`<h2 id="pvT" tabindex="-1">Não deu certo desta vez</h2><p class="pv-msg" role="alert">${esc(MSG[code] || MSG.generic)}</p>
<div class="pv-stack">${retry ? '<button type="button" class="pv-btn1" data-retry>Tentar novamente</button>' : ''}<button type="button" class="pv-btn2" data-other>Usar outra foto</button><button type="button" class="pv-btn3" data-close>Fechar e continuar comprando</button></div>`);
    const r = $('[data-retry]', body); if (r) r.onclick = run;
    $('[data-other]', body).onclick = () => { clearPhoto(); viewUpload(); };
    $('[data-close]', body).onclick = close;
  }
  function clearPhoto() { if (st.photo) URL.revokeObjectURL(st.photo.url); st.photo = null; st.consent = false; }

  /* ---------- Geração ---------- */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  function garmentOf(ctx) {
    const g = document.querySelector('#gTrack img');
    return (g && g.getAttribute('src')) || ctx.p.image || (ctx.p.images && ctx.p.images[0]) || '';
  }
  async function run() {
    if (!st.photo || !st.consent) return viewUpload();
    const ac = new AbortController(); st.abort = ac; viewLoading();
    try {
      const fd = new FormData();
      fd.set('photo', st.photo.blob, 'foto.jpg'); fd.set('productId', st.ctx.p.id); fd.set('garment', garmentOf(st.ctx)); fd.set('consent', '1');
      let r;
      try { r = await fetch(API + '/start', { method: 'POST', body: fd, signal: ac.signal }); }
      catch (e) { if (ac.signal.aborted) return; throw { code: 'net' }; }
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw { code: j.error || 'generic' };
      const t0 = Date.now(); await sleep(2500);
      while (Date.now() - t0 < 110000) {
        if (ac.signal.aborted) return;
        let s;
        try { s = await (await fetch(`${API}/status?job=${encodeURIComponent(j.job)}`, { signal: ac.signal })).json(); }
        catch (e) { if (ac.signal.aborted) return; s = { status: 'processing' }; }
        if (s.status === 'completed') return viewResult(s.image, ac);
        if (s.status === 'failed') throw { code: s.code || 'generic' };
        await sleep(1500);
      }
      throw { code: 'timeout' };
    } catch (e) { if (!ac.signal.aborted) viewError((e && e.code) || 'generic'); }
  }

  /* ---------- Resultado + comparador ---------- */
  async function viewResult(src, ac) {
    const im = new Image(); im.src = src;
    try { await im.decode(); if (!im.naturalWidth) throw 0; } catch (e) { if (!ac.signal.aborted) viewFallback(src); return; }
    if (ac.signal.aborted) return;
    const w = im.naturalWidth, h = im.naturalHeight;
    view(`<h2 id="pvT" tabindex="-1">Resultado do provador</h2>
<div class="pvc" tabindex="0" role="slider" aria-label="Comparar foto original e provador virtual" aria-orientation="horizontal" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% da foto original visível" style="--p:50%;--r:${w}/${h};--rn:${(w / h).toFixed(4)}">
<img class="pvc-b" src="${src}" alt="Você com a peça (simulação)" draggable="false"><img class="pvc-a" src="${st.photo.url}" alt="Sua foto original" draggable="false">
<span class="pvc-l pvc-lo">ORIGINAL</span><span class="pvc-l pvc-lr">PROVADOR VIRTUAL ✨</span><span class="pvc-line"><span class="pvc-h" aria-hidden="true">‹ ›</span></span></div>
<p class="pv-fine" style="text-align:center">Arraste a linha para os lados para comparar.</p>
<p class="pv-sub" style="text-align:center;margin:6px 0 0"><b>Gostou de como ficou?</b></p>
<p class="pv-ok" role="status" data-ok></p>
<div class="pv-stack" style="margin-top:6px"><button type="button" class="pv-btn1" data-add>Adicionar à sacola</button><button type="button" class="pv-btn2" data-other-piece>Experimentar outra peça</button><button type="button" class="pv-btn3" data-other-photo>Usar outra foto</button></div>
<p class="pv-fine">${DISCLAIMER}</p>`);
    initCmp($('.pvc', body));
    $('[data-add]', body).onclick = () => {
      if (!st.ctx.validate()) return close();           // falta tamanho/cor: fecha para a loja mostrar o aviso
      $('[data-ok]', body).textContent = st.ctx.add() ? 'Adicionada à sacola ✓' : 'Não foi possível adicionar (estoque).';
    };
    $('[data-other-piece]', body).onclick = () => { close(); const b = $('[data-back]'); if (b) b.click(); toast('Sua foto continua aqui. Escolha outra peça e toque em “Experimentar virtualmente”.'); };
    $('[data-other-photo]', body).onclick = () => { clearPhoto(); viewUpload(); };
  }

  function viewFallback(src) {
    view(`<h2 id="pvT" tabindex="-1">Resultado do provador</h2><p class="pv-msg" role="alert">Não foi possível montar o comparador. Veja as imagens lado a lado.</p>
<div class="pv-pair"><img src="${st.photo.url}" alt="Sua foto original"><img src="${esc(src)}" alt="Simulação com a peça"></div><p class="pv-fine">${DISCLAIMER}</p>
<div class="pv-stack"><button type="button" class="pv-btn3" data-close>Fechar</button></div>`);
    $('[data-close]', body).onclick = close;
  }

  function initCmp(el) {
    let drag = false;
    const set = (v) => { v = Math.max(0, Math.min(100, v)); el.style.setProperty('--p', v + '%'); el.setAttribute('aria-valuenow', Math.round(v)); el.setAttribute('aria-valuetext', Math.round(v) + '% da foto original visível'); };
    const at = (e) => { const r = el.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * 100); };
    el.addEventListener('pointerdown', (e) => { drag = true; try { el.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } at(e); });
    el.addEventListener('pointermove', (e) => { if (drag) at(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => el.addEventListener(n, () => { drag = false; }));
    el.addEventListener('keydown', (e) => {
      const c = Number(el.getAttribute('aria-valuenow')), step = e.shiftKey ? 10 : 2;
      if (e.key === 'ArrowLeft') set(c - step); else if (e.key === 'ArrowRight') set(c + step);
      else if (e.key === 'Home') set(0); else if (e.key === 'End') set(100); else return;
      e.preventDefault();
    });
  }

  function toast(t) {
    const d = document.createElement('div');
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(86px + env(safe-area-inset-bottom,0));z-index:450;background:#2b2b2b;color:#fff;padding:12px 14px;border-radius:12px;font:600 14px "Nunito Sans",Arial,sans-serif;text-align:center';
    d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 5000);
  }

  /* ---------- Botão na página do produto ---------- */
  window.addEventListener('le:pdp', async (ev) => {
    const d = ev.detail || {}, p = d.p; if (!p) return;
    const cfg = await loadCfg();
    if (!enabledFor(cfg, p)) return;
    const slot = $('#productDetailContent .pv-btns'); if (!slot || $('[data-pv-try]', slot.parentNode)) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pv-try'; b.setAttribute('data-pv-try', ''); b.innerHTML = `${ICON}<span>Experimentar virtualmente ✨</span>`;
    b.onclick = () => open({ p, validate: d.validate, add: d.add });
    slot.insertAdjacentElement('afterend', b);
  });
})();
