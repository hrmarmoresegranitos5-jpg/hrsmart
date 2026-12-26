// Liga o servidor da loja sem o Electron, para a noite simulada (pedidocerto-worker/teste/noite.py com NOTEBOOK=pasta do programa). Uso: node teste/liga.js [porta]
const fs = require('fs'), os = require('os'), path = require('path'), { iniciar, ipsDaRede } = require('../servidor');
(async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-noite-')); fs.writeFileSync(path.join(pasta, 'comeco.json'), JSON.stringify({ nome: 'Bar da Noite', pin: '1234', ramo: 'bar' }));
  const s = await iniciar({ pastaDados: pasta, pastaApp: path.join(__dirname, '../app'), pastaVendor: path.join(__dirname, '../vendor'), porta: Number(process.argv[2]) || 18090 });
  console.log(JSON.stringify({ porta: s.porta(), chave: s.chave(), ip: ipsDaRede()[0].ip }));
})();
