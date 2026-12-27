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
    $$('[data-menu]', base).forEach(menu);
    $$('[data-foco]', base).forEach(foco);
    $$('img[data-revela], [data-revela] img', base).forEach(revela);
  }
  document.addEventListener('input', function (e) { var r = e.target; if (r.classList && r.classList.contains('hr-deslize')) r.style.setProperty('--p', ((r.value - (r.min || 0)) / ((r.max || 100) - (r.min || 0)) * 100) + '%'); });
  function auto() { iniciar(document); document.querySelectorAll('input.hr-deslize').forEach(function (r) { r.dispatchEvent(new Event('input', { bubbles: true })); }); if (document.body.hasAttribute('data-volta-topo')) voltaTopo(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
  // Lista que muda (vitrine, busca): cada item novo surge ao rolar e inclina no computador. <div data-lista-viva="4">
  function listaViva(el) {
    var g = el.dataset.listaViva;
    function marca() { Array.prototype.slice.call(el.children).forEach(function (c, i) {
      if (c._hre) return; c._hre = 1;
      if (io) { c.classList.add('hre-surge'); c.style.transitionDelay = (i % 4) * 60 + 'ms'; io.observe(c); }
      if (g && +g > 0) { c.dataset.inclina = g; inclina(c); }
      Array.prototype.slice.call(c.querySelectorAll('img')).forEach(revela);
    }); }
    marca(); new MutationObserver(marca).observe(el, { childList: true });
  }
  /* ---------- Movimento com significado (19 princípios) ---------- */
  var toque = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener('pointerdown', function (e) { toque.x = e.clientX; toque.y = e.clientY; }, { capture: true, passive: true });
  var MOLA = 'cubic-bezier(.3,1.45,.5,1)', SUAVE = 'cubic-bezier(.2,.8,.2,1)';
  function para(el) { if (el && el.getAnimations) el.getAnimations().forEach(function (a) { if (a.id === 'hre') a.cancel(); }); }  // interrompível
  function anima(el, kf, op) { if (!el || calmo || !el.animate) return null; para(el); var a = el.animate(kf, op); a.id = 'hre'; return a; }

  // 2 · Origem do toque: a janela abre a partir de onde a pessoa tocou
  function abrir(el) {
    if (!el) return;
    var r = el.getBoundingClientRect();
    el.style.transformOrigin = Math.max(0, Math.min(r.width, toque.x - r.left)) + 'px ' + Math.max(0, Math.min(r.height, toque.y - r.top)) + 'px';
    anima(el, [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.015)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: SUAVE });
  }
  // 17 · Profundidade: a tela de trás recua e escurece; a da frente sobe
  function fundo(on, el) {
    el = el || document.querySelector('[data-hr-fundo]') || document.body.firstElementChild;
    if (!el) return;
    el.classList.add('hre-fundo-base'); el.classList.toggle('hre-fundo', !!on);
  }
  // 16 · Ação secundária / 1 · Exagero: o número pula
  function pula(el, forte) { anima(el, [{ transform: 'scale(1)' }, { transform: 'scale(' + (forte ? 1.45 : 1.25) + ')', offset: .35 }, { transform: 'scale(1)' }], { duration: 420, easing: MOLA }); }
  // 7 · Antecipação: pequeno recuo antes de uma ação grande (enviar, apagar)
  function antecipa(el) { return anima(el, [{ transform: 'none' }, { transform: 'scale(.92) translateY(2px)', offset: .5 }, { transform: 'none' }], { duration: 220, easing: SUAVE }); }
  // 12 · Movimento em curva: a peça voa em arco até a sacola, e a sacola pula
  function voa(de, ate, img) {
    if (!de || !ate || calmo) { if (ate) pula(ate, 1); return; }
    var a = de.getBoundingClientRect(), b = ate.getBoundingClientRect(), t = Math.min(64, a.width, a.height) || 48;
    var x0 = a.left + a.width / 2 - t / 2, y0 = a.top + a.height / 2 - t / 2, x1 = b.left + b.width / 2 - t / 2, y1 = b.top + b.height / 2 - t / 2;
    var g = document.createElement('div'); g.className = 'hre-voa';
    g.style.cssText = 'width:' + t + 'px;height:' + t + 'px;left:0;top:0';
    if (img) g.style.backgroundImage = 'url("' + String(img).replace(/"/g, '%22') + '")';
    document.body.appendChild(g);
    var topo = Math.min(y0, y1) - 120, kf = [];
    for (var i = 0; i <= 12; i++) { var k = i / 12, x = x0 + (x1 - x0) * k, y = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * topo + k * k * y1; kf.push({ transform: 'translate(' + x + 'px,' + y + 'px) scale(' + (1 - .65 * k) + ')', opacity: k > .9 ? .3 : 1, offset: k }); }
    var an = g.animate(kf, { duration: 620, easing: 'cubic-bezier(.45,.05,.55,.95)' });
    an.onfinish = function () { g.remove(); pula(ate, 1); };
  }
  // 11 · Continuidade: a foto que a pessoa tocou cresce e vira a foto da próxima tela
  function continua(de, para_) {
    if (!de || !para_ || calmo) return;
    var a = de.getBoundingClientRect(), b = para_.getBoundingClientRect();
    if (!a.width || !b.width) return;
    anima(para_, [{ transformOrigin: '0 0', transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')', borderRadius: '14px' },
      { transformOrigin: '0 0', transform: 'none', borderRadius: '0' }], { duration: 380, easing: SUAVE });
  }
  // 19 · Pico e fim (com 1 · Exagero): toda tarefa termina numa vitória clara
  function vitoria(texto, op) {
    op = op || {};
    var v = document.createElement('div'); v.className = 'hre-vitoria' + (op.leve ? ' leve' : ''); v.setAttribute('role', 'status');
    v.innerHTML = '<div class="hre-v-box"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><b></b>' + (op.sub ? '<small></small>' : '') + '</div>';
    v.querySelector('b').textContent = texto || 'Pronto!';
    if (op.sub) v.querySelector('small').textContent = op.sub;
    document.body.appendChild(v);
    if (op.confete && !calmo) confete(v);
    try { if (navigator.vibrate) navigator.vibrate(op.confete ? [18, 40, 18] : 18); } catch (e) {}
    var fecha = function () { v.classList.add('sai'); setTimeout(function () { v.remove(); }, 260); };
    v.onclick = fecha; setTimeout(fecha, op.tempo || 1500);
  }
  function confete(box) {
    var cores = ['#a7a7a7', '#22c55e', '#6c7bff', '#ef4444', '#dddddd', '#38bdf8'];
    for (var i = 0; i < 26; i++) {
      var c = document.createElement('i'); c.className = 'hre-conf'; c.style.background = cores[i % cores.length];
      box.appendChild(c);
      var ang = Math.random() * Math.PI * 2, d = 90 + Math.random() * 140;
      c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + Math.cos(ang) * d + 'px,' + (Math.sin(ang) * d + 120) + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    }
  }
  // Menu suspenso: <button data-menu="idDoMenu"> + <div class="hre-menu" id="idDoMenu" hidden>…</div>
  function menu(bt) {
    var m = document.getElementById(bt.dataset.menu); if (!m) return;
    bt.setAttribute('aria-haspopup', 'true'); bt.setAttribute('aria-expanded', 'false');
    function fecha() { if (m.hidden) return; m.hidden = true; bt.setAttribute('aria-expanded', 'false'); }
    bt.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!m.hidden) return fecha();
      m.hidden = false; bt.setAttribute('aria-expanded', 'true'); abrir(m);
      var f = m.querySelector('a,button'); if (f) f.focus({ preventScroll: true });
    });
    document.addEventListener('click', function (e) { if (!m.contains(e.target)) fecha(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fecha(); bt.focus(); } });
  }

  /* ---------- Mais detalhes de design ---------- */
  // Ícone com desfoque: o ícone antigo desfoca e some, o novo nasce desfocado e fica nítido
  function trocaIcone(el, html) {
    if (!el) return;
    if (calmo || !el.animate) { el.innerHTML = html; return; }
    var a = anima(el, [{ filter: 'blur(0)', opacity: 1, transform: 'scale(1)' }, { filter: 'blur(6px)', opacity: 0, transform: 'scale(.6)' }], { duration: 120, easing: 'ease-in' });
    a.onfinish = function () { el.innerHTML = html; anima(el, [{ filter: 'blur(6px)', opacity: 0, transform: 'scale(.6)' }, { filter: 'blur(0)', opacity: 1, transform: 'scale(1)' }], { duration: 220, easing: MOLA }); };
  }
  // Pulsar pra confirmar: o botão vira "✓ Salvo" verde, pulsa e depois volta ao normal
  var CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function confirma(bt, texto, ms) {
    if (!bt || bt._hreConf) return;
    var antes = bt.innerHTML; bt._hreConf = 1;
    bt.classList.add('hre-ok'); trocaIcone(bt, CHECK + '<span>' + (texto || 'Salvo') + '</span>');
    setTimeout(function () { bt.classList.remove('hre-ok'); trocaIcone(bt, antes); bt._hreConf = 0; }, ms || 1600);
  }
  // Revelar com máscara: a foto abre de baixo pra cima quando carrega (sem piscar)
  function revela(img) {
    if (!img || img._hreRev || calmo) return; img._hreRev = 1;
    var vai = function () { anima(img, [{ clipPath: 'inset(0 0 100% 0 round 12px)', transform: 'scale(1.06)' }, { clipPath: 'inset(0 0 0 0 round 0)', transform: 'scale(1)' }], { duration: 520, easing: SUAVE }); };
    if (img.complete && img.naturalWidth) return;          // já estava na tela: não anima de novo
    img.addEventListener('load', vai, { once: true });
  }
  // Escurecer o fundo: com o mouse em cima de um item, os outros apagam um pouco (só computador)
  function foco(box) { if (mouse) box.classList.add('hre-foco'); }

  // Números rolando: o valor sobe ou desce contando até o novo (dinheiro, quantidade)
  function rola(el, para, op) {
    if (!el) return; op = op || {};
    var fmt = op.formato || function (v) { return Math.round(v).toLocaleString('pt-BR'); };
    var de = el._hreVal != null ? el._hreVal : (op.de != null ? op.de : 0); el._hreVal = para;
    if (calmo || de === para) { el.textContent = fmt(para); return; }
    var t0 = performance.now(), dur = op.tempo || 420; cancelAnimationFrame(el._hreRaf);
    (function passo(t) { var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(de + (para - de) * e); if (k < 1) el._hreRaf = requestAnimationFrame(passo); })(t0);
  }
  // Exagero no erro: o campo ou a janela sacode (senha errada, falta preencher)
  function sacode(el) { anima(el, [{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) {} }
  // Cegueira à mudança: mudança quieta ninguém vê — o que mudou brilha um instante
  function destaca(el) { anima(el, [{ backgroundColor: 'rgba(167,167,167,.28)', boxShadow: '0 0 0 4px rgba(167,167,167,.18)' }, { backgroundColor: 'rgba(167,167,167,0)', boxShadow: '0 0 0 0 rgba(167,167,167,0)' }], { duration: 900, easing: 'ease-out' }); }
  // Arremesso: arrastar a janela pra baixo e soltar com força fecha (como no celular)
  function arremesso(el, fechar, op) {
    if (!el || el._hreArr) return; el._hreArr = 1; op = op || {};
    var y0 = 0, t0 = 0, dy = 0, ativo = false, alca = op.alca ? el.querySelector(op.alca) : el;
    (alca || el).addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' || (el.scrollTop > 0 && !op.alca)) return; ativo = true; y0 = e.clientY; t0 = performance.now(); dy = 0; el.style.transition = 'none'; }, { passive: true });
    addEventListener('pointermove', function (e) { if (!ativo) return; dy = Math.max(0, e.clientY - y0); el.style.transform = dy ? 'translateY(' + dy + 'px)' : ''; }, { passive: true });
    function solta() { if (!ativo) return; ativo = false; var v = dy / Math.max(1, performance.now() - t0); el.style.transition = '';
      if (dy > 140 || v > .7) { anima(el, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'translateY(110%)' }], { duration: 220, easing: 'ease-in' }); setTimeout(function () { el.style.transform = ''; fechar(); }, 210); }
      else { anima(el, [{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 320, easing: MOLA }); el.style.transform = ''; } }
    addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  }
  // Metamorfose: um botão vira outro (ex.: "Adicionar" vira o contador − 1 +) sem trocar seco
  function metamorfose(de, para) {
    if (!de || !para) return; var a = de.getBoundingClientRect();
    de.hidden = true; para.hidden = false; var b = para.getBoundingClientRect();
    anima(para, [{ transform: 'scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')', opacity: .4, borderRadius: '12px' }, { transform: 'none', opacity: 1 }], { duration: 300, easing: MOLA });
  }

  window.HREfeitos = { rola: rola, sacode: sacode, destaca: destaca, arremesso: arremesso, metamorfose: metamorfose, trocaIcone: trocaIcone, confirma: confirma, revela: revela, iniciar: iniciar, listaViva: listaViva, abrir: abrir, fundo: fundo, pula: pula, antecipa: antecipa, voa: voa, continua: continua, vitoria: vitoria, para: para };
})();
