/* setas.js — no computador (mouse), toda fileira que corre de lado ganha setas ‹ › e dá pra arrastar com o mouse.
   No celular não faz nada (lá o dedo já passa pro lado). */
(function () {
  'use strict';
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)');
  function rolaveis() {
    return [].filter.call(document.querySelectorAll('.pdp-rail, #filters, .home-rail, .cat-faixa ~ *, [data-rolar]'), function (e) {
      var s = getComputedStyle(e); return /auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 8;
    });
  }
  function atualiza(e) {
    var b = e._hrSetas; if (!b) return;
    var max = e.scrollWidth - e.clientWidth - 4;
    b[0].hidden = e.scrollLeft <= 4; b[1].hidden = e.scrollLeft >= max;
  }
  function liga(e) {
    if (e._hrSetas) return atualiza(e);
    var pai = e.parentElement; if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative';
    var mk = function (dir) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'hr-seta hr-seta-' + (dir < 0 ? 'esq' : 'dir');
      b.setAttribute('aria-label', dir < 0 ? 'Ver anteriores' : 'Ver mais'); b.title = b.getAttribute('aria-label'); b.textContent = dir < 0 ? '‹' : '›';
      b.style.top = (e.offsetTop + e.offsetHeight / 2) + 'px';
      b.addEventListener('click', function (ev) { ev.preventDefault(); ev.stopPropagation(); e.scrollBy({ left: dir * Math.max(200, e.clientWidth * 0.8), behavior: reduz.matches ? 'auto' : 'smooth' }); });
      pai.appendChild(b); return b;
    };
    e._hrSetas = [mk(-1), mk(1)];
    e.addEventListener('scroll', function () { atualiza(e); }, { passive: true });
    // arrastar com o mouse
    var x0 = 0, s0 = 0, arrastando = false, moveu = false;
    e.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse' || ev.button) return; arrastando = true; moveu = false; x0 = ev.clientX; s0 = e.scrollLeft; });
    addEventListener('pointermove', function (ev) { if (!arrastando) return; var dx = ev.clientX - x0; if (Math.abs(dx) > 6) { moveu = true; e.classList.add('hr-arrasta'); e.scrollLeft = s0 - dx; } });
    addEventListener('pointerup', function () { if (!arrastando) return; arrastando = false; setTimeout(function () { e.classList.remove('hr-arrasta'); }, 0); });
    e.addEventListener('click', function (ev) { if (moveu) { ev.preventDefault(); ev.stopPropagation(); moveu = false; } }, true);
    e.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
    // na barra de categorias, a rodinha do mouse também anda pro lado
    if (e.id === 'filters') e.addEventListener('wheel', function (ev) { if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && e.scrollWidth > e.clientWidth + 8) { var antes = e.scrollLeft; e.scrollLeft += ev.deltaY; if (e.scrollLeft !== antes) ev.preventDefault(); } }, { passive: false });
    atualiza(e);
  }
  function posiciona() {
    [].forEach.call(document.querySelectorAll('.pdp-rail, #filters, .home-rail, [data-rolar]'), function (e) {
      if (!e._hrSetas) return; var t = (e.offsetTop + e.offsetHeight / 2) + 'px';
      e._hrSetas.forEach(function (b) { b.style.top = t; if (!e.isConnected) b.remove(); });
      if (e.scrollWidth <= e.clientWidth + 8) e._hrSetas.forEach(function (b) { b.hidden = true; }); else atualiza(e);
    });
    // setas de fileiras que foram trocadas por outras
    [].forEach.call(document.querySelectorAll('.hr-seta'), function (b) { if (!b.parentElement || ![].some.call(b.parentElement.children, function (c) { return c._hrSetas && c._hrSetas.indexOf(b) >= 0; })) b.remove(); });
  }
  var t = 0;
  function varre() { clearTimeout(t); t = setTimeout(function () { rolaveis().forEach(liga); posiciona(); }, 150); }
  new MutationObserver(varre).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', varre); addEventListener('load', varre); varre();
})();
