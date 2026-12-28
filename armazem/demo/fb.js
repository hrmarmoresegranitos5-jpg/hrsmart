/* fb.js: banco de mentira da demonstração. Mesmas funções do Firebase que a loja e o painel usam, mas tudo fica só neste aparelho
   (localStorage). A loja e o painel conversam entre si: pedido feito no site aparece no painel na hora, e o estoque baixa nos dois.
   Nada sai do aparelho. Todo dia a demonstração recomeça com vendas "de hoje". */
import { semente, FOTO_NOTA, descreve } from './seed.js?v=3';
const K = 'adg-demo', hoje = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const VER = 3;
class Timestamp { constructor(ms) { this.ms = ms; this.seconds = Math.floor(ms / 1000); this.nanoseconds = 0; } toDate() { return new Date(this.ms); } toMillis() { return this.ms; } toJSON() { return { __ts: this.ms }; } valueOf() { return this.ms; } }
const volta = (k, v) => v && typeof v === 'object' && v.__ts ? new Timestamp(v.__ts) : v;
const copia = v => v === undefined ? undefined : JSON.parse(JSON.stringify(v), volta);
let B = null;
function le() { try { const t = localStorage.getItem(K); if (t) { const x = JSON.parse(t, volta); if (x.v === VER && x.dia === hoje()) return x; } } catch (e) { /* sem acesso */ } return null; }
function novo() { return { v: VER, dia: hoje(), d: copia(semente(hoje())) }; }
function guarda() { try { localStorage.setItem(K, JSON.stringify(B)); } catch (e) { console.warn('demo: sem espaço, segue só na memória'); } }
B = le(); if (!B) { B = novo(); guarda(); }
const ouve = new Set(); let av = 0;
const avisa = () => { if (av) return; av = setTimeout(() => { av = 0; ouve.forEach(f => f()); }, 0); };
addEventListener('storage', e => { if (e.key === K && e.newValue) { const n = le(); if (n) { B = n; avisa(); } } });

/* ---------- referências ---------- */
const rid = () => { const a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', b = crypto.getRandomValues(new Uint8Array(20)); return [...b].map(x => a[x % 62]).join(''); };
export const initializeApp = () => ({ demo: true }), getFirestore = () => ({ demo: true }), initializeFirestore = getFirestore, persistentLocalCache = () => ({}), persistentMultipleTabManager = () => ({});
export const terminate = async () => {}, clearIndexedDbPersistence = async () => {};
export const collection = (db, ...p) => ({ tipo: 'col', path: p.join('/') });
export const doc = (a, ...p) => { const path = a.tipo === 'col' ? a.path + '/' + (p[0] || rid()) : p.join('/'), i = path.lastIndexOf('/'); return { tipo: 'doc', path, id: path.slice(i + 1), c: path.slice(0, i) }; };
const APAGA = { __apaga: 1 }, AGORA = { __agora: 1 };
export const deleteField = () => APAGA, serverTimestamp = () => AGORA;
const simples = v => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Timestamp) && !(v instanceof Date) && v !== APAGA && v !== AGORA;
const limpa = v => v === AGORA ? new Timestamp(Date.now()) : Array.isArray(v) ? v.map(limpa) : simples(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== APAGA).map(([k, x]) => [k, limpa(x)])) : v;
function junta(a, b) { const r = { ...a }; for (const [k, v] of Object.entries(b)) { if (v === undefined) continue; if (v === APAGA) delete r[k]; else if (simples(v) && simples(r[k])) r[k] = junta(r[k], v); else r[k] = limpa(v); } return r; }
const col = c => (B.d[c] = B.d[c] || {});
const erro = (code, m) => Object.assign(new Error(m || code), { code });
function poe(op) {
  const { t, r, v, o } = op, c = col(r.c);
  if (t === 'del') { delete c[r.id]; return; }
  if (t === 'set') { c[r.id] = o && o.merge ? junta(c[r.id] || {}, v) : limpa(v); return; }
  if (!c[r.id]) throw erro('not-found', 'documento não existe');
  const n = { ...c[r.id] };
  for (const [k, x] of Object.entries(v)) {
    const p = k.split('.'); let a = n; for (const s of p.slice(0, -1)) a = a[s] = { ...(a[s] || {}) };
    const u = p[p.length - 1]; if (x === APAGA) delete a[u]; else a[u] = limpa(x);
  }
  c[r.id] = n;
}
/* sempre em cima do que a outra tela (loja ou painel) já gravou */
function grava(ops) { const n = le(); if (n) B = n; const antes = copia(B.d); try { ops.forEach(poe); } catch (e) { B.d = antes; throw e; } B.d = copia(B.d); guarda(); avisa(); }
const vai = async ops => { await new Promise(r => setTimeout(r, 90)); grava(ops); };
export const setDoc = (r, v, o) => vai([{ t: 'set', r, v, o }]), updateDoc = (r, v) => vai([{ t: 'upd', r, v }]), deleteDoc = r => vai([{ t: 'del', r }]);
export const addDoc = async (c, v) => { const r = doc(c); await vai([{ t: 'set', r, v }]); return r; };
export function writeBatch() { const ops = [], b = { set(r, v, o) { ops.push({ t: 'set', r, v, o }); return b; }, update(r, v) { ops.push({ t: 'upd', r, v }); return b; }, delete(r) { ops.push({ t: 'del', r }); return b; }, commit: () => vai(ops) }; return b; }
export async function runTransaction(db, f) { const n = le(); if (n) B = n; const ops = [], tx = { get: async r => snap(r), set(r, v, o) { ops.push({ t: 'set', r, v, o }); return tx; }, update(r, v) { ops.push({ t: 'upd', r, v }); return tx; }, delete(r) { ops.push({ t: 'del', r }); return tx; } }; const x = await f(tx); await vai(ops); return x; }

/* ---------- leitura ---------- */
const META = { fromCache: false, hasPendingWrites: false };
const snap = r => { const v = B.d[r.c]?.[r.id]; return { id: r.id, ref: r, metadata: META, exists: () => v !== undefined, data: () => copia(v), get: k => copia(v?.[k]) }; };
export const where = (k, op, v) => ({ w: [k, op, v] }), orderBy = (k, d = 'asc') => ({ o: [k, d] }), limit = n => ({ l: n }), startAfter = s => ({ s });
export const query = (c, ...r) => ({ tipo: 'q', path: c.path, r: [...(c.r || []), ...r] });
const cmp = (a, b) => { a = a instanceof Timestamp ? a.ms : a; b = b instanceof Timestamp ? b.ms : b; return a < b ? -1 : a > b ? 1 : 0; };
const vale = (x, op, v) => { if (op === 'in') return v.includes(x); if (op === 'array-contains') return Array.isArray(x) && x.includes(v); if (x === undefined || typeof x !== typeof v) return false; const c = cmp(x, v); return { '==': c === 0, '!=': c !== 0, '<': c < 0, '<=': c <= 0, '>': c > 0, '>=': c >= 0 }[op]; };
function busca(q) {
  let l = Object.entries(B.d[q.path] || {}); const r = q.r || [];
  r.filter(x => x.w).forEach(({ w: [k, op, v] }) => { l = l.filter(([, d]) => vale(d[k], op, v)); });
  const os = r.filter(x => x.o); os.forEach(({ o: [k] }) => { l = l.filter(([, d]) => d[k] !== undefined); });
  if (os.length) l.sort((a, b) => { for (const { o: [k, d] } of os) { const c = cmp(a[1][k], b[1][k]); if (c) return d === 'desc' ? -c : c; } return 0; });
  const s = r.find(x => x.s); if (s) { const i = l.findIndex(([id]) => id === s.s.id); l = l.slice(i + 1); }
  const n = r.find(x => x.l); if (n) l = l.slice(0, n.l);
  return l.map(([id]) => snap({ tipo: 'doc', path: q.path + '/' + id, id, c: q.path }));
}
const lote = (docs, mud = []) => ({ docs, size: docs.length, empty: !docs.length, metadata: META, forEach: f => docs.forEach(f), docChanges: () => mud });
const um = r => r.tipo === 'doc';
export const getDoc = async r => { await 0; return snap(r); }, getDocs = async q => { await 0; return lote(busca(q)); };
export const getDocFromServer = getDoc, getDocsFromServer = getDocs;
export function onSnapshot(r, a, b) {
  const f = typeof a === 'function' ? a : b; let ant = null, velho = new Map(), vivo = true;
  const roda = () => {
    if (!vivo) return;
    if (um(r)) { const s = snap(r), t = JSON.stringify(s.data()) || ''; if (t === ant) return; ant = t; return f(s); }
    const ds = busca(r), agora = new Map(ds.map(d => [d.id, [JSON.stringify(d.data()), d]])), t = [...agora].map(([k, x]) => k + x[0]).join('|'); if (t === ant) return; ant = t;
    const mud = []; agora.forEach(([j, d], id) => { const v = velho.get(id); if (!v) mud.push({ type: 'added', doc: d }); else if (v[0] !== j) mud.push({ type: 'modified', doc: d }); }); velho.forEach(([, d], id) => { if (!agora.has(id)) mud.push({ type: 'removed', doc: d }); });
    velho = agora; f(lote(ds, mud));
  };
  setTimeout(roda, 60); ouve.add(roda); return () => { vivo = false; ouve.delete(roda); };
}
export const average = k => ({ avg: k }), count = () => ({ n: 1 });
export const getAggregateFromServer = async (q, o) => { const l = busca(q).map(d => d.data()); return { data: () => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, x.n ? l.length : l.length ? l.reduce((a, d) => a + (+d[x.avg] || 0), 0) / l.length : null])) }; };

/* ---------- entrada (qualquer senha serve: não há conta nenhuma por trás) ---------- */
const DONO = { email: 'loja@armazemdagrife.demo', emailVerified: true, getIdToken: async () => 'demo' };
const auth = { currentUser: null, f: [] }; const fora = () => { try { return sessionStorage.getItem('adg-saiu') === '1'; } catch (e) { return false; } };
const muda = u => { auth.currentUser = u; try { u ? sessionStorage.removeItem('adg-saiu') : sessionStorage.setItem('adg-saiu', '1'); } catch (e) { /* ok */ } auth.f.forEach(f => f(u)); };
export const getAuth = () => auth, initializeAuth = getAuth, indexedDBLocalPersistence = {}, browserLocalPersistence = {}, browserPopupRedirectResolver = {};
export const onAuthStateChanged = (a, f) => { auth.f.push(f); setTimeout(() => { auth.currentUser = fora() ? null : DONO; f(auth.currentUser); }, 150); };
export const signOut = async () => muda(null), signInWithEmailAndPassword = async () => muda(DONO), signInWithPopup = async () => muda(DONO), signInWithCredential = async () => muda(DONO);
export const createUserWithEmailAndPassword = async () => { throw erro('demo'); }, sendEmailVerification = async () => {}, sendPasswordResetEmail = async () => { throw erro('demo'); };
export class GoogleAuthProvider { setCustomParameters() {} static credential() { return {}; } }

/* ---------- fotos: ficam no aparelho, reduzidas ---------- */
const FT = new Map();
export const getStorage = () => ({}), ref = (s, p) => ({ p });
export function uploadBytesResumable(r, blob) {
  return { on(ev, prog, ruim, ok) {
    const fim = u => { FT.set(r.p, u); ok(); };
    if (/^video/.test(blob.type)) return fim(URL.createObjectURL(blob));
    createImageBitmap(blob).then(i => { const k = Math.min(1, 900 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); fim(c.toDataURL('image/jpeg', .8)); }).catch(ruim);
  } };
}
export const getDownloadURL = async r => FT.get(r.p);

/* ---------- serviços de fora: na demonstração respondem com exemplo ou explicam que só ligam no sistema de verdade ---------- */
try { if (!localStorage.getItem('bc-ia-chave')) localStorage.setItem('bc-ia-chave', 'demonstracao-sem-chave-real'); } catch (e) { /* ok */ }
const real = window.fetch.bind(window), js = o => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json' } });
window.fetch = async (u, o) => {
  const s = String(u?.url || u);
  if (s.includes('generativelanguage.googleapis.com')) {
    await new Promise(r => setTimeout(r, 1600)); const t = String(o?.body || '');
    window.dispatchEvent(new CustomEvent('adg-ia'));
    return js({ candidates: [{ content: { parts: [{ text: JSON.stringify(/FORNECEDOR de roupas/.test(t) ? FOTO_NOTA : { descricao: descreve(t) }) }] } }] });
  }
  if (s.startsWith('/api/asaas/')) return js({ ok: false, erro: 'Demonstração: o boleto do Asaas é ligado no sistema de verdade.' });
  return real(u, o);
};
