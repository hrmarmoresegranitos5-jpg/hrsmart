/* vitrine.js — o que o site mostra + aviso de "Avise-me quando chegar".
   1) Chave "Ocultar peças esgotadas no site" (settings/store.ocultarEsgotadas; a loja lê dali). Fica na aba Loja e em Produtos › Esgotadas.
   2) Cartão "N clientes esperando peça que já chegou", que leva para Resultados. */
import { toast } from './ui.js';
let D = null, oculta = false, avisos = [], pecas = [], esg = false, ligado = false;
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const chave = () => `<label class="hr-chave-l natal-linha"><span>Ocultar peças esgotadas no site<small>${oculta ? 'O cliente só vê o que tem no estoque. A peça volta sozinha quando chegar.' : 'Desligado: a esgotada aparece no fim da lista, com "Avise-me quando chegar".'}</small></span><input type="checkbox" class="hr-chave" data-vt-esg aria-label="Ocultar peças esgotadas no site"${oculta ? ' checked' : ''}></label>`;
function chegou(a) {
  const p = pecas.find(x => x.id === a.productId); if (!p || p.active === false) return false;
  if (p.variants && Object.keys(p.variants).length) return Object.entries(p.variants).some(([k, v]) => { const [s, c] = k.split('|'); return +v > 0 && (!a.size || s === a.size) && (!a.color || c === a.color); });
  return +p.stock > 0;
}
function caixa(id, alvo, antes) {
  let c = document.getElementById(id); if (c) return c;
  if (!alvo) return null;
  c = document.createElement('div'); c.id = id; c.className = 'settings-shell vt-cx'; if (antes) alvo.insertBefore(c, antes); else alvo.prepend(c); return c;
}
function pinta() {
  if (!ligado) return;
  const n = avisos.filter(chegou).length, av = n ? `<button type="button" class="btn btn-soft vt-av" data-vt-ver><span>${pl(n, 'cliente esperando', 'clientes esperando')} peça que já chegou</span><b>Avisar</b></button>` : '';
  const loja = caixa('vtLoja', document.getElementById('tab-dados')), lista = document.getElementById('adminProducts'), prod = caixa('vtProd', lista && lista.parentElement, lista);
  if (loja && !loja.querySelector(':disabled')) loja.innerHTML = chave();
  if (prod && !prod.querySelector(':disabled')) prod.innerHTML = av + (esg ? chave() : '');
}
export function vitrineLista(produtos, filtro) { pecas = produtos; esg = filtro === 'esgotadas'; pinta(); }
export async function vitrineLogin() {
  const { doc, getDoc, getDocs, collection } = D.fs; ligado = true;
  try { const s = await getDoc(doc(D.db, 'settings', 'store')); oculta = s.exists() && s.data().ocultarEsgotadas === true; } catch (e) { console.warn('vitrine', e); }
  pinta();
  try { avisos = (await getDocs(collection(D.db, 'avisos'))).docs.map(d => ({ id: d.id, ...d.data() })).filter(a => a.status !== 'avisado'); } catch (e) { console.warn('avisos', e); }
  pinta();
}
export function vitrineLogout() { ligado = false; avisos = []; pecas = []; ['vtLoja', 'vtProd'].forEach(i => document.getElementById(i)?.remove()); }
export function initVitrine(deps) {
  D = deps;
  const st = document.createElement('style'); st.textContent = '.vt-cx:empty{display:none}.vt-av{width:100%;min-height:48px;margin:0 0 12px;white-space:normal;display:flex!important;justify-content:space-between!important;text-align:left;gap:12px}#vtLoja,#vtProd{padding:0!important;margin:0!important;min-height:0!important;background:none!important;border:0!important;box-shadow:none!important}'; document.head.appendChild(st);
  document.addEventListener('click', e => { if (e.target.closest('[data-vt-ver]')) document.querySelector('.admin-tabs [data-tab="resultados"]')?.click(); });
  document.addEventListener('change', async e => {
    const c = e.target.closest('[data-vt-esg]'); if (!c) return;
    const quer = c.checked; c.disabled = true;
    try {
      if (navigator.onLine === false) throw new Error('sem internet');
      await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'store'), { ocultarEsgotadas: quer, updatedAt: new Date().toISOString() }, { merge: true });
      oculta = quer; toast(quer ? 'Pronto. O site mostra só o que tem no estoque.' : 'Pronto. As esgotadas voltaram para o site.', { type: 'success' });
    } catch (err) { console.error(err); c.checked = !quer; toast('Não consegui salvar. Confira a internet.', { type: 'error' }); }
    c.disabled = false; pinta();
  });
}
