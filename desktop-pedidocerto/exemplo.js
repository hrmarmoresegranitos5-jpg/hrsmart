/* Noite de exemplo do programa feito para uma loja (lojas.js): enche o sistema com mesas, pedidos, vendas e clientes inventados para apresentar.
   Só existe no programa do Windows e nas lojas <código>-treino da internet. Tudo aqui é apagado em "Usar de verdade": o servidor guarda uma cópia e a loja nasce limpa. */
(function () {
  'use strict';
  const MINUTO = 6e4, DIA_ = 864e5, HORA = 36e5;
  // o que sai mais num bar (peso no sorteio): caneca vende muito mais que garrafa de uísque
  const PESO = { 'ba-caneca': 26, 'ba-copo': 14, 'ba-hei330': 9, 'ba-hei600': 9, 'ba-spaten': 7, 'ba-stella': 4, 'ba-brahma': 9, 'ba-amstel': 5, 'ba-gintonica': 4, 'ba-gintrop': 4, 'ba-azul': 4, 'ba-mule': 4, 'ba-caip': 7, 'ba-cmar': 4, 'ba-cmor': 5, 'ba-negroni': 2, 'ba-csol': 6, 'ba-megab': 3, 'ba-batata': 9, 'ba-pastel': 6, 'ba-kibe': 5, 'ba-frango': 6, 'ba-queijo': 5, 'ba-epic': 5, 'ba-ealc': 6, 'ba-efra': 5, 'ba-lata': 8, 'ba-agua': 8, 'ba-slar': 3, 'ba-redbull': 3, 'ba-oldpar': .15, 'ba-red': .2, 'ba-vcas': .3 };
  const rnd = n => Math.floor(Math.random() * n), P = id => S.produtos.find(p => p.id === id);
  const urna = () => { const l = []; for (const [id, w] of Object.entries(PESO)) { const p = P(id); if (p) l.push([p, w]); } const t = l.reduce((a, x) => a + x[1], 0); return () => { let r = Math.random() * t; for (const [p, w] of l) if ((r -= w) <= 0) return p; return l[0][0]; }; };
  const linha = (id, q, quem, st, op) => ({ ...montaItem(P(id), q, { op: op || [] }), ...(quem ? { quem } : {}), status: st || 'novo' });

  function vendas() {
    const sorteia = urna(), fs = ['Pix', 'Pix', 'Pix', 'Cartão', 'Cartão', 'Dinheiro'], t = Date.now(), gs = S.garcons.map(g => g.nome), l = [];
    const uma = em => {
      const m = new Map(); for (let k = 0, n = 2 + rnd(4); k < n; k++) { const p = sorteia(); m.set(p, (m.get(p) || 0) + (p.preco < 16 && Math.random() < .5 ? 2 : 1)); }
      const itens = [...m].map(([p, q]) => ({ nome: p.nome, qtd: q, valor: p.preco * q, opc: '' })), sub = itens.reduce((a, i) => a + i.valor, 0), serv = Math.round(sub * S.loja.taxa) / 100, total = Math.round((sub + serv) * 100) / 100;
      l.push({ id: 'ex' + l.length + uid(), demo: 1, tipo: 'mesa', ref: 'Mesa ' + (1 + rnd(12)), em, sub, serv, taxa: 0, total, garcom: gs[rnd(gs.length)] || '', entregador: '', nota: Math.random() < .3 ? (Math.random() < .8 ? 5 : 4) : 0, itens, formas: [(f => ({ forma: f, valor: total, ...(f === 'Cartão' ? { tipo: Math.random() < .5 ? 'Débito' : 'Crédito', parcelas: 1 } : {}) }))(fs[rnd(fs.length)])] });
    };
    for (let d = 29; d >= 1; d--) { const dow = new Date(ini(d)).getDay(), n = (dow === 5 || dow === 6 ? 34 : dow === 0 ? 24 : 13) + rnd(7); for (let k = 0; k < n; k++) uma(ini(d) + (17 + Math.random() * 6.9) * HORA); }
    // hoje: sempre tem movimento até agora, seja qual for a hora da apresentação; ontem até esta hora, um pouco menos, para a comparação fazer sentido
    const desde = Math.max(ini(0) + 5 * MINUTO, t - 5 * HORA), n = 24; for (let k = 0; k < n; k++) uma(desde + Math.random() * (t - desde - 2 * MINUTO)); for (let k = 0; k < n - 4; k++) uma(desde - DIA_ + Math.random() * (t - desde - 2 * MINUTO));
    return l.sort((a, b) => a.em - b.em);
  }

  function noite() {
    const L = S.loja, t = Date.now(), dia = d => { const x = new Date(PCBar.noite() + 'T12:00'); x.setDate(x.getDate() + d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
    Object.assign(L, { respeitarHorario: false, pausado: false, minimo: 0, whats: L.whats || '', pixChave: L.pixChave || '', happy: { dias: [0, 1, 2, 3, 4, 5, 6], ini: '17:00', fim: '19:00' },
      shows: [{ id: 'ex1', d: dia(0), h: '20:00', nome: 'Voz e violão', couvert: 10 }, { id: 'ex2', d: dia(3), h: '21:00', nome: 'Noite do forró', couvert: 15 }] });
    const m = L.modulos = { ...(L.modulos || {}) }; for (const k of ['happy', 'comandas', 'comnum', 'shows', 'qrmesa', 'libcel', 'garrecebe', 'notamesa', 'oferece', 'estoque', 'dinheiro', 'clientes', 'maior18', 'cozcaixa']) m[k] = true; m.calc = m.quente = m.encomendas = m.entregadores = false; L.motoIni = 1;
    [['ba-caneca', 8], ['ba-copo', 7], ['ba-caip', 8]].forEach(([id, v]) => { const p = P(id); if (p) p.hh = v; });
    S.entregadores = [{ nome: 'Zé', tel: '' }]; S.mesas = S.mesas.filter(x => !x.cmd); S.mesas.forEach(x => { x.status = 'livre'; x.abertaEm = 0; x.garcom = ''; x.serv = true; delete x.couv; delete x.contaEm; });
    Object.assign(S, { pedidos: [], pagamentos: [], chamados: [], registro: [], espera: [], fones: [], rascunhos: {}, vendas: vendas(), clientes: {} });
    let id = 4100; const abre = (n, min, gar, origem, itens) => {
      const x = S.mesas.find(q => q.n === n); if (x.status === 'livre') Object.assign(x, { status: 'aberta', abertaEm: t - (min + 9) * MINUTO, garcom: gar });
      const p = { id: id += 7, ex: 1, tipo: 'mesa', mesa: n, origem, em: t - min * MINUTO, ...(itens.some(i => i.status !== 'novo') ? { aceito: t - (min - 1) * MINUTO } : {}), itens }; try { marcaPrevisao(p); } catch (e) { } S.pedidos.push(p);
    };
    abre(2, 31, 'João', 'garçom João', [linha('ba-hei600', 3, '', 'entregue'), linha('ba-csol', 1, '', 'entregue', ['Pequena'])]);
    abre(3, 9, 'Ana', 'garçom Ana', [linha('ba-ealc', 2, 'Caio', 'preparo'), linha('ba-lata', 2, 'Caio', 'entregue')]);
    abre(5, 28, 'Ana', 'cliente', [linha('ba-caneca', 2, 'Bia', 'entregue', ['400 ml']), linha('ba-cmor', 1, 'Beto', 'entregue'), linha('ba-batata', 1, 'Beto', 'entregue', ['G (400 g)'])]);
    abre(6, 2, 'João', 'cliente', [linha('ba-kibe', 1, 'Duda'), linha('ba-caneca', 2, 'Duda')]);
    abre(8, 13, 'João', 'cliente', [linha('ba-azul', 1, 'Lia', 'preparo'), linha('ba-megab', 1, 'Lia', 'preparo')]);
    abre(9, 6, 'Ana', 'garçom Ana', [linha('ba-pastel', 1, '', 'pronto'), linha('ba-copo', 2, '', 'entregue')]);
    abre(11, 1, 'Ana', 'cliente', [linha('ba-copo', 3, 'Neto'), linha('ba-queijo', 1, 'Neto')]);
    abre(12, 46, 'João', 'garçom João', [linha('ba-spaten', 4, '', 'entregue'), linha('ba-frango', 1, '', 'entregue')]); S.mesas.find(x => x.n === 12).status = 'conta';
    for (const [n, nc] of [[14, 'Marcos'], [22, '']]) S.mesas.push({ n: 1000 + n, cmd: 1, ...(nc ? { nc } : {}), codigo: novoCodigo(), status: 'livre', abertaEm: 0, garcom: '', serv: true });   // comanda avulsa (numero.js)
    abre(1014, 17, 'Ana', 'garçom Ana', [linha('ba-hei330', 2, '', 'entregue'), linha('ba-frango', 1, '', 'entregue')]);
    abre(1022, 8, 'João', 'garçom João', [linha('ba-caip', 2, '', 'entregue')]);
    S.chamados.push({ id: 'exc1', mesa: 2, tipo: 'garcom', em: t - MINUTO, ok: false });
    S.pedidos.push({ id: id += 7, ex: 1, tipo: 'delivery', modo: 'retirada', em: t - 11 * MINUTO, aceito: t - 10 * MINUTO, origem: 'cardápio online', agendado: false, cliente: { nome: 'Rafael (exemplo)', tel: '74900000002' }, taxa: 0, desc: 0, pag: 'Pix', pago: true, etapa: 'recebido', itens: [linha('ba-megab', 1, '', 'preparo'), linha('ba-coca', 1, '', 'preparo')] });
    const c = (k, nome, pedidos, pontos, dias) => { S.clientes['7490000000' + k] = { nome, pedidos, pontos, ultimo: t - dias * DIA_, consentimento_em: t - 60 * DIA_, ofertas_em: t - 60 * DIA_ }; };
    c(1, 'Marina (exemplo)', 9, 62, 1); c(2, 'Rafael (exemplo)', 6, 41, 0); c(3, 'Dona Célia (exemplo)', 7, 55, 24); c(4, 'Jonas (exemplo)', 3, 18, 31);
    const est = { 'ba-hei330': 48, 'ba-hei600': 30, 'ba-spaten': 24, 'ba-stella': 5, 'ba-brahma': 72, 'ba-amstel': 60, 'ba-lata': 40, 'ba-coca': 12, 'ba-redbull': 4, 'ba-agua': 50, 'ba-oldpar': 3, 'ba-red': 4 }; S.produtos.forEach(p => { p.estoque = est[p.id] ?? null; p.minimo = p.estoque == null ? 0 : 6; p.esgotado = false; });
    if (window.PCGestao) PCGestao.exemplo(); S.exemplo = 1; S.exemploEm = t; S.mudancas = []; pinEx(); save();
  }

  // o PIN do dono da noite de exemplo é sempre o que está escrito no quadro, mesmo que alguém troque na apresentação
  function pinEx() { delete S.donoH; S.donoPin = PIN_EX; S.exPin = 1; migrarPins(); }
  /* ---------- movimento ao vivo: chega pedido, a cozinha prepara, o garçom leva, a mesa paga. Só mexe no que ele mesmo criou (ex: 1): o que a pessoa lança na apresentação fica esperando por ela ---------- */
  const EU = Math.random().toString(36).slice(2), PASSO = 4000, SEG = 1000;
  let parado = false, mexeu = Date.now(), passo = 0, frase = 'Movimento ao vivo';
  const sorte = l => l[rnd(l.length)], vivo = i => i.status !== 'cancelado', qts = p => p.itens.map(i => i.qtd + 'x ' + i.nome).join(', ');
  const soEx = m => { const l = pedidosMesa(m); return l.length > 0 && l.every(p => p.ex); };
  function pedidoNovo(t) {
    const cz = S.produtos.filter(p => p.setor !== 'bar' && PESO[p.id]), sorteia = urna(), its = [], poe = p => { if (p && !its.some(i => i.pid === p.id)) its.push(linha(p.id, p.setor === 'bar' && Math.random() < .5 ? 2 : 1)); };
    poe(sorte(cz)); poe(sorteia()); if (Math.random() < .4) poe(sorteia());
    const id = Math.max(4100, ...S.pedidos.filter(p => p.ex).map(p => p.id)) + 7, base = { id, ex: 1, em: t, itens: its };
    if (Math.random() < .15 && !S.pedidos.some(p => p.ex && p.tipo === 'delivery' && !p.fechado)) {
      const nome = sorte(['Rafael', 'Camila', 'Seu Nelson', 'Patrícia']) + ' (exemplo)'; S.pedidos.push({ ...base, tipo: 'delivery', modo: 'retirada', origem: 'cardápio online', agendado: false, cliente: { nome, tel: '74900000002' }, taxa: 0, desc: 0, pag: 'Pix', pago: true, etapa: 'recebido' }); return `${nome.replace(' (exemplo)', '')} pediu para retirar`;
    }
    const l = S.mesas.filter(m => !m.cmd && !m.teste), livres = l.filter(m => m.status === 'livre'), dele = l.filter(m => m.status === 'aberta' && soEx(m) && pedidosMesa(m).length < 4), usa = l.length - livres.length, m = livres.length && (usa < 8 || !dele.length || usa < 11 && Math.random() < .4) ? sorte(livres) : sorte(dele); if (!m) return '';
    if (m.status === 'livre') Object.assign(m, { status: 'aberta', abertaEm: t, garcom: (sorte(S.garcons) || {}).nome || '', serv: true });
    const quem = Math.random() < .55 ? sorte(['Bia', 'Caio', 'Duda', 'Neto', 'Lia', 'Beto']) : ''; if (quem) its.forEach(i => { i.quem = quem; });
    const p = { ...base, tipo: 'mesa', mesa: m.n, origem: quem ? 'cliente' : 'garçom ' + m.garcom }; try { marcaPrevisao(p); } catch (e) { } S.pedidos.push(p); return `${mn(m.n)}: ${qts(p)}`;
  }
  function anda(t) {   // um passo da cozinha: o mais adiantado primeiro
    const l = S.pedidos.filter(p => p.ex && !p.fechado).sort((a, b) => a.em - b.em), muda = (p, de, para) => p.itens.forEach(i => { if (i.status === de) { regItem(i, para); i.status = para; } }), ond = p => p.tipo === 'mesa' ? mn(p.mesa) : 'Retirada';
    for (const p of l) if (p.itens.some(i => i.status === 'pronto') && !p.itens.some(i => i.status === 'novo' || i.status === 'preparo') && t - Math.max(...p.itens.map(i => i.prontoEm || 0)) > 14 * SEG && (p.tipo !== 'mesa' || p.itens.every(i => i.status !== 'pronto' || i.exv && t - (i.levaEm || 0) > 9 * SEG || t - (i.levaEm || i.prontoEm || 0) > 90 * SEG))) {
      if (p.tipo === 'mesa') { const g = p.itens.map(i => i.leva).find(Boolean); muda(p, 'pronto', 'entregue'); return g ? `${g} entregou na ${ond(p)}` : `${ond(p)}: pedido entregue`; }
      p.itens.forEach(i => { if (vivo(i)) i.status = 'entregue'; }); p.etapa = 'entregue'; p.fechado = true; vende('vd' + p.id + 't' + p.em, 'delivery', '#' + p.id + ' ' + p.cliente.nome, t, [p], pedTotal(p), 0, totDel(p), '', p.pag); return 'Retirada entregue';
    }
    const fz = l.filter(p => p.itens.some(i => i.status === 'preparo')); for (const p of fz) p.itens.forEach(i => { if (i.status === 'preparo' && !i.iniEm) i.iniEm = t; });
    if (passo % 2 && fz.length > 1) { const p = fz.find(p => t - Math.max(...p.itens.map(i => i.iniEm || 0)) > 24 * SEG); if (p) { muda(p, 'preparo', 'pronto'); regPronto(p); return `${ond(p)}: saiu da cozinha`; } }
    const n = l.find(p => p.itens.some(i => i.status === 'novo') && t - p.em > 10 * SEG); if (n) { n.aceito = n.aceito || t; muda(n, 'novo', 'preparo'); return `${ond(n)}: a cozinha começou`; }
    return '';
  }
  function vende(id, tipo, ref, t, peds, sub, serv, total, garcom, forma, couv) {
    S.vendas.push({ id, demo: 1, tipo, ref, em: t, sub, serv, ...(couv ? { couv } : {}), taxa: 0, total, garcom, entregador: '', nota: Math.random() < .4 ? (Math.random() < .8 ? 5 : 4) : 0, itens: peds.flatMap(p => p.itens.filter(vivo).map(i => ({ nome: i.nome, qtd: i.qtd, valor: itemTotal(i), opc: '' }))), formas: [{ forma, valor: total }] });
  }
  function paga(t) {
    const m = S.mesas.find(m => !m.cmd && m.status === 'conta' && soEx(m) && !pagsMesa(m).length && t - (m.contaEm || 0) > 16 * SEG); if (!m) return '';
    const c = conta(m), peds = pedidosMesa(m), forma = sorte(['Pix', 'Pix', 'Cartão', 'Cartão', 'Dinheiro']); vende('v' + m.n + 't' + m.abertaEm, 'mesa', mn(m.n), t, peds, c.sub, c.serv, c.total, m.garcom, forma, c.couv);
    peds.forEach(p => { p.fechado = true; }); S.chamados.forEach(x => { if (x.mesa === m.n) x.ok = true; }); Object.assign(m, { status: 'livre', abertaEm: 0, garcom: '', serv: true }); delete m.couv; delete m.contaEm; return `${mn(m.n)} pagou ${brl(c.total)} no ${forma}`;
  }
  function pedeConta(t) {
    const l = S.mesas.filter(m => !m.cmd && m.status !== 'livre'); if (l.length < 8 || l.some(m => m.status === 'conta' && soEx(m))) return '';
    const m = l.filter(m => m.status === 'aberta' && soEx(m) && pedidosMesa(m).every(p => p.itens.every(i => i.status === 'entregue' || !vivo(i)))).sort((a, b) => a.abertaEm - b.abertaEm)[0]; if (!m) return ''; m.status = 'conta'; m.contaEm = t; return `${mn(m.n)} pediu a conta`;
  }
  function chama(t) {
    S.chamados = S.chamados.filter(c => !(c.ex && c.ok && t - c.em > 2 * MINUTO)); const a = S.chamados.find(c => !c.ok && c.id === 'exc1' && !c.por && t - c.em > 40 * SEG); if (a) { a.ok = true; return ''; }
    if (S.chamados.some(c => !c.ok && c.ex)) return ''; const m = sorte(S.mesas.filter(m => !m.cmd && m.status === 'aberta' && soEx(m))); if (!m) return ''; S.chamados.push({ id: 'ex' + t, ex: 1, mesa: m.n, tipo: 'garcom', em: t, ok: false }); return `${mn(m.n)} chamou o garçom`;
  }
  // o garçom toca em "Tô indo" antes de atender ou levar; se a pessoa tocou no lugar dele, o exemplo espera por ela
  const nomeG = p => S.garcons.some(g => g.nome === p) ? p : (sorte(S.garcons) || {}).nome || '';
  function garcons(t) {
    for (const c of S.chamados) if (!c.ok && c.ex && !c.por && t - c.em > 9 * SEG) { const m = mesaByN(c.mesa); c.por = nomeG(m && m.garcom); c.indo = t; c.exv = 1; return `${c.por} está indo à ${mn(c.mesa)}`; } else if (!c.ok && c.ex && c.exv && t - c.indo > 12 * SEG) { c.ok = true; c.fim = t; return `${c.por} atendeu a ${mn(c.mesa)}`; }
    for (const p of S.pedidos) if (p.ex && p.tipo === 'mesa' && !p.fechado) { const l = p.itens.filter(i => i.status === 'pronto' && !i.leva); if (l.length && !p.itens.some(i => i.status === 'novo' || i.status === 'preparo') && t - Math.max(...l.map(i => i.prontoEm || 0)) > 8 * SEG) { const m = mesaByN(p.mesa), g = nomeG(m && m.garcom); l.forEach(i => { i.leva = g; i.levaEm = t; i.exv = 1; }); return `${g} está levando o pedido da ${mn(p.mesa)}`; } }
    return '';
  }
  function vivoPasso() {
    const t = Date.now(); if (S.ens) return diz('Parado durante o ensaio'); if (parado || document.hidden || pcIndo || NUV && PCNuvem.espera() || !S.exemploEm) return;
    if (t - mexeu > 30 * MINUTO) return diz('Parado. Mexa no mouse para continuar');   // esquecido aberto: não fica gastando internet
    if (S.exVivo && S.exVivo.q !== EU && t - S.exVivo.em < 15 * SEG && t >= S.exVivo.em) return diz('Movimento ao vivo no outro aparelho');   // dois aparelhos do dono abertos: só um faz o movimento
    if (t - S.exemploEm > 8 * HORA) return noite();
    passo++; const old = JSON.parse(JSON.stringify({ ...S, vendas: [] })), fila = S.pedidos.filter(p => p.ex && !p.fechado && p.itens.some(i => i.status === 'novo' || i.status === 'preparo')).length, l = [];
    l.push(garcons(t)); l.push(anda(t)); if (fila < 4 || passo % 3 === 0 && fila < 8) l.push(pedidoNovo(t)); if (passo % 4 === 0) l.push(paga(t) || pedeConta(t)); if (passo % 9 === 5) l.push(chama(t));
    const f = l.filter(Boolean).pop(); if (!f) return;
    const velhos = S.pedidos.filter(p => p.ex && p.fechado).sort((a, b) => b.em - a.em).slice(15); if (velhos.length) S.pedidos = S.pedidos.filter(p => !velhos.includes(p));
    S.exVivo = { q: EU, em: t }; const nums = () => [...document.querySelectorAll('.kc2 b,.atal b')].map(e => e.textContent), antes = nums(), y = scrollY;
    window._deFora = 1; try { save(); } finally { window._deFora = 0; } if (scrollY !== y) scrollTo(0, y);
    document.querySelectorAll('.kc2 b,.atal b').forEach((e, i) => { if (antes[i] && antes[i] !== e.textContent) e.classList.add('ex-mudou'); });
    try { if (!document.documentElement.classList.contains('no-palco')) chegou(old); } catch (e) { console.warn(e); } if (window.PCPalco) l.filter(Boolean).forEach(PCPalco.diz); diz(f);
  }
  function diz(x) { frase = x; const e = document.getElementById('exF'); if (e && e.textContent !== x) e.textContent = x; }

  /* ---------- quadro fixo no notebook ---------- */
  const PIN = '<p class="mut small" style="margin:0 0 12px">Na noite de exemplo: garçom <b>Ana 1111</b> ou <b>João 2222</b>. Dono <b>BARAO123</b>.</p>';
  function celulares() {
    if (!PC.lan) return modal('<h3>Ligar os celulares</h3><p>O notebook não está em nenhum Wi-Fi. Ligue no Wi-Fi do bar (não precisa ter internet) e abra o programa de novo.</p>');
    const eq = v => PC.linkEquipe.replace(/v=[a-z]+/, 'v=' + v), m = S.mesas.find(x => x.n === 5), l = [['Cliente', 'Cardápio da Mesa 5', linkMesa(m)], ['Garçom', 'Ana ou João', eq('garcom')], ['Dono', 'Vendas no celular', eq('painel')], ['Cozinha', 'Tablet ou TV', eq('cozinha')]];
    modal(`<h3>Ligar os celulares</h3><p>${NUV ? 'Aponte a câmera do celular para o código. Funciona em qualquer internet.' : 'Coloque o celular no <b>mesmo Wi-Fi do notebook</b> e aponte a câmera para o código.'}</p>${PIN}<div class="ex-qrs">${l.map(([a, b, u]) => `<div><b>${a}</b><small>${b}</small>${qrSVG(u)}</div>`).join('')}</div>${NUV ? '' : '<p class="mut small">Não abriu? Na primeira vez o Windows pergunta se o programa pode usar a rede. Marque Redes privadas e permita.</p>'}`);
  }
  function deVerdade() {
    modal('<h3>Começar a usar de verdade?</h3><p>Sai a noite de exemplo: mesas, pedidos, vendas, clientes e os PINs de teste. Você cria os PINs do bar na próxima tela.</p><p>O cardápio volta como veio, com os preços do bar. Uma cópia do que está aqui fica guardada.</p><button class="btn acc hr-bt3d" id="exVai" style="width:100%;min-height:52px">Começar de verdade</button><button class="btn" style="width:100%;min-height:52px;margin-top:8px" onclick="closeModal()">Continuar na noite de exemplo</button>');
    document.getElementById('exVai').onclick = async e => { const b = e.target; b.disabled = true; b.textContent = 'Preparando…'; parado = true; try { const r = await fetch('api/de-verdade', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); if (!r.ok) throw 0; ['sessionStorage', 'localStorage'].forEach(k => { try { window[k].clear(); } catch (x) { } }); location.href = '/'; } catch (x) { b.disabled = false; b.textContent = 'Não deu certo. Tentar de novo'; } };
  }
  function quadro() {
    const d = document.createElement('div'); d.id = 'exQ'; d.className = 'noprint'; d.innerHTML = '<b>Noite de exemplo</b><span id="exF"></span><button data-x="apr">Apresentar com voz</button><button data-x="mais" aria-expanded="false">Mais opções</button><div class="ex-m"><small>Garçom: Ana 1111, João 2222<br>Dono: BARAO123</small><button data-x="cel">Ligar os celulares</button>' + (window.PCAtend && PCAtend.on() ? '<button data-x="modo"></button>' : '') + '<div class="ex-2"><button data-x="para">Pausar</button><button data-x="nova">Reiniciar</button></div>' + (NUV ? '' : '<button data-x="ver">Usar de verdade</button>') + '</div>';
    document.getElementById('demo') ? document.getElementById('demo').append(d) : document.body.append(d);
    const mais = v => { d.classList.toggle('ex-ab', v); d.querySelector('[data-x=mais]').setAttribute('aria-expanded', d.classList.contains('ex-ab')); }; document.addEventListener('pointerdown', e => { if (d.classList.contains('ex-ab') && !d.contains(e.target)) mais(false); }); addEventListener('keydown', e => { if (e.key === 'Escape') mais(false); });
    d.onclick = e => { const x = e.target.dataset.x; if (x === 'mais') return mais(); if (x && x !== 'para') mais(false); if (x === 'apr' && window.PCApresenta) PCApresenta.abre(); if (x === 'cel') celulares(); if (x === 'modo') { PCAtend.modo(!PCAtend.ligado()); modo(); } if (x === 'para') { parado = !parado; e.target.textContent = parado ? 'Continuar' : 'Pausar'; diz(parado ? 'Movimento parado' : 'Movimento ao vivo'); } if (x === 'nova') { noite(); toast('Noite de exemplo nova'); } if (x === 'ver') deVerdade(); };
    const modo = () => { const b = d.querySelector('[data-x=modo]'); if (b) { const t = PCAtend.ligado() ? 'Mostrar todas as telas' : 'Ver como o atendente'; if (b.textContent !== t) b.textContent = t; } }; modo(); const R1 = window.render; window.render = function () { R1.apply(this, arguments); modo(); };
    const s = document.createElement('style'); s.textContent = `#exQ{position:fixed;left:12px;bottom:14px;width:186px;z-index:61;display:grid;gap:8px;padding:12px;border-radius:16px;border:1px solid rgba(128,128,128,.35);background:#17171a;color:#f2f2f3;font-size:14px}#exQ button{min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}#exQ button:first-of-type{background:#f2f2f3;color:#17171a}
      #exQ .ex-m{display:none}#exQ.ex-ab .ex-m{display:grid;gap:8px;position:fixed;left:222px;bottom:14px;width:260px;box-sizing:border-box;padding:14px;border-radius:18px;z-index:95;border:1px solid var(--line);background:linear-gradient(var(--vj-janela,transparent),var(--vj-janela,transparent)),var(--vj-base,var(--bg));color:var(--tx);box-shadow:0 18px 50px rgba(0,0,0,.35)}#exQ .ex-m button:first-of-type{background:transparent!important;color:inherit!important}#exF{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em;line-height:1.3;font-size:13px;color:#c9c9ce}#exQ small{font-size:12px;color:#c9c9ce}.ex-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}#exQ .ex-2 button{background:transparent;color:inherit;font-size:13px;padding:0 4px}@keyframes exM{0%{transform:scale(1.12);color:#2e9e4f}100%{transform:none}}.ex-mudou{display:inline-block;transform-origin:left;animation:exM .9s ease-out}@media(prefers-reduced-motion:reduce){.ex-mudou{animation:none}}@media(max-width:899px){#exQ{display:none}}@media(max-height:619px){#exF{display:none}}.ex-qrs{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;margin:0 0 12px}.ex-qrs>div{background:#fff;color:#111;border-radius:16px;padding:12px;text-align:center;display:grid;justify-items:center}.ex-qrs small{color:#444}.ex-qrs svg{width:min(170px,100%);height:auto}`; s.textContent += 'html.vj #exQ{background:var(--vj-janela);color:var(--tx);border-color:var(--vj-linha)}html.vj #exQ button{border-color:var(--vj-linha)}html.vj #exQ button:first-of-type{background:var(--acc);color:#fff}html.vj #exQ .ex-2 button{background:transparent;color:inherit}html.vj #exQ :is(small,#exF){color:var(--mut)}@media(prefers-color-scheme:dark){html.vj #exQ>button:first-of-type{color:#141414}}'; document.head.append(s); diz(frase);
  }
  addEventListener('load', () => {
    if (typeof S !== 'object' || !S || !PC || !PC.treino && (NUV || !S.exemplo)) return; S.exemplo = 1;
    if (typeof PALCO !== 'undefined' && PALCO) return;   // celular ou TV dentro do palco: só mostra, quem faz o movimento é a tela de fora
    if (typeof SO_CARDAPIO !== 'undefined' && SO_CARDAPIO) return;   // QR da mesa no celular do dono: só o cardápio
    if (!PC.notebook && !PC.treino) return; quadro(); { const p = document.createElement('script'); p.src = 'palco.js?v=2'; document.head.append(p); const q = document.createElement('script'); q.src = 'apresenta.js?v=1'; document.head.append(q); }   // no celular o quadro some pelo tamanho; a noite entra em qualquer janela (a do Windows abre pequena na primeira vez)
    ['pointerdown', 'pointermove', 'keydown', 'touchstart'].forEach(k => addEventListener(k, () => { mexeu = Date.now(); }, { passive: true })); setInterval(vivoPasso, PASSO);
    if (!S.exemploEm || !S.exPin || Date.now() - S.exemploEm > 5 * HORA) { const w = setInterval(() => { if (pcIndo || NUV && PCNuvem.espera()) return; clearInterval(w); noite(); }, 150); }   // aberto no dia seguinte: a noite recomeça, não fica com pedido de 20 horas
  });
  window.PCExemplo = { noite, celulares, passo: vivoPasso };
})();
