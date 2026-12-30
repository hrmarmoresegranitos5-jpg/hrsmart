// O que o celular do cliente pode ver e fazer pela internet. Nada que vem dele é aceito sem conferir:
// preço, taxa, desconto e total são refeitos aqui, e "pago" só quem marca é a loja.
import nuvem from '../pedidocerto/nuvem.js';
const { obj, precoAgora } = nuvem;
const so = d => String(d || '').replace(/\D/g, ''), txt = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n), r2 = v => Math.round(v * 100) / 100, reais = v => 'R$ ' + v.toFixed(2).replace('.', ',');
const L = a => Array.isArray(a) ? a : [];
export const modOn = (S, id) => { const m = S.loja.modulos; return m && id in m ? !!m[id] : true; };
const total = it => r2((it.preco + it.adics.reduce((a, x) => a + x.preco, 0)) * it.qtd);
export const totalPedido = p => Math.max(0, r2(p.itens.reduce((a, i) => a + (i.status === 'cancelado' ? 0 : total(i)), 0) + (p.taxa || 0) - (p.desc || 0)));

/* ---------- ver ---------- */
const LOJA_FORA = ['cartao', 'garGanho', 'hrChave', 'hrBid', 'hrPedidos', 'atend'];
export const IGUAIS = ['marca', 'setores', 'bairros', 'tempos', 'planos', 'marmDia', 'brasa', 'v2', 'v3', 'monteV', 'ramoV', 'churrV', 'seq'];
const memo = new WeakMap(), so1 = (o, f) => { if (!obj(o) && !Array.isArray(o)) return o; let r = memo.get(o); if (!r) memo.set(o, r = f(o)); return r; };
export const meuPedido = p => so1(p, ({ cli, ab, ...r }) => r);
// o primeiro pedido de cada celular espera a equipe confirmar que a pessoa está na mesa; vale até a mesa fechar
export const liberado = (S, m, cli) => !modOn(S, 'libcel') || !!m.teste || L(S.fones).some(f => f.cli === cli && f.mesa === m.n && (f.ab || 0) === (m.abertaEm || 0));
export const lojaCli = S => so1(S.loja, l => { const x = { ...l }; LOJA_FORA.forEach(k => delete x[k]); return x; });
export const prodCli = p => so1(p, ({ custo, ...x }) => x);
export const naFila = p => !p.fechado && p.itens.some(i => i.status === 'novo' || i.status === 'preparo');
export const notaMedia = S => { const nt = so1(S.vendas || (S.vendas = []), l => { const v = l.filter(x => x.nota).map(x => x.nota); return { q: v.length, s: v.reduce((a, b) => a + b, 0) }; }); const A = S.arq || {}, q = nt.q + (A.nq || 0); return q ? { m: ((nt.s + (A.ns || 0)) / q).toFixed(1).replace('.', ','), q } : null; };
export const filaDe = p => so1(p.itens, l => ({ id: p.id, tipo: 'fila', em: p.em, ...(p.agendado ? { agendado: true } : {}), itens: l.filter(i => ['novo', 'preparo'].includes(i.status)).map(i => ({ pid: i.pid, qtd: i.qtd, status: i.status, setor: i.setor, adics: [], tirar: [], nome: '', preco: 0, ...(i.iniEm ? { iniEm: i.iniEm } : {}) })) }));
// comprovante de quem já pagou: a mesa pode ser liberada com o celular dele apagado. Só o pagamento no nome que este mesmo celular usou ao pedir nesta mesa, até 12 h depois do pedido
export const meuRecibo = p => so1(p, x => ({ ...x, meu: 1 }));
export function recibos(pags, peds, cli, n) {
  if (!cli) return []; const meus = []; for (const p of peds) if (p.cli === cli && p.tipo === 'mesa' && p.mesa === n) meus.push([p.em, new Set(L(p.itens).map(i => i.quem).filter(Boolean))]);
  const r = []; if (meus.length) for (const x of pags) if (x.fechado && x.mesa === n && x.quem && meus.some(([em, q]) => q.has(x.quem) && x.em >= em && x.em - em < 432e5)) r.push(x);
  return r.sort((a, b) => a.em - b.em || (String(a.id) < String(b.id) ? -1 : 1)).slice(-6).map(meuRecibo);
}
export function visao(S, c) {
  if (!S) return null;
  const r = {}, mesa = c.mesa ? L(S.mesas).find(m => m.codigo === c.mesa) : null;
  for (const k of IGUAIS) if (k in S) r[k] = S[k];
  r.loja = lojaCli(S);
  r.produtos = so1(S.produtos, l => l.map(prodCli));
  r.mesas = mesa ? [mesa] : [];
  r.pedidos = [];
  for (const p of L(S.pedidos)) {
    if (p.cli && p.cli === c.cli || mesa && mesa.status !== 'livre' && p.tipo === 'mesa' && p.mesa === mesa.n && !p.fechado) r.pedidos.push(meuPedido(p));
    else if (naFila(p)) r.pedidos.push(filaDe(p));
  }
  const n = mesa && mesa.status !== 'livre' ? mesa.n : null;
  r.chamados = !mesa ? [] : L(S.chamados).filter(x => x.mesa === mesa.n && !x.ok && x.tipo !== 'equipe' && x.tipo !== 'nota' && (n != null || x.tipo === 'garcom'));
  if (mesa) { r.espera = L(S.espera).filter(x => x.cli === c.cli && x.mesa === mesa.n).map(meuPedido); if (n != null && c.cli && liberado(S, mesa, c.cli)) r.fone = 1; }
  r.pagamentos = n == null ? [] : L(S.pagamentos).filter(x => x.mesa === n && !x.fechado);
  if (mesa) r.pagamentos = r.pagamentos.concat(recibos(L(S.pagamentos), L(S.pedidos), c.cli, mesa.n));
  r.rascunhos = n != null && obj(S.rascunhos) && S.rascunhos[n] ? { [n]: S.rascunhos[n] } : {};
  const nt = notaMedia(S); if (nt) r.notaM = nt;
  Object.assign(r, { vendas: [], clientes: {}, registro: [], garcons: [], entregadores: [], cupons: [], reservas: [], assin: [] });
  return r;
}

/* ---------- hora da loja ---------- */
function partes(ms, fuso) { const o = {}; for (const p of new Intl.DateTimeFormat('en-US', { timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms))) o[p.type] = p.value; return { dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), min: +o.hour * 60 + +o.minute }; }
const FUSO = S => { try { new Intl.DateTimeFormat('en', { timeZone: S.loja.fuso }); return S.loja.fuso || 'America/Bahia'; } catch (e) { return 'America/Bahia'; } };
export function aberta(S, agora) {
  const l = S.loja; if (l.pausado) return false; if (!l.respeitarHorario) return true;
  const d = partes(agora, FUSO(S)); if (l.folga != null && d.dia === l.folga) return false;
  const m = h => { const [a, b] = String(h || '0:0').split(':').map(Number); return a * 60 + b; }, A = m(l.abre), F = m(l.fecha);
  return A <= F ? d.min >= A && d.min < F : d.min >= A || d.min < F;
}

/* ---------- pedir ---------- */
class Nao extends Error { constructor(m, refaz) { super(m); this.refaz = !!refaz; } }
export function refazItem(S, i, agora = Date.now()) {
  if (!obj(i)) throw new Nao('Item inválido.');
  const p = L(S.produtos).find(x => x.id === i.pid); if (!p) throw new Nao(`${txt(i.nome, 60) || 'Um item'} não está mais no cardápio.`, 1);
  if (p.esgotado) throw new Nao(`${p.nome} acabou.`, 1);
  const qtd = Number(i.qtd); if (!Number.isInteger(qtd) || qtd < 1 || qtd > 50) throw new Nao('Quantidade inválida.');
  const conta = new Map(), adics = [], sab = []; let tam = null;
  if (L(i.adics).length > 60) throw new Nao('Item inválido.');
  for (const a of L(i.adics)) {
    const nome = txt(a && (a.op || a.nome), 120), g = L(p.grupos).find(g => g.nome === a.grupo && g.opcoes.some(o => o.nome === nome)), o = g && g.opcoes.find(o => o.nome === nome);
    if (!o) throw new Nao(`Uma opção de ${p.nome} mudou.`, 1);
    if (o.esg) throw new Nao(`${o.nome} acabou.`, 1);
    const c = conta.get(g) || { n: 0, v: new Set() }; if (c.v.has(o) && !p.monte) throw new Nao(`Opção repetida em ${p.nome}.`); c.n++; c.v.add(o); conta.set(g, c);
    if (g.max && c.n > g.max) throw new Nao(`Opções demais em ${p.nome}.`);
    if (o.sab) tam = o;
    if (p.sabores && 'rec' in o) { sab.push(o); adics.push({ grupo: g.nome, op: o.nome, v: o.preco || 0, preco: 0 }); }
    else adics.push({ grupo: g.nome, nome: p.monte && g.nome === 'Borda' ? 'Borda ' + o.nome.toLowerCase() : o.nome, ...(a.op ? { op: o.nome } : {}), preco: o.preco || 0 });
  }
  let preco = p.hh ? precoAgora(S.loja, p, partes(agora, FUSO(S))) : Number(p.preco) || 0; // happy hour do bar, na hora da loja
  if (p.sabores) {
    if (!sab.length || !tam) throw new Nao(`Escolha o tamanho e o sabor de ${p.nome}.`, 1); if (sab.length > tam.sab || new Set(sab).size !== sab.length) throw new Nao(`O tamanho ${tam.nome} aceita até ${tam.sab} sabores.`, 1);
    adics.forEach(a => { if ('v' in a) a.nome = (sab.length > 1 ? `1/${sab.length} ` : '') + a.op; });
    const v = sab.map(o => o.preco || 0); preco += S.loja.regraSabor === 'maior' ? Math.max(...v) : r2(v.reduce((a, b) => a + b, 0) / v.length);
  }
  for (const g of L(p.grupos)) if (g.min > 0 && (conta.get(g) || { n: 0 }).n < g.min) {
    if (p.monte && g.opcoes.some(o => !o.preco && /^(tradicional|sem )/i.test(o.nome))) continue; // a escolha "sem acréscimo" não vem escrita
    throw new Nao(`Faltou escolher ${g.nome} em ${p.nome}.`, 1);
  }
  const foraDe = L(i.tirar).find(t => !L(p.removiveis).includes(t)); if (foraDe) throw new Nao(`Não dá mais para tirar ${txt(foraDe, 40)} de ${p.nome}. Confira antes de pedir.`, 1);   // antes o "sem" sumia calado e o prato saía errado
  if (txt(i.obs, 400).length > 160) throw new Nao(`A observação de ${p.nome} ficou comprida demais. Encurte um pouco.`);
  return { pid: p.id, nome: p.nomePed || p.nome, preco, setor: p.setor, qtd, adics, tirar: L(i.tirar).slice(), obs: txt(i.obs, 160), ...(txt(i.quem, 20) ? { quem: txt(i.quem, 20) } : {}), status: 'novo' };
}
// as mesmas contas das telas (conta, totDel no index.html): teste/pix.py confere que dão igual
export function contaMesa(S, m) {
  const sub = L(S.pedidos).reduce((a, p) => p.tipo === 'mesa' && p.mesa === m.n && !p.fechado ? p.itens.reduce((b, i) => b + (i.status === 'cancelado' ? 0 : total(i)), a) : a, 0), serv = m.serv !== false ? sub * (S.loja.taxa || 0) / 100 : 0, couv = S.loja.ramo === 'bar' && m.couv && m.couv.n > 0 ? r2(m.couv.n * m.couv.v) : 0, tot = r2(sub + serv + couv);
  const pago = L(S.pagamentos).reduce((a, p) => p.mesa === m.n && !p.fechado ? a + p.valor : a, 0); return { total: tot, pago, resta: Math.max(0, r2(tot - pago)) };
}
export function achaCupom(S, cod) { cod = txt(cod, 30).toUpperCase(); const c = cod && L(S.cupons).find(x => x.ativo && String(x.cod).toUpperCase() === cod); return c ? { cod: c.cod, tipo: c.tipo, valor: Number(c.valor) || 0, min: Number(c.min) || 0, ativo: true } : null; }
export function refazPedido(S, p, c, agora) {
  if (!Number.isInteger(p.id) || p.id < 100000 || p.id > 999999) throw new Nao('Pedido inválido.');
  if (!L(p.itens).length || p.itens.length > 40) throw new Nao('Pedido inválido.');
  const itens = p.itens.map(i => refazItem(S, i, agora)), sub = r2(itens.reduce((a, i) => a + total(i), 0));
  const falta = {}; itens.forEach(i => { falta[i.pid] = (falta[i.pid] || 0) + i.qtd; });
  const prod = id => S.produtos.find(x => x.id === id);
  for (const id in falta) { const x = prod(id); if (x.estoque != null && falta[id] > x.estoque) throw new Nao(x.estoque > 0 ? `Só restam ${x.estoque} de ${x.nome}.` : `${x.nome} acabou.`, 1); }
  const r = { id: p.id, tipo: p.tipo, em: agora, itens, cli: c.cli };
  const pv = Math.round(Number(p.prevMin)); if (pv >= 1 && pv <= 600) { r.prevMin = pv; r.prometido = Math.min(agora + 12 * 36e5, Math.max(agora, Number(p.prometido) || agora)); }
  const confere = t => { const s = p.itens.reduce((a, i) => a + ((Number(i.preco) || 0) + L(i.adics).reduce((b, x) => b + (Number(x.preco) || 0), 0)) * Number(i.qtd), 0) + (Number(p.taxa) || 0) - (Number(p.desc) || 0); if (Math.abs(Math.max(0, s) - t) > .011) throw new Nao(`O valor mudou para ${reais(t)}. Confira antes de pedir.`, 1); };
  const enc = modOn(S, 'encomendas') ? Math.max(0, ...itens.map(i => prod(i.pid).enc || 0)) : 0;
  if (p.tipo === 'mesa') {
    const m = c.mesa && L(S.mesas).find(x => x.codigo === c.mesa);
    if (!m || m.status === 'livre' || m.n !== p.mesa) throw new Nao('A mesa foi fechada ou ainda não foi aberta. Chame o garçom.');
    if (!modOn(S, 'qrmesa') && !m.teste) throw new Nao('Chame o garçom para fazer o pedido.');
    if (!aberta(S, agora)) throw new Nao('A loja está fechada agora.'); if (enc) throw new Nao('Encomenda não entra pela mesa. Peça pelo cardápio de entrega.');
    r.mesa = m.n; r.origem = 'cliente'; confere(sub); return r;
  }
  if (p.tipo !== 'delivery') throw new Nao('Pedido inválido.');
  const cl = obj(p.cliente) ? p.cliente : {}, nome = txt(cl.nome, 60), tel = txt(cl.tel, 25), ent = p.modo === 'entrega';
  if (!nome || so(tel).length < 10 || so(tel).length > 13) throw new Nao('Confira o nome e o WhatsApp.', 1);
  if (!cl.consentimento_em) throw new Nao('Falta aceitar a política de privacidade.', 1);
  let b = null; if (ent) { if (!modOn(S, 'entregadores')) throw new Nao('A loja não está entregando agora.', 1); b = L(S.bairros).find(x => x.nome === cl.bairro); if (!b) throw new Nao('A loja não entrega mais nesse bairro.', 1); if (!txt(cl.rua, 160)) throw new Nao('Falta o endereço.', 1); }
  if (sub < (S.loja.minimo || 0)) throw new Nao('O pedido mínimo é ' + reais(S.loja.minimo) + '.', 1);
  const cp = p.cupom ? achaCupom(S, p.cupom) : null; if (p.cupom && !cp) throw new Nao('Esse cupom não vale mais.', 1); if (cp && sub < cp.min) throw new Nao('Esse cupom vale a partir de ' + reais(cp.min) + '.', 1);
  const taxa = b ? Number(b.taxa) || 0 : 0, desc = cp ? Math.min(sub, r2(cp.tipo === '%' ? sub * Math.min(100, cp.valor) / 100 : cp.valor)) : 0, tt = Math.max(0, r2(sub + taxa - desc));
  const pag = ['Pix', 'Cartão', 'Dinheiro'].includes(p.pag) ? p.pag : 'Dinheiro'; if (pag === 'Pix' && !S.loja.pixChave && !S.loja.pixAuto) throw new Nao('A loja não está recebendo Pix pelo site agora.', 1);
  const tr = pag === 'Dinheiro' ? Math.max(0, Math.min(5000, Number(p.trocoPara) || 0)) : 0;
  Object.assign(r, { modo: ent ? 'entrega' : 'retirada', origem: 'cardápio online', cliente: { nome, tel, consentimento_em: agora, bairro: b ? b.nome : '', rua: ent ? txt(cl.rua, 160) : '', ref: ent ? txt(cl.ref, 120) : '' }, taxa, desc, cupom: cp ? cp.cod : '', pts: 0, pag, trocoPara: tr >= tt ? tr : 0, pago: false, etapa: 'recebido', agendado: !enc && !aberta(S, agora) });
  if (enc) { const pa = Number(p.para); if (!(pa >= agora + enc * 36e5 - 9e5) || pa > agora + 180 * 864e5) throw new Nao(`Essa encomenda precisa de ${enc} horas de antecedência.`, 1); if (S.loja.folga != null && partes(pa, FUSO(S)).dia === S.loja.folga) throw new Nao('A loja não abre nesse dia da semana.', 1); r.para = pa; }
  if (modOn(S, 'maior18') && itens.some(i => prod(i.pid).alc)) { if (!p.maior18) throw new Nao('Falta confirmar os 18 anos para pedir bebida alcoólica.', 1); r.maior18 = agora; }
  confere(tt); return r;
}

/* ---------- aplicar o que o cliente mandou (d = só as diferenças) ---------- */
const lista = (d, k) => { const x = d && d.m && d.m[k]; return x ? L(x.s || x.v) : []; };
const novos = d => [...lista(d, 'pedidos').slice(0, 12), ...lista(d, 'espera').slice(0, 6)];
// O número do pedido nasce no celular (6 dígitos). Numa noite cheia dois celulares sorteiam o mesmo: antes o segundo sumia sem aviso.
// Agora ele ganha outro número e guarda o que o celular usou (ido), para o reenvio depois de uma queda não virar pedido repetido.
const doCli = (S, id, c) => { const f = x => x.ido === id && x.cli === c.cli; return c && (L(S.pedidos).find(f) || L(S.espera).find(f)); };
const bateu = (at, p, c) => !!c && at.cli !== c.cli && !at.ex && Number(p.em) > 0 && p.em !== at.em && L(p.itens).length > 0 && p.itens.every(i => i && i.status === 'novo');
const jaTem = (S, p, c) => { if (doCli(S, p.id, c)) return 1; const at = L(S.pedidos).find(x => x.id === p.id) || L(S.espera).find(x => x.id === p.id); return at && !bateu(at, p, c) ? 1 : 0; };
export const pedidosNovos = (S, d, c) => novos(d).filter(p => obj(p) && p.tipo !== 'fila' && !jaTem(S, p, c)).length;
export function numeroLivre(S) { for (;;) { const n = 100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000; if (!L(S.pedidos).some(p => p.id === n) && !L(S.espera).some(p => p.id === n)) return n; } }
export function aplicaCliente(S, d, c, agora = Date.now()) {
  const recusas = [], reg = [], trocas = []; let r = S; const mexe = k => { if (r === S) r = { ...S }; if (r[k] === S[k]) r[k] = Array.isArray(S[k]) || k === 'espera' ? L(S[k]).slice() : { ...(S[k] || {}) }; return r[k]; };
  const estoque = (pid, q) => { const l = mexe('produtos'), i = l.findIndex(x => x.id === pid), x = l[i]; if (!x || x.estoque == null) return; const e = Math.max(0, x.estoque + q); l[i] = { ...x, estoque: e, esgotado: e <= 0 ? true : q > 0 && x.estoque <= 0 ? false : x.esgotado }; };
  const cls = d && d.m && obj(d.m.clientes) ? d.m.clientes.os || {} : {};
  let nn = 0;
  for (let p of novos(d)) {
    if (!obj(p) || p.tipo === 'fila') continue; const pedido = p.id;
    { const meu = doCli(r, p.id, c); if (meu) { p = { ...p, id: meu.id }; trocas.push({ de: pedido, para: meu.id }); } else { const x = L(r.pedidos).find(x => x.id === p.id) || L(r.espera).find(x => x.id === p.id); if (x && bateu(x, p, c)) p = { ...p, id: numeroLivre(r) }; } }
    const es = L(r.espera).find(x => x.id === p.id);
    if (es) {   // já está esperando a equipe: o cliente só pode desistir do que é dele
      if (es.cli === c.cli && !es.nao && (p.canc || L(p.itens).length && p.itens.every(i => i && i.status === 'cancelado'))) { es.itens.forEach(i => estoque(i.pid, i.qtd)); mexe('espera'); r.espera = r.espera.filter(x => x.id !== p.id); }
      continue;
    }
    const at = L(r.pedidos).find(x => x.id === p.id);
    if (!at) {
      if (++nn > 3) { recusas.push({ id: p.id, motivo: 'Muitos pedidos de uma vez.' }); continue; }
      try {
        const n = refazPedido(r, p, c, agora), mz = n.tipo === 'mesa' && r.mesas.find(x => x.n === n.mesa), esp = !!mz && !liberado(r, mz, c.cli); if (p.id !== pedido) { n.ido = pedido; trocas.push({ de: pedido, para: n.id }); }
        if (esp) {
          const l = L(r.espera).filter(x => x.mesa === mz.n && (x.ab || 0) === (mz.abertaEm || 0)), meu = l.filter(x => x.cli === c.cli);
          if (meu.filter(x => x.nao).length >= 3) throw new Nao('Chame o garçom para pedir nesta mesa.'); if (meu.filter(x => !x.nao).length >= 3 || l.filter(x => !x.nao).length >= 12) throw new Nao('Espere o garçom confirmar os pedidos que já foram feitos.');
          mexe('espera').push({ ...n, ab: mz.abertaEm || 0 });
        } else mexe('pedidos').push(n); n.itens.forEach(i => { if (r.produtos.find(x => x.id === i.pid).estoque != null) estoque(i.pid, -i.qtd); });
        if (n.tipo === 'delivery') { const t = so(n.cliente.tel), k = mexe('clientes'), o = Object.prototype.hasOwnProperty.call(k, t) ? k[t] : { pontos: 0, pedidos: 0, nome: '' }, m = obj(cls[t]) ? cls[t] : {};
          // nome e endereço de quem já é cliente não são trocados por quem só sabe o telefone
          k[t] = { ...o, nome: o.nome || n.cliente.nome, consentimento_em: o.consentimento_em || agora, ...(m.ofertas_em && !o.ofertas_em && !o.sem_ofertas ? { ofertas_em: agora } : {}), ...(n.modo === 'entrega' && !o.end ? { end: { rua: n.cliente.rua, bairro: n.cliente.bairro, ref: n.cliente.ref } } : {}) }; }
        reg.push('Pedido #' + n.id + (esp ? ' de celular novo na mesa ' + n.mesa : ' pelo cardápio'));
      } catch (e) { if (!(e instanceof Nao)) throw e; recusas.push({ id: pedido, motivo: e.message, refaz: e.refaz }); }
      continue;
    }
    if (at.cli !== c.cli) continue;
    const poe = n => { const l = mexe('pedidos'); l[l.findIndex(x => x.id === at.id)] = n; };
    // cancelar: só o próprio pedido e só antes de a cozinha começar
    if (!at.pago && !at.fechado && !at.aceito && at.itens.every(i => i.status === 'novo') && L(p.itens).length && p.itens.every(i => i && i.status === 'cancelado')) {
      at.itens.forEach(i => estoque(i.pid, i.qtd)); poe({ ...at, itens: at.itens.map(i => ({ ...i, status: 'cancelado', motivo: 'Cliente cancelou' })), ...(at.tipo === 'delivery' ? { etapa: 'cancelado', fechado: true } : {}) }); reg.push('Cliente cancelou o pedido #' + at.id);
    } else if (!at.nota && at.etapa === 'entregue' && [1, 2, 3, 4, 5].includes(p.nota)) { poe({ ...at, nota: p.nota }); const v = L(r.vendas).findIndex(v => String(v.ref || '').startsWith('#' + at.id + ' ')); if (v >= 0) { const l = mexe('vendas'); l[v] = { ...l[v], nota: p.nota }; } }
  }
  const ix = c.mesa ? L(r.mesas).findIndex(m => m.codigo === c.mesa) : -1, m = ix >= 0 ? r.mesas[ix] : null;
  if (m) {
    for (const x of lista(d, 'chamados').slice(0, 8)) {
      if (obj(x) && x.tipo === 'nota' && x.mesa === m.n) {   // nota do atendimento: só para quem pagou nesta mesa há pouco
        const rec = y => y.mesa === m.n && agora - y.em < 3 * 36e5; if (![1, 2, 3, 4, 5].includes(x.nota) || !L(r.pagamentos).some(rec)) continue;
        const ix2 = L(r.chamados).findIndex(y => y.id === x.id); if (ix2 >= 0) { const y = r.chamados[ix2]; if (y.tipo === 'nota' && y.mesa === m.n && !y.motivo && txt(x.motivo, 40)) mexe('chamados')[ix2] = { ...y, motivo: txt(x.motivo, 40) }; continue; }
        if (!/^[a-z0-9]{4,12}$/.test(x.id) || L(r.chamados).filter(y => y.tipo === 'nota' && rec(y)).length >= 8) continue;
        mexe('chamados').push({ id: x.id, mesa: m.n, tipo: 'nota', nota: x.nota, ...(txt(x.motivo, 40) ? { motivo: txt(x.motivo, 40) } : {}), ...(txt(x.quem, 20) ? { quem: txt(x.quem, 20) } : {}), em: agora, ok: x.nota > 3 || m.status === 'livre' }); continue;
      }
      if (!obj(x) || !['garcom', 'conta', 'pix', 'pagando'].includes(x.tipo) || x.mesa !== m.n) continue;
      const ja = L(r.chamados).findIndex(y => y.id === x.id);
      if (ja >= 0 || x.ok) {   // o que já existe: o cliente só desiste ou diz o que precisa; quem assumiu é coisa da equipe
        const y = L(r.chamados)[ja]; if (!y || y.ok || y.mesa !== m.n || y.tipo !== x.tipo || y.tipo === 'pix') continue;
        if (x.ok === true) mexe('chamados')[ja] = { ...y, ok: true, cancelou: 1 }; else if (y.tipo === 'garcom' && !y.motivo && txt(x.motivo, 40)) mexe('chamados')[ja] = { ...y, motivo: txt(x.motivo, 40) }; continue;
      }
      const forma = x.tipo === 'pagando' ? 'Pix' : x.tipo === 'conta' && ['Cartão', 'Dinheiro'].includes(x.forma) ? x.forma : '';
      const pix = x.tipo === 'pix' || !!forma, quem = pix ? txt(x.quem, 20) : '', valor = pix ? Math.round(Number(x.valor) * 100) / 100 : 0, tr = forma === 'Dinheiro' ? Math.min(5000, Number(x.troco) || 0) : 0;   // 'pix' = "já paguei": só um aviso, quem confirma é o caixa
      if (pix && !(valor > 0 && valor < 1e5) || (!forma || quem) && L(r.chamados).some(y => !y.ok && y.mesa === m.n && y.tipo === x.tipo && (y.forma || '') === forma && (!pix || (y.quem || '') === quem)) || L(r.chamados).filter(y => !y.ok && y.mesa === m.n).length >= 12) continue;
      if (x.tipo !== 'garcom' && m.status === 'livre') continue;
      mexe('chamados').push({ id: /^[a-z0-9]{4,12}$/.test(x.id) && !L(r.chamados).some(y => y.id === x.id) ? x.id : crypto.randomUUID().slice(0, 8), mesa: m.n, tipo: x.tipo, ...(pix ? { valor, ...(quem ? { quem } : {}) } : {}), ...(forma ? { forma } : {}), ...(tr > valor ? { troco: Math.round(tr * 100) / 100 } : {}), em: agora, ok: false });
      if (x.tipo === 'conta' && r.mesas[ix].status === 'aberta') mexe('mesas')[ix] = { ...r.mesas[ix], status: 'conta' };
    }
    const ra = d && d.m && d.m.rascunhos, meus = obj(ra) ? (ra.os || ra.v || {})[m.n] : null;
    if (obj(meus) && m.status !== 'livre') {
      const alvo = { ...((r.rascunhos || {})[m.n] || {}) }; let mu = 0;
      for (const [dev, v] of Object.entries(meus).slice(0, 8)) {
        if (!/^[a-z0-9]{4,12}$/.test(dev) || !(dev in alvo) && Object.keys(alvo).length >= 8) continue;
        const it = obj(v) ? L(v.itens).slice(0, 40).filter(i => obj(i) && Number(i.qtd) > 0).map(i => ({ nome: txt(i.nome, 80), qtd: Math.min(50, Math.round(Number(i.qtd))) })) : [];
        if (it.length) alvo[dev] = { itens: it, em: agora }; else delete alvo[dev]; mu = 1;
      }
      if (mu) mexe('rascunhos')[m.n] = alvo;
    }
  }
  if (reg.length) r.registro = reg.map(acao => ({ em: agora, acao, quem: 'cliente' })).concat(L(r.registro)).slice(0, 200);
  return { estado: r, recusas, trocas };
}

/* Contas, salários e vales: só o aparelho do dono recebe. O da equipe nem fica sabendo que existem */
export const SO_DONO_VE = ['gContas', 'gFixas', 'gPags', 'gRegras', 'gExtras', 'gRet', 'ensaios'];
export function semDono(S) { if (!S) return S; const r = { ...S }; for (const k of SO_DONO_VE) delete r[k]; return r; }
export function voltaDono(atual, novo) { const r = { ...novo }; for (const k of SO_DONO_VE) if (k in atual) r[k] = atual[k]; else delete r[k]; return r; }
/* Aparelho da equipe não troca o que mexe com dinheiro ou senha: só o aparelho do dono */
const SO_DONO = ['donoH', 'donoPin', 'cupons', 'bairros', 'planos'], LOJA_DONO = ['ensaio', 'pixAuto', 'cartao', 'garGanho', 'pixChave', 'pixNome', 'pixCidade', 'hrChave', 'hrBid', 'atend'];
export function protege(atual, novo, papel) {
  if (papel === 'dono') return novo.arq === atual.arq ? novo : { ...novo, arq: atual.arq }; const r = voltaDono(atual, novo);
  for (const k of SO_DONO) if (k in atual) r[k] = atual[k]; else delete r[k];
  r.loja = { ...r.loja }; for (const k of LOJA_DONO) if (k in atual.loja) r.loja[k] = atual.loja[k]; else delete r.loja[k];
  if (atual.arq) r.arq = atual.arq; else delete r.arq;
  // o que já foi avisado ao dono ninguém da equipe apaga nem marca como conferido
  const ja = L(atual.mudancas), tem = new Set(ja.map(m => m.id)); if (ja.length || L(novo.mudancas).length) r.mudancas = [...ja, ...L(novo.mudancas).filter(m => m && !tem.has(m.id)).map(({ ok, ...m }) => m)].slice(-300);
  return r;
}
/* Ensaio da equipe: a loja começa vazia e, no fim, o movimento volta como era. O que é cadastro (cardápio, preço, garçom, configuração) fica como está agora */
const livre = m => { const { couv, contaEm, ofer, ...x } = m; return { ...x, status: 'livre', abertaEm: 0, garcom: '', serv: true }; }, CADASTRO = ['marca', 'garcons', 'entregadores', 'bairros', 'cupons', 'planos', 'donoH', 'donoPin', 'arq', 'ensaios', ...SO_DONO_VE];
export const emMovimento = S => L(S.mesas).some(m => m.status !== 'livre') || L(S.pedidos).some(p => !p.fechado && p.etapa !== 'cancelado') || L(S.caixas).some(c => !c.fim);
export function comecaEnsaio(S, em, q) { return { ...S, pedidos: [], pagamentos: [], chamados: [], espera: [], fones: [], caixas: L(S.caixas).filter(c => c.fim), mesas: L(S.mesas).map(livre), loja: { ...S.loja, ensaio: 1 }, ens: { id: 'e' + em, em, q: String(q || '').slice(0, 40), pres: {}, l: [] } }; }
export function voltaEnsaio(antes, agora, rel) {
  const r = { ...antes }; for (const k of CADASTRO) if (k in agora) r[k] = agora[k]; else delete r[k]; const pa = new Map(L(antes.produtos).map(p => [p.id, p])), ma = new Map(L(antes.mesas).map(m => [m.n, m]));
  r.produtos = L(agora.produtos).map(p => { const a = pa.get(p.id); if (!a) return p; const x = { ...p }; for (const k of ['estoque', 'esgotado']) if (k in a) x[k] = a[k]; else delete x[k]; return x; });
  r.mesas = L(agora.mesas).map(m => { const a = ma.get(m.n); return a ? { ...livre(m), status: a.status, abertaEm: a.abertaEm || 0, garcom: a.garcom || '', ...(a.couv ? { couv: a.couv } : {}), ...(a.contaEm ? { contaEm: a.contaEm } : {}), ...('serv' in a ? { serv: a.serv } : {}) } : livre(m); });
  const { ensaio, ...loja } = agora.loja; r.loja = loja; delete r.ens; if (rel) r.ensaios = [...L(antes.ensaios), rel].slice(-10); return r;
}
/* Guarda o histórico velho fora do estado que os celulares carregam. Muita venda: só o mais novo fica na memória e o resto vai para o arquivo;
   os relatórios buscam lá (S.arq diz até onde), então nenhum total muda. O que ainda faz conta fica: caixa aberto, última venda de cada caixa (número em sequência), dinheiro com o entregador */
export const TETO = { pedidos: 2500, vendas: 4000, pagamentos: 3000 };
export function separaVelhos(S, agora) {
  const cx = Math.min(agora - 36 * 36e5, ...L(S.caixas).filter(c => !c.fim).map(c => c.ab));
  const corte = (k, dias) => { const l = L(S[k]); return Math.max(agora - dias * 864e5, l.length > TETO[k] ? Math.min(cx, l.map(x => x.em || 0).sort((a, b) => b - a)[TETO[k]]) : 0); }, cp = corte('pedidos', 120), cv = corte('vendas', 400), cg = corte('pagamentos', 120);
  const ult = new Map(); for (const v of [...L(S.vendas), ...L(S.canceladas)]) if (v.tipo === 'balcao' && (v.num || 0) >= ((ult.get(v.cx || 1) || {}).num || 0)) ult.set(v.cx || 1, v); const topo = new Set(ult.values());
  const velho = { pedidos: p => p.fechado && p.em < cp, vendas: v => v.em < cv && !topo.has(v) && !(v.tipo === 'delivery' && v.entregador && !v.prestado && agora - v.em < 30 * 864e5), chamados: c => c.ok && agora - c.em > 2 * 864e5, pagamentos: p => p.fechado && p.em < cg }, fora = [], r = { ...S };
  for (const k in velho) { const l = L(S[k]).filter(velho[k]); if (l.length) { r[k] = S[k].filter(x => !velho[k](x)); if (k !== 'chamados') l.forEach(x => fora.push([k, x])); } }
  if (!Object.keys(velho).some(k => r[k] !== S[k])) return null;
  if (fora.length) { const a = { nq: 0, ns: 0, ...(S.arq || {}) }; for (const [k, x] of fora) { a[k] = Math.max(a[k] || 0, (x.em || 0) + 1); if (k === 'vendas' && x.nota) { a.nq++; a.ns = r2(a.ns + x.nota); } } r.arq = a; }
  return { estado: r, fora };
}
