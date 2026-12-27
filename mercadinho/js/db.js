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
async function fbConsertar() {
  if (!navigator.onLine || pend > 0) return;
  try { if (Date.now() - (+localStorage.getItem('fb_fix') || 0) < 300000) return; localStorage.setItem('fb_fix', Date.now()); } catch { return; }
  try { const dbs = (await indexedDB.databases?.()) || []; dbs.filter(d => /^firestore\//.test(d.name || '')).forEach(d => indexedDB.deleteDatabase(d.name)); } catch { }
  setTimeout(() => location.reload(), 600);
}
addEventListener('error', e => { if (fbCorrompido(e.message || e.error?.message)) fbConsertar(); });
addEventListener('unhandledrejection', e => { if (fbCorrompido(e.reason?.message || e.reason)) fbConsertar(); });

// voltou agora da página do Google (a janelinha estava bloqueada): kit/login/volta.js
const voltando = () => { try { return !!sessionStorage.getItem('hr_volta'); } catch { return false; } };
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
    if (voltando()) try { await (await import('../../kit/login/volta.js?v=1')).volta(fa, cfg, auth); } catch (e) { console.warn(e); }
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
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) return (await import('../../kit/login/volta.js?v=1')).vai(fa, cfg, p);
        if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return;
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
      // Lista vazia vinda só da cópia do aparelho não é "não tem nada": espera a nuvem confirmar, se este aparelho nunca leu esta lista (PADRAO-LOJA-HR, regra 2)
      const k = `hr_leu_m_${this.bid || ''}_${col}`; let passou = false;
      return ff.onSnapshot(this._q(col, filtro), { includeMetadataChanges: true }, s => {
        const nuvem = !s.metadata.fromCache; if (nuvem) try { if (!localStorage.getItem(k)) localStorage.setItem(k, '1'); } catch { }
        if (!passou) { if (!nuvem && s.empty) { let leu = false; try { leu = !!localStorage.getItem(k); } catch { } if (!leu) return; } passou = true; } else if (!s.docChanges().length) return;
        cb(s.docs.map(d => ({ ...d.data(), id: d.id })));
      }, e => console.error(col, e));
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
  // Leitura que não confunde "não existe" com "não consegui ler": insiste e, se não der, avisa com o código 'sem-leitura'
  async le(col, id, vezes = 5) {
    if (this.modo !== 'firebase') return this.get(col, id);
    for (let n = 1; ; n++) {
      try { const d = await ff.getDoc(ff.doc(fs, this._path(col), id)); if (d.exists()) { const x = d.data(); return { ...x, id: d.id }; } if (!d.metadata.fromCache) return null; }
      catch (e) { if (e.code === 'permission-denied') return null; console.warn('leitura', col, n, e.code || e); }
      if (n >= vezes || !navigator.onLine) throw Object.assign(new Error('sem leitura'), { code: 'sem-leitura' });
      await new Promise(k => setTimeout(k, 500 * n));
    }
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

  // Soma 1 num contador e devolve o novo valor, numa transação (dois aparelhos ao mesmo tempo nunca recebem o mesmo). Precisa de internet.
  async proximo(col, id, campo) {
    if (this.modo !== 'firebase') { const o = this._lread(col), n = (+(o[id] || {})[campo] || 0) + 1; o[id] = { ...(o[id] || {}), [campo]: n }; this._lwrite(col, o); return n; }
    const ref = ff.doc(fs, this._path(col), id);
    return ff.runTransaction(fs, async tx => { const d = await tx.get(ref), n = (d.exists() ? +d.data()[campo] || 0 : 0) + 1; tx.set(ref, { [campo]: n }, { merge: true }); return n; });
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
