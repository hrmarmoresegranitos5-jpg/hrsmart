/* importar.js — traz as peças do sistema antigo (SMB Store) pro painel, uma vez só.
   O arquivo importar-smb.json é gerado a partir dos relatórios em Excel do SMB (código da etiqueta, nome,
   grupo, estoque e preço). Aparece um cartão na aba Produtos com o resumo; nada é gravado sem o toque em Importar. */
import { toast, confirmDialog, icon } from './ui.js';
const pl = (n, s, p) => (+n === 1 ? '1 ' + s : (+n || 0) + ' ' + (p || s + 's'));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let D = null, dados = null;

export async function initImportar(deps) {
  D = deps;
  try { const r = await fetch('./importar-smb.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return; dados = await r.json(); } catch (e) { return; }
  if (!dados || !Array.isArray(dados.itens) || !dados.itens.length) return;
  let feito = null;
  try { const s = await D.fs.getDoc(D.fs.doc(D.db, 'settings', 'importacoes')); feito = s.exists() ? s.data()[dados.id] : null; } catch (e) { console.warn('importar', e); return; } // sem confirmar no servidor não oferece: importar de novo regravaria as peças
  if (feito || D.products().some(p => String(p.id).startsWith('smb-'))) return;
  try { await jaExistem(); } catch (e) { console.warn('importar', e); return; }
  mostraCartao();
}

/* Confere no banco TODAS as peças (o painel só carrega as 40 primeiras): nada que já existe é regravado */
let TEM = null;
async function jaExistem() {
  if (TEM) return TEM;
  const tem = new Set(), sem0 = c => String(c).replace(/^0+(?=\d)/, '');
  D.products().forEach(p => (p.codes || []).forEach(c => tem.add(sem0(c))));
  const s = await D.fs.getDocs(D.fs.collection(D.db, 'products'));
  s.docs.forEach(d => { tem.add('id:' + d.id); (d.data().codes || []).forEach(c => tem.add(sem0(c))); });
  return (TEM = tem);
}
function mostraCartao() {
  const alvo = document.getElementById('tab-produtos'); if (!alvo || document.getElementById('impCard')) return;
  const tem = TEM, novos = dados.itens.filter(i => !tem.has(String(i.code).replace(/^0+(?=\d)/, '')) && !tem.has('id:smb-' + i.code));
  const porCat = {}; novos.forEach(i => { porCat[i.categoria] = (porCat[i.categoria] || 0) + 1; });
  const semPreco = novos.filter(i => !(i.preco > 0)).length, unidades = novos.reduce((a, i) => a + (i.estoque || 0), 0);
  const c = document.createElement('section'); c.id = 'impCard'; c.className = 'imp-card';
  if (!novos.length) return;
  const esgot = novos.filter(i => !(i.estoque > 0)).length;
  if (Date.now() - (() => { try { return +localStorage.getItem('bc-imp-depois') || 0; } catch (e) { return 0; } })() < 6 * 3600e3) return;   // "Depois": volta só daqui a umas horas
  c.innerHTML = `<div class="imp-linha">${icon('tag', 20)}<div><b>${novos.length} peças do SMB prontas para entrar</b><small>${unidades} unidades em estoque, com código e preço</small></div><button type="button" class="primary" id="impGo">Importar</button><button type="button" class="linkbtn" id="impNao">Depois</button></div>
    <details class="imp-lista"><summary>Ver quais são</summary>
    <div class="imp-cats">${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<span>${esc(k)} <b>${n}</b></span>`).join('')}</div>
    ${semPreco ? `<p class="hint">${pl(semPreco, 'peça')} sem preço no SMB: entram com preço zerado pra você conferir.</p>` : ''}${esgot ? `<p class="hint">${esgot} sem estoque agora: aparecem como esgotadas.</p>` : ''}
    <div>${novos.map(i => `<div><code>${esc(i.code)}</code><span>${esc(i.nome)}</span><small>${esc(i.categoria)}</small><b>${i.preco > 0 ? brl(i.preco) : '—'}</b><em>${i.estoque}</em></div>`).join('')}</div></details>`;
  alvo.insertBefore(c, alvo.firstChild);
  c.querySelector('#impNao').onclick = () => { try { localStorage.setItem('bc-imp-depois', Date.now()); } catch (e) { /* sem acesso */ } c.remove(); };
  c.querySelector('#impGo').onclick = () => importar(novos, c);
}

async function importar(novos, card) {
  if (!(await confirmDialog({ title: `Importar ${novos.length} peças?`, message: 'Elas entram no painel e aparecem no site da loja, com o código da etiqueta, o estoque e o preço do SMB. Depois é só colocar as fotos.', confirmText: 'Importar' }))) return;
  const btn = card.querySelector('#impGo'); btn.disabled = true;
  try { TEM = null; await jaExistem(); novos = novos.filter(x => !TEM.has('id:smb-' + x.code) && !TEM.has(String(x.code).replace(/^0+(?=\d)/, ''))); } catch (e) { btn.disabled = false; return toast('Não consegui conferir as peças. Confira a internet e tente de novo.', { type: 'error' }); }
  if (!novos.length) { card.remove(); return toast('Essas peças já estão no painel.', { type: 'success' }); }
  const { writeBatch, doc, collection, setDoc } = D.fs, agora = Date.now();
  try {
    for (let i = 0; i < novos.length; i += 400) {
      const b = writeBatch(D.db);
      novos.slice(i, i + 400).forEach((x, n) => {
        const t = new Date(agora - (i + n) * 1000).toISOString();
        b.set(doc(D.db, 'products', 'smb-' + x.code), { name: x.nome, model: '', collection: '', category: x.categoria, description: '', price: +x.preco || 0, salePrice: 0, onSale: false, featured: false, matchWith: '',
          sizes: '', colors: '', stock: Math.max(0, Math.round(+x.estoque || 0)), variants: {}, image: '', images: [], colorPhotos: [], video: '',
          barcodes: { _: x.code }, codes: [x.code], origem: 'smb', smbGrupo: x.grupo || '', createdAt: t, updatedAt: t });
      });
      btn.textContent = `Importando… ${Math.min(i + 400, novos.length)}/${novos.length}`;
      await b.commit();
    }
    await setDoc(doc(D.db, 'settings', 'importacoes'), { [dados.id]: new Date().toISOString() }, { merge: true });
    card.remove();
    toast(`${novos.length} peças importadas. Agora é só bipar na aba Vender e colocar as fotos.`, { type: 'success', duration: 8000 });
  } catch (e) {
    console.error(e); btn.disabled = false; btn.textContent = 'Importar';
    toast('Não consegui importar: confira a internet e tente de novo.', { type: 'error', duration: 8000 });
  }
}
