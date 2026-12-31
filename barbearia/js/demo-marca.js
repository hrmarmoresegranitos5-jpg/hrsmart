// Demonstração da barbearia com a cara de quem vai ver: ?demo&loja=Nome da barbearia&cor=5b8dc9 (sem nome = Barbearia Modelo).
// ?demo&marca=bittencourtt mantém a apresentação da Bittencourtt. Fora da demonstração este arquivo não faz nada.
(function () {
  var q = new URLSearchParams(location.search); if (!q.has('demo')) return;
  var b = q.get('b') || '';
  if (q.get('marca') === 'bittencourtt' || b === 'bittencourtt') { window.DemoMarca = { bitt: true, bid: 'bittencourtt', nome: 'Bittencourtt Barbershop', cidade: 'Pilão Arcado - BA', logo: 'img/logo.png', dono: 'Hugo Bittencourtt', qs: '&marca=bittencourtt', troca: function (o) { return o; } }; return; }
  var nome = (q.get('loja') || '').replace(/[<>"'`&\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  if (!nome && /^modelo-/.test(b)) nome = b.slice(7).split('-').map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join(' ');
  nome = nome || 'Barbearia Modelo';
  var slug = nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loja';
  var cor = /^[0-9a-f]{6}$/i.test(q.get('cor') || '') ? '#' + q.get('cor') : '#5b8dc9';
  var ps = nome.split(' ').filter(function (p) { return !/^(barbearia|barbershop|barber|shop|studio|estudio|estúdio|salao|salão|do|da|de|dos|das|e|a|o)$/i.test(p); }); if (!ps.length) ps = nome.split(' ');
  var ini = (ps.length > 1 ? ps[0][0] + ps[1][0] : ps[0].slice(0, 1)).toUpperCase();
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><circle cx="160" cy="160" r="160" fill="#15171b"/><circle cx="160" cy="160" r="142" fill="none" stroke="' + cor + '" stroke-width="7"/><text x="160" y="' + (ini.length > 1 ? 204 : 214) + '" text-anchor="middle" font-family="Oswald,Arial Narrow,Arial,sans-serif" font-weight="700" font-size="' + (ini.length > 1 ? 124 : 152) + '" fill="#f4f4f4">' + ini + '</text></svg>';
  var de = [[/Hugo Bittencourtt/g, 'Rafael Souza'], [/Cassio Bittencourtt/g, 'Diego Alves'], [/Breno Borges/g, 'Lucas Lima'], [/\bHugo\b/g, 'Rafael'], [/\bCassio\b/g, 'Diego'], [/\bBreno\b/g, 'Lucas'], [/breno/g, 'lucas']];
  var cara = window.HRCara && !b ? window.HRCara : null; if (cara) cor = cara.cor;
  window.DemoMarca = { bitt: false, bid: 'modelo-' + slug, nome: nome, cidade: 'Sua cidade', cor: cor, logo: cara ? cara.logo : 'data:image/svg+xml,' + encodeURIComponent(svg), dono: 'Rafael Souza', qs: q.get('loja') ? '&loja=' + encodeURIComponent(nome) + (q.get('cor') ? '&cor=' + cor.slice(1) : '') : '',
    troca: function (o) { var s = JSON.stringify(o); de.forEach(function (t) { s = s.replace(t[0], t[1]); }); return JSON.parse(s); } };
})();
