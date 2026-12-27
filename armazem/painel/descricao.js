/* Descrição automática da peça com IA (Gemini), a partir do nome, dos detalhes e da FOTO.
   - Botão "Escrever descrição" no campo Descrição (Mais detalhes).
   - Automático: ao tocar em "Próximo" com a descrição vazia, escreve sozinho em segundo plano.
   Nunca apaga o que o dono escreveu; só preenche se estiver vazio ou se ele pedir "Escrever de novo".
   Vai para o Google só: fotos da peça e dados do produto (nada de cliente). Chave do Gemini fica só no aparelho (bc-ia-chave). */
import { toast } from './ui.js';
import { pedeChave } from './notafoto.js?v=12';
import { getCategory, getColorsString } from './catalog.js';

const KEY = 'bc-ia-chave';
const MODELOS = ['gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite'];
const $ = s => document.querySelector(s);
const chave = () => { try { return localStorage.getItem(KEY) || ''; } catch (_) { return ''; } };
const val = id => (document.getElementById(id)?.value || '').trim();
let fotos = () => [], ocupado = false, LOJA = 'a loja';

export function initDescricao({ getFotos, loja }) {
  fotos = getFotos || fotos; LOJA = loja || LOJA;
  const ta = $('#productDescription'); if (!ta || ta._ia) return; ta._ia = 1;
  ta.rows = 6; ta.placeholder = 'Escrita automática pela foto e pelo nome da peça. Você pode mudar à vontade.';
  const bar = document.createElement('div'); bar.className = 'ia-desc';
  bar.innerHTML = '<button type="button" class="secondary ia-bt" id="iaDescBt">✨ Escrever descrição</button><small id="iaDescSt" aria-live="polite"></small>';
  ta.closest('label').after(bar);
  const bt = bar.querySelector('#iaDescBt');
  const pinta = () => { bt.textContent = ta.value.trim() ? '✨ Escrever de novo' : '✨ Escrever descrição'; };
  ta.addEventListener('input', pinta); new MutationObserver(pinta).observe(ta, { attributes: true }); pinta();
  bt.onclick = async () => {
    if (ta.value.trim() && !confirm('Trocar a descrição atual por uma nova?')) return;
    await gerar({ manual: true }); pinta();
  };
  // automático: ao sair da primeira tela com a descrição vazia
  document.addEventListener('click', e => {
    if (!e.target.closest('.fp-prox')) return;
    if (!ta.value.trim() && val('productName').length >= 4 && chave()) gerar({ manual: false }).then(pinta);
  }, true);
}

/* foto da peça → JPEG pequeno em base64 */
async function foto64(url) {
  try {
    let u = String(url || '');
    if (/res\.cloudinary\.com\/.+\/upload\//.test(u)) u = u.replace('/upload/', '/upload/w_900,q_80,f_jpg/');
    const blob = await (await fetch(u, { mode: 'cors' })).blob();
    const bm = await createImageBitmap(blob);
    const f = Math.min(1, 900 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
    c.width = Math.round(bm.width * f); c.height = Math.round(bm.height * f);
    c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.82).split(',')[1];
  } catch (_) { return null; }
}

function dados() {
  let cat = ''; try { cat = getCategory() || ''; } catch (_) {}
  let cores = val('productColors'); try { cores = getColorsString() || cores; } catch (_) {}
  const d = { nome: val('productName'), categoria: cat, modelo: val('productModel'), colecao: val('productCollection'), marca: val('productMarca'),
    referencia: val('productRef'), tamanhos: val('productSizes'), cores, observacao: val('productObs') };
  Object.keys(d).forEach(k => { if (!d[k]) delete d[k]; });
  return d;
}

const PROMPT = d => `Você é redator de uma loja de moda masculina no Brasil (${LOJA}).
Escreva a DESCRIÇÃO DE PRODUTO para a vitrine online desta peça, usando a(s) FOTO(S) e os dados abaixo.

Dados cadastrados: ${JSON.stringify(d)}

Regras:
- Português do Brasil, sem erros de ortografia, acentuação ou concordância. Tom elegante, direto e confiável.
- Fale DESTA peça: tipo de peça, modelagem/caimento, gola, mangas, botões, bolsos, cor, textura e detalhes que aparecem na foto ou nos dados.
- NÃO invente o que não dá para ver nem está nos dados: composição do tecido (ex.: "100% algodão"), marca, medidas, origem, garantia, preço, prazo de entrega. Se o tecido não estiver nos dados, descreva só o que se vê (ex.: "tecido liso", "trama aparente").
- Sem exageros ("o melhor", "perfeito", "imperdível"), sem emojis, sem hashtags, sem CAIXA ALTA.
- Formato (texto simples, quebras de linha normais):
  1º parágrafo: 2 a 3 frases apresentando a peça e onde usar (trabalho, eventos, dia a dia), conforme o estilo dela.
  Depois uma linha em branco e "Destaques:" seguido de 3 a 5 linhas começando com "• ", cada uma com um detalhe concreto.
  Se houver tamanhos ou cores nos dados, a última linha é "• Disponível em: ..." com eles.
- No máximo 110 palavras no total.
Responda SOMENTE com JSON: {"descricao":"..."}`;

async function gerar({ manual }) {
  if (ocupado) return; const ta = $('#productDescription'), st = $('#iaDescSt'), bt = $('#iaDescBt');
  const d = dados();
  if (!d.nome || d.nome.length < 3) { if (manual) toast('Escreva o nome da peça primeiro.', { type: 'error' }); return; }
  let k = chave(); if (!k && manual) k = await pedeChave(); if (!k) return;
  ocupado = true; if (bt) { bt.disabled = true; bt.textContent = '✨ Escrevendo…'; } if (st) st.textContent = 'Olhando a foto e os detalhes da peça…';
  try {
    const urls = (fotos() || []).filter(Boolean).slice(0, 2);
    const imgs = (await Promise.all(urls.map(foto64))).filter(Boolean);
    const parts = [{ text: PROMPT(d) }, ...imgs.map(b => ({ inline_data: { mime_type: 'image/jpeg', data: b } }))];
    let texto = '', ultimo = '';
    for (const m of MODELOS) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
          body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.4, responseMimeType: 'application/json', maxOutputTokens: 1024 } }) });
        const j = await r.json().catch(() => ({}));
        if (r.status === 400 && /API key/i.test(JSON.stringify(j))) { try { localStorage.removeItem(KEY); } catch (_) {} throw Object.assign(new Error('chave'), { fim: 1 }); }
        if (!r.ok) { ultimo = j?.error?.message || ('erro ' + r.status); continue; }
        const t = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
        texto = String(JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).descricao || '').trim();
        if (texto) break;
      } catch (e) { if (e.fim) throw e; ultimo = e.message; }
    }
    if (!texto) throw new Error(ultimo || 'sem resposta');
    if (!manual && ta.value.trim()) return;          // ele começou a escrever enquanto a IA pensava: não apaga
    ta.value = texto.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n');
    ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new Event('change', { bubbles: true }));
    if (st) st.textContent = imgs.length ? 'Escrita pela foto e pelo nome. Confira antes de salvar.' : 'Escrita pelo nome (sem foto). Com foto fica mais certa.';
    if (!manual) toast('Descrição da peça escrita. Ela fica em "Mais detalhes" — confira antes de salvar.', { type: 'success', duration: 5000 });
    window.HREfeitos?.confirma?.(bt, 'Pronto', 1400);
  } catch (e) {
    console.warn('descrição IA', e);
    if (st) st.textContent = '';
    if (manual) toast(e.message === 'chave' ? 'A chave do Google não funcionou. Toque de novo para colocar outra.' : 'Não consegui escrever agora. Confira a internet e tente de novo.', { type: 'error' });
  } finally { ocupado = false; if (bt) bt.disabled = false; }
}

/* usada pela entrada pela foto da nota: escreve a descrição de uma peça nova sem abrir o formulário */
export async function escreveDescricao(d, imgsB64 = [], loja) {
  const k = chave(); if (!k) return '';
  if (loja) LOJA = loja;
  const parts = [{ text: PROMPT(d) }, ...imgsB64.slice(0, 2).map(b => ({ inline_data: { mime_type: 'image/jpeg', data: b } }))];
  for (const m of MODELOS) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: 0.4, responseMimeType: 'application/json', maxOutputTokens: 1024 } }) });
      if (!r.ok) continue;
      const j = await r.json(); const t = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      const tx = String(JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).descricao || '').trim();
      if (tx) return tx.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n');
    } catch (_) { /* tenta o próximo modelo */ }
  }
  return '';
}

