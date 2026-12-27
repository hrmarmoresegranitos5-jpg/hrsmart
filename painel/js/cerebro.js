// Cérebro HR: junta clientes, cobranças, bancos de dados e APIs numa tela só.
// Privacidade: nos sistemas dos clientes ele só CONTA registros (quantos por dia). Não abre nome, telefone, valor nem conteúdo.
import { palco } from './cerebro-palco.js?v=1';
const GH = 'https://hrmarmoresegranitos5-jpg.github.io/hrsmart/', FBV = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
// j: resposta que dá para ler (confere o código de verdade); sem j só dá para saber que respondeu e em quanto tempo
const APIS = [
  { id: 'avisos', n: 'Avisos no celular', d: 'Notificações e conversas', u: 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/chave', j: 1 },
  { id: 'busca', n: 'Busca por código de barras', d: 'Mercadinho e padaria', u: 'https://hrsmart-busca.giliardhangel18.workers.dev/status', j: 1 },
  { id: 'carteira', n: 'Carteira do Google', d: 'Cartão fidelidade', u: 'https://hrsmart-carteira.giliardhangel18.workers.dev/status', j: 1 },
  { id: 'site', n: 'hrsmart.app.br', d: 'Domínio e Pedido Certo', u: 'https://hrsmart.app.br/' },
  { id: 'github', n: 'Endereço reserva', d: 'GitHub Pages', u: GH + 'painel/manifest.json' },
];
const FAMS = [   // o que dá para contar em cada família com a permissão da HR Smart
  { k: 'bars', col: 'barbearias', n: 'Barbearias', subs: ['agendamentos', 'clientes', 'vendas', 'produtos'], uso: ['agendamentos', 'data', 'agendamentos'] },
  { k: 'mercs', col: 'mercadinhos', n: 'Mercadinhos', subs: ['vendas', 'clientes', 'produtos', 'estoque_movs'], uso: ['vendas', 'criado_em', 'vendas'] },
  { k: 'ests', col: 'estudios', n: 'Estúdios', subs: ['slots', 'servicos', 'galeria'], uso: ['slots', 'data', 'horários ocupados'] },
];
const ROT = { agendamentos: 'Agendamentos', clientes: 'Clientes das lojas', vendas: 'Vendas', pedidos: 'Pedidos do Pedido Certo', produtos: 'Produtos', estoque_movs: 'Movimentos de estoque', slots: 'Horários dos estúdios', servicos: 'Serviços dos estúdios', galeria: 'Fotos dos estúdios', catalogo_ean: 'Catálogo de códigos de barras', acessos: 'Pessoas com acesso', painel: 'Painel da HR Smart' };
const ICO = '<svg viewBox="0 0 24 24"><path d="M12 5.2A2.9 2.9 0 0 0 6.6 6 3 3 0 0 0 4.4 9.700 3.200 3.200 0 0 0 4.700 14.700 3 3 0 0 0 7.400 18.600 2.600 2.600 0 0 0 12 18.300z"/><path d="M12 5.200A2.900 2.900 0 0 1 17.400 6a3 3 0 0 1 2.200 3.700 3.200 3.200 0 0 1-.3 5 3 3 0 0 1-2.700 3.900 2.600 2.600 0 0 1-4.600-.3z"/><path d="M8 10.500c1 0 1.700.6 1.900 1.500M16 10.500c-1 0-1.700.6-1.900 1.500M8.300 15c.8-.1 1.400-.4 1.700-1M15.700 15c-.8-.1-1.400-.4-1.700-1"/></svg>';

export function cerebro(x) {
  const { S, $, esc, DB, I, ACT, IN, sheet, shTop, fechar, toast, topo, hoje, addDays, mesAdd, mesNome, MES, brl, brlK, status, aberta, aReceberDe, recebidoEm, cliDe, sobraTeste, lojaDe, licDe, deGraca, LK, checarLinks, AVISOS, temAviso, telZap, waLink, dataCurta, API_LOJA } = x;
  const num = n => Math.round(n).toLocaleString('pt-BR'), plu = (n, a, b) => `${num(n)} ${n === 1 ? a : b}`, demo = () => DB.modo === 'demo';
  const G = { v: null, lendo: 0, erro: 0, ping: {}, pal: null, timer: 0, resp: null, per: '', foto: '' };
  const guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }, pega = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } };
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- leitura dos bancos (só contagem) ----------
  const dias14 = () => Array.from({ length: 14 }, (_, i) => addDays(hoje(), i - 13));
  async function contador() {
    const ff = await import(FBV), fs = ff.getFirestore();
    return async (col, campo, de, ate) => { let q = ff.collection(fs, col); if (campo) q = ff.query(q, ff.where(campo, '>=', de), ff.where(campo, '<', ate)); return (await ff.getCountFromServer(q)).data().count; };
  }
  async function ler(forcar) {
    if (G.lendo) return; if (!G.v && !demo()) G.v = pega('hr_cerebro', null);
    if (!forcar && G.v && Date.now() - G.v.em < 10 * 60e3 && G.v.lojas === lojas().length) return;
    if (demo()) { G.v = exemplo(); atualiza(); return; }
    if (!navigator.onLine) return;
    G.lendo = 1; G.erro = 0; atualiza();
    try {
      const pc = lerPC(), conta = await contador(), dd = dias14(), tipos = {}, uso = [], T = [], falhou = new Set(), t0 = performance.now();
      await conta('hrsm_clientes'); const ms = Math.round(performance.now() - t0);
      const soma = (k, n) => tipos[k] = (tipos[k] || 0) + n;
      ['acessos', 'catalogo_ean'].forEach(c => T.push(async () => soma(c, await conta(c))));
      FAMS.forEach(f => (S[f.k] || []).forEach(b => {
        const base = `${f.col}/${b.id}/`, r = { id: b.id, nome: b.nome || b.id, fam: f.n, un: f.uso[2], d: Array(14).fill(null) }; uso.push(r);
        f.subs.forEach(s => T.push(async () => soma(s, await conta(base + s))));
        dd.forEach((dia, i) => T.push(async () => { const z = f.uso[1] === 'criado_em', p = y => z ? y + 'T03:00:00' : y; r.d[i] = await conta(base + f.uso[0], f.uso[1], p(dia), p(addDays(dia, 1))); }));
      }));
      let i = 0; const rec = async () => { while (i < T.length) { const t = T[i++]; try { await t(); } catch (e) { falhou.add(e.code || 'erro'); } } };
      await Promise.all(Array.from({ length: 8 }, rec));
      const P = await pc; if (!P) falhou.add('pedidocerto'); else P.forEach(l => { if (l.erro) return falhou.add('pedidocerto'); Object.entries(l.total || {}).forEach(([k, n]) => soma(k, n)); uso.push({ id: l.loja, nome: l.nome, fam: 'Pedido Certo', un: 'vendas', d: l.d, parada: l.pausada }); });
      if (falhou.size && !Object.keys(tipos).length) throw new Error([...falhou].join(', '));
      G.v = { em: Date.now(), lojas: lojas().length, pc: P ? P.length : G.v?.pc || 0, tipos, uso, dias: dd, ms, falhas: falhou.size, contas: T.length + 1 }; guarda('hr_cerebro', G.v);
    } catch (e) { console.warn('cérebro', e); G.erro = 1; }
    G.lendo = 0; atualiza();
  }
  // Pedido Certo tem banco próprio: o servidor dele responde só com quantidades
  async function lerPC() {
    try { const r = await fetch(API_LOJA, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao: 'numeros', idToken: await DB.token() }) }), j = await r.json(); if (!r.ok || !Array.isArray(j.lojas)) throw new Error(j.erro || r.status); return j.lojas; } catch (e) { console.warn('cérebro, Pedido Certo', e); return null; }
  }
  const lojas = () => ['bars', 'mercs', 'ests', 'marms', 'atls'].flatMap(k => S[k] || []);
  const tiposBanco = () => { const p = S.clientes.length + S.cobs.length + ['lics', 'convites', 'peds', 'envios', 'bars', 'mercs', 'ests', 'marms', 'atls'].reduce((t, k) => t + (S[k] || []).length, 0); return Object.entries({ ...(G.v?.tipos || {}), painel: p }).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]); };

  // ---------- APIs e endereços ----------
  const doCli = () => S.clientes.flatMap(c => (c.links || []).map(l => ({ id: 'l' + l.url, n: `${c.empresa}: ${l.nome}`, d: 'Endereço do cliente', u: l.url })));
  const apis = () => demo() ? APIS : [...APIS, ...doCli()];
  async function pinga() {
    if (demo() || !navigator.onLine) return;
    const h = pega('hr_cerebro_ping', {}), L = apis();
    await Promise.all(L.map(async a => {
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000), t0 = performance.now(); let ok = 0;
      try { const r = await fetch(a.u, { cache: 'no-store', signal: ctl.signal, credentials: 'omit', ...(a.j ? {} : { mode: 'no-cors' }) }); ok = a.j ? +r.ok : 1; } catch { } clearTimeout(to);
      if (navigator.onLine) h[a.id] = [...(h[a.id] || []), ok ? Math.max(1, Math.round(performance.now() - t0)) : 0].slice(-30);
    }));
    Object.keys(h).forEach(k => { if (!L.some(a => a.id === k)) delete h[k]; }); G.ping = h; guarda('hr_cerebro_ping', h); atualiza();
  }
  const ult = a => { const h = G.ping[a.id]; return h?.length ? h[h.length - 1] : null; }, fora = () => apis().filter(a => ult(a) === 0);

  // ---------- consumo do Firebase (medido pelo Google, lido pelo servidor de avisos) ----------
  const MED = { l: ['Leituras', 'leituras'], g: ['Gravações', 'gravações'], x: ['Exclusões', 'exclusões'], b: ['Espaço', 'espaço'] };
  async function lerUso() {
    if (demo()) { G.uso = usoEx(); atualiza(); return; } G.uso = G.uso || pega('hr_cerebro_uso', null);
    if (!navigator.onLine || (G.uso && Date.now() - (G.usoEm || 0) < 5 * 60e3)) return; G.usoEm = Date.now();
    try { const r = await fetch(AVISOS + '/hr/uso', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: await DB.token() }) }), j = await r.json(); G.usoErro = ''; if (j.falta) G.uso = { falta: 1 }; else if (r.ok && j.hoje) { G.uso = j; guarda('hr_cerebro_uso', j); } else G.usoErro = j.erro || 'não respondeu'; } catch { G.usoErro = 'não respondeu'; }
    atualiza();
  }
  const usoOk = () => G.uso?.hoje && (Date.now() < G.uso.volta) ? G.uso : null, faixa = p => p >= 100 ? 'mal' : p >= 80 ? 'ate' : 'bom', up = (u, k) => u.hoje[k] == null ? null : u.hoje[k] / u.lim[k] * 100;
  const pt = p => p > 0 && p < 1 ? Math.max(.1, p).toFixed(1).replace('.', ',') + '%' : Math.floor(p) + '%', qt = (k, v) => k === 'b' ? (v >= 1073741824 ? (v / 1073741824).toFixed(1).replace('.', ',') + ' GB' : num(v / 1048576) + ' MB') : num(v);
  function cardUso() {
    const cab = `<h3>${I.alert.replace('M12 3l10 18H2z', 'M4 18a8.5 8.500 0 1 1 16 0').replace('M12 10v5M12 18v.01', 'M12 16l4-5')} Consumo do Firebase</h3>`, w = c => `<section class="card cb-us" id="cbUsoB">${cab}${c}</section>`;
    if (G.uso?.falta) return w(`<p class="cb-lei">Falta ligar a leitura do Google. É uma vez só.</p><button class="btn pri" data-act="cbLigaUso">Ver como ligar</button>`);
    if (!G.uso?.hoje) return w(`<p class="mut">${G.usoErro ? `Não consegui ler o consumo: ${esc(G.usoErro)}.` : navigator.onLine ? 'Lendo o consumo…' : 'Sem internet para ler o consumo agora.'}</p>${G.usoErro ? '<button class="btn sm" data-act="cbLerUso">Tentar de novo</button>' : ''}`);
    const u = G.uso, vale = usoOk(), ks = ['l', 'g', 'x', 'b'].filter(k => u.hoje[k] != null), pior = Math.max(...ks.map(k => up(u, k))), s = G.med || 'l', H = new Date(u.volta).getHours(), h = Math.floor((Date.now() - u.em) / 6e4);
    const D = [...u.dias.slice(-29), { d: '', ...u.hoje }], L = u.lim[s], mx = Math.max(L * 1.08, ...D.map(d => d[s] || 0)), W = 640, A = 190, y = v => A - 4 - v / mx * (A - 22), pw = W / 30, i0 = 30 - D.length, at = D[G.usoD ?? D.length - 1] || D[D.length - 1], pa = (at[s] || 0) / L * 100;
    return w(`<div class="cb-ut"><b>${pt(pior)}</b><span>${vale ? `do limite grátis de hoje, no ponto mais alto` : 'na última leitura'}<i class="cb-fx ${faixa(pior)}">${pior >= 100 ? 'Passou' : pior >= 80 ? 'Perto do limite' : 'Folgado'}</i></span></div>
      <div class="cb-um">${ks.map(k => { const p = up(u, k); return `<div><span>${MED[k][0]}${k === 'b' ? ' ocupado' : ' hoje'}</span><b>${pt(p)}</b><i class="${faixa(p)}"><u style="width:${Math.min(100, Math.max(p ? 1 : 0, p))}%"></u><s></s></i><small>${qt(k, u.hoje[k])} de ${qt(k, u.lim[k])}</small></div>`; }).join('')}</div>
      <div class="cb-tab" role="group" aria-label="Escolher a medida">${['l', 'g', 'x'].map(k => `<button aria-pressed="${s === k}" data-act="cbMed" data-k="${k}">${MED[k][0]}</button>`).join('')}</div>
      <p class="cb-lei" role="status">${at.d ? `${at.d.slice(8)}/${at.d.slice(5, 7)}` : 'Hoje'}: ${num(at[s] || 0)} ${MED[s][1]}, ${pt(pa)} do limite</p>
      <svg class="cb-g cb-ug" viewBox="0 0 ${W} ${A + 22}" role="img" aria-label="${MED[s][0]} por dia, com a linha de 80% e a do limite"><line class="l80" x1="0" x2="${W}" y1="${y(L * .8)}" y2="${y(L * .8)}"/><line class="l100" x1="0" x2="${W}" y1="${y(L)}" y2="${y(L)}"/><text class="ex" style="text-anchor:start" x="0" y="${y(L) - 6}">Limite, ${num(L)}</text><text class="ex" style="text-anchor:start" x="0" y="${y(L * .8) + 18}">Aviso em 80%</text><line class="ei" x1="0" x2="${W}" y1="${A - 4}" y2="${A - 4}"/>
        ${D.map((d, i) => { const v = d[s] || 0, X = (i + i0) * pw, t = y(v), a = A - 4 - t, r = Math.min(4, a); return `<g class="gp ${(G.usoD ?? D.length - 1) === i ? 'on' : ''}" data-act="cbUsoD" data-i="${i}">${v ? `<path class="ba ${faixa(v / L * 100)}" d="M${X + 3} ${A - 4}V${t + r}q0 ${-r} ${r} ${-r}h${pw - 6 - 2 * r}q${r} 0 ${r} ${r}V${A - 4}z"/>` : ''}<rect x="${X}" y="0" width="${pw}" height="${A}" fill="transparent"/></g>`; }).join('')}<text class="ex" style="text-anchor:start" x="0" y="${A + 18}">${D.length > 1 ? `${D[0].d.slice(8)}/${D[0].d.slice(5, 7)}` : ''}</text><text class="ex" style="text-anchor:end" x="${W}" y="${A + 18}">hoje</text></svg>
      <p class="mut sm-t">Lido ${h < 1 ? 'agora' : h < 60 ? `há ${h} min` : `há ${Math.floor(h / 60)} h`}. O limite do dia zera às ${H}h. O Google pode cobrar um pouco mais do que este medidor mostra.</p>
      <div class="cb-ub">${temAviso() || demo() ? `<span>${I.bell} O celular avisa em 80% e em 100%</span>` : '<button class="btn sm" data-act="notifOn">Ligar o aviso de 80%</button>'}<button class="btn sm" data-act="cbCartao">Cartão no Firebase</button></div>`);
  }
  ACT.cbMed = el => { G.med = el.dataset.k; atualiza(); }; ACT.cbUsoD = el => { G.usoD = +el.dataset.i; atualiza(); }; ACT.cbLerUso = () => { G.usoEm = 0; lerUso(); };
  ACT.cbCartao = () => sheet(`${shTop('Cartão no Firebase', 'Para o banco não parar se passar do limite')}<ol class="cb-ol"><li><b>Sem cartão:</b> passou do limite grátis, o banco para até zerar.</li><li><b>Com cartão:</b> continua funcionando. O grátis segue valendo e só o que passar é cobrado.</li><li><b>Não tem trava de gasto:</b> o Google avisa por e-mail, mas não corta sozinho. Crie o orçamento com aviso logo depois do cartão.</li></ol><p class="mut">O cartão é digitado só na página do Google. O painel não vê nem guarda o número.</p><a class="btn pri full" target="_blank" rel="noopener" href="https://console.firebase.google.com/project/hr-smart-barbearia/usage/details">Abrir o plano no Firebase</a>`);
  ACT.cbLigaUso = () => sheet(`${shTop('Ligar a leitura do consumo', 'Melhor no notebook. É uma vez só')}<ol class="cb-ol"><li>No Google Cloud, crie uma conta de serviço chamada <b>uso-hr</b> só com o papel <b>Leitor do Monitoring</b> (Monitoring Viewer).</li><li>Abra a conta, vá em Chaves, crie uma chave JSON e baixe o arquivo.</li><li>Na Cloudflare, abra <b>hrsmart-avisos</b>, Configurações, Variáveis e segredos. Crie o segredo <b>USO_CONTA</b> e cole o conteúdo do arquivo.</li><li>Apague o arquivo do computador.</li></ol><p class="mut">Essa chave só lê números de consumo. Ela não abre dados de cliente. Não mande o arquivo por mensagem.</p><a class="btn pri full" target="_blank" rel="noopener" href="https://console.cloud.google.com/iam-admin/serviceaccounts/create?project=hr-smart-barbearia">Abrir o Google Cloud</a>`);

  // ---------- contas do negócio ----------
  function neg() {
    const m = hoje().slice(0, 7), at = S.clientes.filter(c => c.status === 'ativo'), ab = S.cobs.filter(aberta), atr = ab.filter(c => status(c).k === 'atrasada'), v = l => l.reduce((t, c) => t + aReceberDe(c), 0);
    const mrr = at.reduce((t, c) => t + (+c.plano?.valor || 0), 0), rec = recebidoEm(m), fim = mesAdd(m, 1) + '-01', meses = Array.from({ length: 12 }, (_, i) => mesAdd(m, i - 11));
    const porMes = meses.map(k => ({ m: k, v: recebidoEm(k), p: S.cobs.filter(c => c.mes === k && c.status !== 'cancelada').reduce((t, c) => t + (+c.valor || 0), 0) })), i0 = porMes.findIndex(y => y.v || y.p);
    const sis = {}; at.filter(c => +c.plano?.valor > 0).forEach(c => { const k = c.sistema || 'Outro'; (sis[k] = sis[k] || { v: 0, n: 0 }).v += +c.plano?.valor || 0; sis[k].n++; });
    return { m, at, ab, atr, mrr, rec, dev: v(atr), falta: v(ab.filter(c => c.venc < fim)), porMes: porMes.slice(Math.min(i0 < 0 ? 11 : i0, 6)), sis: Object.entries(sis).sort((a, b) => b[1].v - a[1].v), pagantes: at.filter(c => +c.plano?.valor > 0) };
  }
  const soma = d => d.reduce((t, n) => t + (n || 0), 0);
  function avisos(N) {   // o que ele percebeu: regra escrita, com o número que levou a isso
    const l = [], add = (p, k, t, s, act, b) => l.push({ p, k, t, s, act, b });
    const esfria = (p, u, t, s) => { const c = cliUso(u), em = chamou(c); em ? add(5, 'inf', t, `Você chamou em ${dataCurta(em)}. ${s}`, `data-act="cbChama" data-id="${esc(u.id)}"`, 'De novo') : add(p, 'ate', t, s, `data-act="cbChama" data-id="${esc(u.id)}"`, 'Chamar'); };
    const uo = usoOk(); if (uo) ['l', 'g', 'x', 'b'].forEach(k => { const p = up(uo, k); if (p >= 80) add(0, p >= 100 ? 'mal' : 'ate', `${MED[k][0]} do banco em ${pt(p)}`, p >= 100 ? 'Passou do limite grátis. Sem cartão, o banco para até zerar.' : 'Está perto do limite grátis.', 'data-act="cbDesce" data-p="cbUsoB"', 'Ver'); });
    fora().forEach(a => add(0, 'mal', `${a.n} não respondeu`, 'Confira se está fora do ar ou se é a sua internet.', `data-act="cbApi" data-id="${esc(a.id)}"`, 'Ver'));
    if (N.atr.length) { const q = [...new Set(N.atr.map(c => cliDe(c)?.empresa).filter(Boolean))]; add(1, 'mal', `${brl(N.dev)} em atraso`, q.slice(0, 3).join(', ') + (q.length > 3 ? ` e mais ${q.length - 3}` : ''), 'data-act="ir" data-v="cobrancas"', 'Cobrar'); }
    const pd = (S.peds || []).filter(p => p.status === 'novo'); if (pd.length) add(2, 'ate', `${plu(pd.length, 'pedido esperando', 'pedidos esperando')} você`, pd.slice(0, 3).map(p => p.loja || p.bid).join(', '), 'data-act="ir" data-v="inicio"', 'Ver');
    (S.lics || []).forEach(q => { const f = sobraTeste(q), b = lojaDe(q.id); if (b && f != null && f >= 0 && f <= 2) add(2, 'ate', `Teste de ${b.nome || q.id} ${f ? `acaba em ${plu(f, 'dia', 'dias')}` : 'acabou'}`, 'Boa hora de combinar a mensalidade.', `data-act="combinado" data-b="${esc(q.id)}"`, 'Combinar'); });
    (G.v?.uso || []).forEach(u => { if (u.parada || licDe(u.id)?.bloqueado || u.d.some(n => n == null)) return; const a = soma(u.d.slice(0, 7)), b = soma(u.d.slice(7));
      if (a >= 5 && !b) esfria(2, u, `${u.nome} parou de usar`, `Tinha ${num(a)} ${u.un} na semana anterior e zero nesta.`);
      else if (a >= 10 && b <= a * .6) esfria(3, u, `${u.nome} está usando menos`, `De ${num(a)} para ${num(b)} ${u.un} em 7 dias.`);
      else if (a >= 5 && b >= a * 1.3) add(5, 'bom', `${u.nome} está crescendo`, `De ${num(a)} para ${num(b)} ${u.un} em 7 dias.`, '', ''); });
    const big = N.pagantes.slice().sort((a, b) => b.plano.valor - a.plano.valor)[0]; if (big && N.pagantes.length > 1 && big.plano.valor / N.mrr >= .35) add(4, 'ate', `${Math.round(big.plano.valor / N.mrr * 100)}% da mensalidade vem de um cliente`, `${big.empresa}. Fechar mais lojas diminui esse risco.`, 'data-act="ir" data-v="vendas"', 'Vender');
    if (N.falta > 0) add(4, 'inf', `O mês pode fechar em ${brl(N.rec + N.falta)}`, `Já entraram ${brl(N.rec)}. Faltam ${brl(N.falta)}, contando os atrasados.`, '', '');
    if (N.mrr) add(6, 'inf', `${brl(N.mrr * 12)} em 12 meses`, N.pagantes.length === 1 ? 'Se o cliente pagante continuar como hoje.' : `Se os ${N.pagantes.length} clientes pagantes continuarem como hoje.`, '', '');
    return l.sort((a, b) => a.p - b.p);
  }

  // ---------- cliente esfriando: mensagem pronta para o WhatsApp ----------
  const chato = t => String(t || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
  const cliUso = u => S.clientes.find(c => c.bid && c.bid === u.id) || S.clientes.find(c => c.status !== 'cancelado' && chato(c.empresa) && chato(c.empresa) === chato(u.nome));
  const chamou = c => c?.esfriou && c.esfriou >= addDays(hoje(), -7) ? c.esfriou : '';   // chamado há menos de 7 dias: não insiste
  ACT.cbChama = el => {
    const u = (G.v?.uso || []).find(y => y.id === el.dataset.id); if (!u) return; const c = cliUso(u), a = soma(u.d.slice(0, 7)), b = soma(u.d.slice(7)), tel = telZap(c?.whatsapp || lojaDe(u.id)?.whatsapp), n = String(c?.nome || '').trim().split(/\s+/)[0];
    const m = `Oi${n ? ', ' + n : ''}! Aqui é o Hangel, da HR Smart. Vi que o sistema ${b ? 'foi menos usado' : 'ficou parado'} esta semana. Está tudo bem por aí?\n\nSe alguma coisa atrapalhou ou ficou difícil de usar, me conta que eu resolvo para você.`;
    sheet(`${shTop(esc(u.nome), `De ${num(a)} para ${num(b)} ${u.un} em 7 dias`)}<div class="form"><label><span>Mensagem</span><textarea id="cbM" rows="7" maxlength="900">${esc(m)}</textarea></label></div>
      ${tel ? `<button class="btn wa full" data-act="cbManda" data-id="${esc(u.id)}" data-t="${tel}">${I.wa}Abrir no WhatsApp</button><p class="mut sm-t">Você confere e envia por lá. Nada vai sozinho.</p>` : `<p class="mut">Falta o WhatsApp deste cliente.</p>${c ? `<button class="btn pri full" data-act="abrirCli" data-id="${esc(c.id)}">Abrir o cadastro</button>` : ''}<button class="btn full" data-act="cbCopia">${I.copy}Copiar a mensagem</button>`}`);
  };
  ACT.cbManda = async el => { const u = (G.v?.uso || []).find(y => y.id === el.dataset.id), c = u && cliUso(u), t = $('#cbM').value.trim(); if (!t) return toast('Escreva a mensagem', 'erro'); window.open(waLink(el.dataset.t, t), '_blank'); fechar(); if (c) try { await DB.set('/hrsm_clientes', c.id, { esfriou: hoje() }, true); } catch (e) { console.warn('chamado', e); } };
  ACT.cbCopia = async () => { try { await navigator.clipboard.writeText($('#cbM').value); toast('Mensagem copiada', 'ok'); } catch { toast('Segure o dedo no texto para copiar', 'erro'); } };

  // ---------- perguntas (respondidas com os dados desta tela, sem mandar nada para fora) ----------
  const PERG = ['Quem está devendo?', 'Quanto entrou este mês?', 'Qual sistema é mais usado?', 'As APIs estão no ar?', 'Quantos registros temos?'];
  function responde(q) {
    const t = q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), N = neg(), uso = (G.v?.uso || []).map(u => ({ ...u, t: soma(u.d.slice(7)) })).sort((a, b) => b.t - a.t);
    if (/consum|limite|firebase|cheio|quanto.*banco/.test(t)) { const u = usoOk(); return u ? `Hoje: ${['l', 'g', 'x', 'b'].filter(k => u.hoje[k] != null).map(k => `${MED[k][1]} em ${pt(up(u, k))}`).join(', ')} do limite grátis.` : 'Ainda não consegui ler o consumo do Firebase.'; }
    if (/dev|atras|inadimpl|cobrar/.test(t)) return N.atr.length ? Object.entries(N.atr.reduce((o, c) => { const k = cliDe(c)?.empresa || 'Sem nome'; o[k] = (o[k] || 0) + aReceberDe(c); return o; }, {})).map(([k, v]) => `${k}: ${brl(v)}`).join('. ') + `. Total em atraso: ${brl(N.dev)}.` : 'Ninguém está atrasado.';
    if (/teste|gratis/.test(t)) { const l = (S.lics || []).filter(a => a.plano === 'teste' && lojaDe(a.id)); return l.length ? l.map(a => { const f = sobraTeste(a); return `${lojaDe(a.id).nome || a.id}: ${f > 0 ? 'faltam ' + plu(f, 'dia', 'dias') : 'terminou'}`; }).join('. ') + '.' : 'Nenhuma loja em teste grátis agora.'; }
    if (/api|no ar|fora|site|caiu|servidor/.test(t)) { const f = fora(), ok = apis().filter(a => ult(a) > 0).length; return f.length ? `Sem resposta: ${f.map(a => a.n).join(', ')}. Os outros ${ok} responderam.` : ok ? `Tudo respondendo: ${plu(ok, 'endereço conferido', 'endereços conferidos')}.` : 'Ainda não consegui conferir.'; }
    if (/pedido/.test(t)) { const n = (S.peds || []).filter(p => p.status === 'novo').length; return n ? `${plu(n, 'pedido novo', 'pedidos novos')} esperando resposta.` : 'Nenhum pedido esperando.'; }
    if (/uso|usad|usa |usando|parad|sistema mais/.test(t)) { if (!uso.length) return 'Ainda não li o uso dos sistemas.'; const p = uso.filter(u => !u.t); return (uso[0].t ? `Mais usado em 7 dias: ${uso[0].nome}, com ${num(uso[0].t)} ${uso[0].un}.` : 'Nenhum sistema teve uso nos últimos 7 dias.') + (p.length && uso[0].t ? ` Sem uso: ${p.map(u => u.nome).join(', ')}.` : ''); }
    if (/registr|banco|dados/.test(t)) { const l = tiposBanco(); return `${num(l.reduce((s, e) => s + e[1], 0))} registros. O maior grupo é ${ROT[l[0]?.[0]] || ''}, com ${num(l[0]?.[1] || 0)}.`; }
    if (/fecha|previs|falta|receber/.test(t)) return `Já entraram ${brl(N.rec)}. Se todos pagarem, o mês fecha em ${brl(N.rec + N.falta)}.`;
    if (/entr|receb|ganh|fatur/.test(t)) { const a = recebidoEm(mesAdd(N.m, -1)); return `Entraram ${brl(N.rec)} em ${mesNome(N.m, 1).toLowerCase()}. No mês passado foram ${brl(a)}.`; }
    if (/mensal|por mes/.test(t)) return `As mensalidades somam ${brl(N.mrr)} por mês, de ${plu(N.pagantes.length, 'cliente pagante', 'clientes pagantes')}.`;
    if (/client|loja/.test(t)) return `${plu(N.at.length, 'cliente ativo', 'clientes ativos')}: ${plu(N.pagantes.length, 'paga', 'pagam')} mensalidade e ${plu(N.at.filter(deGraca).length, 'usa', 'usam')} de graça.`;
    return '';
  }

  // ---------- gráficos ----------
  function gMeses(N, cl = '') {
    const W = 640, H = 210, b = 26, mx = Math.max(1, ...N.porMes.map(y => Math.max(y.v, y.p))), n = N.porMes.length, pw = W / n, bw = Math.min(24, pw * .5), y = v => H - b - v / mx * (H - b - 24), top = N.porMes.reduce((a, c, i) => c.v > N.porMes[a].v ? i : a, 0);
    return `<svg class="cb-g ${cl}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Recebido e cobrado por mês">${[.5, 1].map(k => `<line class="gr" x1="0" x2="${W}" y1="${y(mx * k)}" y2="${y(mx * k)}"/>`).join('')}<line class="ei" x1="0" x2="${W}" y1="${H - b}" y2="${H - b}"/>
      ${N.porMes.map((c, i) => { const X = i * pw + pw / 2, h = H - b - y(c.v), r = Math.min(4, h); return `<g class="gp ${!cl && G.sel === i ? 'on' : ''}" data-act="cbMes" data-i="${i}">${c.v ? `<path class="ba" style="animation-delay:${i * 45}ms" d="M${X - bw / 2} ${H - b}V${y(c.v) + r}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}V${H - b}z"/>` : ''}${c.p ? `<line class="al" x1="${X - bw / 2 - 5}" x2="${X + bw / 2 + 5}" y1="${y(c.p)}" y2="${y(c.p)}"/>` : ''}${(i === n - 1 || i === top) && c.v ? `<text class="nu" x="${X}" y="${Math.min(y(c.v), c.p ? y(c.p) : H) - 8}">${brlK(c.v)}</text>` : ''}<text class="ex" x="${X}" y="${H - 7}">${MES[+c.m.slice(5) - 1]}</text><rect x="${i * pw}" y="0" width="${pw}" height="${H}" fill="transparent"/></g>`; }).join('')}</svg>`;
  }
  // largura = parte do total (não do maior): o grupo maior não parece um tanque cheio
  const pct = (v, t) => { const p = v / (t || 1) * 100; return p && p < 1 ? 'menos de 1%' : Math.round(p) + '%'; };
  const barras = (l, fmt, tot = soma(l.map(e => e[1]))) => { const mx = Math.max(1, tot); return `<div class="cb-bs">${l.map(([t, v, s], i) => `<div class="cb-b"><span>${esc(t)}${s ? ` <small>${esc(s)}</small>` : ''}</span><b>${fmt(v)}</b><i><u style="width:${Math.max(v ? 1.5 : 0, v / mx * 100)}%;animation-delay:${i * 50}ms"></u></i></div>`).join('')}</div>`; };
  function mapa() {
    const v = G.v, l = (v?.uso || []).map(u => ({ ...u, t: soma(u.d.slice(7)) })).sort((a, b) => b.t - a.t); if (!l.length) return `<p class="mut">${G.lendo ? 'Contando o uso…' : navigator.onLine ? 'Nenhuma loja com uso para contar ainda.' : 'Sem internet para contar o uso agora.'}</p>`;
    const dd = v.dias, dt = d => `${d.slice(8)}/${d.slice(5, 7)}`;
    return `<div class="cb-mp">${l.map(u => { const mx = Math.max(1, ...u.d.map(n => n || 0)); return `<div class="cb-ml"><span><b>${esc(u.nome)}</b><small>${num(u.t)} ${u.un} em 7 dias</small></span><div>${u.d.map((n, i) => `<button class="q${n == null ? 'x' : !n ? 0 : Math.ceil(n / mx * 4)}" data-act="cbDia" data-t="${esc(`${u.nome}, ${dt(dd[i])}: ${n == null ? 'não deu para contar' : num(n) + ' ' + u.un}`)}" aria-label="${dt(dd[i])}: ${n ?? 'sem leitura'}" title="${dt(dd[i])}: ${n ?? 'sem leitura'}"></button>`).join('')}</div></div>`; }).join('')}</div>
      <p class="cb-lei" id="cbDia" role="status">${esc(G.dia || 'Toque num quadrado para ver o dia.')}</p><div class="cb-esc"><span>${dt(dd[0])} a ${dt(dd[13])}</span><span>menos ${[0, 1, 2, 3, 4].map(k => `<i class="q${k}"></i>`).join('')} mais</span></div>`;
  }
  const semPagar = N => { const g = N.at.filter(deGraca).length, o = N.at.length - N.pagantes.length - g, l = [g && `De graça: ${plu(g, 'cliente', 'clientes')}`, o && `Sem mensalidade em dinheiro: ${plu(o, 'cliente', 'clientes')}`].filter(Boolean); return l.length ? `<p class="cb-sg">${l.join(' · ')}</p>` : ''; };
  const linhaP = h => { const l = h.slice(-20), mx = Math.max(200, ...l), X = i => i * (88 / Math.max(1, l.length - 1)) + 4, Y = v => 24 - v / mx * 18; return l.length < 2 ? '<svg class="cb-sp" viewBox="0 0 96 28"></svg>' : `<svg class="cb-sp" viewBox="0 0 96 28" aria-hidden="true"><polyline points="${l.map((v, i) => `${X(i)},${v ? Y(v) : 26}`).join(' ')}"/>${l.map((v, i) => v ? '' : `<circle class="mal" cx="${X(i)}" cy="26" r="2"/>`).join('')}<circle cx="${X(l.length - 1)}" cy="${l[l.length - 1] ? Y(l[l.length - 1]) : 26}" r="3"/></svg>`; };
  const rapid = ms => ms < 400 ? 'rápido' : ms < 1200 ? 'normal' : 'lento';
  const linhaApi = a => { const h = G.ping[a.id] || [], u = ult(a), ok = h.filter(Boolean).length; return `<button class="cb-ap" data-act="cbApi" data-id="${esc(a.id)}"><i class="pt ${u == null ? '' : u ? 'ok' : 'mal'}"></i><span><b>${esc(a.n)}</b><small>${u == null ? 'conferindo' : u ? `${num(u)} ms, ${rapid(u)}` : 'sem resposta'}${h.length > 1 ? ` · ${ok} de ${h.length} vezes` : ''}</small></span>${linhaP(h)}</button>`; };

  // ---------- nós em volta do cérebro ----------
  function nos() {
    const N = neg(), us = f => G.v?.dias?.[13] !== hoje() ? 0 : soma((G.v?.uso || []).filter(u => u.fam === f).map(u => u.d[13] || 0)), nv = (S.peds || []).filter(p => p.status === 'novo').length, f = fora().length, ok = apis().filter(a => ult(a) > 0).length, reg = tiposBanco().reduce((t, e) => t + e[1], 0);
    return [
      { t: 'Clientes', v: num(N.at.length), s: 'ativos', f: .35, act: 'data-act="ir" data-v="clientes"' },
      { t: 'Cobranças', v: num(N.ab.length), s: N.atr.length ? plu(N.atr.length, 'atrasada', 'atrasadas') : 'em aberto', f: .3, mal: N.atr.length > 0, act: 'data-act="ir" data-v="cobrancas"' },
      { t: 'Barbearias', v: num((S.bars || []).length), s: `${num(us('Barbearias'))} hoje`, f: .2 + Math.min(1.4, us('Barbearias') / 12), act: 'data-act="cbDesce" data-p="cbUso"' },
      { t: 'Mercados', v: num((S.mercs || []).length), s: `${num(us('Mercadinhos'))} hoje`, f: .2 + Math.min(1.4, us('Mercadinhos') / 25), act: 'data-act="cbDesce" data-p="cbUso"' },
      { t: 'Estúdios', v: num((S.ests || []).length), s: `${num(us('Estúdios'))} hoje`, f: .2 + Math.min(1.4, us('Estúdios') / 12), act: 'data-act="cbDesce" data-p="cbUso"' },
      { t: 'Lanches', v: num(G.v?.pc || 0), s: `${num(us('Pedido Certo'))} hoje`, f: .2 + Math.min(1.4, us('Pedido Certo') / 25), act: 'data-act="cbDesce" data-p="cbUso"' },
      { t: 'Registros', v: reg >= 1e4 ? num(reg / 1000) + ' mil' : num(reg), s: 'no banco', f: .8, act: 'data-act="cbDesce" data-p="cbBanco"' },
      { t: 'APIs', v: ok ? `${ok}/${apis().length}` : '…', s: f ? plu(f, 'fora', 'fora') : ok ? 'no ar' : 'conferindo', f: .7, mal: f > 0, act: 'data-act="cbDesce" data-p="cbApis"' },
    ];
  }
  const htmlNos = () => nos().map((n, i) => `<button class="cb-no n${i} ${n.mal ? 'mal' : ''}" ${n.act}><small>${n.t}</small><b>${n.v}</b><span>${n.s}</span></button>`).join('');
  const quando = () => { if (G.lendo) return 'Contando os registros…'; if (G.erro && !G.v) return 'Não consegui ler os bancos agora'; if (!G.v) return navigator.onLine ? 'Aguardando leitura' : 'Sem internet'; const m = Math.floor((Date.now() - G.v.em) / 60000); return `${demo() ? 'Dados de exemplo' : `Bancos lidos ${m < 1 ? 'agora' : m < 60 ? `há ${m} min` : `há ${Math.floor(m / 60)} h`}`}${G.v.falhas ? ', uma parte não carregou' : ''}`; };

  function corpo() {
    const N = neg(), av = avisos(N), tb = tiposBanco(), tot = tb.reduce((t, e) => t + e[1], 0), A = apis(), ms = G.v?.ms, sl = N.porMes[G.sel ?? N.porMes.length - 1];
    return `<section class="card"><h3>${I.bell} O que ele percebeu</h3>${av.length ? av.slice(0, G.tudo ? 99 : 5).map(a => `<div class="cb-av ${a.k}"><i>${a.k === 'bom' ? I.check : a.k === 'inf' ? I.cash : I.alert}</i><span><b>${esc(a.t)}</b><small>${esc(a.s)}</small></span>${a.b ? `<button class="btn sm" ${a.act}>${a.b}</button>` : ''}</div>`).join('') + (av.length > 5 && !G.tudo ? `<button class="btn ghost full" data-act="cbTudo">Ver mais ${av.length - 5}</button>` : '') : `<div class="vazio">${I.check}<b>Tudo em ordem</b><span>Nada pedindo a sua atenção agora.</span></div>`}</section>
    <section class="card"><h3>${I.cash} Dinheiro por mês</h3>${N.porMes.some(m => m.v || m.p) ? `<p class="cb-lei"><b>${brl(sl.v)}</b> recebidos em ${mesNome(sl.m, 1).toLowerCase()}${sl.p ? `, de ${brl(sl.p)} cobrados` : ''}</p>${gMeses(N)}<div class="cb-leg"><span><i class="s1"></i>Recebido</span><span><i class="s2"></i>Cobrado</span></div>
      <details class="cb-tb"><summary>Ver em tabela</summary><table><tr><th>Mês</th><th>Recebido</th><th>Cobrado</th></tr>${N.porMes.map(m => `<tr><td>${mesNome(m.m)}</td><td>${brl(m.v)}</td><td>${brl(m.p)}</td></tr>`).join('')}</table></details>` : '<p class="mut">Quando entrar a primeira mensalidade, o gráfico aparece aqui.</p>'}</section>
    <section class="card" id="cbUso"><h3>${I.grid} Uso dos sistemas</h3>${mapa()}</section>
    <section class="card"><h3>${I.users} Mensalidade por sistema</h3>${N.sis.length ? barras(N.sis.map(([k, o]) => [k, o.v, plu(o.n, 'cliente', 'clientes')]), brl) : '<p class="mut">Nenhum cliente pagando mensalidade ainda.</p>'}${semPagar(N)}</section>
    ${cardUso()}
    <section class="card" id="cbBanco"><h3>${I.copy} Bancos de dados</h3><p class="cb-lei"><b>${num(tot)}</b> registros${ms ? `. O banco respondeu em ${num(ms)} ms, ${rapid(ms)}` : ''}</p>${barras(tb.slice(0, 8).map(([k, v]) => [ROT[k] || k, v, pct(v, tot) + ' dos registros']), num, tot)}${tb.length > 8 ? `<p class="mut sm-t">E mais ${num(tb.slice(8).reduce((t, e) => t + e[1], 0))} em outros grupos.</p>` : ''}</section>
    <section class="card" id="cbApis"><h3>${I.alert.replace('M12 3l10 18H2z', 'M3 12h4l3-8 4 16 3-8h4').replace('<path d="M12 10v5M12 18v.01"/>', '')} APIs e endereços</h3>${A.map(linhaApi).join('')}<p class="mut sm-t">Confere sozinho a cada minuto, com esta tela aberta.</p></section>
    <details class="card so-demo dm-d"><summary>De onde vem cada número</summary><p class="mut">Clientes e cobranças vêm do painel. Nos sistemas dos clientes o cérebro só conta registros por dia: não abre nome, telefone nem valor. Marmoraria e ateliê são fechados para a HR Smart, então ele sabe que existem, mas não conta o que há dentro. O Pedido Certo tem banco próprio: o servidor dele manda só as quantidades. Os tons do uso comparam cada loja com ela mesma.</p></details>`;
  }
  function tela() {
    clearInterval(G.timer); G.pal?.fim(); G.pal = null; G.ping = demo() ? pingEx() : pega('hr_cerebro_ping', {});
    setTimeout(monta, 0);
    return `${topo('Cérebro', 'Tudo da HR Smart num lugar só', `<button class="btn" data-act="cbLer" aria-label="Ler de novo">${VOLTA}<span class="hm">Ler agora</span></button>`)}
    <div id="cerebro"><section class="cb-pl"><canvas id="cbCv" aria-hidden="true"></canvas><p class="cb-st"><i></i><span id="cbQ">${quando()}</span></p><button class="cb-ci" data-act="cbCinema">${PLAY}Modo cinema</button><div class="cb-nos" id="cbNos">${htmlNos()}</div></section>
    <form class="cb-pg" id="cbF"><input id="cbP" maxlength="120" placeholder="Pergunte ao cérebro" aria-label="Pergunte ao cérebro" autocomplete="off" value="${esc(G.per)}"><button class="btn pri" aria-label="Perguntar">${I.r}</button></form>
    <div class="cb-ch">${PERG.map(p => `<button data-act="cbPerg" data-q="${esc(p)}">${esc(p)}</button>`).join('')}</div><div id="cbR" role="status">${resposta()}</div><div class="cb-gr" id="cbC">${corpo()}</div></div>`;
  }
  const VOLTA = '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.300 6.300M20 5v6h-6"/></svg>', PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', PAUSA = '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>';
  const resposta = () => G.resp == null ? '' : `<div class="cb-re"><i>${ICO}</i><p>${esc(G.resp)}</p></div>`;
  function monta() {
    const cv = $('#cbCv'); if (!cv) return; checarLinks?.(S.clientes.filter(c => (c.links || []).length));
    let cache = null, em = 0; const pos = () => { if (cache && performance.now() - em < 700) return cache; const b = cv.getBoundingClientRect(), n = nos(); em = performance.now(); return cache = [...document.querySelectorAll('#cbNos .cb-no')].map((el, i) => { const r = el.getBoundingClientRect(), largo = b.width > 700; return { x: largo ? (i < 4 ? r.right : r.left) - b.left : r.left + r.width / 2 - b.left, y: largo ? r.top + r.height / 2 - b.top : r.top - b.top, f: n[i].f, mal: n[i].mal }; }); };
    G.pal = palco(cv, { fios: pos, centro: (w, h) => w > 700 ? { x: w / 2, y: h * .5, r: Math.min(h * .4, w * .2) } : { x: w / 2, y: 158, r: Math.min(136, w * .35) }, nasce: !G.nasceu }); G.nasceu = 1;
    $('#cbF').addEventListener('submit', e => { e.preventDefault(); pergunta($('#cbP').value); $('#cbP').blur(); });
    ler(); pinga(); lerUso(); G.timer = setInterval(() => { if (!$('#cerebro')) return clearInterval(G.timer); if (!document.hidden) { pinga(); ler(); lerUso(); } }, 60e3);
  }
  const novo = (el, h) => { if (el && el._h !== h) { el._h = h; el.innerHTML = h; } };
  // o painel redesenha a tela sozinho; aqui só troca o que mudou, sem reiniciar a animação nem fechar a tabela
  function atualiza() { if (!$('#cerebro')) return; const ab = !!$('.cb-tb')?.open, ex = !!$('#cbC .dm-d')?.open; novo($('#cbNos'), htmlNos()); novo($('#cbC'), corpo()); $('#cbC').classList.add('jafoi'); if (ab && $('.cb-tb')) $('.cb-tb').open = true; if (ex) $('#cbC .dm-d').open = true; $('#cbQ').textContent = quando(); $('.cb-st')?.classList.toggle('le', !!G.lendo); }
  function pergunta(q) { q = q.trim(); if (!q) return; G.per = q; $('#cbP').value = q; G.resp = responde(q) || 'Ainda não sei responder isso. Pergunte de mensalidade, atraso, uso, testes, pedidos, bancos ou APIs.'; $('#cbR').innerHTML = resposta(); }

  ACT.cbLer = () => { if (!demo() && !navigator.onLine) return toast('Sem internet para ler agora', 'erro'); if (G.v) G.v = { ...G.v, em: 0 }; ler(1); pinga(); G.usoEm = 0; lerUso(); };
  ACT.cbPerg = el => pergunta(el.dataset.q); ACT.cbTudo = () => { G.tudo = 1; atualiza(); };
  ACT.cbMes = el => { G.sel = +el.dataset.i; atualiza(); };
  ACT.cbDia = el => { G.dia = el.dataset.t; $('#cbDia').textContent = G.dia; document.querySelectorAll('.cb-ml .on').forEach(b => b.classList.remove('on')); el.classList.add('on'); };
  ACT.cbDesce = el => document.getElementById(el.dataset.p)?.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth', block: 'start' });
  ACT.cbApi = el => { const a = apis().find(y => y.id === el.dataset.id); if (!a) return; const h = G.ping[a.id] || [], b = h.filter(Boolean), u = ult(a);
    sheet(`${shTop(esc(a.n), esc(a.d))}<div class="ml-l"><li><span>Agora</span><b>${u == null ? 'Conferindo' : u ? `Respondeu em ${num(u)} ms` : 'Sem resposta'}</b></li><li><span>Média</span><b>${b.length ? num(b.reduce((t, n) => t + n, 0) / b.length) + ' ms' : 'Sem medida'}</b></li><li><span>Respondeu</span><b>${b.length} de ${h.length} vezes</b></li><li class="fa"><span>O que é conferido</span><b>${a.j ? 'Se responde e sem erro' : 'Só se responde'}</b></li></div><a class="btn full" target="_blank" rel="noopener" href="${esc(a.u)}">Abrir o endereço</a>`); };

  // ---------- modo cinema ----------
  function cenas() {
    const N = neg(), us = (G.v?.uso || []).map(u => [u.nome, soma(u.d.slice(7)), u.un]).sort((a, b) => b[1] - a[1]), tb = tiposBanco(), A = apis(), ok = A.filter(a => ult(a) > 0), av = avisos(N).filter(a => a.p < 4), md = ok.length ? ok.reduce((t, a) => t + ult(a), 0) / ok.length : 0;
    return [
      { t: 'Entra por mês', n: N.mrr, f: brl, s: `${plu(N.at.length, 'cliente ativo', 'clientes ativos')}, ${plu(N.pagantes.length, 'pagante', 'pagantes')}`, a: .75, z: 1 },
      { t: `Recebido em ${mesNome(N.m, 1).toLowerCase()}`, n: N.rec, f: brl, s: N.falta ? `Se todos pagarem, fecha em ${brl(N.rec + N.falta)}` : 'Nada mais a receber este mês', g: gMeses(N, 'esc'), a: 2.1, z: .9 },
      { t: 'Movimento nos sistemas em 7 dias', n: us.reduce((t, u) => t + u[1], 0), f: num, s: us.length ? 'Agendamentos, vendas e horários somados' : 'Nenhuma leitura ainda', g: barras(us.slice(0, 4), num, soma(us.map(u => u[1]))), a: 3.5, z: 1.05 },
      { t: 'Registros nos bancos', n: tb.reduce((t, e) => t + e[1], 0), f: num, s: G.v?.ms ? `Banco respondendo em ${num(G.v.ms)} ms` : '', g: barras(tb.slice(0, 4).map(([k, v]) => [ROT[k] || k, v, pct(v, soma(tb.map(e => e[1])))]), num, soma(tb.map(e => e[1]))), a: 4.9, z: .95 },
      ...(usoOk() ? [{ t: 'Limite grátis do banco usado hoje', n: Math.max(...['l', 'g', 'x', 'b'].map(k => up(usoOk(), k) || 0)), f: v => Math.floor(v) + '%', s: 'A medida mais alta entre leituras, gravações, exclusões e espaço', a: 5.5, z: 1.05 }] : []),
      { t: 'APIs e endereços no ar', n: ok.length, f: v => `${num(v)} de ${A.length}`, s: md ? `Resposta média de ${num(md)} ms` : 'Conferindo', a: 6.2, z: 1.1 },
      { t: 'Pedem a sua atenção', n: av.length, f: num, s: av.length ? '' : 'Tudo em ordem', g: av.length ? `<ul>${av.slice(0, 4).map(a => `<li>${esc(a.t)}</li>`).join('')}</ul>` : '', a: 7.1, z: 1 },
    ];
  }
  const sobe = (el, n, f, ms = 1300) => { if (calmo()) return el.textContent = f(n); const t0 = performance.now(), q = t => { if (!el.isConnected) return; const k = Math.min(1, (t - t0) / ms); el.textContent = k < 1 ? f(n * (1 - (1 - k) ** 4)) : f(n); if (k < 1) requestAnimationFrame(q); }; requestAnimationFrame(q); };
  ACT.cbCinema = async () => {
    if ($('#cbCine')) return; const C = cenas(), d = document.createElement('div'), volta = document.activeElement; d.id = 'cbCine'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Modo cinema');
    d.innerHTML = `<canvas></canvas><div class="cx"></div><div class="tr">${C.map(() => '<i><u></u></i>').join('')}</div><div class="ct"><button data-c="ant" aria-label="Voltar">${I.l}</button><button data-c="pau" aria-label="Pausar">${PAUSA}</button><button data-c="pro" aria-label="Próxima">${I.r}</button><button data-c="fim" aria-label="Fechar">${I.x}</button></div>`;
    document.body.append(d); document.documentElement.style.overflow = 'hidden'; d.requestFullscreen?.().catch(() => { });
    const P = palco(d.querySelector('canvas'), { centro: (w, h) => w > 800 && w > h ? { x: w * .3, y: h * .5, r: Math.min(h * .36, w * .2) } : { x: w / 2, y: h * .27, r: Math.min(w * .36, h * .19) } }), dur = 6500; let i = -1, t = 0, par = calmo(), ant = 0, raf = 0;
    const vai = k => { i = Math.max(0, Math.min(C.length - 1, k)); t = 0; const c = C[i], x = d.querySelector('.cx'); x.innerHTML = `<div class="ce"><small>${esc(c.t)}</small><b></b><p>${esc(c.s)}</p>${c.g ? `<div class="gf">${c.g}</div>` : ''}</div>`; x.querySelectorAll('[data-act]').forEach(e => e.removeAttribute('data-act')); sobe(x.querySelector('b'), c.n, c.f); P.gira(c.a, c.z); pinta(); };
    const pinta = () => { d.querySelectorAll('.tr u').forEach((u, k) => u.style.transform = `scaleX(${k < i ? 1 : k > i ? 0 : Math.min(1, t / dur)})`); const b = d.querySelector('[data-c=pau]'), a = i === C.length - 1 && t >= dur, k = a ? 'Rever' : par ? 'Continuar' : 'Pausar'; if (b.getAttribute('aria-label') !== k) { b.setAttribute('aria-label', k); b.innerHTML = a ? VOLTA : par ? PLAY : PAUSA; } };
    const anda = q => { if (!d.isConnected) return; const dt = Math.min(100, q - (ant || q)); ant = q; if (!par && !document.hidden) { t += dt; if (t >= dur && i < C.length - 1) vai(i + 1); } pinta(); raf = requestAnimationFrame(anda); };
    const fim = () => { cancelAnimationFrame(raf); P.fim(); removeEventListener('keydown', tecla); document.removeEventListener('fullscreenchange', saiu); d.remove(); document.documentElement.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); volta?.focus?.(); };
    const faz = k => k === 'fim' ? fim() : k === 'ant' ? vai(i - 1) : k === 'pro' ? vai(i + 1) : i === C.length - 1 && t >= dur ? (par = false, vai(0)) : (par = !par, pinta());
    const tecla = e => { const k = { Escape: 'fim', ArrowLeft: 'ant', ArrowRight: 'pro', ' ': 'pau' }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); faz(k); } }; let cheia = false; const saiu = () => { if (document.fullscreenElement) cheia = true; else if (cheia) fim(); };
    d.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { e.stopPropagation(); faz(b.dataset.c); } }); addEventListener('keydown', tecla); document.addEventListener('fullscreenchange', saiu);
    vai(0); raf = requestAnimationFrame(anda); d.querySelector('[data-c=pau]').focus({ preventScroll: true });
  };

  // ---------- entrada no Início (celular) ----------
  const bloco = () => { const n = S.clientes.length ? avisos(neg()).filter(a => a.p < 4).length : 0; return `<button class="card cb-en" data-act="ir" data-v="cerebro"><i>${ICO}</i><span><b>Cérebro</b><small>${n ? plu(n, 'coisa pede', 'coisas pedem') + ' atenção' : 'Bancos, APIs e gráficos ao vivo'}</small></span>${I.r}</button>`; };

  // ---------- exemplo (?demo) ----------
  function exemplo() { const d = dias14(), f = (a, z) => d.map((x, i) => new Date(x + 'T12:00').getDay() ? Math.max(0, Math.round((a + (z - a) * i / 13) * (.75 + ((i * 7) % 5) / 9))) : 0); return { em: Date.now(), lojas: lojas().length, dias: d, ms: 142, falhas: 0, contas: 0, pc: 1, tipos: { agendamentos: 2184, clientes: 731, vendas: 1406, produtos: 212, acessos: 9, catalogo_ean: 388 }, uso: [{ id: 'barbearia-modelo', nome: 'Barbearia Modelo', fam: 'Barbearias', un: 'agendamentos', d: f(11, 19) }, { id: 'studio-ana', nome: 'Studio Ana Nails', fam: 'Barbearias', un: 'agendamentos', d: f(13, 1) }, { id: 'barbearia-do-ze', nome: 'Barbearia do Zé', fam: 'Barbearias', un: 'agendamentos', d: d.map((_, i) => i < 4 ? 5 - i : 0) }, { id: 'lanche-exemplo', nome: 'Lanche Exemplo', fam: 'Pedido Certo', un: 'vendas', d: f(18, 26) }] }; }
  const usoEx = () => { const H = Date.now(), d = Array.from({ length: 29 }, (_, i) => { const w = new Date(H - (29 - i) * 864e5), f = w.getDay() ? 1 : .3, c = 9000 + i * 1050 + (i * 37 % 11) * 420; return { d: addDays(hoje(), i - 29), l: Math.round(c * f), g: Math.round(c * .11 * f), x: Math.round(c * .01 * f) }; }); d[24].l = 43100; return { em: H, zero: H - 6e7, volta: H + 2e7, lim: { l: 50000, g: 20000, x: 20000, b: 1073741824 }, hoje: { l: 31240, g: 3410, x: 122, b: 41943040 }, dias: d }; };
  const pingEx = () => Object.fromEntries(APIS.map((a, k) => [a.id, Array.from({ length: 20 }, (_, i) => 90 + k * 55 + ((i * 37 + k * 11) % 60))]));
  if (demo()) G.ping = pingEx(); else { G.v = pega('hr_cerebro', null); G.ping = pega('hr_cerebro_ping', {}); }
  return { tela, atualiza, bloco, ICO };
}
