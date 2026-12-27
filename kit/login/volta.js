// Entrar com o Google quando o navegador bloqueia a janelinha. Só é carregado nessa hora (nunca entra na abertura normal).
// O Google volta para hrsmart.app.br/__/auth (o dominio-worker repassa ao Firebase): voltando para firebaseapp.com, o Chrome e o Safari de hoje perdem o login sem avisar.
// Usa um segundo app do Firebase, "volta", com esse endereço; o login normal, pela janelinha, continua como sempre foi.
const DOM = 'hrsmart.app.br', K = 'hr_volta', FB = 'https://www.gstatic.com/firebasejs/10.12.2/';
export function aviso(t) {
  document.getElementById('hr-login-av')?.remove(); const e = document.createElement('div'); e.id = 'hr-login-av'; e.setAttribute('role', 'alert'); e.textContent = t;
  e.style.cssText = 'position:fixed;z-index:2147483000;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);width:min(92vw,430px);box-sizing:border-box;padding:14px 18px;border-radius:18px;background:#1b1b1d;color:#fff;border:1px solid #ffffff2e;font:600 16px/1.4 Archivo,system-ui,sans-serif;box-shadow:0 12px 36px #0007'; e.onclick = () => e.remove();
  document.body.append(e); setTimeout(() => e.remove(), 12000);
}
async function outro(fa, cfg) { const a = await import(FB + 'firebase-app.js'), x = a.getApps().find(p => p.name === 'volta') || a.initializeApp({ ...cfg, authDomain: DOM }, 'volta'), t = fa.getAuth(x); t.languageCode = 'pt'; return t; }
// Vai para a página do Google na própria aba
export async function vai(fa, cfg, p) {
  if (location.hostname !== DOM) return aviso('O navegador bloqueou a janela do Google. Libere as janelas deste site e toque em Entrar com Google de novo.');
  try { sessionStorage.setItem(K, Date.now()); await fa.signInWithRedirect(await outro(fa, cfg), p); } catch (e) { sessionStorage.removeItem(K); throw e; }
}
// Voltou do Google: passa o login para o sistema. Nunca trava a abertura (no máximo 12 s) e sempre diz quando não deu
export async function volta(fa, cfg, auth) {
  const em = +sessionStorage.getItem(K); sessionStorage.removeItem(K); if (!em || Date.now() - em > 15 * 6e4) return false;
  try {
    const t = await outro(fa, cfg), r = await Promise.race([fa.getRedirectResult(t), new Promise((_, n) => setTimeout(() => n(new Error('demorou')), 12000))]), c = r && fa.GoogleAuthProvider.credentialFromResult(r);
    if (c) { await fa.signInWithCredential(auth, c); fa.signOut(t).catch(() => { }); return true; }
  } catch (e) { console.warn('volta do Google', e.code || e.message); }
  aviso('O Google não confirmou a entrada. Toque em Entrar com Google de novo.'); return false;
}
