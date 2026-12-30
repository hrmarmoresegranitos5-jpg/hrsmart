/* Contas das mesas: quem já pagou, quem falta, mesa paga esperando liberar, comprovante do cliente e conferência na saída.
   A situação sai sempre da conta (consumo menos pagamentos), nunca só do rótulo da mesa: pediu depois de pagar, volta a dever na hora. */
(function () {
  'use strict';
  const CENT = .009, DEZ = 10 * 6e4;
  const ordem = m => pagsMesa(m).slice().sort((a, b) => a.em - b.em);
  // 4 números tirados do pagamento: o mesmo aparece no celular do cliente e no do garçom
  const codigo = id => { let h = 0x811c9dc5; for (const c of String(id)) { h ^= c.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return String(1000 + h % 9000); };
  const forma = p => p.tipo ? (p.parcelas > 1 ? `Crédito ${p.parcelas}x` : p.tipo) : p.forma;
  const quemRecebeu = p => p.por === 'cliente' || p.auto ? 'pelo celular do cliente' : p.por ? 'recebeu: ' + p.por : '';

  function sit(m) {
    const ct = conta(m); let k = m.status === 'livre' ? 'livre' : 'aberta';
    if (k !== 'livre') { if (ct.devolve > CENT) k = 'devolve'; else if (ct.total > 0 && ct.resta <= CENT) k = 'paga'; else if (ct.pago > CENT) k = 'parte'; else if (m.status === 'conta') k = 'conta'; }
    const ult = ordem(m).pop(), novo = ult && pedidosMesa(m).some(p => p.em > ult.em && p.itens.some(i => i.status !== 'cancelado'));
    return { k, ct, ult, depois: k === 'parte' && !!m.quitou && novo };
  }
  // chamado a cada gravação: o rótulo da mesa acompanha a conta, e quem quitou a sua parte fica marcado
  function acerta() {
    for (const m of S.mesas) {
      if (m.status === 'livre') { if (m.quitou || m.contaEm) { delete m.quitou; delete m.contaEm; } continue; }
      const ct = conta(m);
      if (ct.total > 0 && ct.resta <= CENT) { if (m.status !== 'paga') m.status = 'paga'; if (!m.quitou) m.quitou = now(); }
      else if (m.status === 'paga') m.status = 'aberta';
      if (m.status === 'conta' && !m.contaEm) m.contaEm = now(); else if (m.status !== 'conta' && m.contaEm) delete m.contaEm;
      const r = window.PCBar && PCBar.porPessoa(m);
      if (r) r.l.forEach(x => { if (x.falta > CENT || x.fechou) return; const p = ordem(m).filter(p => p.quem === x.quem).pop(); if (p && !p.fecha) { p.fecha = 1; p.cob = pedidosMesa(m).filter(d => d.itens.some(i => i.quem === x.quem)).map(d => d.id); } });   // cob: os pedidos que este pagamento cobriu (um pedido que chegou junto não cai na conta do amigo)
    }
  }

  /* ---------- app do garçom ---------- */
  const TX = { aberta: 'falta pagar', conta: 'pediu a conta', parte: 'pagou uma parte', paga: 'tudo pago', devolve: 'pagou a mais' };
  const V = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7"/></svg>';
  function pessoas(m) { const r = window.PCBar && PCBar.porPessoa(m); return r ? r.l : null; }
  function faixa(m) {
    const s = sit(m), min = m.abertaEm ? Math.floor((now() - m.abertaEm) / 6e4) : 0;
    if (s.k === 'livre') return '<span class="gst">livre</span>';
    if (s.k === 'devolve') return `<span class="gtot">devolver ${brl(s.ct.devolve)}</span><span class="gst">pagou a mais</span>`;
    if (s.k === 'paga') return `<span class="ct-pago">${V}Pago</span><span class="gst">pode liberar</span>`;
    if (s.k === 'parte') return `<span class="gtot">falta ${brl(s.ct.resta)}</span><span class="gst">${s.depois ? 'pediu de novo' : 'pagou parte'}</span>`;
    return `<span class="gtot">${brl(s.ct.total)}</span><span class="gst">${s.k === 'conta' ? 'pediu conta' : min < 1 ? 'agora' : min + ' min'}</span>`;
  }
  const classe = m => { const s = sit(m); return `ct-${s.k}`; };
  const parte = m => { const c = conta(m); return c.total > 0 ? Math.min(100, Math.round(c.pago / c.total * 100)) : 0; };
  function filtro() {
    const oc = S.mesas.filter(m => m.status !== 'livre'), pg = oc.filter(m => sit(m).k === 'paga').length, f = ui.gar.fil || '';
     const B = [['', 'Todas', PCNumero.vis().length], ['deve', 'Falta pagar', oc.length - pg], ['paga', 'Pagas', pg]];
    return `<div class="ct-fil" role="group" aria-label="Mostrar mesas">${B.map(([k, t, n]) => `<button class="chip ${f === k ? 'on' : ''}" aria-pressed="${f === k}" onclick="ui.gar.fil='${k}';ui.gar.mesa=null;render()">${t} <b>${n}</b></button>`).join('')}</div>${S.pagamentos.some(p => p.mesa != null && now() - p.em < 18 * 36e5) ? '<button class="btn ct-conf" onclick="PCContas.conferir()">Conferir saída do cliente</button>' : ''}`;
  }
  const passa = m => { const f = ui.gar.fil; if (!f) return true; const k = sit(m).k; return f === 'paga' ? k === 'paga' : k !== 'livre' && k !== 'paga'; };
  // o que o garçom precisa saber sobre dinheiro, sem ninguém avisar
  function avisos() {
    const l = [];
    for (const m of S.mesas) {
      const s = sit(m); if (s.k === 'livre') continue;
      if (s.k === 'devolve') l.push({ c: 'deve', m, t: `Pagou a mais. Devolver ${brl(s.ct.devolve)} ao cliente`, b: 'Ver', f: `selMesaGar(${m.n})` });
      else if (s.k === 'paga') { if (!S.chamados.some(c => !c.ok && c.tipo === 'pagou' && c.mesa === m.n)) l.push({ c: 'paga', m, t: 'Tudo pago. Não cobre mais nada.', b: 'Liberar', f: `PCContas.liberar(${m.n})` }); }
      else if (s.depois) l.push({ c: 'deve', m, t: `Pediu depois de pagar. Falta ${brl(s.ct.resta)}`, b: 'Ver', f: `selMesaGar(${m.n})` });
      else if (m.status === 'conta' && m.contaEm && now() - m.contaEm > DEZ && !S.chamados.some(c => !c.ok && c.mesa === m.n && c.tipo === 'conta')) l.push({ c: 'deve', m, t: `Pediu a conta há ${Math.floor((now() - m.contaEm) / 6e4)} min e ainda falta ${brl(s.ct.resta)}`, b: 'Ver', f: `selMesaGar(${m.n})` });
    }
    return l;
  }
  const avisosHTML = () => avisos().map(a => `<div class="gav-it ct-${a.c}"><span class="gi">${a.c === 'paga' ? '✅' : '🧾'}</span><div class="grow"><b>${esc(mn(a.m.n))}</b><div class="small">${a.t}</div></div><button class="btn ${a.c === 'paga' ? 'ok' : 'acc'} hr-bt3d" onclick="${a.f}">${a.b}</button></div>`).join('');

  function linhaPag(p) { if (p.dev) return `<li><span class="grow"><b>Devolvido ao cliente</b><small>${[p.forma, hhmm(p.em), p.por && 'devolveu: ' + p.por].filter(Boolean).map(esc).join(' · ')}</small></span><span class="ct-v"><b>− ${brl(-p.valor)}</b></span></li>`; return `<li><span class="ct-ok">${V}</span><span class="grow"><b>${esc(p.quem || 'Da mesa')}</b><small>${[forma(p), hhmm(p.em), quemRecebeu(p)].filter(Boolean).map(esc).join(' · ')}</small></span><span class="ct-v"><b>${brl(p.valor)}</b><small>código ${codigo(p.id)}</small></span></li>`; }
  // dentro da mesa: situação em cima, quem pagou e quem falta
  function painel(m, caixa) {
    const s = sit(m), ps = pessoas(m), pgs = ordem(m); if (s.k === 'livre' || !s.ct.total && s.k !== 'devolve') return '';
    const topo = s.k === 'devolve' ? `<div class="ct-topo deve ct-dev"><span class="grow"><b>Devolver ${brl(s.ct.devolve)} ao cliente</b><small>Pagou ${brl(s.ct.pago)} e a conta ficou em ${brl(s.ct.total)}.${podeDev() ? '' : ' Quem devolve é o caixa.'}</small></span>${podeDev() && !caixa ? `<button class="btn acc" onclick="PCContas.devolver(${m.n})">Devolver</button>` : ''}</div>` : s.k === 'paga' ? `<div class="ct-topo paga"><span class="ct-ok">${V}</span><span><b>Tudo pago</b><small>Não cobre mais nada desta mesa.</small></span></div>` : `<div class="ct-topo ${s.depois ? 'deve' : ''}"><span><b>Falta ${brl(s.ct.resta)}</b><small>${s.depois ? 'Pediu mais depois de pagar.' : s.ct.pago > CENT ? `Já pagou ${brl(s.ct.pago)} de ${brl(s.ct.total)}.` : 'Ninguém pagou ainda.'}</small></span></div>`;
    const devem = ps ? ps.filter(x => x.falta > CENT) : [], solto = ps && s.ct.resta - devem.reduce((a, x) => a + x.falta, 0) > .02 ? s.ct.resta - devem.reduce((a, x) => a + x.falta, 0) : 0;
    const nada = caixa && s.k !== 'paga' && !s.depois && s.ct.pago <= CENT; if (nada && !devem.length && !solto) return '';   // no caixa o total já diz isso: não repete
    return `<div class="ct-box">${nada ? '' : topo}${s.ct.pago > CENT ? `<div class="ct-bar" role="img" aria-label="${parte(m)}% pago"><i style="width:${parte(m)}%"></i></div>` : ''}
      ${devem.length || solto ? `<p class="ct-t">Ainda falta</p><ul>${devem.map(x => `<li><span class="grow"><b>${esc(x.quem)}</b>${x.falta < x.valor - CENT ? `<small>já pagou ${brl(x.valor - x.falta)}</small>` : ''}</span>${caixa ? `<button class="btn" onclick="PCBar.cobra(${m.n},${ps.indexOf(x)})">Receber ${brl(x.falta)}</button>` : `<b class="ct-f">${brl(x.falta)}</b>`}</li>`).join('')}${solto ? `<li><span class="grow"><b>Da mesa</b><small>pedido depois que todos pagaram</small></span><b class="ct-f">${brl(solto)}</b></li>` : ''}</ul>` : ''}
      ${pgs.length ? `<p class="ct-t">Já pagou</p><ul>${pgs.map(linhaPag).join('')}</ul>` : ''}
      ${s.k === 'paga' && !caixa ? `<button class="btn ok hr-bt3d ct-lib" onclick="PCContas.liberar(${m.n})">Conferir e liberar a mesa</button>` : ''}</div>`;
  }
  /* Pagou e depois cancelou um item (ou dois aparelhos receberam a mesma conta): a sobra é do cliente. Só libera a mesa depois de devolver, e a saída entra na gaveta */
  const podeDev = () => ui.view !== 'garcom' || PCAtende.recebe();
  function devolver(n) {
    const m = mesaByN(n), v = m && m.status !== 'livre' ? conta(m).devolve : 0; if (!(v > CENT)) { closeModal(); return toast('Não há nada para devolver'); }
    if (!podeDev()) return toast(`Devolver ${brl(v)} ao cliente. Quem devolve é o caixa`);
    const fs = [...new Set([...ordem(m).filter(p => !p.dev).reverse().map(p => p.forma), 'Dinheiro'])], TXT = { Dinheiro: 'Devolvi em dinheiro', Pix: 'Devolvi no Pix', 'Cartão': 'Estornei na maquininha' };
    modal(`<h3>Devolver ${brl(v)}</h3><p>${esc(mn(n))} pagou ${brl(conta(m).pago)} e a conta ficou em ${brl(conta(m).total)}.</p><p class="mut">Devolva primeiro e depois marque como foi. O dono vê isso no registro.</p>${fs.map(f => `<button class="btn ${f === fs[0] ? 'acc hr-bt3d' : ''} ct-lib" data-dv="${esc(f)}">${TXT[f] || 'Devolvi: ' + esc(f)}</button>`).join('')}`);
    document.querySelectorAll('#mbox [data-dv]').forEach(b => { b.onclick = () => {
      const m2 = mesaByN(n), x = m2 && m2.status !== 'livre' ? conta(m2).devolve : 0; if (Math.abs(x - v) > CENT) { closeModal(); render(); return toast(x > CENT ? `Agora a diferença é ${brl(x)}. Confira de novo` : 'A conta mudou. Não há mais nada para devolver'); } if (trava('dv' + n)) return;
      const f = b.dataset.dv; S.pagamentos.push({ id: 'dv' + uid(), mesa: n, valor: -v, forma: f, dev: 1, por: quem(), em: now() }); log(`Devolveu ${brl(v)} em ${f} · ${mn(n)} (${quem()})`); closeModal(); save(); toast('Devolução anotada'); }; });
  }
  function liberar(n) {
    const m = mesaByN(n), s = sit(m); if (s.k === 'devolve') return devolver(n); if (s.k !== 'paga') return toast(s.k === 'livre' ? 'Esta mesa já está livre' : 'Ainda falta receber ' + brl(s.ct.resta));
    const its = pedidosMesa(m).flatMap(p => p.itens), coz = its.filter(i => i.status === 'novo' || i.status === 'preparo'), pr = its.filter(i => i.status === 'pronto');
    modal(`<h3>Liberar a ${esc(mn(n))}?</h3><div class="ct-box"><div class="ct-topo paga"><span class="ct-ok">${V}</span><span><b>Pagou ${brl(s.ct.pago)}</b><small>Conta de ${brl(s.ct.total)}, sem nada faltando.</small></span></div><ul>${ordem(m).map(linhaPag).join('')}</ul></div>
      ${coz.length || pr.length ? `<div class="aviso"><b>Ainda não foi entregue:</b> ${[...coz, ...pr].map(i => i.qtd + 'x ' + esc(i.nome)).join(', ')}</div>` : ''}
      <button class="btn ok hr-bt3d ct-lib" onclick="closeModal();fecharMesa(${n})">Liberar mesa</button><button class="btn ct-lib" onclick="closeModal()">Voltar</button>`);
  }
  // na saída: o cliente mostra o código, a equipe confere
  function conferir() {
    modal(`<h3>Conferir saída</h3><p class="mut">Peça o código de 4 números que aparece no celular do cliente depois de pagar.</p><label class="f" for="ctCod">Código</label><input id="ctCod" inputmode="numeric" maxlength="4" autocomplete="off" class="ct-cod"><div id="ctRes" role="status" aria-live="polite"></div>`);
    const i = $('#ctCod'); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); const c = i.value, r = $('#ctRes'); if (c.length < 4) return r.innerHTML = '';
      const l = S.pagamentos.filter(p => p.mesa != null && !p.dev && now() - p.em < 18 * 36e5 && codigo(p.id) === c);
      r.innerHTML = l.length ? l.map(p => { const m = mesaByN(p.mesa), ab = !p.fechado && m && sit(m), ps = ab && p.quem && (pessoas(m) || []).find(x => x.quem === p.quem), falta = ab ? ps ? ps.falta : ab.ct.resta : 0;
        return `<div class="ct-topo ${falta > CENT ? 'deve' : 'paga'}"><span class="ct-ok">${falta > CENT ? '' : V}</span><span><b>${falta > CENT ? `Falta ${brl(falta)}` : 'Pago, pode sair'}</b><small>${esc(mn(p.mesa))}${p.quem ? ' · ' + esc(p.quem) : ''} · ${brl(p.valor)} · ${esc(forma(p))} às ${hhmm(p.em)}</small></span></div>`; }).join('') : '<div class="ct-topo deve"><span><b>Não achei este código hoje</b><small>Confira os números ou veja a mesa no app.</small></span></div>'; };
    setTimeout(() => i.focus(), 80);
  }

  /* ---------- caixa ---------- */
  const etiqueta = m => { const s = sit(m); return `<span class="tag ct-tag ct-${s.k}">${s.k === 'parte' ? (s.depois ? 'pediu depois de pagar' : 'pagou uma parte') : s.k === 'aberta' && !(s.ct && s.ct.total > CENT) ? 'sem pedido' : TX[s.k] || ''}</span>`; };
  const pixPend = () => S.chamados.filter(c => !c.ok && c.tipo === 'pix');
  function pixParaConferir() {
    const l = pixPend(); if (!l.length) return '';
    return `<div class="card ct-pix"><h3>Pix para conferir</h3><p class="mut small">O cliente avisou que pagou. Só vira pago depois que você vê o dinheiro no banco.</p>${l.map(c => `<div class="li"><span><b>${esc(mn(c.mesa))}${c.quem ? ' · ' + esc(c.quem) : ''}</b><br><span class="mut small">avisou às ${hhmm(c.em)}</span></span><button class="btn acc" onclick="PCContas.pixCaiu('${esc(c.id)}')">${brl(c.valor)}</button></div>`).join('')}</div>`;
  }
  function pixCaiu(id) {
    const c = S.chamados.find(x => x.id === id); if (!c || c.ok) return; const m = mesaByN(c.mesa), v = Math.min(+c.valor || 0, conta(m).resta);
    modal(`<h3>O Pix de ${brl(c.valor)} caiu?</h3><p>${esc(mn(c.mesa))}${c.quem ? ' · ' + esc(c.quem) : ''}. Olhe no aplicativo do banco antes de confirmar.</p>${v < c.valor - CENT ? `<div class="aviso">Na mesa só falta ${brl(v)}. Confira antes de devolver ou lançar a diferença.</div>` : ''}<button class="btn ok hr-bt3d ct-lib" id="ctSim" ${v > 0 ? '' : 'disabled'}>Sim, caiu</button><button class="btn ct-lib" id="ctNao">Não caiu, tirar da lista</button><button class="btn ct-lib" onclick="closeModal()">Ainda vou olhar</button>`);
    // a loja pode ter mudado com a janela aberta: busca de novo na hora do toque
    const agora = () => S.chamados.find(x => x.id === id);
    $('#ctSim').onclick = () => { const c = agora(); if (!c || c.ok || S.pagamentos.some(p => p.id === 'px' + id)) { if (c && !c.ok) { c.ok = true; save(); } closeModal(); return toast('Este Pix já foi confirmado'); } if (trava('pix' + id)) return; const v = Math.min(+c.valor || 0, conta(mesaByN(c.mesa)).resta); if (!(v > 0)) { closeModal(); return toast('A mesa já está paga. Confira antes.'); } c.ok = true; S.pagamentos.push({ id: 'px' + c.id, mesa: c.mesa, valor: Math.round(v * 100) / 100, forma: 'Pix', ...(c.quem ? { quem: c.quem } : {}), por: quem(), em: now() }); log(`Confirmou Pix ${brl(v)} ${mn(c.mesa)}${c.quem ? ' · ' + c.quem : ''}`); closeModal(); save(); toast('Pago. A mesa e os garçons já veem.'); };
    $('#ctNao').onclick = () => { const c = agora(); if (!c || c.ok) return closeModal(); c.ok = true; log(`Pix não caiu: ${brl(c.valor)} ${mn(c.mesa)}`); closeModal(); save(); };
  }
  const quem = () => ui.view === 'garcom' ? ui.gar.user : SS.getItem('pc_cxu') || 'Caixa';

  /* ---------- cliente ---------- */
  const MEUS = 'pc_meus_pg', le = () => { try { return JSON.parse(SS.getItem(MEUS) || '[]'); } catch (e) { return []; } };
  function guarda(p) { const l = le().filter(x => x.id !== p.id && now() - x.em < 6 * 36e5); l.push({ id: p.id, mesa: p.mesa, valor: p.valor, em: p.em, quem: p.quem || '' }); SS.setItem(MEUS, JSON.stringify(l.slice(-6))); }
  function comprovante(m) {
    const eu = (LS.getItem('pc_quem') || '').trim(); [...(m.status !== 'livre' ? pagsMesa(m) : []), ...S.pagamentos.filter(p => p.meu && p.fechado && p.mesa === m.n && now() - p.em < 6 * 36e5)].forEach(p => { if (eu && p.quem === eu && !le().some(x => x.id === p.id)) guarda(p); });
    const l = le().filter(p => p.mesa === m.n); if (!l.length) return ''; const s = sit(m), x = m.status !== 'livre' && l[0].quem && (pessoas(m) || []).find(p => p.quem === l[l.length - 1].quem), deve = s.k === 'livre' || s.k === 'paga' || s.k === 'devolve' ? 0 : x ? x.falta : 0, p = l[l.length - 1];
    if (deve > CENT) return `<div class="ct-topo deve ct-cli"><span><b>Falta ${brl(deve)} na sua parte</b><small>Você pediu mais depois de pagar.</small></span></div>`;
    return `<div class="ct-cli ct-comp"><span class="ct-ok">${V}</span><span class="grow"><b>${s.k === 'paga' || s.k === 'livre' ? 'Conta paga' : p.quem ? 'Sua parte está paga' : 'Pagamento feito'}</b><small>${brl(l.reduce((a, q) => a + q.valor, 0))} às ${hhmm(p.em)}. Mostre este código ao sair.</small></span><strong aria-label="Código ${codigo(p.id).split('').join(' ')}">${codigo(p.id)}</strong></div>`;
  }

  // aviso na hora, no celular do garçom
  function chegou(old) {
    const tinha = new Set(old.pagamentos.map(p => p.id)), nv = S.pagamentos.filter(p => p.mesa != null && !p.dev && !p.fechado && !tinha.has(p.id) && !S.chamados.some(c => c.id === 'ag' + p.id));   // os outros caem na tela (atende.js)
    if (!nv.length) return;
    const p = nv[nv.length - 1], m = mesaByN(p.mesa); if (!m) return; beep(); try { navigator.vibrate && navigator.vibrate(60); } catch (e) { }
    toast(sit(m).k === 'paga' ? `${mn(p.mesa)} pagou tudo. Pode liberar.` : `${mn(p.mesa)}: ${p.quem || 'alguém'} pagou ${brl(p.valor)}`);
  }
  window.PCContas = { linhas: l => `<ul>${l.map(linhaPag).join('')}</ul>`, sit, acerta, faixa, classe, parte, filtro, passa, avisos, avisosHTML, painel, liberar, devolver, conferir, etiqueta, pixParaConferir, pixCaiu, pixPend, comprovante, guarda, codigo, quem, chegou };
})();
