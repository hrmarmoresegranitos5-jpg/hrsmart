// Abertura: espera saber a marca da barbearia (cache do último acesso ou os dados chegando) e só então anima.
// Nunca mostra logo genérica: sem logo do cliente, usa as iniciais do nome.
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, comecou = false, foi = false, t0 = Date.now();
  function sai() { if (foi) return; foi = true; el.classList.add('sai'); setTimeout(function () { el.remove(); }, 650); }
  function comeca() { if (comecou || foi) return; comecou = true; el.classList.add('vai'); setTimeout(sai, reduz ? 700 : 2500); }
  function iniciais(n) { var p = String(n || '').replace(/barbearia|barbershop|barber|studio/ig, '').trim().split(/\s+/).filter(Boolean); return ((p[0] || 'B')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }
  window.introMarca = function (m) {
    if (!m || !el.isConnected || foi) return;
    var p = String(m.nome || 'Barbearia').trim().split(/\s+/), sub = '';
    if (p.length > 1 && /^(barbershop|barbearia|barber|studio|salão|salao)$/i.test(p[p.length - 1])) sub = p.pop();
    el.querySelector('.nome').textContent = p.join(' ');
    el.querySelector('.sub').textContent = sub;
    el.querySelector('.itag').textContent = m.cidade || '';
    el.setAttribute('aria-label', m.nome || 'Abertura');
    var img = el.querySelector('.logo img'), mono = el.querySelector('.imono');
    mono.textContent = iniciais(m.nome);
    if (m.logo) {
      var pre = new Image();
      pre.onload = function () { img.src = m.logo; img.hidden = false; mono.textContent = ''; comeca(); };
      pre.onerror = function () { img.hidden = true; comeca(); };
      pre.src = m.logo;
      setTimeout(comeca, 900); // logo lenta: não segura a abertura
    } else { img.hidden = true; comeca(); }
  };
  el.addEventListener('click', function () { comecou ? sai() : (comeca(), setTimeout(sai, 300)); });
  try {
    var demo = /[?&]demo\b/.test(location.search);
    var dom = (location.hostname.match(/^([a-z0-9-]+)\.hrsmart\.app\.br$/) || [])[1];
    var b = (location.search.match(/[?&]b=([^&]+)/) || [])[1] || (dom && dom !== 'www' ? dom : '');
    var cache = JSON.parse(localStorage.getItem(b ? 'bb_marca_' + b : 'bb_marca') || 'null');
    if (demo && !b) cache = { nome: 'Bittencourtt Barbershop', cidade: 'Pilão Arcado · BA', logo: 'img/logo.png' };
    if (cache) window.introMarca(cache);
  } catch (e) {}
  // primeira vez neste aparelho: espera os dados da barbearia chegarem (até 2,2 s); sem dados, sai sem mostrar marca nenhuma
  setTimeout(function () { if (!comecou) sai(); }, 2200);
})();
