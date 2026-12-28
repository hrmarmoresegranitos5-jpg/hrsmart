// Liga a tela aos dados. Demonstração: tudo no aparelho. Loja de verdade: servidor ao vivo, com fila para quando a internet cai.
import { aplica, vazio, visao, cuida, COL } from './regras.js';
import { semente, MENSAGENS, FALA } from './dados.js';
const CFG = window.ROBERTO || {}, q = new URLSearchParams(location.search);
export const DEMO = !CFG.servidor || q.has('demo');
const K = DEMO ? 'rob-demo' : 'rob-real';
export const mem = { ler(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, por(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
export const novoId = (n = 18) => { const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => a[x % a.length]).join(''); };
export const R = { S: vazio(), eu: null, pronto: false, ligado: true, pend: 0, mudou: () => { }, erro: () => { }, saiu: () => { } };
const avisa = () => R.mudou();
let base = vazio(), fila = [], ws = null, espera = 1000, bate = 0, guardaT = 0;
const copia = o => structuredClone(o);

// ---------- demonstração ----------
let D = null, vez = 0;
function abreDemo() {
  const g = mem.ler(K); D = g && g.v === 4 && Date.now() - g.h < 12 * 36e5 && g.S?.loja ? g.S : semente(Date.now()); vez = g?.vez || 2; R.eu = D.eq[mem.ler('rob-eu')] || D.eq.e1; gravaDemo();
  addEventListener('storage', e => { if (e.key === K && e.newValue) { D = JSON.parse(e.newValue).S; R.S = visao(D, R.eu); avisa(); } });
}
function gravaDemo() { mem.por(K, { v: 4, h: Date.now(), vez, S: D }); R.S = visao(D, R.eu); R.pronto = true; }
const SIS = { id: 's', nome: 'WhatsApp', papel: 'sistema' };
// a atendente da demonstração responde em 1,5 s; em "Chegar mensagem", um cliente de mentira segue a conversa até o fim
const roteiro = {}, relogio = {}; export const digita = new Set();
function chama(tel) {
  if (!cuida(D, D.conv[tel], Date.now()) || !D.conv[tel]?.at) return; clearTimeout(relogio[tel]); digita.add(tel);
  relogio[tel] = setTimeout(() => { digita.delete(tel); aplica(D, { i: novoId(), h: Date.now(), t: 'at.vez', tel, p: novoId() }, SIS); gravaDemo(); avisa(); const r = roteiro[tel], c = D.conv[tel], q = c?.at?.q; if (!r || !q || c.at.humano || ++r.n > 12) return delete roteiro[tel];
    const [txt, x] = { opc: ['a primeira'], lista: ['a primeira'], peso: ['1 kg'], troca: ['pode ser'], sug: [r.sug++ ? 'não, só isso' : 'sim'], dados: [q.casa ? 'sim, no pix' : q.geo ? 'sim, casa azul de esquina, centro, pix' : r.loc ? 'centro, pix' : 'Localização atual', q.casa || q.geo || r.loc ? {} : { loc: { lat: -10.0031, lng: -42.5012 } }], fecha: ['pode mandar'] }[q.t] || []; if (x?.loc) r.loc = 1; if (txt) setTimeout(() => roteiro[tel] && D.conv[tel] && demo.cliente(tel, txt, c.nome, x), 2300); }, 1500);
}
export const demo = {
  FALA, vez(tel) { digita.delete(tel); aplica(D, { i: novoId(), h: Date.now(), t: 'at.vez', tel, p: novoId() }, SIS); gravaDemo(); avisa(); return D.conv[tel]; }, para(tel) { clearTimeout(relogio[tel]); digita.delete(tel); },
  zera() { mem.por(K, null); D = semente(Date.now()); vez = 2; gravaDemo(); avisa(); },
  sou(id) { R.eu = D.eq[id]; mem.por('rob-eu', id); gravaDemo(); avisa(); },
  chega() { const [tel, nome, txt] = MENSAGENS[vez++ % MENSAGENS.length]; const c = D.conv[tel]; if (c?.at) c.at = null; if (c) c.h = 0; roteiro[tel] = { n: 0, sug: 0 }; return demo.cliente(tel, txt, nome); },
  cliente(tel, txt, nome, x = {}) { const r = aplica(D, { i: novoId(), h: Date.now(), t: 'msg.entra', id: novoId(), tel, nome, txt, ...x }, SIS); gravaDemo(); chama(tel); avisa(); return r; },
  novo(tel) { delete D.conv[tel]; delete D.cli[tel]; for (const [k, p] of Object.entries(D.ped)) if (p.tel === tel) delete D.ped[k]; gravaDemo(); avisa(); },
};

// ---------- loja de verdade ----------
const refaz = () => { const v = copia(base); for (const o of fila) try { aplica(v, o, R.eu); } catch (e) { console.warn('fila', e); } R.S = v; R.pend = fila.length; };
const guarda = () => { clearTimeout(guardaT); guardaT = setTimeout(() => mem.por(K, { eu: R.eu, base }), 400); };
const guardaFila = () => mem.por(K + '-fila', fila);
function abreReal() {
  const g = mem.ler(K); if (!mem.ler('rob-sessao')) return R.saiu();
  fila = mem.ler(K + '-fila', []); if (g?.eu) { base = g.base; R.eu = g.eu; refaz(); R.pronto = true; } R.ligado = false; conecta();
  addEventListener('online', () => { espera = 1000; if (!ws) conecta(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ws) conecta(); });
}
function conecta() {
  if (ws) return; const s = mem.ler('rob-sessao'); if (!s) return; const w = ws = new WebSocket(CFG.servidor.replace(/^http/, 'ws') + '/ws'); let vivo = Date.now();
  w.onopen = () => { w.send(JSON.stringify({ t: 'oi', s })); clearInterval(bate); bate = setInterval(() => { if (Date.now() - vivo > 45000) return w.close(); if (w.readyState === 1) w.send('{"t":"bate"}'); }, 15000); };
  w.onmessage = e => {
    vivo = Date.now(); const m = JSON.parse(e.data);
    if (m.t === 'tudo') { base = m.S; R.eu = m.eu; R.ligado = true; R.pronto = true; espera = 1000; refaz(); guarda(); for (const o of fila) w.send(JSON.stringify({ t: 'op', op: o })); return avisa(); }
    if (m.t === 'muda') { for (const [k, v] of Object.entries(m.d)) { const [c, id] = k.split('/'); if (c === 'loja' || c === 'seq') base[c] = v; else if (!COL.includes(c)) continue; else if (v === null) delete base[c][id]; else base[c][id] = v; } refaz(); guarda(); return avisa(); }
    if (m.t === 'ok' || m.t === 'nao') { fila = fila.filter(o => o.i !== m.i); guardaFila(); refaz(); if (m.t === 'nao') R.erro(m.erro); return avisa(); }
    if (m.t === 'fora') { sai(true); }
  };
  w.onclose = w.onerror = () => { if (ws !== w) return; ws = null; clearInterval(bate); if (!mem.ler('rob-sessao')) return; R.ligado = false; avisa(); setTimeout(conecta, espera); espera = Math.min(espera * 1.7, 15000); };
}
export async function pede(caminho, corpo) {
  let r; try { r = await fetch(CFG.servidor + caminho, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(mem.ler('rob-sessao') ? { Authorization: 'Bearer ' + mem.ler('rob-sessao') } : {}) }, body: JSON.stringify(corpo) }); } catch { return { erro: 'Sem internet. Confira o Wi-Fi e tente de novo.' }; }
  try { return await r.json(); } catch { return { erro: 'O servidor não respondeu. Tente de novo.' }; }
}
export function entra(d) { mem.por('rob-sessao', d.sessao); mem.por(K, null); base = vazio(); R.eu = d.eu; abreReal(); }
export function sai(forcado) { if (!forcado) pede('/sair', {}); mem.por('rob-sessao', null); mem.por(K, null); mem.por(K + '-fila', null); fila = []; R.pronto = false; R.S = vazio(); const w = ws; ws = null; w?.close(); R.saiu(); }
export const acompanha = async id => { if (DEMO) { const p = D.ped[id]; return p ? { loja: D.loja, p } : null; } try { const r = await fetch(CFG.servidor + '/a/' + encodeURIComponent(id)); return r.ok ? r.json() : null; } catch { return undefined; } };

export function faz(t, x = {}) {
  const op = { i: novoId(), h: Date.now(), t, ...x };
  if (DEMO) { const r = aplica(D, op, R.eu); if (!r.erro) { gravaDemo(); avisa(); if (t === 'item.falta' && x.troca) setTimeout(() => { const p = D.ped[x.p], i = p?.itens.find(y => y.id === x.item); if (i?.st === 'espera') demo.cliente(p.tel, 'pode ser'); }, 6000); } return r; }
  const r = aplica(copia(R.S), op, R.eu); if (r.erro) return r; fila.push(op); guardaFila(); refaz(); avisa(); if (ws?.readyState === 1 && R.ligado) ws.send(JSON.stringify({ t: 'op', op })); return r;
}
export const abre = () => DEMO ? (abreDemo(), avisa()) : abreReal();
