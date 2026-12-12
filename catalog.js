/* ============================================================
   catalog.js — categorias configuráveis e cores com atalhos que aprendem.

   Onde fica salvo (documento settings/store, o mesmo das outras configurações):
     categories   lista de nomes, na ordem que aparece na loja
     colorUsage   { chave: { n: "Verde militar", c: 4 } }  quantas vezes cada cor foi usada
     colorHidden  chaves de atalhos que a dona tirou da lista
   O produto continua guardando só texto: category "Blusas" e colors "Preto, Rosa".
   Por isso a loja antiga continua funcionando sem mudança nos produtos.
   ============================================================ */
import { doc, setDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { toast, confirmDialog, promptDialog, openSheet, icon } from './ui.js';

const DEFAULT_CATS = ['Camisas sociais', 'Camisas casuais', 'Camisetas', 'Polos', 'Calças sociais', 'Calças casuais', 'Bermudas', 'Blazers', 'Acessórios'];
const DEFAULT_COLORS = ['Preto', 'Branco', 'Azul marinho', 'Azul', 'Verde', 'Bege', 'Cinza', 'Marrom'];
const COLOR_MAX = 20, SHORTCUT_MAX = 12, CAT_MAX = 30;

/* Mesma lista da loja, para a bolinha de cor combinar com a vitrine. Os nomes mais longos vêm antes. */
const COLOR_HEX = [["off white", "#f3ede0"], ["offwhite", "#f3ede0"], ["branco gelo", "#eef1f3"], ["gelo", "#e8edf0"], ["marfim", "#f4edd8"], ["perola", "#efe9dc"], ["cinza chumbo", "#3f4348"], ["chumbo", "#3f4348"], ["cinza escuro", "#555a5f"], ["cinza claro", "#c7c9cc"], ["cinza mescla", "#9ea2a6"], ["mescla", "#a7aaad"], ["grafite", "#43464b"], ["cinza", "#8e9196"], ["prata", "#c0c0c0"], ["azul marinho", "#1f2a44"], ["marinho", "#1f2a44"], ["azul petroleo", "#1d4e5f"], ["petroleo", "#1d4e5f"], ["azul royal", "#2848b0"], ["azul bic", "#1f3fb3"], ["azul cobalto", "#0047ab"], ["cobalto", "#0047ab"], ["azul indigo", "#2e3a87"], ["indigo", "#2e3a87"], ["azul celeste", "#8cc4ec"], ["azul ceu", "#8cc4ec"], ["azul claro", "#a9cdf0"], ["azul bebe", "#cfe3f7"], ["azul turquesa", "#2fb5b0"], ["azul escuro", "#1b2f5c"], ["jeans escuro", "#2f4566"], ["jeans claro", "#8fa9cc"], ["jeans", "#4a6fa5"], ["azul", "#3b6fb6"], ["verde militar", "#4f5b33"], ["verde musgo", "#5a6232"], ["musgo", "#5a6232"], ["verde oliva", "#6b7a3a"], ["oliva", "#6b7a3a"], ["verde bandeira", "#0f8a3c"], ["verde limao", "#9bd13a"], ["verde agua", "#9fd8cb"], ["verde menta", "#a8e0c5"], ["menta", "#a8e0c5"], ["verde escuro", "#24462f"], ["verde claro", "#8fcf9f"], ["verde", "#3f8f5b"], ["caqui", "#b5a27a"], ["khaki", "#b5a27a"], ["kaki", "#b5a27a"], ["fendi", "#a79c8e"], ["amendoa", "#d9c3a1"], ["areia", "#e0cfae"], ["bege", "#d8c3a5"], ["creme", "#f6ecd2"], ["champagne", "#ead9b8"], ["nude", "#e3c1a6"], ["camel", "#b98b57"], ["caramelo", "#b87333"], ["cafe", "#4b3226"], ["tabaco", "#6e4a2e"], ["castanho", "#6a4128"], ["chocolate", "#4e2f1f"], ["marrom", "#7a4b2a"], ["terracota", "#b9573a"], ["telha", "#b5523b"], ["ferrugem", "#a3441f"], ["vinho", "#6d1a2b"], ["bordo", "#6b1e2e"], ["marsala", "#8a3a3f"], ["ameixa", "#5b2a48"], ["berinjela", "#4a2240"], ["vermelho", "#c62828"], ["rosa bebe", "#f4c9d4"], ["rosa claro", "#f4c9d4"], ["rosa", "#f0a8bd"], ["pink", "#e83e8c"], ["fucsia", "#c2185b"], ["salmao", "#f4a58a"], ["coral", "#f2765f"], ["goiaba", "#e5707e"], ["laranja", "#f08a24"], ["amarelo ouro", "#e8b21f"], ["mostarda", "#d4a017"], ["amarelo", "#f6d54a"], ["dourado", "#c9a24a"], ["ouro", "#c9a24a"], ["roxo", "#7b4fa3"], ["lilas", "#b79fd1"], ["lavanda", "#c4b3e0"], ["violeta", "#7f3fbf"], ["turquesa", "#2fb5b0"], ["preto", "#1a1a1a"], ["branco", "#ffffff"]];

export const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
const slug = s => norm(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
const hexOf = n => { const x = String(n ?? '').match(/#[0-9a-f]{6}\b/i); if (x) return x[0]; const t = norm(n), f = COLOR_HEX.find(([k]) => t.includes(k)); return f ? f[1] : (t ? 'linear-gradient(135deg,#d9d9d9,#7d7d7d)' : ''); };
export const colorHex = hexOf;
const dotStyle = n => { const h = hexOf(n); return h ? ` style="background:${h}"` : ''; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const cleanColor = s => {
  const t = String(s ?? '').replace(/[,;]/g, ' ').replace(/\s+/g, ' ').trim();
  return t ? t.charAt(0).toLocaleUpperCase('pt-BR') + t.slice(1) : '';
};

let db, getProducts = () => [], onColorsChange = () => {};
let cats = null;               // null = a dona ainda não configurou: vale a lista padrão
let usage = {}, hidden = [];
let selectedCat = '';
let colors = [], originalKeys = new Set(), editingShortcuts = false;

export function initCatalog(opts) {
  db = opts.db; getProducts = opts.getProducts; onColorsChange = opts.onColorsChange || onColorsChange;
  $('#catManage').innerHTML = icon('sliders', 18) + '<span>Gerenciar</span>';
  $('#catManage').onclick = openCategoryManager;
  $('#catPicker').addEventListener('click', onCatClick);
  const input = $('#colorInput');
  $('#colorAdd').onclick = () => { addColor(input.value); input.focus(); };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addColor(input.value); } });
  input.addEventListener('input', () => {
    if (/[,;]/.test(input.value)) addColor(input.value); else renderShortcuts();
  });
  $('#colorEdit').onclick = () => { editingShortcuts = !editingShortcuts; renderShortcuts(); };
  $('#colorSelected').addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (b) removeColor(b.dataset.rm);
  });
  $('#colorShortcuts').addEventListener('click', onShortcutClick);
  renderCategoryPicker(); renderColors();
}

/* Chamado quando as configurações chegam do Firestore */
export function loadCatalog(s = {}) {
  cats = Array.isArray(s.categories) ? s.categories.map(x => String(x).trim()).filter(Boolean) : null;
  usage = s.colorUsage && typeof s.colorUsage === 'object' ? s.colorUsage : {};
  hidden = Array.isArray(s.colorHidden) ? s.colorHidden : [];
  renderCategoryPicker(); renderColors();
}

const persist = patch => setDoc(doc(db, 'settings', 'store'), { ...patch, updatedAt: new Date().toISOString() }, { merge: true });

/* =============================== CATEGORIAS =============================== */
export function allCategories() {
  const out = [...(cats ?? DEFAULT_CATS)], seen = new Set(out.map(norm));
  const add = c => { c = String(c || '').trim(); if (c && !seen.has(norm(c))) { seen.add(norm(c)); out.push(c); } };
  getProducts().forEach(p => add(p.category));
  add(selectedCat);
  return out;
}
const countOf = name => getProducts().filter(p => norm(p.category || 'Outros') === norm(name)).length;
const catError = (name, ignore = '') => {
  if (name.length > CAT_MAX) return 'Use no máximo ' + CAT_MAX + ' letras.';
  if (allCategories().some(c => norm(c) === norm(name) && norm(c) !== norm(ignore))) return 'Essa categoria já existe.';
  return '';
};

export const getCategory = () => selectedCat;
export function setCategory(name) { selectedCat = String(name || '').trim(); $('#productCategory').value = selectedCat; renderCategoryPicker(); }

export function renderCategoryPicker() {
  const box = $('#catPicker'); if (!box) return;
  box.innerHTML = allCategories().map(c => {
    const on = norm(c) === norm(selectedCat);
    return `<button type="button" class="chip${on ? ' on' : ''}" role="radio" aria-checked="${on}" data-cat="${esc(c)}">${on ? icon('check', 16) : ''}${esc(c)}</button>`;
  }).join('') + `<button type="button" class="chip add" data-newcat>${icon('plus', 16)}Nova categoria</button>`;
}

async function onCatClick(e) {
  if (e.target.closest('[data-newcat]')) return newCategoryFlow();
  const b = e.target.closest('[data-cat]'); if (!b) return;
  setCategory(b.dataset.cat);
}

async function newCategoryFlow() {
  const name = await promptDialog({
    title: 'Nova categoria', message: 'Ex.: Biquínis, Pijamas, Bolsas, Perfumes…',
    label: 'Nome da categoria', placeholder: 'Nome da categoria', confirmText: 'Criar categoria', maxLength: CAT_MAX, validate: v => catError(v)
  });
  if (!name) return;
  const before = cats;
  cats = [...allCategories(), name];
  setCategory(name);
  try { await persist({ categories: cats }); toast('Categoria “' + name + '” criada.', { type: 'success' }); }
  catch (err) { console.error(err); cats = before; toast('Não consegui salvar a categoria. Confira a conexão.', { type: 'error' }); }
}

export function openCategoryManager() {
  let redraw = null;
  const onProducts = () => redraw && redraw();   // a lista de produtos mudou: refaz as contagens
  document.addEventListener('catalog:products', onProducts);
  openSheet({
    title: 'Categorias',
    onClose() { document.removeEventListener('catalog:products', onProducts); renderCategoryPicker(); onCatsChanged && onCatsChanged(); },
    build(body) {
      const draw = () => {
        const list = allCategories();
        body.innerHTML = `<form class="cat-add" id="catAddForm"><input id="catAddInput" maxlength="${CAT_MAX}" placeholder="Nome da categoria" autocomplete="off" aria-label="Nome da nova categoria"><button class="btn btn-primary" type="submit">${icon('plus', 18)}Adicionar</button></form>
<div class="cat-list">${list.map((c, i) => `<div class="cat-row"><div class="nm"><b>${esc(c)}</b><small>${countOf(c)} ${countOf(c) === 1 ? 'produto' : 'produtos'}</small></div>
<button type="button" class="ibtn" data-up="${i}" aria-label="Subir ${esc(c)}" ${i === 0 ? 'disabled' : ''}>${icon('up', 18)}</button>
<button type="button" class="ibtn" data-down="${i}" aria-label="Descer ${esc(c)}" ${i === list.length - 1 ? 'disabled' : ''}>${icon('down', 18)}</button>
<button type="button" class="ibtn" data-ren="${i}" aria-label="Renomear ${esc(c)}">${icon('edit', 18)}</button>
<button type="button" class="ibtn bad" data-del="${i}" aria-label="Apagar ${esc(c)}">${icon('trash', 18)}</button></div>`).join('')}</div>
<p class="sheet-note">A ordem daqui é a ordem dos botões de categoria na loja. Só aparecem na loja as categorias que têm produtos.</p>`;
      };
      const save = async (next, okMsg) => {
        const before = cats; cats = next;
        try { await persist({ categories: cats }); if (okMsg) toast(okMsg, { type: 'success' }); }
        catch (err) { console.error(err); cats = before; toast('Não consegui salvar. Confira a conexão.', { type: 'error' }); }
        draw();
      };
      body.addEventListener('submit', async e => {
        e.preventDefault();
        const input = body.querySelector('#catAddInput'), name = input.value.trim().replace(/\s+/g, ' ');
        if (!name) { input.focus(); return; }
        const err = catError(name);
        if (err) { toast(err, { type: 'error' }); input.focus(); return; }
        await save([...allCategories(), name], 'Categoria “' + name + '” criada.');
      });
      body.addEventListener('click', async e => {
        const t = e.target.closest('button'); if (!t) return;
        const list = allCategories(), d = t.dataset;
        if (d.up != null || d.down != null) {
          const i = Number(d.up ?? d.down), j = d.up != null ? i - 1 : i + 1;
          if (j < 0 || j >= list.length) return;
          [list[i], list[j]] = [list[j], list[i]];
          await save(list);
        } else if (d.ren != null) {
          const i = Number(d.ren), old = list[i], n = countOf(old);
          const name = await promptDialog({
            title: 'Renomear categoria', message: n ? n + (n === 1 ? ' produto vai' : ' produtos vão') + ' para o novo nome.' : '',
            label: 'Novo nome', value: old, confirmText: 'Salvar nome', maxLength: CAT_MAX, validate: v => catError(v, old)
          });
          if (!name || name === old) return;
          try {
            await renameProducts(old, name);
            if (norm(selectedCat) === norm(old)) setCategory(name);
            list[i] = name;
            await save(list, 'Categoria renomeada para “' + name + '”.');
          } catch (err) { console.error(err); toast('Não consegui renomear. Tente de novo.', { type: 'error' }); }
        } else if (d.del != null) {
          const i = Number(d.del), name = list[i], n = countOf(name);
          if (n > 0) {
            await confirmDialog({ title: 'Ainda tem produtos aqui', message: n + (n === 1 ? ' produto está' : ' produtos estão') + ' em “' + name + '”. Troque a categoria deles antes de apagar.', confirmText: 'Entendi', hideCancel: true });
            return;
          }
          const ok = await confirmDialog({ title: 'Apagar “' + name + '”?', message: 'A categoria some da lista. Nenhum produto é apagado.', confirmText: 'Apagar categoria', danger: true });
          if (!ok) return;
          const had = selectedCat;
          list.splice(i, 1);
          if (norm(had) === norm(name)) setCategory('');
          await save(list);
          toast('Categoria “' + name + '” apagada.', {
            action: { label: 'Desfazer', onClick: () => { const back = allCategories(); back.splice(Math.min(i, back.length), 0, name); cats = back; persist({ categories: back }).catch(console.error); renderCategoryPicker(); onCatsChanged && onCatsChanged(); } }
          });
        }
      });
      redraw = draw;
      draw();
    }
  });
}
let onCatsChanged = null;
export const onCategoriesChanged = fn => { onCatsChanged = fn; };

async function renameProducts(from, to) {
  const items = getProducts().filter(p => norm(p.category || 'Outros') === norm(from));
  for (let i = 0; i < items.length; i += 400) {
    const batch = writeBatch(db);
    items.slice(i, i + 400).forEach(p => batch.update(doc(db, 'products', p.id), { category: to, updatedAt: new Date().toISOString() }));
    await batch.commit();
  }
}

/* ================================= CORES ================================== */
export const getColorsString = () => colors.join(', ');

export function setColors(str, { fromProduct = false } = {}) {
  colors = String(str || '').split(',').map(cleanColor).filter(Boolean).slice(0, COLOR_MAX);
  originalKeys = fromProduct ? new Set(colors.map(slug)) : new Set();
  $('#colorInput').value = '';
  syncColors(false);
}

function syncColors(notify = true) {
  $('#productColors').value = getColorsString();
  renderColors();
  if (notify) onColorsChange();
}

const known = name => { const k = slug(name); return usage[k]?.n || DEFAULT_COLORS.find(d => slug(d) === k) || name; };

function addColor(raw) {
  const input = $('#colorInput');
  const parts = String(raw || '').split(/[,;]/).map(cleanColor).filter(Boolean);
  if (!parts.length) { input.value = ''; return; }
  let added = 0;
  for (const p of parts) {
    const k = slug(p); if (!k) continue;
    if (colors.some(c => slug(c) === k)) { shake(k); continue; }
    if (colors.length >= COLOR_MAX) { toast('No máximo ' + COLOR_MAX + ' cores por peça.', { type: 'error' }); break; }
    colors.push(known(p)); added++;
  }
  input.value = '';
  if (added) syncColors(); else renderColors();
}
/* Se ela digitou uma cor e foi direto para "Salvar", a cor não se perde */
export function commitPendingColor() { const v = $('#colorInput').value; if (v.trim()) addColor(v); }

function removeColor(name) { colors = colors.filter(c => c !== name); syncColors(); }
function shake(k) {
  const chip = [...document.querySelectorAll('#colorSelected .chip')].find(c => slug(c.dataset.name) === k);
  if (chip) { chip.classList.remove('shake'); void chip.offsetWidth; chip.classList.add('shake'); }
}

function shortcutList(filter) {
  const f = norm(filter);
  const learned = Object.entries(usage).filter(([k, v]) => v && v.c > 0 && v.n && !hidden.includes(k))
    .sort((a, b) => b[1].c - a[1].c || String(a[1].n).localeCompare(b[1].n, 'pt-BR')).map(([k, v]) => ({ key: k, name: v.n }));
  const defaults = DEFAULT_COLORS.map(n => ({ key: slug(n), name: n })).filter(d => !hidden.includes(d.key) && !learned.some(l => l.key === d.key));
  if (f) return [...learned, ...defaults].filter(x => norm(x.name).includes(f)).slice(0, SHORTCUT_MAX);
  const base = learned.slice(0, SHORTCUT_MAX);
  if (base.length < 8) base.push(...defaults.slice(0, 8 - base.length));
  return base;
}

function renderColors() {
  const sel = $('#colorSelected'); if (!sel) return;
  sel.innerHTML = colors.map(c => `<span class="chip rmv" data-name="${esc(c)}"><i class="dot"${dotStyle(c)}></i>${esc(c)}<button type="button" class="rm" data-rm="${esc(c)}" aria-label="Tirar a cor ${esc(c)}">${icon('x', 14)}</button></span>`).join('');
  sel.style.display = colors.length ? '' : 'none';
  renderShortcuts();
}

function renderShortcuts() {
  const box = $('#colorShortcuts'); if (!box) return;
  const typed = $('#colorInput').value, list = shortcutList(typed);
  $('#colorShortLbl').textContent = typed.trim() ? 'Sugestões' : 'Mais usadas';
  $('#colorEdit').textContent = editingShortcuts ? 'Concluir' : 'Editar atalhos';
  $('#colorEdit').classList.toggle('on', editingShortcuts);
  $('#colorEdit').hidden = !!typed.trim();
  box.innerHTML = list.map(x => {
    const on = colors.some(c => slug(c) === x.key);
    return editingShortcuts
      ? `<span class="chip rmv" data-hide="${esc(x.key)}" data-name="${esc(x.name)}"><i class="dot"${dotStyle(x.name)}></i>${esc(x.name)}<button type="button" class="rm" data-hide="${esc(x.key)}" aria-label="Tirar o atalho ${esc(x.name)}">${icon('x', 14)}</button></span>`
      : `<button type="button" class="chip${on ? ' on' : ''}" data-pick="${esc(x.name)}" aria-pressed="${on}"><i class="dot"${dotStyle(x.name)}></i>${esc(x.name)}${on ? icon('check', 15) : ''}</button>`;
  }).join('') || `<p class="cp-empty">${typed.trim() ? 'Nenhum atalho com esse nome. Toque em Adicionar para usar “' + esc(cleanColor(typed)) + '”.' : 'Sem atalhos por enquanto. Escreva uma cor acima.'}</p>`;
  const hint = $('#colorHint');
  if (hint) hint.hidden = !!typed.trim() || editingShortcuts;
}

async function onShortcutClick(e) {
  const hide = e.target.closest('[data-hide]');
  if (hide) return hideShortcut(hide.dataset.hide);
  const pick = e.target.closest('[data-pick]'); if (!pick) return;
  const name = pick.dataset.pick, k = slug(name);
  if (colors.some(c => slug(c) === k)) { colors = colors.filter(c => slug(c) !== k); syncColors(); }
  else {
    if (colors.length >= COLOR_MAX) return toast('No máximo ' + COLOR_MAX + ' cores por peça.', { type: 'error' });
    colors.push(name); $('#colorInput').value = ''; syncColors();
  }
}

async function hideShortcut(key) {
  const name = (usage[key] && usage[key].n) || DEFAULT_COLORS.find(d => slug(d) === key) || key;
  const before = hidden;
  hidden = [...hidden, key]; renderShortcuts();
  const save = list => persist({ colorHidden: list }).catch(err => { console.error(err); toast('Não consegui salvar o atalho.', { type: 'error' }); });
  save(hidden);
  toast('Atalho “' + name + '” tirado.', { action: { label: 'Desfazer', onClick: () => { hidden = before; renderShortcuts(); save(hidden); } } });
}

/* Depois que o produto é salvo: as cores novas ganham +1 e sobem nos atalhos. */
export async function learnColors() {
  const patch = {}, fresh = {};
  colors.forEach(n => {
    const k = slug(n); if (!k || originalKeys.has(k)) return;
    const cur = usage[k], rec = { n: (cur && cur.n) || n, c: ((cur && cur.c) || 0) + 1 };
    usage[k] = rec; fresh[k] = rec;
  });
  if (Object.keys(fresh).length) patch.colorUsage = fresh;
  const keep = hidden.filter(k => !colors.some(c => slug(c) === k));
  if (keep.length !== hidden.length) { hidden = keep; patch.colorHidden = keep; }
  if (!Object.keys(patch).length) return;
  try { await persist(patch); } catch (err) { console.error('Não deu para aprender as cores agora', err); }
  renderShortcuts();
}
