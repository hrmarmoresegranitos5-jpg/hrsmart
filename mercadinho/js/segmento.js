// Padaria ou mercadinho? Troca nome, ícone e manifest ANTES de o celular oferecer "Instalar app",
// pra padaria instalar como "Padaria" com o pão (e não "Mercadinho" com a cesta).
// Sabe pela URL (?tipo=padaria / ?app=padaria) ou pelo que o app gravou depois do login (mc_segmento).
(function () {
  try {
    var q = location.search, dono = /\/dono\//.test(location.pathname);
    var pad = /[?&](tipo|app)=padaria\b/.test(q) || localStorage.getItem('mc_segmento') === 'padaria';
    if (!pad) return;
    var ic = dono ? '../../kit/marca/apps/dono' : '../kit/marca/apps/padaria';
    var m = document.querySelector('link[rel="manifest"]'); if (m) m.setAttribute('href', 'manifest-padaria.json?v=2');
    var t = document.querySelector('link[rel="apple-touch-icon"]'); if (t) t.setAttribute('href', ic + '-180.png');
    var f = document.querySelector('link[rel="icon"]'); if (f) f.setAttribute('href', ic + '-192.png');
    var a = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (a) a.setAttribute('content', dono ? 'Minha padaria' : 'Padaria');
    document.title = dono ? 'App do dono · Padaria' : 'Padaria · HR Smart';
  } catch (e) {}
})();
