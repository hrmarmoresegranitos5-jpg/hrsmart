// Servidor do programa de uma loja (lojas.js), sem o Electron, para teste/loja-barao.py. Antes: LOJA=barao node preparar.js. Uso: node teste/liga-loja.js pasta porta. Pelo teclado: "zerar" e "dias N" (adianta o relógio)
const path = require('path'), { iniciar, ipsDaRede } = require('../servidor'), { abrirLicenca } = require('../licenca'), pronta = require('../loja-pronta.json');
let mais = 0; const lic = abrirLicenca(process.argv[2], { direto: pronta.dias, agora: () => Date.now() + mais, busca: () => Promise.reject(new Error('sem internet')) });
iniciar({ pastaDados: process.argv[2], pastaApp: path.join(__dirname, '../app'), pastaVendor: path.join(__dirname, '../vendor'), porta: +process.argv[3] || 18190, licenca: lic, pronta }).then(s => {
  console.log(JSON.stringify({ porta: s.porta(), ip: ipsDaRede()[0].ip }));
  process.stdin.on('data', d => { const t = String(d).trim(); if (t === 'zerar') s.zerar(); if (t === 'exemplo') s.virarExemplo(); if (t.startsWith('dias ')) mais = +t.slice(5) * 864e5; console.log(JSON.stringify(lic.resumo())); });
});
