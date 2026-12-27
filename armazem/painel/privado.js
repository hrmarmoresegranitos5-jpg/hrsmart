/* ============================================================
   privado.js — dados da peça que só o dono pode ler
   O site lê a coleção "products" (é pública). Custo, margem, fornecedor, local e observação
   ficam em privado/produtos → { p: { idDaPeça: { custo, markup, fornecedor, local, obs } } }.
   Regra de ouro: o painel NUNCA grava esses campos em "products"; toda gravação usa apaga() para tirar o antigo.
   Assim, se um campo preenchido aparecer em "products", veio de um painel desatualizado e é o mais novo: ele vale e é movido.
   ============================================================ */
const CAMPOS = { custo: 0, markup: 0, fornecedor: '', local: '', obs: '' };
let D = null, M = {}, lido = false, espera = [], doServidor = false, sem = false;
const cheio = v => v !== undefined && v !== null && v !== '' && v !== 0;
const ref = () => D.fs.doc(D.db, 'privado', 'produtos');

export function initPrivado(deps) { D = deps; }
export function ouvePrivado() {
  lido = false; doServidor = false; sem = false; M = {};
  const para = D.fs.onSnapshot(ref(), { includeMetadataChanges: true }, s => {
    const cache = !!s.metadata?.fromCache; if (!s.exists() && cache) return;   // "não existe" só vale vindo do servidor
    M = (s.exists() && s.data().p) || {}; lido = true; espera.splice(0).forEach(f => f()); D.products().forEach(p => comPriv(p));
    if (!cache && !doServidor) { doServidor = true; setTimeout(() => moveAntigos().catch(e => console.warn('privado', e.code || e)), 1500); }
  }, e => { console.error('privado', e); if (e.code === 'permission-denied') { sem = true; lido = true; espera.splice(0).forEach(f => f()); } });   // regra antiga no Firebase: segue gravando como antes, sem travar o cadastro
  return () => { para(); lido = false; doServidor = false; M = {}; };
}
/* Espera a leitura. Sem ela o custo apareceria vazio e poderia ser salvo por cima. */
export const privPronto = (ms = 9000) => lido ? Promise.resolve() : new Promise((ok, no) => { const t = setTimeout(() => no(new Error('privado não lido')), ms); espera.push(() => { clearTimeout(t); ok(); }); });

/* Junta os dados do dono na peça que veio do banco */
export function comPriv(p, id = p.id) { const m = M[id]; if (m) for (const k in CAMPOS) if (!cheio(p[k]) && m[k] !== undefined) p[k] = m[k]; return p; }
/* Separa: [o que vai para a vitrine, o que é só do dono] */
export function separa(d) { const pub = { ...d }, priv = {}; for (const k in CAMPOS) if (k in pub) { priv[k] = pub[k]; delete pub[k]; } return [pub, priv]; }
export const apaga = (...ks) => sem ? {} : Object.fromEntries((ks.length ? ks : Object.keys(CAMPOS)).map(k => [k, D.fs.deleteField()]));
/* Grava os dados do dono dentro da mesma gravação da peça (transação ou lote): ou entra tudo, ou nada */
export function poePriv(tx, id, dados) { if (!Object.keys(dados).length) return; if (sem) tx.set(D.fs.doc(D.db, 'products', id), dados, { merge: true }); else tx.set(ref(), { p: { [id]: dados } }, { merge: true }); }
export function tiraPriv(tx, id) { if (!sem) tx.set(ref(), { p: { [id]: D.fs.deleteField() } }, { merge: true }); }

/* Peças que ainda têm esses campos na coleção pública: passa para o lugar certo e tira de lá, na mesma transação */
export async function moveAntigos() {
  const { getDocsFromServer, query, collection, where, runTransaction, doc } = D.fs, ids = new Set();
  for (const [k, v] of Object.entries(CAMPOS)) (await getDocsFromServer(query(collection(D.db, 'products'), where(k, v === '' ? '>' : '>=', v)))).docs.forEach(d => ids.add(d.id));
  const l = [...ids];
  for (let i = 0; i < l.length; i += 100) await runTransaction(D.db, async tx => {
    const lote = l.slice(i, i + 100), ps = {}; for (const id of lote) { const s = await tx.get(doc(D.db, 'products', id)); if (s.exists()) ps[id] = s.data(); }
    const p = {}; for (const id in ps) { const d = {}; for (const k in CAMPOS) if (cheio(ps[id][k])) d[k] = ps[id][k]; if (Object.keys(d).length) p[id] = d; }
    if (Object.keys(p).length) tx.set(ref(), { p }, { merge: true });
    for (const id in ps) tx.update(doc(D.db, 'products', id), apaga());
  });
  return l.length;
}
