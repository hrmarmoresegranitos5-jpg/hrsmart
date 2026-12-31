// Dados: Firebase (login Google + Firestore) ou demonstração (guardada só neste aparelho)
const FB = 'https://www.gstatic.com/firebasejs/10.12.2/', cfg = window.FIREBASE_CONFIG || {};
let publica = false;
const demo = window.UNHAS_DEMO === true || /[?&]demo\b/.test(location.search);
const RESERVA = 'https://hrmarmoresegranitos5-jpg.github.io';
const copia = o => JSON.parse(JSON.stringify(o));
let ff, fa, fs, auth, mem = {}; const subs = new Set(), PQ = new URLSearchParams(location.search), DIA = `${new URL(import.meta.url).searchParams.get('v')}_${new Date().toLocaleDateString('sv')}`, K = `unhas_demo_v2_${DIA}` + (window.HRCara ? '_c' + HRCara.em : '') + (PQ.get('ramo') || PQ.get('loja') ? '_' + (PQ.get('ramo') || '') + (PQ.get('marca') || PQ.get('loja') || '') : '');
if (demo) try { Object.keys(localStorage).filter(k => k.startsWith('unhas_demo_') && !k.startsWith(`unhas_demo_v2_${DIA}`)).forEach(k => localStorage.removeItem(k)); } catch { } // a demonstração recomeça todo dia e a cada versão, sempre com clientes de hoje e as funções novas
const salva = () => { try { localStorage.setItem(K, JSON.stringify(mem)); } catch { } subs.forEach(f => f()); };

// Cada sistema com a sua gaveta de login e de dados: no mesmo celular, o painel ou outro sistema aberto por trás travava este ("Sem conexão" com a internet boa).
// Aparelho que já usava continua na gaveta antiga: não sai da conta nem perde o que ainda não subiu.
const GAVETA = (() => { try { let g = localStorage.getItem('unhas_gaveta'); if (g === null) localStorage.setItem('unhas_gaveta', g = localStorage.getItem('unhas_marca') ? '' : 'unhas'); return g || undefined; } catch { return undefined; } })();
const destrava = () => { try { return sessionStorage.getItem('hr_destrava') || ''; } catch { return ''; } }, passo = t => { window.HRPasso = t; }, ate = (p, ms) => Promise.race([p, new Promise((_, k) => setTimeout(() => k(Object.assign(new Error('lento'), { code: 'lento' })), ms))]);   // nada espera para sempre
const semCopia = () => { try { return !!sessionStorage.getItem('unhas_sem_copia') || !!destrava(); } catch { return false; } };   // só nesta abertura: a cópia do aparelho travou, lê direto da nuvem

// voltou agora da página do Google (a janelinha estava bloqueada): kit/login/volta.js
const voltando = () => { try { return !!sessionStorage.getItem('hr_volta'); } catch { return false; } };
export const DB = {
  demo, bid: '', user: null,
  async init(publico) {
    publica = !!publico;
    if (demo) { try { mem = JSON.parse(localStorage.getItem(K) || '{}'); } catch { mem = {}; } return; }
    passo('sistema'); const [a, f, l] = await Promise.all([import(FB + 'firebase-app.js'), import(FB + 'firebase-firestore.js'), publico ? null : import(FB + 'firebase-auth.js')]);
    const app = a.initializeApp(cfg, publico ? undefined : GAVETA); ff = f; fa = l;
    try { fs = ff.initializeFirestore(app, publico ? {} : { localCache: semCopia() ? ff.memoryLocalCache() : ff.persistentLocalCache({ tabManager: ff.persistentMultipleTabManager() }) }); } catch { fs = ff.getFirestore(app); }
    if (l) { passo('login'); auth = /login/.test(destrava()) && l.initializeAuth ? l.initializeAuth(app, { persistence: l.browserLocalPersistence, popupRedirectResolver: l.browserPopupRedirectResolver }) : l.getAuth(app); auth.languageCode = 'pt'; if (voltando()) try { passo('volta'); await ate((async () => (await import('../../kit/login/volta.js?v=1')).volta(fa, cfg, auth))(), 14000); } catch (e) { console.warn(e); } passo('login'); }
  },
  onAuth(cb) { return fa.onAuthStateChanged(auth, u => { passo('acesso'); this.user = u ? { uid: u.uid, email: (u.email || '').toLowerCase(), nome: u.displayName || '', confirmado: u.emailVerified !== false } : null; cb(this.user); }); },
  // e-mail e senha: a senha só passa por aqui a caminho do Firebase. Conta nova só enxerga o banco depois de confirmar o e-mail (regras: email_verified)
  async criarConta(e, s) { await fa.createUserWithEmailAndPassword(auth, e, s); },
  entrarSenha: (e, s) => fa.signInWithEmailAndPassword(auth, e, s),
  esqueci: e => fa.sendPasswordResetEmail(auth, e),
  temSenha: () => !!auth?.currentUser?.providerData?.some(p => p.providerId === 'password'),
  // põe uma senha na conta que nasceu pelo Google (o aplicativo do iPhone não divide o login com o Safari)
  async poeSenha(s) {
    const c = fa.EmailAuthProvider.credential(auth.currentUser.email, s), liga = () => fa.linkWithCredential(auth.currentUser, c);
    try { await liga(); } catch (e) { if (e.code !== 'auth/requires-recent-login') throw e; await fa.reauthenticateWithPopup(auth.currentUser, new fa.GoogleAuthProvider()); await liga(); }
  },
  mandou: false, async mandaConfirmacao() { await fa.sendEmailVerification(auth.currentUser); this.mandou = true; },
  async confere() { const u = auth?.currentUser; if (!u) return false; await fa.reload(u); if (!u.emailVerified) return false; await u.getIdToken(true); this.user.confirmado = true; return true; },
  async entrar(qual) {
    const p = qual === 'apple' ? new fa.OAuthProvider('apple.com') : new fa.GoogleAuthProvider(); if (qual === 'apple') { p.addScope('email'); p.addScope('name'); } else p.setCustomParameters({ prompt: 'select_account' });
    try { await fa.signInWithPopup(auth, p); } catch (e) {
      // endereço ainda fora dos "domínios autorizados" do Firebase: entra pelo endereço reserva (mesmo sistema, mesmos dados)
      if (e.code === 'auth/unauthorized-domain' && location.origin !== RESERVA) { location.href = RESERVA + '/hrsmart/unhas/index.html' + location.search; return new Promise(() => { }); }
      if (/popup-blocked|operation-not-supported/.test(e.code)) return qual === 'apple' ? fa.signInWithRedirect(auth, p) : (await import('../../kit/login/volta.js?v=1')).vai(fa, cfg, p);
      if (!/popup-closed|cancelled/.test(e.code)) throw e;
    }
  },
  async sair() { await fa.signOut(auth); try { await Promise.race([(async () => { await ff.terminate(fs); await ff.clearIndexedDbPersistence(fs); })(), new Promise(k => setTimeout(k, 3000))]); } catch { } location.reload(); },   // apaga a cópia dos dados deste aparelho
  token: () => auth?.currentUser?.getIdToken(),

  c(col) { return col[0] === '/' ? col.slice(1) : `estudios/${this.bid}/${col}`; },
  ref(col, id) { return ff.doc(fs, this.c(col), id); },
  async get(col, id) {
    if (demo) { const v = mem[this.c(col)]?.[id]; return v ? { id, ...copia(v) } : null; }
    const d = await ate(ff.getDoc(this.ref(col, id)), 12000); return d.exists() ? { id: d.id, ...d.data() } : null;
  },
  // a internet está boa e a nuvem responde? Então quem travou foi a cópia do aparelho
  async nuvemResponde() { try { const r = await fetch(`https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents/acessos/${encodeURIComponent(this.user.email)}`, { headers: { Authorization: 'Bearer ' + await this.token() }, cache: 'no-store', signal: AbortSignal.timeout(6000) }); return r.status < 500 && r.status !== 401; } catch { return false; } },
  // Leitura que não confunde "não existe" com "não consegui ler" (PADRAO-LOJA-HR, regras 2 e 3)
  async le(col, id, vezes = 5) {
    if (demo) return this.get(col, id);
    for (let n = 1; ; n++) {
      try { const d = await ate(ff.getDoc(this.ref(col, id)), 5000); if (d.exists()) return { id: d.id, ...d.data() }; if (!d.metadata.fromCache) return null; }
      catch (e) { if (e.code === 'permission-denied') return null; console.warn('leitura', col, n, e.code || e); }
      if (n >= 2 && navigator.onLine && !semCopia() && await this.nuvemResponde()) { try { sessionStorage.setItem('unhas_sem_copia', '1'); location.reload(); await new Promise(() => { }); } catch { } }
      if (n >= vezes || !navigator.onLine) throw Object.assign(new Error('sem leitura'), { code: 'sem-leitura' });
      await new Promise(k => setTimeout(k, 500 * n));
    }
  },
  _q(col, f) { const r = ff.collection(fs, this.c(col)); return f ? ff.query(r, ff.where(f[0], f[1], f[2])) : r; },
  _l(col, f) { return Object.entries(mem[this.c(col)] || {}).map(([id, v]) => ({ id, ...copia(v) })).filter(x => !f || (f[1] === '==' ? x[f[0]] === f[2] : x[f[0]] >= f[2])); },
  async lista(col, f) { if (demo) return this._l(col, f); return (await ff.getDocs(this._q(col, f))).docs.map(d => ({ id: d.id, ...d.data() })); },
  ouve(col, cb, f, erro) {
    if (demo) { const r = () => cb(this._l(col, f)); subs.add(r); r(); return () => subs.delete(r); }
    // lista vazia da cópia do aparelho só vale se ele já leu esta lista na nuvem alguma vez
    const k = `hr_leu_u_${this.bid}_${col}`; let passou = false;
    return ff.onSnapshot(this._q(col, f), { includeMetadataChanges: true }, s => {
      const nuvem = !s.metadata.fromCache; if (nuvem) try { if (!localStorage.getItem(k)) localStorage.setItem(k, '1'); } catch { }
      if (!passou) { if (!nuvem && s.empty) { let leu = false; try { leu = !!localStorage.getItem(k); } catch { } if (!leu) return; } passou = true; } else if (!s.docChanges().length) return;
      cb(s.docs.map(d => ({ id: d.id, ...d.data() })));
    }, e => { console.error(col, e.code); erro?.(e); });
  },
  ouveDoc(col, id, cb, erro) {
    if (demo) { const r = () => { const v = mem[this.c(col)]?.[id]; cb(v ? { id, ...copia(v) } : null); }; subs.add(r); r(); return () => subs.delete(r); }
    return ff.onSnapshot(this.ref(col, id), d => cb(d.exists() ? { id: d.id, ...d.data() } : null), e => { console.error(col, e.code); erro?.(e); });
  },
  // ops: ['set'|'junta'|'del', coleção, id, dados] numa operação só (ou grava tudo, ou nada)
  async grava(ops) {
    if (demo) { for (const [o, col, id, d] of ops) { const k = this.c(col), t = mem[k] = mem[k] || {}; if (o === 'del') delete t[id]; else t[id] = o === 'junta' ? { ...t[id], ...copia(d) } : copia(d); } return salva(); }
    const b = ff.writeBatch(fs); for (const [o, col, id, d] of ops) o === 'del' ? b.delete(this.ref(col, id)) : b.set(this.ref(col, id), copia(d), { merge: o === 'junta' });
    const p = b.commit(); if (publica || ops.some(o => o[1].startsWith('/') && o[1] !== '/estudios')) return void await p;   // cliente, acesso e convite: só com a confirmação
    // sem resposta em 4 s (ou sem internet): fica guardado no aparelho e sobe sozinho
    let foi = false; await Promise.race([p.catch(e => { if (foi) { console.error(e); dispatchEvent(new CustomEvent('hr-recusou')); } else throw e; }), new Promise(k => setTimeout(() => { foi = true; k(); }, navigator.onLine ? 4000 : 150))]);
    if (foi) dispatchEvent(new CustomEvent('hr-depois'));
  },
  // Reserva horários: lê os espaços e só grava se todos estiverem livres (ou já forem deste atendimento). Duas pessoas no mesmo horário = uma reserva.
  async reserva(agId, slots, antigos, ops) {
    const ocupado = () => Object.assign(new Error('ocupado'), { code: 'ocupado' }), novo = s => ({ data: s.slice(0, 10), hora: s.slice(11), agId }), tira = antigos.filter(s => !slots.includes(s)), fica = s => this.donaDe?.(s, agId), dona = (s, id) => ({ ...novo(s), agId: id });   // fica: outra cliente também está nessa hora, então o horário continua ocupado, no nome dela
    if (demo) {
      const t = mem[this.c('slots')] || {}; if (slots.some(s => t[s] && t[s].agId !== agId)) throw ocupado();
      return this.grava([...tira.map(s => ['del', 'slots', s]), ...slots.map(s => ['set', 'slots', s, novo(s)]), ...ops]);
    }
    // sem internet, a dona continua marcando: fica guardado no aparelho e sobe sozinho. Se uma cliente pegou o mesmo horário pelo link nesse meio-tempo, a tela Hoje avisa.
    const guarda = () => this.grava([...tira.map(s => fica(s) ? ['set', 'slots', s, dona(s, fica(s))] : ['del', 'slots', s]), ...slots.map(s => ['set', 'slots', s, novo(s)]), ...ops]), semRede = e => !navigator.onLine || /unavailable|deadline|lento/.test(e?.code || '');
    if (!publica && !navigator.onLine) return guarda();
    const p = ff.runTransaction(fs, async tx => {
      const l = await Promise.all(slots.map(s => tx.get(this.ref('slots', s))));
      if (l.some(d => d.exists() && d.data().agId !== agId)) throw ocupado();
      tira.forEach(s => fica(s) ? tx.set(this.ref('slots', s), dona(s, fica(s))) : tx.delete(this.ref('slots', s)));
      slots.forEach((s, i) => { if (!l[i].exists()) tx.set(this.ref('slots', s), novo(s)); });
      for (const [o, col, id, d] of ops) o === 'del' ? tx.delete(this.ref(col, id)) : tx.set(this.ref(col, id), copia(d), { merge: o === 'junta' });
    });
    if (publica) return p;   // pela internet, a cliente só marca com a confirmação da nuvem
    p.catch(() => { });
    try { return await Promise.race([p, new Promise((_, n) => setTimeout(() => n(Object.assign(new Error('lento'), { code: 'lento' })), 9000))]); }
    catch (e) { if (e.code !== 'ocupado' && semRede(e)) return guarda(); throw e; }
  },
  vazio: () => !Object.keys(mem).length, zera() { mem = {}; salva(); }, poe(m) { mem = m; salva(); },
};
