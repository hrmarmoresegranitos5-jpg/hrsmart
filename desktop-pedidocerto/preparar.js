// Copia o Pedido Certo (pasta ../pedidocerto) e a biblioteca do QR para dentro do programa, antes de gerar o instalador.
const fs = require('fs'), path = require('path');
const raiz = __dirname, origem = path.join(raiz, '..', 'pedidocerto');
const app = path.join(raiz, 'app'), vendor = path.join(raiz, 'vendor'), build = path.join(raiz, 'build');
for (const d of [app, vendor]) fs.rmSync(d, { recursive: true, force: true });
fs.mkdirSync(path.join(app, 'icons'), { recursive: true }); fs.mkdirSync(vendor, { recursive: true }); fs.mkdirSync(build, { recursive: true });
for (const f of ['index.html', 'aviso-sw.js', 'privacidade.html', 'manifest.json', 'monte.js', 'ramos.js', 'nuvem.js', 'cliente.js', 'bar.js', 'bar.css','finalizar.css', 'mostra.js', 'mostra.css', 'contas.js', 'contas.css', 'atende.js', 'balanca.js', 'churrasco.js', 'atende.css', 'acabamento-pc.css', 'marca-pc.css', 'marca-pc.js', 'gestos.js', 'botoes.js', 'botoes.css', 'gestos.css', 'natal.js', 'natal-chave.js', 'natal-chave.css', 'instalar.js', 'instalar.css']) fs.copyFileSync(path.join(origem, f), path.join(app, f));
for (const f of fs.readdirSync(path.join(origem, 'icons'))) fs.copyFileSync(path.join(origem, 'icons', f), path.join(app, 'icons', f));
for (const f of ['vidro-jateado/vidro-jateado.css', 'vidro-jateado/vidro-jateado.js', 'cores/cores.js']) fs.cpSync(path.join(raiz, '..', 'kit', f), path.join(app, 'kit', f), { recursive: true });
fs.cpSync(path.join(origem, 'fotos'), path.join(app, 'fotos'), { recursive: true });
fs.copyFileSync(require.resolve('qrcode-generator/qrcode.js'), path.join(vendor, 'qrcode.min.js'));
fs.copyFileSync(path.join(origem, 'icons', 'icon-512.png'), path.join(build, 'icon.png'));
// imagens do pacote da Microsoft Store (MSIX)
fs.mkdirSync(path.join(build, 'appx'), { recursive: true });
for (const f of fs.readdirSync(path.join(raiz, 'loja', 'appx'))) fs.copyFileSync(path.join(raiz, 'loja', 'appx', f), path.join(build, 'appx', f));
console.log('Pedido Certo copiado para o programa.');
