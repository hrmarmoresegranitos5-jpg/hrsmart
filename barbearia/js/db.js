// Camada de dados: Firebase (login Google + Firestore) ou modo demonstração (localStorage)
import { novoId, LS } from './core.js?v=178';

const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
// Se o cache do Firebase no aparelho corromper ("INTERNAL ASSERTION FAILED"), apaga esse cache e recarrega (1x a cada 5 min)
const fbCorrompido = m => /INTERNAL ASSERTION FAILED/i.test(String(m || ''));
// Painel da HR Smart (window.FB_COPIA): guarda cópia no aparelho para abrir e trabalhar sem internet. Se a cópia der defeito, passa 3 dias sem ela, sem apagar o que ainda não subiu.
const semCopia = () => { try { return Date.now() - (+localStorage.getItem('hr_sem_copia') || 0) < 3 * 864e5; } catch { return true; } };
async function fbConsertar() {
  if (window.FB_COPIA) { if (!semCopia()) { try { localStorage.setItem('hr_sem_copia', Date.now()); } catch { return; } setTimeout(() => location.reload(), 600); } return; }
  try { if (Date.now() - (+localStorage.getItem('fb_fix') || 0) < 300000) return; localStorage.setItem('fb_fix', Date.now()); } catch { return; }
  try { const dbs = (await indexedDB.databases?.()) || []; dbs.filter(d => /^firestore\//.test(d.name || '')).forEach(d => indexedDB.deleteDatabase(d.name)); } catch { }
  setTimeout(() => location.reload(), 600);
}
window.addEventListener('error', e => { if (fbCorrompido(e.message || e.error?.message)) fbConsertar(); });
window.addEventListener('unhandledrejection', e => { if (fbCorrompido(e.reason?.message || e.reason)) fbConsertar(); });
const cfg = window.FIREBASE_CONFIG || {};
const FORCA_DEMO = sessionStorageSafe() === 'demo'; // ?demo no endereço abre a versão de teste
export const CONFIGURADO = !!(cfg.apiKey && !String(cfg.apiKey).startsWith('COLE')) && !FORCA_DEMO;
// Teste só quando o endereço tem ?demo. Sem isso é sempre o sistema de verdade (nunca fica preso no teste).
function sessionStorageSafe() { try { sessionStorage.removeItem('bb_modo'); } catch {} return /[?&]demo\b/.test(location.search) ? 'demo' : null; }

let fa, ff, auth, fs; // módulos e instâncias Firebase
const subsLocal = {};

// voltou agora da página do Google (a janelinha estava bloqueada): kit/login/volta.js
const voltando = () => { try { return !!sessionStorage.getItem('hr_volta'); } catch { return false; } };
export const DB = {
  modo: CONFIGURADO ? 'firebase' : 'demo',
  bid: null,
  user: null,

  // Sem resposta da nuvem em 4 s (ou sem internet), segue a vida: o Firebase guardou no aparelho e envia sozinho.
  // Acessos, convites e a página do cliente esperam a confirmação de verdade.
  _segue(p, cols) {
    if (this._publico || window.FB_SEM_CACHE) return p;
    if (this._certeza || (window.FB_COPIA && semCopia())) return p;
    if (!window.FB_COPIA && cols.some(c => c.startsWith('/'))) return navigator.onLine ? p : Promise.race([p, new Promise((_, n) => setTimeout(() => n(Object.assign(new Error('sem internet'), { code: 'sem internet' })), 1500))]);
    let foi = false;
    return Promise.race([p.catch(e => { if (foi) { console.error(e); dispatchEvent(new CustomEvent('hr-recusou')); } else throw e; }), new Promise(k => setTimeout(() => { foi = true; k(); }, navigator.onLine ? 4000 : 150))]).then(r => { if (foi) dispatchEvent(new CustomEvent('hr-depois')); return r; });
  },
  async init({publico=false} = {}) {
    this._publico = publico;
    if (this.modo !== 'firebase') return;
    const [sdk, firestore, login] = await Promise.all([
      import(FB + 'firebase-app.js'), import(FB + 'firebase-firestore.js'),
      publico ? null : import(FB + 'firebase-auth.js')
    ]);
    const app = sdk.initializeApp(cfg, window.FB_APP); // o painel usa uma gaveta só dele (FB_APP), para não travar nem deslogar os sistemas abertos no mesmo celular
    ff = firestore;
    if (login) {
      fa = login;
      auth = fa.getAuth(app);
      auth.languageCode = 'pt';
    }
    try {
      // Sexta-feira (window.FB_SEM_CACHE) não guarda cópia no aparelho: evita o erro "INTERNAL ASSERTION FAILED" do Firebase
      fs = ff.initializeFirestore(app, { localCache: window.FB_SEM_CACHE || (window.FB_COPIA && semCopia()) ? ff.memoryLocalCache() : ff.persistentLocalCache({ tabManager: ff.persistentMultipleTabManager() }) });
    } catch { fs = ff.getFirestore(app); }
    if (publico) return;
    if (voltando()) try { await (await import('../../kit/login/volta.js?v=1')).volta(fa, cfg, auth); } catch (e) { console.warn(e); }
  },

  // ---------- Login ----------
  onAuth(cb) {
    if (this.modo === 'firebase') {
      return fa.onAuthStateChanged(auth, u => {
        // Aparelho que entrou só pelo link do dono (sem Gmail): identidade 'anon_<uid>' (é a mesma que as regras usam)
        this.user = !u ? null : u.isAnonymous ? { uid: u.uid, email: 'anon_' + u.uid, nome: 'Este aparelho', foto: '', anonimo: true } : { uid: u.uid, email: (u.email || '').toLowerCase(), nome: u.displayName || u.email, foto: u.photoURL };
        // lembra quem usou este aparelho: na próxima vez é um toque só ("Entrar como …")
        if (this.user && !this.user.anonimo) try { localStorage.setItem('bb_ultimo', JSON.stringify({ email: this.user.email, nome: this.user.nome, foto: this.user.foto || '' })); } catch {}
        cb(this.user);
      });
    }
    this._authCb = cb; const u = JSON.parse(LS.getItem('bb_demo_user') || 'null');
    this.user = u; setTimeout(() => cb(u), 0);
  },
  async login(dica) {
    if (this.modo === 'firebase') {
      // No programa do Windows o Google recusa o login embutido: entra pelo navegador do computador.
      // No app instalado no iPhone (tela de início) o login do Google não volta pro app e pede de novo toda vez:
      // ali também entra pelo navegador e o app recebe o acesso (fica conectado de vez).
      if (window.desktop || navigator.standalone === true) return this.loginPeloNavegador(dica);
      const p = new fa.GoogleAuthProvider(); p.setCustomParameters(dica ? { login_hint: dica } : { prompt: 'select_account' });
      try { await fa.signInWithPopup(auth, p); }
      catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) return (await import('../../kit/login/volta.js?v=1')).vai(fa, cfg, p);
        if (['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) return;
        throw e;
      }
      return;
    }
    const u = { uid: 'demo', email: 'demo@barbearia.app', nome: 'Hugo Bittencourtt', foto: '' };
    LS.setItem('bb_demo_user', JSON.stringify(u)); this.user = u; this._authCb?.(u);
  },
  // Entrar sem Gmail: só com o link/código que o dono gerou (o aparelho fica conectado)
  async loginAparelho() { if (this.modo !== 'firebase') return this.login(); await fa.signInAnonymously(auth); },
  // Abre a página de login no Chrome/Edge do computador. Ela devolve o acesso por um papel temporário
  // (logins/{id} com id aleatório), o programa entra com ele e apaga o papel na hora.
  loginPeloNavegador(dica) {
    if (this._lpn) { window.open(this._lpn.url, '_blank'); return 'externo'; }
    const id = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, '0')).join('');
    const url = new URL('login-desktop.html?p=' + id + (window.desktop ? '' : '&app=1') + (dica ? '&dica=' + encodeURIComponent(dica) : ''), location.href).href;
    const ref = ff.doc(fs, 'logins', id);
    const st = t => window.dispatchEvent(new CustomEvent('login-navegador', { detail: t }));
    let feito = false;
    const fim = () => { try { this._lpn?.unsub(); } catch {} clearInterval(this._lpn?.iv); clearTimeout(this._lpn?.to); this._lpn = null; };
    const usar = async d => {
      if (feito || !d?.t) return; feito = true; fim(); st('Entrando…');
      try { await fa.signInWithCredential(auth, fa.GoogleAuthProvider.credential(d.t)); st('ok'); }
      catch (e) { console.error(e); feito = false; st('Erro ao entrar: ' + (e.code || e.message) + '. Toque em Entrar com Google de novo.'); }
      ff.deleteDoc(ref).catch(() => {});
    };
    const unsub = ff.onSnapshot(ref, snap => usar(snap.data()), e => { console.warn(e); st('Aviso: ' + (e.code || e.message)); });
    // reforço: confere direto no servidor a cada 2 s (caso o aviso em tempo real não chegue)
    const iv = setInterval(() => ff.getDocFromServer(ref).then(sn => usar(sn.data())).catch(e => console.warn(e)), 2000);
    this._lpn = { url, unsub, iv, to: setTimeout(() => { fim(); st('O tempo acabou. Toque em Entrar com Google de novo.'); }, 15 * 60e3) };
    window.open(url, '_blank');
    return 'externo';
  },
  async token() { if (this.modo !== 'firebase') return null; return auth.currentUser ? auth.currentUser.getIdToken() : null; },
  async logout() {
    if (this.modo === 'firebase') {
      // painel: ao sair, a cópia dos clientes e cobranças some deste aparelho (depois que tudo subiu)
      if (window.FB_COPIA && !semCopia() && navigator.onLine) try { await Promise.race([ff.waitForPendingWrites(fs), new Promise((_, n) => setTimeout(() => n(new Error('ainda subindo')), 6000))]); await fa.signOut(auth); await ff.terminate(fs); await ff.clearIndexedDbPersistence(fs); return location.reload(); } catch (e) { console.warn('cópia', e); }
      await fa.signOut(auth); return location.reload();
    }
    LS.removeItem('bb_demo_user'); location.reload();
  },

  // ---------- Caminhos ----------
  _path(col) { return col.startsWith('/') ? col.slice(1) : `barbearias/${this.bid}/${col}`; },
  _key(col) { return col.startsWith('/') ? 'bb_root' + col.replace(/\//g, '_') : `bb_${this.bid}_${col}`; },
  _lread(col) { try { return JSON.parse(LS.getItem(this._key(col)) || '{}'); } catch { return {}; } },
  _lwrite(col, o) { LS.setItem(this._key(col), JSON.stringify(o)); (subsLocal[this._key(col)] || []).forEach(f => f()); },

  _filtra(arr, f) {
    if (!f) return arr;
    return arr.filter(x => {
      if (f.eq) return x[f.campo] === f.eq;
      if (f.de && x[f.campo] < f.de) return false;
      if (f.ate && x[f.campo] > f.ate) return false;
      return true;
    });
  },
  _q(col, f) {
    const ref = ff.collection(fs, this._path(col));
    if (!f) return ref;
    const w = [];
    if (f.eq !== undefined) w.push(ff.where(f.campo, '==', f.eq));
    if (f.de) w.push(ff.where(f.campo, '>=', f.de));
    if (f.ate) w.push(ff.where(f.campo, '<=', f.ate));
    return ff.query(ref, ...w);
  },

  // ---------- Leitura ----------
  listen(col, cb, filtro, falhou) {
    if (this.modo === 'firebase') {
      // Lista vazia vinda só da cópia do aparelho não é "não tem nada": espera a nuvem confirmar, se este aparelho nunca leu esta lista (PADRAO-LOJA-HR, regra 2)
      const k = `hr_leu_b_${this.bid || ''}_${col}`; let passou = false;
      return ff.onSnapshot(this._q(col, filtro), { includeMetadataChanges: true }, s => {
        const nuvem = !s.metadata.fromCache; if (nuvem) try { if (!localStorage.getItem(k)) localStorage.setItem(k, '1'); } catch { }
        if (!passou) { if (!nuvem && s.empty) { let leu = false; try { leu = !!localStorage.getItem(k); } catch { } if (!leu) return; } passou = true; } else if (!s.docChanges().length) return;
        cb(s.docs.map(d => ({ id: d.id, ...d.data() })));
      }, e => { console.error(col, e); falhou?.(e); });
    }
    const k = this._key(col);
    const run = () => cb(this._filtra(Object.entries(this._lread(col)).map(([id, v]) => ({ id, ...v })), filtro));
    (subsLocal[k] = subsLocal[k] || []).push(run); run();
    return () => { subsLocal[k] = subsLocal[k].filter(f => f !== run); };
  },
  async query(col, filtro) {
    if (this.modo === 'firebase') { const s = await ff.getDocs(this._q(col, filtro)); return s.docs.map(d => ({ id: d.id, ...d.data() })); }
    return this._filtra(Object.entries(this._lread(col)).map(([id, v]) => ({ id, ...v })), filtro);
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
  // direto do servidor, nunca da cópia (o que o painel faz sozinho só pode partir do que está valendo agora)
  async daNuvem(col) {
    if (this.modo !== 'firebase') return this.query(col);
    const s = await ff.getDocsFromServer(this._q(col)); return s.docs.map(d => ({ id: d.id, ...d.data() }));
  },
  // grava e só volta com a confirmação da nuvem
  async setCerto(...a) { this._certeza = true; let p; try { p = this.set(...a); } finally { this._certeza = false; } return p; },
  async get(col, id) {
    if (this.modo === 'firebase') { const d = await ff.getDoc(ff.doc(fs, this._path(col), id)); return d.exists() ? { id: d.id, ...d.data() } : null; }
    const v = this._lread(col)[id]; return v ? { id, ...v } : null;
  },

  // ---------- Escrita ----------
  // conversas: cada campo enviado troca o antigo por inteiro. Com o merge comum o Firestore junta os mapas por dentro, e o que a Bia
  // apagava da memória (oferta de fila, hora antiga) voltava: um "sim" pro horário virava entrada na fila (Maicon, 29/12/2026)
  async set(col, id, data, merge = true) {
    id = id || novoId();
    const limpo = JSON.parse(JSON.stringify(data));
    if (this.modo === 'firebase') { await this._segue(ff.setDoc(ff.doc(fs, this._path(col), id), limpo, merge && col === 'conversas' ? { mergeFields: Object.keys(limpo) } : { merge }), [col]); return id; }
    const o = this._lread(col); o[id] = merge ? { ...(o[id] || {}), ...limpo } : limpo; this._lwrite(col, o); return id;
  },
  add(col, data) { return this.set(col, null, data, false); },
  async del(col, id) {
    if (this.modo === 'firebase') return this._segue(ff.deleteDoc(ff.doc(fs, this._path(col), id)), [col]);
    const o = this._lread(col); delete o[id]; this._lwrite(col, o);
  },
  // ops: [{op:'set'|'del', col, id, data, merge, apaga}] · apaga: campos que saem do documento (só com merge)
  async batch(ops) {
    if (this.modo === 'firebase') {
      const b = ff.writeBatch(fs);
      for (const o of ops) {
        const ref = ff.doc(fs, this._path(o.col), o.id);
        if (o.op === 'del') b.delete(ref);
        else if (o.inc) b.set(ref, { ...JSON.parse(JSON.stringify(o.data || {})), ...Object.fromEntries(Object.entries(o.inc).map(([k, v]) => [k, ff.increment(v)])) }, { merge: true }); // soma no servidor: dois aparelhos vendendo juntos não se atropelam
        else b.set(ref, { ...JSON.parse(JSON.stringify(o.data)), ...Object.fromEntries((o.apaga || []).map(k => [k, ff.deleteField()])) }, { merge: !!o.merge });
      }
      return this._segue(b.commit(), ops.map(o => o.col));
    }
    // demo: simula a regra "slot já existe" para evitar horário duplicado no agendamento online
    for (const o of ops) if (o.op === 'set' && o.col === 'slots' && o.publico && this._lread('slots')[o.id]) throw Object.assign(new Error('ocupado'), { code: 'permission-denied' });
    const lido = {}; // lê e grava cada lista uma vez só (gravava tudo de novo a cada item e a demonstração travava ao abrir)
    for (const o of ops) {
      const c = lido[o.col] ||= this._lread(o.col);
      if (o.op === 'del') delete c[o.id];
      else if (o.inc) { const x = { ...(c[o.id] || {}), ...(o.data || {}) }; for (const [k, v] of Object.entries(o.inc)) x[k] = (+x[k] || 0) + v; c[o.id] = x; }
      else { c[o.id] = o.merge ? { ...(c[o.id] || {}), ...o.data } : JSON.parse(JSON.stringify(o.data)); for (const k of o.apaga || []) delete c[o.id][k]; }
    }
    for (const [col, c] of Object.entries(lido)) this._lwrite(col, c);
  },

  // ---------- Barbearia ----------
  async getBar(bid = this.bid) {
    if (this.modo === 'firebase') { const d = await ff.getDoc(ff.doc(fs, 'barbearias', bid)); return d.exists() ? { id: d.id, ...d.data() } : null; }
    const v = JSON.parse(LS.getItem('bb_root_barbearias') || '{}')[bid]; return v ? { id: bid, ...v } : null;
  },
  listenBar(cb) {
    if (this.modo === 'firebase') return ff.onSnapshot(ff.doc(fs, 'barbearias', this.bid), d => cb(d.exists() ? { id: d.id, ...d.data() } : null));
    const k = 'bb_root_barbearias';
    const run = () => { const v = JSON.parse(LS.getItem(k) || '{}')[this.bid]; cb(v ? { id: this.bid, ...v } : null); };
    (subsLocal[k] = subsLocal[k] || []).push(run); run();
    return () => { subsLocal[k] = subsLocal[k].filter(f => f !== run); };
  },
  async saveBar(data) {
    if (this.modo === 'firebase') return this._segue(ff.setDoc(ff.doc(fs, 'barbearias', this.bid), JSON.parse(JSON.stringify(data)), { merge: true }), ['barbearia']);
    const k = 'bb_root_barbearias', o = JSON.parse(LS.getItem(k) || '{}');
    o[this.bid] = { ...(o[this.bid] || {}), ...JSON.parse(JSON.stringify(data)) };
    LS.setItem(k, JSON.stringify(o)); (subsLocal[k] || []).forEach(f => f());
  },
  // Cria barbearia + acesso de dono numa única operação (regra do Firestore exige as duas juntas)
  async criarBarbearia(bid, data, barbeiroId = 'dono', convite = null) {
    const acesso = { bid, papel: 'dono', nome: this.user.nome || '', barbeiroId };
    if (this.modo === 'firebase') {
      const b = ff.writeBatch(fs), agora = new Date().toISOString();
      b.set(ff.doc(fs, 'acessos', this.user.email), acesso);
      b.set(ff.doc(fs, 'barbearias', bid), { ...data, ...(convite ? { convite } : {}), donoNome: this.user.nome || '', criadoEm: agora });
      if (convite) b.update(ff.doc(fs, 'convites', convite), { usado: true, usadoPor: this.user.email, usadoEm: agora, bid });
      return b.commit();
    }
    if (convite) await this.set('/convites', convite, { usado: true, usadoPor: this.user.email, usadoEm: new Date().toISOString(), bid }, true);
    this.bid = bid; await this.saveBar({ ...data, criadoEm: new Date().toISOString() });
    await this.set('/acessos', this.user.email, acesso, false);
  },
};
