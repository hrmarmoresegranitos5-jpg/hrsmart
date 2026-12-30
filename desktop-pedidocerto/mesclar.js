// Junta as mudanças de vários aparelhos no mesmo estado da loja (sem perder pedido de ninguém).
// merge3(base, meu, atual): o que o aparelho mudou desde a versão "base" é aplicado em cima do "atual" do notebook.
// O que o celular do CLIENTE vê e pode mudar está em pedidocerto-worker/regras.js (as mesmas regras na internet e no notebook).
'use strict';
const NADA = Symbol('nada');

function igual(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || !igual(a[k], b[k])) return false;
  return true;
}
const obj = x => x && typeof x === 'object' && !Array.isArray(x);
const chave = x => obj(x) ? (x.id != null ? 'i' + x.id : x.n != null ? 'n' + x.n : null) : null;
const comChave = arr => arr.length > 0 && arr.every(x => chave(x) != null);

// Item de pedido (tem pid, não tem id): dois aparelhos mexendo juntos nunca podem dobrar o item na conta
const ehItem = x => obj(x) && x.pid != null && x.id == null;
const ANDA = ['novo', 'preparo', 'pronto', 'entregue', 'cancelado'];
// Contagem (estoque, pontos): dois aparelhos chegando ao mesmo número não é a mesma mudança. Cada um vendeu 1: são 2 a menos, não 1
const CONTA = k => k === 'estoque' || k === 'pontos';
function contou(b, m, k) {
  if (b === m) return false;
  if (typeof b === 'number' && typeof m === 'number') return CONTA(k);
  if (Array.isArray(b) && Array.isArray(m)) { if (!comChave(b) || !comChave(m)) return false; const mb = new Map(b.map(x => [chave(x), x])); return m.some(x => mb.has(chave(x)) && contou(mb.get(chave(x)), x)); }
  return obj(b) && obj(m) && Object.keys(m).some(q => q in b && contou(b[q], m[q], q));
}
function merge3(b, m, c, k0) {
  if (igual(m, b)) return c;
  if (igual(c, b) || igual(m, c) && !contou(b, m, k0)) return m;
  // os dois baixaram o estoque (ou deram pontos) ao mesmo tempo: soma as duas mudanças
  if (CONTA(k0) && [b, m, c].every(x => typeof x === 'number')) return Math.max(0, Math.round((c + m - b) * 100) / 100);
  // criado aqui e já conhecido lá (reenvio, ou dois aparelhos criando o mesmo registro): vale o de lá, que pode ter andado
  if (b === NADA && obj(m) && obj(c)) return c;
  if (m === NADA) return igual(c, b) ? NADA : c;      // eu apaguei; o outro mexeu → fica o dele
  if (c === NADA) return igual(m, b) ? NADA : m;
  if (obj(b) && obj(m) && obj(c)) {
    const r = {};
    for (const k of new Set([...Object.keys(c), ...Object.keys(m)])) {
      const v = merge3(k in b ? b[k] : NADA, k in m ? m[k] : NADA, k in c ? c[k] : NADA, k);
      if (v !== NADA) r[k] = v;
    }
    if (typeof r.estoque === 'number' && r.estoque <= 0 && 'esgotado' in r) r.esgotado = true;   // cada um vendeu uma parte e juntos acabaram com o produto
    // etapa do item só anda para a frente quando dois mexem juntos
    if (ehItem(c) && m.status !== b.status && c.status !== b.status) r.status = ANDA[Math.max(ANDA.indexOf(m.status), ANDA.indexOf(c.status))] || c.status;
    // dois garçons tocaram em "Tô indo" juntos: fica o primeiro que chegou
    if (!b.por && m.por && c.por && m.por !== c.por && c.tipo) for (const k of ['por', 'indo', 'ini']) if (k in c) r[k] = c[k];
    if (!b.leva && m.leva && c.leva && m.leva !== c.leva) { r.leva = c.leva; r.levaEm = c.levaEm; }
    return r;
  }
  if (Array.isArray(m) && Array.isArray(c)) {
    const bb = Array.isArray(b) ? b : [];
    // Listas com id (pedidos, mesas, chamados…): junta item por item
    const tudo = [...bb, ...m, ...c];
    if (!tudo.length) return m;
    if (comChave(tudo)) {
      const mb = new Map(bb.map(x => [chave(x), x])), mm = new Map(m.map(x => [chave(x), x]));
      const r = [];
      for (const x of c) {
        const k = chave(x), v = merge3(mb.has(k) ? mb.get(k) : NADA, mm.has(k) ? mm.get(k) : NADA, x);
        if (v !== NADA) r.push(v);
      }
      const ja = new Set(c.map(chave));
      for (const x of m) if (!ja.has(chave(x)) && !mb.has(chave(x))) r.push(x);
      return r;
    }
    if (tudo.every(ehItem)) {
      if (bb.length === m.length && m.length === c.length) return c.map((x, i) => merge3(bb[i], m[i], x));
      const r = c.map((x, i) => i < bb.length && i < m.length ? merge3(bb[i], m[i], x) : x); return r.concat(m.slice(bb.length));   // alguém acrescentou item
    }
    const ini = (a, p) => a.length >= p.length && p.every((x, i) => igual(a[i], x));
    if (ini(m, bb) && ini(c, bb)) { const cA = c.slice(bb.length); return c.concat(m.slice(bb.length).filter(x => !cA.some(y => igual(x, y)))); }
    // Itens novos no começo (registro, que também corta os mais antigos)
    const novosNoInicio = a => { for (let k = 0; k <= Math.min(30, a.length); k++) if (a.length - k <= bb.length && a.slice(k).every((x, i) => igual(x, bb[i]))) return k; return -1; };
    const km = novosNoInicio(m), kc = novosNoInicio(c);
    if (km >= 0 && kc >= 0) { const cP = c.slice(0, kc); return m.slice(0, km).filter(x => !cP.some(y => igual(x, y))).concat(c); }
    // Mesmo tamanho (itens de um pedido): posição por posição
    if (bb.length === m.length && m.length === c.length) return m.map((x, i) => { const v = merge3(bb[i], x, c[i]); return v === NADA ? x : v; });
  }
  return m;
}

// ---- Aviso só com o que mudou (antes ia o estado inteiro para cada celular a cada mudança) ----
// { mud: { chave: { v: valorNovo } | { set: [itens novos/alterados], del: [chaves], ordem?: [chaves] } }, fora: [chaves apagadas] }
function diffEstado(a, b) {
  const mud = {}, fora = [];
  a = a || {}; b = b || {};
  for (const k of Object.keys(a)) if (!(k in b)) fora.push(k);
  for (const k of Object.keys(b)) {
    const va = a[k], vb = b[k];
    if (k in a && igual(va, vb)) continue;
    if (Array.isArray(va) && Array.isArray(vb) && comChave(vb) && (va.length === 0 || comChave(va))) {
      const ma = new Map(va.map(x => [chave(x), x])), set = [], kb = vb.map(chave), sb = new Set(kb);
      for (const x of vb) { const ant = ma.get(chave(x)); if (!ant || !igual(ant, x)) set.push(x); }
      const del = [...ma.keys()].filter(c => !sb.has(c));
      // ordem só vai quando não é "os antigos na mesma ordem + novos no fim"
      const restantes = va.map(chave).filter(c => sb.has(c)), ok = restantes.every((c, i) => kb[i] === c);
      mud[k] = ok ? { set, del } : { set, del, ordem: kb };
    } else mud[k] = { v: vb };
  }
  return { mud, fora };
}

merge3.NADA = NADA;   // quem junta só o que mudou (juntaDif, em nuvem.js) precisa dizer "não existia"
module.exports = { merge3, igual, diffEstado };
