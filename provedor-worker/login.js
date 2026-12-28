// Quem é a pessoa: confere o token do Firebase (assinatura do Google, projeto, validade, e-mail confirmado). Senha nunca passa por aqui.
const PROJETO = 'hr-smart-barbearia', API_KEY = 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E', FS = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`; // chave pública por natureza
const dec = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), J = s => JSON.parse(new TextDecoder().decode(dec(s)));
let guardadas = null, ate = 0;
async function chaves(nova) { if (guardadas && Date.now() < ate && !nova) return guardadas; const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'); if (!r.ok) throw new Error('chaves do Google'); guardadas = (await r.json()).keys; ate = Date.now() + 36e5; return guardadas; }
export async function pessoa(t, env, agora = Date.now(), ks) {
  if (typeof t !== 'string' || !t || t.length > 5000) return null;
  if (env.TESTE_LOGIN === 'sim') { const m = t.match(/^teste:([^:]+@[^:]+)$/); return m ? { email: m[1].toLowerCase(), exp: agora + 36e5 } : null; }   // só nos testes daqui; nunca existe no wrangler.toml
  const p = t.split('.'); if (p.length !== 3) return null; let c, d; try { c = J(p[0]); d = J(p[1]); } catch { return null; } const s = agora / 1000; if (c.alg !== 'RS256') return null;
  let j = (ks || await chaves()).find(k => k.kid === c.kid); if (!j && !ks) j = (await chaves(true)).find(k => k.kid === c.kid); if (!j) return null;
  try { const k = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: j.n, e: j.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, dec(p[2]), new TextEncoder().encode(p[0] + '.' + p[1]))) return null; } catch { return null; }
  if (d.aud !== PROJETO || d.iss !== 'https://securetoken.google.com/' + PROJETO || !d.sub || !(d.exp > s) || !(d.iat <= s + 60) || d.email_verified !== true || !d.email) return null;
  return { email: String(d.email).toLowerCase(), exp: d.exp * 1000 };
}
// da HR Smart: só quem está em hrsm/config.admins (as regras do Firestore só deixam o admin ler)
export async function daHR(t, env) {
  const p = await pessoa(t, env); if (!p) return null; if (env.TESTE_LOGIN === 'sim') return p.email === 'hr@teste.com' ? p : null;
  const r = await fetch(`${FS}/hrsm/config`, { headers: { Authorization: 'Bearer ' + t } }); if (!r.ok) return null; const l = ((await r.json()).fields?.admins?.arrayValue?.values || []).map(v => String(v.stringValue || '').toLowerCase()); return l.includes(p.email) ? p : null;
}
