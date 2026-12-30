// Copia o Pedido Certo (pasta ../pedidocerto) e a biblioteca do QR para dentro do programa, antes de gerar o instalador.
const fs = require('fs'), path = require('path');
const raiz = __dirname, origem = path.join(raiz, '..', 'pedidocerto');
const app = path.join(raiz, 'app'), vendor = path.join(raiz, 'vendor'), build = path.join(raiz, 'build');
for (const d of [app, vendor]) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync(path.join(app, 'icons'), { recursive: true }); fs.mkdirSync(vendor, { recursive: true }); fs.mkdirSync(build, { recursive: true });
for (const f of ['index.html', 'aviso-sw.js', 'privacidade.html', 'manifest.json', 'monte.js', 'embala.js', 'forno.js', 'ramos.js', 'nuvem.js', 'cliente.js', 'bar.js', 'bar.css','finalizar.css', 'mostra-pizza.js', 'mostra.js', 'mostra.css', 'contas.js', 'contas.css', 'atende.js', 'motoboy.js', 'gestao.js', 'ensaio.js', 'libera.js', 'numero.js', 'balanca.js', 'churrasco.js', 'atende.css', 'acabamento-pc.css', 'marca-pc.css', 'pdv.js', 'caixa.js', 'confere.js', 'estoque.js', 'guia.js', 'atendente.js', 'atualizar.js', 'atendente.css', 'pdv.css', 'padrao-hr.css', 'padrao-hr.js', 'marca-pc.js', 'gestos.js', 'botoes.js', 'botoes.css', 'gestos.css', 'natal.js', 'natal-chave.js', 'natal-chave.css', 'instalar.js', 'instalar.css']) fs.copyFileSync(path.join(origem, f), path.join(app, f));
for (const f of fs.readdirSync(path.join(origem, 'icons'))) fs.copyFileSync(path.join(origem, 'icons', f), path.join(app, 'icons', f));
for (const f of ['vidro-jateado/vidro-jateado.css', 'vidro-jateado/vidro-jateado.js', 'cores/cores.js', 'fontes/archivo.woff2', 'loja/loja.js', 'irpara/irpara.js', 'irpara/irpara.css']) fs.cpSync(path.join(raiz, '..', 'kit', f), path.join(app, 'kit', f), { recursive: true });
fs.cpSync(path.join(origem, 'abertura'), path.join(app, 'abertura'), { recursive: true });
fs.cpSync(path.join(origem, 'fotos'), path.join(app, 'fotos'), { recursive: true });
fs.copyFileSync(require.resolve('qrcode-generator/qrcode.js'), path.join(vendor, 'qrcode.min.js'));
fs.copyFileSync(path.join(origem, 'icons', 'icon-512.png'), path.join(build, 'icon.png'));
// regras do celular do cliente: as mesmas da internet (pedidocerto-worker/regras.js), no formato que o programa lê
let rg = fs.readFileSync(path.join(raiz, '..', 'pedidocerto-worker', 'regras.js'), 'utf8'); const nomes = [...rg.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
rg = "// Gerado por preparar.js a partir de pedidocerto-worker/regras.js. Não editar aqui.\n'use strict';\n" + rg.replace(/^import nuvem from .*$/m, "const nuvem = require('./app/nuvem.js');").replace(/^export /gm, '') + '\nmodule.exports = { ' + nomes.join(', ') + ' };\n';
if (/^import /m.test(rg) || !nomes.includes('visao') || !nomes.includes('aplicaCliente')) throw new Error('regras.js mudou de formato: confira preparar.js');
fs.writeFileSync(path.join(raiz, 'regras.js'), rg);
// a mesma junção vai para o celular do cliente: o que chegou enquanto ele enviava não se perde
fs.writeFileSync(path.join(app, 'juntar.js'), '(function(module){' + fs.readFileSync(path.join(raiz, 'mesclar.js'), 'utf8') + '\nwindow.PCJunta=module.exports.merge3;})({});\n');
// imagens do pacote da Microsoft Store (MSIX)
fs.mkdirSync(path.join(build, 'appx'), { recursive: true });
for (const f of fs.readdirSync(path.join(raiz, 'loja', 'appx'))) fs.copyFileSync(path.join(raiz, 'loja', 'appx', f), path.join(build, 'appx', f));
fs.copyFileSync(path.join(raiz, 'exemplo.js'), path.join(app, 'exemplo.js')); fs.copyFileSync(path.join(raiz, 'palco.js'), path.join(app, 'palco.js')); fs.copyFileSync(path.join(raiz, 'apresenta.js'), path.join(app, 'apresenta.js')); for (const f of ['apresentacao.js', 'apresentacao.css']) fs.cpSync(path.join(raiz, '..', 'kit', 'apresentacao', f), path.join(app, 'kit', 'apresentacao', f), { recursive: true }); fs.cpSync(path.join(raiz, 'voz-apresenta'), path.join(app, 'kit', 'apresentacao', 'voz'), { recursive: true });
require('./lojas').monta(process.env.LOJA || '', raiz);   // instalador de uma loja só (LOJA=barao)
console.log('Pedido Certo copiado para o programa.' + (process.env.LOJA ? ' Loja: ' + process.env.LOJA : ''));
