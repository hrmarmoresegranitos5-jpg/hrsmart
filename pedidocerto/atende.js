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
    pix: ic('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>'), pagou: ic('<path d="M5 12.500l4.500 4.500L19 7"/>'), pronto: ic('<path d="M4 17.500h16M6 17.500a6 6 0 0 1 12 0M12 11.500V9M10.500 9h3"/>')
  };
  const TIPOS = ['garcom', 'conta', 'pagando', 'pagou'], motivos = () => ['Fazer um pedido', S.loja.ramo === 'bar' ? 'Copo e gelo' : 'Talheres', 'Guardanapo', 'Limpar a mesa', 'Tirar uma dúvida'];
  const r2 = v => Math.round(v * 100) / 100, recebe = () => modOn('garrecebe');

  /* ---------- a cada gravação ---------- */
  function acerta() {
    for (const p of S.pagamentos) {   // pagou: alguém passa na mesa e agradece (menos quando foi o próprio garçom que recebeu)
      if (p.mesa == null || p.fechado || now() - p.em > MINU || S.garcons.some(g => g.nome === p.por)) continue;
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
    const l = S.chamados.filter(c => !c.ok && TIPOS.includes(c.tipo) && mesaByN(c.mesa) && !(c.tipo === 'pagando' && now() - c.em > PIXVAI)).map(c => ({ k: 'c', id: c.id, mesa: c.mesa, tipo: c.tipo, em: c.volta || c.em, por: c.por || '', indo: c.indo || 0, c }));
    const g = new Map(); for (const o of prontosNaoEntregues(S)) { if (o.p.tipo !== 'mesa') continue; const t = g.get(o.p.id) || { k: 'p', id: 'p' + o.p.id, pid: o.p.id, mesa: o.p.mesa, tipo: 'pronto', em: o.it.prontoEm || o.p.em, por: o.it.leva || '', indo: o.it.levaEm || 0, its: [] }; t.its.push(o.it); if (!o.it.leva) { t.por = ''; t.indo = 0; } g.set(o.p.id, t); }
    return [...l, ...g.values()].sort((a, b) => a.em - b.em);
  }
  const acha = id => tarefas().find(t => t.id === id);
  function txt(t) {
    const m = mesaByN(t.mesa), c = t.c || {}, q = c.quem ? esc(c.quem) : '';
    if (t.tipo === 'pronto') return { i: I.pronto, t: 'Pedido pronto', s: t.its.map(i => i.qtd + 'x ' + esc(i.nome)).join(', '), l: 'Leve à mesa' };
    if (t.tipo === 'pagou') { const s = PCContas.sit(m), tudo = s.k === 'paga'; return { i: I.pagou, t: tudo ? 'Pagou tudo' : `${q || 'Alguém'} pagou ${brl(c.valor)}`, s: tudo ? `${brl(s.ct.pago)}${q ? ', por último ' + q : ''}` : `Ainda falta ${brl(s.ct.resta)} na mesa`, l: 'Passe na mesa e agradeça' }; }
    if (t.tipo === 'pagando') return { i: I.pix, t: `${q || 'O cliente'} está pagando`, s: `${brl(c.valor)} no Pix, pelo celular`, l: 'Não precisa ir. O aviso chega quando cair' };
    if (t.tipo === 'conta') {
      if (!c.forma) return { i: I.conta, t: 'Pediu a conta', s: 'Falta ' + brl(conta(m).resta), l: '' };
      const tr = c.troco > c.valor + CENT ? r2(c.troco - c.valor) : 0;
      return { i: c.forma === 'Cartão' ? I.cartao : I.dinheiro, t: `${q || 'A mesa'} quer pagar`, s: `${brl(c.valor)} ${c.forma === 'Cartão' ? 'no cartão' : 'em dinheiro'}`, l: c.forma === 'Cartão' ? 'Leve a maquininha' : tr ? `Leve ${brl(tr)} de troco` : 'Valor certo, sem troco' };
    }
    return { i: I.garcom, t: c.motivo ? esc(c.motivo) : 'Está chamando', s: c.motivo ? 'O cliente chamou' : 'O cliente quer falar com você', l: '' };
  }
  const atrasa = t => !t.por && t.tipo !== 'pagando' && now() - t.em > SEM;
  const seg = s => s < 60 ? Math.max(1, Math.round(s)) + ' s' : Math.floor(s / 60) + ' min' + (Math.round(s % 60) ? ' ' + Math.round(s % 60) + ' s' : '');
  const classe = t => `at-${t.tipo}${atrasa(t) ? ' at-tarde' : ''}`;
  function linha(t, minha) {
    const x = txt(t), velho = parado(t) && !minha, id = esc(t.id);
    const nota = velho ? `<em>${esc(t.por)} disse que ia há ${Math.floor((now() - t.indo) / MINU)} min</em>` : atrasa(t) ? `<em>Ninguém foi ainda</em>` : '';
    const bt = minha ? `<div class="at-bts"><button class="btn ok hr-bt3d" onclick="PCAtende.feito('${id}')">${t.tipo === 'pronto' ? 'Entreguei' : t.tipo === 'pagou' ? 'Agradecer' : t.c.valor && recebe() ? 'Receber' : 'Atendi'}</button><button class="btn" onclick="PCAtende.passar('${id}')">Passar</button></div>` : t.tipo === 'pagando' ? '' : `<button class="btn acc hr-bt3d" onclick="PCAtende.vou('${id}')">Tô indo</button>`;
    return `<div class="gav-it ${classe(t)}${minha ? ' at-minha' : ''}" data-at="${id}"${minha || t.tipo === 'pagando' ? '' : puxa(['Tô indo', 'pxVou', { id: t.id }, 1])}><span class="at-ic">${x.i}</span><div class="grow"><b>${esc(mn(t.mesa))}</b><div class="at-t">${x.t}</div><div class="small">${x.s}</div>${x.l ? `<div class="at-l">${x.l}</div>` : ''}${nota}<div class="small mut">há <span data-t="${t.em}"></span></div></div>${bt}</div>`;
  }
  function lista() {
    const l = tarefas(), mi = l.filter(t => t.por && t.por === eu()), li = l.filter(t => t.por !== eu() && (!t.por || parado(t))).sort((a, b) => (a.tipo === 'pagando') - (b.tipo === 'pagando') || a.em - b.em), ou = l.filter(t => t.por && t.por !== eu() && !parado(t)), din = PCContas.avisosHTML();
    setTimeout(confere, 0);
    return { n: li.filter(t => t.tipo !== 'pagando').length + mi.length + PCContas.avisos().length, html: `${mi.length ? `<div class="gsec">Você está indo</div><div class="gavisos">${mi.map(t => linha(t, 1)).join('')}</div>` : ''}${li.length || din ? `<div class="gsec">Fazer agora</div><div class="gavisos">${li.map(t => linha(t)).join('')}${din}</div>` : ''}${ou.length ? `<p class="at-col">${ou.map(t => `<span><b>${esc(t.por)}</b> está indo na ${esc(mn(t.mesa))}</span>`).join('')}</p>` : ''}` };
  }
  function barra() {
    const on = som(), fora = NUV ? PCNuvem.botaoAviso('Avisar com a tela fechada') : 'Notification' in window && Notification.permission === 'default' ? '<button class="btn" onclick="PCAtende.fora()">Avisar fora do app</button>' : '';
    return `<div class="at-cfg noprint"><button class="btn" aria-pressed="${on}" onclick="PCAtende.trocaSom()">${on ? 'Som ligado' : 'Som desligado'}</button>${fora}</div>`;
  }

  /* ---------- assumir, passar e concluir ---------- */
  const naTarefa = (t, f) => { if (t.k === 'c') f(t.c); else t.its.forEach(f); };
  function vou(id) {
    if (!eu()) return; const t = acha(id); if (!t) return toast('Este chamado já foi resolvido');
    if (t.por && t.por !== eu() && !parado(t)) return toast(`${t.por} já está indo na ${mn(t.mesa)}`);
    if (trava('vou' + id, 600)) return;
    naTarefa(t, o => { if (t.k === 'c') { o.por = eu(); o.indo = now(); if (!o.ini) o.ini = o.indo; } else { o.leva = eu(); o.levaEm = now(); } });
    log(`Foi na ${mn(t.mesa)}: ${t.tipo === 'pronto' ? 'pedido pronto' : t.tipo === 'pagou' ? 'agradecer' : t.tipo === 'conta' ? 'receber' : 'chamado'}`); save();
    if (t.tipo === 'pagou' || t.c && t.c.valor) ficha(id); else toast(`${mn(t.mesa)} é sua. Sumiu para os outros.`);
  }
  function passar(id) { const t = acha(id); if (!t || t.por !== eu()) return; naTarefa(t, o => { if (t.k === 'c') { delete o.por; delete o.indo; o.volta = now(); } else { delete o.leva; delete o.levaEm; } }); VISTO.add(chave({ ...t, por: '', em: t.k === 'c' ? t.c.volta : t.em })); closeModal(); save(); toast('Voltou para os outros garçons'); }
  function fim(id) { const t = acha(id); if (!t) return; if (t.k === 'p') { t.its.forEach(i => { i.status = 'entregue'; }); } else { t.c.ok = true; t.c.fim = now(); if (!t.c.por) t.c.por = eu(); } save(); }
  function feito(id) { const t = acha(id); if (!t) return; if (t.tipo === 'pagou' || t.c && t.c.valor && recebe()) return ficha(id); fim(id); toast(t.tipo === 'pronto' ? 'Entregue' : 'Atendido'); }
  // tudo o que o garçom precisa saber antes de chegar à mesa
  function ficha(id) {
    const t = acha(id); if (!t || t.k !== 'c') return; const m = mesaByN(t.mesa), c = t.c, x = txt(t), s = PCContas.sit(m);
    if (t.tipo !== 'pagou') return receber(t.mesa, c);
    const its = pedidosMesa(m).flatMap(p => p.itens).filter(i => i.status !== 'cancelado' && (s.k === 'paga' || !c.quem || i.quem === c.quem)), falta = its.filter(i => i.status !== 'entregue'), q = c.quem && s.k !== 'paga' ? c.quem : '', min = m.abertaEm ? Math.round((now() - m.abertaEm) / MINU) : 0, pg = pagsMesa(m).slice().sort((a, b) => a.em - b.em), meu = s.k === 'paga' ? pg : pg.filter(p => 'ag' + p.id === c.id);
    modal(`<h3>${esc(mn(t.mesa))}: agradecer</h3><div class="ct-topo paga"><span class="ct-ok">${I.pagou}</span><span><b>${x.t}</b><small>${x.s}</small></span></div>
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
    modal(`<h3>Receber na ${esc(mn(n))}</h3>${c.forma ? `<div class="ct-topo"><span class="at-ic">${txt({ tipo: 'conta', mesa: n, c }).i}</span><span><b>${dica}</b><small>${c.quem ? esc(c.quem) + ' pediu para pagar ' : 'Pediu para pagar '}${brl(c.valor)} ${c.forma === 'Cartão' ? 'no cartão' : 'em dinheiro'}.</small></span></div>` : ''}
      ${dev.length ? `<div class="chips at-de" role="group" aria-label="Quem vai pagar">${[['', 'Tudo', ct.resta], ...dev.map(x => [x.quem, x.quem, x.falta])].map(([k, t, val]) => `<button class="chip ${k === q ? 'on' : ''}" aria-pressed="${k === q}" data-q="${esc(k)}" data-v="${val}">${esc(t)} ${brl(val)}</button>`).join('')}</div>` : ''}
      <label class="f" for="atV">Valor a receber</label><input id="atV" type="number" step="0.01" inputmode="decimal" value="${v.toFixed(2)}"><p class="mut small">Falta ${brl(ct.resta)} na mesa.</p>
      <div class="ck-g"><button class="btn ${c.forma !== 'Dinheiro' ? 'acc' : ''} at-g" data-f="Cartão">Cartão</button><button class="btn ${c.forma === 'Dinheiro' ? 'acc' : ''} at-g" data-f="Dinheiro">Dinheiro</button></div>`);
    const box = $('#mbox'), iv = $('#atV'); iv.oninput = () => { q = ''; box.querySelectorAll('.at-de .chip').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); };
    box.querySelectorAll('.at-de .chip').forEach(b => b.onclick = () => { q = b.dataset.q; iv.value = (+b.dataset.v).toFixed(2); box.querySelectorAll('.at-de .chip').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', String(o === b)); }); });
    box.querySelectorAll('.at-g').forEach(b => b.onclick = () => { const val = +iv.value; if (!(val > 0)) return toast('Digite o valor'); if (val > conta(m).resta + CENT) return toast('Só falta ' + brl(conta(m).resta)); cxReceber('m', n, b.dataset.f, null, { v: val, q, ch: c.id, feito: () => toast(conta(m).resta <= CENT ? `${mn(n)} pagou tudo. Pode liberar.` : `Recebido. Falta ${brl(conta(m).resta)}`) }); });
  }

  /* ---------- avisos que caem na tela ---------- */
  const VISTO = new Set(), CART = new Map(); let comecou = '', marca = '';
  const chave = t => `${t.id}|${t.k === 'c' ? t.em : t.its.length}|${atrasa(t) ? Math.floor((now() - t.em) / SEM) : 0}`;
  const som = () => { try { return LS.getItem('pc_at_som') !== '0'; } catch (e) { return true; } };
  function trocaSom() { const v = !som(); LS.setItem('pc_at_som', v ? '1' : '0'); if (v) toca('garcom'); render(); }
  function toca(tipo) {
    try { navigator.vibrate && navigator.vibrate(tipo === 'pagou' ? [40, 60, 90] : [120, 80, 120]); } catch (e) { } if (!som()) return;
    try { const a = new (window.AudioContext || window.webkitAudioContext)(), N = tipo === 'pagou' ? [784, 988, 1319] : tipo === 'pronto' ? [659, 659] : [988, 784, 988]; N.forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .14; o.frequency.value = f; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.start(t); o.stop(t + .32); }); setTimeout(() => a.close(), 1200); } catch (e) { }
  }
  async function fora() { try { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Avisos ligados neste celular' : 'O celular bloqueou os avisos. Libere nas configurações do navegador.'); } catch (e) { toast('Este navegador não mostra avisos'); } render(); }
  function escondido(t) {   // na nuvem quem avisa com a tela fechada é o servidor
    if (NUV || !document.hidden || !('Notification' in window) || Notification.permission !== 'granted') return; const x = txt(t), d = document.createElement('i'), limpo = h => { d.innerHTML = h; return d.textContent; };
    const o = { body: limpo([x.s, x.l].filter(Boolean).join('. ')), icon: 'icons/icon-192.png', tag: 'at' + t.id, renotify: true }, tt = mn(t.mesa) + ': ' + limpo(x.t);
    try { (navigator.serviceWorker ? navigator.serviceWorker.getRegistration() : Promise.resolve()).then(r => r ? r.showNotification(tt, o) : new Notification(tt, o)).catch(() => { }); } catch (e) { }
  }
  function caixa() { let q = document.getElementById('atQ'); if (!q) { q = document.createElement('div'); q.id = 'atQ'; q.className = 'noprint'; q.setAttribute('role', 'region'); q.setAttribute('aria-label', 'Avisos das mesas'); q.setAttribute('aria-live', 'assertive'); document.body.append(q); } return q; }
  function tira(id, rec) { const c = CART.get(id); if (!c) return; CART.delete(id); clearTimeout(c.t); if (rec) { c.el.classList.add('foi'); c.el.innerHTML = `<span class="at-ic">${I.pagou}</span><div class="grow"><b>${rec}</b></div>`; } setTimeout(() => { c.el.classList.add('sai'); setTimeout(() => c.el.remove(), calmo() ? 0 : 300); }, rec ? 1500 : 0); }
  function cai(t) {
    tira(t.id); const x = txt(t), el = document.createElement('div'); el.className = `at-cai ${classe(t)}`; el.dataset.id = t.id;
    el.innerHTML = `<span class="at-ic">${x.i}</span><div class="grow"><b>${esc(mn(t.mesa))}</b><div class="at-t">${x.t}</div><div class="small">${x.s}</div>${x.l ? `<div class="at-l">${x.l}</div>` : ''}${atrasa(t) ? `<em>Há ${Math.floor((now() - t.em) / MINU)} min sem ninguém ir</em>` : ''}</div><button class="at-x" aria-label="Fechar aviso">✕</button>${t.tipo === 'pagando' ? '' : '<button class="btn acc at-vou">Tô indo</button>'}`;
    el.querySelector('.at-x').onclick = () => tira(t.id); const v = el.querySelector('.at-vou'); if (v) v.onclick = () => { tira(t.id); vou(t.id); };
    caixa().prepend(el); CART.set(t.id, { el, t: setTimeout(() => tira(t.id), t.tipo === 'pagando' ? 6000 : 14000) });
    const ids = [...CART.keys()]; if (ids.length > 3) tira(ids[0]);   // os demais continuam em Fazer agora
  }
  function confere() {
    if (ui.view !== 'garcom' || !eu()) { [...CART.keys()].forEach(k => tira(k)); return; }
    const l = tarefas(), livres = l.filter(t => !t.por || t.por !== eu() && parado(t)), pri = comecou !== eu(); if (pri) comecou = eu();
    for (const id of [...CART.keys()]) { const t = l.find(x => x.id === id); if (!t) tira(id); else if (t.por && !parado(t)) tira(id, t.por === eu() ? '' : `${esc(t.por)} está indo na ${esc(mn(t.mesa))}`); }
    for (const t of livres) { const c = CART.get(t.id); if (c) { const x = txt(t); c.el.querySelector('.at-t').innerHTML = x.t; c.el.querySelector('.small').innerHTML = x.s; } }   // o cliente disse o que precisa depois de chamar
    const nv = livres.filter(t => !VISTO.has(chave(t))); nv.forEach(t => VISTO.add(chave(t)));
    const m = pri ? nv.filter(t => now() - t.em < NOVO) : nv; if (!m.length) return;
    m.slice(-3).forEach(t => { cai(t); escondido(t); }); const f = m.filter(t => t.tipo !== 'pagando'); if (f.length) toca(f.some(t => t.tipo === 'garcom' || t.tipo === 'conta') ? 'garcom' : f[f.length - 1].tipo);
  }
  setInterval(() => {   // passou do tempo sem ninguém ir: cai de novo, e a lista se atualiza
    if (typeof S === 'undefined' || !S) return; confere(); if (ui.view !== 'garcom' || !eu()) return;
    const k = tarefas().map(t => t.id + atrasa(t) + parado(t)).join(); if (k !== marca) { const era = marca; marca = k; if (era && !document.activeElement?.matches('input,textarea,select')) render(); }
  }, 5000);
  function chegou(old) {
    const era = new Map(old.chamados.map(c => [c.id, c]));
    if (ui.view === 'garcom' && eu()) { for (const c of S.chamados) { const o = era.get(c.id); if (!o || o.ok || o.por !== eu()) continue; if (c.por && c.por !== eu()) toast(`${c.por} ficou com a ${mn(c.mesa)}`); else if (c.ok && c.cancelou) toast(`${mn(c.mesa)} não precisa mais`); } setTimeout(confere, 0); }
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
  function valorDe(P, o) { return P.q === 'eu' && o.x ? o.x.falta : P.q === 'div' ? Math.min(o.ct.resta, Math.ceil(o.ct.resta / P.d * 100 - 1e-6) / 100) : o.ct.resta; }
  function pagar(n) { const m = mesaByN(n), o = opcoes(m), pix = !NUV || !!S.loja.pixChave; ui.pg = { n, q: o.x ? 'eu' : 'toda', d: 2, f: pix ? 'Pix' : 'Cartão', tr: 0 }; $('#modal').classList.remove('on'); telaPagar(); }
  function muda(k, v) { const P = ui.pg, t = $('#fidtel'); if (t) { P.tel = t.value; P.telok = $('#fidok').checked; } if (k === 'd') P.d = Math.max(2, Math.min(20, P.d + v)); else P[k] = v; if (k === 'q' || k === 'd') P.tr = 0; telaPagar(); if (P.f === 'Dinheiro' && (k === 'f' || k === 'tr')) $('#mbox').scrollTo({ top: 9e4, behavior: calmo() ? 'auto' : 'smooth' }); }
  function telaPagar() {
    const P = ui.pg, m = mesaByN(P.n), o = opcoes(m), ct = o.ct, pix = !NUV || !!S.loja.pixChave;
    const its = pedidosMesa(m).flatMap(p => p.itens.filter(i => i.status !== 'cancelado')), resumo = `<div class="at-itens">${its.map(i => `<div class="tot small"><span>${i.qtd}x ${esc(i.nome)}${i.quem ? ` <span class="mut">${esc(i.quem)}</span>` : ''}</span><span>${brl(itemTotal(i))}</span></div>`).join('')}</div><div class="tot small"><span>Consumo</span><span>${brl(ct.sub)}</span></div>${ct.serv ? `<div class="tot small"><span>Serviço ${S.loja.taxa}%</span><span>${brl(ct.serv)}</span></div>` : ''}${ct.couv ? PCBar.linhaCouv(m) : ''}${ct.pago ? `<div class="tot small at-pg"><span>Já pago</span><span>− ${brl(ct.pago)}</span></div>` : ''}<div class="tot big"><span>Falta na mesa</span><span>${brl(ct.resta)}</span></div>`;
    if (ct.resta <= CENT) return modal(`<h3>Conta da ${esc(mn(P.n))}</h3>${resumo}<div class="okbox">Tudo pago. Obrigado pela visita!</div>`);
    if (P.q === 'eu' && !o.x) P.q = 'toda'; const v = P.v = valorDe(P, o), op = (k, val, t, s, on) => `<button class="ck-b ${on ? 'on' : ''}" aria-pressed="${!!on}" onclick="PCAtende.muda('${k}','${val}')"><b>${t}</b><small>${s}</small></button>`, vem = recebe();
    modal(`<h3>Pagar a conta</h3>${o.pago ? `<div class="okbox">Sua parte já está paga, ${esc(PCBar.eu())}.</div>` : ''}<div class="ck">${resumo}</div>
      <div class="ck at-q"><h4>Quanto você vai pagar?</h4><div class="ck-g">${o.x ? op('q', 'eu', 'Minha parte', brl(o.x.falta), P.q === 'eu') : ''}${op('q', 'toda', o.x || ct.pago ? 'Tudo o que falta' : 'A conta toda', brl(ct.resta), P.q === 'toda')}${op('q', 'div', 'Dividir igual', 'Escolha em quantos', P.q === 'div')}</div>
      ${P.q === 'div' ? `<div class="at-div"><button class="btn" aria-label="Menos uma pessoa" onclick="PCAtende.muda('d',-1)">−</button><span><b>${P.d} pessoas</b><small>${brl(v)} cada</small></span><button class="btn" aria-label="Mais uma pessoa" onclick="PCAtende.muda('d',1)">+</button></div>` : ''}</div>
      <div class="ck at-f"><h4>Como você vai pagar?</h4><div class="ck-g ck-p">${pix ? op('f', 'Pix', 'Pix', 'Aqui no celular', P.f === 'Pix') : ''}${op('f', 'Cartão', 'Cartão', vem ? 'O garçom leva a maquininha' : 'No caixa', P.f === 'Cartão')}${op('f', 'Dinheiro', 'Dinheiro', vem ? 'O garçom recebe na mesa' : 'No caixa', P.f === 'Dinheiro')}</div>
      ${P.f === 'Dinheiro' ? `<label class="f" for="atTr">Vai precisar de troco? Para quanto?</label><div class="at-tr">${[0, ...[10, 20, 50, 100, 200].map(x => Math.ceil(v / x) * x).filter((x, i, a) => x > v && a.indexOf(x) === i).slice(0, 3)].map(x => `<button class="chip ${P.tr === x ? 'on' : ''}" aria-pressed="${P.tr === x}" onclick="PCAtende.muda('tr',${x})">${x ? brl(x) : 'Valor certo'}</button>`).join('')}</div><input id="atTr" type="number" inputmode="decimal" placeholder="Outro valor" value="${P.tr || ''}" onchange="PCAtende.muda('tr',Math.max(0,Math.min(5000,+this.value||0)))">${P.tr ? `<p class="small">${troco(v, P.tr) ? `Troco de <b>${brl(troco(v, P.tr))}</b>. O garçom já leva.` : 'Esse valor não cobre a conta.'}</p>` : ''}` : ''}
      ${P.f === 'Pix' && !NUV ? `<details class="at-fid" ${P.tel && P.telok ? 'open' : ''}><summary>Ganhar pontos de fidelidade</summary><label class="f" for="fidtel">Seu WhatsApp</label><input id="fidtel" inputmode="tel" placeholder="74 9 9999-9999" autocomplete="tel" value="${esc(P.tel ?? (ui.cli.tel || telSalvo() || ''))}"><label class="opt small"><input type="checkbox" id="fidok" ${P.telok ? 'checked' : ''}> <span>Li e aceito a <a href="privacidade.html" target="_blank">política de privacidade</a> para guardar meu WhatsApp e meus pontos</span></label></details>` : ''}</div>
      <div class="ck-pe"><button class="btn acc hr-bt3d at-ok" onclick="PCAtende.confirma()">${P.f === 'Pix' ? 'Pagar' : 'Chamar para pagar'} ${brl(v)}</button></div>`);
  }
  const MEUS = 'pc_meus_ch', meus = () => { try { return JSON.parse(SS.getItem(MEUS) || '[]'); } catch (e) { return []; } };
  function pede(x) {   // um pedido de pagamento por pessoa: escolher outra forma troca o anterior
    const l = meus(); S.chamados.forEach(c => { if (!c.ok && c.mesa === x.mesa && ['conta', 'pagando'].includes(c.tipo) && (l.includes(c.id) || c.quem && c.quem === x.quem)) { c.ok = true; c.cancelou = 1; } });
    const id = uid(); SS.setItem(MEUS, JSON.stringify([...l, id].slice(-9))); S.chamados.push({ id, em: now(), ok: false, ...x }); const m = mesaByN(x.mesa); if (x.tipo === 'conta' && m.status === 'aberta') m.status = 'conta'; save();
  }
  function confirma() {
    const P = ui.pg, m = mesaByN(P.n), o = opcoes(m), v = r2(valorDe(P, o)); if (o.ct.resta <= CENT) return telaPagar(); if (Math.abs(v - P.v) > CENT || P.q === 'eu' && !o.x) { telaPagar(); return toast('A conta mudou agora. Confira o valor.'); }
    if (P.f === 'Dinheiro' && P.tr && P.tr < v - CENT) return toast('O valor para troco é menor que a conta');
    const quem = P.q === 'eu' && o.x ? o.x.quem : '', x = { mesa: P.n, valor: v, forma: P.f, ...(quem ? { quem } : {}) };
    if (P.f !== 'Pix') { if (trava('pede' + P.n)) return; pede({ ...x, tipo: 'conta', ...(P.f === 'Dinheiro' && P.tr ? { troco: P.tr } : {}) }); closeModal(); scrollTo({ top: 0, behavior: 'instant' }); return toast(recebe() ? 'Pronto. Um garçom vai até você.' : 'Avisado. Pague no caixa.'); }
    let tel = ''; const t = $('#fidtel'); if (t && $('#fidok').checked && so(t.value)) { tel = t.value; consentiu(tel); ui.cli.tel = tel; } else if (t && so(t.value) && so(t.value) !== so(telSalvo()) && !$('#fidok').checked) return toast('Para ganhar pontos, marque que aceita a política de privacidade');
    pede({ ...x, tipo: 'pagando' });
    pagarPix(v, mn(P.n) + (quem ? ' · ' + quem : ''), { mesa: P.n, ...(quem ? { quem } : {}), ...(tel ? { tel } : {}) }, () => { if (conta(m).resta <= CENT) m.status = 'paga'; });
  }

  /* ---------- dono ---------- */
  const abertos = () => S.chamados.filter(c => !c.ok && (c.tipo === 'garcom' || c.tipo === 'conta'));
  const meusOuLivres = () => abertos().filter(c => !c.por || c.por === eu());
  function relatorio() {
    const l = S.chamados.filter(c => c.ini && c.por && now() - c.em < 48 * 36e5 && TIPOS.includes(c.tipo)), g = {}; l.forEach(c => { const x = g[c.por] || (g[c.por] = [0, 0]); x[0]++; x[1] += Math.max(0, c.ini - c.em) / 1000; }); const n = l.length, md = n ? l.reduce((a, c) => a + Math.max(0, c.ini - c.em) / 1000, 0) / n : 0;
    return `<div class="card at-rel"><h3>Atendimento às mesas</h3>${n ? `<p>Em média, alguém vai à mesa em <b>${seg(md)}</b>.</p><table class="tbl"><tr><th>Garçom</th><th>Foi à mesa</th><th>Tempo para ir</th></tr>${Object.entries(g).sort((a, b) => b[1][0] - a[1][0]).map(([k, x]) => `<tr><td>${esc(k)}</td><td>${plural(x[0], 'vez', 'vezes')}</td><td>${seg(x[1] / x[0])}</td></tr>`).join('')}</table><p class="mut small">Chamados e pagamentos dos últimos 2 dias.</p>` : '<p class="mut small">Quando os garçons tocarem em Tô indo, o tempo de cada um aparece aqui.</p>'}</div>`;
  }
  window.PCAtende = { acerta, tarefas, lista, barra, vou, passar, fim, feito, ficha, agradeci, receber, recebe, chegou, confere, trocaSom, fora, cliente, motivo, desiste, pagar, muda, confirma, abertos, meusOuLivres, relatorio };
})();
