// Abertura animada: aparece ao abrir o sistema, some sozinha (~3,4 s) ou com um toque.
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  // fios de cabelo caindo atrás da tesoura
  var corte = el.querySelector('.corte');
  for (var i = 0; i < 14; i++) {
    var f = document.createElement('i'); f.className = 'fio';
    f.style.left = (8 + i * 6.3) + '%'; f.style.animationDelay = (1.2 + i * 0.065) + 's';
    f.style.background = i % 3 ? '#c9a35b' : '#f3ead7'; f.style.height = (6 + (i * 7) % 8) + 'px';
    corte.appendChild(f);
  }
  var tempo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 3400, foi = false;
  function sai() { if (foi) return; foi = true; el.classList.add('sai'); setTimeout(function () { el.remove(); }, 750); }
  el.addEventListener('click', sai);
  setTimeout(sai, tempo);
})();
