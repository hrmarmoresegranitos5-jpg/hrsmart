// Copia as telas do Pedido Certo para publico/ antes de testar ou publicar.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const raiz = path.dirname(fileURLToPath(import.meta.url)), de = path.join(raiz, '..', 'pedidocerto'), para = path.join(raiz, 'publico');
fs.rmSync(para, { recursive: true, force: true }); fs.mkdirSync(para, { recursive: true });
for (const f of ['index.html', 'privacidade.html', 'manifest.json', 'monte.js', 'embala.js', 'ramos.js', 'nuvem.js', 'cliente.js', 'bar.js', 'bar.css','finalizar.css', 'mostra.js', 'mostra.css', 'contas.js', 'contas.css', 'atende.js', 'motoboy.js', 'libera.js', 'numero.js', 'balanca.js', 'churrasco.js', 'atende.css', 'aviso-sw.js', 'acabamento-pc.css', 'marca-pc.css', 'marca-pc.js', 'pdv.js', 'pdv.css', 'caixa.js', 'guia.js', 'atendente.js', 'atualizar.js', 'atendente.css', 'equipe-sw.js', 'padrao-hr.css', 'padrao-hr.js', 'gestos.js', 'gestos.css', 'botoes.js', 'botoes.css', 'natal.js', 'natal-chave.js', 'natal-chave.css', 'abertura', 'instalar.js', 'instalar.css', 'icons', 'fotos']) fs.cpSync(path.join(de, f), path.join(para, f), { recursive: true });
// a mesma junção do servidor vai para o aparelho: o que chegou enquanto ele enviava não se perde
fs.writeFileSync(path.join(para, 'juntar.js'), '(function(module){' + fs.readFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'mesclar.js'), 'utf8') + '\nwindow.PCJunta=module.exports.merge3;})({});\n');
// noite de exemplo das lojas de treino (marcas.js)
fs.copyFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'exemplo.js'), path.join(para, 'exemplo.js')); fs.copyFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'palco.js'), path.join(para, 'palco.js')); fs.copyFileSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), 'apresenta.js'), path.join(para, 'apresenta.js')); for (const f of ['apresentacao.js', 'apresentacao.css']) fs.cpSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), '..', 'kit', 'apresentacao', f), path.join(para, 'kit', 'apresentacao', f), { recursive: true }); fs.cpSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), 'voz-apresenta'), path.join(para, 'kit', 'apresentacao', 'voz'), { recursive: true });
// logo, ícones e prévia das lojas reais (o .js de lojas/ é só da demonstração)
fs.mkdirSync(path.join(para, 'lojas')); for (const f of fs.readdirSync(path.join(de, 'lojas'))) if (/\.(jpg|png)$/.test(f)) fs.cpSync(path.join(de, 'lojas', f), path.join(para, 'lojas', f));
// kit comum que o marca-pc.js carrega (vidro jateado e cores da logo)
for (const f of ['vidro-jateado/vidro-jateado.css', 'vidro-jateado/vidro-jateado.js', 'cores/cores.js', 'fontes/archivo.woff2', 'loja/loja.js', 'irpara/irpara.js', 'irpara/irpara.css']) fs.cpSync(path.join(raiz, '..', 'kit', f), path.join(para, 'kit', f), { recursive: true });
// a versão que aparece na tela é a do sw.js
const v1 = fs.readFileSync(path.join(para, 'padrao-hr.js'), 'utf8').match(/VER = '(\d+)'/)[1], v2 = fs.readFileSync(path.join(de, 'sw.js'), 'utf8').match(/pedidocerto-v(\d+)/)[1]; if (v1 !== v2) { console.error(`Versão diferente: padrao-hr.js ${v1}, sw.js ${v2}`); process.exit(1); }
// trava: arquivo que a tela pede e não foi copiado impede a publicação
const falta = [...fs.readFileSync(path.join(para, 'index.html'), 'utf8').matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"$':]+?)(?:\?[^"]*)?"/g)].map(m => m[1]).filter(f => !f.startsWith('/') && !fs.existsSync(path.join(para, f)));
if (falta.length) { console.error('Faltou copiar: ' + falta.join(', ')); process.exit(1); }
console.log('Telas copiadas para publico/');
