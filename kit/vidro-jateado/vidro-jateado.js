/* Vidro jateado HR (princípio 59). HRVidroJateado.aplicar({ cor, transp: 30|50|70, modo: 'vidro'|'logo'|'liso', logo }) */
(function () {
  'use strict';
  var h = document.documentElement;
  window.HRVidroJateado = {
    padrao: { modo: 'vidro', transp: 50 },
    aplicar: function (o) {
      o = o || {};
      var modo = o.modo || 'vidro', t = [30, 50, 70].indexOf(+o.transp) >= 0 ? +o.transp : 50, logo = /^(data:image\/|https:|\.{0,2}\/)/.test(o.logo || '') ? o.logo : '';
      h.classList.toggle('vj', modo !== 'liso'); h.classList.toggle('vj-logo', modo === 'logo' && !!logo);
      h.style.setProperty('--vj-op', (100 - t) + '%');
      if (/^#[0-9a-f]{6}$/i.test(o.cor || '')) h.style.setProperty('--vj-cor', o.cor);
      h.style.setProperty('--vj-logo', logo ? 'url("' + logo.replace(/["\\\n]/g, '') + '")' : 'none');
    }
  };
})();
