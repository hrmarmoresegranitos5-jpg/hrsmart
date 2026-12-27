/* ============================================================
   resultados.js — aba Resultados: o que o dono precisa saber pra ganhar mais
   • Meta do mês        • Lucro de verdade (preço − custo − despesas)
   • O que repor        • Peças paradas (sem vender há 60 dias)
   • Avise-me (clientes esperando peça voltar)
   • Clientes sumidos   • Ranking de clientes (VIP)
   • Carnê vencendo     • Comissão dos vendedores
   Lê: products, vendas (12 meses), caixa (mês), carnes abertos, avisos, settings/vendas.
   ============================================================ */
import { comPriv, privPronto } from './privado.js?v=1';
import { toast, confirmDialog, promptDialog, openSheet, icon } from './ui.js';

const pl = (n, s, p) => (+n === 1 ? '1 ' + s : (+n || 0) + ' ' + (p || s + 's'));
let D = null;
const R = { at: 0, dados: null, carregando: false, rank: 'mais' };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoje = () => ymd(new Date());
const diasAtras = n => { const d = new Date(); d.setDate(d.getDate() - n); return ymd(d); };
const dBr = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) + (s.slice(0, 4) !== hoje().slice(0, 4) ? '/' + s.slice(2, 4) : '') : '';
const telLimpo = t => String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
const wa = (tel, msg) => { let n = telLimpo(tel); if (!n) return ''; return 'https://wa.me/55' + n + '?text=' + encodeURIComponent(msg); };
const prim = n => String(n || '').trim().split(/\s+/)[0] || '';
const rot = k => k === '_' ? '' : String(k || '').split('|').filter(Boolean).join(' · ');
const loja = () => D.C.name || 'Armazém da Grife';
const urlLoja = () => (D.C.urls && D.C.urls.loja) || '';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

async function carrega(forca) {
  if (R.carregando) return; if (!forca && R.dados && Date.now() - R.at < 3 * 60e3) return pinta();
  R.carregando = true; const box = document.getElementById('tab-resultados'); if (box && !R.dados) box.innerHTML = '<p class="hint">Carregando os números da loja…</p>';
  const { getDocs, getDoc, doc, collection, query, where } = D.fs, mes = hoje().slice(0, 7);
  await privPronto().catch(e => console.warn(e.message));
  const tenta = p => p.catch(e => { console.warn('resultados', e.code || e); return null; });
  try {
    const [ps, vs, cx, cs, av, avp, st, cli] = await Promise.all([
      tenta(getDocs(collection(D.db, 'products'))),
      tenta(getDocs(query(collection(D.db, 'vendas'), where('data', '>=', diasAtras(370))))),
      tenta(getDocs(query(collection(D.db, 'caixa'), where('data', '>=', mes + '-01')))),
      tenta(getDocs(query(collection(D.db, 'carnes'), where('status', '==', 'aberto')))),
      tenta(getDocs(collection(D.db, 'avisos'))),
      tenta(getDocs(query(collection(D.db, 'orders'), where('tipo', '==', 'aviso')))),
      tenta(getDoc(doc(D.db, 'settings', 'vendas'))),
      tenta(getDocs(collection(D.db, 'clientes')))
    ]);
    const lista = s => s ? s.docs.map(d => ({ id: d.id, ...d.data() })) : [];
    R.dados = {
      produtos: lista(ps).map(p => comPriv(p)), vendas: lista(vs).filter(v => v.status !== 'cancelada'), caixa: lista(cx).filter(m => !m.estornado), carnes: lista(cs),
      avisos: [...lista(av).map(a => ({ ...a, col: 'avisos' })), ...lista(avp).map(a => ({ ...a, col: 'orders' }))].filter(a => a.status !== 'avisado' && a.status !== 'Concluído'),
      cfg: st && st.exists() ? st.data() : {}, clientes: lista(cli).filter(c => c.nome)
    };
    R.at = Date.now();
  } finally { R.carregando = false; }
  pinta();
}

/* ------------------------------ cálculos ------------------------------ */
const valor = v => +v.total || 0;
const custoItem = (x, prod) => (+x.custo > 0 ? +x.custo : (+prod?.custo || 0));
function calc() {
  const { produtos, vendas, caixa } = R.dados, P = Object.fromEntries(produtos.map(p => [p.id, p])), H = hoje(), mes = H.slice(0, 7);
  const vMes = vendas.filter(v => String(v.data).slice(0, 7) === mes);
  // lucro
  let receita = 0, custo = 0, semCusto = 0;
  vMes.forEach(v => { receita += valor(v); (v.itens || []).forEach(x => { const c = custoItem(x, P[x.pid]), q = (+x.qtd || 0) * (x.dev ? -1 : 1); if (c > 0) custo += c * q; else if (!x.dev) semCusto += q; }); });
  const despesas = caixa.filter(m => m.tipo === 'despesa').reduce((a, m) => a + (+m.valor || 0), 0);
  // taxas que a loja paga: maquininha (já calculada na venda) e Asaas (o que o Asaas descontou de cada boleto/Pix pago)
  const taxaMaq = vMes.reduce((a, v) => a + (v.liquidoMaquina != null && v.status !== 'cancelada' ? Math.max(0, valor(v) - +v.liquidoMaquina) : 0), 0);
  const taxaAsaas = caixa.filter(m => m.tipo === 'recebimento' && m.forma === 'asaas' && String(m.data).slice(0, 7) === mes).reduce((a, m) => a + (m.taxa != null ? +m.taxa : m.liquido != null ? Math.max(0, (+m.valor || 0) - +m.liquido) : 0), 0);
  const taxas = Math.round((taxaMaq + taxaAsaas) * 100) / 100;
  // vendido por peça/variação em 30 e 60 dias
  const d30 = diasAtras(30), d60 = diasAtras(60), q30 = {}, ult = {};
  vendas.forEach(v => (v.itens || []).forEach(x => { if (x.dev || !x.pid) return; const k = x.pid + '#' + x.key; if (v.data >= d30) q30[k] = (q30[k] || 0) + (+x.qtd || 0); if (!ult[x.pid] || v.data > ult[x.pid]) ult[x.pid] = v.data; }));
  const low = Number(D.lowStock?.() ?? 2);
  const repor = [];
  produtos.filter(p => p.active !== false).forEach(p => {
    const vs = p.variants && Object.keys(p.variants).length ? Object.entries(p.variants) : [['_', +p.stock || 0]];
    vs.forEach(([k, n]) => { const vend = q30[p.id + '#' + k] || 0; n = +n || 0; if (vend > 0 && n <= Math.max(low, Math.ceil(vend / 2))) repor.push({ p, k, n, vend, comprar: Math.max(1, vend - n) }); });
  });
  repor.sort((a, b) => (a.n - b.n) || (b.vend - a.vend));
  const paradas = produtos.filter(p => p.active !== false && (+p.stock || 0) > 0 && (!ult[p.id] || ult[p.id] < d60) && (!p.createdAt || String(p.createdAt).slice(0, 10) < d60))
    .map(p => ({ p, desde: ult[p.id] || '', valor: (+p.stock || 0) * (+p.custo || +p.price || 0) })).sort((a, b) => b.valor - a.valor);
  // clientes: por telefone ou id ou nome
  const chaveCli = v => v.clienteId || (telLimpo(v.telefone) ? 't' + telLimpo(v.telefone) : v.cliente ? 'n' + String(v.cliente).toLowerCase().trim() : '');
  const porCli = {};
  vendas.forEach(v => { const k = chaveCli(v); if (!k) return; const c = porCli[k] = porCli[k] || { nome: v.cliente || 'Cliente', tel: v.telefone || '', n: 0, total: 0, ult: '' }; c.n++; c.total += valor(v); if (v.data > c.ult) c.ult = v.data; });
  R.dados.clientes.forEach(c => { const k = porCli[c.id] ? c.id : porCli['t' + telLimpo(c.telefone)] ? 't' + telLimpo(c.telefone) : null; if (k) { porCli[k].nome = c.nome; porCli[k].tel = porCli[k].tel || c.telefone || ''; } });
  const cls = Object.values(porCli);
  const ranking = cls.slice().sort((a, b) => b.total - a.total).slice(0, 10);
  const menos = cls.filter(c => c.n > 0).sort((a, b) => a.total - b.total || b.n - a.n).slice(0, 10);
  const d90 = diasAtras(90), sumidos = cls.filter(c => c.ult < d90 && telLimpo(c.tel)).sort((a, b) => b.total - a.total).slice(0, 30);
  // carnê: vence hoje/amanhã e atrasadas
  const amanha = ymd(new Date(Date.now() + 864e5)), parcelas = [];
  R.dados.carnes.forEach(c => (c.parcelas || []).forEach(p => { if (!p.pago && p.venc <= amanha) parcelas.push({ c, p, atraso: p.venc < H }); }));
  parcelas.sort((a, b) => a.p.venc.localeCompare(b.p.venc));
  // comissões do mês
  const vends = Array.isArray(R.dados.cfg.vendedores) ? R.dados.cfg.vendedores : [], com = vends.map(x => { const l = vMes.filter(v => v.vendedor === x.nome); const t = l.reduce((a, v) => a + valor(v), 0); return { ...x, n: l.length, total: t, com: t * (+x.pct || 0) / 100 }; });
  const semVend = vMes.filter(v => !v.vendedor).reduce((a, v) => a + valor(v), 0);
  // avise-me: já tem estoque?
  const avisos = R.dados.avisos.map(a => { const it = a.col === 'orders' ? (a.items || [])[0] || {} : a; const pid = it.productId || a.productId, p = P[pid]; const sz = it.size || a.size || '', cor = it.color || a.color || '';
    let tem = 0; if (p) { if (p.variants && Object.keys(p.variants).length) tem = Object.entries(p.variants).reduce((n, [k, v]) => { const [ks, kc] = k.split('|'); return n + ((!sz || ks === sz) && (!cor || kc === cor) ? +v || 0 : 0); }, 0); else tem = +p.stock || 0; }
    return { a, p, nome: p?.name || it.name || a.productName || 'Peça', sz, cor, tem, cli: a.customer?.name || a.name || '', tel: a.customer?.phone || a.phone || '', em: a.createdAt || '' }; })
    .sort((x, y) => (y.tem > 0) - (x.tem > 0) || String(y.em).localeCompare(String(x.em)));
  return { vMes, receita, custo, semCusto, despesas, taxas, taxaMaq, taxaAsaas, repor, paradas, ranking, menos, sumidos, parcelas, com, semVend, vends, avisos };
}

/* ------------------------------ tela ------------------------------ */
function pinta() {
  const box = document.getElementById('tab-resultados'); if (!box || !R.dados) return;
  const C = calc(), H = hoje(), mes = H.slice(0, 7), cfg = R.dados.cfg;
  const vendido = C.vMes.reduce((a, v) => a + valor(v), 0);
  // meta
  const meta = +cfg.metaMes || 0, dia = +H.slice(8), fimMes = new Date(+H.slice(0, 4), +H.slice(5, 7), 0).getDate(), restam = fimMes - dia + 1;
  const pctMeta = meta ? Math.min(100, Math.round(vendido / meta * 100)) : 0, esperado = meta ? meta * dia / fimMes : 0;
  const metaHtml = meta ? `<div class="rs-meta"><div class="rs-mb"><b style="width:${pctMeta}%"></b><i style="left:${Math.min(100, esperado / meta * 100)}%" title="Onde deveria estar hoje"></i></div>
      <div class="rs-ml"><span><b>${brl(vendido)}</b> de ${brl(meta)} · ${pctMeta}%</span><span>${vendido >= meta ? '🎉 Meta batida!' : `Falta <b>${brl(meta - vendido)}</b> · <b>${brl((meta - vendido) / restam)}</b> por dia (${restam} dia${restam > 1 ? 's' : ''})`}</span></div>
      <p class="hint">${vendido >= esperado ? '✅ Está no ritmo da meta.' : `⚠️ Pra estar no ritmo, hoje devia ter ${brl(esperado)} (faltam ${brl(esperado - vendido)}).`}</p></div>`
    : '<p class="hint">Defina quanto quer vender neste mês: aparece uma barra e quanto precisa vender por dia.</p>';
  const lucroB = C.receita - C.custo, lucroL = lucroB - C.despesas - (C.taxas || 0);
  const sec = (t, sub, corpo, extra = '') => `<section class="rs-sec"><header><h3>${t}</h3>${sub ? `<small>${sub}</small>` : ''}${extra}</header>${corpo}</section>`;
  const vazio = t => `<p class="hint">${t}</p>`;
  const lista = R.rank === 'menos' ? C.menos : C.ranking;
  const modoBtns = `<div class="rk-modo"><button type="button" class="btn${R.rank === 'menos' ? ' btn-soft' : ''}" data-rs="rankModo" data-m="mais" aria-pressed="${R.rank !== 'menos'}">Mais compraram</button><button type="button" class="btn${R.rank === 'menos' ? '' : ' btn-soft'}" data-rs="rankModo" data-m="menos" aria-pressed="${R.rank === 'menos'}">Menos compraram</button></div>`;
  box.innerHTML = `<div class="rs-top"><p class="hint">Números de ${MESES[+mes.slice(5) - 1]}. Atualiza sozinho a cada 3 minutos.</p><button type="button" class="btn btn-soft" data-rs="atualizar">Atualizar</button></div>
  ${sec('🎯 Meta do mês', meta ? '' : 'sem meta ainda', metaHtml, `<button type="button" class="linkbtn" data-rs="meta">${meta ? 'Mudar' : 'Definir meta'}</button>`)}
  ${sec('💰 Lucro do mês', 'o que sobrou de verdade', `<div class="g-resumo"><div><small>Vendido</small><b>${brl(C.receita)}</b></div><div><small>Custo das peças</small><b>− ${brl(C.custo)}</b></div><div><small>Despesas do caixa</small><b>− ${brl(C.despesas)}</b></div>${C.taxas ? `<div><small>Taxas (maquininha ${brl(C.taxaMaq)} · Asaas ${brl(C.taxaAsaas)})</small><b>− ${brl(C.taxas)}</b></div>` : ''}<div class="destaque"><small>Lucro</small><b>${brl(lucroL)}</b><em>${C.receita ? Math.round(lucroL / C.receita * 100) + '% do vendido' : ''}</em></div></div>
    ${C.semCusto ? `<p class="hint rs-alerta">${pl(C.semCusto, 'peça vendida', 'peças vendidas')} sem custo cadastrado: o lucro está maior do que é. Cadastre o <b>custo</b> na peça (ou na Entrada de mercadoria).</p>` : ''}`)}
  ${sec('📦 O que repor', 'tamanhos e cores acabando que vendem bem (últimos 30 dias)', C.repor.length ? `<div class="rs-l">${C.repor.slice(0, 25).map(r => `<div><div><b>${esc(r.p.name)}</b><small>${esc(rot(r.k) || 'tamanho único')}</small></div><span class="${r.n ? 'amb' : 'red'}">${r.n ? 'tem ' + r.n : 'acabou'}</span><span>vendeu ${r.vend}</span><strong>comprar ~${r.comprar}</strong></div>`).join('')}</div>` : vazio('Nada urgente pra repor. 👍'))}
  ${sec('🕸️ Peças paradas', 'com estoque e sem vender há mais de 60 dias', C.paradas.length ? `<p class="hint">Dinheiro parado: <b>${brl(C.paradas.reduce((a, x) => a + x.valor, 0))}</b>. Uma promoção faz girar.</p><div class="rs-l">${C.paradas.slice(0, 20).map(x => `<div><div><b>${esc(x.p.name)}</b><small>${x.p.stock} em estoque · ${x.desde ? 'última venda ' + dBr(x.desde) : 'nunca vendeu no sistema'}</small></div><strong>${brl(+x.p.price || 0)}</strong>${x.p.onSale ? '<span class="amb">em promoção</span>' : `<button type="button" class="btn btn-soft" data-rs="promo" data-id="${esc(x.p.id)}">Promoção −20%</button>`}</div>`).join('')}</div>` : vazio('Nenhuma peça parada. 👍'))}
  ${sec('🔔 Avise-me quando chegar', 'clientes esperando uma peça voltar', C.avisos.length ? `<div class="rs-l">${C.avisos.slice(0, 30).map(x => { const msg = `Oi, ${prim(x.cli)}! Aqui é da ${loja()} 👋 Chegou a peça que você pediu pra avisar: *${x.nome}*${x.sz || x.cor ? ' (' + [x.sz, x.cor].filter(Boolean).join(' · ') + ')' : ''}. ${urlLoja() ? 'Veja aqui: ' + urlLoja() : 'Quer que eu separe pra você?'}`; return `<div><div><b>${esc(x.nome)}</b><small>${esc([x.sz, x.cor].filter(Boolean).join(' · ') || 'qualquer tamanho')} · ${esc(x.cli)} · ${esc(x.tel)}</small></div>${x.tem > 0 ? `<span class="ok">chegou (${x.tem})</span><a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(x.tel, msg)}" data-rs="avisado" data-id="${esc(x.a.id)}" data-col="${x.a.col}">Avisar no WhatsApp</a>` : '<span class="amb">esperando</span>'}<button type="button" class="ibtn" data-rs="tiraAviso" data-id="${esc(x.a.id)}" data-col="${x.a.col}" title="Tirar da lista">${icon('x', 15)}</button></div>`; }).join('')}</div>` : vazio('Ninguém esperando peça. Quando uma peça esgotar, o site mostra o botão “Avise-me quando chegar”.'))}
  ${sec('📅 Carnê vencendo', 'atrasadas, hoje e amanhã', C.parcelas.length ? `<div class="rs-l">${C.parcelas.slice(0, 30).map(({ c, p, atraso }) => { const msg = atraso ? `Oi, ${prim(c.clienteNome)}! Aqui é da ${loja()}. A parcela ${p.n} do seu carnê (${brl(p.valor)}) venceu em ${dBr(p.venc)}. Consegue acertar hoje? Aceitamos Pix 🙏` : `Oi, ${prim(c.clienteNome)}! Aqui é da ${loja()} 😊 Passando pra lembrar que a parcela ${p.n} do seu carnê (${brl(p.valor)}) vence ${p.venc === hoje() ? 'hoje' : 'amanhã'}. Aceitamos Pix!`; return `<div><div><b>${esc(c.clienteNome || 'Cliente')}</b><small>parcela ${p.n} · ${brl(p.valor)} · ${p.venc === H ? 'vence hoje' : atraso ? 'venceu ' + dBr(p.venc) : 'vence amanhã'}</small></div><span class="${atraso ? 'red' : 'amb'}">${atraso ? 'atrasada' : p.venc === H ? 'hoje' : 'amanhã'}</span>${c.telefone ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(c.telefone, msg)}">Lembrar no WhatsApp</a>` : '<small>sem WhatsApp</small>'}</div>`; }).join('')}</div>` : vazio('Nenhuma parcela vencendo. 👍'))}
  ${sec('🏆 Melhores clientes', R.rank === 'menos' ? 'quem menos comprou nos últimos 12 meses (com pelo menos 1 compra)' : 'quem mais comprou nos últimos 12 meses', lista.length ? `<div class="rs-l rs-rank">${lista.map((c, i) => `<div><span class="rs-pos">${i + 1}º</span><div><b>${esc(c.nome)}${i < 3 && R.rank !== 'menos' ? ' <i class="vip">VIP</i>' : ''}</b><small>${pl(c.n, 'compra')} · última ${dBr(c.ult)}</small></div><strong>${brl(c.total)}</strong><i class="rk-bar" style="--w:${Math.max(4, Math.round(c.total / Math.max(...lista.map(x => x.total), 1) * 100))}%"></i>${telLimpo(c.tel) && R.rank !== 'menos' ? `<a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(c.tel, `Oi, ${prim(c.nome)}! Aqui é da ${loja()} 🎩 Você é um dos nossos melhores clientes, e por isso separamos um mimo: 10% de desconto na sua próxima compra. É só falar que é cliente VIP!`)}">Mimo VIP</a>` : ''}</div>`).join('')}</div>` : vazio('Ainda não tem vendas com cliente identificado. Na venda, toque em “Cliente” pra começar o ranking.'), modoBtns)}
  ${sec('👋 Clientes sumidos', 'não compram há mais de 3 meses', C.sumidos.length ? `<div class="rs-l">${C.sumidos.map(c => `<div><div><b>${esc(c.nome)}</b><small>última compra ${dBr(c.ult)} · ${pl(c.n, 'compra')} · ${brl(c.total)}</small></div><a class="btn btn-wa" target="_blank" rel="noopener" href="${wa(c.tel, `Oi, ${prim(c.nome)}! Aqui é da ${loja()} 🎩 Faz tempo que você não passa aqui! Chegou coleção nova e lembrei de você. ${urlLoja() ? 'Dá uma olhada: ' + urlLoja() : 'Quer que eu mande umas fotos?'}`)}">Chamar de volta</a></div>`).join('')}</div>` : vazio('Nenhum cliente sumido com WhatsApp cadastrado.'))}
  ${sec('🤝 Comissão dos vendedores', 'vendas do mês de cada um', `${C.com.length ? `<div class="rs-l">${C.com.map(v => `<div><div><b>${esc(v.nome)}</b><small>${pl(v.n, 'venda')} · ${brl(v.total)} · ${+v.pct || 0}%</small></div><strong>${brl(v.com)}</strong><button type="button" class="ibtn" data-rs="tiraVend" data-nome="${esc(v.nome)}" title="Tirar">${icon('x', 15)}</button></div>`).join('')}</div>${C.semVend ? `<p class="hint">${brl(C.semVend)} vendidos sem vendedor marcado.</p>` : ''}` : vazio('Cadastre quem vende com você: na tela Vender aparece “Quem vendeu” e aqui a comissão de cada um.')}`, `<button type="button" class="linkbtn" data-rs="addVend">+ Vendedor</button>`)}
  <p class="hint">🎂 Aniversariantes com mensagem e presente estão na aba <b>Aniversários</b>.</p>`;
}

/* ------------------------------ ações ------------------------------ */
async function salvaCfg(patch) { await D.fs.setDoc(D.fs.doc(D.db, 'settings', 'vendas'), patch, { merge: true }); Object.assign(R.dados.cfg, patch); D.onVendedores?.(R.dados.cfg.vendedores || []); }
async function clique(e) {
  const b = e.target.closest('[data-rs]'); if (!b) return;
  const a = b.dataset.rs;
  if (a === 'atualizar') return carrega(true);
  if (a === 'rankModo') { R.rank = b.dataset.m === 'menos' ? 'menos' : 'mais'; return pinta(); }
  if (a === 'meta') {
    const v = await promptDialog({ title: 'Meta de vendas do mês', label: 'Quanto quer vender este mês (R$)?', value: R.dados.cfg.metaMes || '', placeholder: 'Ex.: 20000', confirmText: 'Salvar', maxLength: 10, validate: x => +String(x).replace(/\./g, '').replace(',', '.') >= 0 ? '' : 'Digite um valor' });
    if (v == null) return; try { await salvaCfg({ metaMes: Math.round(+String(v).replace(/\./g, '').replace(',', '.') || 0) }); pinta(); toast('Meta salva.', { type: 'success' }); } catch (err) { console.error(err); toast('Não consegui salvar.', { type: 'error' }); }
  }
  if (a === 'addVend') {
    openSheet({ title: 'Novo vendedor', build(body, { close }) {
      body.innerHTML = `<label>Nome<input id="rvN" maxlength="30" placeholder="Ex.: Lucas"></label><label>Comissão (%)<input id="rvP" type="number" min="0" max="50" step="0.5" inputmode="decimal" placeholder="Ex.: 5"></label><div class="form-actions"><button type="button" class="primary" id="rvOk">Salvar</button></div>`;
      body.querySelector('#rvOk').onclick = async () => { const nome = body.querySelector('#rvN').value.trim(), pct = +body.querySelector('#rvP').value || 0; if (!nome) return toast('Escreva o nome.', { type: 'error' });
        const l = (R.dados.cfg.vendedores || []).filter(x => x.nome !== nome).concat({ nome, pct }); try { await salvaCfg({ vendedores: l }); close(); pinta(); toast('Vendedor salvo. Na tela Vender aparece “Quem vendeu”.', { type: 'success' }); } catch (err) { console.error(err); toast('Não consegui salvar.', { type: 'error' }); } };
    } });
  }
  if (a === 'tiraVend') { if (!(await confirmDialog({ title: 'Tirar ' + b.dataset.nome + '?', message: 'As vendas dele continuam no histórico.', confirmText: 'Tirar', danger: true }))) return; await salvaCfg({ vendedores: (R.dados.cfg.vendedores || []).filter(x => x.nome !== b.dataset.nome) }); pinta(); }
  if (a === 'promo') {
    const p = R.dados.produtos.find(x => x.id === b.dataset.id); if (!p) return; const novo = Math.floor((+p.price || 0) * 0.8) - 0.1;
    if (!(await confirmDialog({ title: 'Pôr ' + p.name + ' em promoção?', message: `De ${brl(p.price)} por ${brl(novo)} no site e no balcão. Dá pra tirar depois, na peça.`, confirmText: 'Pôr em promoção' }))) return;
    try { await D.fs.updateDoc(D.fs.doc(D.db, 'products', p.id), { onSale: true, salePrice: novo, updatedAt: new Date().toISOString() }); p.onSale = true; p.salePrice = novo; pinta(); toast('Promoção ligada.', { type: 'success' }); } catch (err) { console.error(err); toast('Não consegui salvar.', { type: 'error' }); }
  }
  if (a === 'avisado' || a === 'tiraAviso') {
    const col = b.dataset.col, id = b.dataset.id;
    setTimeout(async () => { try { await D.fs.updateDoc(D.fs.doc(D.db, col, id), col === 'orders' ? { status: 'Concluído', avisadoEm: new Date().toISOString() } : { status: 'avisado', avisadoEm: new Date().toISOString() }); R.dados.avisos = R.dados.avisos.filter(x => x.id !== id); pinta(); } catch (err) { console.error(err); } }, a === 'avisado' ? 800 : 0);
  }
}

export function initResultados(deps) {
  D = deps; const box = document.getElementById('tab-resultados'); if (!box) return;
  box.addEventListener('click', clique);
  document.querySelector('[data-tab="resultados"]')?.addEventListener('click', () => carrega(false));
}
export function resultadosLogout() { R.dados = null; R.at = 0; }
