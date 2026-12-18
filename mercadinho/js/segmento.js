// Padaria ou mercadinho? Troca nome, ícone e manifest ANTES de o celular oferecer "Instalar app",
// pra padaria instalar como "Padaria" com o croissant (e não "Mercadinho" com o carrinho).
// Sabe pela URL (?tipo=padaria / ?app=padaria) ou pelo que o app gravou depois do login (mc_segmento).
(function () {
  try {
    var q = location.search, dono = /\/dono\//.test(location.pathname);
    var pad = /[?&](tipo|app)=padaria\b/.test(q) || localStorage.getItem('mc_segmento') === 'padaria';
    if (!pad) return;
    var raiz = dono ? '../' : '';
    var m = document.querySelector('link[rel="manifest"]'); if (m) m.setAttribute('href', 'manifest-padaria.json');
    var t = document.querySelector('link[rel="apple-touch-icon"]'); if (t) t.setAttribute('href', raiz + 'icons/padaria-192.png');
    var f = document.querySelector('link[rel="icon"]'); if (f) f.setAttribute('href', raiz + 'icons/padaria-192.png');
    var a = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (a) a.setAttribute('content', dono ? 'Minha padaria' : 'Padaria');
    document.title = dono ? 'App do dono · Padaria' : 'Padaria · HR Smart';
  } catch (e) {}
})();
