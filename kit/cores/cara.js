/* Demonstração com a cara do cliente: o Sexta-feira (sexta/js/cara.js) guarda NESTE aparelho a logo e as cores, e a demonstração abre com elas.
   Só vale com ?demo&cara=1&loja=<mesmo nome>. Sem isso não faz nada, e nunca mexe em sistema de verdade.
   window.HRCara = { nome, logo, cor, amb, em, loja: {campos para o cadastro da loja} } */
(function () {
  var q = new URLSearchParams(location.search); if (!q.has('demo') || !q.has('cara')) return;
  try {
    var c = JSON.parse(localStorage.getItem('hr_cara') || 'null'), hex = /^#[0-9a-f]{6}$/i;
    if (!c || c.nome !== q.get('loja') || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(c.logo || '') || !hex.test(c.cor) || Date.now() - c.em > 30 * 864e5) return;
    var amb = hex.test(c.amb) ? c.amb : c.cor;
    window.HRCara = { nome: c.nome, logo: c.logo, cor: c.cor, amb: amb, em: c.em, loja: { nome: c.nome, logo: c.logo, cor: c.cor, cores: [c.cor], amb: amb } };
  } catch (e) { }
})();
