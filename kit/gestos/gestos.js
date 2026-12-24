/* Gestos HR — kit/gestos (Biblioteca 307). Ícones que fazem o próprio gesto, folha que desce ao fechar, número que conta e tela que nasce do botão.
   HRGestos.icones.agenda → <svg>. HRGestos.toca(elemento) → repete o gesto. HRGestos.despede(folha) → anima a saída. HRGestos.conta(raiz) → conta os .dd. Sem dependências. */
(function () {
  var S = function (k, p) { return '<svg class="gi gi-' + k + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var icones = {
    hoje: S('hoje', '<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path class="a" d="M10 20v-6h4v6"/>'),
    agenda: S('agenda', '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17"/><path class="a" d="M8 3v4M16 3v4"/><path class="t" pathLength="1" d="M8.500 15l2.300 2.200 4.700-4.400"/>'),
    clientes: S('clientes', '<g class="a"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6"/></g><path class="b" d="M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>'),
    caixa: S('caixa', '<path d="M5.500 6.500h13A2.500 2.500 0 0 1 21 9v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17V7.200A2.200 2.200 0 0 1 5.200 5H17"/><path class="a" d="M21 11h-4a2 2 0 0 0 0 4h4"/>'),
    mais: S('mais', '<path class="a" d="M4 7h16"/><path class="b" d="M4 12h16"/><path class="c" d="M4 17h10"/>'),
    servicos: S('servicos', '<path d="M8 21v-8.500C8 6 9.500 3 12 3s4 3 4 9.500V21"/><path class="t" pathLength="1" d="M8 13c1.200-1.300 2.500-2 4-2s2.800.7 4 2"/>'),
    cilios: S('cilios', '<path class="s" d="M4 6.500C6.500 4 10 3 13.500 3.400c2.500.3 4.700 1.200 6.500 2.700"/><g class="a"><path d="M3 15c2.200-3.300 5.300-5 9-5s6.800 1.700 9 5"/><path d="M6 12l-1.600-2M9.700 10.400L9 8M14.300 10.400L15 8M18 12l1.600-2"/></g><path d="M3 15c2.200 2.700 5.300 4 9 4s6.800-1.300 9-4"/><circle cx="12" cy="14.500" r="2.300"/>'),
    atendente: S('atendente', '<path class="a" d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500V15a1.500 1.500 0 0 1-1.500 1.500h-7L7.500 20v-3.500H5A1.500 1.500 0 0 1 3.500 15V6.500A1.500 1.500 0 0 1 5 5z"/><path class="t" pathLength="1" d="M8.300 10.800l2.500 2.200L15.700 8.500"/>'),
    galeria: S('galeria', '<rect x="3.500" y="4" width="17" height="16" rx="2.500"/><circle class="a" cx="9" cy="9.500" r="1.600"/><path class="t" pathLength="1" d="M4 17l5-4.500 3.500 3L16 12l4.500 4.500"/>'),
    materiais: S('materiais', '<g class="a"><path d="M9 9V4h6v5M7.500 9h9a1.500 1.500 0 0 1 1.500 1.500V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8.500A1.500 1.500 0 0 1 7.500 9z"/><path class="b" d="M6 15c2-1.200 4 1.200 6 0s4 1.200 6 0"/></g>'),
    receber: S('receber', '<circle cx="12" cy="12" r="8.500"/><path class="a" d="M12 12V7"/><path class="b" d="M12 12l3.200 2"/>'),
    numeros: S('numeros', '<path class="a" d="M5 20v-7"/><path class="b" d="M12 20V5"/><path class="c" d="M19 20V10"/>'),
    suporte: S('suporte', '<path d="M5.500 5h13A1.500 1.500 0 0 1 20 6.500v8a1.500 1.500 0 0 1-1.500 1.500H12l-4.500 3.500V16h-2A1.500 1.500 0 0 1 4 14.500v-8A1.500 1.500 0 0 1 5.500 5z"/><path class="a" d="M12 8v5M9.500 10.500h5"/>'),
    ajustes: S('ajustes', '<path d="M4 7h16M4 17h16"/><circle class="a" cx="15" cy="7" r="2.300"/><circle class="b" cx="9" cy="17" r="2.300"/>'),
    divulgar: S('divulgar', '<g class="a"><path d="M4 10v4a1 1 0 0 0 1 1h2.500l7.500 4V5L7.500 9H5a1 1 0 0 0-1 1z"/><path d="M8 15.500l1.200 4"/></g><path class="b" d="M18 9.500a3.600 3.600 0 0 1 0 5"/><path class="c" d="M20 6.800a7.500 7.500 0 0 1 0 10.400"/>'),
    link: S('link', '<path class="a" d="M10.500 13.500a4 4 0 0 0 5.700 0l2.600-2.600a4 4 0 0 0-5.700-5.700l-1.100 1.100"/><path class="b" d="M13.500 10.500a4 4 0 0 0-5.700 0l-2.600 2.600a4 4 0 0 0 5.700 5.700l1.100-1.100"/>'),
    placa: S('placa', '<rect class="a" x="4" y="4" width="6" height="6" rx="1.200"/><rect class="b" x="14" y="4" width="6" height="6" rx="1.200"/><rect class="c" x="4" y="14" width="6" height="6" rx="1.200"/><path class="d" d="M14 14h2.500v2.500M20 14v2M14 20h2M20 19v1h-1"/>'),
    olho: S('olho', '<g class="a"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></g>')
  };
  var calmo = function () { return matchMedia('(prefers-reduced-motion:reduce)').matches; };
  function toca(e) { if (!e || calmo()) return; e.classList.remove('gesto'); void e.offsetWidth; e.classList.add('gesto'); }
  // a folha continua na tela só para descer: sem ids, sem toque e fora do leitor de tela
  function despede(fl) {
    if (!fl || calmo()) return; var g = document.createElement('div'), t = fl.style.transform; g.className = 'hr-saindo'; g.inert = true; g.setAttribute('aria-hidden', 'true');
    fl.querySelectorAll('[id],[name],[data-a]').forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('name'); e.removeAttribute('data-a'); }); fl.removeAttribute('role'); g.append(fl); document.body.append(g);
    fl.style.animation = 'none'; fl.style.transition = 'none'; fl.style.transform = t || 'none'; void fl.offsetWidth; fl.style.transition = 'transform .24s cubic-bezier(.4,0,.8,.4)'; fl.style.transform = 'translateY(105%)'; g.classList.add('vai'); setTimeout(function () { g.remove(); }, 260);
  }
  function conta(raiz) {
    if (calmo()) return; raiz.querySelectorAll('.dd').forEach(function (e) {
      var fim = e.textContent, m = fim.match(/^(\D*)([\d.]+)(,\d+)?(\D*)$/); if (!m || e.children.length) return; var n = parseFloat(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3].slice(1) : '')), t0 = performance.now(), c = m[3] ? m[3].length - 1 : 0; if (!(n > 0)) return;
      (function passo(t) { if (!e.isConnected) return; var p = Math.min(1, Math.max(0, (t - t0) / 520)); e.textContent = p < 1 ? m[1] + (n * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + m[4] : fim; if (p < 1) requestAnimationFrame(passo); })(t0);
    });
  }
  // arrastar a folha pelo topo para fechar, como no iPhone
  var A = null;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,a'); if (b && b.querySelector('.gi')) toca(b);
    var h = e.target.closest && e.target.closest('.fl>header'); if (h && !b && e.pointerType !== 'mouse') A = { fl: h.parentElement, y: e.clientY, t: performance.now(), d: 0 };
  }, true);
  document.addEventListener('pointermove', function (e) { if (!A) return; A.d = Math.max(0, e.clientY - A.y); A.fl.style.animation = 'none'; A.fl.style.transition = 'none'; A.fl.style.transform = 'translateY(' + A.d + 'px)'; }, { passive: true });
  function solta(e) { if (!A) return; var a = A, v = a.d / Math.max(1, performance.now() - a.t); A = null; if (!a.d) return; if (e.type === 'pointerup' && (a.d > 130 || (a.d > 50 && v > .7))) { var x = a.fl.querySelector('header [data-a=fecha]'); if (x) return x.click(); } a.fl.style.transition = 'transform .3s cubic-bezier(.3,1.35,.5,1)'; a.fl.style.transform = 'none'; }
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  window.HRGestos = { icones: icones, toca: toca, despede: despede, conta: conta, calmo: calmo };
})();
