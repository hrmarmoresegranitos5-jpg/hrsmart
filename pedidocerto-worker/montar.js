// Copia as telas do Pedido Certo para publico/ antes de testar ou publicar.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createHash } from 'node:crypto';
const raiz = path.dirname(fileURLToPath(import.meta.url)), de = path.join(raiz, '..', 'pedidocerto'), para = path.join(raiz, 'publico');
fs.rmSync(para, { recursive: true, force: true }); fs.mkdirSync(para, { recursive: true });
for (const f of ['index.html', 'privacidade.html', 'manifest.json', 'monte.js', 'embala.js', 'forno.js', 'ramos.js', 'nuvem.js', 'cliente.js', 'bar.js', 'bar.css','finalizar.css', 'mostra-pizza.js', 'mostra.js', 'mostra.css', 'contas.js', 'contas.css', 'atende.js', 'motoboy.js', 'gestao.js', 'ensaio.js', 'libera.js', 'numero.js', 'balanca.js', 'churrasco.js', 'atende.css', 'aviso-sw.js', 'acabamento-pc.css', 'marca-pc.css', 'marca-pc.js', 'pdv.js', 'pdv.css', 'caixa.js', 'confere.js', 'estoque.js', 'guia.js', 'atendente.js', 'termos-pc.js', 'atualizar.js', 'atendente.css', 'equipe-sw.js', 'padrao-hr.css', 'padrao-hr.js', 'gestos.js', 'gestos.css', 'botoes.js', 'botoes.css', 'natal.js', 'natal-chave.js', 'natal-chave.css', 'abertura', 'instalar.js', 'instalar.css', 'icons', 'fotos']) fs.cpSync(path.join(de, f), path.join(para, f), { recursive: true });
// a mesma junção do servidor vai para o aparelho: o que chegou enquanto ele enviava não se perde
fs.writeFileSync(path.join(para, 'juntar.js'), '(function(module){' + fs.readFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'mesclar.js'), 'utf8') + '\nwindow.PCJunta=module.exports.merge3;})({});\n');
// noite de exemplo das lojas de treino (marcas.js)
fs.copyFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'exemplo.js'), path.join(para, 'exemplo.js')); fs.copyFileSync(path.join(raiz, '..', 'desktop-pedidocerto', 'palco.js'), path.join(para, 'palco.js')); fs.copyFileSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), 'apresenta.js'), path.join(para, 'apresenta.js')); for (const f of ['apresentacao.js', 'apresentacao.css']) fs.cpSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), '..', 'kit', 'apresentacao', f), path.join(para, 'kit', 'apresentacao', f), { recursive: true }); fs.cpSync(path.join(path.join(raiz, '..', 'desktop-pedidocerto'), 'voz-apresenta'), path.join(para, 'kit', 'apresentacao', 'voz'), { recursive: true });
// logo, ícones e prévia das lojas reais (o .js de lojas/ é só da demonstração)
fs.mkdirSync(path.join(para, 'lojas')); for (const f of fs.readdirSync(path.join(de, 'lojas'))) if (/\.(jpg|png)$/.test(f)) fs.cpSync(path.join(de, 'lojas', f), path.join(para, 'lojas', f));
// kit comum que o marca-pc.js carrega (vidro jateado e cores da logo)
for (const f of ['vidro-jateado/vidro-jateado.css', 'vidro-jateado/vidro-jateado.js', 'cores/cores.js', 'fontes/archivo.woff2', 'loja/loja.js', 'irpara/irpara.js', 'irpara/irpara.css', 'erros/erros.js']) fs.cpSync(path.join(raiz, '..', 'kit', f), path.join(para, 'kit', f), { recursive: true });
// a versão que aparece na tela é a do sw.js
const v1 = fs.readFileSync(path.join(para, 'padrao-hr.js'), 'utf8').match(/VER = '(\d+)'/)[1], v2 = fs.readFileSync(path.join(de, 'sw.js'), 'utf8').match(/pedidocerto-v(\d+)/)[1]; const v3 = fs.readFileSync(path.join(raiz, 'worker.js'), 'utf8').match(/const VERSAO = (\d+)/)[1]; if (v1 !== v2 || v1 !== v3) { console.error(`Versão diferente: padrao-hr.js ${v1}, sw.js ${v2}`); process.exit(1); }
// o ?v= de cada peça vira o resumo do conteúdo de todas: mudou qualquer arquivo, o aparelho baixa de novo. Esquecer de trocar o número na mão deixava o notebook com peça velha e o "Atualizar" aparecendo para sempre
const todos = fs.readdirSync(para, { recursive: true }).map(String).filter(f => /\.(js|css|html)$/.test(f)).sort(), soma = createHash('sha256').update(fs.readFileSync(fileURLToPath(import.meta.url))); for (const f of todos) soma.update(f).update(fs.readFileSync(path.join(para, f)));
const vNova = soma.digest('hex').slice(0, 10); let trocas = 0; for (const f of todos.filter(f => /\.(js|html)$/.test(f))) { const c = path.join(para, f), t = fs.readFileSync(c, 'utf8'), n = t.replace(/([\w.\/-]+\.(?:js|css))\?v=\d+/g, (_, a) => (trocas++, a + '?v=' + vNova)); if (n !== t) fs.writeFileSync(c, n); }
if (trocas < 40 || /padrao-hr\.js\?v=\d{1,3}"/.test(fs.readFileSync(path.join(para, 'index.html'), 'utf8'))) { console.error('As peças ficaram sem a versão do conteúdo'); process.exit(1); }
// trava: arquivo que a tela pede e não foi copiado impede a publicação
const falta = [...fs.readFileSync(path.join(para, 'index.html'), 'utf8').matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"$':]+?)(?:\?[^"]*)?"/g)].map(m => m[1]).filter(f => !f.startsWith('/') && !fs.existsSync(path.join(para, f)));
if (falta.length) { console.error('Faltou copiar: ' + falta.join(', ')); process.exit(1); }
// menos arquivos: o celular baixa poucas peças, na mesma ordem (Hangel, 29/12/2026). Os arquivos soltos continuam em publico/
{
  const c = path.join(para, 'index.html'); let h = fs.readFileSync(c, 'utf8'); const le = f => fs.readFileSync(path.join(para, f), 'utf8'), poe = (f, t) => fs.writeFileSync(path.join(para, f), t), v = '?v=' + vNova;
  const nomes = (t, r) => [...t.matchAll(r)].map(m => m[1]), RC = /<link rel="stylesheet" href="([\w-]+\.css)\?v=[^"]*">/g, RJ = /<script src="([\w-]+\.js)\?v=[^"]*"><\/script>/g, usados = [];
  // estilos: blocos de links seguidos viram um; os do corpo, espalhados entre os scripts, vão juntos no lugar do primeiro
  const linhas = h.split('\n'); let nc = 0, corpo = []; const iCorpo = linhas.findIndex(l => l.startsWith('<body')); if (iCorpo < 0) throw Error('sem body');
  const pacoteC = l => { const f = 'c' + ++nc + '.css'; poe(f, l.map(x => `/* @${x} */\n` + le(x)).join('\n')); usados.push(...l); return `<link rel="stylesheet" href="${f}${v}">`; };
  let iPrim = -1; linhas.forEach((l, i) => { const a = nomes(l, RC); if (!a.length || l.startsWith('<script>')) return; if (i < iCorpo) linhas[i] = l.replace(RC, (x, f) => f === a[0] ? pacoteC(a) : ''); else { if (iPrim < 0) iPrim = i; corpo.push(...a); linhas[i] = l.replace(RC, ''); } });
  if (corpo.length) linhas[iPrim] = pacoteC(corpo) + linhas[iPrim];
  h = linhas.join('\n');
  // scripts: três pacotes. Entre o 1º e o 2º entram os dados da loja (<!--loja-->, worker.js)
  const todos = nomes(h, RJ), n1 = todos.indexOf('nuvem.js'), n2 = todos.indexOf('marca-pc.js'); if (n1 < 1 || n2 < n1) throw Error('ordem dos scripts mudou: confira montar.js');
  const pac = [todos.slice(0, n1), ['juntar.js', ...todos.slice(n1, n2)], todos.slice(n2)]; pac.forEach((l, i) => { for (const f of l) if (/^\s*['"]use strict/.test(le(f).replace(/\/\*[^]*?\*\/|^\/\/.*$/gm, ''))) throw Error(f + ': "use strict" solto no começo mudaria os outros'); poe('p' + (i + 1) + '.js', l.map(f => `/* @${f} */\n` + le(f)).join('\n;\n')); });
  const prim = [todos[0], 'nuvem.js', 'marca-pc.js']; h = h.replace(RJ, (x, f) => { const i = prim.indexOf(f); return i < 0 ? '' : (i === 1 ? '<!--loja-->' : '') + `<script src="p${i + 1}.js${v}"></script>`; });
  // a marca da demonstração não existe na loja de verdade: nem pergunta. Aviso de erros antes de tudo
  const dl = /<script>\(function\(\)\{var l=new URLSearchParams[^\n]*lojas\/[^\n]*<\/script>\n/; if (!dl.test(h)) throw Error('a linha da marca de demonstração mudou'); h = h.replace(dl, '').replace('<head>', `<head><script src="/kit/erros/erros.js${v}" data-app="pedidocerto" data-v="${v1}"></script>`);
  if (!h.includes('erros.js') || (h.match(/<!--loja-->/g) || []).length !== 1 || nomes(h, RJ).length !== 3) throw Error('os pacotes não ficaram certos'); fs.writeFileSync(c, h);
  console.log(`Pacotes: ${usados.length} estilos em ${nc}, ${todos.length + 1} scripts em 3`);
}
console.log('Telas copiadas para publico/');
