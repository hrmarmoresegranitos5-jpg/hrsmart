// Nuvem de fotos. A foto tirada aqui NÃO entra na galeria do iPhone: fica numa fila do aplicativo só até a nuvem confirmar, e aí sai do celular.
// Guardado de cada foto: original (o, sem mexer em nada), tela (m, 1600 px) e uma miniatura (~15 KB) no banco, para a lista abrir rápido e sem internet.
import { DB } from './db.js?v=20';
const URLN = () => window.FOTOS_URL || '', base = () => `atelie/${DB.bid}`;
const mem = new Map(), vistas = new Map(); let bd, rodando = false, denovo = false, mudou = () => { };
export const fila = new Map(); // id -> { id, estado, tam }
export const ligada = () => DB.demo || !!URLN();
const abre = () => bd || (bd = new Promise((ok, nao) => { const r = indexedDB.open('atl_fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('fila', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; nao(r.error); }; }));
const usa = async (modo, f) => { const d = await abre(); return new Promise((ok, nao) => { const t = d.transaction('fila', modo), r = f(t.objectStore('fila')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => nao(t.error); }); };
const jpg = (c, q) => new Promise((ok, n) => c.toBlob(b => b ? ok(b) : n(new Error('foto')), 'image/jpeg', q));
const soma = async b => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), x => x.toString(16).padStart(2, '0')).join('');

export async function prepara(arq) {
  const im = await createImageBitmap(arq, { imageOrientation: 'from-image' }).catch(() => null); if (!im) throw new Error('foto');
  const faz = (max, q) => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return q ? jpg(c, q) : c.toDataURL('image/jpeg', .66); };
  const r = { m: await faz(1600, .86), mini: faz(360, 0), w: im.width, h: im.height, tam: arq.size, tipo: arq.type || 'image/jpeg' }; im.close?.(); return r;
}
async function manda(id, v, b, tipo) {
  const r = await fetch(`${URLN()}/f/${base()}/${id}/${v}`, { method: 'PUT', body: b, headers: { authorization: 'Bearer ' + await DB.token(), 'content-type': tipo, 'x-sha256': await soma(await b.arrayBuffer()) } });
  const d = await r.json().catch(() => ({})); if (!r.ok || d.tam !== b.size) throw Object.assign(new Error('nuvem'), { code: d.erro || r.status }); // só vale se a nuvem recebeu exatamente o mesmo tamanho
}
async function sobe(x) { await manda(x.id, 'm', x.m, 'image/jpeg'); await manda(x.id, 'o', x.o, x.tipo); await DB.grava([['junta', 'fotos', x.id, { nuvem: true }]]); }

// daCamera: a única cópia é a nossa, então fica guardada até a nuvem confirmar. Da galeria: a original já está no celular, não duplica (memória cheia).
export const somaArq = async a => soma(await a.arrayBuffer());
export async function guarda(arq, dados, daCamera, sha) {
  const p = await prepara(arq), id = dados.id, doc = { ...dados, sha: sha || await somaArq(arq).catch(() => ''), mini: p.mini, w: p.w, h: p.h, tam: p.tam, nuvem: false }; delete doc.id;
  if (DB.demo) { mem.set(id, { m: URL.createObjectURL(p.m), o: arq }); await DB.grava([['set', 'fotos', id, { ...doc, nuvem: true }]]); return { id, ...doc, nuvem: true }; }
  const x = { id, bid: DB.bid, o: arq, m: p.m, tipo: p.tipo, tam: p.tam }; let guardou = false;
  if (daCamera) try { await usa('readwrite', s => s.put(x)); guardou = true; } catch (e) { console.warn('fila', e?.name); }
  await DB.grava([['set', 'fotos', id, doc]]); fila.set(id, { id, estado: 'indo', tam: p.tam, solta: guardou ? null : x }); mudou();
  if (daCamera) { roda(); return { id, ...doc, naFila: guardou }; }
  try { await sobe(x); fila.delete(id); mudou(); return { id, ...doc, nuvem: true }; } catch (e) { fila.delete(id); await DB.grava([['del', 'fotos', id]]).catch(() => { }); mudou(); throw e; }
}
export async function roda() {
  if (DB.demo || !URLN()) return; if (rodando) { denovo = true; return; } rodando = true; denovo = false;
  try {
    const l = (await usa('readonly', s => s.getAll()).catch(() => [])).filter(x => x.bid === DB.bid); l.forEach(x => fila.has(x.id) || fila.set(x.id, { id: x.id, estado: 'indo', tam: x.tam }));
    for (const x of [...l, ...[...fila.values()].map(f => f.solta).filter(Boolean)]) { const f = fila.get(x.id); if (!f) continue; f.estado = 'indo'; mudou(); try { await sobe(x); await usa('readwrite', s => s.delete(x.id)).catch(() => { }); fila.delete(x.id); } catch (e) { console.warn('foto', e.code || e.message); f.estado = e.code === 'cheio' ? 'cheio' : 'espera'; if (!navigator.onLine) break; } mudou(); }
  } finally { rodando = false; mudou(); if (denovo) roda(); }
}
export function liga(cb) { mudou = cb; navigator.storage?.persist?.().catch(() => { }); roda(); addEventListener('online', roda); document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && roda()); setInterval(() => fila.size && roda(), 45000); }

const baixa = async (id, v) => { const r = await fetch(`${URLN()}/f/${base()}/${id}/${v}`, { headers: { authorization: 'Bearer ' + await DB.token() } }); if (!r.ok) throw new Error('nuvem'); return r.blob(); };
export async function ver(f) { // endereço da versão de tela; cai na miniatura quando não dá
  if (vistas.has(f.id)) return vistas.get(f.id); if (mem.has(f.id)) return mem.get(f.id).m; if (DB.demo) return f.img || f.mini;
  try { const q = await usa('readonly', s => s.get(f.id)).catch(() => null), b = q?.m || await baixa(f.id, 'm'), u = URL.createObjectURL(b); if (vistas.size > 14) { const [k, v] = vistas.entries().next().value; URL.revokeObjectURL(v); vistas.delete(k); } vistas.set(f.id, u); return u; } catch { return f.mini; }
}
export async function original(f) { if (mem.has(f.id)) return mem.get(f.id).o; if (DB.demo) return (await fetch(f.img || f.mini)).blob(); const q = await usa('readonly', s => s.get(f.id)).catch(() => null); return q?.o || baixa(f.id, 'o'); }
export async function apaga(f) { if (!DB.demo && URLN()) { const r = await fetch(`${URLN()}/f/${base()}/${f.id}`, { method: 'DELETE', headers: { authorization: 'Bearer ' + await DB.token() } }); if (!r.ok) throw new Error('nuvem'); await usa('readwrite', s => s.delete(f.id)).catch(() => { }); } fila.delete(f.id); mem.delete(f.id); await DB.grava([['del', 'fotos', f.id], ['del', 'vitrine', f.id]]); }
export async function publica(f, sim) { if (DB.demo || !URLN()) return f.img || f.mini; const r = await fetch(`${URLN()}/pub/${base()}/${f.id}`, { method: sim ? 'POST' : 'DELETE', headers: { authorization: 'Bearer ' + await DB.token() } }), d = await r.json().catch(() => ({})); if (!r.ok) throw new Error('nuvem'); return d.url || ''; }
// ---- conferência, lixeira e álbuns ----
const fala = async (m, cam, corpo) => { const r = await fetch(`${URLN()}/${cam}`, { method: m, headers: { authorization: 'Bearer ' + await DB.token(), ...(corpo ? { 'content-type': 'application/json' } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}) }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('nuvem'), { code: d.erro }); return d; }, dm = new Map();
export async function confere(l) { if (DB.demo) return Object.fromEntries(l.map(f => [f.id, f.tam])); const r = {}; for (let i = 0; i < l.length; i += 100) Object.assign(r, (await fala('POST', `confere/${base()}`, { ids: l.slice(i, i + 100).map(f => f.id) })).fotos); return r; }
export const marcaLixo = async (f, sim) => { if (!DB.demo && URLN()) await fala(sim ? 'POST' : 'DELETE', `lixo/${base()}/${f.id}`); };
export async function criaAlbum(d) { if (!DB.demo) return fala('POST', `album/${base()}`, d); const cod = String(dm.size + 1).padStart(24, 'd'), a = { cod, nome: d.nome, n: d.ids.length, capa: d.ids[0], em: Date.now(), ate: d.dias ? Date.now() + d.dias * 864e5 : 0 }; dm.set(cod, a); return a; }
export const albuns = async () => DB.demo ? [...dm.values()].reverse() : (await fala('GET', `album/${base()}`)).albuns, tiraAlbum = async c => DB.demo ? dm.delete(c) : fala('DELETE', `album/${base()}/${c}`);
const pede = async (m, corpo) => { const r = await fetch(`${URLN()}/plano/${base()}`, { method: m, headers: { authorization: 'Bearer ' + await DB.token(), ...(corpo ? { 'content-type': 'application/json' } : {}) }, ...(corpo ? { body: JSON.stringify(corpo) } : {}) }), d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('plano'), { code: d.erro }); return d; };
export const plano = () => pede('GET'), assina = (gb, email) => pede('POST', { gb, email, aceito: true }), cancelaPlano = () => pede('DELETE');
export async function uso() { if (DB.demo) return null; const r = await fetch(`${URLN()}/uso/${base()}`, { headers: { authorization: 'Bearer ' + await DB.token() } }); if (!r.ok) throw new Error('nuvem'); return r.json(); }
