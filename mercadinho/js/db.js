// Camada de dados do mercadinho: Firebase (o mesmo projeto da HR Smart, login Google + Firestore)
// ou modo demonstração (localStorage). Mesmo padrão de barbearia/js/db.js, com os dados em /mercadinhos/{bid}/...
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
const cfg = window.FIREBASE_CONFIG || {};
const FORCA_DEMO = (() => { // ?demo no endereço abre a versão de teste
  try { if (/[?&]demo\b/.test(location.search)) sessionStorage.setItem('mc_modo', 'demo'); return sessionStorage.getItem('mc_modo') === 'demo'; }
  catch { return /[?&]demo\b/.test(location.search); }
})();
export const CONFIGURADO = !!(cfg.apiKey && !String(cfg.apiKey).startsWith('COLE')) && !FORCA_DEMO;

// Armazenamento seguro: localStorage e, se o navegador bloquear, memória
export const LS = (() => {
  try { const k = '__mc_t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
  catch { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, key: i => Object.keys(m)[i], get length() { return Object.keys(m).length; } }; }
})();
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const limpa = o => JSON.parse(JSON.stringify(o ?? {}));

let fa, ff, auth, fs;
const subsLocal = {};

// Gravações que ainda não chegaram na nuvem (sem internet ficam guardadas no aparelho e sobem sozinhas)
let pend = 0;
const ouvintes = new Set();
export const pendentes = () => pend;
export const aoMudarPendentes = f => ouvintes.add(f);
function acompanhar(p) {
  pend++; ouvintes.forEach(f => f());
  p.catch(e => { console.error(e); dispatchEvent(new CustomEvent('mc-erro', { detail: e })); })
    .finally(() => { pend--; ouvintes.forEach(f => f()); });
}

// Cache do Firebase corrompido no aparelho ("INTERNAL ASSERTION FAILED"): apaga e recarrega (1x a cada 5 min), só com internet e sem venda esperando envio nesta sessão.
const fbCorrompido = m => /INTERNAL ASSERTION FAILED/i.test(String(m || ''));
// Conta as gravações guardadas no aparelho que ainda não subiram (inclusive de sessões anteriores). Na dúvida, devolve 1.
const mutacoesGuardadas = nome => new Promise(res => {
  try {
    const r = indexedDB.open(nome);
    r.onerror = r.onblocked = () => res(1);
    r.onsuccess = () => {
      const db = r.result;
      try {
        if (!db.objectStoreNames.contains('mutations')) { db.close(); return res(0); }
        const c = db.transaction('mutations', 'readonly').objectStore('mutations').count();
        c.onsuccess = () => { db.close(); res(c.result); };
        c.onerror = () => { db.close(); res(1); };
      } catch { try { db.close(); } catch { } res(1); }
    };
  } catch { res(1); }
});
async function fbConsertar() {
  if (!navigator.onLine || pend > 0) return;
  try { if (Date.now() - (+localStorage.getItem('fb_fix') || 0) < 300000) return; localStorage.setItem('fb_fix', Date.now()); } catch { return; }
  let dbs = [];
  try { dbs = ((await indexedDB.databases?.()) || []).filter(d => /^firestore\//.test(d.name || '')); } catch { }
  // Venda feita sem internet (em outra sessão) ainda guardada no aparelho: NÃO apaga, senão ela some.
  for (const d of dbs) if (await mutacoesGuardadas(d.name)) {
    dispatchEvent(new CustomEvent('mc-erro', { detail: { message: 'há vendas guardadas neste aparelho esperando envio. Deixe o app aberto com internet até elas subirem.' } }));
    return;
  }
  dbs.forEach(d => indexedDB.deleteDatabase(d.name));
  setTimeout(() => location.reload(), 600);
}
addEventListener('error', e => { if (fbCorrompido(e.message || e.error?.message)) fbConsertar(); });
addEventListener('unhandledrejection', e => { if (fbCorrompido(e.reason?.message || e.reason)) fbConsertar(); });

export const DB = {
  modo: CONFIGURADO ? 'firebase' : 'demo',
  bid: null,
  user: null,

  async init() {
    if (this.modo !== 'firebase') return;
    const app = (await import(FB + 'firebase-app.js')).initializeApp(cfg);
    fa = await import(FB + 'firebase-auth.js');
    ff = await import(FB + 'firebase-firestore.js');
    auth = fa.getAuth(app);
    auth.languageCode = 'pt';
    try { fs = ff.initializeFirestore(app, { localCache: ff.persistentLocalCache({ tabManager: ff.persistentMultipleTabManager() }) }); }
    catch { fs = ff.getFirestore(app); }
    try { await fa.getRedirectResult(auth); } catch (e) { console.warn(e); }
  },

  // ---------- Login (Google) ----------
  onAuth(cb) {
    if (this.modo === 'firebase') {
      return fa.onAuthStateChanged(auth, u => {
        this.user = u ? { uid: u.uid, email: (u.email || '').toLowerCase(), nome: u.displayName || u.email, foto: u.photoURL } : null;
        cb(this.user);
      });
    }
    this._authCb = cb; const u = JSON.parse(LS.getItem('mc_demo_user') || 'null');
    if (u && LS.getItem('mc_demo_dono')) u.nome = LS.getItem('mc_demo_dono');   // demonstração com o nome do dono de verdade
    this.user = u; setTimeout(() => cb(u), 0);
  },
  async login() {
    if (this.modo === 'firebase') {
      const p = new fa.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await fa.signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) return fa.signInWithRedirect(auth, p);
        if (e.code === 'auth/popup-closed-by-user') return;
        throw e;
      }
      return;
    }
    const u = { uid: 'demo', email: 'dono@mercadinho.demo', nome: LS.getItem('mc_demo_dono') || 'José Carlos (dono)', foto: '' };
    LS.setItem('mc_demo_user', JSON.stringify(u)); this.user = u; this._authCb?.(u);
  },
  async token() { if (this.modo !== 'firebase') return null; return auth.currentUser ? auth.currentUser.getIdToken() : null; },
  async logout() {
    if (this.modo === 'firebase') { await fa.signOut(auth); return location.reload(); }
    LS.removeItem('mc_demo_user'); location.reload();
  },

  // ---------- Caminhos ----------
  _path(col) { return col.startsWith('/') ? col.slice(1) : `mercadinhos/${this.bid}/${col}`; },
  _key(col) { return col.startsWith('/') ? 'mc_root' + col.replace(/\//g, '_') : `mc_${this.bid}_${col}`; },
  _lread(col) { try { return JSON.parse(LS.getItem(this._key(col)) || '{}'); } catch { return {}; } },
  _lwrite(col, o) { LS.setItem(this._key(col), JSON.stringify(o)); (subsLocal[this._key(col)] || []).forEach(f => f()); },
  // filtro: { campo, eq } ou { campo, de, ate } (de <= valor < ate)
  _filtra(arr, f) {
    if (!f) return arr;
    return arr.filter(x => {
      const v = x[f.campo];
      if (f.eq !== undefined) return v === f.eq;
      if (f.de != null && !(v >= f.de)) return false;
      if (f.ate != null && !(v < f.ate)) return false;
      return true;
    });
  },
  _q(col, f) {
    const ref = ff.collection(fs, this._path(col));
    if (!f) return ref;
    const w = [];
    if (f.eq !== undefined) w.push(ff.where(f.campo, '==', f.eq));
    if (f.de != null) w.push(ff.where(f.campo, '>=', f.de));
    if (f.ate != null) w.push(ff.where(f.campo, '<', f.ate));
    return ff.query(ref, ...w);
  },

  // ---------- Leitura ----------
  listen(col, cb, filtro) {
    if (this.modo === 'firebase') {
      return ff.onSnapshot(this._q(col, filtro), s => cb(s.docs.map(d => ({ ...d.data(), id: d.id }))), e => console.error(col, e));
    }
    const k = this._key(col);
    const run = () => cb(this._filtra(Object.entries(this._lread(col)).map(([id, v]) => ({ ...v, id })), filtro));
    (subsLocal[k] = subsLocal[k] || []).push(run); run();
    return () => { subsLocal[k] = subsLocal[k].filter(f => f !== run); };
  },
  async query(col, filtro) {
    if (this.modo === 'firebase') { const s = await ff.getDocs(this._q(col, filtro)); return s.docs.map(d => ({ ...d.data(), id: d.id })); }
    return this._filtra(Object.entries(this._lread(col)).map(([id, v]) => ({ ...v, id })), filtro);
  },
  async get(col, id) {
    if (this.modo === 'firebase') { const d = await ff.getDoc(ff.doc(fs, this._path(col), id)); return d.exists() ? { ...d.data(), id: d.id } : null; }
    const v = this._lread(col)[id]; return v ? { ...v, id } : null;
  },

  // ---------- Escrita ----------
  // Não espera a nuvem (o caixa não pode travar sem internet). Use { esperar: true } quando precisa da confirmação.
  set(col, id, data, merge = true, { esperar = false } = {}) {
    id = id || novoId();
    const d = limpa(data);
    if (this.modo === 'firebase') {
      const p = ff.setDoc(ff.doc(fs, this._path(col), id), d, { merge });
      if (esperar) return p.then(() => id);
      acompanhar(p); return Promise.resolve(id);
    }
    const o = this._lread(col); o[id] = merge ? { ...(o[id] || {}), ...d } : d; this._lwrite(col, o); return Promise.resolve(id);
  },
  del(col, id, { esperar = false } = {}) {
    if (this.modo === 'firebase') { const p = ff.deleteDoc(ff.doc(fs, this._path(col), id)); if (esperar) return p; acompanhar(p); return Promise.resolve(); }
    const o = this._lread(col); delete o[id]; this._lwrite(col, o); return Promise.resolve();
  },
  // ops: [{ op: 'set' | 'del', col, id, data, merge, inc: { campo: quantoSomar } }]  — tudo ou nada
  batch(ops, { esperar = false } = {}) {
    if (this.modo === 'firebase') {
      const b = ff.writeBatch(fs);
      for (const o of ops) {
        const ref = ff.doc(fs, this._path(o.col), o.id);
        if (o.op === 'del') { b.delete(ref); continue; }
        const d = limpa(o.data);
        for (const k in o.inc || {}) d[k] = ff.increment(o.inc[k]);
        b.set(ref, d, { merge: !!o.merge || !!o.inc });
      }
      const p = b.commit();
      if (esperar) return p;
      acompanhar(p); return Promise.resolve();
    }
    for (const o of ops) {
      const c = this._lread(o.col);
      if (o.op === 'del') delete c[o.id];
      else {
        const base = (o.merge || o.inc) ? (c[o.id] || {}) : {};
        const nd = { ...base, ...limpa(o.data) };
        for (const k in o.inc || {}) nd[k] = Math.round(((+base[k] || 0) + o.inc[k]) * 1000) / 1000;
        c[o.id] = nd;
      }
      this._lwrite(o.col, c);
    }
    return Promise.resolve();
  },

  // Confere no servidor antes de gravar (transação): confere(docs) devolve o motivo para recusar, ou nada.
  // ops pode ser uma função (docs) => ops, para montar a gravação com o que está no servidor.
  async batchConferido(conds, confere, ops) {
    const recusa = (motivo, docs) => Object.assign(new Error(motivo), { code: 'conferencia', motivo, docs });
    if (this.modo !== 'firebase') {
      const docs = await Promise.all(conds.map(c => this.get(c.col, c.id)));
      const motivo = confere(docs); if (motivo) throw recusa(motivo, docs);
      const lista = typeof ops === 'function' ? ops(docs) : ops; if (lista.length) await this.batch(lista); return {};
    }
    const semRede = async () => { // sem internet: confere com a cópia do aparelho e grava pela fila, como antes
      let docs = conds.map(() => null);
      try { docs = await Promise.all(conds.map(c => this.get(c.col, c.id))); } catch { }
      const motivo = confere(docs); if (motivo) throw recusa(motivo, docs);
      const lista = typeof ops === 'function' ? ops(docs) : ops; if (lista.length) this.batch(lista);
      return { semConferencia: true };
    };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return semRede();
    try {
      await ff.runTransaction(fs, async t => {
        const lidos = await Promise.all(conds.map(c => t.get(ff.doc(fs, this._path(c.col), c.id))));
        const docs = lidos.map(d => d.exists() ? { ...d.data(), id: d.id } : null);
        const motivo = confere(docs); if (motivo) throw recusa(motivo, docs);
        for (const o of (typeof ops === 'function' ? ops(docs) : ops)) {
          const ref = ff.doc(fs, this._path(o.col), o.id);
          if (o.op === 'del') { t.delete(ref); continue; }
          const d = limpa(o.data);
          for (const k in o.inc || {}) d[k] = ff.increment(o.inc[k]);
          t.set(ref, d, { merge: !!o.merge || !!o.inc });
        }
      });
      return {};
    } catch (e) {
      if (e.code === 'conferencia') throw e;
      if (e.code === 'unavailable' || e.code === 'deadline-exceeded') return semRede();
      throw e;
    }
  },

  // ---------- Mercadinho (documento da empresa) ----------
  async getMerc(bid = this.bid) {
    if (this.modo === 'firebase') { const d = await ff.getDoc(ff.doc(fs, 'mercadinhos', bid)); return d.exists() ? { ...d.data(), id: d.id } : null; }
    const v = JSON.parse(LS.getItem('mc_root_mercadinhos') || '{}')[bid]; return v ? { ...v, id: bid } : null;
  },
  listenMerc(cb) {
    if (this.modo === 'firebase') return ff.onSnapshot(ff.doc(fs, 'mercadinhos', this.bid), d => cb(d.exists() ? { ...d.data(), id: d.id } : null), e => console.error('mercadinho', e));
    const k = 'mc_root_mercadinhos';
    const run = () => { const v = JSON.parse(LS.getItem(k) || '{}')[this.bid]; cb(v ? { ...v, id: this.bid } : null); };
    (subsLocal[k] = subsLocal[k] || []).push(run); run();
    return () => { subsLocal[k] = subsLocal[k].filter(f => f !== run); };
  },
  saveMerc(data) { return this.set('/mercadinhos', this.bid, data, true); },
  // Cria o mercadinho + acesso de dono + marca o convite como usado, numa operação só (as regras exigem as três juntas)
  async criarMercadinho(bid, data, convite) {
    const agora = new Date().toISOString();
    const acesso = { bid, papel: 'dono', nome: this.user.nome || '', sistema: 'mercadinho' };
    const merc = { ...data, convite, donoUid: this.user.uid, donoEmail: this.user.email, donoNome: this.user.nome || '', criadoEm: agora };
    if (this.modo === 'firebase') {
      const b = ff.writeBatch(fs);
      b.set(ff.doc(fs, 'acessos', this.user.email), acesso);
      b.set(ff.doc(fs, 'mercadinhos', bid), limpa(merc));
      b.update(ff.doc(fs, 'convites', convite), { usado: true, usadoPor: this.user.email, usadoEm: agora, bid });
      return b.commit();
    }
    await this.set('/convites', convite, { usado: true, usadoPor: this.user.email, usadoEm: agora, bid });
    await this.set('/mercadinhos', bid, merc, false);
    await this.set('/acessos', this.user.email, acesso, false);
  },
};
