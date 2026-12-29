/* Celular novo na mesa (Padrão HR): o primeiro pedido de cada celular espera a equipe confirmar que a pessoa está sentada ali.
   Enquanto espera, mora em S.espera: fora da cozinha, da conta e dos relatórios. Liberado, vira pedido e o celular entra em S.fones até a mesa fechar.
   Na internet e no programa do notebook quem decide é o servidor (pedidocerto-worker/regras.js); aqui é só a tela. */
(function () {
  'use strict';
  const liga = () => modOn('libcel'), esp = () => S.espera || (S.espera = []), fones = () => S.fones || (S.fones = []);
  const fone = () => { let f = SS.getItem('pc_fone'); if (!f) SS.setItem('pc_fone', f = 'f' + uid()); return f; };
  const vale = x => { const m = mesaByN(x.mesa); return !!m && m.status !== 'livre' && (m.abertaEm || 0) === (x.ab || 0); };
  const conhece = (m, cli) => fones().some(f => f.cli === cli && f.mesa === m.n && (f.ab || 0) === (m.abertaEm || 0));
  const abertos = () => (S.espera || []).filter(x => !x.nao && !x.canc && vale(x));
  const devolve = its => its.forEach(i => { const p = S.produtos.find(q => q.id === i.pid); if (p && p.estoque != null) { if (p.estoque <= 0) p.esgotado = false; p.estoque += i.qtd; } });

  /* ---------- cliente ---------- */
  const precisa = m => liga() && !m.teste && !(PC && PC.equipe) && !(NUV ? S.fone : conhece(m, fone()));
  const meus = m => (S.espera || []).filter(x => x.mesa === m.n && !x.canc && (NUV || x.cli === fone()));
  function poe(np) { const m = mesaByN(np.mesa); esp().push(NUV ? np : { ...np, cli: fone(), ab: m.abertaEm || 0 }); }
  const LI = 'pc_lib_ok', lidos = () => { try { return JSON.parse(SS.getItem(LI) || '[]'); } catch (e) { return []; } };
  function cliente(m) {
    const li = lidos(); return meus(m).filter(x => !li.includes(x.id)).map(x => { const its = x.itens.map(i => `${i.qtd}x ${esc(i.nome)}`).join(', ');
      return x.nao ? `<div class="at-cli lb-nao" role="status"><span class="at-ic">${IC}</span><div class="grow"><b>Seu pedido não foi liberado</b><small>${esc(x.mot || 'Chame o garçom')}. Nada foi cobrado.</small></div><button class="at-nao" onclick="PCLibera.li(${x.id})">Entendi</button></div>`
        : `<div class="at-cli" role="status"><span class="at-ic">${IC}</span><div class="grow"><b>Esperando o garçom confirmar</b><small>${its}. É só no primeiro pedido deste celular. Depois vai direto para a cozinha.</small></div><button class="at-nao" onclick="PCLibera.desiste(${x.id})">Cancelar este pedido</button></div>`; }).join('');
  }
  function li(id) { SS.setItem(LI, JSON.stringify([...lidos(), id].slice(-9))); render(); }
  function desiste(id) { const x = esp().find(q => q.id === id); if (!x || x.nao) return render(); if (NUV) x.canc = 1; else { S.espera = esp().filter(q => q !== x); devolve(x.itens); } save(); toast('Pedido cancelado'); }

  /* ---------- equipe ---------- */
  const IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M9.800 12.200l1.600 1.600 3-3.200"/></svg>';
  function grupos() {   // um aviso por celular, mesmo com dois pedidos esperando
    const g = new Map(); for (const x of abertos()) { const k = 'e' + x.mesa + 'x' + String(x.cli).slice(0, 10), t = g.get(k) || { k: 'e', id: k, mesa: x.mesa, cli: x.cli, tipo: 'libera', em: x.em, por: '', indo: 0, its: [], quem: '' }; t.its.push(x); t.quem = t.quem || (x.itens.find(i => i.quem) || {}).quem || ''; t.em = Math.min(t.em, x.em); g.set(k, t); }
    return [...g.values()];
  }
  const acha = id => grupos().find(g => g.id === id), nome = g => g.quem ? esc(g.quem) : 'Um celular novo', itens = g => g.its.flatMap(x => x.itens).map(i => i.qtd + 'x ' + esc(i.nome)).join(', ');
  const texto = g => ({ i: IC, t: `${nome(g)} quer pedir`, s: itens(g), l: 'Confira se está na mesa' });
  const quem = () => ui.view === 'garcom' ? ui.gar.user : ui.view === 'caixa' ? 'Caixa' : 'Dono';
  function ficha(id) {
    const g = acha(id); if (!g) { closeModal(); return toast('Este pedido já foi resolvido'); } const tt = g.its.reduce((a, x) => a + x.itens.reduce((b, i) => b + itemTotal(i), 0), 0);
    modal(`<h3 id="lbM" data-id="${esc(id)}">${esc(mn(g.mesa))}: ${g.quem ? esc(g.quem) + ' está aí?' : 'tem gente nova?'}</h3><p>Este celular ainda não pediu nesta mesa. Confira se a pessoa está sentada aí antes de liberar.</p>
      <div class="ct-box">${g.its.flatMap(x => x.itens).map(i => `<div class="tot small"><span>${i.qtd}x ${esc(i.nome)}${itemDesc(i)}</span><span>${brl(itemTotal(i))}</span></div>`).join('')}<div class="tot"><span>Total</span><span>${brl(tt)}</span></div></div>
      <button class="btn ok hr-bt3d ct-lib" onclick="PCLibera.sim('${esc(id)}')">Está na mesa, liberar</button><button class="btn ct-lib" onclick="PCLibera.nega('${esc(id)}')">Não está na mesa</button>`);
  }
  function vira(x) {   // passa a valer agora: a cozinha conta o tempo a partir daqui
    S.espera = esp().filter(q => q.id !== x.id); if (S.pedidos.some(p => p.id === x.id)) return; const { ab, ...p } = x, t = now(); if (p.prometido) p.prometido += t - p.em; p.em = t; S.pedidos.push(p);
  }
  function sim(id) {
    const g = acha(id); closeModal(); if (!g) { render(); return toast('Este pedido já foi resolvido'); } if (trava('lb' + id)) return;
    const m = mesaByN(g.mesa); fones().push({ id: g.id + 't' + (m.abertaEm || 0), cli: g.cli, mesa: m.n, ab: m.abertaEm || 0, em: now(), por: quem() }); if (m.status === 'paga') m.status = 'aberta';
    const ids = g.its.map(x => x.id); g.its.forEach(vira); log(`Liberou celular na ${mn(m.n)}${g.quem ? ' (' + g.quem + ')' : ''}`); save();
    if (ui.view === 'caixa' && cozCx()) ids.forEach(cxAceita); else toast('Liberado. Já foi para ' + (cozCx() ? 'o caixa aceitar' : 'a cozinha'));   // quem libera pelo caixa já está aceitando o pedido
  }
  function nega(id) {
    const g = acha(id); closeModal(); if (!g) { render(); return toast('Este pedido já foi resolvido'); } if (trava('lb' + id)) return;
    g.its.forEach(x => { x.nao = 1; x.mot = 'O garçom não encontrou você na mesa. Chame alguém da equipe'; x.fim = now(); devolve(x.itens); }); log(`Não liberou celular na ${mn(g.mesa)}`); save(); toast('Não liberado. Nada foi para a cozinha.');
  }
  const linha = g => { const x = texto(g), id = esc(g.id), tarde = now() - g.em > 12e4; return `<div class="gav-it at-libera${tarde ? ' at-tarde' : ''}" data-at="${id}"><span class="at-ic">${IC}</span><div class="grow"><b>${esc(mn(g.mesa))}</b><div class="at-t">${x.t}</div><div class="small">${x.s}</div><div class="at-l">${x.l}</div>${tarde ? '<em>O cliente está esperando</em>' : ''}<div class="small mut">há <span data-t="${g.em}"></span></div></div><div class="at-bts"><button class="btn ok hr-bt3d" onclick="PCLibera.sim('${id}')">Está na mesa, liberar</button><button class="btn" onclick="PCLibera.nega('${id}')">Não está</button></div></div>`; };
  const caixa = () => { const l = grupos(); return l.length ? `<div class="card lb-cx"><h3>Celular novo na mesa</h3><div class="gavisos">${l.map(linha).join('')}</div></div>` : ''; };

  /* ---------- a cada gravação e a cada novidade ---------- */
  function acerta() {
    if (!S.espera && !S.fones) return;
    if (!liga()) abertos().forEach(vira);   // o dono desligou com gente esperando: ninguém fica preso
    for (const x of esp()) if (!x.nao && !vale(x)) { x.nao = 1; x.mot = 'A mesa foi fechada'; x.fim = now(); devolve(x.itens); }
    S.espera = esp().filter(x => !x.canc && !(x.nao && now() - (x.fim || x.em) > 9e5)); S.fones = fones().filter(vale);
  }
  function move(a, b) {   // transferiu ou juntou mesas: quem já era conhecido continua
    const B = mesaByN(b); for (const f of fones()) if (f.mesa === a || f.mesa === b) { f.mesa = b; f.ab = B.abertaEm; } for (const x of esp()) if (x.mesa === a || x.mesa === b) { x.mesa = b; x.ab = B.abertaEm; }
  }
  function chegou(old) {
    const r = document.getElementById('lbM'); if (r && document.getElementById('modal').classList.contains('on') && !acha(r.dataset.id)) { closeModal(); toast('Outro colega já resolveu'); }
    const era = new Set((old.espera || []).map(x => x.id));
    if (ui.view === 'caixa' || ui.view === 'painel') { const n = abertos().filter(x => !era.has(x.id)); if (n.length) { beep(); toast(`${mn(n[0].mesa)}: celular novo quer pedir`); } }
    if (ui.view === 'cliente') { const m = mesaByCod(ui.cli.mesa); if (!m) return; for (const x of old.espera || []) if (!x.nao && x.mesa === m.n && (NUV || x.cli === fone())) { const y = (S.espera || []).find(q => q.id === x.id); if (y && y.nao) { beep(); toast('Seu pedido não foi liberado'); } else if (!y && S.pedidos.some(p => p.id === x.id)) { beep(); toast(cozCx() ? 'Liberado. A loja já recebeu.' : 'Liberado. Já foi para a cozinha.'); } } }
  }
  window.PCLibera = { precisa, poe, meus, cliente, li, desiste, grupos, texto, linha, caixa, ficha, sim, nega, acerta, move, chegou };
})();
