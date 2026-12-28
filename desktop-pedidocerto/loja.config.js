// electron-builder para o instalador de uma loja (ver lojas.js): LOJA=barao
const b = require('./package.json').build, L = require('./lojas')[process.env.LOJA];
module.exports = { ...b, appId: 'com.hrsmart.pedidocerto.' + process.env.LOJA, productName: L.programa, extraMetadata: { name: 'hrsmart-' + process.env.LOJA, productName: L.programa },
  files: [...b.files, 'loja-pronta.json'], win: { ...b.win, artifactName: L.arquivo + '-Instalador.${ext}' }, nsis: { ...b.nsis, shortcutName: L.programa } };
