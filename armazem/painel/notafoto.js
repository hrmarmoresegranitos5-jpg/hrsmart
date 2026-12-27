/* ============================================================
   notafoto.js — Entrada de mercadoria pela FOTO da nota do fornecedor
   1. Tira a foto (ou várias) do papel do fornecedor
   2. A inteligência artificial (Gemini, chave grátis do Google) lê: peça, referência, tamanho, cor, quantidade, custo
      e o preço de venda escrito à caneta, se tiver
   3. O dono confere a lista, acerta o que precisar e toca em "Dar entrada"
   4. Peça que já existe: soma no estoque do tamanho/cor e atualiza o custo
      Peça nova: é criada FORA DO SITE (sem foto); aparece no site quando ele põe a foto e salva
   A chave fica só neste aparelho (localStorage), nunca no banco.
   ============================================================ */
import { poePriv, apaga } from './privado.js?v=1';
import { toast, confirmDialog, openSheet, icon } from './ui.js';
import { abrirLote, garanteCodigos } from './etiquetas.js?v=20';

let D = null;
const KEY = 'bc-ia-chave';
const MODELOS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const r2 = v => Math.round((+v || 0) * 100) / 100;
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const cap = s => { s = String(s || '').trim().toLowerCase(); return s.replace(/(^|\s)\S/g, x => x.toUpperCase()).replace(/\b(De|Da|Do|E|Com)\b/g, x => x.toLowerCase()); };
const chave = () => { try { return localStorage.getItem(KEY) || ''; } catch (_) { return ''; } };

export function initNotaFoto(deps) { D = deps; }

/* ---------- chave do Google (grátis) ---------- */
function pedeChave() {
  return new Promise(res => openSheet({ title: 'Ligar a inteligência artificial', build(body, { close }) {
    body.innerHTML = `<p class="hint">A leitura de notas e as descrições das peças usam a inteligência artificial do Google (Gemini). A chave fica salva neste aparelho. Ao usar a IA, os dados são enviados ao Google.</p>
      <ol class="nf-passos"><li>Abra <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>aistudio.google.com/apikey</b></a> e entre com o Gmail.</li><li>Toque em <b>Create API key</b> (Criar chave) e copie.</li><li>Cole aqui embaixo.</li></ol>
      <label>Chave do Google<input id="nfK" autocomplete="off" type="password" autocapitalize="none" spellcheck="false" style="display:block;width:100%;min-height:48px;font-size:16px;padding:10px" placeholder="Cole a chave aqui" value="${esc(chave())}"></label>
      <div class="form-actions"><button type="button" class="primary" id="nfKOk">Salvar e continuar</button></div>`;
    body.querySelector('#nfKOk').onclick = () => {
      const k = body.querySelector('#nfK').value.trim();
      // O Google confirma a validade na chamada. O prefixo pode mudar.
      if (!/^[\x21-\x7E]{20,512}$/.test(k) || k.includes('://')) {
        return toast('Cole somente a chave completa do Google AI Studio, sem espaços.', { type: 'error' });
      }
      try { localStorage.setItem(KEY, k); }
      catch (_) { return toast('Não foi possível salvar neste aparelho.', { type: 'error' }); }
      close();
      res(k);
    };
  }, onClose: () => res(chave() || null) }));
}

/* ---------- foto → imagem menor (mais rápida e barata) ---------- */
function reduz(file) {
  return new Promise((ok, erro) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const m = 1800, f = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * f); c.height = Math.round(img.height * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.85).split(',')[1]); };
    img.onerror = () => { URL.revokeObjectURL(url); erro(Object.assign(new Error('Essa foto não abriu (foto do iPhone em HEIC?). Abra a foto, tire um print da tela e use o print.'), { foto: true })); }; img.src = url;
  });
}

const PROMPT = `Você lê notas, faturas e pedidos de FORNECEDOR de roupas masculinas (papel impresso, foto de celular).
Extraia cada item comprado. Responda SOMENTE com JSON neste formato:
{"fornecedor":"nome da empresa que vendeu","itens":[{"produto":"nome do modelo sem tamanho e sem cor","ref":"referência/código do modelo","cor":"cor","tamanho":"tamanho","qtd":1,"custo":0.00,"venda":null}]}
Regras:
- Uma linha por tamanho+cor. Se a mesma peça aparece várias vezes com o mesmo tamanho e cor, some a quantidade.
- "custo" é o valor UNITÁRIO pago ao fornecedor (número com ponto decimal).
- "tamanho": P, M, G, GG, XG, 38, 40, 42… Se não tiver, "".
- "cor": como está escrito (ex.: "Off White", "Marrom", "Verde Militar", "Avelã"). Tire códigos numéricos da cor (ex.: "7263 Avelã" vira "Avelã").
- Se houver preço de venda escrito à mão para o modelo (ex.: "95,00/85,00", "129,00"), ponha o MAIOR em "venda" (número) em todos os itens daquele modelo; senão null.
- Ignore frete, impostos, totais, dados do cliente e linhas riscadas com X.
- Não invente: se não der pra ler um campo, deixe "" ou null.`;

/* lê o JSON da resposta; se veio cortado no meio, aproveita as peças completas */
function jsonSalvo(t) {
  const a = t.indexOf('{'); if (a < 0) return null; t = t.slice(a);
  try { return JSON.parse(t.slice(0, t.lastIndexOf('}') + 1)); } catch (_) { /* cortado */ }
  const i = t.indexOf('"itens"'); if (i < 0) return null;
  const fim = t.lastIndexOf('}'); if (fim < i) return null;
  try { return JSON.parse(t.slice(0, fim + 1) + ']}'); } catch (_) { /* tenta o anterior */ }
  const ant = t.lastIndexOf('},', fim); if (ant < i) return null;
  try { return JSON.parse(t.slice(0, ant + 1) + ']}'); } catch (_) { return null; }
}
async function leNota(fotos) {
  const k = chave() || await pedeChave(); if (!k) return null;
  const parts = [{ text: PROMPT }, ...fotos.map(b => ({ inline_data: { mime_type: 'image/jpeg', data: b } }))];
  let ultimo = '';
  for (const m of MODELOS) for (const semPensar of [true, false]) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0, responseMimeType: 'application/json', maxOutputTokens: 32768, ...(semPensar ? { thinkingConfig: { thinkingBudget: 0 } } : {}) } }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 || ([400, 403].includes(r.status) && /API_KEY_INVALID|API key not valid|API key expired|invalid API key/i.test(JSON.stringify(j)))) { try { localStorage.removeItem(KEY); } catch (_) {} throw Object.assign(new Error('chave'), { fim: true }); }
      if (!r.ok) { ultimo = j?.error?.message || ('erro ' + r.status); if (semPensar && /thinking/i.test(ultimo)) continue; break; }
      const t = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      const o = jsonSalvo(t);
      if (o && Array.isArray(o.itens) && o.itens.length) return o;
      ultimo = j.candidates?.[0]?.finishReason === 'MAX_TOKENS' ? 'nota grande demais para uma vez só' : 'a resposta veio sem peças'; break;
    } catch (e) { if (e.fim) throw e; ultimo = e.message; break; }
  }
  throw new Error(ultimo || 'não leu');
}

/* ---------- casa com as peças que já existem ---------- */
function acha(produtos, g) {
  const ref = norm(g.ref), nome = norm(g.produto);
  if (ref) { const p = produtos.find(p => [p.model, p.name, p.ref, p.codigo].some(x => x && norm(x).split(/[\s\-\/#:]+/).includes(ref))); if (p) return p; }
  const certo = produtos.find(p => norm(p.name) === nome) || produtos.find(p => nome.length > 5 && norm(p.name).includes(nome));
  if (certo) return certo;
  const [m] = parecidas(produtos, g.produto, g.ref); return m && m.nota >= 0.75 ? m.p : null;
}
/* peças parecidas pelo nome/ref (para repor sem criar outra) */
const palavras = s => norm(s).split(/[^a-z0-9]+/).filter(w => (w.length > 1 || /\d/.test(w)) && !['de', 'da', 'do', 'com', 'e'].includes(w));
function parecidas(produtos, nome, ref, q) {
  const a = palavras(q || nome), r = norm(ref);
  return produtos.map(p => {
    const b = palavras([p.name, p.model, p.ref, p.codigo].filter(Boolean).join(' '));
    if (!a.length || !b.length) return { p, nota: 0 };
    const iguais = a.filter(w => b.some(x => x === w || (w.length > 3 && (x.startsWith(w) || w.startsWith(x))))).length;
    let nota = q ? iguais / a.length : iguais / Math.max(a.length, Math.min(b.length, a.length + 2));
    if (r && b.includes(r)) nota += 0.5;
    return { p, nota };
  }).filter(x => x.nota > 0).sort((x, y) => y.nota - x.nota);
}
function agrupa(itens, produtos) {
  const gs = [];
  itens.filter(i => i && i.produto && +i.qtd > 0).forEach(i => {
    const k = norm(i.produto) + '#' + norm(i.ref);
    let g = gs.find(x => x.k === k);
    if (!g) { g = { k, produto: cap(i.produto), ref: String(i.ref || '').trim(), custo: r2(i.custo), venda: +i.venda > 0 ? r2(i.venda) : 0, linhas: [] }; gs.push(g); }
    if (!g.venda && +i.venda > 0) g.venda = r2(i.venda);
    const sz = String(i.tamanho || '').trim().toUpperCase(), cor = cap(i.cor || '');
    const l = g.linhas.find(x => x.sz === sz && x.cor === cor); if (l) l.qtd += +i.qtd || 1; else g.linhas.push({ sz, cor, qtd: +i.qtd || 1 });
  });
  gs.forEach(g => { g.p = acha(produtos, g); g.cat = g.p?.category || ''; if (!g.venda && g.p) g.venda = +g.p.price || 0; });
  return gs;
}

/* ---------- tela ---------- */
export async function entradaPorFoto() {
  if (!D) return;
  if (!chave() && !(await pedeChave())) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
  inp.onchange = async () => {
    const fs = [...inp.files].slice(0, 4); if (!fs.length) return;
    const close0 = toast(`Lendo ${fs.length > 1 ? fs.length + ' fotos' : 'a nota'}… leva uns 20 segundos.`, { type: 'info', duration: 60000 });
    try {
      const fotos = await Promise.all(fs.map(reduz)), o = await leNota(fotos);
      close0?.(); if (!o) return;
      const produtos = (await D.fs.getDocs(D.fs.collection(D.db, 'products'))).docs.map(d => ({ id: d.id, ...d.data() }));
      const gs = agrupa(o.itens, produtos);
      if (!gs.length) return toast('Não achei peças nessa foto. Tente uma foto mais de perto, com a nota reta e bem iluminada.', { type: 'error', duration: 8000 });
      revisa(gs, String(o.fornecedor || '').trim(), produtos);
    } catch (e) {
      close0?.(); console.error(e);
      toast(e.message === 'chave' ? 'A chave do Google não funcionou. Toque de novo e cole a chave certa.' : /quota|exhaust|429/i.test(e.message) ? 'O limite grátis do Google acabou por hoje. Tente amanhã.' : (e.foto ? e.message : `Não consegui ler a nota (${String(e.message || 'erro').slice(0, 90)}). Tente uma foto mais de perto, ou de uma parte da nota por vez.`), { type: 'error', duration: 12000 });
    }
  };
  inp.click();
}

function revisa(gs, forn, produtos = []) {
  const op = { cod: true, imp: false };
  /* quantas linhas já têm código e quantas vão ganhar um novo */
  const codInfo = g => { let tem = 0, novo = 0; const bc = g.p?.barcodes || {}, vs = Object.keys(g.p?.variants || {}), temVar = vs.length > 0 || (!(+g.p?.stock > 0) && g.linhas.some(l => l.sz || l.cor));
    g.linhas.forEach(l => { if (!(+l.qtd > 0)) return; const k0 = temVar ? (l.sz || '') + '|' + (l.cor || '') : '_', k = Object.keys(bc).find(x => norm(x) === norm(k0)) || k0; if (bc[k]) tem++; else novo++; }); return { tem, novo }; };
  const estq = p => +p.stock || Object.values(p.variants || {}).reduce((a, b) => a + (+b || 0), 0);
  const escolhedor = (g, gi) => {
    const l = parecidas(produtos, g.produto, g.ref, g.busca).slice(0, 6);
    return `<div class="nf-esc"><p><b>Qual peça você está repondo?</b> O estoque soma nela e nenhuma peça nova é criada.</p>
      <input type="text" class="nf-busca" data-busca="${gi}" value="${esc(g.busca || '')}" placeholder="Procurar pelo nome ou código" autocomplete="off">
      <div class="nf-ops">${l.length ? l.map(x => `<button type="button" data-escolhe="${gi}:${esc(x.p.id)}"${g.p && g.p.id === x.p.id ? ' class="on"' : ''}>${x.p.image ? `<img src="${esc(x.p.image)}" alt="">` : '<i>👔</i>'}<span><b>${esc(x.p.name)}</b><small>${esc(x.p.category || '')}${x.p.price ? ' · ' + brl(+x.p.price) : ''} · ${estq(x.p)} em estoque</small></span></button>`).join('') : '<p class="hint">Nenhuma parecida. Procure pelo nome.</p>'}</div>
      <div class="nf-escb">${g.p ? `<button type="button" data-ehnova="${gi}">É peça nova</button>` : ''}<button type="button" data-fechaesc="${gi}">Fechar</button></div></div>`;
  };
  const cats = D.categorias?.() || [];
  openSheet({ title: 'Conferir a nota', build(body, { close }) {
    const pinta = () => {
      const tq = gs.reduce((a, g) => a + g.linhas.reduce((s, l) => s + (+l.qtd || 0), 0), 0), tc = gs.reduce((a, g) => a + g.linhas.reduce((s, l) => s + (+l.qtd || 0) * (+g.custo || 0), 0), 0);
      body.innerHTML = `<p class="hint">Confira com o papel. Toque nos números, tamanhos e cores pra corrigir. <b>Ponha as fotos aqui mesmo</b>: a peça nova já entra no site com foto em qualidade máxima e descrição escrita sozinha. Sem foto, entra fora do site. Se a peça já existe, toque em <b>🔁 Já tenho — só repor</b>: soma no estoque e não cria outra.</p>
        <label>Fornecedor<input id="nfF" value="${esc(forn)}" maxlength="60"></label>
        <div class="nf-gs">${gs.map((g, gi) => `<div class="nf-g${g.fora ? ' fora' : ''}">
          <div class="nf-h"><div><input class="nf-nome" data-g="${gi}" data-f="produto" value="${esc(g.p ? g.p.name : g.produto)}" ${g.p ? 'disabled' : ''}><small>${g.p ? `${icon('check', 13)} já tenho: só repõe o estoque` : '✨ peça nova'}${g.ref ? ' · ref ' + esc(g.ref) : ''}</small>
            ${g.fora ? '' : `<button type="button" class="nf-repor${g.p ? ' troca' : ''}" data-repor="${gi}">${g.p ? 'Não é essa peça? Trocar' : '🔁 Já tenho — só repor'}</button>`}</div>
            <button type="button" class="ibtn" data-tira="${gi}" title="${g.fora ? 'Voltar' : 'Não dar entrada'}">${g.fora ? icon('plus', 15) : icon('x', 15)}</button></div>
          ${g.escolhe ? escolhedor(g, gi) : ''}
          ${g.fora ? '' : `<div class="nf-pr"><label>Custo (R$)<input type="number" step="0.01" min="0" data-g="${gi}" data-f="custo" value="${g.custo || ''}"></label><label>A prazo — cartão (R$)<input type="number" step="0.01" min="0" data-g="${gi}" data-f="venda" value="${g.venda || ''}" placeholder="${g.custo ? 'sugestão ' + Math.ceil(g.custo * 2.2) : ''}"></label><label>À vista — Pix/dinheiro (R$)<input type="number" step="0.01" min="0" data-g="${gi}" data-f="vista" value="${g.vista || ''}" placeholder="${g.venda && D.desconto?.() ? 'sugestão ' + Math.floor(g.venda * (1 - D.desconto() / 100)) : 'opcional'}"></label>${g.p ? '' : `<label>Categoria<select data-g="${gi}" data-f="cat"><option value="">Escolha…</option>${cats.map(c => `<option${g.cat === c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`}</div>
          ${g.fora ? '' : `<div class="nf-mid"><div class="nf-fts">${(g.fotos || []).map((f, fi) => `<span class="nf-ft"><img src="${f.url}" alt=""><button type="button" data-tirafoto="${gi}:${fi}" aria-label="Tirar foto">×</button>${fi ? '' : '<em>capa</em>'}</span>`).join('')}${(g.fotos || []).length < 4 ? `<button type="button" class="nf-addft" data-fotos="${gi}">📷<span>${(g.fotos || []).length ? 'Mais fotos' : g.p ? 'Pôr fotos' : 'Fotos da peça'}</span></button>` : ''}</div>
            ${g.p ? '' : `<label class="nf-ia"><input type="checkbox" data-g="${gi}" data-f="ia"${g.ia !== false ? ' checked' : ''}> ✨ Escrever a descrição sozinho</label>`}</div>`}
          <div class="nf-ls">${g.linhas.map((l, li) => `<div><input class="nf-sz" data-g="${gi}" data-l="${li}" data-c="sz" value="${esc(l.sz || '')}" placeholder="Tam." maxlength="8"><input class="nf-cor" data-g="${gi}" data-l="${li}" data-c="cor" value="${esc(l.cor || '')}" placeholder="Cor" maxlength="30"><input type="number" min="0" step="1" data-g="${gi}" data-l="${li}" value="${l.qtd}"><small>un.</small></div>`).join('')}<button type="button" class="nf-addl" data-addl="${gi}">+ Tamanho / cor</button></div>${op.cod ? (i => `<p class="nf-bcinfo">🏷️ ${i.tem ? `${i.tem} já com código` : ''}${i.tem && i.novo ? ' · ' : ''}${i.novo ? `<b>${i.novo} ${i.novo === 1 ? 'código novo' : 'códigos novos'}</b> na entrada` : ''}</p>`)(codInfo(g)) : ''}`}</div>`).join('')}</div>
        <div class="vd-l vd-t"><span>${tq} peças</span><b>${brl(tc)}</b></div>
        <label class="checkline"><input type="checkbox" id="nfPago"> Paguei agora com dinheiro do caixa (lança como despesa)</label>
        <div class="nf-cod"><label class="checkline"><input type="checkbox" id="nfCod"${op.cod ? ' checked' : ''}> 🏷️ Gerar o código de barras de cada tamanho/cor que ainda não tem</label>
          <label class="checkline"><input type="checkbox" id="nfImp"${op.imp ? ' checked' : ''}> 🖨️ Abrir as etiquetas para imprimir no fim</label></div>
        <div class="form-actions"><button type="button" class="primary" id="nfOk">Dar entrada no estoque</button></div>`;
    };
    pinta();
    body.addEventListener('input', e => {
      const t = e.target; if (t.dataset.busca == null) return;
      const gi = +t.dataset.busca, g = gs[gi]; g.busca = t.value; forn = body.querySelector('#nfF').value;
      const pos = t.selectionStart; pinta(); const n = body.querySelector(`[data-busca="${gi}"]`); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { /* ok */ } }
    });
    body.addEventListener('change', e => {
      if (e.target.dataset.busca != null) return;
      if (e.target.id === 'nfCod' || e.target.id === 'nfImp') { op.cod = body.querySelector('#nfCod').checked; op.imp = body.querySelector('#nfImp').checked; if (op.imp) { op.cod = true; } forn = body.querySelector('#nfF').value; const pg = body.querySelector('#nfPago').checked; pinta(); body.querySelector('#nfPago').checked = pg; return; }
      const t = e.target, gi = t.dataset.g; if (gi == null) return; const g = gs[+gi];
      if (t.dataset.c) { const l = g.linhas[+t.dataset.l]; l[t.dataset.c] = t.dataset.c === 'sz' ? t.value.trim().toUpperCase() : cap(t.value); return; }
      if (t.dataset.f === 'ia') { g.ia = t.checked; return; }
      if (t.dataset.l != null) g.linhas[+t.dataset.l].qtd = Math.max(0, Math.round(+t.value || 0));
      else if (t.dataset.f === 'custo') g.custo = r2(t.value); else if (t.dataset.f === 'venda') { g.venda = r2(t.value); forn = body.querySelector('#nfF').value; pinta(); return; } else if (t.dataset.f === 'vista') g.vista = r2(t.value); else if (t.dataset.f === 'cat') g.cat = t.value; else if (t.dataset.f === 'produto') g.produto = t.value.trim();
      if (t.dataset.l != null || t.dataset.f === 'custo') { const f = body.querySelector('#nfF').value; forn = f; pinta(); }
    });
    body.addEventListener('click', async e => {
      const ff = e.target.closest('[data-fotos]'), tf = e.target.closest('[data-tirafoto]'), al = e.target.closest('[data-addl]');
      if (ff || tf || al) { forn = body.querySelector('#nfF').value; }
      if (ff) { const g = gs[+ff.dataset.fotos], i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true;
        i.onchange = () => { g.fotos = [...(g.fotos || []), ...[...i.files].filter(f => /^image\//.test(f.type)).map(f => ({ file: f, url: URL.createObjectURL(f) }))].slice(0, 4); pinta(); }; i.click(); return; }
      if (tf) { const [a, b] = tf.dataset.tirafoto.split(':').map(Number); gs[a].fotos.splice(b, 1); pinta(); return; }
      if (al) { gs[+al.dataset.addl].linhas.push({ sz: '', cor: '', qtd: 1 }); pinta(); return; }
      const rp = e.target.closest('[data-repor]'), es = e.target.closest('[data-escolhe]'), en = e.target.closest('[data-ehnova]'), fe = e.target.closest('[data-fechaesc]');
      if (rp || es || en || fe) forn = body.querySelector('#nfF').value;
      if (rp) { const g = gs[+rp.dataset.repor]; g.escolhe = !g.escolhe; g.busca = ''; pinta(); body.querySelector(`[data-busca="${rp.dataset.repor}"]`)?.focus(); return; }
      if (es) { const [gi, id] = es.dataset.escolhe.split(':'), g = gs[+gi], p = produtos.find(x => x.id === id); if (!p) return;
        g.p = p; g.cat = p.category || ''; if (!g.venda) g.venda = +p.price || 0; if (!g.vista && +p.precoVista > 0) g.vista = +p.precoVista; g.escolhe = false; g.manual = true; pinta(); toast(`Vai repor “${p.name}”.`, { type: 'success', duration: 2500 }); return; }
      if (en) { const g = gs[+en.dataset.ehnova]; g.p = null; g.cat = ''; g.escolhe = false; pinta(); return; }
      if (fe) { gs[+fe.dataset.fechaesc].escolhe = false; pinta(); return; }
      const x = e.target.closest('[data-tira]'); if (x) { forn = body.querySelector('#nfF').value; gs[+x.dataset.tira].fora = !gs[+x.dataset.tira].fora; pinta(); return; }
      if (!e.target.closest('#nfOk')) return;
      forn = body.querySelector('#nfF').value.trim();
      const ok = gs.filter(g => !g.fora && g.linhas.some(l => l.qtd > 0));
      const semCat = ok.find(g => !g.p && !g.cat); if (semCat) return toast(`Escolha a categoria de “${semCat.produto}”.`, { type: 'error' });
      const vazia = ok.find(g => g.linhas.some(l => l.qtd > 0 && !l.sz && !l.cor) && g.linhas.some(l => l.sz || l.cor)); if (vazia) return toast(`Em “${vazia.p ? vazia.p.name : vazia.produto}” tem uma linha sem tamanho e sem cor. Preencha ou ponha 0.`, { type: 'error', duration: 7000 });
      const semPreco = ok.find(g => !g.p && !(g.venda > 0)); if (semPreco) return toast(`Ponha o preço de venda de “${semPreco.produto}”.`, { type: 'error' });
      const b = body.querySelector('#nfOk'); b.disabled = true; b.textContent = 'Dando entrada…';
      try { const et = await grava(ok, forn, body.querySelector('#nfPago').checked); await acabamento(ok, b);
        let nc = 0; if (op.cod) { b.textContent = 'Gerando os códigos de barras…'; try { nc = await codigos(et); } catch (err) { console.error(err); toast('A entrada foi feita, mas os códigos não foram gerados. Gere em Etiquetas em folha.', { type: 'error', duration: 9000 }); } }
        close(); if (op.imp) abrirLote(et);
        toast(`Entrada feita: ${ok.reduce((a, g) => a + g.linhas.reduce((s, l) => s + l.qtd, 0), 0)} peças.${nc ? ` ${nc} ${nc === 1 ? 'código de barras gerado' : 'códigos de barras gerados'}.` : ''} ${ok.some(g => !g.p && !(g.fotos || []).length) ? 'Peças novas sem foto ficam fora do site até pôr a foto.' : ok.some(g => !g.p) ? 'As peças novas já estão no site.' : ''}`, { type: 'success', duration: 15000, action: { label: 'Imprimir etiquetas', onClick: () => abrirLote(et) } }); }
      catch (err) { console.error(err); b.disabled = false; b.textContent = 'Dar entrada no estoque'; toast('Não consegui dar entrada. Confira a internet. Nada foi gravado.', { type: 'error' }); }
    });
  } });
}

/* gera o código de barras das linhas que ainda não têm (mesmo gerador das etiquetas: 8 números, mesmo começo da peça) */
async function codigos(et) {
  const { getDoc, doc } = D.fs, ps = {};
  for (const id of [...new Set(et.map(x => x.p.id))]) { const s = await getDoc(doc(D.db, 'products', id)); if (s.exists()) ps[id] = { id, ...s.data() }; }
  const falta = et.map(x => ({ p: ps[x.p.id], k: x.k, n: x.n })).filter(x => x.p && !(x.p.barcodes || {})[x.k]);
  const n = new Set(falta.map(x => x.p.id + '§' + x.k)).size;
  if (n) await garanteCodigos(falta);
  return n;
}

/* ---------- depois da entrada: fotos em qualidade máxima, descrição pela IA e peça nova já no site ---------- */
async function acabamento(gs, bt) {
  const fazer = gs.filter(g => (g.fotos || []).length || (!g.p && g.ia !== false && chave()));
  if (!fazer.length) return;
  const { doc, updateDoc } = D.fs; let n = 0;
  for (const g of fazer) {
    n++; bt.textContent = `Acabando as peças ${n} de ${fazer.length}…`;
    const urls = [];
    for (const [fi, f] of (g.fotos || []).entries()) { bt.textContent = `Peça ${n}/${fazer.length}: enviando foto ${fi + 1} de ${g.fotos.length}…`; try { urls.push(await window.bcEnviaFoto(f.file)); } catch (e) { console.error(e); toast('Uma foto não foi enviada. Dá pra pôr depois em Produtos.', { type: 'error' }); } }
    const dados = {};
    if (urls.length) {
      const antes = g.p ? (Array.isArray(g.p.images) && g.p.images.length ? g.p.images : (g.p.image ? [g.p.image] : [])) : [];
      const imgs = [...antes, ...urls].slice(0, 4); Object.assign(dados, { images: imgs, image: imgs[0] });
      if (!g.p) dados.active = true;
    }
    if (!g.p && g.ia !== false && chave()) {
      bt.textContent = `Peça ${n}/${fazer.length}: escrevendo a descrição…`;
      try {
        const b64 = (await Promise.all((g.fotos || []).slice(0, 2).map(f => reduz(f.file)))).filter(Boolean);
        const { escreveDescricao } = await import('./descricao.js?v=8');
        const tx = await escreveDescricao({ nome: g.produto, categoria: g.cat, referencia: g.ref || '', tamanhos: [...new Set(g.linhas.map(l => l.sz).filter(Boolean))].join(', '), cores: [...new Set(g.linhas.map(l => l.cor).filter(Boolean))].join(', ') }, b64, D.C?.name);
        if (tx) dados.description = tx;
      } catch (e) { console.warn('descrição', e); }
    }
    if (Object.keys(dados).length) { dados.updatedAt = new Date().toISOString(); try { await updateDoc(doc(D.db, 'products', g._id), dados); } catch (e) { console.error(e); } }
  }
}

/* ---------- grava tudo de uma vez ---------- */
async function grava(gs, forn, pago) {
  const { runTransaction, doc, collection, setDoc } = D.fs, agora = new Date().toISOString(), hoje = agora.slice(0, 10);
  const juntaLista = (txt, novos) => { const l = String(txt || '').split(',').map(x => x.trim()).filter(Boolean); novos.forEach(n => { if (n && !l.some(x => norm(x) === norm(n))) l.push(n); }); return l.join(', '); };
  const cref = doc(collection(D.db, 'compras')), novos = gs.filter(g => !g.p).map(g => ({ g, ref: doc(collection(D.db, 'products')) }));
  await runTransaction(D.db, async tx => {
    const ex = gs.filter(g => g.p), snaps = {};
    for (const g of ex) snaps[g.p.id] = await tx.get(doc(D.db, 'products', g.p.id));
    for (const g of ex) {
      const s = snaps[g.p.id]; if (!s.exists()) continue;
      const p = s.data(), variants = { ...(p.variants || {}) }, temVar = Object.keys(variants).length > 0 || (!(+p.stock > 0) && g.linhas.some(l => l.sz || l.cor));
      let stock = +p.stock || 0;
      g.linhas.forEach(l => { if (!l.qtd) return; if (temVar) { const k0 = (l.sz || '') + '|' + (l.cor || ''), k = Object.keys(variants).find(x => norm(x) === norm(k0)) || k0; variants[k] = (+variants[k] || 0) + l.qtd; l.k = k; } else { stock += l.qtd; l.k = '_'; } });
      if (temVar) stock = Object.values(variants).reduce((a, b) => a + (+b || 0), 0);
      tx.update(doc(D.db, 'products', g.p.id), { variants, stock, sizes: juntaLista(p.sizes, g.linhas.map(l => l.sz)), colors: juntaLista(p.colors, g.linhas.map(l => l.cor)), ...(g.custo > 0 ? apaga('custo') : {}), ...(g.venda > 0 && !(+p.price > 0) ? { price: g.venda } : {}), ...(g.vista > 0 ? { precoVista: g.vista } : {}), updatedAt: agora });
    }
    for (const g of ex) if (g.custo > 0 && snaps[g.p.id].exists()) poePriv(tx, g.p.id, { custo: g.custo });
    for (const { g, ref } of novos) {
      poePriv(tx, ref.id, { ...(g.custo > 0 ? { custo: g.custo } : {}), ...(forn ? { fornecedor: forn } : {}) });
      const temVar = g.linhas.some(l => l.sz || l.cor), variants = {};
      if (temVar) g.linhas.forEach(l => { if (l.qtd) variants[(l.sz || '') + '|' + (l.cor || '')] = l.qtd; });
      tx.set(ref, { name: g.produto, model: '', ref: g.ref || '', collection: '', category: g.cat, description: '', price: g.venda, precoVista: g.vista > 0 ? g.vista : 0, salePrice: 0, onSale: false, featured: false, matchWith: '',
        sizes: [...new Set(g.linhas.map(l => l.sz).filter(Boolean))].join(', '), colors: [...new Set(g.linhas.map(l => l.cor).filter(Boolean))].join(', '),
        stock: g.linhas.reduce((a, l) => a + l.qtd, 0), variants, image: '', images: [], colorPhotos: [], video: '', active: false, origem: 'nota', createdAt: agora, updatedAt: agora });
    }
    gs.forEach(g => { g._id = g.p?.id || novos.find(n => n.g === g).ref.id; });
    const itens = gs.flatMap(g => g.linhas.filter(l => l.qtd).map(l => ({ pid: g.p?.id || novos.find(n => n.g === g).ref.id, key: l.k || ((l.sz || l.cor) ? (l.sz || '') + '|' + (l.cor || '') : '_'), nome: g.p?.name || g.produto, label: [l.sz, l.cor].filter(Boolean).join(' · '), qtd: l.qtd, custo: g.custo || 0 })));
    tx.set(cref, { fornecedor: forn, itens, total: r2(itens.reduce((a, i) => a + i.qtd * i.custo, 0)), data: hoje, em: agora, por: D.email(), origem: 'foto da nota' });
  });
  const et = gs.flatMap(g => { const id = g.p?.id || novos.find(n => n.g === g).ref.id; return g.linhas.filter(l => l.qtd).map(l => ({ p: { id, name: g.p?.name || g.produto }, k: l.k || ((l.sz || l.cor) ? (l.sz || '') + '|' + (l.cor || '') : '_'), n: l.qtd })); });
  if (pago) { const tot = r2(gs.reduce((a, g) => a + g.linhas.reduce((s, l) => s + l.qtd * (+g.custo || 0), 0), 0)); if (tot > 0) await setDoc(doc(collection(D.db, 'caixa')), { tipo: 'despesa', valor: tot, categoria: 'Mercadoria', forma: 'dinheiro', desc: 'Compra ' + (forn || 'fornecedor'), data: hoje, em: agora, por: D.email() }); }
  return et;
}
export { pedeChave };
