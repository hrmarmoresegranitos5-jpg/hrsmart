/* Porta da HR Smart na loja (pedido do Hangel, 29/12/2026: ajustar mesas, garçons etc. pelo app dele "sem ter acesso a dados de pagamento e clientes").
   A HR Smart NUNCA recebe a loja: só `vista`, montada campo por campo aqui, e só muda o que está em AJUSTES. Campo novo = decidir aqui, nunca devolver S.
   Fica de fora sempre: vendas, valores, clientes, telefones, pedidos, Pix, maquininha, contas, salários e PIN. Toda mudança entra em S.mudancas e o dono vê no Início. */
const L = x => Array.isArray(x) ? x : [], hora = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v), nomes = (v, max, tam) => { if (!Array.isArray(v) || v.length > max) return null; const l = v.map(x => typeof x === 'string' ? x.replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim() : ''); return l.some(x => !x || x.length > tam) || new Set(l.map(x => x.toLowerCase())).size !== l.length ? null : l; };
const daCasa = S => L(S.mesas).filter(m => !m.cmd && !m.teste), codigo = usados => { const c = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; for (;;) { const s = [...crypto.getRandomValues(new Uint8Array(4))].map(b => c[b % c.length]).join(''); if (!usados.has(s)) { usados.add(s); return s; } } };
const mod = (S, id, padrao) => { const m = S.loja.modulos; return m && id in m ? !!m[id] : padrao; }, liga = id => ({ le: S => mod(S, id, true), poe: (S, v) => typeof v === 'boolean' ? { ...S, loja: { ...S.loja, modulos: { ...(S.loja.modulos || {}), [id]: v } } } : null });
const lata = S => L(S.produtos).find(p => /^refrigerante lata$/i.test(p.nome || '')), SABOR = 'Qual sabor?';
const simNao = v => v ? 'ligado' : 'desligado', horario = k => ({ le: S => S.loja[k] || '', poe: (S, v) => hora(v) ? { ...S, loja: { ...S.loja, [k]: v } } : null });
export const AJUSTES = {
  mesas: { t: 'Quantidade de mesas', le: S => daCasa(S).length, poe: (S, v) => {
    if (!Number.isInteger(v) || v < 1 || v > 200) return null; const l = daCasa(S), tem = new Set(l.map(m => m.n)), us = new Set(L(S.mesas).map(m => m.codigo));
    if (v < l.length) { const sai = [...l].sort((a, b) => b.n - a.n).slice(0, l.length - v); if (sai.some(m => m.status !== 'livre')) return { erro: 'Uma das mesas que sairia está em uso. Tente com ela livre.' }; const f = new Set(sai); return { ...S, mesas: S.mesas.filter(m => !f.has(m)) }; }
    const nov = []; for (let n = 1; l.length + nov.length < v; n++) if (!tem.has(n) && !L(S.mesas).some(m => m.n === n)) nov.push({ n, codigo: codigo(us), status: 'livre', abertaEm: 0, garcom: '', serv: true });
    return { ...S, mesas: [...l, ...nov].sort((a, b) => a.n - b.n).concat(S.mesas.filter(m => m.cmd || m.teste)) }; } },
  garcons: { t: 'Garçons', le: S => L(S.garcons).map(g => ({ nome: g.nome, pin: !!(g.pinH || g.pin) })), txt: v => v.map(g => g.nome || g).join(', ') || 'nenhum', poe: (S, v) => {
    const l = nomes(v, 40, 30); if (!l) return null; const sai = L(S.garcons).filter(g => !l.includes(g.nome)); if (sai.some(g => L(S.mesas).some(m => m.garcom === g.nome && m.status !== 'livre'))) return { erro: 'Esse garçom está com mesa aberta agora.' };
    return { ...S, garcons: l.map(n => L(S.garcons).find(g => g.nome === n) || { nome: n }) }; } },
  taxa: { t: 'Taxa de serviço', le: S => +S.loja.taxa || 0, txt: v => v ? v + '%' : 'não cobra', poe: (S, v) => Number.isInteger(v) && v >= 0 && v <= 30 ? { ...S, loja: { ...S.loja, taxa: v, ...(v ? { taxaUlt: v } : {}) } } : null },
  abre: { t: 'Hora que abre', ...horario('abre') }, fecha: { t: 'Hora que fecha', ...horario('fecha') },
  cozcaixa: { t: 'O caixa comanda a cozinha', txt: simNao, ...liga('cozcaixa') }, qrmesa: { t: 'Cliente pede pelo QR da mesa', txt: simNao, ...liga('qrmesa') }, garrecebe: { t: 'Garçom recebe na mesa', txt: simNao, ...liga('garrecebe') },
  latas: { t: 'Sabores das latas', tem: S => !!lata(S), le: S => (L((lata(S) || {}).grupos).find(g => g.nome === SABOR)?.opcoes || []).map(o => o.nome), txt: v => v.join(', ') || 'nenhum', poe: (S, v) => {
    const l = nomes(v, 20, 30), p = lata(S); if (!l || !p) return null; const g = L(p.grupos), a = g.find(x => x.nome === SABOR), novo = l.length ? [{ nome: SABOR, min: 1, max: 1, opcoes: l.map(n => a?.opcoes.find(o => o.nome === n) || { nome: n, preco: 0 }) }] : [];
    return { ...S, produtos: S.produtos.map(x => x === p ? { ...p, grupos: [...g.filter(x => x.nome !== SABOR), ...novo] } : x) }; } },
};
const txt = (k, v) => AJUSTES[k].txt ? AJUSTES[k].txt(v) : String(v), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function ajusta(S, k, v, agora = Date.now()) {
  const A = Object.hasOwn(AJUSTES, k) ? AJUSTES[k] : null; if (!A || A.tem && !A.tem(S)) return { erro: 'Este ajuste só o dono faz.' };
  const de = A.le(S), r = A.poe(S, v); if (!r) return { erro: 'Confira o que foi escrito.' }; if (r.erro) return r; const para = A.le(r); if (igual(de, para)) return { estado: S };
  const x = `De ${txt(k, de)} para ${txt(k, para)}`, id = 'm' + agora.toString(36) + crypto.randomUUID().slice(0, 6);
  return { estado: { ...r, mudancas: [...L(S.mudancas), { id, em: agora, quem: 'HR Smart', t: A.t, x }].slice(-300), registro: [{ em: agora, acao: `HR Smart: ${A.t}. ${x}`, quem: 'HR Smart' }, ...L(S.registro)].slice(0, 200) } };
}

/* ---- ensaio da equipe: o servidor dispara e marca os passos; os aparelhos só mostram a faixa (pedidocerto/ensaio.js) ---- */
export const PASSOS = 6;
const vivos = p => L(p.itens).filter(i => i.status !== 'cancelado'), acabou = r => r.p.length >= PASSOS, livres = S => daCasa(S).filter(m => m.status === 'livre'), troca = (S, ms) => { const m = new Map(ms.map(x => [x.n, x])); return S.mesas.map(x => m.get(x.n) || x); }, sorte = l => l[Math.floor(Math.random() * l.length)];
export function chama(S, quem, t = Date.now()) {
  const pres = S.ens.pres || {}, ocup = new Set(L(S.ens.l).filter(r => !acabou(r)).map(r => r.nome)), l = L(S.garcons).map(g => g.nome).filter(n => pres[n] && !ocup.has(n) && (!quem || n === quem)), ms = livres(S);
  if (!l.length) return { erro: 'Nenhum garçom livre agora.' }; if (ms.length < l.length) return { erro: `Só ${ms.length === 1 ? 'tem 1 mesa livre' : `tem ${ms.length} mesas livres`}. Ponha mais mesas ou chame menos gente.` };
  const nov = l.map((nome, i) => ({ nome, mesa: ms[i].n, ch: 'en' + crypto.randomUUID().slice(0, 12), i0: t, p: [] }));
  return { n: l.length, estado: { ...S, mesas: troca(S, nov.map((r, i) => ({ ...ms[i], status: 'aberta', abertaEm: t, garcom: r.nome, serv: true }))), chamados: [...L(S.chamados), ...nov.map(r => ({ id: r.ch, mesa: r.mesa, tipo: 'garcom', em: t, ok: false, para: r.nome }))], ens: { ...S.ens, l: [...L(S.ens.l).filter(r => !l.includes(r.nome)), ...nov] } } };
}
const item = p => ({ pid: p.id, nome: p.nomePed || p.nome, preco: p.preco, setor: p.setor, qtd: 1, adics: L(p.grupos).filter(g => g.min > 0).map(g => { const x = g.opcoes.find(o => !o.esg) || g.opcoes[0]; return { grupo: g.nome, nome: x.nome, preco: x.preco }; }), tirar: [], obs: '', status: 'novo' });
export function movimento(S, n, numero, t = Date.now()) {
  const ms = livres(S).slice(0, n), pres = S.ens.pres || {}, gs = L(S.garcons).map(g => g.nome).filter(x => pres[x]), pr = L(S.produtos).filter(p => !p.esgotado && !p.oculto && !p.monte && !p.sabores && (p.estoque == null || p.estoque > 3)), co = pr.filter(p => p.setor !== 'bar'), be = pr.filter(p => p.setor === 'bar');
  if (!ms.length) return { erro: 'Não tem mesa livre agora.' }; if (!pr.length) return { erro: 'O cardápio está sem produto disponível.' }; let r = { ...S, mesas: troca(S, ms.map((m, i) => ({ ...m, status: 'aberta', abertaEm: t, garcom: gs.length ? gs[i % gs.length] : '', serv: true }))), pedidos: [...L(S.pedidos)] };
  ms.forEach((m, i) => { r.pedidos.push({ id: numero(r), tipo: 'mesa', mesa: m.n, origem: 'cliente', em: t + i, itens: [sorte(co.length ? co : pr), be.length ? sorte(be) : null].filter(Boolean).map(item), ensx: 1 }); }); return { n: ms.length, estado: r };
}
const feito = (S, r, k) => {
  const m = L(S.mesas).find(x => x.n === r.mesa), ps = L(S.pedidos).filter(p => p.tipo === 'mesa' && p.mesa === r.mesa && p.em >= r.i0), its = ps.flatMap(vivos), c = L(S.chamados).find(x => x.id === r.ch); if (L(S.vendas).some(v => v.em >= r.i0 && v.ref === 'Mesa ' + r.mesa)) return true;
  return k === 0 ? !!c && (c.ok || !!c.por) : k === 1 ? ps.some(p => String(p.origem || '').startsWith('garçom ')) : k === 2 ? its.length > 0 && its.every(i => i.status === 'pronto' || i.status === 'entregue') : k === 3 ? its.length > 0 && its.every(i => i.status === 'entregue') : k === 4 ? !!m && (m.status === 'conta' || m.status === 'paga') : !!m && m.status === 'paga';
};
/* a cada mudança da loja durante o ensaio: marca a hora em que o passo aconteceu */
export function confere(S, t = Date.now()) { if (!S || !S.ens || !L(S.ens.l).length) return S; let mudou = false; const l = S.ens.l.map(r => { const p = [...r.p]; while (p.length < PASSOS && feito(S, r, p.length)) p.push(t); if (p.length === r.p.length) return r; mudou = true; return { ...r, p }; }); return mudou ? { ...S, ens: { ...S.ens, l } } : S; }
function cozinha(S, t) { const ps = L(S.pedidos).filter(p => p.em >= S.ens.em), f = ps.filter(p => !p.fechado && vivos(p).some(i => i.status === 'novo' || i.status === 'preparo')), d = ps.map(p => { const l = vivos(p); return l.length && l.every(i => i.prontoEm) ? Math.max(...l.map(i => i.prontoEm)) - p.em : 0; }).filter(x => x > 0); return { n: ps.length, fila: f.length, velho: f.length ? Math.max(0, t - Math.min(...f.map(p => p.em))) : 0, media: d.length ? Math.round(d.reduce((a, x) => a + x, 0) / d.length) : 0 }; }
const tempos = r => r.p.map((x, k) => Math.max(0, Math.round((x - (k ? r.p[k - 1] : r.i0)) / 1000)));
export function resultado(S, t = Date.now()) { const c = cozinha(S, t), pr = S.ens.pres || {}; return { id: S.ens.id, em: S.ens.em, fim: t, pres: Object.keys(pr), falta: L(S.garcons).map(g => g.nome).filter(n => !pr[n]), l: L(S.ens.l).map(r => ({ nome: r.nome, t: tempos(r) })), coz: { n: c.n, media: Math.round(c.media / 1000) } }; }
/* tudo o que a HR Smart enxerga da loja */
export function vista(S, x, t = Date.now()) {
  if (!S) return { aberta: false, gmail: !!x.gmail }; const E = S.ens, pr = E && E.pres || {};
  return { aberta: true, gmail: !!x.gmail, exemplo: !!S.exemplo, nome: String(S.loja.nome || '').slice(0, 60), aj: Object.fromEntries(Object.entries(AJUSTES).filter(([, a]) => !a.tem || a.tem(S)).map(([k, a]) => [k, a.le(S)])), ult: L(S.ensaios).at(-1) || null,
    ens: E ? { em: E.em, agora: t, quem: L(S.garcons).map(g => ({ nome: g.nome, on: !!pr[g.nome] })), caixa: !!pr.Caixa, cozinha: !!pr.Cozinha, l: L(E.l).map(r => ({ nome: r.nome, mesa: r.mesa, t: tempos(r) })), coz: cozinha(S, t) } : null };
}
