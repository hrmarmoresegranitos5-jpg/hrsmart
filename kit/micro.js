/* Microinterações HR — kit/micro.js (princípios 35 a 42). Sem dependências. HRMicro.iniciar(raiz) depois de cada desenho da tela. */
(function () {
  var mem = {}, ligado = false;
  function pilulas(raiz) {
    (raiz || document).querySelectorAll('[data-pilula]').forEach(function (c) {
      var on = c.querySelector(':scope>.on, :scope>.ativo'); var p = c.querySelector(':scope>.hr-pil');
      if (!on) { if (p) p.style.opacity = 0; return; }
      if (!p) { p = document.createElement('span'); p.className = 'hr-pil'; c.insertBefore(p, c.firstChild); }
      var k = c.getAttribute('data-pilula'), esq = on.offsetLeft, dir = c.clientWidth - (on.offsetLeft + on.offsetWidth), top = on.offsetTop, alt = on.offsetHeight;
      var ant = mem[k]; p.style.opacity = 1;
      if (ant && (ant.e !== esq || ant.d !== dir || ant.t !== top)) {
        p.style.transition = 'none'; p.style.left = ant.e + 'px'; p.style.right = ant.d + 'px'; p.style.top = ant.t + 'px'; p.style.height = ant.h + 'px'; p.offsetWidth;
        var r = '.28s cubic-bezier(.3,.7,.2,1)', a = '.28s cubic-bezier(.3,.7,.2,1) .09s'; // a frente vai primeiro, a de trás alcança
        p.style.transition = (esq > ant.e ? 'right ' + r + ', left ' + a : 'left ' + r + ', right ' + a) + ', top ' + r + ', height ' + r;
      } else p.style.transition = 'none';
      p.style.left = esq + 'px'; p.style.right = dir + 'px'; p.style.top = top + 'px'; p.style.height = alt + 'px'; mem[k] = { e: esq, d: dir, t: top, h: alt };
    });
  }
  function fotos(raiz) {
    (raiz || document).querySelectorAll('img.hr-foto').forEach(function (im) {
      var box = im.parentElement; if (!box || im.dataset.hrf) return; im.dataset.hrf = 1; box.classList.add('hr-foto-box');
      if (im.complete && im.naturalWidth) return;
      box.classList.add('carregando');
      var fim = function () { box.classList.remove('carregando'); box.classList.add('revela'); setTimeout(function () { box.classList.remove('revela'); }, 800); };
      im.addEventListener('load', fim, { once: true }); im.addEventListener('error', function () { box.classList.remove('carregando'); }, { once: true });
    });
  }
  function ligar() {
    if (ligado) return; ligado = true;
    document.addEventListener('change', function (e) { var t = e.target; if (t.matches && t.matches('input.hr-chave3d')) { t.classList.remove('hr-estica'); t.offsetWidth; t.classList.add('hr-estica'); setTimeout(function () { t.classList.remove('hr-estica'); }, 460); } }, true);
    // segurar para confirmar
    var alvo = null, tm = null;
    function soltar() { if (alvo) alvo.classList.remove('segurando'); clearTimeout(tm); alvo = null; }
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('[data-segure]'); if (!b || b.disabled) return;
      alvo = b; b.classList.add('segurando'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {}
      tm = setTimeout(function () { if (alvo !== b) return; b.classList.replace('segurando', 'feito'); if (navigator.vibrate) try { navigator.vibrate([20, 40, 30]); } catch (x) {}
        alvo = null; var cod = b.getAttribute('data-segure'); setTimeout(function () { b.classList.remove('feito'); try { (new Function(cod))(); } catch (x) { console.error(x); } }, 120); }, 1100);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (ev !== 'pointerleave' || e.target === alvo) soltar(); }, true); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-segure]'); if (!b) return;
      if (e.detail === 0) { try { (new Function(b.getAttribute('data-segure')))(); } catch (x) { console.error(x); } return; } // teclado: Enter/Espaço confirma
      if (!b.classList.contains('feito')) { var d = b.querySelector('.hr-dica'); if (d) { d.textContent = 'Segure até encher'; } if (window.HREfeitos && HREfeitos.sacode) try { HREfeitos.sacode(b); } catch (x) {} }
    });
    document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-segure]')) e.preventDefault(); });
    // ímã: só com mouse
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      document.addEventListener('pointermove', function (e) {
        document.querySelectorAll('.hr-ima').forEach(function (b) { var r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
          if (Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40) { b.classList.add('perto'); b.style.transform = 'translate(' + dx * .2 + 'px,' + dy * .25 + 'px)'; }
          else if (b.classList.contains('perto')) { b.classList.remove('perto'); b.style.transform = ''; } });
      }, { passive: true });
    }
    document.addEventListener('click', function (e) { var bs = e.target.closest && e.target.closest('.hr-busca'); document.querySelectorAll('.hr-busca.aberta').forEach(function (x) { var i = x.querySelector('input'); if (x !== bs && i && !i.value) x.classList.remove('aberta'); });
      if (bs && !bs.classList.contains('aberta')) { bs.classList.add('aberta'); var i = bs.querySelector('input'); setTimeout(function () { if (i) i.focus({ preventScroll: true }); }, 350); } });
    addEventListener('resize', function () { pilulas(document); });
  }
  function origem(menu, botao) { var r = botao.getBoundingClientRect(), m = menu.getBoundingClientRect(); menu.style.transformOrigin = (r.left + r.width / 2 - m.left) + 'px ' + (r.top + r.height / 2 - m.top) + 'px'; }
  function barra(b, promessa) {
    if (b.dataset.ocupado) return Promise.resolve(); b.dataset.ocupado = 1; b.classList.add('hr-vira-barra', 'barra');
    var en = document.createElement('span'); en.className = 'hr-enche'; b.appendChild(en);
    var an = en.animate([{ width: '0%' }, { width: '70%', offset: .6 }, { width: '92%' }], { duration: 2500, easing: 'ease-out', fill: 'forwards' });
    return Promise.resolve(promessa).then(function (v) { an.cancel(); en.style.width = '100%'; return v; }).finally(function () {
      setTimeout(function () { en.remove(); b.classList.remove('barra'); delete b.dataset.ocupado; }, 250); });
  }
  function iniciar(raiz) { ligar(); pilulas(raiz); fotos(raiz); }
  window.HRMicro = { iniciar: iniciar, pilulas: pilulas, origem: origem, barra: barra };
  if (document.readyState !== 'loading') iniciar(document); else document.addEventListener('DOMContentLoaded', function () { iniciar(document); });
})();
