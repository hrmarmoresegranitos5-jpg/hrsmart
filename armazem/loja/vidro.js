/* Vidro HR — efeito "Liquid Glass" (vidro da Apple) para barras e botões flutuantes. Padrão visual HR.
   Uso: <link rel="stylesheet" href="../kit/vidro.css"> + <script src="../kit/vidro.js" defer></script>
   - Elemento com class="hr-vidro": vidro fosco com brilho; no Chrome/Edge/Android também entorta o que passa por baixo nas bordas.
   - HRVidro.lente(barra, '.on'): uma lente de vidro desliza até o item ativo da barra e aumenta o que está embaixo.
   Safari/iPhone e "reduzir movimento": fica só o vidro fosco (sem refração), que já funciona em todo lugar. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', n = 0, svg;
  var ua = navigator.userAgent;
  // Distorção (SVG) só quando a página pedir: <html data-hr-refrata>. No Chrome do celular ela cortava o texto perto da lente.
  var refrata = document.documentElement.hasAttribute('data-hr-refrata') && /Chrome|Chromium|Edg\//.test(ua) && !/Firefox|FxiOS|CriOS/.test(ua) && !/iPhone|iPad/.test(ua)
    && CSS.supports('backdrop-filter', 'blur(1px)');
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (refrata) document.documentElement.classList.add('hrv-refrata');

  function defs() {
    if (svg) return svg.firstChild;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.appendChild(document.createElementNS(NS, 'defs'));
    document.body.appendChild(svg);
    return svg.firstChild;
  }

  // Mapa de deslocamento: R = x, G = y (128 = parado). Borda = vidro curvo puxa a imagem para dentro; lente = aumenta o centro.
  function mapa(w, h, raio, borda, lupa) {
    var k = 2, W = Math.max(2, Math.round(w / k)), H = Math.max(2, Math.round(h / k));
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var g = c.getContext('2d'), img = g.createImageData(W, H), d = img.data;
    var bx = w / 2, by = h / 2, r = Math.min(raio, bx, by), B = Math.max(4, borda);
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var px = (i + .5) * k - bx, py = (j + .5) * k - by;
      // distância até a borda de um retângulo arredondado (negativa dentro)
      var qx = Math.abs(px) - (bx - r), qy = Math.abs(py) - (by - r);
      var ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      var dist = Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
      var dentro = -dist, nx = 0, ny = 0;
      if (qx > 0 && qy > 0) { var l = Math.sqrt(ox * ox + oy * oy) || 1; nx = ox / l * Math.sign(px); ny = oy / l * Math.sign(py); }
      else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      var t = dentro < B ? 1 - Math.max(0, dentro) / B : 0; t = t * t;          // força só perto da borda
      var dx = -nx * t, dy = -ny * t;                                          // borda puxa para dentro
      if (lupa) { dx -= px / bx * lupa; dy -= py / by * lupa; }                // lente: aumenta o centro
      var o = (j * W + i) * 4;
      d[o] = 128 + Math.max(-127, Math.min(127, dx * 127));
      d[o + 1] = 128 + Math.max(-127, Math.min(127, dy * 127));
      d[o + 2] = 128; d[o + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  function filtro(el, opc) {
    var r = el.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
    if (w < 4 || h < 4) return;
    var chave = w + 'x' + h;
    if (el._hrvChave === chave) return; el._hrvChave = chave;
    var raio = parseFloat(getComputedStyle(el).borderTopLeftRadius) || h / 2;
    var id = el._hrvId || (el._hrvId = 'hrv' + (++n));
    var f = document.getElementById(id);
    if (!f) {
      f = document.createElementNS(NS, 'filter'); f.id = id;
      f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = '<feImage result="m" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G"/>';
      defs().appendChild(f);
    }
    ['x', 'y'].forEach(function (a) { f.setAttribute(a, 0); });
    f.setAttribute('width', w); f.setAttribute('height', h);
    var im = f.firstChild;
    im.setAttribute('x', 0); im.setAttribute('y', 0); im.setAttribute('width', w); im.setAttribute('height', h);
    im.setAttribute('href', mapa(w, h, raio, opc.borda || 18, opc.lupa || 0));
    f.lastChild.setAttribute('scale', opc.forca || 38);
    el.style.setProperty('--hrv-filtro', 'url(#' + id + ')');
    el.classList.add('hrv-ok');
  }

  var ro = 'ResizeObserver' in window ? new ResizeObserver(function (es) { es.forEach(function (e) { if (e.target._hrvOpc) filtro(e.target, e.target._hrvOpc); }); }) : null;

  function aplicar(el, opc) {
    if (!el || el._hrvOpc) return;
    el._hrvOpc = opc || {};
    el.classList.add('hr-vidro');
    if (!refrata) return;
    filtro(el, el._hrvOpc);
    if (ro) ro.observe(el);
  }

  // Lente que desliza até o item ativo (como o seletor de abas do iPhone)
  function lente(barra, ativo, opc) {
    if (!barra) return;
    opc = opc || {};
    var L = barra.querySelector(':scope > .hrv-lente');
    if (!L) { L = document.createElement('i'); L.className = 'hrv-lente'; L.setAttribute('aria-hidden', 'true'); barra.prepend(L); }
    function move() {
      if (L.parentNode !== barra) barra.prepend(L);   // a barra foi redesenhada
      var a = barra.querySelector(ativo);
      if (!a || !a.offsetWidth) { L.style.opacity = 0; return; }
      var br = barra.getBoundingClientRect(), r = a.getBoundingClientRect(), m = opc.margem == null ? 1 : opc.margem;
      L.style.opacity = 1;
      L.style.width = (r.width - m * 2) + 'px'; L.style.height = (r.height - m * 2) + 'px';
      L.style.transform = 'translate(' + (r.left - br.left + m) + 'px,' + (r.top - br.top + m) + 'px)';
      if (refrata) setTimeout(function () { filtro(L, { borda: 12, forca: 46, lupa: .28 }); }, calmo ? 0 : 420);
    }
    move();
    new MutationObserver(move).observe(barra, { subtree: true, attributes: true, attributeFilter: ['class', 'aria-current', 'aria-selected'], childList: true });
    addEventListener('resize', move);
    barra.addEventListener('pointerdown', function (e) { if (e.target.closest('button,a')) { L.classList.add('aperta'); setTimeout(function () { L.classList.remove('aperta'); }, 260); } });
    return move;
  }

  window.HRVidro = { aplicar: aplicar, lente: lente, refrata: refrata };
  // Automático: <nav data-hr-vidro="claro" data-hr-lente=".active">
  function auto() { document.querySelectorAll('[data-hr-vidro]').forEach(function (el) {
    if (el.dataset.hrVidro === 'claro') el.classList.add('claro');
    aplicar(el); if (el.dataset.hrLente) lente(el, el.dataset.hrLente);
  }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
