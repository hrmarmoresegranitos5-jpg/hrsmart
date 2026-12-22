// Login do dono: confere o token do Firebase Auth (assinatura do Google, projeto, validade, e-mail confirmado).
export const PROJETO = 'hr-smart-barbearia';
export const CONFIG = { apiKey: 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E', authDomain: 'hr-smart-barbearia.firebaseapp.com', projectId: PROJETO }; // pública por natureza
const dec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), J = s => JSON.parse(new TextDecoder().decode(dec(s)));
let guardadas = null, ate = 0;
export async function chavesGoogle() { if (guardadas && Date.now() < ate) return guardadas; const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); if (!r.ok) throw new Error('chaves do Google'); guardadas = (await r.json()).keys; ate = Date.now() + 36e5; return guardadas; }
export async function conferirToken(t, chaves, agora = Date.now()) {
  try {
    const p = String(t).split('.'); if (p.length !== 3 || t.length > 5000) return null; const c = J(p[0]), d = J(p[1]), s = agora / 1000; if (c.alg !== 'RS256') return null;
    const j = chaves.find(k => k.kid === c.kid); if (!j) return null;
    const k = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: j.n, e: j.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, dec(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]))) return null;
    if (d.aud !== PROJETO || d.iss !== 'https://securetoken.google.com/' + PROJETO || !d.sub || !(d.exp > s) || !(d.iat <= s + 60) || !(d.auth_time > s - 900)) return null; // login de agora, não token antigo
    if (d.email_verified !== true || !d.email || !d.firebase || d.firebase.sign_in_provider !== 'google.com') return null;
    return d.email.toLowerCase();
  } catch (e) { return null; }
}
