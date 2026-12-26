// Junta as mudanças de vários aparelhos no mesmo estado da loja (sem perder pedido de ninguém).
// merge3(base, meu, atual): o que o aparelho mudou desde a versão "base" é aplicado em cima do "atual" do notebook.
// filtrar(): o que o celular do CLIENTE (QR da mesa) pode ver. aplicarCliente(): o que ele pode mudar.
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
function merge3(b, m, c, k0) {
  if (igual(m, b)) return c;
  if (igual(c, b) || igual(m, c)) return m;
  // os dois baixaram o estoque (ou deram pontos) ao mesmo tempo: soma as duas mudanças
  if ((k0 === 'estoque' || k0 === 'pontos') && [b, m, c].every(x => typeof x === 'number')) return Math.max(0, Math.round((c + m - b) * 100) / 100);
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

// ---- Celular do cliente (sem a chave da equipe) ----
const copia = x => JSON.parse(JSON.stringify(x));
function filtrar(S) {
  if (!S) return S;
  const r = copia(S);
  r.clientes = {}; r.registro = [];
  delete r.donoH; delete r.donoPin; delete r.rascunhos;
  if (r.loja) { r.loja = { ...r.loja }; delete r.loja.hrChave; delete r.loja.hrPedidos; }   // código HR Smart não vai pro celular do cliente
  r.garcons = (r.garcons || []).map(g => ({ nome: g.nome }));
  r.pedidos = (r.pedidos || []).map(p => p.cliente ? { ...p, cliente: { nome: String(p.cliente.nome || '').split(' ')[0] } } : p);
  return r;
}

const ITEM_OK = i => obj(i) && typeof i.nome === 'string' && i.nome.length < 200 && Number(i.qtd) > 0 && Number(i.qtd) <= 50;
// o preço é sempre o do cardápio da loja, não o que o celular mandou (montados e pizzas têm conta própria e ficam como vieram)
function precoDaLoja(S, i) {
  const p = (S.produtos || []).find(x => x.id === i.pid); if (!p || p.sabores || p.monte) return;
  if (Number(i.preco) !== Number(p.preco) && !(p.hh > 0 && Number(i.preco) === Number(p.hh))) i.preco = Number(p.preco) || 0;
  for (const a of (i.adics || [])) { const g = (p.grupos || []).find(x => x.nome === a.grupo), o = g && (g.opcoes || []).find(x => x.nome === a.nome); if (o) a.preco = Number(o.preco) || 0; }
}
function aplicarCliente(fb, m, c) {
  const r = copia(c);
  const novos = (col, limite, ok) => {
    const vistos = new Set((fb[col] || []).map(x => x && x.id)), tem = new Set((r[col] || []).map(x => x && x.id));
    let n = 0;
    for (const x of (m[col] || [])) {
      if (!obj(x) || x.id == null || vistos.has(x.id) || tem.has(x.id) || n >= limite || !ok(x)) continue;
      (r[col] = r[col] || []).push(x); tem.add(x.id); n++;
    }
  };
  novos('pedidos', 5, p => {
    if (!Array.isArray(p.itens) || !p.itens.length || p.itens.length > 40 || !p.itens.every(ITEM_OK)) return false;
    p.itens.forEach(i => { i.status = 'novo'; precoDaLoja(r, i); });
    if (p.tipo === 'mesa') { const ms = (r.mesas || []).find(x => x.n === p.mesa); p.origem = 'cliente'; return !!ms && ms.status !== 'livre'; }
    if (p.tipo === 'delivery') { p.origem = 'cardápio online'; p.etapa = 'recebido'; p.pago = false; p.fechado = false; return true; }
    return false;
  });
  // pagamento nunca vem do celular do cliente: ele só avisa ("já paguei") e quem dá baixa é o caixa ou o garçom
  novos('chamados', 4, x => { delete x.por; delete x.indo; delete x.ini; return ['garcom', 'conta', 'pagando', 'pix', 'nota'].includes(x.tipo); });
  // Chamado que já existe: o cliente só desiste ou diz o que precisa
  for (const x of (m.chamados || [])) {
    const antes = (fb.chamados || []).find(y => y.id === x.id), aqui = (r.chamados || []).find(y => y.id === x.id); if (!antes || !aqui || antes.ok || aqui.ok) continue;
    if (x.ok === true) { aqui.ok = true; if (x.cancelou) aqui.cancelou = 1; } else if (!aqui.motivo && typeof x.motivo === 'string') aqui.motivo = x.motivo.slice(0, 40);
  }
  // Mesa: só pedir a conta
  for (const ms of (m.mesas || [])) {
    const antes = (fb.mesas || []).find(x => x.n === ms.n), aqui = (r.mesas || []).find(x => x.n === ms.n);
    if (antes && aqui && ms.status !== antes.status && ms.status === 'conta' && aqui.status === 'aberta') aqui.status = ms.status;
  }
  // Fidelidade: só o consentimento e os pontos ganhos agora (o cliente não vê os dos outros)
  r.clientes = r.clientes || {};
  for (const [tel, v] of Object.entries(m.clientes || {})) {
    if (!/^\d{8,13}$/.test(tel) || !obj(v)) continue;
    const at = r.clientes[tel] || (r.clientes[tel] = { pontos: 0, pedidos: 0, nome: '' });
    if (!at.consentimento_em && v.consentimento_em) at.consentimento_em = Date.now();
    if (!at.ofertas_em && !at.sem_ofertas && v.ofertas_em) at.ofertas_em = Date.now(); // aceite de promoções (opcional, separado)
  }
  const reg = (m.registro || []).slice(0, 3).filter(x => obj(x) && typeof x.acao === 'string').map(x => ({ em: Date.now(), acao: x.acao.slice(0, 200), quem: 'cliente' }));
  r.registro = reg.concat(r.registro || []);
  // Rascunho: o que o cliente está escolhendo (só na mesa aberta, só nome e quantidade)
  for (const [n, devs] of Object.entries(m.rascunhos || {})) {
    const ms = (r.mesas || []).find(x => String(x.n) === n);
    if (!ms || ms.status === 'livre' || !obj(devs)) continue;
    for (const [dev, v] of Object.entries(devs).slice(0, 3)) {
      if (!/^[a-z0-9]{4,12}$/.test(dev)) continue;
      const rs = r.rascunhos = obj(r.rascunhos) ? r.rascunhos : {}, alvo = rs[n] = obj(rs[n]) ? rs[n] : {};
      if (!obj(v) || !Array.isArray(v.itens) || !v.itens.length) { delete alvo[dev]; continue; }
      if (v.itens.length > 40 || !v.itens.every(ITEM_OK)) continue;
      if (!(dev in alvo) && Object.keys(alvo).length >= 8) continue;
      alvo[dev] = { itens: v.itens.map(i => ({ nome: i.nome, qtd: Number(i.qtd) })), em: Date.now() };
    }
  }
  if (Number(m.seq) > Number(r.seq || 0)) r.seq = Number(m.seq);
  return r;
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

module.exports = { merge3, filtrar, aplicarCliente, igual, diffEstado };
