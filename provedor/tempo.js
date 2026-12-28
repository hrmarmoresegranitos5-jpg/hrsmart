/* Tempo real de verdade: vários aparelhos na mesma demonstração (provedor-worker).
   Cada mudança vai por registro (um cliente, uma fatura, um chamado). Sem internet o aparelho segue trabalhando e manda tudo quando volta.
   Também: quem está ligado agora, quem caiu, conversa do cliente com o escritório, teste de velocidade medido e posição do técnico. */
(function () {
  'use strict';
  const { P, S, G, I, T, B, U, D, L, DIA, av, x, R, abre, fecha, render, diz, zap, ir, cli, eu, aberta, atras, hj, nm, primeiro, emQueda, quem, $ } = window.PROV, E = window.EXTRA;
  const SRV = window.PROV_SRV || L.servidor || '', WS = SRV.replace(/^http/, 'ws'), LINK = location.origin + location.pathname, fo = $('#folha');
  Object.assign(G, { liga: '<rect x="3" y="5" width="12" height="9" rx="2"/><path d="M6 18h6"/><rect x="16" y="9" width="5.500" height="10" rx="1.500"/>', env: '<path d="M4 12l16-7-5 15-3.500-6z"/>' });
  const le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  let eid; try { eid = sessionStorage.getItem('prov-ap') || [...crypto.getRandomValues(new Uint8Array(9))].map(b => b.toString(36)).join('').slice(0, 16); sessionStorage.setItem('prov-ap', eid); } catch { eid = 'a' + Date.now().toString(36); }
  const TP = /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'Celular' : 'Notebook';

  // ---------- os dados viram registros ----------
  const LI = { clientes: 'id', faturas: 'id', os: 'id', conv: 'id', caixas: 'id', est: 'id', planos: 'id', quedas: 'ini', log: 't', contas: 'id', equipe: 'id', ats: 'id', movs: 'id', acordos: 'id', cxs: 't', chegou: 'id', creds: 'id', frases: 'id' }, FORA = new Set(['v', 'dia', 'vidro', 'prox', 'imp', 'vmodo']), TOPO = new Set(['os', 'conv', 'quedas', 'log', 'ats', 'movs', 'acordos', 'cxs']);
  const cd = v => String(v).replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 40), chato = () => { const m = new Map(); for (const [k, v] of Object.entries(D.B)) { if (FORA.has(k) || v === undefined) continue; if (LI[k]) for (const o of v) m.set(k + '/' + cd(o[LI[k]]), JSON.stringify(o)); else m.set(k.toLowerCase(), JSON.stringify(v)); } return m; };
  function poeReg(k, v) {
    const [l, id] = k.split('/'); if (!id) { const n = Object.keys(D.B).find(q => q.toLowerCase() === l) || l; if (FORA.has(n)) return; if (v === null) delete D.B[n]; else D.B[n] = JSON.parse(v); return; }
    if (!LI[l]) return; const a = D.B[l] = D.B[l] || [], i = a.findIndex(o => cd(o[LI[l]]) === id); if (v === null) { if (i >= 0) a.splice(i, 1); return; }
    const o = JSON.parse(v); if (i < 0) { TOPO.has(l) ? a.unshift(o) : a.push(o); return [l, null, o]; } const ve = { ...a[i] }; for (const q in a[i]) delete a[i][q]; Object.assign(a[i], o); return [l, ve, o];
  }

  // ---------- ligação ----------
  let sala = le('prov-sala'), ws = null, vez = 0, meuN = 0, base = null, sujo = new Map(), num = 0, eco = 0, ouvi = 0, ms = null, ida = new Map(), tenta = 0, tm = 0, fresco = 0, gente = new Map(), sujaTela = 0, dedo = 0;
  if (sala && Date.now() - sala.t > 6 * 36e5) { sala = null; poe('prov-sala', null); }
  const no = () => ws && ws.readyState === 1 && meuN > 0, guardaSujo = () => poe('prov-sujo', sala && sujo.size ? { a: eid, c: sala.c, d: [...sujo].map(([k, q]) => [k, q.v]) } : null);
  const sv = D.salvar; D.salvar = function () { if (sala && meuN) { const m = meuN * 1000; if (B.prox < m || B.prox >= m + 1000) B.prox = Math.max(m, ...B.os.concat(B.conv).map(o => o.id).filter(i => i >= m && i < m + 1000)) + 1; } sv.call(D); if (sala) envia(); };
  function envia() {
    if (!base) return; const cur = chato(), d = {}; let n = 0; for (const [k, v] of cur) if (base.get(k) !== v) { d[k] = v; n++; } for (const k of base.keys()) if (!cur.has(k)) { d[k] = null; n++; } base = cur; if (!n) return;
    const i = ++num; for (const k in d) sujo.set(k, { v: d[k], i }); if (no()) manda({ t: 'muda', d, i }); guardaSujo();
  }
  const manda = o => { try { ws.send(JSON.stringify(o)); } catch { } }, meu = () => { const [t] = location.hash.replace(/^#\/?/, '').split('/'); return { tp: TP, te: t === 'v' ? 'p' : t || 'p', c: t === 'c' ? eu()?.id : '', ms, dorme: document.hidden ? 1 : 0, g: t === 't' ? gps : null }; };
  function liga(nova) {
    if (!sala || !SRV) return; clearTimeout(tm); const v = ++vez, k = ws = new WebSocket(`${WS}/sala/${sala.c}${nova ? '?nova=1' : ''}`); let bom = 0; eco = Date.now();
    k.onopen = () => { if (v !== vez) return k.close(); k.send(JSON.stringify({ t: 'oi', id: eid, a: meu(), ...(nova ? { d: Object.fromEntries(chato()) } : {}) })); };
    k.onmessage = e => { if (v !== vez) return; eco = ouvi = Date.now(); let o; try { o = JSON.parse(e.data); } catch { return; } if (o.t === 'tudo') { bom = 1; tenta = 0; } trata(o); };
    k.onclose = k.onerror = () => { if (v !== vez) return; ws = null; vez++; ms = null; pinta1(); if (sala) tm = setTimeout(() => liga(nova && !bom), Math.min(8000, 700 * 1.6 ** tenta++)); };
  }
  function solta() { sala = null; poe('prov-sala', null); poe('prov-sujo', null); vez++; clearTimeout(tm); try { ws?.close(); } catch { } ws = null; meuN = 0; base = null; sujo.clear(); gente.clear(); B.prox = Math.max(106, B.prox); sv.call(D); }
  function trata(o) {
    if (o.t === 'tudo') {
      const era = meuN; meuN = o.n; const meus = fresco ? [] : [...sujo].map(([k, q]) => [k, q.v]); if (base === null && !fresco) { const g = le('prov-sujo'); if (g && g.a === eid && g.c === sala.c) for (const q of g.d) if (!sujo.has(q[0])) meus.push(q); }
      for (const l in LI) D.B[l] = []; for (const k in o.d) { const [l, id] = k.split('/'); if (id && LI[l]) D.B[l].push(JSON.parse(o.d[k])); else poeReg(k, o.d[k]); }
      delete D.B.imp; D.B.log.sort((a, b) => b.t - a.t); D.B.quedas.sort((a, b) => b.ini - a.ini); for (const l of ['os', 'conv']) D.B[l] = [...D.B[l].filter(q => q.id >= 1000).reverse(), ...D.B[l].filter(q => q.id < 1000)];
      base = chato(); sujo.clear(); for (const [k, v] of meus) poeReg(k, v); D.salvar(); if (!meus.length) guardaSujo(); if (fresco) { fresco = 0; chegou(); } else if (era && meus.length) avisa('A internet voltou', 'O que você fez sem ela já foi enviado.'); redes(); return;
    }
    if (o.t === 'muda') { const ev = []; for (const k in o.d) { if (sujo.has(k)) continue; const r = poeReg(k, o.d[k]); if (r) ev.push(r); if (o.d[k] === null) base?.delete(k); else base?.set(k, o.d[k]); } sv.call(D); redes(); conta(ev); return; }
    if (o.t === 'ok') { for (const [k, q] of sujo) if (q.i <= o.i) sujo.delete(k); guardaSujo(); return; }
    if (o.t === 'eco') { const a = ida.get(o.i); if (a) { ms = Math.round(performance.now() - a); ida.clear(); } return pinta1(); }
    if (o.t === 'gente') { const vi = new Set(o.l.map(q => q.n)); for (const q of o.l) if (q.n !== meuN) bate(q.n, q.a); for (const [n, q] of gente) if (!vi.has(n) && !q.caiu) gente.delete(n); return pinta1(); }
    if (o.t === 'bate') return bate(o.n, o.a); if (o.t === 'saiu') { const q = gente.get(o.n); if (q && !q.caiu) { gente.delete(o.n); pinta1(); redes(); } return; }
    if (o.t === 'acabou') { const f = fresco; fresco = 0; solta(); fecha(); render(1); return diz('A ligação terminou', f ? 'Peça o código de novo.' : 'Os dados continuam neste aparelho.', 'info'); }
    if (o.t === 'cheia') { solta(); fecha(); diz('Já tem 16 aparelhos ligados', 'Desligue um para entrar.', 'alerta'); }
  }
  setInterval(() => {
    if (sujaTela) redes(); if (!sala) return; if (no()) { if (Date.now() - eco > 6500) { const k = ws; ws = null; vez++; ms = null; try { k.close(); } catch { } return liga(); } if (++num2 % 2) { const i = ++num; ida.set(i, performance.now()); manda({ t: 'bate', i, a: meu() }); } }
    if (no() && Date.now() - ouvi < 3500) for (const [n, q] of gente) { const s = Date.now() - q.t; if (!q.caiu && !q.a.dorme && s > 5200) { q.caiu = q.t; caiuAp(q); } if (q.caiu && s > 6e5 || q.a.dorme && s > 18e4) gente.delete(n); } pinta1();
  }, 1000); let num2 = 0;
  addEventListener('online', () => { if (sala && !no()) { tenta = 0; liga(); } }); addEventListener('offline', () => { if (sala) { ms = null; pinta1(); } });
  document.addEventListener('visibilitychange', () => { if (!sala) return; if (no()) manda({ t: 'bate', i: ++num, a: meu() }); else if (!document.hidden) { tenta = 0; liga(); } });
  addEventListener('pointerdown', () => { dedo = 1; }, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => { dedo = 0; }, 60), true);
  function redes() { // redesenha sem atrapalhar quem está digitando, assinando ou com o dedo na tela
    const a = document.activeElement, t = location.hash; if (dedo || $('#ass') || (a && $('#app').contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.type !== 'checkbox')) { sujaTela = 1; return conversaViva(); } sujaTela = 0;
    if (/^#\/v/.test(t)) { E.vivoMudou?.(); return pinta1(); } const y = scrollY; render(1); scrollTo(0, y); conversaViva(); pinta1();
  }

  // ---------- o que aconteceu em outro aparelho ----------
  let som; addEventListener('pointerdown', () => { try { som = som || new (window.AudioContext || webkitAudioContext)(); som.resume(); } catch { } }, { passive: true });
  function toca() { try { navigator.vibrate?.(50); if (!som || som.state !== 'running') return; [880, 1320].forEach((f, i) => { const o = som.createOscillator(), g = som.createGain(), t = som.currentTime + i * .09; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(som.destination); o.start(t); o.stop(t + .3); }); } catch { } }
  function avisa(titulo, texto, tipo = 'ok', ic) { toca(); const l = $('#vl'); if (l && ic) { l.insertAdjacentHTML('afterbegin', `<div class="vp novo de"><i>${I(ic)}</i><span><b>${x(titulo)}</b><small>${x(texto)}</small></span></div>`); while (l.children.length > 6) l.lastElementChild.remove(); return; } window.HRAviso?.mostra({ tipo, marca: L.nome, titulo, texto, tempo: 4200, remoto: 1 }); }
  const lado = () => { const t = location.hash.replace(/^#\/?/, '').split('/')[0]; return t === 'v' || !t ? 'p' : t; };
  function conta(ev) {
    const e = lado(), m = eu(), out = [];
    for (const [l, a, n] of ev) {
      if (l === 'faturas' && n.pago && a && !a.pago) { if (e === 'p') out.push([`${n.forma} de ${R(n.valor)}`, cli(n.c)?.nome || '', 'ok', G.din]); else if (e === 'c' && n.c === m.id) out.push(['Pagamento recebido', 'Obrigado! Está tudo em dia.', 'ok']); }
      if (l === 'os') { const q = quem(n), novoTec = n.tec && (!a || a.tec !== n.tec); if (e === 'p' && !a) out.push([n.site ? 'Novo pedido de instalação' : n.tipo, `${q.nome}, ${q.bairro}`, 'info', G.os]); if (e === 't' && novoTec && n.tec === U.tec) out.push(['Nova visita para você', `${n.tipo}, ${q.nome}`, 'info']);
        if (a && a.st !== n.st) { const c = { caminho: [`${n.tec} está a caminho`, 'Já saiu para a sua casa.'], fazendo: [`${n.tec} chegou`, 'A visita começou.'], feito: ['Internet funcionando', 'A visita terminou.'] }[n.st]; if (c && e === 'c' && n.c === m.id) out.push([...c, 'ok']); if (c && e === 'p') out.push([n.st === 'caminho' ? `${n.tec} saiu para a visita` : n.st === 'fazendo' ? `${n.tec} chegou na casa` : `${n.tec} terminou a visita`, `${n.tipo}, ${q.nome}`, 'ok', G.os]); }
        else if (e === 'c' && n.c === m.id && novoTec) out.push(['Visita marcada', `${n.tec}${n.hora ? ', às ' + n.hora : ''}`, 'ok']); }
      if (l === 'quedas') { const pega = q => q.cxs ? q.cxs.includes(m.cx) : q.bairro === m.bairro; if (e === 'c' && pega(n)) { if (!a) out.push(['Queda no seu bairro', 'A equipe já está cuidando. Volta prevista: ' + n.prev, 'alerta']); else if (n.fim && !a.fim) out.push(['A internet voltou', 'Obrigado pela paciência.', 'ok']); } else if (e === 'p' && (!a || (n.fim && !a.fim))) out.push([n.fim ? 'A internet voltou' : 'Queda em ' + n.bairro, n.n + ' clientes avisados', n.fim ? 'ok' : 'alerta', n.fim ? G.ok : G.al]); }
      if (l === 'conv') { const u = n.m[n.m.length - 1], k = a ? a.m.length : 0; if (u && n.m.length > k) { if (e === 'p' && u[0] === 'c' && $('#cviva')?.dataset.id !== String(n.id)) out.push([cli(n.c)?.nome || 'Cliente', u[1].slice(0, 90), 'info', G.fala]); if (e === 'c' && u[0] === 'eq' && n.c === m.id && location.hash !== '#/c/conversa') out.push(['Resposta da ' + L.nome, u[1].slice(0, 90), 'info']); } }
      if (l === 'clientes' && a) { if (n.id === m.id && e === 'c') { if (n.pede && n.pede !== a.pede && !n.contrato) { S.assinar?.(); out.push(['Contrato para assinar', 'É só ler e assinar com o dedo.', 'info']); } if (n.st !== a.st) out.push(n.st === 'suspenso' ? ['Internet suspensa', 'Pagando a fatura, ela volta.', 'alerta'] : ['Internet religada', 'Pode usar.', 'ok']); }
        if (e === 'p') { if (n.contrato && !a.contrato) out.push(['Contrato assinado', n.nome, 'ok', G.cad]); if (n.medida && n.medida.t !== a.medida?.t) out.push([`${primeiro(n.nome)} mediu ${n.medida.d} mega`, `Resposta em ${n.medida.ms} ms`, 'info', G.vel]); if (n.vivo && !a.vivo) out.push([`${n.nome} entrou`, `Cliente em ${n.bairro}`, 'ok', G.cel]); if (n.plano !== a.plano) out.push([`${primeiro(n.nome)} mudou de plano`, 'Agora tem ' + nm(n.plano), 'ok', G.vel]); } }
    }
    out.slice(0, 3).forEach((o, i) => setTimeout(() => avisa(...o), i * 500));
  }
  const nomeAp = q => q.a.te === 'c' && cli(q.a.c) ? cli(q.a.c).nome : q.a.te === 't' ? 'Técnico' : q.a.te === 's' ? 'Site' : 'Painel';
  function bate(n, a) { const q = gente.get(n) || { n }, foi = q.caiu; q.a = a; q.t = Date.now(); q.caiu = 0; gente.set(n, q); if (foi && a.te === 'c' && lado() === 'p') avisa(`${nomeAp(q)} voltou`, `Ficou ${Math.max(1, Math.round((Date.now() - foi) / 1000))} segundos sem internet`, 'ok', G.wifi); if (foi) redes(); pinta1(); }
  function caiuAp(q) { if (q.a.te === 'c' && lado() === 'p') { avisa(`${nomeAp(q)} ficou sem internet`, 'O celular dele parou de responder agora', 'alerta', G.al); redes(); } }

  // ---------- painel: quem está ligado ----------
  const TE = { p: 'Painel', t: 'Técnico', c: 'Cliente', s: 'Site' }, linha = q => `<div class="li">${`<i class="av ${q.caiu ? 'mal' : ''}">${I(q.a.tp === 'Notebook' ? G.tela : G.cel)}</i>`}<span><b>${x(q.a.te === 'c' ? nomeAp(q) : TE[q.a.te] || 'Painel')}</b><small>${x(q.a.tp)}${q.eu ? ', este aparelho' : q.a.te === 'c' ? ', cliente' : ''}</small></span>${q.caiu ? T(`Sem internet há ${Math.round((Date.now() - q.caiu) / 1000)} s`, 'mal') : q.a.dorme ? T('Tela apagada') : T(q.a.ms == null ? 'Ligado' : q.a.ms + ' ms', q.a.ms > 300 ? 'at' : 'bom')}</div>`;
  const todos = () => [{ n: meuN, eu: 1, a: meu(), caiu: 0 }, ...gente.values()];
  function pinta1() {
    const l = $('#gente'); if (l) l.innerHTML = no() ? todos().map(linha).join('') : `<p class="sv" style="padding:14px 0">${navigator.onLine ? 'Ligando...' : 'Este aparelho está sem internet.'}</p>`;
    document.querySelectorAll('[data-nliga]').forEach(b => { b.textContent = !sala ? 'Veja mudar na hora em todos' : !no() ? meuN ? 'Sem internet. Guardando tudo aqui' : 'Ligando...' : gente.size ? `${gente.size + 1} ligados agora` : 'Esperando o primeiro aparelho'; });
    const f = $('#semnet'); if (sala && !no() && meuN && (!navigator.onLine || Date.now() - ouvi > 4000)) { if (!f) document.body.insertAdjacentHTML('beforeend', `<div id="semnet" role="status">${I(G.al)}Sem internet. O que você fizer fica guardado.</div>`); } else f?.remove();
  }
  const bLiga = () => SRV ? `<button class="c vj-cartao li liga" data-a="sala"><i class="av">${I(G.liga)}</i><span><b>Ligar outros aparelhos</b><small data-nliga>Veja mudar na hora em todos</small></span>${I(G.seta)}</button>` : '';
  const cp = E.capa, ini = E.inicio; E.capa = () => cp() + `<div style="width:min(100%,640px);text-align:left">${bLiga()}</div>`; E.inicio = () => ini().replace('<button class="b" data-a="resumo"', bLiga() + '<button class="b" data-a="resumo"');
  const novoCod = () => { const a = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; return [...crypto.getRandomValues(new Uint8Array(10))].map(b => a[b % 32]).join(''); };
  let qrm; const qr = async t => { qrm = qrm || await import('./qr.js?v=5'); return qrm.qrSvg(t, { margem: 1 }); }; E.qr = qr;
  S.sala = async () => {
    if (D.B.imp) return diz('Só com os dados de exemplo', 'Apague a lista que você trouxe em Ligações e tente de novo.', 'alerta'); if (!sala) { if (!navigator.onLine) return diz('Sem internet agora', 'Para ligar os aparelhos precisa de internet.', 'alerta'); sala = { c: novoCod(), t: Date.now() }; poe('prov-sala', sala); fresco = 0; liga(1); }
    const te = U.lt || 'c', url = `${LINK}?sala=${sala.c}#/${te === 'p' ? 'p/inicio' : te}`; U.rem = S.sala;
    abre('Ligar aparelhos', `<div class="sg" role="tablist" style="margin-bottom:10px">${Object.keys(TE).sort((a, b) => 'ctps'.indexOf(a) - 'ctps'.indexOf(b)).map(k => `<button role="tab" aria-selected="${te === k}" class="${te === k ? 'on' : ''}" data-a="lt" data-v="${k}">${TE[k]}</button>`).join('')}</div><div class="qrv" id="qrv"></div><p style="text-align:center;font-weight:680">Aponte a câmera do outro celular</p><p class="sv" style="text-align:center">${{ c: 'Ele vira o celular de um cliente.', t: 'Ele vira o celular do técnico.', p: 'Ele vira outro painel do escritório.', s: 'Ele abre o site do provedor.' }[te]}</p>
      <div class="bs"><button class="b" data-a="copia" data-t="${x(url)}">${I(G.copia)}Copiar link</button><a class="b" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(url)}">${I(G.zap)}WhatsApp</a></div><h2>Ligados agora</h2><div class="c vj-cartao" id="gente"></div><p class="sv" style="margin:12px 2px">Para testar: ponha o celular do cliente em modo avião e olhe o Ao vivo.</p><button class="b g hr-segure" data-segure="PROV.S.fimsala()"><span>Segure para desligar todos</span></button><p class="hr" style="margin-top:14px">Só dados de exemplo passam por aqui. Tudo se apaga 24 horas depois do último uso.</p>`);
    pinta1(); $('#qrv').innerHTML = await qr(url);
  };
  S.lt = d => { U.lt = d.v; S.sala(); }; S.fimsala = () => { if (no()) manda({ t: 'fim' }); else { solta(); fecha(); render(1); } };
  const tz = S.trazer; S.trazer = () => { if (sala) return diz('Desligue os aparelhos primeiro', 'Lista de cliente de verdade não passa pela ligação.', 'alerta'); tz(); };

  // ---------- quem chega pelo código ----------
  function chegou() { fecha(); if (lado() === 'c' && !cli(U.eu)) return abre('Bem-vindo!', `<p>Por alguns minutos você é cliente da ${x(L.nome)}. Como quer aparecer no painel?</p><form data-f5="nome"><label class="cp">Seu primeiro nome<input name="n" required maxlength="18" autocomplete="off" placeholder="Ex.: Paulo" value="${x((window.HRCliente?.le().nome || '').split(' ')[0])}"></label><button class="b g p" style="margin-top:14px">Entrar</button></form><button class="b g" data-a="entramarina" style="margin-top:8px">Entrar como Marina</button><p class="hr" style="margin-top:14px">O nome só aparece nesta demonstração e se apaga depois.</p>`); render(1); }
  S.entramarina = () => { fecha(); render(1); };
  function entra(n) { const oc = new Set([...gente.values()].map(q => q.a.c)), l = B.clientes.filter(c => c.st === 'ativo' && !c.eu && !c.vivo && !oc.has(c.id) && aberta(c) && !emQueda(c)), c = l.filter(c => !atras(aberta(c)))[(meuN * 7) % Math.max(1, l.filter(c => !atras(aberta(c))).length)] || l[0]; if (!c) return S.entramarina(); c.nome = n; c.vivo = 1; U.eu = c.id; try { sessionStorage.setItem('prov-eu', c.id); } catch { } D.salvar(); fecha(); render(1); if (no()) manda({ t: 'bate', i: ++num, a: meu() }); }
  // no mapa: a casa de quem está com o celular na mão
  E.marca = (g, casas, t) => { for (const q of gente.values()) { if (q.a.te !== 'c') continue; const c = casas.find(k => k.c.id === q.a.c); if (!c) continue; const a = t % 1.6 / 1.6, cor = q.caiu ? '255,90,75' : '255,255,255', n = primeiro(c.c.nome) + (q.caiu ? ' sem internet' : ''); g.strokeStyle = `rgba(${cor},${1 - a})`; g.lineWidth = 1; g.beginPath(); g.arc(c.x, c.y, 3 + a * 11, 0, 7); g.stroke(); g.fillStyle = `rgb(${cor})`; g.beginPath(); g.arc(c.x, c.y, 3, 0, 7); g.fill(); g.font = '780 6.2px Archivo'; g.textAlign = 'center'; const w = g.measureText(n).width + 8, X = Math.max(w / 2 + 2, Math.min(338 - w / 2, c.x)); g.fillStyle = q.caiu ? '#d8372a' : '#fff'; g.beginPath(); g.roundRect(X - w / 2, c.y + 5.5, w, 10.5, 5); g.fill(); g.fillStyle = q.caiu ? '#fff' : '#10240c'; g.fillText(n, X, c.y + 13); } };
  E.raioViva = c => { const q = [...gente.values()].find(q => q.a.te === 'c' && q.a.c === c.id), m = c.medida; return (q ? `<div class="ln"><span>Celular dele</span><b>${q.caiu ? T('Sem internet agora', 'mal') : T(`Ligado agora${q.a.ms == null ? '' : ', ' + q.a.ms + ' ms'}`, 'bom')}</b></div>` : '') + (m ? `<div class="ln"><span>Velocidade que ele mediu</span><b>${m.d} mega, ${new Date(m.t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</b></div>` : ''); };

  // ---------- conversa entre o cliente e o escritório ----------
  const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), minha = c => B.conv.find(v => v.app && v.c === c.id), bolhas = (v, eq) => v?.m.length ? v.m.map(q => `<p class="${(q[0] === 'c') !== !!eq ? 'c0' : 'ia'}">${x(q[1])}</p>`).join('') : `<p class="sv" style="text-align:center;padding:26px 0">Escreva e a equipe responde aqui mesmo.</p>`, forma = id => `<form data-f5="fala" data-id="${id || ''}" class="falaf"><input name="t" maxlength="400" autocomplete="off" aria-label="Mensagem" placeholder="Escreva aqui"><button class="b p" aria-label="Enviar">${I(G.env)}</button></form>`;
  const cb = E.cliBt; E.cliBt = bt => bt('ir', 'c/conversa', G.fala, 'Falar com a gente', 'A equipe responde aqui') + cb(bt); E.cliTela.conversa = c => `<h1>Falar com a gente</h1><div class="c vj-cartao"><div class="chat" id="ccli">${bolhas(minha(c))}</div>${forma()}</div>`;
  const cv = S.conversa; S.conversa = d => { const v = B.conv.find(v => v.id === +d.id); if (!v?.app) return cv(d); const c = cli(v.c); abre(x(c.nome), `<div class="li" style="min-height:0"><span><small>${nm(c.plano)}, ${x(c.bairro)}</small></span><button class="b" data-a="cliente" data-id="${c.id}">Ficha</button></div><div class="chat" id="cviva" data-id="${v.id}">${bolhas(v, 1)}</div>${forma(v.id)}<div class="bs"><button class="b" data-a="visita" data-id="${c.id}">${I(G.os)}Marcar visita</button><button class="b" data-a="fechaconv" data-id="${v.id}">Já resolvi</button></div>`); };
  function conversaViva() { const a = $('#cviva'), c = $('#ccli'); if (a) { const v = B.conv.find(v => v.id === +a.dataset.id); if (v) a.innerHTML = bolhas(v, 1); a.lastElementChild?.scrollIntoView({ block: 'nearest' }); } if (c) { c.innerHTML = bolhas(minha(eu())); c.lastElementChild?.scrollIntoView({ block: 'nearest' }); } }
  document.addEventListener('submit', e => {
    const f = e.target, k = f.dataset.f5; if (!k) return; e.preventDefault(); if (k === 'nome') { const n = f.n.value.trim().replace(/\s+/g, ' '); if (n) { window.HRCliente?.guarda({ nome: n }); entra(n); } return; }
    if (k === 'fala') { const t = f.t.value.trim(); if (!t) return; f.t.value = ''; let v; if (f.dataset.id) { v = B.conv.find(v => v.id === +f.dataset.id); v.m.push(['eq', t]); v.st = 'gente'; } else { const c = eu(); v = minha(c); if (!v) { v = { id: B.prox++, app: 1, c: c.id, tema: 'Mensagem no aplicativo', st: 'espera', hora: hora(), m: [] }; B.conv.unshift(v); } v.m.push(['c', t]); v.st = 'espera'; } v.hora = hora(); v.m = v.m.slice(-60); D.salvar(); conversaViva(); }
  });

  // ---------- teste de velocidade medido de verdade ----------
  const dorme = t => new Promise(r => setTimeout(r, t));
  S.medir = async (d, b) => {
    const n = $('#vn'), vd = $('#vd'), arco = $('.vel .v'), c = eu(); if (b.disabled) return; b.disabled = true; b.dataset.porque = 'Já está medindo'; const vivo = () => document.body.contains(n), mostra = v => { n.textContent = v < 10 ? v.toFixed(1).replace('.', ',') : Math.round(v); arco.setAttribute('stroke-dasharray', Math.min(100, Math.log10(1 + v) / 3 * 100) + ' 300'); };
    try {
      if (!SRV || !navigator.onLine) throw 0; vd.textContent = 'Medindo a resposta'; const tp = []; for (let i = 0; i < 6; i++) { const t = performance.now(); if (!(await fetch(SRV + '/ping?' + Math.random(), { cache: 'no-store' })).ok) throw 0; tp.push(performance.now() - t); } tp.shift(); tp.sort((a, b) => a - b); const p = Math.round(tp[2]);
      vd.textContent = 'Baixando'; const ac = new AbortController(), t0 = performance.now(); let by = 0, b1 = 0, t1 = 0; const puxa = async () => { while (!ac.signal.aborted && by < 6e7) { const r = await fetch(SRV + '/baixar?' + Math.random(), { cache: 'no-store', signal: ac.signal }); if (!r.ok) throw 0; const l = r.body.getReader(); for (; ;) { const q = await l.read(); if (q.done) break; by += q.value.length; } } }; const todos = Promise.allSettled([puxa(), puxa(), puxa(), puxa()]); let fim = 0; todos.then(() => { fim = 1; }); let v = 0;
      while (!fim && performance.now() - t0 < 5200) { await dorme(120); if (!vivo()) { ac.abort(); return; } const t = performance.now(); if (!t1 && t - t0 > 700) { t1 = t; b1 = by; } v = t1 && t - t1 > 250 ? (by - b1) * 8 / (t - t1) / 1000 : by * 8 / (t - t0) / 1000; mostra(v); } ac.abort(); await todos; if (!by) throw 0; const dl = v;
      vd.textContent = 'Enviando'; const pe = new Uint8Array(524288), su = performance.now(); crypto.getRandomValues(pe.subarray(0, 65536)); for (let i = 65536; i < pe.length; i += 65536) pe.copyWithin(i, 0, 65536); let up = 0; const sobe = async () => { while (performance.now() - su < 3600 && up < 16e6) { const r = await fetch(SRV + '/subir', { method: 'POST', body: pe, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw 0; up += pe.length; if (vivo()) mostra(up * 8 / (performance.now() - su) / 1000); } }; await Promise.all([sobe(), sobe(), sobe()]); const ul = up * 8 / (performance.now() - su) / 1000;
      if (!vivo()) return; const a = v => v < 10 ? Math.round(v * 10) / 10 : Math.round(v); c.medida = { t: Date.now(), d: a(dl), u: a(ul), ms: p }; D.salvar(); mostra(dl); vd.innerHTML = `Baixa <b>${String(a(dl)).replace('.', ',')}</b> · Envia <b>${String(a(ul)).replace('.', ',')}</b> mega · Resposta <b>${p} ms</b>`; vd.id = 'vdok';
    } catch { if (vivo()) { mostra(0); vd.textContent = navigator.onLine ? 'Não deu para medir agora. Tente de novo.' : 'Este aparelho está sem internet.'; } } b.disabled = false; delete b.dataset.porque; b.textContent = 'Medir de novo';
  };

  // ---------- onde o técnico está ----------
  let gps = null, olho = null; const pos = t => [...gente.values()].find(q => q.a.te === 't' && q.a.g && !q.caiu), mapa = g => `https://www.google.com/maps/search/?api=1&query=${g[0].toFixed(5)},${g[1].toFixed(5)}`;
  S.gps = () => { if (olho != null) { navigator.geolocation.clearWatch(olho); olho = gps = null; render(1); return diz('Localização desligada', 'O escritório não vê mais onde você está.', 'info'); } if (!sala) return diz('Ligue os aparelhos primeiro', 'No painel, toque em Ligar outros aparelhos.', 'alerta'); if (!navigator.geolocation) return diz('Este aparelho não tem GPS', '', 'alerta'); olho = navigator.geolocation.watchPosition(p => { const n = !gps; gps = [p.coords.latitude, p.coords.longitude, Math.round(p.coords.accuracy)]; if (n) { diz('Localização ligada', 'Só enquanto esta tela estiver aberta.'); render(1); } }, () => { if (olho != null) navigator.geolocation.clearWatch(olho); olho = gps = null; render(1); diz('Não deu para ver a localização', 'Libere o acesso nas permissões do navegador.', 'alerta'); }, { enableHighAccuracy: true, maximumAge: 5000 }); render(1); };
  E.tecTopo = () => sala ? `<label class="c vj-cartao ch" style="margin-bottom:10px"><span>Mostrar onde estou<small>${gps ? 'O escritório está vendo agora' : olho != null ? 'Procurando o GPS' : 'Só com esta tela aberta'}</small></span><input type="checkbox" class="hr-chave" data-gps ${olho != null ? 'checked' : ''}></label>` : '';
  document.addEventListener('change', e => { if ('gps' in e.target.dataset) S.gps(); });
  const dia = E.dia; E.dia = () => { const q = pos(); return (q ? `<div class="c vj-cartao li" style="margin-bottom:10px"><i class="av">${I(G.pino)}</i><span><b>Técnico na rua</b><small>Localização de agora, com ${q.a.g[2]} m de folga</small></span><a class="b" target="_blank" rel="noopener" href="${mapa(q.a.g)}">Ver no mapa</a></div>` : '') + dia(); };
  E.ondeTec = o => { const q = o.st === 'caminho' && pos(); return q ? `<a class="b g p" style="margin-top:12px" target="_blank" rel="noopener" href="${mapa(q.a.g)}">${I(G.pino)}Ver onde ele está</a>` : ''; };

  window.AOVIVO = { get ativo() { return !!sala; }, get no() { return no(); }, tem: () => gente.size > 0, get gente() { return gente; }, get n() { return meuN; }, get sujo() { return sujo.size; } };
  try { U.eu = sessionStorage.getItem('prov-eu') || undefined; } catch { }
  const q = new URLSearchParams(location.search).get('sala');
  if (q && /^[2-9A-HJ-NP-Z]{10}$/.test(q) && SRV) { history.replaceState(null, '', location.pathname + location.hash); if (D.B.imp) diz('Este aparelho tem a sua lista', 'Apague em Ligações antes de entrar.', 'alerta'); else { if (sala?.c !== q) { sala = { c: q, t: Date.now() }; poe('prov-sala', sala); U.eu = undefined; fresco = 1; abre('Ligando', '<p class="sv" style="padding:18px 0">Um instante...</p>'); } } }
  if (sala) { base = fresco ? null : chato(); const g = le('prov-sujo'); if (!fresco && g && g.a === eid && g.c === sala.c) for (const [k, v] of g.d) sujo.set(k, { v, i: 0 }); liga(); }
  render(1);
})();
