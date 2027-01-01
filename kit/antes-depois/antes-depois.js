/* Antes e depois HR (Biblioteca 328).
   No HTML:  <figure class="hr-ad" data-exemplo><img src="antes.jpg" alt="Cozinha antes da pedra"><img src="depois.jpg" alt="Cozinha com granito preto"><figcaption>Cozinha em granito preto</figcaption></figure>
   A 1ª foto é o antes. Liga sozinho ao abrir a página; depois de trocar o conteúdo da tela, chame HRAntesDepois.liga(onde).
   Ou monte pelo código:  onde.append(HRAntesDepois.cria({ antes, depois, altAntes, altDepois, legenda, exemplo }))
   data-forma="1/1" fixa o recorte (sem isso, usa o da foto do depois). data-nomes="Hoje|Projeto" troca os nomes. data-exemplo avisa "Imagem de exemplo".
   Regras: as duas fotos do MESMO lugar, ângulo e distância; só foto verdadeira do serviço (desenho ou montagem leva data-exemplo); pessoa na foto só com a autorização dela. */
(function () {
  'use strict';
  var SETAS = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></i>', CALMO = matchMedia('(prefers-reduced-motion:reduce)');
  var olho = 'IntersectionObserver' in window ? new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { olho.unobserve(e.target); if (e.target._chama) e.target._chama(); } }); }, { threshold: .6 }) : null;
  function monta(f) {
    var fotos = f.querySelectorAll(':scope>img'); if (f._ad || fotos.length < 2) return; f._ad = true;
    var a = fotos[0], d = fotos[1], n = (f.dataset.nomes || 'Antes|Depois').split('|'), q = document.createElement('div'), h = document.createElement('div'), x = 50, mexeu = false, pronto = 0;
    q.className = 'hr-ad-q'; f.insertBefore(q, a); a.classList.add('ad-a'); a.draggable = d.draggable = false; q.append(d, a);
    function rotulo(c, t, alvo) { var b = document.createElement('button'), s = document.createElement('span'); b.type = 'button'; b.className = c; s.textContent = t; b.append(s); b.setAttribute('aria-label', 'Ver só ' + t.toLowerCase()); b.onclick = function () { vai(x === alvo ? 50 : alvo, true); }; q.append(b); return b; }
    h.className = 'ad-h'; h.tabIndex = 0; h.innerHTML = SETAS; [['role', 'slider'], ['aria-label', 'Comparar ' + n[0].toLowerCase() + ' e ' + n[1].toLowerCase()], ['aria-valuemin', 0], ['aria-valuemax', 100]].forEach(function (p) { h.setAttribute(p[0], p[1]); }); q.append(h);
    var ba = rotulo('ad-ba', n[0], 100), bd = rotulo('ad-bd', n[1], 0);
    if (f.dataset.exemplo !== undefined) { var ex = document.createElement('span'); ex.className = 'ad-ex'; ex.textContent = f.dataset.exemplo || 'Imagem de exemplo'; q.append(ex); }
    function vai(v, suave) {
      x = Math.max(0, Math.min(100, v)); mexeu = true; q.classList.remove('chama'); q.classList.toggle('anda', !!suave); q.style.setProperty('--x', x + '%');
      h.setAttribute('aria-valuenow', Math.round(x)); h.setAttribute('aria-valuetext', x >= 99 ? 'Só ' + n[0].toLowerCase() : x <= 1 ? 'Só ' + n[1].toLowerCase() : Math.round(x) + '% ' + n[0].toLowerCase());
      var w = q.clientWidth, p = w * x / 100; ba.classList.toggle('some', w > 0 && x < 100 && p < ba.offsetWidth - 4); bd.classList.toggle('some', w > 0 && x > 0 && w - p < bd.offsetWidth - 4);
    }
    vai(50); mexeu = false;
    // o dedo para o lado mexe na barra; para cima e para baixo a página rola (touch-action: pan-y)
    q.addEventListener('pointerdown', function (e) {
      if (e.button || e.target.closest('button') || !q.classList.contains('ok')) return; var r = q.getBoundingClientRect(), pega = !!e.target.closest('.ad-h'), x0 = e.clientX, desvio = pega ? e.clientX - r.left - r.width * x / 100 : 0, andou = false, id = e.pointerId;
      if (e.pointerType === 'mouse') e.preventDefault(); h.focus({ preventScroll: true, focusVisible: false }); q.classList.add('pega');
      function move(m) { if (m.pointerId !== id) return; if (!andou && Math.abs(m.clientX - x0) < 4) return; if (!andou) { andou = true; try { q.setPointerCapture(id); } catch (_) { } } vai((m.clientX - r.left - desvio) / r.width * 100); }
      function fim(m) { if (m.pointerId !== id) return; q.classList.remove('pega'); q.removeEventListener('pointermove', move); q.removeEventListener('pointerup', fim); q.removeEventListener('pointercancel', fim); if (m.type === 'pointerup' && !andou && !pega) vai((m.clientX - r.left) / r.width * 100, true); }
      q.addEventListener('pointermove', move); q.addEventListener('pointerup', fim); q.addEventListener('pointercancel', fim);
    });
    // não deixa o gesto de trocar de tela (kit/gestos) roubar o arrasto
    ['touchstart', 'touchmove'].forEach(function (t) { q.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    h.addEventListener('keydown', function (e) { var k = { ArrowLeft: x - 5, ArrowDown: x - 5, ArrowRight: x + 5, ArrowUp: x + 5, PageDown: x - 20, PageUp: x + 20, Home: 0, End: 100 }[e.key]; if (k === undefined) return; e.preventDefault(); vai(k); });
    q._chama = function () { if (mexeu || CALMO.matches || !q.classList.contains('ok')) return; q.classList.add('chama'); q.querySelector('.ad-h').addEventListener('animationend', function () { q.classList.remove('chama'); }, { once: true }); };
    function certo() { if (++pronto < 2) return; if (f.dataset.forma) q.style.setProperty('--ad-forma', f.dataset.forma); else q.style.setProperty('--ad-forma', d.naturalWidth + '/' + d.naturalHeight); q.classList.add('ok'); if (olho) olho.observe(q); }
    function falhou(i) { var boa = i === a ? d : a; q.remove(); boa.className = ''; if (boa._ruim) { i.replaceWith(); var p = document.createElement('p'); p.className = 'ad-falta'; p.textContent = 'As fotos não abriram. Confira a internet.'; f.prepend(p); return; } f.prepend(boa); }
    [a, d].forEach(function (i) { var bom = function () { i.naturalWidth ? certo() : ruim(); }, ruim = function () { i._ruim = true; falhou(i); }; if (i.complete && i.src) bom(); else { i.addEventListener('load', bom, { once: true }); i.addEventListener('error', ruim, { once: true }); } });
  }
  function liga(onde) { onde = onde || document; if (onde.matches && onde.matches('.hr-ad')) monta(onde); onde.querySelectorAll('.hr-ad').forEach(monta); }
  function cria(o) {
    var f = document.createElement('figure'); f.className = 'hr-ad'; if (o.exemplo) f.dataset.exemplo = ''; if (o.forma) f.dataset.forma = o.forma; if (o.nomes) f.dataset.nomes = o.nomes;
    [[o.antes, o.altAntes || 'Antes'], [o.depois, o.altDepois || 'Depois']].forEach(function (p) { var i = new Image(); i.alt = p[1]; i.src = p[0]; f.append(i); });
    if (o.legenda) { var c = document.createElement('figcaption'); c.textContent = o.legenda; f.append(c); } monta(f); return f;
  }
  window.HRAntesDepois = { liga: liga, cria: cria };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { liga(); }); else liga();
})();
