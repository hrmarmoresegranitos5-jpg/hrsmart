/* barra.js — barra de baixo da loja no padrão HR (Biblioteca 110 / princípio 53)
   • encolhe ao rolar pra baixo e volta ao subir um pouco (nunca some no topo nem no fim da página)
   • ícone pula ao tocar
   • o marcador de vidro (vidro.js) acompanha onde a pessoa está: Início no topo, Categorias na vitrine */
(function () {
  'use strict';
  var nav = document.querySelector('.mobile-market-nav'); if (!nav) return;
  var cel = matchMedia('(max-width: 760px)'), reduz = matchMedia('(prefers-reduced-motion: reduce)');
  var ultimo = scrollY, acum = 0, escondida = false;
  function mostra(v) { if (escondida === !v) return; escondida = !v; nav.classList.toggle('hr-encolhe', escondida); }
  addEventListener('scroll', function () {
    if (!cel.matches) return mostra(true);
    var y = scrollY, d = y - ultimo; ultimo = y;
    var fim = y + innerHeight >= document.documentElement.scrollHeight - 40;
    if (y < 120 || fim || document.body.classList.contains('pdp-open')) { acum = 0; return mostra(true); }
    acum = (d > 0) === (acum > 0) ? acum + d : d;     // soma só na mesma direção
    if (acum > 24) mostra(false); else if (acum < -14) mostra(true);
    marca();
  }, { passive: true });
  // toque: o ícone pula
  nav.addEventListener('pointerdown', function (e) {
    var it = e.target.closest('.market-nav-item'); if (!it || reduz.matches) return;
    it.classList.remove('hr-pula'); void it.offsetWidth; it.classList.add('hr-pula');
  });
  nav.addEventListener('animationend', function (e) { var it = e.target.closest('.market-nav-item'); if (it) it.classList.remove('hr-pula'); });
  // marcador acompanha a seção
  var inicio = nav.querySelector('a[href="./"]'), cats = nav.querySelector('#navCats'), alvoDe = function () { return document.querySelector('#catalogo > .sec-title') || document.querySelector('#filters'); };
  function marca() {
    var alvo = alvoDe(); if (!inicio || !cats || !alvo) return;
    var naVitrine = alvo.getBoundingClientRect().top < innerHeight * 0.35;
    inicio.classList.toggle('active', !naVitrine); cats.classList.toggle('active', naVitrine);
  }
  if (cats) cats.addEventListener('click', function () { setTimeout(marca, 350); });
  marca(); addEventListener('load', marca);
})();
