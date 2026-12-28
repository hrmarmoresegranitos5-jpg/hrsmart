// Lojas com instalador próprio: o programa já abre com a marca, o cardápio e as mesas dela, separado do Pedido Certo comum
// (outra pasta de dados, outro atalho). Gerar: LOJA=barao npm run loja. Sem chave Pix, telefone ou senha aqui: o repositório é público.
'use strict';
const fs = require('fs'), path = require('path');
module.exports = {
  barao: { nome: 'Barão Chopp Bar', curto: 'Barão', arquivo: 'Barao-Chopp-Bar', programa: 'Barao Chopp Bar', codigo: 'BARAO', ramo: 'bar', dias: 15,
    marca: { cor: '#e0a030', logo: 'lojas/barao-logo.jpg', loja: { endereco: 'Avenida Rodolfo de Queiroz, ao lado do Posto Cidade', cidade: 'Pilão Arcado - BA', abre: '17:00', fecha: '02:00' } }, cardapio: 'barao-cardapio.js' },
};
// chamado por preparar.js: põe a marca dentro de app/ e escreve loja-pronta.json, que o main.js lê
module.exports.monta = function (id, raiz) {
  const arq = path.join(raiz, 'loja-pronta.json'), todas = path.join(raiz, 'lojas-prontas.json'); for (const f of [arq, todas]) fs.rmSync(f, { force: true });
  const L = module.exports[id], fotos = (i, app) => { const de = path.join(raiz, '..', 'pedidocerto', 'lojas'), para = path.join(app, 'lojas'); fs.mkdirSync(para, { recursive: true }); for (const f of fs.readdirSync(de)) if (f.startsWith(i + '-') && /\.(png|jpg)$/.test(f) && !/previa/.test(f)) fs.copyFileSync(path.join(de, f), path.join(para, f)); };
  // LOJA=todas (Microsoft Store): um programa só, com a marca do Pedido Certo; a loja digita o código dela na primeira tela e ele vira o programa dela
  if (id === 'todas') { const m = {}; for (const [k, x] of Object.entries(module.exports)) if (x && x.programa) { fotos(k, path.join(raiz, 'app')); m[x.codigo] = { id: k, codigo: x.codigo, nome: x.nome, curto: x.curto, ramo: x.ramo, dias: x.dias, marca: { ...x.marca, produtos: require(path.join(raiz, '..', 'pedidocerto', 'lojas', x.cardapio)) } }; } return fs.writeFileSync(todas, JSON.stringify(m)); }
  if (!id) return; if (!L || !L.programa) throw new Error('Loja sem instalador próprio: ' + id);
  const de = path.join(raiz, '..', 'pedidocerto', 'lojas'), app = path.join(raiz, 'app'), para = path.join(app, 'lojas'), ic = path.join(app, 'icons'); fs.mkdirSync(para, { recursive: true });
  for (const f of fs.readdirSync(de)) if (f.startsWith(id + '-') && /\.(png|jpg)$/.test(f) && !/previa/.test(f)) fs.copyFileSync(path.join(de, f), path.join(para, f));
  for (const n of ['180', '192', '512']) fs.copyFileSync(path.join(de, `${id}-${n}.png`), path.join(ic, `app-${n}.png`));
  fs.copyFileSync(path.join(de, id + '-192.png'), path.join(ic, 'icon-192.png')); fs.copyFileSync(path.join(de, id + '-512.png'), path.join(ic, 'icon-512.png')); fs.copyFileSync(path.join(de, id + '-512.png'), path.join(raiz, 'build', 'icon.png'));
  const mf = path.join(app, 'manifest.json'), m = JSON.parse(fs.readFileSync(mf, 'utf8')); m.name = L.nome; m.short_name = L.curto; m.icons = m.icons.filter(i => !/app-m-|maskable/.test(i.src)); delete m.screenshots; fs.writeFileSync(mf, JSON.stringify(m));
  fs.writeFileSync(arq, JSON.stringify({ id, nome: L.nome, ramo: L.ramo, dias: L.dias, marca: { ...L.marca, produtos: require(path.join(de, L.cardapio)) } }));
};
