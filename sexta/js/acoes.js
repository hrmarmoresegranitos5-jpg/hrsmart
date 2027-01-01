// HR Smart · Sexta-feira — o que ele FAZ no painel: dar baixa, lançar troca por produto, cadastrar, cobrar, dar recibo, prospectar.
// As contas são as mesmas do painel (painel/js/regras.js). Tudo que muda dado passa pelo "sim" (pedir) e pode ser desfeito.
import { esc, brl, dataCurta, hoje, addDays, novoId, telLimpo, MES_LONGO } from '../../barbearia/js/core.js?v=72';
import { FORMAS, SISTEMAS, SUG, mesNome as mesPainel, mesAdd } from '../../painel/js/regras.js?v=1';
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const AVISOS_HR = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev';
const mesNome = (m, l) => mesPainel(m, l).toLowerCase();
const cents = v => Math.round(v * 100) / 100;

// "80", "R$ 1.250,50", "79.90" → número; vazio → null
export function dinheiro(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  let t = String(v ?? '').replace(/[^\d.,]/g, '').replace(/[.,]+$/, ''); if (!/\d/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = parseFloat(t); return isFinite(n) ? n : null;
}
// "ontem", "dia 20", "20/12", "2026-12-20" → AAAA-MM-DD; não entendeu → ''. futuro: vencimento cai para a frente, pagamento para trás
export function dia(v, futuro) {
  const t = sem(v), H = hoje(); if (!t || /^hoje|^agora/.test(t)) return H;
  if (/^anteontem/.test(t)) return addDays(H, -2); if (/^ontem/.test(t)) return addDays(H, -1); if (/^amanha/.test(t)) return addDays(H, 1);
  const w = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].findIndex(x => t.startsWith(x)); if (w >= 0) { const [y0, m0, d0] = H.split('-').map(Number), h = new Date(y0, m0 - 1, d0).getDay(); return addDays(H, futuro ? (w - h + 7) % 7 || 7 : -((h - w + 7) % 7)); }
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/), y, mm, d;
  if (m) [y, mm, d] = [+m[1], +m[2], +m[3]];
  else if ((m = t.match(/(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?/))) { d = +m[1]; mm = +m[2]; y = m[3] ? +m[3] + (m[3].length < 3 ? 2000 : 0) : +H.slice(0, 4); if (!m[3]) { const x = `${y}-${String(mm).padStart(2, '0')}-${String(d).padStart(2, '0')}`; if (futuro ? x < addDays(H, -60) : x > H) y += futuro ? 1 : -1; } }
  else if ((m = t.match(/\b(\d{1,2})\b/))) { d = +m[1]; let ms = H.slice(0, 7); if (futuro && d < +H.slice(8)) ms = mesAdd(ms, 1); if (!futuro && d > +H.slice(8)) ms = mesAdd(ms, -1); y = +ms.slice(0, 4); mm = +ms.slice(5); }
  else return '';
  const x = new Date(y, mm - 1, d); return x.getMonth() === mm - 1 && x.getDate() === d ? `${y}-${String(mm).padStart(2, '0')}-${String(d).padStart(2, '0')}` : '';
}
// "dezembro", "mês passado", "2026-12" → AAAA-MM
export function mesDe(v) {
  const t = sem(v), A = hoje().slice(0, 7); if (!t) return ''; if (/passado|anterior/.test(t)) return mesAdd(A, -1); if (/que vem|proximo/.test(t)) return mesAdd(A, 1); if (/(este|esse|deste|desse|atual)/.test(t)) return A;
  let m = t.match(/^(\d{4})-(\d{2})/); if (m) return m[0]; if ((m = t.match(/^(\d{1,2})\/(\d{4})$/))) return `${m[2]}-${m[1].padStart(2, '0')}`;
  const i = MES_LONGO.findIndex(x => t.includes(sem(x))); if (i < 0) return '';
  const y = (t.match(/\b20\d\d\b/) || [])[0]; let r = `${y || A.slice(0, 4)}-${String(i + 1).padStart(2, '0')}`; if (!y && r > mesAdd(A, 3)) r = mesAdd(r, -12); return r;
}
// "9", "9h30", "nove e meia" (o microfone escreve em número), "3 da tarde", "meio-dia" → HH:MM; não entendeu → ''
export function hora(v) {
  const t = sem(v); if (!t) return ''; if (/meio[ -]?dia/.test(t)) return /meia/.test(t.replace(/meio[ -]?dia/, '')) ? '12:30' : '12:00'; if (/meia[ -]?noite/.test(t)) return '00:00';
  const m = t.match(/(\d{1,2})(?:\s*(?:h|:|horas?|e)\s*(\d{1,2}|meia)?)?/); if (!m) return ''; let h = +m[1]; const mi = m[2] === 'meia' ? 30 : +m[2] || 0; if (h < 12 && /tarde|noite/.test(t)) h += 12;
  return h > 23 || mi > 59 ? '' : `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
}
const local = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
export const agoraL = () => local(new Date());
export const formaDe = v => { const t = sem(v); return /troca|permuta|produto|perfume|corte|credito (da|na|em) loja|mercadoria/.test(t) ? 'permuta' : /pix/.test(t) ? 'pix' : /transf|ted|deposit/.test(t) ? 'transferencia' : /cart|credito|debito|maquin/.test(t) ? 'cartao' : /dinheiro|especie|vivo|\bmao/.test(t) ? 'dinheiro' : ''; };

export function acoes({ S, R, BD, buscar, pedir, addMsg, abrirZap, render, demo, token, doServidor, cobrar }) {
  const nomeC = c => c.empresa || c.nome || 'cliente', devido = c => c.status === 'cancelada' ? 0 : R.faltaDin(c);
  const abertas = id => S.cobs.filter(c => c.cliente === id && devido(c) > 0).sort((a, b) => a.venc.localeCompare(b.venc));
  const lista = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  const nomeCob = c => c.avulsa ? R.nomeCob(c) : `Mensalidade de ${mesNome(c.mes, 1)}`;
  const linha = (a, b, cls = '') => `<div class="lr ${cls}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`;
  // relê do servidor antes de gravar: se já deram baixa pelo painel, não lança duas vezes
  const fresca = async (col, x) => { try { const d = await BD.get(col, x.id); if (d) Object.assign(x, d); } catch { } return x; };
  // guarda como estava, para o "desfazer"
  function anota(texto, itens, cli) { S.desfaz = { texto, itens, cli, em: Date.now() }; }
  const antes = (col, x, d) => { const data = {}, apaga = []; for (const k of Object.keys(d)) if (x[k] === undefined) apaga.push(k); else data[k] = x[k]; return { op: 'set', col, id: x.id, data, apaga, merge: true }; };
  async function mudar(texto, col, x, d, cli) { const v = antes(col, x, d); await BD.batch([{ op: 'set', col, id: x.id, data: d, merge: true }]); Object.assign(x, d); anota(texto, [v], cli); await acerta(cli); }
  async function acerta(cli) { if (!cli?.bid) return; if (+cli.plano?.permutaValor) await R.lerUsosApp().catch(() => { }); await R.sincLicenca(cli).catch(e => console.warn(e)); }
  const feito = (titulo, linhas, bts = '') => addMsg({ quem: 'sx', html: `<div class="feito"><b class="f-t">✓ ${esc(titulo)}</b>${linhas}<div class="conf-b2"><button class="btn sm ghost" data-act="desfazer">Desfazer</button>${bts}</div></div>` });
  // acha o cliente pelo som; em dúvida mostra os nomes para tocar (ou dizer) e continua sozinho
  const com = (nome, f) => buscar(nome, f);

  // lembretes ficam na nuvem (/hrsm/config.lembretes): os mesmos no celular e no notebook
  const lembs = () => (S.cfg?.lembretes || []).filter(l => !l.feito).sort((a, b) => a.quando.localeCompare(b.quando));
  const quandoTx = q => { const d = q.slice(0, 10), h = q.slice(11), H = hoje(); return `${d === H ? 'hoje' : d === addDays(H, 1) ? 'amanhã' : `dia ${dataCurta(d)}`}${h ? ` às ${h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h')}` : ''}`; };
  async function salvaLemb(f) { let c = null; try { c = await BD.get('/hrsm', 'config'); } catch { } const l = f((c || S.cfg || {}).lembretes || []); await BD.set('/hrsm', 'config', { lembretes: l.filter(x => !x.feito || x.feito > addDays(hoje(), -30)) }, true); render(); }
  const lembFeito = async id => { await salvaLemb(l => l.map(x => x.id === id ? { ...x, feito: hoje() } : x)); };
  const lbtn = l => `<div class="li"><div><b class="solto">${esc(l.texto)}</b><small class="${l.quando < agoraL().slice(0, l.quando.length) ? 'neg' : 'mut'}">${esc(quandoTx(l.quando))}</small></div><button class="btn sm" data-act="lembFeito" data-id="${esc(l.id)}">Feito</button></div>`;
  const aCobrar = () => S.cobs.filter(c => devido(c) > 0 && c.venc <= hoje() && !(c.enviadoEm && agoraL().slice(0, 10) === local(new Date(c.enviadoEm)).slice(0, 10))).map(c => ({ c, cli: R.cliDe(c) })).filter(x => x.cli && x.cli.status !== 'inativo').sort((a, b) => a.c.venc.localeCompare(b.c.venc));
  // um cliente de cada vez: "sim" abre a mensagem e já mostra o próximo; "não" pula; "para" encerra
  function fila(l, n, tot) {
    const { c, cli } = l[0], resto = l.slice(1), segue = (ini, k) => { if (!resto.length) return `${ini} Acabou: ${k} de ${tot} cobrança${tot > 1 ? 's' : ''} aberta${k === 1 ? '' : 's'} no WhatsApp.`; return `${ini} ${fila(resto, k, tot).fala}`; };
    return pedir(`Cobrar ${nomeC(cli)}: ${brl(devido(c))}`, R.msgCobranca(c), async () => { await cobrar(c, cli); return segue(`Abri a da ${nomeC(cli)}.`, n + 1); }, { curto: `${nomeC(cli)}, ${brl(devido(c))}. Mando?`, pular: () => segue('Pulei.', n), nota: `${tot - l.length + 1} de ${tot} · diga “sim”, “não” para pular ou “para”` });
  }

  const F = {
    meu_dia: {
      d: 'O que o Hangel tem para fazer hoje, com botões: quem cobrar, lojas para chamar, pedidos de clientes e lembretes. Use quando ele der bom dia, pedir o briefing, a agenda ou perguntar o que tem para fazer.', p: {},
      f() {
        const H = hoje(), cb = aCobrar(), lj = (S.cfg?.prospects || []).filter(p => p.prox && p.prox <= H && !['fechado', 'perdido'].includes(p.etapa)).sort((a, b) => a.prox.localeCompare(b.prox)), pd = S.peds.filter(x => x.status === 'novo'), lb = lembs().filter(l => l.quando.slice(0, 10) <= H), tot = cb.length + lj.length + pd.length + lb.length;
        if (!tot) return { fala: 'Hoje está livre, chefe: ninguém para cobrar, nenhum pedido e nenhum lembrete.' };
        const bl = (t, l) => l.length ? `<h4>${t}</h4>${l.join('')}` : '', li = (t, sb, bt = '', neg) => `<div class="li"><div><b class="solto">${esc(t)}</b><small class="${neg ? 'neg' : 'mut'}">${esc(sb)}</small></div>${bt}</div>`;
        addMsg({ quem: 'sx', html: `<div class="feito dia"><b class="f-t">Seu dia</b>${bl('Lembretes', lb.map(lbtn))}${bl('Cobrar', cb.slice(0, 8).map(({ c, cli }) => li(nomeC(cli), `${brl(devido(c))} · ${c.venc < H ? `venceu ${dataCurta(c.venc)}` : 'vence hoje'}`, cli.whatsapp ? `<button class="btn sm wa" data-act="cobrarJa" data-id="${esc(c.id)}">Cobrar</button>` : '', c.venc < H)))}${bl('Chamar', lj.slice(0, 8).map(p => li(p.nome, p.passo || 'Dar retorno', telLimpo(p.zap || p.whatsapp || '') ? `<button class="btn sm" data-act="zapP" data-tel="${esc(telLimpo(p.zap || p.whatsapp))}">Conversar</button>` : '', p.prox < H)))}${bl('Pedidos dos clientes', pd.slice(0, 6).map(x => li(x.loja || x.bid, x.texto || '')))}</div>` });
        const q = (n, u, v) => n ? `${n === 1 ? 'um' : n} ${n === 1 ? u : v}` : '', fl = lista([lb.length === 1 ? 'um lembrete' : q(lb.length, '', 'lembretes'), cb.length === 1 ? 'uma cobrança' : q(cb.length, '', 'cobranças'), lj.length === 1 ? 'uma loja para chamar' : q(lj.length, '', 'lojas para chamar'), q(pd.length, 'pedido de cliente', 'pedidos de clientes')].filter(Boolean)), vai = cb.filter(x => x.cli.whatsapp);
        if (vai.length) S.oferta = { ate: Date.now() + 60000, f: () => F.cobrar_todos.f() };
        return { fala: `Hoje tem ${fl}.${lb[0] ? ` Primeiro: ${lb[0].texto}.` : ''}${vai.length ? ' Quer que eu comece pelas cobranças?' : ''}`, cobrar: cb.map(x => nomeC(x.cli)), chamar: lj.map(p => p.nome), pedidos: pd.map(x => `${x.loja}: ${x.texto}`), lembretes: lb.map(l => l.texto) };
      },
    },
    cobrar_todos: {
      d: 'Cobra em sequência todos que venceram ou vencem hoje, um por vez, com o sim dele em cada um. Não inclui quem já foi cobrado hoje.', p: {},
      f() {
        const l = aCobrar(), com = l.filter(x => x.cli.whatsapp), semZ = l.filter(x => !x.cli.whatsapp); if (!l.length) return { fala: 'Não tem ninguém para cobrar agora: ou está em dia, ou você já cobrou hoje.' };
        if (!com.length) return { fala: `${lista(semZ.map(x => nomeC(x.cli)))} deve, mas está sem WhatsApp no painel. Me diga o número.` };
        const r = fila(com, 0, com.length); return { ...r, fala: `${com.length === 1 ? 'Uma cobrança' : `${com.length} cobranças`}${semZ.length ? `, fora ${lista(semZ.map(x => nomeC(x.cli)))}, sem WhatsApp` : ''}. ${r.fala}` };
      },
    },
    lembrete: {
      d: 'Cria um lembrete com dia e hora ("me lembra amanhã às 9 de ligar para o Paulo"). Aparece no celular e no notebook.', p: { texto: 'o que lembrar', dia: 'hoje, amanhã, sexta, 20/12 ou AAAA-MM-DD', hora: 'HH:MM, se ele disser', daqui_a_minutos: 'se ele disser "daqui a tanto", em minutos' }, req: ['texto'],
      async f({ texto, dia: dd = '', hora: hh = '', daqui_a_minutos: dm = '' }) {
        const tx = String(texto).trim().slice(0, 200); if (/senha|\bcvv\b|\bcpf\b/i.test(tx)) return { fala: 'Senha e documento eu não guardo, por segurança.' }; let q, min = parseInt(dm);
        if (min > 0) q = local(new Date(Date.now() + min * 6e4)); else { let d = dia(dd, 1); const h = hora(hh); if (!d) return { fala: 'Para que dia?' }; if (hh && !h) return { fala: 'Que horas?' }; if (h && !dd && `${d}T${h}` <= agoraL()) d = addDays(d, 1); q = h ? `${d}T${h}` : d; if (q < agoraL().slice(0, q.length)) return { fala: 'Essa hora já passou. Para quando é?' }; }
        const l = { id: novoId(), texto: tx, quando: q, em: new Date().toISOString() }; await salvaLemb(x => [...x, l]);
        const dt = q.replace(/[-:]/g, ''), fim = q.length > 10 ? local(new Date(new Date(q).getTime() + 18e5)).replace(/[-:]/g, '') + '00' : addDays(q, 1).replace(/-/g, ''), url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(tx)}&dates=${q.length > 10 ? dt + '00' : dt}/${fim}`;
        addMsg({ quem: 'sx', html: `<div class="feito"><b class="f-t">Lembrete</b>${lbtn(l)}<div class="conf-b2"><a class="btn sm" href="${esc(url)}" target="_blank" rel="noopener">Pôr na Google Agenda</a></div><small class="mut">Eu aviso com o Sexta-feira aberto. Para tocar com tudo fechado, ponha na agenda.</small></div>` });
        return { fala: `Combinado: ${tx}, ${quandoTx(q)}.` };
      },
    },
    ver_lembretes: {
      d: 'Mostra os lembretes que faltam fazer.', p: {},
      f() { const l = lembs(); if (!l.length) return { fala: 'Nenhum lembrete.' }; addMsg({ quem: 'sx', html: `<div class="feito">${l.slice(0, 12).map(lbtn).join('')}</div>` }); return { fala: `${l.length === 1 ? 'Um lembrete' : l.length + ' lembretes'}: ${l.slice(0, 3).map(x => `${x.texto}, ${quandoTx(x.quando)}`).join('; ')}.` }; },
    },
    concluir_lembrete: {
      d: 'Marca um lembrete como feito.', p: { texto: 'qual lembrete' }, req: ['texto'],
      async f({ texto }) { const l = lembs(), n = sem(texto), x = l.find(y => sem(y.texto).includes(n)) || l.map(y => [y, n.split(/\s+/).filter(p => p.length > 3 && sem(y.texto).includes(p)).length]).sort((a, b) => b[1] - a[1]).find(y => y[1])?.[0]; if (!x) return { fala: 'Não achei esse lembrete.' }; await lembFeito(x.id); return { fala: `Feito: ${x.texto}.` }; },
    },
    registrar_pagamento: {
      d: 'Dá baixa num pagamento que o Hangel RECEBEU de um cliente (mensalidade ou cobrança avulsa). Use quando ele disser que recebeu, que o cliente pagou, quitou, acertou, ou que pegou um produto (perfume, corte...) em troca da mensalidade. Não pergunte o valor: sem valor, é o que falta da cobrança.',
      p: { cliente: 'nome como ele falou', valor: 'só se ele disser quanto', forma: 'pix, dinheiro, cartao, transferencia ou troca; só se ele disser', produto: 'se foi em troca, o que ele pegou (ex.: perfume)', data: 'quando recebeu, se não foi hoje', mes: 'de que mês é, se ele disser', tudo: 'sim, se ele disser que pagou tudo o que devia' }, req: ['cliente'],
      f: ({ cliente, valor, forma = '', produto = '', data = '', mes = '', tudo = '' }) => com(cliente, cli => {
        const v0 = dinheiro(valor), em = dia(data), troca = !!sem(produto) || formaDe(forma) === 'permuta', prod = String(produto || 'produto da loja').trim(); let fm = troca ? 'permuta' : formaDe(forma);
        if (!em) return { fala: `Não entendi a data. Que dia ${nomeC(cli)} pagou?` }; if (em > hoje()) return { fala: 'Essa data ainda não chegou. Que dia ele pagou?' };
        // troca com quem tem crédito combinado: entra como uso do crédito, igual no painel
        if (troca) {
          const cc = S.cobs.filter(c => c.cliente === cli.id && !c.avulsa && c.status !== 'cancelada' && R.credito(c) && !c.acertoEm).sort((a, b) => b.mes.localeCompare(a.mes)), c = cc.find(c => c.mes === (mesDe(mes) || em.slice(0, 7))) || cc[0];
          if (c) {
            const v = v0 ?? (/corte/.test(sem(prod)) ? +cli.plano?.permutaUnit || null : null); if (!v) return { fala: `Qual o valor do ${prod}? Eu lanço no crédito da ${nomeC(cli)}.`, falta: 'valor' };
            return pedir(`Lançar no crédito da ${nomeC(cli)}`, `${prod}: ${brl(v)}\nDia ${dataCurta(em)} · crédito de ${mesNome(c.mes, 1)}\nCrédito livre: ${brl(R.saldoCred(c))} → ${brl(R.saldoCred(c) - v)}`, async () => {
              await fresca('/hrsm_cobrancas', c); await mudar(`o ${prod} no crédito da ${nomeC(cli)}`, '/hrsm_cobrancas', c, R.dadosUso(c, { em, valor: v, desc: prod }), cli); render();
              feito('Lançado no crédito', linha(prod, brl(v)) + linha('Crédito livre agora', brl(R.saldoCred(c)))); return `Pronto, lancei ${prod}, ${brl(v)}, no crédito da ${nomeC(cli)}.`;
            }, { curto: `Lanço ${prod}, ${brl(v)}, no crédito da ${nomeC(cli)}?` });
          }
        }
        let l = abertas(cli.id); const m = mesDe(mes); if (m) { const x = l.filter(c => c.mes === m && !c.avulsa); if (!x.length) { const pg = S.cobs.find(c => c.cliente === cli.id && c.mes === m && !c.avulsa); return { fala: pg?.pagoEm ? `A mensalidade de ${mesNome(m, 1)} da ${nomeC(cli)} já está paga, desde ${dataCurta(pg.pagoEm)}.` : `Não tem cobrança de ${mesNome(m, 1)} em aberto da ${nomeC(cli)}.${l.length ? ` Em aberto: ${lista(l.map(c => nomeCob(c, 1)))}.` : ''}` }; } l = x; }
        if (!l.length) { const u = S.cobs.filter(c => c.cliente === cli.id && c.pagoEm).sort((a, b) => b.pagoEm.localeCompare(a.pagoEm))[0]; return { fala: `${nomeC(cli)} está em dia, não tem nada em aberto.${u ? ` O último pagamento foi ${brl(u.valorPago ?? u.valor)} no dia ${dataCurta(u.pagoEm)}.` : ''}` }; }
        const todas = /^(sim|true)/i.test(String(tudo)), total = cents(l.reduce((t, c) => t + devido(c), 0)), v = v0 ?? (todas ? total : devido(l[0]));
        if (!(v > 0)) return { fala: 'Qual foi o valor?' }; if (v > total + .009) return { fala: `${nomeC(cli)} deve só ${brl(total)}, e você falou ${brl(v)}. Qual é o valor certo?`, emAberto: total };
        const parte = () => { let r = v; const o = []; for (const c of l) { const x = cents(Math.min(r, devido(c))); if (x > 0) o.push([c, x]); r = cents(r - x); if (r <= 0) break; } return o; };
        const plano = parte(), resto = cents(total - v), oq = lista(plano.map(([c]) => nomeCob(c, 1).replace(/^M/, 'm')));
        const det = `${plano.map(([c, x]) => `${nomeCob(c, 1)}: ${brl(x)}${x < devido(c) - .009 ? ` (fica faltando ${brl(devido(c) - x)})` : ''}`).join('\n')}\nRecebido dia ${dataCurta(em)}${troca ? `\nPago com: ${prod}` : ''}${resto && !m ? `\nAinda fica em aberto: ${brl(resto)}` : ''}`;
        return pedir(`Dar baixa: ${nomeC(cli)}, ${brl(v)}`, det, async p => {
          fm = p.op || fm || 'pix'; for (const [c] of plano) await fresca('/hrsm_cobrancas', c);
          if (plano.some(([c, x]) => devido(c) < x - .009)) return `Espera, chefe: essa cobrança da ${nomeC(cli)} acabou de mudar no painel. Não lancei nada para não dar baixa duas vezes. Confere e me fala de novo.`;
          const ops = [], volta = [], ex = troca ? { desc: prod } : {};
          for (const [c, x] of plano) { const d = R.dadosPagamento(c, x, fm, em, ex); volta.push(antes('/hrsm_cobrancas', c, d)); ops.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: d, merge: true }); }
          await BD.batch(ops); plano.forEach(([c], i) => Object.assign(c, ops[i].data)); anota(`o pagamento da ${nomeC(cli)}`, volta, cli); await acerta(cli); render();
          const f2 = abertas(cli.id), quit = plano.every(([c]) => c.pagoEm || !devido(c)); S.recibo = plano.find(([c]) => c.pagoEm)?.[0].id;
          feito('Pagamento registrado', linha(nomeC(cli), brl(v)) + linha('Forma', troca ? `Troca: ${prod}` : FORMAS[fm]) + linha('Situação', f2.length ? `Falta ${brl(f2.reduce((t, c) => t + devido(c), 0))}` : 'Em dia', f2.length ? '' : 'pos'), S.recibo && cli.whatsapp ? '<button class="btn sm" data-act="recibo">Mandar recibo</button>' : '');
          return `Pronto, dei baixa em ${brl(v)} da ${nomeC(cli)}${troca ? `, pago com ${prod}` : ''}. ${f2.length ? `Ainda falta ${brl(f2.reduce((t, c) => t + devido(c), 0))}.` : quit ? 'Está tudo em dia.' : ''}`.trim();
        }, { curto: `${brl(v)} da ${nomeC(cli)}, ${oq}${troca ? `, pago com ${prod}` : fm ? `, no ${FORMAS[fm].toLowerCase()}` : ''}. Dou baixa?`, ops: troca ? null : { nome: 'Forma', l: ['pix', 'dinheiro', 'cartao', 'transferencia'].map(k => [k, FORMAS[k]]), v: fm || 'pix' } });
      }),
    },
    desfazer_ultimo: {
      d: 'Desfaz a última coisa que você lançou ou mudou no painel nesta conversa (pagamento errado, cliente errado).', p: {},
      f() {
        const u = S.desfaz; if (!u) return { fala: 'Não tenho nada meu para desfazer agora. Se foi feito no painel, desfaça por lá.' };
        return pedir(`Desfazer ${u.texto}`, 'Volta a ficar como estava antes.', async () => { await BD.batch(u.itens); S.desfaz = null; await acerta(u.cli); render(); return `Desfeito: ${u.texto} voltou como estava.`; });
      },
    },
    consultar_cliente: {
      d: 'Tudo sobre um cliente: sistema, mensalidade, vencimento, se está devendo, últimos pagamentos, WhatsApp e observações.', p: { cliente: 'nome como ele falou' }, req: ['cliente'],
      f: ({ cliente }) => com(cliente, cli => {
        S.foco = { id: cli.id, em: Date.now() }; const ab = abertas(cli.id), dv = cents(ab.reduce((t, c) => t + devido(c), 0)), pg = S.cobs.filter(c => c.cliente === cli.id && c.pagoEm).sort((a, b) => b.pagoEm.localeCompare(a.pagoEm)).slice(0, 4), p = cli.plano || {};
        const men = R.deGraca(cli) ? 'De graça' : `${brl(p.valor)}${+p.permutaValor ? ` + ${brl(p.permutaValor)} em ${p.permuta || 'produto'}` : ''}, dia ${p.dia || '—'}`;
        addMsg({ quem: 'sx', html: `<div class="feito"><b class="f-t">${esc(nomeC(cli))}</b>${linha('Dono', cli.nome || '—')}${linha('Sistema', cli.sistema || '—')}${linha('Mensalidade', men)}${linha('Situação', cli.status === 'ativo' || !cli.status ? dv ? `Deve ${brl(dv)}` : 'Em dia' : cli.status, dv ? 'neg' : 'pos')}${pg.map(c => linha(`${c.avulsa ? c.desc : mesNome(c.mes)}`, `${brl(c.valorPago ?? c.valor)} · ${dataCurta(c.pagoEm)}`)).join('')}</div>` });
        return { fala: `${nomeC(cli)}${cli.nome ? `, do ${cli.nome.split(' ')[0]}` : ''}: mensalidade ${men}. ${dv ? `Está devendo ${brl(dv)}, ${lista(ab.slice(0, 3).map(c => nomeCob(c, 1).replace(/^M/, 'm')))}.` : 'Está em dia.'}`, cidade: cli.cidade, whatsapp: cli.whatsapp, cliente_desde: cli.inicio, observacoes: cli.obs, situacao: cli.status, pagamentos: pg.map(c => ({ de: nomeCob(c, 1), valor: c.valorPago ?? c.valor, em: c.pagoEm, forma: FORMAS[c.forma] || '' })), emAberto: ab.map(c => ({ de: nomeCob(c, 1), falta: devido(c), vence: c.venc })) };
      }),
    },
    cadastrar_cliente: {
      d: 'Cadastra um cliente novo que fechou com a HR Smart. Pergunte só a empresa e o valor da mensalidade, se faltarem; o resto é opcional.', p: { empresa: 'nome da loja', dono: 'nome do dono', whatsapp: 'número com DDD', sistema: `um destes: ${SISTEMAS.join(', ')}`, valor: 'mensalidade em reais; 0 se for de graça', dia: 'dia do vencimento (1 a 31)', cidade: 'cidade', teste: 'sim, se ainda está testando' }, req: ['empresa'],
      f({ empresa, dono = '', whatsapp = '', sistema = '', valor, dia: dv = '', cidade = '', teste = '' }) {
        const ja = S.clientes.find(c => sem(c.empresa) === sem(empresa)); if (ja) return { fala: `${ja.empresa} já está cadastrado. Quer mudar alguma coisa nele?` };
        const sis = SISTEMAS.find(s => sem(s) === sem(sistema)) || SISTEMAS.find(s => sistema && (sem(s).includes(sem(sistema)) || sem(sistema).includes(sem(s).split(' ')[0]))) || (sistema ? 'Outro' : ''), v = dinheiro(valor);
        if (v == null) return { fala: `Qual a mensalidade da ${empresa}?${SUG[sis] ? ` A sugestão para ${sis} é ${brl(SUG[sis])}.` : ''}`, falta: 'valor' };
        const tel = telLimpo(whatsapp), dd = Math.min(31, Math.max(1, parseInt(dv) || 10)), A = hoje().slice(0, 7), d = { empresa: String(empresa).trim(), nome: dono.trim(), whatsapp: tel, cidade: cidade || 'Pilão Arcado', sistema: sis || 'Outro', status: /^(sim|true)/i.test(String(teste)) ? 'teste' : 'ativo', inicio: dd < +hoje().slice(8) ? mesAdd(A, 1) : A /* o dia deste mês já passou: a primeira é no mês que vem, senão nascia atrasada */, plano: { valor: v, dia: dd, permuta: '', permutaValor: 0, permutaUnit: 0 }, implantacao: '', bid: '', obs: '', links: [], criadoEm: new Date().toISOString() };
        return pedir(`Cadastrar ${d.empresa}`, `${[d.nome && `Dono: ${d.nome}`, tel && `WhatsApp: ${tel}`, `Sistema: ${d.sistema}`, `Mensalidade: ${v ? `${brl(v)}, dia ${d.plano.dia}` : 'de graça'}`, `Cidade: ${d.cidade}`, d.status === 'teste' && 'Em teste grátis'].filter(Boolean).join('\n')}`, async () => {
          const id = novoId(); await BD.set('/hrsm_clientes', id, d, true); if (d.status === 'ativo') await R.gerarCobrancas(id); const cs = S.cobs.filter(c => c.cliente === id), v1 = v && d.status === 'ativo' ? R.vencDe(d, d.inicio) : '';
          anota(`o cadastro da ${d.empresa}`, [{ op: 'set', col: '/hrsm_clientes', id, data: { status: 'cancelado' }, merge: true }, ...cs.map(c => ({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { status: 'cancelada', canceladaEm: hoje() }, merge: true }))], null); render();
          feito('Cliente cadastrado', linha(d.empresa, v ? brl(v) + ' por mês' : 'De graça') + (v1 ? linha('Primeira cobrança', dataCurta(v1)) : '')); return `${d.empresa} cadastrado.${v1 ? ` A primeira mensalidade vence dia ${dataCurta(v1)}.` : ''}${tel ? '' : ' Falta só o WhatsApp dele.'}`;
        });
      },
    },
    mudar_cliente: {
      d: 'Muda o cadastro de um cliente: mensalidade, dia do vencimento, WhatsApp, dono, cidade, sistema, observação ou situação (ativo, teste, pausado, cancelado).', p: { cliente: 'nome como ele falou', valor: 'nova mensalidade', dia: 'novo dia do vencimento', whatsapp: 'novo número', dono: 'nome do dono', cidade: 'cidade', sistema: 'sistema', observacao: 'texto para acrescentar na observação', situacao: 'ativo, teste, pausado ou cancelado' }, req: ['cliente'],
      f: a => com(a.cliente, cli => {
        const d = {}, pl = { valor: 0, dia: 10, permuta: '', permutaValor: 0, permutaUnit: 0, ...(cli.plano || {}) }, de = []; let mp = 0;
        const v = dinheiro(a.valor), n = parseInt(a.dia); if (v != null && v !== +pl.valor) { de.push(`Mensalidade: ${brl(pl.valor)} → ${brl(v)}`); pl.valor = v; mp = 1; } if (n >= 1 && n <= 31 && n !== +pl.dia) { de.push(`Vencimento: dia ${pl.dia} → dia ${n}`); pl.dia = n; mp = 1; }
        if (a.whatsapp) { const t = telLimpo(a.whatsapp); if (t.length < 12) return { fala: 'Esse número está incompleto. Me diga com o DDD.' }; d.whatsapp = t; de.push(`WhatsApp: ${cli.whatsapp || 'nenhum'} → ${t}`); }
        for (const [k, c, t] of [['dono', 'nome', 'Dono'], ['cidade', 'cidade', 'Cidade'], ['sistema', 'sistema', 'Sistema']]) if (a[k] && a[k] !== cli[c]) { d[c] = k === 'sistema' ? SISTEMAS.find(s => sem(s).includes(sem(a[k]))) || 'Outro' : a[k]; de.push(`${t}: ${cli[c] || 'nenhum'} → ${d[c]}`); }
        if (a.observacao) { d.obs = [cli.obs, a.observacao].filter(Boolean).join('\n'); de.push(`Observação: ${a.observacao}`); }
        const st = sem(a.situacao || ''), sit = /cancel/.test(st) ? 'cancelado' : /paus/.test(st) ? 'pausado' : /teste/.test(st) ? 'teste' : /ativ|volt/.test(st) ? 'ativo' : ''; if (sit && sit !== cli.status) { d.status = sit; de.push(`Situação: ${cli.status || 'ativo'} → ${sit}`); }
        if (!de.length) return { fala: `O que você quer mudar na ${nomeC(cli)}?` }; if (mp) d.plano = pl;
        const ab = abertas(cli.id), av = sit === 'cancelado' || sit === 'pausado' ? ab.length ? `\nAs cobranças em aberto (${brl(ab.reduce((t, c) => t + devido(c), 0))}) continuam.` : '' : mp ? '\nVale para as cobranças em aberto e as próximas.' : '';
        return pedir(`Mudar ${nomeC(cli)}`, de.join('\n') + av, async () => {
          if (!await doServidor()) return 'Estou sem internet, e mudar cadastro precisa dela. Tenta de novo daqui a pouco.'; const at = S.clientes.find(x => x.id === cli.id) || cli, cs = S.cobs.filter(c => c.cliente === cli.id), copia = JSON.parse(JSON.stringify(cs)), novo = { ...at, ...d }; delete novo.id; if (!novo.plano) novo.plano = pl;
          const volta = [antes('/hrsm_clientes', at, { ...d, ...(sit === 'ativo' ? { pausas: 1 } : {}) })]; await R.gravarCliente(cli.id, novo, JSON.parse(JSON.stringify(at))); if (sit === 'ativo') await R.gerarCobrancas(cli.id);
          for (const c of copia) { const x = S.cobs.find(y => y.id === c.id); if (x && (x.valor !== c.valor || x.venc !== c.venc)) volta.push({ op: 'set', col: '/hrsm_cobrancas', id: c.id, data: { valor: c.valor, venc: c.venc }, merge: true }); }
          const c2 = S.clientes.find(x => x.id === cli.id) || novo; anota(`a mudança na ${nomeC(cli)}`, volta, c2); await acerta(c2); render(); feito(`${nomeC(cli)} atualizado`, de.map(x => { const i = x.indexOf(':'); return linha(x.slice(0, i), x.slice(i + 1).trim()); }).join('')); return `Pronto, mudei na ${nomeC(cli)}.`;
        });
      }),
    },
    criar_cobranca: {
      d: 'Cria uma cobrança avulsa para um cliente (implantação, equipamento, serviço extra), à vista ou parcelada. Não é a mensalidade, que já se cria sozinha.', p: { cliente: 'nome como ele falou', descricao: 'o que é', valor: 'valor total', vencimento: 'primeiro vencimento', parcelas: 'em quantas vezes' }, req: ['cliente', 'valor'],
      f: ({ cliente, descricao = 'Serviço', valor, vencimento = '', parcelas = '1' }) => com(cliente, cli => {
        const v = dinheiro(valor), n = Math.min(24, Math.max(1, parseInt(parcelas) || 1)), venc = vencimento ? dia(vencimento, 1) : addDays(hoje(), 7); if (!(v > 0)) return { fala: 'De quanto é a cobrança?' }; if (!venc) return { fala: 'Vence que dia?' };
        return pedir(`Cobrança para ${nomeC(cli)}: ${brl(v)}`, `${descricao}\n${n > 1 ? `${n} vezes de ${brl(v / n)}, a primeira dia ${dataCurta(venc)}` : `Vence dia ${dataCurta(venc)}`}`, async () => {
          const ops = R.avulsas(cli.id, String(descricao).slice(0, 60), v, venc, n); await BD.batch(ops); anota(`a cobrança da ${nomeC(cli)}`, ops.map(o => ({ op: 'set', col: o.col, id: o.id, data: { status: 'cancelada', canceladaEm: hoje() }, merge: true })), null); render();
          feito('Cobrança criada', linha(descricao, brl(v)) + linha('Vence', dataCurta(venc) + (n > 1 ? ` · ${n}x` : ''))); return `Criei a cobrança de ${brl(v)} para ${nomeC(cli)}. Se quiser, eu já preparo a mensagem.`;
        });
      }),
    },
    mudar_cobranca: {
      d: 'Muda ou cancela UMA cobrança em aberto de um cliente (desconto, novo vencimento, perdoar). Para mudar todos os meses, use mudar_cliente.', p: { cliente: 'nome como ele falou', mes: 'de que mês, se ele disser', valor: 'novo valor', vencimento: 'novo vencimento', cancelar: 'sim para cancelar ou perdoar' }, req: ['cliente'],
      f: ({ cliente, mes = '', valor, vencimento = '', cancelar = '' }) => com(cliente, cli => {
        const m = mesDe(mes), l = abertas(cli.id).filter(c => !m || c.mes === m), c = l[0]; if (!c) return { fala: `${nomeC(cli)} não tem cobrança em aberto${m ? ` de ${mesNome(m, 1)}` : ''}.` };
        const v = dinheiro(valor), ve = vencimento ? dia(vencimento, 1) : '', canc = /^(sim|true)/i.test(String(cancelar)), oq = `${nomeCob(c, 1).replace(/^M/, 'm')} da ${nomeC(cli)}`; if (vencimento && !ve) return { fala: 'Não entendi a data nova. Qual dia?' };
        if (!canc && v == null && !ve) return { fala: `Quer mudar o valor, a data ou cancelar a ${oq}?` };
        const d = canc ? { status: 'cancelada', canceladaEm: hoje() } : { valor: v ?? c.valor, venc: ve || c.venc, mudada: true };
        return pedir(`${canc ? 'Cancelar' : 'Mudar'} a ${oq}`, canc ? `${brl(devido(c))} deixa de ser cobrado.` : [v != null && `Valor: ${brl(c.valor)} → ${brl(v)}`, ve && `Vencimento: ${dataCurta(c.venc)} → ${dataCurta(ve)}`].filter(Boolean).join('\n'), async () => { await fresca('/hrsm_cobrancas', c); if (!devido(c)) return 'Essa cobrança acabou de ser paga ou cancelada no painel. Não mexi.'; await mudar(`a mudança na ${oq}`, '/hrsm_cobrancas', c, d, cli); render(); feito(canc ? 'Cobrança cancelada' : 'Cobrança mudada', linha(nomeC(cli), canc ? 'Cancelada' : `${brl(d.valor)} · ${dataCurta(d.venc)}`)); return canc ? 'Cancelada.' : `Mudei. Agora é ${brl(d.valor)}, dia ${dataCurta(d.venc)}.`; });
      }),
    },
    mandar_recibo: {
      d: 'Prepara o recibo do último pagamento de um cliente e abre no WhatsApp depois do sim.', p: { cliente: 'nome como ele falou' }, req: ['cliente'],
      f: ({ cliente }) => com(cliente, cli => reciboDe(S.cobs.filter(c => c.cliente === cli.id && c.pagoEm).sort((a, b) => b.pagoEm.localeCompare(a.pagoEm))[0], cli)),
    },
    resolver_pedido: {
      d: 'Responde um pedido que o cliente mandou de dentro do sistema: marca como resolvido e o cliente vê a resposta no sistema dele; ou marca que você já está fazendo.', p: { loja: 'nome da loja do pedido', resposta: 'o que foi feito, escrito para o cliente', situacao: 'resolvido ou fazendo' }, req: ['loja'],
      f({ loja, resposta = '', situacao = '' }) {
        const l = S.peds.filter(x => x.status === 'novo' && x.tipo !== 'teste'), x = l.length ? buscar.em(loja, l, y => [y.loja, y.nome]) || (l.length === 1 ? l[0] : null) : null; if (!x) return { fala: l.length ? `De qual loja? Tem pedido de ${lista([...new Set(l.map(y => y.loja || y.bid))])}.` : 'Não tem pedido em aberto.' };
        const faz = /fazendo|andamento/.test(sem(situacao)), t = String(resposta).trim(); if (!faz && t.length < 3) return { fala: `O que eu escrevo para ${x.loja}? O pedido é: ${x.texto}` };
        const d = faz ? { fazendo: new Date().toISOString() } : { status: 'resolvido', resolvidoEm: new Date().toISOString(), resposta: t.slice(0, 400), respostaTitulo: 'Atendemos seu pedido', ir: '' };
        return pedir(faz ? `Marcar que está fazendo: ${x.loja}` : `Responder o pedido de ${x.loja}`, faz ? x.texto : `Pedido: ${x.texto}\n\nResposta: ${t}`, async () => { const v = antes('/hrsm_pedidos', x, d); await BD.set('/hrsm_pedidos', x.id, d, true); anota(`a resposta do pedido de ${x.loja}`, [v], null); render(); if (!faz && !demo()) token().then(k => fetch(AVISOS_HR + '/hr/resposta', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: x.id, idToken: k }) })).catch(() => { }); return faz ? 'Marquei que você está fazendo.' : `Enviado. ${x.loja} vai ver o aviso no sistema.`; });
      },
    },
    salvar_prospect: {
      d: 'Cadastra uma loja para oferecer sistema, ou atualiza a etapa e o próximo passo de uma que já está na lista.', p: { loja: 'nome da loja', etapa: 'novo, contato, demo, negocia, fechado ou perdido', whatsapp: 'número com DDD', dono: 'nome do dono', proximo_passo: 'o que fazer', data: 'quando fazer', observacao: 'anotação' }, req: ['loja'],
      f({ loja, etapa = '', whatsapp = '', dono = '', proximo_passo = '', data = '', observacao = '' }) {
        const ps = S.cfg?.prospects || [], a = buscar.em(loja, ps, p => [p.nome]), et = { novo: 'Para contatar', contato: 'Contatado', demo: 'Demo enviada', negocia: 'Negociando', fechado: 'Fechou', perdido: 'Não quis' }, e = Object.keys(et).find(k => sem(etapa).startsWith(k.slice(0, 5))) || '';
        const d = { ...(e ? { etapa: e } : {}), ...(whatsapp ? { zap: telLimpo(whatsapp) } : {}), ...(dono ? { dono } : {}), ...(proximo_passo ? { passo: proximo_passo } : {}), ...(data && dia(data, 1) ? { prox: dia(data, 1) } : {}), ...(observacao ? { obs: [a?.obs, observacao].filter(Boolean).join('\n') } : {}) };
        if (a && !Object.keys(d).length) return { fala: `${a.nome} já está na lista, em ${et[a.etapa] || 'para contatar'}. O que mudou?` };
        const det = [d.etapa && `Etapa: ${et[d.etapa]}`, d.zap && `WhatsApp: ${d.zap}`, d.dono && `Dono: ${d.dono}`, d.passo && `Próximo passo: ${d.passo}`, d.prox && `Quando: ${dataCurta(d.prox)}`, observacao && `Anotação: ${observacao}`].filter(Boolean).join('\n') || 'Entra como "para contatar".';
        return pedir(a ? `Atualizar ${a.nome}` : `Nova loja: ${loja}`, det, async () => {
          let cfg; try { cfg = await BD.get('/hrsm', 'config'); } catch { return 'Não consegui ler a lista agora. Tenta de novo com internet.'; } const l = (cfg || S.cfg).prospects || [], em = new Date().toISOString();
          const nl = a ? l.map(p => (a.id ? p.id === a.id : p.nome === a.nome) ? { ...p, ...d, atualizadoEm: em } : p) : [...l, { id: novoId(), etapa: 'novo', criadoEm: em, nome: String(loja).trim(), seg: '', zap: '', insta: '', end: '', dono: '', prox: '', passo: '', obs: '', ...d }];
          await BD.set('/hrsm', 'config', { prospects: nl }, true); render(); return a ? `Atualizei ${a.nome}.` : `${loja} entrou na lista de prospecção.`;
        });
      },
    },
    bloquear_sistema: {
      d: 'Suspende (bloqueia) ou libera o sistema de um cliente. Só quando ele pedir com clareza.', p: { cliente: 'nome como ele falou', acao: 'suspender ou liberar', motivo: 'motivo que aparece para o cliente' }, req: ['cliente', 'acao'],
      f: ({ cliente, acao, motivo = '' }) => com(cliente, cli => {
        if (!cli.bid) return { fala: `${nomeC(cli)} não tem sistema ligado ao painel, então não dá para bloquear por aqui.` }; const sus = !/liber|reativ|desbloq/.test(sem(acao)), mot = motivo || 'Mensalidade em atraso. Fale com a HR Smart pra liberar o sistema.';
        return pedir(`${sus ? 'SUSPENDER' : 'Liberar'} o sistema da ${nomeC(cli)}`, sus ? `Eles param de usar agora.\nVão ver: ${mot}` : 'Eles voltam a usar agora.', async () => { await BD.set('/licencas', cli.bid, sus ? { bloqueado: true, motivo: mot, bloqueadoEm: new Date().toISOString(), contato: S.cfg?.whatsapp || '' } : { bloqueado: false, motivo: '' }, true); anota(sus ? `a suspensão da ${nomeC(cli)}` : `a liberação da ${nomeC(cli)}`, [{ op: 'set', col: '/licencas', id: cli.bid, data: { bloqueado: !sus, ...(sus ? { motivo: '' } : { motivo: mot }) }, merge: true }], null); return sus ? `Sistema da ${nomeC(cli)} suspenso.` : `Sistema da ${nomeC(cli)} liberado.`; });
      }),
    },
    relatorio_do_mes: {
      d: 'Quanto entrou num mês, quem já pagou e quem falta.', p: { mes: 'mês; vazio é o atual' },
      f({ mes = '' } = {}) {
        const m = mesDe(mes) || hoje().slice(0, 7), rec = cents(R.recebidoEm(m)), cs = S.cobs.filter(c => c.mes === m && !c.avulsa && c.status !== 'cancelada' && +c.valor > 0), nm = c => nomeC(R.cliDe(c) || {}), pg = cs.filter(c => !devido(c)), fa = cs.filter(c => devido(c) > 0), ft = cents(fa.reduce((t, c) => t + devido(c), 0)), tr = cents(S.cobs.reduce((t, c) => t + (c.pagamentos || []).filter(p => p.forma === 'permuta' && (p.em || '').startsWith(m)).reduce((a, p) => a + +p.v, 0), 0));
        addMsg({ quem: 'sx', html: `<div class="feito"><b class="f-t">${esc(mesPainel(m, 1))}</b>${linha('Entrou', brl(rec), 'pos')}${tr ? linha('Pago com produto', brl(tr)) : ''}${linha('Falta das mensalidades', brl(ft), ft ? 'neg' : '')}${linha('Já pagaram', `${pg.length} de ${cs.length}`)}${fa.slice(0, 8).map(c => linha(nm(c), 'falta ' + brl(devido(c)))).join('')}</div>` });
        return { fala: `Em ${mesNome(m, 1)} entrou ${brl(rec)}${tr ? `, mais ${brl(tr)} em produto` : ''}. ${pg.length} de ${cs.length} pagaram${fa.length ? `, e falta ${brl(ft)}: ${lista(fa.slice(0, 4).map(nm))}` : ', todo mundo em dia'}.`, recebido: rec, falta: ft, pagaram: pg.map(nm), faltam: fa.map(nm) };
      },
    },
  };
  function reciboDe(c, cli = c && R.cliDe(c)) {
    if (!c || !cli) return { fala: `${cli ? nomeC(cli) : 'Esse cliente'} ainda não tem pagamento registrado para dar recibo.` }; if (!cli.whatsapp) return { fala: `Não tenho o WhatsApp da ${nomeC(cli)}. Me diga o número que eu guardo.` };
    const t = R.msgRecibo(c); return pedir(`Recibo para ${nomeC(cli)}`, t, async () => { await abrirZap(cli.whatsapp, t, `Mandar recibo para ${nomeC(cli)}`); return 'Abri o recibo no WhatsApp. É só apertar enviar.'; });
  }
  return { F, reciboDe, lembs, lembFeito, lbtn };
}
