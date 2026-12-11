// Abertura animada: aparece ao abrir o sistema, some sozinha (~3,4 s) ou com um toque.
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  // Nome e logo de cada barbearia (guardados do último acesso); a demonstração usa a Bittencourtt
  window.introMarca = function (m) {
    if (!m || !el.isConnected) return;
    var p = String(m.nome || 'Barbearia').trim().split(/\s+/), sub = '';
    if (p.length > 1 && /^(barbershop|barbearia|barber|studio|salão|salao)$/i.test(p[p.length - 1])) sub = p.pop();
    el.querySelector('.nome').textContent = p.join(' ');
    el.querySelector('.sub').textContent = sub;
    el.querySelector('.itag').textContent = m.cidade || '';
    if (m.logo) el.querySelector('.logo img').src = m.logo;
    el.setAttribute('aria-label', m.nome || 'Abertura');
  };
  try {
    var demo = /[?&]demo\b/.test(location.search) || sessionStorage.getItem('bb_modo') === 'demo';
    var b = (location.search.match(/[?&]b=([^&]+)/) || [])[1];
    var cache = JSON.parse(localStorage.getItem(b ? 'bb_marca_' + b : 'bb_marca') || 'null');
    if (demo && !b) cache = { nome: 'Bittencourtt Barbershop', cidade: 'Pilão Arcado · BA', logo: 'img/logo.png' };
    if (cache) window.introMarca(cache);
  } catch (e) {}
  // fios de cabelo caindo atrás da tesoura
  var corte = el.querySelector('.corte');
  for (var i = 0; i < 14; i++) {
    var f = document.createElement('i'); f.className = 'fio';
    f.style.left = (8 + i * 6.3) + '%'; f.style.animationDelay = (1.2 + i * 0.065) + 's';
    f.style.background = i % 3 ? '#c9a35b' : '#f3ead7'; f.style.height = (6 + (i * 7) % 8) + 'px';
    corte.appendChild(f);
  }
  var po = el.querySelector('.poeira');
  for (var j = 0; po && j < 26; j++) {
    var d = document.createElement('i'), sz = 1.5 + (j * 37 % 30) / 10;
    d.style.left = (j * 3.9 + (j % 5) * 2) % 100 + '%'; d.style.width = d.style.height = sz + 'px';
    d.style.animationDuration = (5 + (j * 13 % 50) / 10) + 's'; d.style.animationDelay = (-(j * 0.37) % 5) + 's';
    d.style.setProperty('--dx', ((j % 7) - 3) * 12 + 'px'); po.appendChild(d);
  }
  var tempo = matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 3400, foi = false;
  function sai() { if (foi) return; foi = true; el.classList.add('sai'); setTimeout(function () { el.remove(); }, 750); }
  el.addEventListener('click', sai);
  setTimeout(sai, tempo);
})();
