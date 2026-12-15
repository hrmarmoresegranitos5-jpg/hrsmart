/* Efeitos HR — detalhes de "site caro" (Padrão visual HR). Cada um liga com um atributo:
   data-ima .............. botão magnético: puxa um pouco na direção do mouse (só computador)
   data-luz .............. luz que segue o mouse nas bordas dos cartões filhos (.card ou [data-luz-item]) — página escura
   data-inclina .......... cartão que inclina seguindo o mouse (só computador)
   data-surge ............ surge de baixo ao rolar a página, uma vez só (data-surge="filhos" = um de cada vez)
   data-topo-fixo ........ menu de cima que fica preso e diminui (com vidro) depois de rolar
   data-volta-topo ....... botão de voltar ao topo, aparece depois de rolar (coloque no <body>)
   Rolagem suave e resposta ao toque/hover nos botões vêm do efeitos.css.
   Quem pede "reduzir movimento" no aparelho não vê animação; sem JS, tudo aparece normal. */
(function () {
  'use strict';
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  if (!calmo) root.classList.add('hre');
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function ima(el) {
    if (!mouse || calmo) return;
    var f = +el.dataset.ima || .28, raio = 90;
    addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), lim = Math.max(r.width, r.height) / 2 + raio;
      el.style.transform = d < lim ? 'translate(' + (dx * f).toFixed(1) + 'px,' + (dy * f).toFixed(1) + 'px)' : '';
    }, { passive: true });
  }
  function luz(box) {
    if (!mouse) return;
    box.addEventListener('pointermove', function (e) {
      $$('.card,[data-luz-item]', box).forEach(function (c) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--lx', (e.clientX - r.left) + 'px'); c.style.setProperty('--ly', (e.clientY - r.top) + 'px');
      });
    }, { passive: true });
    box.classList.add('hre-luz');
  }
  function inclina(el) {
    if (!mouse || calmo) return;
    var g = +el.dataset.inclina || 7;
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(900px) rotateX(' + (-y * g).toFixed(2) + 'deg) rotateY(' + (x * g).toFixed(2) + 'deg) translateY(-2px)';
      el.style.setProperty('--bx', ((x + .5) * 100) + '%'); el.style.setProperty('--by', ((y + .5) * 100) + '%');
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    el.classList.add('hre-inclina');
  }
  var io = 'IntersectionObserver' in window && !calmo ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function surge(el) {
    var alvos = el.dataset.surge === 'filhos' ? Array.prototype.slice.call(el.children) : [el];
    alvos.forEach(function (a, i) {
      if (!io) return;
      a.classList.add('hre-surge'); a.style.transitionDelay = Math.min(i, 8) * 70 + 'ms';
      io.observe(a);
    });
  }
  function topoFixo(el) {
    var on = false;
    function v() { var s = scrollY > 24; if (s !== on) { on = s; el.classList.toggle('rolou', s); } }
    el.classList.add('hre-topo'); addEventListener('scroll', v, { passive: true }); v();
  }
  function voltaTopo() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'hre-volta'; b.setAttribute('aria-label', 'Voltar ao topo'); b.title = 'Voltar ao topo';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';
    b.onclick = function () { scrollTo({ top: 0, behavior: calmo ? 'auto' : 'smooth' }); };
    document.body.appendChild(b);
    addEventListener('scroll', function () { b.classList.toggle('on', scrollY > innerHeight * .8); }, { passive: true });
  }
  function iniciar(base) {
    $$('[data-ima]', base).forEach(ima);
    $$('[data-luz]', base).forEach(luz);
    $$('[data-inclina]', base).forEach(inclina);
    $$('[data-surge]', base).forEach(surge);
    $$('[data-topo-fixo]', base).forEach(topoFixo);
    $$('[data-lista-viva]', base).forEach(listaViva);
  }
  function auto() { iniciar(document); if (document.body.hasAttribute('data-volta-topo')) voltaTopo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
  // Lista que muda (vitrine, busca): cada item novo surge ao rolar e inclina no computador. <div data-lista-viva="4">
  function listaViva(el) {
    var g = el.dataset.listaViva;
    function marca() { Array.prototype.slice.call(el.children).forEach(function (c, i) {
      if (c._hre) return; c._hre = 1;
      if (io) { c.classList.add('hre-surge'); c.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(c); }
      if (g && +g > 0) { c.dataset.inclina = g; inclina(c); }
    }); }
    marca(); new MutationObserver(marca).observe(el, { childList: true });
  }
  window.HREfeitos = { iniciar: iniciar, listaViva: listaViva };
})();
