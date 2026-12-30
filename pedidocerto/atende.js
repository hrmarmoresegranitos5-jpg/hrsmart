/* Atendimento das mesas: o cliente toca em Pagar ou Chamar, o aviso cai na tela de todos os garçons, um toca em "Tô indo" e some para os outros.
   Tudo mora em S.chamados: { tipo, mesa, em, por (quem assumiu), indo (quando), volta (devolvido), ok, fim }.
   tipos: garcom | conta (com forma, valor, troco) | pagando (Pix aberto no celular) | pagou (passar na mesa e agradecer; só o sistema cria) */
(function () {
  'use strict';
  const CENT = .009, MINU = 6e4, SEM = 2 * MINU, DEMORA = 6 * MINU, PIXVAI = 10 * MINU, NOVO = 3 * MINU;
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches, eu = () => ui.gar.user || '';
  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const I = {
    garcom: ic('<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 21h4"/>'), conta: ic('<path d="M6 3.500h12V21l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500L6 21z"/><path d="M9 8.500h6M9 12.500h6"/>'),
    cartao: ic('<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h3"/>'), dinheiro: ic('<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.600"/><path d="M6.500 12h.01M17.500 12h.01"/>'),
    pix: ic('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>'), pagou: ic('<path d="M5 12.500l4.500 4.500L19 7"/>'), nota: ic('<path d="M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>'), equipe: ic('<circle cx="9" cy="8.500" r="3"/><path d="M3.500 19a5.500 5.500 0 0 1 11 0M16 6a3 3 0 0 1 0 5.500M17.500 14.500a5 5 0 0 1 3 4.500"/>'),
    pronto: ic('<path d="M4 17.500h16M6 17.500a6 6 0 0 1 12 0M12 11.500V9M10.500 9h3"/>')
  };
  const TIPOS = ['garcom', 'conta', 'pagando', 'pagou', 'equipe', 'nota'], onde = t => t.tipo === 'equipe' ? (t.c || t).de : mn(t.mesa), motivos = () => ['Fazer um pedido', S.loja.ramo === 'bar' ? 'Copo e gelo' : 'Talheres', 'Guardanapo', 'Limpar a mesa', 'Tirar uma dúvida'];
  const r2 = v => Math.round(v * 100) / 100, recebe = () => modOn('garrecebe');

  /* ---------- a cada gravação ---------- */
  function acerta() {
    guardaNotas(); for (const m of S.mesas) if (m.status === 'livre' && m.ofer) delete m.ofer;
    for (const p of S.pagamentos) {   // pagou: alguém passa na mesa e agradece (menos quando foi o próprio garçom que recebeu)
      if (p.mesa == null || p.dev || p.fechado || now() - p.em > MINU || S.garcons.some(g => g.nome === p.por)) continue;
      const id = 'ag' + p.id; if (S.chamados.some(c => c.id === id)) continue;
      S.chamados.forEach(c => { if (!c.ok && c.tipo === 'pagou' && c.mesa === p.mesa && !c.por) c.ok = true; });
      S.chamados.push({ id, mesa: p.mesa, tipo: 'pagou', valor: p.valor, ...(p.quem ? { quem: p.quem } : {}), em: now(), ok: false });
    }
    for (const c of S.chamados) {
      if (c.ok || !['conta', 'pagando', 'pagou'].includes(c.tipo)) continue; const m = mesaByN(c.mesa);
      if (!m || m.status === 'livre') { c.ok = true; continue; }
      const cobre = p => p.ch ? p.ch === c.id : p.em >= c.em && !!c.forma && (c.quem ? p.quem === c.quem : !p.quem && p.forma === c.forma && Math.abs(p.valor - c.valor) <= CENT);   // cada pagamento fecha um pedido só: dois podem dividir igual
      const pg = c.tipo !== 'pagou' && pagsMesa(m).find(cobre); if (pg) pg.ch = c.id;
      if (c.tipo !== 'pagou' && (pg || conta(m).total > 0 && conta(m).resta <= CENT)) { c.ok = true; if (c.por && !c.fim) c.fim = now(); }
    }
  }

  /* ---------- lista do garçom ---------- */
  const parado = t => !!t.por && now() - t.indo > DEMORA;
  function tarefas() {
    const l = S.chamados.filter(c => !c.ok && !(c.para && ui.view === 'garcom' && c.para !== ui.gar.user) && TIPOS.includes(c.tipo) && (c.tipo === 'equipe' || mesaByN(c.mesa)) && !(c.tipo === 'pagando' && now() - c.em > PIXVAI)).map(c => ({ k: 'c', id: c.id, mesa: c.mesa, tipo: c.tipo, em: c.volta || c.em, por: c.por || '', indo: c.indo || 0, c }));
    const g = new Map(); for (const o of prontosNaoEntregues(S)) { if (o.p.tipo !== 'mesa') continue; const t = g.get(o.p.id) || { k: 'p', id: 'p' + o.p.id, pid: o.p.id, mesa: o.p.mesa, tipo: 'pronto', em: o.it.prontoEm || o.p.em, por: o.it.leva || '', indo: o.it.levaEm || 0, its: [] }; t.its.push(o.it); if (!o.it.leva) { t.por = ''; t.indo = 0; } g.set(o.p.id, t); }
    return [...l, ...g.values(), ...PCLibera.grupos()].sort((a, b) => a.em - b.em);
  }
  const acha = id => tarefas().find(t => t.id === id);
  function txt(t) {
    const m = mesaByN(t.mesa), c = t.c || {}, q = c.quem ? esc(c.quem) : '';
    if (t.tipo === 'libera') return PCLibera.texto(t);
    if (t.tipo === 'pronto') return { i: I.pronto, t: 'Pedido pronto', s: t.its.map(i => i.qtd + 'x ' + esc(i.nome)).join(', '), l: 'Leve à mesa' };
    if (t.tipo === 'pagou') { const s = PCContas.sit(m), tudo = s.k === 'paga'; return { i: I.pagou, t: tudo ? 'Pagou tudo' : `${q || 'Alguém'} pagou ${brl(c.valor)}`, s: tudo ? `${brl(s.ct.pago)}${q ? ', por último ' + q : ''}` : s.k === 'devolve' ? `Pagou a mais. Devolver ${brl(s.ct.devolve)}` : `Ainda falta ${brl(s.ct.resta)} na mesa`, l: 'Passe na mesa e agradeça' }; }
    if (t.tipo === 'equipe') return { i: I.equipe, t: esc(c.motivo || 'Precisa de ajuda') + (c.mesa ? ', ' + esc(mn(c.mesa)) : ''), s: c.mesa ? 'Na ' + esc(mn(c.mesa)) : S.garcons.some(g => g.nome === c.de) ? 'Seu colega pediu ajuda' : 'Está chamando um garçom', l: '' };
    if (t.tipo === 'nota') return { i: I.nota, t: `${q || 'Cliente'} deu nota ${c.nota}`, s: esc(c.motivo || 'Não disse o motivo'), l: 'Converse com eles antes de saírem' };
    if (t.tipo === 'pagando') return { i: I.pix, t: `${q || 'O cliente'} está pagando`, s: `${brl(c.valor)} no Pix, pelo celular`, l: 'Não precisa ir. O aviso chega quando cair' };
    if (t.tipo === 'conta') {
      if (!c.forma) return { i: I.conta, t: 'Pediu a conta', s: 'Falta ' + brl(conta(m).resta), l: '' };
      const tr = c.troco > c.valor + CENT ? r2(c.troco - c.valor) : 0;
      return { i: c.forma === 'Cartão' ? I.cartao : I.dinheiro, t: `${q || 'A mesa'} quer pagar`, s: `${brl(c.valor)} ${c.forma === 'Cartão' ? 'no cartão' : 'em dinheiro'}`, l: c.forma === 'Cartão' ? 'Leve a maquininha' : tr ? `Leve ${brl(tr)} de troco` : 'Valor certo, sem troco' };
    }
    if (m.status === 'livre') return { i: I.garcom, t: 'Chegou gente nova', s: 'O cliente quer abrir a mesa', l: '' };
    return { i: I.garcom, t: c.motivo ? esc(c.motivo) : 'Está chamando', s: c.motivo ? 'O cliente chamou' : 'O cliente quer falar com você', l: '' };
  }
  const atrasa = t => !t.por && t.tipo !== 'pagando' && now() - t.em > SEM;
  const seg = s => s < 60 ? Math.max(1, Math.round(s)) + ' s' : Math.floor(s / 60) + ' min' + (Math.round(s % 60) ? ' ' + Math.round(s % 60) + ' s' : '');
  const classe = t => `at-${t.tipo}${atrasa(t) ? ' at-tarde' : ''}`;
  function linha(t, minha) {
    if (t.k === 'e') return PCLibera.linha(t);
    const x = txt(t), velho = parado(t) && !minha, id = esc(t.id);
    const nota = velho ? `<em>${esc(t.por)} disse que ia há ${Math.floor((now() - t.indo) / MINU)} min</em>` : atrasa(t) ? `<em>Ninguém foi ainda</em>` : '';
    const bt = minha ? `<div class="at-bts"><button class="btn ok hr-bt3d" onclick="PCAtende.feito('${id}')">${t.tipo === 'nota' ? 'Conversei' : nova(t) ? 'Abrir a mesa' : t.tipo === 'pronto' ? 'Entreguei' : t.tipo === 'pagou' ? 'Agradecer' : t.c.valor && recebe() ? 'Receber' : 'Atendi'}</button><button class="btn" onclick="PCAtende.passar('${id}')">Passar</button></div>` : t.tipo === 'pagando' ? '' : `<button class="btn acc hr-bt3d" onclick="PCAtende.vou('${id}')">Tô indo</button>`;
    return `<div class="gav-it ${classe(t)}${minha ? ' at-minha' : ''}" data-at="${id}"${minha || t.tipo === 'pagando' ? '' : puxa(['Tô indo', 'pxVou', { id: t.id }, 1])}><span class="at-ic">${x.i}</span><div class="grow"><b>${esc(onde(t))}</b><div class="at-t">${x.t}</div><div class="small">${x.s}</div>${x.l ? `<div class="at-l">${x.l}</div>` : ''}${nota}<div class="small mut">há <span data-t="${t.em}"></span></div></div>${bt}</div>`;
  }
  function lista() {
    const l = tarefas(), mi = l.filter(t => t.por && t.por === eu()), li = l.filter(t => t.por !== eu() && (!t.por || parado(t)) && !(t.tipo === 'equipe' && t.c.de === eu())).sort((a, b) => (a.tipo === 'pagando') - (b.tipo === 'pagando') || a.em - b.em), ou = l.filter(t => t.por && t.por !== eu() && !parado(t)), minhas = l.filter(t => t.tipo === 'equipe' && t.c.de === eu()), din = PCContas.avisosHTML() + paradasHTML();
    setTimeout(confere, 0);
    return { n: li.filter(t => t.tipo !== 'pagando').length + mi.length + PCContas.avisos().length + paradas().length, html: `${minhas.map(t => pedido(t.c)).join('')}${mi.length ? `<div class="gsec">Você está indo</div><div class="gavisos">${mi.map(t => linha(t, 1)).join('')}</div>` : ''}${li.length || din ? `<div class="gsec">Fazer agora</div><div class="gavisos">${li.map(t => linha(t)).join('')}${din}</div>` : ''}${ou.length ? `<p class="at-col">${ou.map(t => `<span><b>${esc(t.por)}</b> está indo ${t.tipo === 'equipe' ? 'ajudar: ' + esc(t.c.de) : 'na ' + esc(mn(t.mesa))}</span>`).join('')}</p>` : ''}` };
  }
  function barra() {
    return `<div class="at-cfg noprint"><button class="btn" onclick="PCAtende.ajuda()">Pedir ajuda</button><button class="btn" onclick="PCAtende.ajustes()">${pausa() ? 'Em pausa' : 'Avisos'}${!pausa() && !som() ? ' sem som' : ''}</button></div>${ligado() || !isSecureContext || LS.getItem('pc_at_nao') === '1' ? '' : `<div class="at-liga noprint"><span class="at-ic">${I.garcom}</span><div class="grow"><b>Receba na tela de bloqueio</b><small>O aviso chega com o celular travado, com o botão Tô indo.</small></div><button class="btn acc" onclick="PCAtende.liga(this)">Ligar</button><button class="at-x" aria-label="Agora não" onclick="LS.setItem('pc_at_nao','1');render()">✕</button></div>`}`;
  }

  /* ---------- assumir, passar e concluir ---------- */
  const naTarefa = (t, f) => { if (t.k === 'c') f(t.c); else t.its.forEach(f); };
  function vou(id) {
    if (!eu()) return; const t = acha(id); if (!t) return toast('Este chamado já foi resolvido'); if (t.k === 'e') return PCLibera.ficha(id);
    if (t.por && t.por !== eu() && !parado(t)) return toast(`${t.por} já está indo: ${onde(t)}`);
    if (trava('vou' + id, 600)) return;
    naTarefa(t, o => { if (t.k === 'c') { o.por = eu(); o.indo = now(); if (!o.ini) o.ini = o.indo; } else { o.leva = eu(); o.levaEm = now(); } });
    log(`Foi: ${onde(t)}, ${t.tipo === 'pronto' ? 'pedido pronto' : t.tipo === 'pagou' ? 'agradecer' : t.tipo === 'conta' ? 'receber' : 'chamado'}`); save();
    if (t.tipo === 'pagou' || t.c && t.c.valor) ficha(id); else toast(`${onde(t)} é sua. Sumiu para os outros.`);
  }
  function passar(id) { const t = acha(id); if (!t || t.por !== eu()) return; naTarefa(t, o => { if (t.k === 'c') { delete o.por; delete o.indo; o.volta = now(); } else { delete o.leva; delete o.levaEm; } }); VISTO.add(chave({ ...t, por: '', em: t.k === 'c' ? t.c.volta : t.em })); closeModal(); save(); toast('Voltou para os outros garçons'); }
  function fim(id) { const t = acha(id); if (!t) return; if (t.k === 'p') { t.its.forEach(i => { i.status = 'entregue'; }); } else { t.c.ok = true; t.c.fim = now(); if (!t.c.por) t.c.por = eu(); } save(); }
  const nova = t => t.tipo === 'garcom' && mesaByN(t.mesa).status === 'livre';
  function feito(id) { const t = acha(id); if (!t) return; if (nova(t)) { fim(id); abrirMesa(t.mesa); return toast(`${mn(t.mesa)} aberta. O cliente já pode pedir.`); } if (t.tipo === 'pagou' || t.c && t.c.valor && recebe()) return ficha(id); fim(id); toast(t.tipo === 'pronto' ? 'Entregue' : 'Atendido'); }
  // tudo o que o garçom precisa saber antes de chegar à mesa
  function ficha(id) {
    const t = acha(id); if (!t || t.k !== 'c') return; const m = mesaByN(t.mesa), c = t.c, x = txt(t), s = PCContas.sit(m);
    if (t.tipo !== 'pagou') return receber(t.mesa, c);
    const its = pedidosMesa(m).flatMap(p => p.itens).filter(i => i.status !== 'cancelado' && (s.k === 'paga' || !c.quem || i.quem === c.quem)), falta = its.filter(i => i.status !== 'entregue'), q = c.quem && s.k !== 'paga' ? c.quem : '', min = m.abertaEm ? Math.round((now() - m.abertaEm) / MINU) : 0, pg = pagsMesa(m).slice().sort((a, b) => a.em - b.em), meu = s.k === 'paga' ? pg : pg.filter(p => 'ag' + p.id === c.id);
    modal(`<h3 id="atR" data-ch="${esc(c.id)}">${esc(mn(t.mesa))}: agradecer</h3><div class="ct-topo paga"><span class="ct-ok">${I.pagou}</span><span><b>${x.t}</b><small>${x.s}</small></span></div>
      <p class="at-diz">Diga: <b>“Obrigado${q ? ', ' + esc(q) : ''}! Volte sempre ao ${esc(S.loja.nome)}.”</b></p>
      <div class="ct-box">${PCContas.linhas(meu)}</div>
      <div class="tot small"><span>Na mesa há</span><span>${min >= 60 ? Math.floor(min / 60) + ' h ' + min % 60 + ' min' : min + ' min'}</span></div><div class="tot small at-con"><span>Consumiu</span><span>${its.length ? its.map(i => i.qtd + 'x ' + esc(i.nome)).join(', ') : 'itens da mesa'}</span></div>${s.ct.couv ? `<div class="tot small"><span>Couvert pago</span><span>${brl(s.ct.couv)}</span></div>` : ''}
      ${falta.length ? `<div class="aviso"><b>Falta entregar:</b> ${falta.map(i => i.qtd + 'x ' + esc(i.nome)).join(', ')}</div>` : ''}
      ${s.k === 'paga' ? `<button class="btn ok hr-bt3d ct-lib" onclick="PCAtende.agradeci('${esc(id)}',1)">Agradeci, liberar a mesa</button><button class="btn ct-lib" onclick="PCAtende.agradeci('${esc(id)}')">Agradeci, eles vão ficar</button>` : `<button class="btn ok hr-bt3d ct-lib" onclick="PCAtende.agradeci('${esc(id)}')">Agradeci</button>`}`);
  }
  function agradeci(id, libera) { const t = acha(id); closeModal(); if (!t) return; if (!libera) { fim(id); return toast('Atendido'); } const m = mesaByN(t.mesa); if (pedidosMesa(m).some(p => p.itens.some(i => !['entregue', 'cancelado'].includes(i.status)))) return PCContas.liberar(t.mesa); t.c.fim = now(); fecharMesa(t.mesa); }

  /* ---------- receber na mesa ---------- */
  function receber(n, c) {
    const m = mesaByN(n), ct = conta(m), r = window.PCBar && PCBar.porPessoa(m), dev = r ? r.l.filter(x => x.falta > CENT) : []; if (ct.resta <= CENT) return toast('Esta conta já está paga');
    c = c || {}; let q = c.quem || '', v = Math.min(c.valor || ct.resta, ct.resta);
    const dica = c.forma ? txt({ tipo: 'conta', mesa: n, c }).l : '';
    modal(`<h3 id="atR" data-n="${n}" data-ch="${esc(c.id || '')}">Receber na ${esc(mn(n))}</h3>${c.forma ? `<div class="ct-topo"><span class="at-ic">${txt({ tipo: 'conta', mesa: n, c }).i}</span><span><b>${dica}</b><small>${c.quem ? esc(c.quem) + ' pediu para pagar ' : 'Pediu para pagar '}${brl(c.valor)} ${c.forma === 'Cartão' ? 'no cartão' : 'em dinheiro'}.</small></span></div>` : ''}
      ${dev.length ? `<div class="chips at-de" role="group" aria-label="Quem vai pagar">${[['', 'Tudo', ct.resta], ...dev.map(x => [x.quem, x.quem, x.falta])].map(([k, t, val]) => `<button class="chip ${k === q ? 'on' : ''}" aria-pressed="${k === q}" data-q="${esc(k)}" data-v="${val}">${esc(t)} ${brl(val)}</button>`).join('')}</div>` : ''}
      <label class="f" for="atV">Valor a receber</label><input id="atV" type="number" step="0.01" inputmode="decimal" value="${v.toFixed(2)}"><p class="mut small">Falta ${brl(ct.resta)} na mesa.</p>
      <div class="ck-g"><button class="btn ${c.forma !== 'Dinheiro' ? 'acc' : ''} at-g" data-f="Cartão">Cartão</button><button class="btn ${c.forma === 'Dinheiro' ? 'acc' : ''} at-g" data-f="Dinheiro">Dinheiro</button></div>`);
    const box = $('#mbox'), iv = $('#atV'); iv.oninput = () => { q = ''; box.querySelectorAll('.at-de .chip').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); };
    box.querySelectorAll('.at-de .chip').forEach(b => b.onclick = () => { q = b.dataset.q; iv.value = (+b.dataset.v).toFixed(2); box.querySelectorAll('.at-de .chip').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); }); });
    box.querySelectorAll('.at-g').forEach(b => b.onclick = () => { const val = +iv.value, rs = conta(m).resta; if (rs <= CENT) { closeModal(); render(); return toast('Esta conta já foi paga'); } if (!(val > 0)) return toast('Digite o valor'); if (val > conta(m).resta + CENT) return toast('Só falta ' + brl(conta(m).resta)); cxReceber('m', n, b.dataset.f, null, { v: val, q, ch: c.id, feito: () => toast(conta(m).resta <= CENT ? `${mn(n)} pagou tudo. Pode liberar.` : `Recebido. Falta ${brl(conta(m).resta)}`) }); });
  }

  /* ---------- avisos que caem na tela ---------- */
  const VISTO = new Set(), CART = new Map(); let comecou = '', marca = '';
  const chave = t => `${t.id}|${t.k === 'c' ? t.em : t.its.length}|${atrasa(t) ? Math.floor((now() - t.em) / SEM) : 0}`;
  const som = () => { try { return LS.getItem('pc_at_som') !== '0'; } catch (e) { return true; } };
  function trocaSom() { const v = !som(); LS.setItem('pc_at_som', v ? '1' : '0'); if (v) toca('garcom'); render(); ajustes(); }
  function toca(tipo) {
    try { navigator.vibrate && navigator.vibrate(tipo === 'pagou' ? [40, 60, 90] : [120, 80, 120]); } catch (e) { } if (!som()) return;
    try { const a = new (window.AudioContext || window.webkitAudioContext)(), N = tipo === 'pagou' ? [784, 988, 1319] : tipo === 'pronto' ? [659, 659] : [988, 784, 988]; N.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .14; o.frequency.value = f; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.start(t); o.stop(t + .32); }); setTimeout(() => a.close(), 1200); } catch (e) { }
  }
  function escondido(t) {   // na nuvem quem avisa com a tela fechada é o servidor
    if (NUV || !document.hidden || pausa() || !ligado()) return; const x = txt(t), d = document.createElement('i'), limpo = h => { d.innerHTML = h; return d.textContent; };
    const o = { body: limpo([x.s, x.l].filter(Boolean).join('. ')), icon: 'icons/icon-192.png', tag: 'at' + t.id, renotify: true, requireInteraction: true, vibrate: [220, 90, 220, 90, 320], badge: 'icons/sino-96.png', data: { v: 'garcom', vou: t.id, demo: 1, url: location.href.split('#')[0] } }, tt = onde(t) + ': ' + limpo(x.t);
    try { (navigator.serviceWorker ? navigator.serviceWorker.getRegistration() : Promise.resolve()).then(r => r ? r.showNotification(tt, { ...o, actions: [{ action: 'vou', title: t.k === 'e' ? 'Ver pedido' : 'Tô indo' }, { action: 'depois', title: 'Agora não' }] }) : new Notification(tt, o)).catch(() => { }); } catch (e) { }
  }
  function caixa() { let q = document.getElementById('atQ'); if (!q) { q = document.createElement('div'); q.id = 'atQ'; q.className = 'noprint'; q.setAttribute('role', 'region'); q.setAttribute('aria-label', 'Avisos das mesas'); q.setAttribute('aria-live', 'assertive'); document.body.append(q); } return q; }
  function tira(id, rec) { const c = CART.get(id); if (!c) return; CART.delete(id); clearTimeout(c.t); if (rec) { c.el.classList.add('foi'); c.el.innerHTML = `<span class="at-ic">${I.pagou}</span><div class="grow"><b>${rec}</b></div>`; } setTimeout(() => { c.el.classList.add('sai'); setTimeout(() => c.el.remove(), calmo() ? 0 : 300); }, rec ? 1500 : 0); }
  function cai(t) {
    tira(t.id); const x = txt(t), el = document.createElement('div'); const cheio = !tarefas().some(o => o.por === eu()) && !$('#modal').classList.contains('on'); el.className = `at-cai ${classe(t)}${cheio ? '' : ' fina'}`;   // já está atendendo alguém: aviso de uma linha, sem tapar o que ele está fazendo
    el.dataset.id = t.id;
    el.innerHTML = `<span class="at-ic">${x.i}</span><div class="grow"><b>${esc(onde(t))}</b><div class="at-t">${x.t}</div><div class="small">${x.s}</div>${x.l ? `<div class="at-l">${x.l}</div>` : ''}${atrasa(t) ? `<em>Há ${Math.floor((now() - t.em) / MINU)} min sem ninguém ir</em>` : ''}</div><button class="at-x" aria-label="Fechar aviso">✕</button>${t.tipo === 'pagando' ? '' : `<button class="btn acc at-vou">${t.k === 'e' ? 'Ver pedido' : 'Tô indo'}</button>`}`;
    el.querySelector('.at-x').onclick = () => tira(t.id); const v = el.querySelector('.at-vou'); if (v) v.onclick = () => { tira(t.id); vou(t.id); };
    caixa().prepend(el); CART.set(t.id, { el, t: setTimeout(() => tira(t.id), t.tipo === 'pagando' ? 5000 : cheio ? 10000 : 6000) });
    for (const k of [...CART.keys()]) if (k !== t.id) tira(k);   // um por vez: três avisos juntos tapavam a tela; os demais continuam em Fazer agora
  }
  function confere() {
    if (ui.view !== 'garcom' || !eu()) { [...CART.keys()].forEach(k => tira(k)); return; }
    const l = tarefas(), livres = l.filter(t => (!t.por || t.por !== eu() && parado(t)) && !(t.tipo === 'equipe' && t.c.de === eu())), pri = comecou !== eu(); if (pri) comecou = eu();
    for (const id of [...CART.keys()]) { const t = l.find(x => x.id === id); if (!t) tira(id); else if (t.por && !parado(t)) tira(id, t.por === eu() ? '' : `${esc(t.por)} está indo ${t.tipo === 'equipe' ? 'ajudar' : 'na ' + esc(mn(t.mesa))}`); }
    for (const t of livres) { const c = CART.get(t.id); if (c) { const x = txt(t); c.el.querySelector('.at-t').innerHTML = x.t; c.el.querySelector('.small').innerHTML = x.s; } }   // o cliente disse o que precisa depois de chamar
    const nv = livres.filter(t => !VISTO.has(chave(t))); nv.forEach(t => VISTO.add(chave(t)));
    const m = pausa() ? [] : pri ? nv.filter(t => now() - t.em < NOVO) : nv; if (!m.length) return;
    m.forEach(escondido); const alvo = m.filter(t => t.tipo !== 'pagando').pop() || m[m.length - 1]; cai(alvo); if (m.length > 1 || livres.length > 1) { const el = CART.get(alvo.id).el.querySelector('.grow'), q = livres.filter(t => t.tipo !== 'pagando' && t.id !== alvo.id).length; if (q) el.insertAdjacentHTML('beforeend', `<div class="at-mais">e mais ${q} em Fazer agora</div>`); } const f = m.filter(t => t.tipo !== 'pagando'); if (f.length) toca(f.some(t => ['garcom', 'conta', 'libera'].includes(t.tipo)) ? 'garcom' : f[f.length - 1].tipo);
  }
  setInterval(() => {   // passou do tempo sem ninguém ir: cai de novo, e a lista se atualiza
    if (typeof S === 'undefined' || !S) return; confere(); if (ui.view !== 'garcom' || !eu()) return;
    const k = tarefas().map(t => t.id + atrasa(t) + parado(t)).join(); if (k !== marca) { const era = marca; marca = k; if (era && !document.activeElement?.matches('input,textarea,select')) render(); }
  }, 5000);
  function chegou(old) {
    const rc = $('#atR'), mo = rc && $('#modal').classList.contains('on'), rh = mo && rc.dataset.ch && S.chamados.find(c => c.id === rc.dataset.ch);
    if (rh && (rh.ok || rh.por && rh.por !== eu())) { closeModal(); toast(rh.ok ? 'Já foi resolvido por outro colega' : `${rh.por} foi antes. Não precisa ir.`); }   // dois tocaram em Tô indo juntos: a janela de quem chegou depois se fecha
    else if (mo && rc.dataset.n && conta(mesaByN(+rc.dataset.n)).resta <= CENT) { closeModal(); toast(`${mn(+rc.dataset.n)} já foi paga por outro caminho. Não cobre.`); }   // outro aparelho recebeu enquanto a janela estava aberta
    const era = new Map(old.chamados.map(c => [c.id, c]));
    if (ui.view === 'garcom' && eu()) { for (const c of S.chamados) { const o = era.get(c.id); if (!o || o.ok || o.por !== eu()) continue; if (c.por && c.por !== eu()) toast(`${c.por} ficou com o chamado: ${onde(c)}`); else if (c.ok && c.cancelou) toast(`${onde(c)}: não precisa mais`); } setTimeout(confere, 0); }
    if (ui.view === 'cozinha' || ui.view === 'caixa') for (const c of S.chamados) { const o = era.get(c.id); if (c.tipo === 'equipe' && c.de === (ui.view === 'caixa' ? 'Caixa' : 'Cozinha') && !c.ok && c.por && (!o || o.por !== c.por)) { beep(); toast(`${c.por} está indo`); } }
    if (ui.view === 'cliente') { const m = mesaByCod(ui.cli.mesa); if (m) for (const c of S.chamados) { const o = era.get(c.id); if (c.mesa === m.n && !c.ok && c.por && (!o || o.por !== c.por) && ['garcom', 'conta'].includes(c.tipo)) { beep(); toast(`${c.por} está indo até a sua mesa`); } } }
  }

  /* ---------- cliente ---------- */
  function cliente(m) {
    return S.chamados.filter(c => !c.ok && c.mesa === m.n && ['garcom', 'conta'].includes(c.tipo)).map(c => {
      const id = esc(c.id), det = c.tipo === 'conta' ? c.forma ? `${c.forma}${c.quem ? ', ' + esc(c.quem) : ''}: ${brl(c.valor)}` : 'Conta da mesa' : c.motivo ? esc(c.motivo) : '';
      return `<div class="at-cli ${c.por ? 'vem' : ''}" role="status"><span class="at-ic">${c.tipo === 'conta' ? c.forma === 'Dinheiro' ? I.dinheiro : c.forma ? I.cartao : I.conta : I.garcom}</span><div class="grow"><b>${c.por ? `${esc(c.por)} está indo até você` : c.tipo === 'conta' ? 'Pagamento avisado' : 'Garçom chamado'}</b><small>${c.por ? det : [det, 'Os garçons já receberam o aviso.'].filter(Boolean).join('. ')}</small></div>
      ${c.tipo === 'garcom' ? `${c.por || c.motivo ? '' : `<div class="at-mot"><small>Quer adiantar o que precisa?</small><div>${motivos().map(t => `<button class="btn" onclick="PCAtende.motivo('${id}',this.textContent)">${t}</button>`).join('')}</div></div>`}<button class="at-nao" onclick="PCAtende.desiste('${id}')">Não preciso mais</button>` : ''}</div>`;
    }).join('');
  }
  function motivo(id, t) { const c = S.chamados.find(x => x.id === id); if (!c || c.ok) return; c.motivo = t; save(); toast('Avisado'); }
  function desiste(id) { const c = S.chamados.find(x => x.id === id); if (!c || c.ok) return; c.ok = true; c.cancelou = 1; save(); toast('Chamado cancelado'); }

  const troco = (v, d) => d > v + CENT ? r2(d - v) : 0;
  function opcoes(m) { const ct = conta(m), r = window.PCBar && PCBar.porPessoa(m), x = r && r.l.find(i => i.quem === PCBar.eu()); return { ct, x: x && x.falta > CENT ? x : null, pago: x && x.falta <= CENT }; }
  function valorDe(P, o) { return !P.q ? 0 : P.q === 'eu' && o.x ? o.x.falta : P.q === 'div' ? Math.min(o.ct.resta, Math.ceil(o.ct.resta / P.d * 100 - 1e-6) / 100) : o.ct.resta; }
  function pagar(n) { const m = mesaByN(n), o = opcoes(m), pix = !PC || !!(S.loja.pixChave || S.loja.pixAuto); ui.pg = { n, q: o.x ? 'eu' : o.pago ? '' : 'toda',   // já pagou a parte dela: nada vem marcado, para não pagar a do amigo sem querer
      d: 2, f: pix ? 'Pix' : 'Cartão', tr: 0 }; $('#modal').classList.remove('on'); telaPagar(); }
  function muda(k, v) { const P = ui.pg, t = $('#fidtel'); if (t) { P.tel = t.value; P.telok = $('#fidok').checked; } if (k === 'd') P.d = Math.max(2, Math.min(20, P.d + v)); else P[k] = v; if (k === 'q' || k === 'd') P.tr = 0; telaPagar(); if (P.f === 'Dinheiro' && (k === 'f' || k === 'tr')) $('#mbox').scrollTo({ top: 9e4, behavior: calmo() ? 'auto' : 'smooth' }); }
  function telaPagar() {
    const P = ui.pg, m = mesaByN(P.n), o = opcoes(m), ct = o.ct, pix = !PC || !!(S.loja.pixChave || S.loja.pixAuto);
    const its = pedidosMesa(m).flatMap(p => p.itens.filter(i => i.status !== 'cancelado')), resumo = `<div class="at-itens">${its.map(i => `<div class="tot small"><span>${i.qtd}x ${esc(i.nome)}${i.quem ? ` <span class="mut">${esc(i.quem)}</span>` : ''}</span><span>${brl(itemTotal(i))}</span></div>`).join('')}</div><div class="tot small"><span>Consumo</span><span>${brl(ct.sub)}</span></div>${ct.serv ? `<div class="tot small"><span>Serviço ${S.loja.taxa}%</span><span>${brl(ct.serv)}</span></div>` : ''}${ct.couv ? PCBar.linhaCouv(m) : ''}${ct.pago ? `<div class="tot small at-pg"><span>Já pago</span><span>− ${brl(ct.pago)}</span></div>` : ''}<div class="tot big"><span>Falta na mesa</span><span>${brl(ct.resta)}</span></div>`;
    if (ct.resta <= CENT) return modal(`<h3>Conta da ${esc(mn(P.n))}</h3>${resumo}<div class="okbox">Tudo pago. Obrigado pela visita!</div>`);
    if (P.q === 'eu' && !o.x) P.q = o.pago ? '' : 'toda'; const v = P.v = valorDe(P, o), op = (k, val, t, s, on) => `<button class="ck-b ${on ? 'on' : ''}" aria-pressed="${!!on}" onclick="PCAtende.muda('${k}','${val}')"><b>${t}</b><small>${s}</small></button>`, vem = recebe();
    modal(`<h3>Pagar a conta</h3>${o.pago ? `<div class="okbox">Sua parte já está paga, ${esc(PCBar.eu())}.</div>` : ''}<div class="ck">${resumo}</div>
      <div class="ck at-q"><h4>Quanto você vai pagar?</h4><div class="ck-g">${o.x ? op('q', 'eu', 'Minha parte', brl(o.x.falta), P.q === 'eu') : ''}${op('q', 'toda', o.x || ct.pago ? 'Tudo o que falta' : 'A conta toda', brl(ct.resta), P.q === 'toda')}${op('q', 'div', 'Dividir igual', 'Escolha em quantos', P.q === 'div')}</div>
      ${P.q === 'div' ? `<div class="at-div"><button class="btn" aria-label="Menos uma pessoa" onclick="PCAtende.muda('d',-1)">−</button><span><b>${P.d} pessoas</b><small>${brl(v)} cada</small></span><button class="btn" aria-label="Mais uma pessoa" onclick="PCAtende.muda('d',1)">+</button></div>` : ''}</div>
      <div class="ck at-f"><h4>Como você vai pagar?</h4><div class="ck-g ck-p">${pix ? op('f', 'Pix', 'Pix', 'Aqui no celular', P.f === 'Pix') : ''}${op('f', 'Cartão', 'Cartão', vem ? 'O garçom leva a maquininha' : 'No caixa', P.f === 'Cartão')}${op('f', 'Dinheiro', 'Dinheiro', vem ? 'O garçom recebe na mesa' : 'No caixa', P.f === 'Dinheiro')}</div>
      ${P.f === 'Dinheiro' ? `<label class="f" for="atTr">Vai precisar de troco? Para quanto?</label><div class="at-tr">${[0, ...[10, 20, 50, 100, 200].map(x => Math.ceil(v / x) * x).filter((x, i, a) => x > v && a.indexOf(x) === i).slice(0, 3)].map(x => `<button class="chip ${P.tr === x ? 'on' : ''}" aria-pressed="${P.tr === x}" onclick="PCAtende.muda('tr',${x})">${x ? brl(x) : 'Valor certo'}</button>`).join('')}</div><input id="atTr" type="number" inputmode="decimal" placeholder="Outro valor" value="${P.tr || ''}" onchange="PCAtende.muda('tr',Math.max(0,Math.min(5000,+this.value||0)))">${P.tr ? `<p class="small">${troco(v, P.tr) ? `Troco de <b>${brl(troco(v, P.tr))}</b>. O garçom já leva.` : 'Esse valor não cobre a conta.'}</p>` : ''}` : ''}
      ${P.f === 'Pix' && !PC ? `<details class="at-fid" ${P.tel && P.telok ? 'open' : ''}><summary>Ganhar pontos de fidelidade</summary><label class="f" for="fidtel">Seu WhatsApp</label><input id="fidtel" inputmode="tel" placeholder="74 9 9999-9999" autocomplete="tel" value="${esc(P.tel ?? (ui.cli.tel || telSalvo() || ''))}"><label class="opt small"><input type="checkbox" id="fidok" ${P.telok ? 'checked' : ''}> <span>Li e aceito a <a href="privacidade.html" target="_blank">política de privacidade</a> para guardar meu WhatsApp e meus pontos</span></label></details>` : ''}</div>
      <div class="ck-pe"><button class="btn acc hr-bt3d at-ok" onclick="PCAtende.confirma()">${!P.q ? 'Escolha quanto pagar' : P.f === 'Pix' ? 'Pagar' : 'Chamar para pagar'} ${P.q ? brl(v) : ''}</button></div>`);
  }
  const MEUS = 'pc_meus_ch', meus = () => { try { return JSON.parse(SS.getItem(MEUS) || '[]'); } catch (e) { return []; } };
  function pede(x) {   // um pedido de pagamento por pessoa: escolher outra forma troca o anterior
    const l = meus(); S.chamados.forEach(c => { if (!c.ok && c.mesa === x.mesa && ['conta', 'pagando'].includes(c.tipo) && (l.includes(c.id) || c.quem && c.quem === x.quem)) { c.ok = true; c.cancelou = 1; } });
    const id = uid(); SS.setItem(MEUS, JSON.stringify([...l, id].slice(-9))); S.chamados.push({ id, em: now(), ok: false, ...x }); const m = mesaByN(x.mesa); if (x.tipo === 'conta' && m.status === 'aberta') m.status = 'conta'; save();
  }
  function confirma() {
    const P = ui.pg, m = mesaByN(P.n), o = opcoes(m), v = r2(valorDe(P, o)); if (o.ct.resta <= CENT) return telaPagar(); if (!P.q) return toast('Sua parte já está paga. Para pagar o resto da mesa, toque em Tudo o que falta.'); if (Math.abs(v - P.v) > CENT || P.q === 'eu' && !o.x) { telaPagar(); return toast('A conta mudou agora. Confira o valor.'); }
    if (P.f === 'Dinheiro' && P.tr && P.tr < v - CENT) return toast('O valor para troco é menor que a conta');
    const quem = P.q === 'eu' && o.x ? o.x.quem : '', x = { mesa: P.n, valor: v, forma: P.f, ...(quem ? { quem } : {}) };
    if (P.f !== 'Pix') { if (trava('pede' + P.n)) return; pede({ ...x, tipo: 'conta', ...(P.f === 'Dinheiro' && P.tr ? { troco: P.tr } : {}) }); closeModal(); scrollTo({ top: 0, behavior: 'instant' }); return toast(recebe() ? 'Pronto. Um garçom vai até você.' : 'Avisado. Pague no caixa.'); }
    let tel = ''; const t = $('#fidtel'); if (t && $('#fidok').checked && so(t.value)) { tel = t.value; consentiu(tel); ui.cli.tel = tel; } else if (t && so(t.value) && so(t.value) !== so(telSalvo()) && !$('#fidok').checked) return toast('Para ganhar pontos, marque que aceita a política de privacidade');
    if (trava('pede' + P.n)) return; pede({ ...x, tipo: 'pagando' });
    pagarPix(v, mn(P.n) + (quem ? ' · ' + quem : ''), { mesa: P.n, ...(quem ? { quem } : {}), ...(tel ? { tel } : {}) }, () => { if (conta(m).resta <= CENT) m.status = 'paga'; });
  }

  /* ---------- a equipe chama a equipe ---------- */
  const PEDE = { Cozinha: ['Retirar pedido', 'Dúvida no pedido', 'Produto acabou'], Caixa: ['Levar troco', 'Levar a conta', 'Vir ao caixa'] }, PEDEG = ['Muitos pedidos', 'Juntar mesas', 'Limpar mesa', 'Conversar com cliente'];
  function ajuda(de) {
    const g = !de; de = de || eu(); const mesa = g && ui.gar.mesa ? ui.gar.mesa : 0, l = PEDE[de] || PEDEG;
    modal(`<h3>${g ? 'Pedir ajuda' : 'Chamar um garçom'}</h3><p class="mut">Cai na tela ${g ? 'dos outros garçons' : 'de todos os garçons'}. Um deles assume e você fica sabendo.</p>${g ? `<label class="f" for="atM">Em qual mesa?</label><select id="atM"><option value="0">Nenhuma mesa</option>${PCNumero.vis().map(m => `<option value="${m.n}" ${m.n === mesa ? 'selected' : ''}>${esc(mn(m.n))}</option>`).join('')}</select>` : ''}<div class="at-aj">${l.map(t => `<button class="btn">${t}</button>`).join('')}</div>`);
    document.querySelectorAll('#mbox .at-aj .btn').forEach(b => b.onclick = () => { if (trava('aj' + de)) return; const n = $('#atM') ? +$('#atM').value : 0; S.chamados.forEach(c => { if (!c.ok && c.tipo === 'equipe' && c.de === de && c.motivo === b.textContent) c.ok = true; }); S.chamados.push({ id: uid(), tipo: 'equipe', de, motivo: b.textContent, ...(n ? { mesa: n } : {}), em: now(), ok: false }); closeModal(); save(); toast('Os garçons receberam o aviso'); });
  }
  const pedido = c => `<div class="at-cli ${c.por ? 'vem' : ''}" role="status"><span class="at-ic">${I.equipe}</span><div class="grow"><b>${c.por ? `${esc(c.por)} está indo` : 'Garçons avisados'}</b><small>${esc(c.motivo)}${c.mesa ? ', ' + esc(mn(c.mesa)) : ''}</small></div><button class="btn" onclick="PCAtende.desiste('${esc(c.id)}')">Resolvido</button></div>`;
  // o botão e os pedidos de ajuda em aberto vão em lugares diferentes: botão junto das ações, pedidos embaixo do topo
  const doSetorBt = de => `<button class="btn noprint" onclick="PCAtende.ajuda('${de}')">Chamar garçom</button>`, doSetorL = de => S.chamados.filter(c => !c.ok && c.tipo === 'equipe' && c.de === de).map(pedido).join(''), doSetor = de => `<div class="at-setor noprint">${doSetorBt(de)}</div>${doSetorL(de)}`;

  /* ---------- avisos deste celular: som, pausa e tela de bloqueio ---------- */
  const pausa = () => SS.getItem('pc_at_pausa') === '1', iphone = () => /iPhone|iPad/.test(navigator.userAgent);
  const ligado = () => { try { return NUV ? PCNuvem.avisoLigado() : 'Notification' in window && Notification.permission === 'granted' && LS.getItem('pc_at_av') === '1'; } catch (e) { return false; } };
  const contaServidor = () => { if (NUV && PCNuvem.avisoLigado()) PCNuvem.ligaAviso(); };   // o servidor precisa saber de quem é este celular e se está em pausa
  function ajustes() {
    const li = (t, s, on, f) => `<label class="fn ${on ? 'on' : ''}"><span class="fn-t"><b>${t}</b><small>${s}</small></span><input type="checkbox" class="fn-in" ${on ? 'checked' : ''} onchange="${f}" aria-label="${t}"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`;
    modal(`<h3>Avisos neste celular</h3><div class="at-aju">${li('Som', 'Toca quando alguém chama ou paga', som(), 'PCAtende.trocaSom()')}${li('Tela de bloqueio', 'Chega com o celular travado ou em outro aplicativo', ligado(), 'PCAtende.liga(this)')}${li('Estou em pausa', 'Não recebe avisos até você voltar', pausa(), 'PCAtende.trocaPausa()')}</div>
      ${ligado() ? `<button class="btn acc ct-lib" onclick="PCAtende.testa(this)">Testar na tela de bloqueio</button>` : ''}
      <details class="at-fid"><summary>Não apareceu flutuando?</summary>${iphone() ? '<ol><li>Adicione o app à Tela de Início e abra por lá.</li><li>Em Ajustes, Notificações, escolha o app.</li><li>Ligue Tela Bloqueada e Faixas, e deixe as faixas em Persistente.</li></ol>' : '<ol><li>Segure o dedo no aviso, ou no ícone do app, e abra Configurações.</li><li>Em Notificações, ligue Som e Mostrar flutuante (em alguns celulares, Aparecer na tela).</li><li>Em Tela de bloqueio, escolha Mostrar todo o conteúdo.</li><li>Em Bateria, deixe o navegador ou o app Sem restrições.</li></ol>'}</details>`);
  }
  function trocaPausa() { const v = !pausa(); SS.setItem('pc_at_pausa', v ? '1' : '0'); contaServidor(); if (v) [...CART.keys()].forEach(k => tira(k)); render(); ajustes(); toast(v ? 'Você está em pausa' : 'Você voltou a receber avisos'); }
  async function liga(b) {
    if (NUV) { await PCNuvem.ligaAviso(b); if ($('#modal').classList.contains('on') && $('.at-aju')) ajustes(); return; }
    if (ligado()) { LS.setItem('pc_at_av', '0'); render(); if ($('.at-aju')) ajustes(); return; }
    if (!('Notification' in window)) { modal('<h3>Avisos neste celular</h3><p>No iPhone, primeiro toque em Compartilhar e em Adicionar à Tela de Início. Abra pelo ícone e ligue o aviso por lá.</p><button class="btn acc ct-lib" onclick="closeModal()">Entendi</button>'); return; }
    let r = 'denied'; try { r = await Notification.requestPermission(); } catch (e) { } if (r === 'granted') { LS.setItem('pc_at_av', '1'); LS.removeItem('pc_at_nao'); } else toast('O celular bloqueou os avisos. Libere nas configurações do navegador.');
    render(); if (r === 'granted' || $('.at-aju')) ajustes();
  }
  async function testa(b) {
    if (b) b.disabled = true; let ok = false;
    try {
      const r = await Promise.race([navigator.serviceWorker.ready, new Promise((_, n) => setTimeout(n, 4000))]);
      if (NUV) { const s = await r.pushManager.getSubscription(), x = await fetch('api/aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ teste: s && s.endpoint }) }); ok = x.ok; }
      else { // na demonstração não há servidor: o próprio celular mostra um chamado de exemplo
        const m = S.mesas.find(m => m.status !== 'livre') || S.mesas[0]; let c = S.chamados.find(x => !x.ok && x.id.startsWith('tst')); if (!c) { c = { id: 'tst' + uid(), mesa: m.n, tipo: 'garcom', motivo: 'Copo e gelo', em: now(), ok: false }; S.chamados.push(c); }
        VISTO.add(chave({ id: c.id, k: 'c', em: c.em, tipo: c.tipo, por: '' })); save(); r.active.postMessage({ testaAviso: { titulo: mn(m.n) + ' está chamando', texto: 'Copo e gelo', tag: 'at' + c.id, vou: c.id, v: 'garcom', demo: 1, url: location.href.split('#')[0] }, em: 6000 }); ok = true;
      }
    } catch (e) { }
    if (b) b.disabled = false; if (!ok) return toast('Não deu para testar neste navegador'); modal('<h3>Bloqueie o celular agora</h3><p>O aviso chega em 6 segundos na tela de bloqueio. Toque em <b>Tô indo</b> nele.</p><button class="btn ct-lib" onclick="closeModal()">Entendi</button>');
  }
  async function abriu(d) { if (!d) return; if (d.v === 'garcom' && eu() && ui.view !== 'garcom') setView('garcom'); if (d.vou && eu()) { closeModal(); vou(d.vou); } }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.avisoAbriu) abriu(e.data.avisoAbriu); });
  const HV = /[#&]vou=([\w%-]+)/.exec(location.hash); if (HV) setTimeout(() => abriu({ v: 'garcom', vou: decodeURIComponent(HV[1]) }), 900);

  /* ---------- nota do atendimento, enquanto o cliente ainda está ali ---------- */
  const RUIM = ['Demora', 'Atendimento', 'Comida ou bebida', 'Conta errada'], notaKey = m => 'pc_nota_' + m.n;
  function nota(m, pago) {   // aparece junto do comprovante; nota baixa avisa os garçons na hora
    if (!pago || !modOn('notamesa')) return ''; let j = null; try { j = JSON.parse(SS.getItem(notaKey(m)) || 'null'); } catch (e) { } if (j && now() - j.em > 3 * 36e5) j = null;
    if (!j) return `<div class="at-cli at-nota"><div class="grow"><b>Como foi o atendimento?</b></div><div class="stars">${[1, 2, 3, 4, 5].map(n => `<button aria-label="${plural(n, 'estrela')}" onclick="PCAtende.daNota(${m.n},${n})">★</button>`).join('')}</div></div>`;
    if (j.nota > 3 || j.motivo) return `<div class="at-cli at-nota"><div class="grow"><b>Obrigado pela nota ${j.nota}</b><small>${j.nota > 3 ? 'Volte sempre!' : 'Alguém da equipe vai falar com você.'}</small></div></div>`;
    return `<div class="at-cli at-nota"><div class="at-mot"><b>O que podemos melhorar?</b><div>${RUIM.map(t => `<button class="btn" onclick="PCAtende.porque(${m.n},this.textContent)">${t}</button>`).join('')}</div></div></div>`;
  }
  function daNota(n, v) { const m = mesaByN(n), q = window.PCBar && PCBar.eu(), id = uid(); SS.setItem(notaKey(m), JSON.stringify({ id, nota: v, em: now() })); S.chamados.push({ id, mesa: n, tipo: 'nota', nota: v, ...(q ? { quem: q } : {}), em: now(), ok: v > 3 || m.status === 'livre' }); save(); toast('Obrigado!'); }
  function porque(n, t) { const k = notaKey(mesaByN(n)), j = JSON.parse(SS.getItem(k) || 'null'); if (!j) return; j.motivo = t; SS.setItem(k, JSON.stringify(j)); const c = S.chamados.find(x => x.id === j.id); if (c) c.motivo = t; save(); }
  function guardaNotas() { for (const c of S.chamados) { if (c.tipo !== 'nota' || c.foi) continue; const m = mesaByN(c.mesa); if (!m || m.status !== 'livre') continue; const v = S.vendas.slice().reverse().find(v => v.ref === mn(c.mesa) && now() - v.em < 3 * 36e5); if (!v) continue; v.notas = [...(v.notas || []), c.nota]; v.nota = Math.round(v.notas.reduce((a, b) => a + b, 0) / v.notas.length * 10) / 10; c.foi = 1; } }

  /* ---------- mesa parada: hora de oferecer ---------- */
  const PARADA = 40 * MINU;
  function paradas() {
    if (!modOn('oferece')) return []; const l = [];
    for (const m of S.mesas) { if (m.status !== 'aberta' || now() - (m.ofer || 0) < PARADA) continue; const ps = pedidosMesa(m); if (!ps.length || ps.some(p => p.itens.some(i => ['novo', 'preparo', 'pronto'].includes(i.status))) || pagsMesa(m).length) continue; const u = Math.max(...ps.map(p => p.em)); if (now() - u > PARADA && now() - u < 6 * 36e5) l.push({ m, min: Math.floor((now() - u) / MINU) }); }
    return l;
  }
  const paradasHTML = () => paradas().map(x => `<div class="gav-it at-parada" data-parada="${x.m.n}"><span class="at-ic">${I.pronto}</span><div class="grow"><b>${esc(mn(x.m.n))}</b><div class="at-t">Ofereça mais alguma coisa</div><div class="small">Há ${x.min} min sem pedir</div></div><button class="btn" onclick="PCAtende.ofereci(${x.m.n})">Ofereci</button></div>`).join('');
  function ofereci(n) { mesaByN(n).ofer = now(); save(); toast('Volto a lembrar em 40 minutos'); }

  /* ---------- dono ---------- */
  const abertos = () => S.chamados.filter(c => !c.ok && (c.tipo === 'garcom' || c.tipo === 'conta'));
  const meusOuLivres = () => abertos().filter(c => !c.por || c.por === eu());
  function relatorio() {
    const l = S.chamados.filter(c => c.ini && c.por && now() - c.em < 48 * 36e5 && TIPOS.includes(c.tipo)), g = {}; l.forEach(c => { const x = g[c.por] || (g[c.por] = [0, 0]); x[0]++; x[1] += Math.max(0, c.ini - c.em) / 1000; }); const n = l.length, md = n ? l.reduce((a, c) => a + Math.max(0, c.ini - c.em) / 1000, 0) / n : 0;
    const nt = S.chamados.filter(c => c.tipo === 'nota' && now() - c.em < 48 * 36e5), rn = nt.filter(c => c.nota <= 3).slice(-5).reverse(), nota = nt.length ? `<p>Nota do atendimento: <b>${(nt.reduce((a, c) => a + c.nota, 0) / nt.length).toFixed(1).replace('.', ',')}</b> em ${plural(nt.length, 'avaliação', 'avaliações')}.</p>${rn.map(c => `<div class="tot small"><span>${esc(mn(c.mesa))}, ${hhmm(c.em)}</span><span>Nota ${c.nota}${c.motivo ? ': ' + esc(c.motivo) : ''}</span></div>`).join('')}` : '';
    return `<div class="card at-rel"><h3>Atendimento às mesas</h3>${n ? `<p>Em média, alguém vai à mesa em <b>${seg(md)}</b>.</p><table class="tbl"><tr><th>Garçom</th><th>Foi à mesa</th><th>Tempo para ir</th></tr>${Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${plural(x[0], 'vez', 'vezes')}</td><td>${seg(x[1] / x[0])}</td></tr>`).join('')}</table><p class="mut small">Chamados e pagamentos dos últimos 2 dias.</p>` : '<p class="mut small">Quando os garçons tocarem em Tô indo, o tempo de cada um aparece aqui.</p>'}${nota}</div>`;
  }
  window.PCAtende = { acerta, tarefas, lista, barra, vou, passar, fim, feito, ficha, agradeci, receber, recebe, chegou, confere, trocaSom, cliente, ajuda, doSetor, doSetorBt, doSetorL, ajustes, trocaPausa, liga, testa, contaServidor, nota, daNota, porque, ofereci, motivo, desiste, pagar, muda, confirma, abertos, meusOuLivres, relatorio };
})();
