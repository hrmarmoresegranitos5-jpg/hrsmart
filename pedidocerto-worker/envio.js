// O que mandar para cada aparelho quando a loja muda (feito para 5.000 clientes na noite, 3.000 ligados).
// Antes o servidor refazia a visão inteira de cada celular a cada mudança. Agora anota o que mudou (Diario) e monta só a parte de quem foi afetado.
// A regra do que cada um pode ver continua em regras.js (visao): teste/envio.js confere, ao acaso, que as duas dão sempre o mesmo resultado.
import nuvem from '../pedidocerto/nuvem.js';
import { SO_DONO_VE, IGUAIS, lojaCli, prodCli, meuPedido, filaDe, naFila, notaMedia, liberado, visao, recibos } from './regras.js';
const { ch, obj, onde } = nuvem, L = a => Array.isArray(a) ? a : [];
export const NADA = Symbol.for('hr.nada');
const PRIV = ['pedidos', 'chamados', 'pagamentos', 'espera', 'fones', 'mesas', 'rascunhos'];

/* ---------- índices: achar por mesa e por celular sem percorrer a noite inteira ---------- */
export class Indice {
  constructor(S) { this.refaz(S); }
  refaz(S) {
    this.ped = new Map(); this.pMesa = new Map(); this.pCli = new Map(); this.cMesa = new Map(); this.gMesa = new Map(); this.rMesa = new Map(); this.fila = new Map();
    for (const p of L(S && S.pedidos)) this.poePed(p); for (const c of L(S && S.chamados)) this.poeEm(this.cMesa, c, !c.ok); for (const p of L(S && S.pagamentos)) this.poePag(p);
  }
  em(m, k, c, x) { let g = m.get(k); if (x === undefined) { if (g) { g.delete(c); if (!g.size) m.delete(k); } return; } if (!g) m.set(k, g = new Map()); g.set(c, x); }
  poeEm(m, x, vale) { this.em(m, x.mesa, ch(x), vale ? x : undefined); }
  poePag(p) { this.poeEm(this.gMesa, p, !p.fechado && p.mesa != null); this.poeEm(this.rMesa, p, p.fechado && p.mesa != null && p.quem); }
  tiraPed(c) { const v = this.ped.get(c); if (!v) return; this.ped.delete(c); this.fila.delete(c); if (v.tipo === 'mesa') this.em(this.pMesa, v.mesa, c); if (v.cli) this.em(this.pCli, v.cli, c); }
  poePed(p) {
    const c = ch(p), v = this.ped.get(c); if (v && (v.mesa !== p.mesa || v.cli !== p.cli || v.tipo !== p.tipo)) this.tiraPed(c);
    this.ped.set(c, p); if (p.tipo === 'mesa') this.em(this.pMesa, p.mesa, c, p.fechado ? undefined : p); if (p.cli) this.em(this.pCli, p.cli, c, p);
    if (naFila(p)) this.fila.set(c, p); else this.fila.delete(c);
  }
  muda(d, S) {
    for (const k of ['pedidos', 'chamados', 'pagamentos']) {
      const x = d.m[k], f = d.f.includes(k); if (!x && !f) continue; if (f || !x.s) { this.refaz(S); return; }
      const v = d.velhos[k];
      if (k === 'pedidos') { for (const c of x.d) this.tiraPed(c); for (const p of x.s) this.poePed(p); continue; }
      const ms = k === 'chamados' ? [this.cMesa] : [this.gMesa, this.rMesa];
      for (const c of x.d) { const o = v.get(c); if (o !== NADA && o) for (const m of ms) this.em(m, o.mesa, c); }
      for (const y of x.s) { const o = v.get(ch(y)); if (o !== NADA && o && o.mesa !== y.mesa) for (const m of ms) this.em(m, o.mesa, ch(y)); if (k === 'chamados') this.poeEm(this.cMesa, y, !y.ok); else this.poePag(y); }
    }
  }
}

/* ---------- diário: o que mudou em cada versão, com o valor que havia antes ---------- */
export class Diario {
  constructor(ver) { this.l = []; this.ini = ver; }   // conhece tudo o que mudou depois da versão "ini"
  anota(ver, d, velho) {
    const t = new Map(); for (const k of d.f) t.set(k, { v: k in velho ? velho[k] : NADA });
    for (const [k, x] of Object.entries(d.m)) t.set(k, d.velhos[k] && !x.o ? { i: d.velhos[k] } : { v: k in (velho || {}) ? velho[k] : NADA, ...(x.i ? { n: x.i.length } : {}) });
    { const v = d.m.vendas, n = v && (!v.s || [...v.s, ...d.velhos.vendas.values()].some(x => x !== NADA && x.nota)); if (n) t.get('vendas').nota = 1; }   // só nota nova mexe na média que o cliente vê
    this.l.push({ ver, t }); this.memo = null; if (this.l.length > 8000) { this.ini = this.l[1999].ver; this.l.splice(0, 2000); }
  }
  // tudo o que mudou depois de "de"; null = não lembra mais
  desde(de) {
    if (!(de >= this.ini)) return null; const M = this.memo || (this.memo = new Map()); let r = M.get(de); if (r) return r; r = new Map();
    let a = 0, b = this.l.length; while (a < b) { const m = (a + b) >> 1; if (this.l[m].ver > de) b = m; else a = m + 1; }
    for (; a < this.l.length; a++) for (const [k, x] of this.l[a].t) {
      const o = r.get(k); if (!o) { r.set(k, x.i ? { ...x, i: new Map(x.i) } : { ...x }); continue; } if (x.nota) o.nota = 1;
      if (o.i && x.i) { for (const [c, v] of x.i) if (!o.i.has(c)) o.i.set(c, v); } else if (o.i) { r.set(k, { v: desfaz(x.v, o.i), ...(o.nota ? { nota: 1 } : {}) }); } else if (o.n != null) { if (x.n != null) o.n += x.n; else delete o.n; }
    }
    M.set(de, r); return r;
  }
}
// valor da coleção antes das mudanças anotadas
function desfaz(atual, velhos) {
  if (obj(atual)) { const o = { ...atual }; for (const [c, v] of velhos) if (v === NADA) delete o[c]; else o[c] = v; return o; }
  const l = [], ja = new Set(); for (const x of L(atual)) { const c = ch(x); if (!velhos.has(c)) { l.push(x); continue; } ja.add(c); const v = velhos.get(c); if (v !== NADA) l.push(v); }
  for (const [c, v] of velhos) if (!ja.has(c) && v !== NADA) l.push(v); return l;
}
// base para juntar o que o aparelho mudou a partir de uma versão antiga: { um(k, chave), tudo(k) }
export function baseDe(S, t, ix) {
  const acha = (k, c) => { if (k === 'pedidos') { const p = ix.ped.get(c); return p === undefined ? NADA : p; } const a = S[k]; if (obj(a)) return Object.prototype.hasOwnProperty.call(a, c) ? a[c] : NADA; const n = onde(L(a), c); return n < 0 ? NADA : a[n]; };
  const deV = (v, c) => { if (v === NADA) return NADA; if (obj(v)) return Object.prototype.hasOwnProperty.call(v, c) ? v[c] : NADA; const x = L(v).find(y => ch(y) === c); return x === undefined ? NADA : x; };
  return { um: (k, c) => { const x = t.get(k); return !x ? acha(k, c) : x.i ? x.i.has(c) ? x.i.get(c) : acha(k, c) : deV(x.v, c); }, tudo: k => { const x = t.get(k); return !x ? k in S ? S[k] : NADA : x.i ? desfaz(S[k], x.i) : x.v; } };
}

/* ---------- equipe: valor de agora de tudo o que mudou ---------- */
// sem: aparelho da equipe, que não recebe conta nem salário (SO_DONO_VE); se ele mandar um, volta apagado
export function parteEquipe(S, t, ix, antigo, sem) {
  const m = {}, f = [];
  for (const [k, x] of t) {
    if (sem && SO_DONO_VE.includes(k)) { if (x.eco) f.push(k); continue; }
    if (!(k in S)) { f.push(k); continue; }
    if (!x.i) { m[k] = x.n != null && !antigo ? { i: S[k].slice(0, x.n), q: S[k].length, r: 1 } : { v: S[k] }; continue; }
    if (obj(S[k])) { const os = {}, od = []; for (const c of x.i.keys()) if (Object.prototype.hasOwnProperty.call(S[k], c)) os[c] = S[k][c]; else od.push(c); m[k] = { os, od }; continue; }
    const s = [], d = [], a = k === 'pedidos' ? ix.ped : null; let g = null;
    for (const c of x.i.keys()) { let y; if (a) y = a.get(c); else { if (!g) g = x.i.size > 40 ? new Map(S[k].map(z => [ch(z), z])) : { get: q => S[k][onde(S[k], q)] }; y = g.get(c); } if (y) s.push(y); else d.push(c); }
    m[k] = { s, d };
  }
  return { m, f };
}

/* ---------- cliente ---------- */
// o que é igual para todos: cardápio, loja, fila da cozinha e nota
export function partePublica(S, t, ix) {
  const m = {}, f = [];
  for (const k of IGUAIS) if (t.has(k)) if (k in S) m[k] = { v: S[k] }; else f.push(k);
  if (t.has('loja')) m.loja = { v: lojaCli(S) };
  const pr = t.get('produtos'); if (pr) { if (!pr.i) m.produtos = { v: S.produtos.map(prodCli) }; else { const s = [], d = []; for (const c of pr.i.keys()) { const p = S.produtos.find(x => ch(x) === c); if (p) s.push(prodCli(p)); else d.push(c); } m.produtos = { s, d }; } }
  if (t.has('vendas') || t.has('arq')) { const n = notaMedia(S), a = t.get('vendas'); if (t.has('arq') || !a.i || a.nota) if (n) m.notaM = { v: n }; else f.push('notaM'); }
  const pe = t.get('pedidos'); if (pe) {
    if (!pe.i) return null;   // lista trocada inteira (limpeza, restauração): vale a visão completa
    // saiu da fila: vai sempre, porque o celular pode estar à frente da versão "de" e já ter o pedido
    const s = [], d = []; for (const c of pe.i.keys()) { const p = ix.fila.get(c); if (p) s.push(filaDe(p)); else d.push(c); } if (s.length || d.length) m.pedidos = { s, d };
  }
  return { m, f };
}
export function parteCliente(S, t, ix, c, pub, eco) {
  if (!pub) return { m: Object.fromEntries(Object.entries(visao(S, c)).map(([k, v]) => [k, { v }])), f: ['espera', 'fone', 'notaM'] , tudo: 1 };
  const m = { ...pub.m }, f = pub.f.slice(), mesa = c.mesa ? L(S.mesas).find(x => x.codigo === c.mesa) : null, n = mesa && mesa.status !== 'livre' ? mesa.n : null;
  const minha = p => p.cli && p.cli === c.cli || n != null && p.tipo === 'mesa' && p.mesa === n && !p.fechado;
  const ids = new Set(), pe = t.get('pedidos'), me = t.get('mesas');
  if (pe) for (const k of pe.i.keys()) ids.add(k); if (eco) for (const k of eco) ids.add(k);
  if (mesa && me && (!me.i || me.i.has(ch(mesa)))) for (const k of (ix.pMesa.get(mesa.n) || new Map()).keys()) ids.add(k);   // a mesa abriu, fechou ou trocou: os pedidos dela mudam de dono para este celular
  if (ids.size) { const s = [], d = []; for (const k of ids) { const p = ix.ped.get(k); if (p && minha(p)) s.push(meuPedido(p)); else if (p && naFila(p)) s.push(filaDe(p)); else d.push(k); } m.pedidos = { s, d }; }
  const val = (g, k) => [...(g.get(k) || new Map()).values()];
  m.mesas = { v: mesa ? [mesa] : [] };
  m.chamados = { v: !mesa ? [] : val(ix.cMesa, mesa.n).filter(x => x.tipo !== 'equipe' && x.tipo !== 'nota' && (n != null || x.tipo === 'garcom')) };
  if (mesa) m.espera = { v: L(S.espera).filter(x => x.cli === c.cli && x.mesa === mesa.n).map(meuPedido) }; else f.push('espera');
  if (n != null && c.cli && liberado(S, mesa, c.cli)) m.fone = { v: 1 }; else f.push('fone');
  m.pagamentos = { v: (n == null ? [] : val(ix.gMesa, n)).concat(mesa && c.cli && ix.rMesa.has(mesa.n) ? recibos(val(ix.rMesa, mesa.n), (ix.pCli.get(c.cli) || new Map()).values(), c.cli, mesa.n) : []) }; m.rascunhos = { v: n != null && obj(S.rascunhos) && S.rascunhos[n] ? { [n]: S.rascunhos[n] } : {} };
  return { m, f };
}
// depois de um envio do cliente: além do que mudou, devolve o valor certo de tudo o que ele mexeu
export function ecoCliente(S, r, dd, c) {
  if (r.tudo) return r; let V = null; const v = k => { V = V || visao(S, c); return V[k]; };
  for (const k of new Set([...Object.keys(dd.m || {}), ...L(dd.f)])) {
    if (['pedidos', 'mesas', 'chamados', 'espera', 'fone', 'pagamentos', 'rascunhos', '__proto__', 'constructor', 'prototype'].includes(k)) continue;
    const x = (dd.m || {})[k];
    if (k === 'produtos' && x && Array.isArray(x.s) && !x.o && !(r.m.produtos && 'v' in r.m.produtos)) { const g = r.m.produtos || (r.m.produtos = { s: [], d: [] }), ja = new Set(g.s.map(ch)); r.m.produtos = { s: g.s.slice(), d: g.d.slice() }; for (const cc of [...x.s.map(ch), ...L(x.d)]) if (!ja.has(cc)) { ja.add(cc); const p = L(v(k)).find(y => ch(y) === cc); if (p) r.m.produtos.s.push(p); else r.m.produtos.d.push(cc); } continue; }
    const y = v(k); if (y === undefined) { delete r.m[k]; r.f.push(k); } else r.m[k] = { v: y };
  }
  return r;
}
// celulares que precisam saber desta mudança já: { mesas: códigos, clis }
export function afetados(S, velho, d) {
  const mesas = new Set(), clis = new Set(); if (PRIV.some(k => d.f.includes(k) || d.m[k] && !d.velhos[k])) return null;   // trocou a lista inteira: todos
  const cod = new Set(), n = x => { if (x && x !== NADA && x.mesa != null) mesas.add(x.mesa); };
  for (const k of ['pedidos', 'espera', 'fones']) if (d.m[k]) { for (const x of d.m[k].s) { n(x); if (x.cli) clis.add(x.cli); } for (const x of d.velhos[k].values()) if (x !== NADA) { n(x); if (x.cli) clis.add(x.cli); } }
  for (const k of ['chamados', 'pagamentos']) if (d.m[k]) { d.m[k].s.forEach(n); for (const x of d.velhos[k].values()) n(x); }
  if (d.m.rascunhos) for (const k of d.velhos.rascunhos.keys()) mesas.add(Number(k));
  if (d.m.mesas) { for (const x of d.m.mesas.s) cod.add(x.codigo); for (const x of d.velhos.mesas.values()) if (x !== NADA) cod.add(x.codigo); }
  if (mesas.size) for (const m of L(S.mesas)) if (mesas.has(m.n)) cod.add(m.codigo);
  return { mesas: cod, clis };
}
// a mesma visão de regras.js, achando os pedidos pelo índice (quem abre a página numa noite de 10 mil pedidos)
export function visaoRapida(S, ix, c) {
  const mesa = c.mesa ? L(S.mesas).find(m => m.codigo === c.mesa) : null, meus = new Map([...(c.cli && ix.pCli.get(c.cli) || []), ...(mesa && mesa.status !== 'livre' && ix.pMesa.get(mesa.n) || [])]);
  for (const [k, p] of ix.fila) if (!meus.has(k)) meus.set(k, p); return visao({ ...S, pedidos: [...meus.values()].sort((a, b) => a.em - b.em) }, c);
}
// o que o aparelho da equipe mandou volta conferido: soma as chaves dele às que mudaram
export function comEco(t, d) {
  const r = new Map(t); for (const k of L(d.f)) r.set(k, { v: NADA, eco: 1 });
  for (const [k, x] of Object.entries(d.m || {})) { const o = r.get(k), l = x.s ? [...x.s.map(ch), ...L(x.d)] : x.os ? [...Object.keys(x.os), ...L(x.od)] : null; if (x.i && o && o.n != null) continue; if (!l || o && !o.i || x.o) { r.set(k, { v: NADA, eco: 1 }); continue; } const i = new Map(o ? o.i : []); for (const c of l) if (!i.has(c)) i.set(c, NADA); r.set(k, { i, eco: 1 }); }
  return r;
}
