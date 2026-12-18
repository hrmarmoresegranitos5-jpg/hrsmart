// Importar o cardápio do Anota AI para o Pedido Certo (roda no notebook da loja, nada passa pelo GitHub).
// O dono cola o link do cardápio (app.anota.ai/m/... ou pedido.anota.ai/loja/...). O programa abre a página
// numa janela escondida, lê categorias, produtos, descrições, preços e fotos, abre cada produto para ler
// tamanhos e adicionais (com mínimo, máximo e preço) e monta o arquivo de marca do Pedido Certo.
// A leitura é pela estrutura da página (títulos, listas, "Escolha até N itens"), não por classes internas.
'use strict';

// ── Lido dentro da página: lista de produtos ──────────────────────────────────────────
const LER_LISTA = `(() => {
  const txt = e => (e && e.textContent || '').replace(/\\s+/g, ' ').trim();
  const preco = s => { const m = /R\\$\\s*([\\d.]+,\\d{2})/.exec(s || ''); return m ? Number(m[1].replace(/\\./g, '').replace(',', '.')) : null; };
  const main = document.querySelector('main') || document.body;
  const fonte = i => i ? (i.currentSrc || i.src || i.getAttribute('data-src') || '') : '';
  const logo = [...document.images].find(i => /estabelecimento|logo/i.test(i.alt || ''));
  const status = [...main.querySelectorAll('button,p,span')].map(txt).find(t => /^(loja )?(aberta|fechada)|abre (hoje|amanh)|fecha às/i.test(t)) || '';
  let cat = null, emDestaque = false; const itens = [], destaques = [];
  for (const h of main.querySelectorAll('h2, h3')) {
    if (h.tagName === 'H2') { const t = txt(h); emDestaque = /^destaques?$/i.test(t); cat = emDestaque ? null : t; continue; }
    if (emDestaque) { destaques.push(txt(h)); continue; }
    if (!cat) continue;
    let card = h; while (card.parentElement && card.parentElement !== main && card.parentElement.querySelectorAll('h3').length === 1) card = card.parentElement;
    const ps = [...card.querySelectorAll('p')].map(txt).filter(Boolean);
    const precos = ps.map(preco).filter(v => v != null);
    const desc = ps.find(t => preco(t) == null && !/cashback|^\\d+%$/i.test(t)) || '';
    const img = [...card.querySelectorAll('img')].map(fonte).find(s => /^https?:/.test(s)) || '';
    itens.push({ i: itens.length, cat, nome: txt(h), desc, preco: precos.length ? precos[0] : null, precoDe: precos.length > 1 ? precos[1] : null, img });
  }
  return { nome: txt(document.querySelector('h1')), logo: fonte(logo), status, itens, destaques };
})()`;

// ── Lido dentro da página: abre o produto número i (na ordem da lista) ───────────────────
const ABRIR = i => `(() => {
  const txt = e => (e && e.textContent || '').replace(/\\s+/g, ' ').trim();
  const main = document.querySelector('main') || document.body;
  let cat = null, emDestaque = false, n = -1;
  for (const h of main.querySelectorAll('h2, h3')) {
    if (h.tagName === 'H2') { emDestaque = /^destaques?$/i.test(txt(h)); cat = emDestaque ? null : txt(h); continue; }
    if (emDestaque || !cat) continue;
    if (++n === ${Number(i)}) { h.scrollIntoView({ block: 'center' }); h.click(); return true; }
  }
  return false;
})()`;

// ── Lido dentro da página: grupos de opções do produto aberto ─────────────────────────────
const LER_PRODUTO = `(() => {
  const txt = e => (e && e.textContent || '').replace(/\\s+/g, ' ').trim();
  const preco = s => { const m = /R\\$\\s*([\\d.]+,\\d{2})/.exec(s || ''); return m ? Number(m[1].replace(/\\./g, '').replace(',', '.')) : null; };
  const rotulos = [...document.querySelectorAll('p,span,div')].filter(e => e.children.length === 0 && /^escolha\\b.*\\bite(m|ns)\\b/i.test(txt(e)));
  const grupos = [];
  for (const r of rotulos) {
    const t = txt(r); let min = 0, max = 1, m;
    if ((m = /entre\\s+(\\d+)\\s+(?:a|e)\\s+(\\d+)/i.exec(t))) { min = +m[1]; max = +m[2]; }
    else if ((m = /até\\s+(\\d+)/i.exec(t))) { min = 0; max = +m[1]; }
    else if ((m = /escolha\\s+(\\d+)\\s+ite/i.exec(t))) { min = +m[1]; max = +m[1]; }
    let box = r; while (box && !box.querySelector('ul,ol,[role=list]')) box = box.parentElement;
    if (!box) continue;
    const lista = box.querySelector('ul,ol,[role=list]');
    const titulo = txt(r.previousElementSibling) || txt(r.parentElement && r.parentElement.firstElementChild) || 'Opções';
    const opcoes = [...lista.querySelectorAll(':scope > li, :scope > [role=listitem]')].map(li => {
      const h = li.querySelector('h1,h2,h3,h4,h5'); const nome = txt(h) || txt(li).replace(/R\\$.*/, '').trim();
      return { nome, preco: preco(txt(li)) || 0 };
    }).filter(o => o.nome);
    if (!opcoes.length) continue;
    if (/obrigat/i.test(txt(box)) && min === 0) min = 1;
    if (opcoes.length === 2 && opcoes.some(o => /^sim$/i.test(o.nome)) && opcoes.some(o => /^n[ãa]o$/i.test(o.nome))) { min = Math.max(min, 1); max = 1; } // Sim/Não: uma só
    grupos.push({ nome: titulo, min: Math.min(min, opcoes.length), max: Math.max(1, Math.min(max, opcoes.length)), opcoes });
  }
  return { url: location.href, grupos };
})()`;

// ── Converte o que foi lido no formato do Pedido Certo (arquivo de "Importar marca") ──────────
function setorDe(cat, nome) {
  const t = (cat + ' ' + nome).toLowerCase();
  if (/bebida|suco|refri|milk|shake|água|agua|cerveja|drink|açaí|acai|vitamina/.test(t)) return 'bar';
  if (/burger|hamb|smash|sandu|lanche|x-|misto|chapa/.test(t)) return 'chapa';
  if (/past|tapioca|porç|porc|batata|frit|nugget|onion|bolinho|coxinha|salgad/.test(t)) return 'fritura';
  return 'cozinha';
}
// "Escolha o tamanho" → "Tamanho" (o botão do Pedido Certo já diz "Escolha: …")
function nomeGrupo(t) { const n = String(t || '').replace(/^escolha\s+(o|a|os|as|seu|sua|seus|suas)?\s*/i, '').trim() || 'Opções'; return n.charAt(0).toUpperCase() + n.slice(1); }
function horario(status) {
  const m = /abre[^\d]*(\d{1,2})h(\d{2})?/i.exec(status || '') || /abre[^\d]*(\d{1,2}):(\d{2})/i.exec(status || '');
  return m ? String(m[1]).padStart(2, '0') + ':' + (m[2] || '00') : null;
}
function montarMarca(lista, detalhes, fotos) {
  const avisos = [], img = {}, produtos = [];
  const dest = new Set((lista.destaques || []).map(s => s.toLowerCase()));
  for (const it of lista.itens) {
    const d = detalhes[it.i] || { grupos: [] };
    let grupos = (d.grupos || []).map(g => ({ nome: nomeGrupo(g.nome), min: g.min, max: g.max, opcoes: g.opcoes.map(o => ({ nome: o.nome, preco: Math.round((o.preco || 0) * 100) / 100 })) }));
    let preco = it.preco;
    // Preço que depende do tamanho: o menor vira o preço do produto e os outros viram acréscimo
    if (preco == null) {
      const g = grupos.find(x => x.min >= 1 && x.max === 1 && x.opcoes.length && x.opcoes.every(o => o.preco > 0));
      if (g) { const base = Math.min(...g.opcoes.map(o => o.preco)); preco = base; g.opcoes.forEach(o => { o.preco = Math.round((o.preco - base) * 100) / 100; }); }
      else { preco = 0; avisos.push(`${it.nome}: sem preço no cardápio, conferir`); }
    }
    const id = 'a' + (it.i + 1);
    let foto = '';
    if (fotos[it.img]) { img[id] = fotos[it.img]; foto = 'img:' + id; }
    produtos.push({ id, nome: it.nome, cat: it.cat, preco: Math.round(preco * 100) / 100, setor: setorDe(it.cat, it.nome), desc: it.desc || '', removiveis: [], grupos,
      esgotado: false, naoRemove: true, foto, precoDe: it.precoDe && it.precoDe > preco ? it.precoDe : 0, selo: '', destaque: dest.has(it.nome.toLowerCase()) });
  }
  if (fotos[lista.logo]) img.logo = fotos[lista.logo];
  const capa = produtos.filter(p => p.foto && p.destaque).concat(produtos.filter(p => p.foto && !p.destaque)).slice(0, 4).map(p => p.foto.slice(4));
  const abre = horario(lista.status);
  return { marca: { loja: { nome: lista.nome || 'Minha lanchonete', ...(abre ? { abre } : {}) }, produtos, img, capa, origem: 'Anota AI' }, avisos };
}

// ── Faz tudo (precisa do Electron) ────────────────────────────────────────────────────
async function importarAnota(url, progresso = () => {}) {
  const { BrowserWindow, nativeImage, net } = require('electron');
  if (!/^https:\/\/(app|pedido)\.anota\.ai\//i.test(url)) throw new Error('Cole o link do cardápio do Anota AI (começa com https://app.anota.ai/ ou https://pedido.anota.ai/).');
  const w = new BrowserWindow({ show: false, width: 430, height: 900, webPreferences: { offscreen: false, javascript: true, images: true, partition: 'importar-anota' } });
  const js = code => w.webContents.executeJavaScript(code, true);
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const ate = async (cond, max = 12000) => { const t = Date.now(); while (Date.now() - t < max) { try { if (await js(cond)) return true; } catch (e) {} await espera(250); } return false; };
  try {
    progresso('Abrindo o cardápio…');
    await w.loadURL(url);
    if (!(await ate(`document.querySelectorAll('main h3').length > 0`, 25000))) throw new Error('O cardápio não abriu. Confira o link e a internet.');
    await espera(1500);
    // rola até o fim para carregar as fotos
    for (let k = 0; k < 40; k++) { const fim = await js(`(window.scrollBy(0, 900), innerHeight + scrollY >= document.body.scrollHeight - 5)`); await espera(150); if (fim) break; }
    const lista = await js(LER_LISTA);
    if (!lista.itens.length) throw new Error('Não achei produtos nesse cardápio.');
    const urlLista = w.webContents.getURL();
    const detalhes = {};
    for (const it of lista.itens) {
      progresso(`Lendo produto ${it.i + 1} de ${lista.itens.length}: ${it.nome}`);
      const antes = w.webContents.getURL();
      if (!(await js(ABRIR(it.i)))) continue;
      const abriu = await ate(`location.href !== ${JSON.stringify(antes)} || !!document.querySelector('textarea, input[placeholder*="Ex"]')`, 6000);
      if (abriu) { await espera(500); try { detalhes[it.i] = await js(LER_PRODUTO); } catch (e) {} }
      if (w.webContents.getURL() !== urlLista) { w.webContents.navigationHistory.goBack(); await ate(`document.querySelectorAll('main h3').length >= ${lista.itens.length}`, 8000); await espera(300); }
    }
    progresso('Baixando as fotos…');
    const fotos = {};
    const urls = [...new Set([lista.logo, ...lista.itens.map(i => i.img)].filter(u => /^https:\/\//.test(u || '')))];
    for (let k = 0; k < urls.length; k++) {
      progresso(`Baixando foto ${k + 1} de ${urls.length}…`);
      try {
        const r = await net.fetch(urls[k]); if (!r.ok) continue;
        let im = nativeImage.createFromBuffer(Buffer.from(await r.arrayBuffer())); if (im.isEmpty()) continue;
        if (im.getSize().width > 640) im = im.resize({ width: 640, quality: 'good' });
        fotos[urls[k]] = 'data:image/jpeg;base64,' + im.toJPEG(80).toString('base64');
      } catch (e) {}
    }
    return montarMarca(lista, detalhes, fotos);
  } finally { try { w.destroy(); } catch (e) {} }
}

module.exports = { importarAnota, montarMarca, LER_LISTA, LER_PRODUTO, ABRIR, setorDe, horario };
