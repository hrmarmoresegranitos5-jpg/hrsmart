/* Entre o app.js e o resto: na versão instalada nada pode dizer que aconteceu o que ainda depende do equipamento ou do banco. */
(function () {
  'use strict';
  const Q = window.PROV, E = window.EXTRA, TX = [[/A internet foi religada\./g, 'Falta religar no equipamento.'], [/ foi religado\./g, ' pagou. Falta religar no equipamento.'], [/clientes avisados/g, 'clientes sem internet'], [/cliente avisados/g, 'cliente sem internet'], [/<br>Baixa automática/g, ''], [/Modelo de exemplo\. O texto final é o do advogado do provedor\./g, 'Peça para o seu advogado conferir este texto.'], [/A sua cópia está no aplicativo\./g, 'Fica na ficha do cliente.'], [/As cobranças voltaram ao exemplo\./g, 'As cobranças saem sem o Pix.'], [/A chave fica só neste aparelho\. A baixa automática precisa do banco e é ligada na instalação\./g, 'Vale para toda a equipe. O pagamento não entra sozinho: confira no banco e toque em Receber.'], [/Pode chegar todo dia no seu WhatsApp, na hora que você escolher\./g, 'Copie e mande para quem precisa.'], [/Sai no papel e não fica guardado\./g, 'Fica no cadastro, e só quem cobra vê.'], [/<button[^>]*data-a="cpfex"[\s\S]*?<\/button>/g, ''], [/Coloque a sua chave e as cobranças saem com o Pix copia e cola de verdade\./g, 'Coloque a sua chave e as cobranças saem com o Pix copia e cola.'], [/volta quando ele pagar/g, 'pode voltar quando ele pagar']];
  const limpa = window.PROVR_LIMPA = t => typeof t === 'string' ? TX.reduce((s, [a, b]) => s.replace(a, b), t) : t;
  const ab = Q.abre; Q.abre = (t, h) => ab(t, limpa(h)); const m = window.HRAviso?.mostra; if (m) HRAviso.mostra = o => m.call(HRAviso, { ...o, titulo: limpa(o.titulo), texto: limpa(o.texto) });
  E.depois = () => { }; E.tour = () => []; E.vivo = () => '';
  let qr; E.qr = async t => { qr = qr || await import('../qr.js?v=5'); return qr.qrSvg(t, { margem: 1 }); };
  Q.U.tec = window.PROVR_BASE.eu.tec || Q.B.tecs[0] || '';
})();
