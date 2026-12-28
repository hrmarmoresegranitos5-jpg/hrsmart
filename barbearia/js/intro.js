// Abertura: espera saber a marca da barbearia (cache do último acesso ou os dados chegando) e só então anima.
// Com logo do cliente: abertura dele. Sem logo (ou sem saber ainda): abertura da HR Smart.
(function () {
  var el = document.getElementById('intro'); if (!el) return;
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches, comecou = false, foi = false, t0 = Date.now();
  function sai() { if (foi) return; foi = true; el.classList.add('sai'); setTimeout(function () { el.remove(); }, 650); }
  function comeca() { if (comecou || foi) return; comecou = true; el.classList.add('vai'); setTimeout(sai, reduz ? 700 : 2500); }
  var HR = '<svg viewBox="-4 -4 244 158" class="hrsvg"><defs><linearGradient id="ihg" x1="0" y1="0" x2="236" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6C7BFF"/><stop offset=".4" stop-color="#6C7BFF"/><stop offset=".6" stop-color="#4FC3A1"/><stop offset="1" stop-color="#4FC3A1"/></linearGradient><mask id="ihm" maskUnits="userSpaceOnUse" x="-4" y="-4" width="244" height="158"><rect x="-4" y="-4" width="244" height="158" fill="#fff"/><path d="M46 108L162 47" stroke="#000" stroke-width="22" stroke-linecap="round"/><circle cx="46" cy="108" r="18" fill="#000"/><circle cx="162" cy="47" r="19.5" fill="#000"/></mask></defs><g fill="url(#ihg)" mask="url(#ihm)"><rect x="0" y="0" width="42" height="150" rx="4"/><path fill-rule="evenodd" d="M88 0H174A47 47 0 0 1 174 94H126V146Q126 150 122 150H88Q84 150 84 146V4Q84 0 88 0Z M162 26A21 21 0 1 0 162.01 26Z"/><path d="M146 94H188L236 150H192Z"/></g><path class="hl" pathLength="1" d="M46 108L162 47" stroke="url(#ihg)" stroke-width="11" stroke-linecap="round"/><circle cx="46" cy="108" r="12.5" fill="#6C7BFF"/><circle cx="162" cy="47" r="11.5" fill="none" stroke="#4FC3A1" stroke-width="8"/></svg>';
  // Sem logo do cliente: a abertura é da HR Smart (o nome da barbearia aparece embaixo)
  function introHR(m) {
    if (foi) return; el.classList.add('ehr');
    el.querySelector('.logo').innerHTML = HR;
    el.querySelector('.nome').innerHTML = 'HR <span>Smart</span>';
    el.querySelector('.sub').textContent = '';
    el.querySelector('.itag').textContent = m && m.nome ? m.nome + (m.cidade ? ' · ' + m.cidade : '') : 'Sistemas e automações';
    el.querySelector('.ihr').textContent = '';
    if (window.HRSom && !reduz && !comecou) HRSom.abre(1080); // a barrinha encaixa no R (intro.css: .6s + .6s)
    comeca();
  }
  window.introMarca = function (m) {
    if (!m || !el.isConnected || foi || comecou) return;
    // no sistema (não na página do cliente): a abertura é a da marca dele, com o som e a animação que ele escolheu
    if (window.HRAbertura && window.HRModelo && m.nome) {
      comecou = foi = true; var vez = .9; try { var h = new Date().toLocaleDateString('sv'); if (localStorage.getItem('bb_ab') === h && !/[?&]demo\b/.test(location.search)) vez = .6; localStorage.setItem('bb_ab', h); } catch (e) {}
      HRAbertura.mostra({ nome: m.nome, sub: m.cidade || '', logo: m.logo, cor: m.cor || '#c9a35b', amb: '#121110', som: m.som || HRModelo.som, anim: m.anim || HRModelo.anim }, { v: vez, dura: reduz ? 700 : vez === .9 ? 2400 : 1500 });
      el.remove(); return;
    }
    if (!m.logo) return introHR(m);
    var p = String(m.nome || 'Barbearia').trim().split(/\s+/), sub = '';
    if (p.length > 1 && /^(barbershop|barbearia|barber|studio|salão|salao)$/i.test(p[p.length - 1])) sub = p.pop();
    el.querySelector('.nome').textContent = p.join(' ');
    el.querySelector('.sub').textContent = sub;
    el.querySelector('.itag').textContent = m.cidade || '';
    el.setAttribute('aria-label', m.nome || 'Abertura');
    var img = el.querySelector('.logo img');
    var pre = new Image();
    pre.onload = function () { if (comecou) return; img.src = m.logo; img.hidden = false; comeca(); };
    pre.onerror = function () { introHR(m); };
    pre.src = m.logo;
    setTimeout(function () { if (!comecou) introHR(m); }, 1200); // logo não carregou a tempo: entra a da HR Smart
  };
  el.addEventListener('click', function () { comecou ? sai() : (comeca(), setTimeout(sai, 300)); });
  try {
    var demo = /[?&]demo\b/.test(location.search);
    var dom = (location.hostname.match(/^([a-z0-9-]+)\.hrsmart\.app\.br$/) || [])[1];
    var b = (location.search.match(/[?&]b=([^&]+)/) || [])[1] || (dom && dom !== 'www' ? dom : '');
    var cache = JSON.parse(localStorage.getItem(b ? 'bb_marca_' + b : 'bb_marca') || 'null');
    if (demo && !b) cache = window.DemoMarca ? { nome: DemoMarca.nome, cidade: DemoMarca.bitt ? 'Pilão Arcado · BA' : 'Demonstração', logo: DemoMarca.logo, cor: DemoMarca.cor } : null;
    if (cache) window.introMarca(cache);
  } catch (e) {}
  // primeira vez neste aparelho: espera os dados da barbearia (até 1,3 s); sem eles, abertura da HR Smart
  setTimeout(function () { if (!comecou) introHR(null); }, 1300);
})();
