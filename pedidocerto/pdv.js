/* pdv.js — venda no balcão (PDV) no Caixa: produtos por toque ou busca, cupom ao lado, receber em mais de uma forma, atalhos F2 a F10.
   Venda paga vai para S.vendas na hora (tipo 'balcao', número em sequência). O que precisa de preparo vira um pedido de retirada já pago
   (vendido: 1, para não somar de novo ao entregar). Também lança na mesa ou comanda. Liga em Configurações › Funções (módulo pdv). */
(function () {
  'use strict';
  const escreve = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') && !!document.activeElement.closest('#mbox');   // a pessoa já escolheu um campo da janela: não puxa o cursor
  const GUARDA = 'pc_pdv', $$ = s => document.querySelector(s), r2 = v => Math.round(v * 100) / 100, sem = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const D = ui.pdv = Object.assign({ cart: [], cat: '', q: '', esp: [], desc: 0, y: 0, falta: 0 }, (() => { try { return JSON.parse(SS.getItem(GUARDA)) || {}; } catch (e) { return {}; } })()); D.q = ''; D.cat = D.cat || 'top';
  const guarda = () => { try { SS.setItem(GUARDA, JSON.stringify({ cart: D.cart, esp: D.esp, desc: D.desc })); } catch (e) { } };
  const on = () => modOn('pdv'), aqui = () => on() && ui.view === 'caixa' && !ui.atd.on && cxAba() === 'venda', modal_ = () => $$('#modal').classList.contains('on');
  const sub = () => r2(D.cart.reduce((a, i) => a + itemTotal(i), 0)), desc = () => Math.min(D.desc || 0, sub()), total = () => r2(sub() - desc()), qtd = () => D.cart.reduce((a, i) => a + i.qtd, 0);

  /* ---------- sons do caixa: um toque curto ao pôr, mais grave ao tirar, três notas quando a venda fecha. Liga e desliga no alto-falante, em cada aparelho ---------- */
  let ac = null; const somOn = () => { try { return LS.getItem('pc_som_pdv') !== '0'; } catch (e) { return true; } };
  function som(q) {
    if (!somOn() || (typeof PALCO !== 'undefined' && PALCO)) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); window._somPdv = [...(window._somPdv || []), q].slice(-9); const t0 = ac.currentTime + .005;
      ({ mais: [[880, 0, .07], [1320, .05, .09]], menos: [[440, 0, .1]], fim: [[784, 0, .12], [988, .1, .12], [1319, .2, .3]] }[q] || []).forEach(([hz, em, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(.0001, t0 + em); g.gain.exponentialRampToValueAtTime(.28, t0 + em + .008); g.gain.exponentialRampToValueAtTime(.0001, t0 + em + d); o.connect(g); g.connect(ac.destination); o.start(t0 + em); o.stop(t0 + em + d + .02); }); } catch (e) { }
  }
  const foto_ = () => D.cart.map(i => i.qtd), ALTO = '<path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/>'; let antes = null;
  function mexeu() { const n = foto_(), a = antes; antes = n; if (!a) return; const s = l => l.reduce((x, y) => x + y, 0), d = s(n) - s(a); if (!d) return; som(d > 0 ? 'mais' : 'menos'); if (d < 0) return; let x = n.findIndex((q, i) => q > (a[i] || 0)); const li = document.querySelectorAll('#pdvC .pv-l li')[x], tt = $$('.pv-tt b'); if (li) li.classList.add('novo'); if (tt) tt.classList.add('novo'); }

  /* ---------- produtos ---------- */
  let topK = '', topL = [];
  function maisVendidos() {   // o que mais saiu em 30 dias; loja nova mostra os destaques
    const k = S.vendas.length + '|' + S.produtos.length; if (k === topK) return topL; topK = k; const c = {}, d = now() - 30 * 864e5; S.vendas.forEach(v => { if (v.em > d) (v.itens || []).forEach(i => { c[i.nome] = (c[i.nome] || 0) + (+i.qtd || 1); }); });
    const l = S.produtos.map(p => [p, c[p.nomePed || p.nome] || c[p.nome] || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 20).map(x => x[0].id); topL = l.length >= 6 ? l : [...new Set([...l, ...S.produtos.filter(p => p.destaque).map(p => p.id), ...S.produtos.map(p => p.id)])].slice(0, 20); return topL;
  }
  const cats = () => [...new Set(S.produtos.map(p => p.cat))];
  const pede = () => { const m = /^\s*(\d{1,2})\s*[x*]\s*(.+)$/i.exec(D.q); return m ? { n: Math.max(1, +m[1]), t: m[2] } : { n: 1, t: D.q }; };
  function lista() {
    const t = sem(pede().t).split(/\s+/).filter(Boolean); let l;
    if (t.length) l = S.produtos.filter(p => { const a = sem(p.nome + ' ' + p.cat + ' ' + (p.codigo || '')); return t.every(w => a.includes(w)); }).sort((a, b) => sem(b.nome).startsWith(t[0]) - sem(a.nome).startsWith(t[0]));
    else if (D.cat === 'top') l = maisVendidos().map(id => S.produtos.find(p => p.id === id)).filter(Boolean); else l = S.produtos.filter(p => p.cat === D.cat);
    const n = l.filter(p => p.esgotado).length; return { l: D.falta ? l : l.filter(p => !p.esgotado), n };
  }
  const peca = p => { const f = fotoSrc(p); return `<button class="pv-p${p.esgotado ? ' fora' : ''}" data-pv="mais" data-id="${esc(p.id)}" ${p.esgotado ? 'disabled data-porque="Acabou no estoque"' : ''}>${f ? `<img src="${esc(f)}" alt="" loading="lazy">` : `<i aria-hidden="true">${esc(p.nome.split(' ').slice(0, 2).map(w => w[0]).join(''))}</i>`}<span>${esc(p.nome)}</span><b>${p.esgotado ? 'Acabou' : p.grupos.some(g => g.min > 0 && g.opcoes.some(o => o.preco)) ? '<small>desde</small> ' + brl(pr(p)) : brl(pr(p))}</b></button>`; };
  const grade = () => { const { l, n } = lista(); return (l.map(peca).join('') || `<p class="pv-v">Nada com esse nome. <button class="btn" data-pv="limpaq">Ver todos</button></p>`) + (n ? `<button class="pv-f" data-pv="falta">${D.falta ? 'Esconder o que acabou' : `Ver o que acabou (${n})`}</button>` : ''); };

  /* ---------- tela ---------- */
  const linha = (i, x) => `<li><div><b>${esc(i.nome)}</b>${i.adics.length || i.obs ? `<small>${esc([...juntaAd(i.adics).map(a => a.nome), i.obs].filter(Boolean).join(' · '))}</small>` : ''}</div><div class="pv-q"><button data-pv="menos" data-i="${x}" aria-label="Tirar um ${esc(i.nome)}">−</button><b>${i.qtd}</b><button data-pv="soma" data-i="${x}" aria-label="Mais um ${esc(i.nome)}">+</button></div><span>${brl(itemTotal(i))}</span></li>`;
  const T = [['receber', 'F2', 'Receber'], ['procura', 'F3', 'Procurar'], ['qtd', 'F4', 'Quantidade'], ['mesa', 'F6', 'Mesa'], ['espera', 'F7', 'Em espera'], ['ultimo', 'F8', 'Tirar último'], ['vendas', 'F9', 'Vendas'], ['dia', 'F10', 'Fechar caixa']];
  function cupom() {
    const c = D.cart; return `<div class="pv-ch"><b>Venda</b><span class="mut">${c.length ? plural(qtd(), 'item', 'itens') : 'vazia'}</span><button class="pv-som" data-pv="som" aria-pressed="${somOn()}" aria-label="Som do caixa" title="${somOn() ? 'Som ligado' : 'Som desligado'}"><svg viewBox="0 0 24 24" aria-hidden="true">${ALTO}${somOn() ? '<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>' : '<path d="m16 9.500 5 5m0-5-5 5"/>'}</svg></button>${c.length ? '<button class="btn" data-pv="limpa">Limpar</button>' : ''}</div>
      ${D.esp.length ? `<div class="pv-e">${D.esp.map((e, i) => `<button class="chip" data-pv="volta" data-i="${i}">Em espera ${i + 1} · ${brl(e.t)}</button>`).join('')}</div>` : ''}
      <ul class="pv-l">${c.map(linha).join('') || '<li class="pv-v">Toque num produto para começar.</li>'}</ul>
      <div class="pv-t">${desc() ? `<p><span>Desconto</span><span>− ${brl(desc())}</span></p>` : ''}<p class="pv-tt"><span>Total</span><b>${brl(total())}</b></p>
      <div class="pv-b"><button class="btn" data-pv="mesa" ${c.length ? '' : 'disabled data-porque="Coloque um produto primeiro"'}>Mesa <kbd>F6</kbd></button><button class="btn ok hr-bt3d" data-pv="receber" ${c.length ? '' : 'disabled data-porque="Coloque um produto primeiro"'}>Receber <kbd>F2</kbd></button></div></div>`;
  }
  const AJU = 'Toque no produto ou comece a digitar o nome. Escreva 3x caneca para colocar três. Receber aceita dinheiro com troco, Pix, débito e crédito, e dá para dividir. Se o cliente paga no fim, lance na mesa ou comanda. Desconto e cancelamento pedem o PIN do dono.', ajFora = () => { try { return LS.getItem('pc_aj_pdv') === '0'; } catch (e) { return false; } };
  // o mesmo topo em Venda, Pedidos e Mesas e contas: abas de um lado, ações do outro, sempre na mesma ordem e no mesmo lugar
  const topo = (abas, mais) => `<div class="pv-topo">${abas}<div class="pv-ac"><button class="btn" data-pv="zap">Pedido do WhatsApp</button>${PCNumero.botao('')}<button class="btn" data-pv="vendas">Localizar venda</button>${PCAtende.doSetorBt('Caixa')}${window.PCCaixa ? '' : '<button class="btn" data-pv="dia">Fechamento do dia</button>'}${impBotao()}${window.PCAtend ? PCAtend.botao() : ''}${mais || ''}</div></div>${PCAtende.doSetorL('Caixa')}${window.PCConfere ? PCConfere.caixa() : ''}`;
  function tela(abas) {
    return `<div class="wrap pdv">${topo(abas, ajFora() ? ajuda('pdv', AJU) : '')}
      <div class="pv-li">${window.PCCaixa ? PCCaixa.faixa() : ''}${ajFora() ? '' : ajuda('pdv', AJU)}</div>
      ${impAviso()}${PCLibera.caixa()}${PCContas.pixParaConferir()}
      <div class="pv-g"><section class="pv-e1"><label class="pv-s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.300-4.300"/></svg><input id="pdvQ" type="search" autocomplete="off" spellcheck="false" enterkeyhint="done" value="${esc(D.q)}" placeholder="Procurar produto. Ex.: caneca ou 3x caneca" aria-label="Procurar produto"><kbd>F3</kbd></label>
      <div class="pv-cw"><button class="pv-s1" data-pv="rola" data-d="-1" aria-label="Categorias anteriores" tabindex="-1">‹</button><div class="pv-c" role="tablist">${[['top', 'Mais vendidos'], ...cats().map(c => [c, c])].map(([k, t]) => `<button class="chip ${D.cat === k && !D.q ? 'on' : ''}" data-pv="cat" data-k="${esc(k)}">${esc(t)}</button>`).join('')}</div><button class="pv-s1" data-pv="rola" data-d="1" aria-label="Mais categorias" tabindex="-1">›</button></div>
      <div class="pv-gr" id="pdvG">${grade()}</div></section>
      <aside class="pv-cp" id="pdvC">${cupom()}</aside></div>
      <div class="pv-k noprint">${T.map(([a, k, t]) => `<button data-pv="${a}"><kbd>${k}</kbd>${t}</button>`).join('')}</div>
      <button class="pv-m btn ok" data-pv="vercupom" ${D.cart.length ? '' : 'hidden'}><span>${plural(qtd(), 'item', 'itens')}</span><b>${brl(total())}</b></button></div>`;
  }
  const R0 = window.render; window.render = function () { const y = D.y; R0.apply(this, arguments); guarda(); if (aqui()) { const g = $$('#pdvG'); if (g) g.scrollTop = y; const c = $$('.pv-c'), o = c && c.querySelector('.on'); if (c) { c.scrollLeft = cx; if (o && (o.offsetLeft < cx || o.offsetLeft + o.offsetWidth > cx + c.clientWidth)) c.scrollLeft = o.offsetLeft - 60; setas(); } mexeu(); barra(); } };
  let cx = 0; function setas() { const c = $$('.pv-c'); if (!c) return; cx = c.scrollLeft; c.parentElement.classList.toggle('esq', cx > 6); c.parentElement.classList.toggle('dir', cx < c.scrollWidth - c.clientWidth - 6); } addEventListener('resize', () => setas());
  document.addEventListener('wheel', e => { const c = e.target.closest && e.target.closest('.pv-c'); if (c && !e.deltaX && c.scrollWidth > c.clientWidth) { e.preventDefault(); c.scrollLeft += e.deltaY; } }, { passive: false });
  function barra() { const m = $$('.pv-m'), c = $$('#pdvC'); if (m && c) m.classList.toggle('fora', c.getBoundingClientRect().top < innerHeight - 260); }   // com o cupom na tela, a barra do total sai da frente
  addEventListener('scroll', barra, { passive: true });
  document.addEventListener('scroll', e => { if (e.target.id === 'pdvG') D.y = e.target.scrollTop; else if (e.target.classList && e.target.classList.contains('pv-c')) setas(); }, { capture: true, passive: true });
  document.addEventListener('input', e => { if (e.target.id !== 'pdvQ') return; D.q = e.target.value; D.y = 0; const g = $$('#pdvG'); g.innerHTML = grade(); g.scrollTop = 0; });

  /* ---------- mexer na venda ---------- */
  function poe(id, n) {
    const p = S.produtos.find(x => x.id === id); if (!p || p.esgotado) return; const k = pede(); n = n || k.n; const limpaQ = () => { if (D.q) { D.q = ''; const q = $$('#pdvQ'); if (q) q.value = ''; } };
    if (p.grupos.some(g => g.min > 0) || p.sabores) { limpaQ(); abrirProd('pdv', id, 1); if (pm && pm.p === p) { pm.qtd = Math.min(20, n); if (n > 1) drawProd(); } return; }
    const it = { pid: p.id, nome: p.nomePed || p.nome, preco: pr(p), setor: p.setor, qtd: n, adics: [], tirar: [], obs: '' }, ja = D.cart.find(i => i.pid === p.id && !i.adics.length && !i.obs && !i.tirar.length && i.preco === it.preco);
    const fe = faltaEstoque([...D.cart, it]); if (fe) return toast(fe); if (ja) ja.qtd += n; else D.cart.push(it); limpaQ(); render(); const l = $$('.pv-l'); if (l && !ja) l.scrollTop = l.scrollHeight;
  }
  const muda = (x, d) => { const i = D.cart[x]; if (!i) return; if (d > 0) { const fe = faltaEstoque([...D.cart, { ...i, qtd: d }]); if (fe) return toast(fe); } i.qtd += d; if (i.qtd < 1) D.cart.splice(x, 1); if (!D.cart.length) D.desc = 0; render(); };
  const zera = () => { D.cart = []; D.desc = 0; pg = null; };
  const temItem = () => D.cart.length || (toast('Coloque um produto primeiro'), 0);
  function confereAntes() { if (!temItem()) return 0; if (window.PCBar && PCBar.refaz(D.cart)) { render(); toast('O happy hour mudou os preços. Confira o total.'); return 0; } const er = PCConfere.carrinho(D.cart); if (er) { render(); toast(er); return 0; } const fe = faltaEstoque(D.cart); if (fe) { toast(fe); return 0; } return 1; }

  /* ---------- receber ---------- */
  let pg = null; const F = [['Dinheiro', 'Dinheiro'], ['Pix', 'Pix'], ['Débito', 'Cartão'], ['Crédito', 'Cartão']];
  const resta = () => r2(total() - pg.l.reduce((a, f) => a + f.valor, 0));
  const pixA = () => typeof NUV !== 'undefined' && NUV && !!S.loja.pixAuto;
  // o Pix do QR caiu: entra sozinho no pagamento e a venda termina
  function pixCaiu(dono, v) { if (pg !== dono) return toast(`Caiu um Pix de ${brl(v)} de uma venda que já foi fechada. Confira.`); pg.l.push({ forma: 'Pix', valor: Math.min(v, resta()) }); beep(); if (resta() > .009) return pinta(); conclui(); }
  function receber() {
    if (!confereAntes()) return;
    if (pg && pg.l.length && resta() > .009) return pinta();   // fechou a janela no meio de um pagamento dividido: o que já recebeu continua
    pg = { l: [], troco: 0, prep: D.cart.some(i => !/^bar$/i.test(i.setor || '')), nome: '' }; pinta();
  }
  function pinta() {
    const pix = (S.loja.pixChave || pixA()) && window.PCPix && PCPix.brcode;
    const r = resta(), IC = ['<rect x="3" y="6.500" width="18" height="11" rx="2"/><circle cx="12" cy="12" r="2.600"/><path d="M6.300 12h.01M17.700 12h.01"/>', '<path d="m12 3.500 8.500 8.500-8.500 8.500L3.500 12z"/><path d="m8.300 12 3.700-3.700 3.700 3.700-3.700 3.700z"/>', '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h3"/>', '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M14 15h3"/>'];
    const notas = [...new Set([5, 10, 20, 50, 100, 200].map(n => Math.ceil(r / n - .0001) * n))].filter(n => n > r + .009).slice(0, 4);
    modal(`<div class="pv-rc"><h3>Receber</h3><div class="pv-tp"><span class="mut">${pg.l.length ? 'Falta receber' : 'Total da venda'}</span><b class="pv-gd">${brl(r)}</b></div>${pg.l.map((f, i) => `<div class="tot small"><span>${esc(f.tipo || f.forma)}</span><span>${brl(f.valor)} <button class="lnk" data-pv="tiraf" data-i="${i}">tirar</button></span></div>`).join('')}
      <label class="f" for="pvV">Quanto o cliente entregou</label><div class="pv-va"><i aria-hidden="true">R$</i><input id="pvV" inputmode="decimal" autocomplete="off" value="${r.toFixed(2).replace('.', ',')}">${notas.map(n => `<button class="pv-nt" data-pv="nota" data-v="${n}">${n}</button>`).join('')}</div><p id="pvTr" class="pv-tr" role="status">Para dividir, digite só uma parte.</p>
      <div class="pv-fs">${F.map(([t], i) => `<button data-pv="forma" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[i]}</svg><b>${t}</b><kbd>F${i + 1}</kbd></button>`).join('')}</div>${pix ? '<button class="btn" data-pv="qr" style="width:100%;margin-top:8px">Mostrar o QR do Pix</button><div id="pvQr"></div>' : ''}
      <div class="pv-px"><label class="hr-chave-l pv-pr"><span>Mandar para o preparo<small>Aparece na cozinha e no bar, já pago</small></span><input type="checkbox" class="hr-chave3d" id="pvP" ${pg.prep ? 'checked' : ''}></label><div id="pvNo" ${pg.prep ? '' : 'hidden'}><input id="pvN" maxlength="24" autocomplete="off" aria-label="Nome para chamar" placeholder="Nome para chamar (se quiser)" value="${esc(pg.nome)}"></div></div>
      <button class="lnk pv-dc" data-pv="desc">${desc() ? 'Mudar o desconto' : window.PCAtend && PCAtend.livre('desc') ? 'Dar desconto (o dono recebe o aviso)' : 'Dar desconto (pede o PIN do dono)'}</button></div>`);
    setTimeout(() => { const v = $$('#pvV'); if (v && !escreve()) { v.focus(); v.select(); } }, 60);
  }
  const num = t => { const s = String(t || '').replace(/[^\d.,]/g, ''); return r2(+(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0); };
  document.addEventListener('input', e => { if (e.target.id === 'pvN') pg.nome = e.target.value; if (e.target.id !== 'pvV') return; const v = num(e.target.value), d = r2(v - resta()), t = $$('#pvTr'); t.textContent = d > 0 ? 'Troco: ' + brl(d) : d < 0 ? 'Fica faltando ' + brl(-d) : 'Valor certo'; t.classList.toggle('sim', d > 0); });
  document.addEventListener('change', e => { if (e.target.id === 'pvP') { pg.prep = e.target.checked; $$('#pvNo').hidden = !pg.prep; } });
  function forma(i) {
    const [t, f] = F[i], v = num($$('#pvV').value), r = resta(); if (!(v > 0)) return toast('Digite o valor recebido'); if (v > r + .009 && f !== 'Dinheiro') return toast(`Só falta ${brl(r)}. Troco é só no dinheiro.`);
    if (f === 'Pix' && window.PCNuvem && PCNuvem.pixPara) PCNuvem.pixPara();   // conferiu no banco: não espera mais o automático
    pg.l.push({ forma: f, valor: Math.min(v, r), ...(f === 'Cartão' ? { tipo: t } : {}) }); if (f === 'Dinheiro') pg.troco = r2(Math.max(0, v - r)); if (resta() > .009) return pinta(); conclui();
  }
  /* Número em sequência que nunca repete: a venda cancelada fica com o dela, e cada computador tem a sua série (o 2º usa 2-14) */
  function serie() {
    let id = localStorage.getItem('pc_pdv_id'); if (!id) localStorage.setItem('pc_pdv_id', id = 'c' + uid() + uid()); const l = S.pdvs = S.pdvs || []; let c = l.find(x => x.id === id);
    if (!c) l.push(c = { id, k: l.reduce((a, x) => Math.max(a, x.k), 0) + 1 });
    if (l.some(x => x.k === c.k && x.id < c.id)) c.k = l.reduce((a, x) => Math.max(a, x.k), 0) + 1;   // os dois começaram sem internet com o mesmo número: um deles muda
    return c.k;
  }
  const proximo = k => [...S.vendas, ...(S.canceladas || [])].reduce((a, v) => Math.max(a, v.tipo === 'balcao' && (v.cx || 1) === k ? v.num || 0 : 0), 0) + 1;
  function conclui() {
    if (trava('pdvfim', 1500)) return; const t = now(), cx = serie(), num_ = proximo(cx), nome_ = (cx > 1 ? cx + '-' : '') + num_, its = D.cart.map(i => ({ ...i })), tot = total(), s = sub(), d = desc(); baixaEstoque(its);
    const v = { id: 'b' + uid(), tipo: 'balcao', num: num_, ...(cx > 1 ? { cx } : {}), ref: 'Balcão #' + nome_, em: t, sub: s, serv: 0, taxa: 0, ...(d ? { desc: d } : {}), total: tot, garcom: '', entregador: '', nota: 0, itens: its.map(i => ({ nome: i.nome, qtd: i.qtd, valor: itemTotal(i), opc: juntaAd(i.adics).map(a => a.nome).join(', '), pid: i.pid })), formas: pg.l, ...(pg.troco ? { troco: pg.troco } : {}) };
    if (pg.prep) { const p = { id: novoId(), tipo: 'delivery', modo: 'retirada', em: t, aceito: t, origem: 'balcão', agendado: false, cliente: { nome: pg.nome.trim() || 'Balcão #' + nome_, tel: '' }, taxa: 0, desc: d, cupom: '', pag: pg.l.length > 1 ? 'Dividido' : pg.l[0].tipo || pg.l[0].forma, pago: true, etapa: 'recebido', vendido: 1, itens: its.map(i => ({ ...i, status: 'novo' })) }; try { marcaPrevisao(p); } catch (e) { } S.pedidos.push(p); v.ped = p.id; }
    S.vendas.push(v); log('Venda no balcão #' + nome_ + ' ' + brl(tot)); const tr = pg.troco, fs = pg.l.map(f => f.tipo || f.forma).map((x, i) => x === 'Pix' || (!i && !pg.troco) ? x : x.toLowerCase()).join(' e '); pg = null; zera(); antes = []; save(); som('fim');
    modal(`<div class="pv-fim"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="m15.500 27 7.500 7.500 14-15.500"/></svg><h3>Venda #${nome_} feita</h3><span class="mut">${tr ? 'Troco' : 'Recebido'}</span><b class="pv-gd">${brl(tr || tot)}</b><p class="mut">${tr ? `Venda de ${brl(tot)}, em ${esc(fs)}` : esc(fs)}${v.ped ? '. O preparo já recebeu.' : ''}</p></div><div class="pv-b"><button class="btn" data-pv="cupom" data-id="${v.id}">Imprimir cupom</button><button class="btn acc hr-bt3d" data-pv="nova" id="pvNova">Nova venda <kbd>Enter</kbd></button></div>`); setTimeout(() => $$('#pvNova') && $$('#pvNova').focus(), 60);
  }
  function desconto() { const n = pg && pg.nome; comDono('Dar desconto nesta venda', pin => { dLivre = pin === ''; modal(`<h3>Desconto</h3><p class="mut">Total da venda: ${brl(sub())}</p><label class="f" for="pvD">Desconto em R$ ou %</label><input id="pvD" autocomplete="off" placeholder="Ex.: 5 ou 10%" value="${D.desc ? String(D.desc).replace('.', ',') : ''}"><button class="btn acc hr-bt3d" data-pv="descok" style="width:100%;margin-top:12px">Aplicar</button>`); setTimeout(() => $$('#pvD') && $$('#pvD').focus(), 60); }, 'desc'); return n; }
  let dLivre = false;

  /* ---------- mesa, últimas vendas ---------- */
  function mesa() {
    if (!confereAntes()) return; const l = PCNumero.vis().filter(m => !m.teste).sort((a, b) => (a.status === 'livre') - (b.status === 'livre') || a.n - b.n);
    modal(`<h3>Lançar em qual mesa?</h3><p class="mut">Vai para o preparo e entra na conta. O cliente paga no fim.</p><div class="grid">${l.map(m => `<button class="mesa ${m.status}" data-pv="lanca" data-n="${m.n}">${m.cmd ? '<small>comanda</small>' : ''}<b>${PCNumero.curto(m)}</b><span>${m.status === 'livre' ? 'livre' : brl(conta(m).resta)}</span></button>`).join('')}</div>`);
  }
  function lanca(n) {
    const m = mesaByN(n); if (!m || !confereAntes() || trava('pdvm', 1500)) return; const t = now(); if (m.status === 'livre') Object.assign(m, { status: 'aberta', abertaEm: t, garcom: 'caixa', serv: true });
    baixaEstoque(D.cart); const p = { id: novoId(), tipo: 'mesa', mesa: n, origem: 'caixa', em: t, itens: D.cart.map(i => ({ ...i, status: 'novo' })) }; try { marcaPrevisao(p); } catch (e) { } S.pedidos.push(p); log('Caixa lançou na ' + mn(n)); zera(); closeModal(); save(); toast('Lançado na ' + mn(n));
  }
  // localizar venda (Loja 4): período, texto, forma e canceladas. O dia do bar vira na madrugada, não à meia-noite
  let lo = { p: 'hoje', q: '', f: '', c: 0 }; const PER = [['hoje', 'Hoje'], ['ontem', 'Ontem'], ['7', '7 dias'], ['30', '30 dias']], FI = ['Dinheiro', 'Pix', 'Cartão'];
  const soAt = () => !!window.PCAtend && PCAtend.limita();   // o atendente vê 7 dias e sem o total
  function acharVendas() {
    const h = inicioDoDia(now()), d = 864e5, [a, b] = { hoje: [h, Infinity], ontem: [h - d, h], 7: [h - 6 * d, Infinity], 30: [h - 29 * d, Infinity] }[lo.p], t = sem(lo.q).split(/\s+/).filter(Boolean);
    return (lo.c ? (S.canceladas || []).filter(v => v.em >= a && v.em < b) : vendasEntre(a, b)).filter(v => (!lo.f || v.formas.some(f => f.forma === lo.f)) && (!t.length || t.every(w => sem([v.ref, v.garcom, v.itens.map(i => i.nome).join(' '), v.total.toFixed(2).replace('.', ',')].join(' ')).includes(w)))).sort((x, y) => y.em - x.em);
  }
  const listaV = () => { const l = acharVendas(); return `<p class="mut small" role="status">${l.length ? plural(l.length, 'venda') + (soAt() ? '' : ' · ' + brl(l.reduce((a, v) => a + v.total, 0))) + (l.length > 40 ? ' · mostrando as 40 últimas' : '') : lo.c ? 'Nenhuma venda cancelada aqui.' : 'Nenhuma venda aqui. Mude o período ou a busca.'}</p>` + l.slice(0, 40).map(v => `<div class="pv-u"><div><b>${esc(v.ref)}</b><small>${lo.p === 'hoje' ? '' : diaDe(v.em).slice(0, 5) + ' '}${hhmm(v.em)} · ${esc(v.formas.map(f => f.tipo || f.forma).join(' + '))}${v.canc ? ' · cancelada ' + hhmm(v.canc) : ''}</small><small>${esc(v.itens.slice(0, 3).map(i => i.qtd + 'x ' + i.nome).join(', '))}${v.itens.length > 3 ? '…' : ''}</small></div><b>${brl(v.total)}</b><button class="btn" data-pv="cupom" data-id="${esc(v.id)}">Imprimir</button>${v.tipo === 'balcao' && !v.canc ? `<button class="btn bad" data-pv="cancela" data-id="${esc(v.id)}">Cancelar</button>` : ''}</div>`).join(''); };
  function vendas(d) {
    if (!d || !d.fica) lo = { p: 'hoje', q: '', f: '', c: 0 }; const ch = (k, v, t, on) => `<button class="chip ${on ? 'on' : ''}" data-pv="lo" data-k="${k}" data-v="${v}">${t}</button>`;
    modal(`<h3>Localizar venda</h3><input id="pvL" type="search" autocomplete="off" value="${esc(lo.q)}" placeholder="Número, mesa, produto ou valor" aria-label="Procurar venda"><div class="pv-lf">${PER.filter(([k]) => k !== '30' || !soAt()).map(([k, t]) => ch('p', k, t, lo.p === k)).join('')}</div><div class="pv-lf">${FI.map(f => ch('f', f, f, lo.f === f)).join('')}${ch('c', '1', 'Canceladas', lo.c)}</div><div id="pvLs">${listaV()}</div>`);
  }
  document.addEventListener('input', e => { if (e.target.id !== 'pvL') return; lo.q = e.target.value; $$('#pvLs').innerHTML = listaV(); });
  const acha = id => S.vendas.find(v => v.id === id) || antigas('vendas', now() - 31 * 864e5, Infinity).find(v => v.id === id) || (S.canceladas || []).find(v => v.id === id);
  function imprime(id) { const v = acha(id); if (!v) return; imprimir('Cupom', `<div class="b" style="text-align:center">${esc(v.ref)}</div>${v.canc ? '<div class="b" style="text-align:center">CANCELADA</div>' : ''}<hr>${v.itens.map(i => `<div class="l b"><span>${i.qtd}x ${esc(i.nome)}</span><span>${brl(i.valor)}</span></div>${i.opc ? `<div class="s">  ${esc(i.opc)}</div>` : ''}`).join('')}<hr>${v.desc ? `<div class="l"><span>Desconto</span><span>− ${brl(v.desc)}</span></div>` : ''}${v.serv ? `<div class="l"><span>Serviço</span><span>${brl(v.serv)}</span></div>` : ''}<div class="l b"><span>TOTAL</span><span>${brl(v.total)}</span></div>${v.formas.map(f => `<div class="l"><span>${esc(f.tipo || f.forma)}</span><span>${brl(f.valor)}</span></div>`).join('')}${v.troco ? `<div class="l"><span>Troco</span><span>${brl(v.troco)}</span></div>` : ''}<div class="s" style="text-align:center">Não é documento fiscal</div>`); }
  function cancela(id) {
    comDono('Cancelar a venda e devolver ao estoque', pin => { const v = acha(id); if (!v || v.tipo !== 'balcao' || v.canc) return; const pv = v.ped && S.pedidos.find(x => x.id === v.ped); v.itens.forEach((i, k) => { if (pv && pv.itens[k] && pv.itens[k].volt) return; const p = S.produtos.find(x => x.id === i.pid); if (p && p.estoque != null) { p.estoque += i.qtd; p.esgotado = false; } }); S.vendas = S.vendas.filter(x => x.id !== id); S.canceladas = [...(S.canceladas || []), { ...v, canc: now() }].slice(-500);
      const p = v.ped && S.pedidos.find(x => x.id === v.ped); if (p && !p.fechado) { p.itens.forEach(i => { i.status = 'cancelado'; i.motivo = 'Venda cancelada'; }); p.fechado = true; } if (pin === '') PCAtend.anota('Venda cancelada', `${v.ref}, ${brl(v.total)}: ${v.itens.map(i => i.qtd + 'x ' + i.nome).join(', ').slice(0, 90)}`); else log(`Cancelou a venda ${v.ref} de ${brl(v.total)}`); save(); toast('Venda cancelada'); }, 'cancela');
  }

  /* ---------- toques e teclas ---------- */
  const A = {
    rola: d => { const c = $$('.pv-c'); c.scrollBy({ left: +d.d * c.clientWidth * .7, behavior: 'smooth' }); }, som: () => { try { LS.setItem('pc_som_pdv', somOn() ? '0' : '1'); } catch (e) { } render(); som('mais'); },
    nota: d => { const v = $$('#pvV'); v.value = (+d.v).toFixed(2).replace('.', ','); v.dispatchEvent(new Event('input', { bubbles: true })); v.focus(); v.select(); }, mais: d => poe(d.id), menos: d => muda(+d.i, -1), soma: d => muda(+d.i, 1), cat: d => { D.cat = d.k; D.q = ''; D.y = 0; render(); }, falta: () => { D.falta = D.falta ? 0 : 1; render(); }, limpaq: () => { D.q = ''; render(); foco(); },
    limpa: () => { const c = D.cart, x = D.desc; zera(); render(); toast('Venda limpa. Para voltar, F7'); D.esp.push({ cart: c, desc: x, t: r2(c.reduce((a, i) => a + itemTotal(i), 0) - x) }); D.esp = D.esp.slice(-6); render(); },
    lo: d => { lo[d.k] = d.k === 'c' ? (lo.c ? 0 : 1) : d.k === 'f' && lo.f === d.v ? '' : d.v; vendas({ fica: 1 }); }, receber, procura: () => foco(), mesa, vendas, dia: () => fechamentoDia(), zap: () => GA.atZap(), ultimo: () => { if (temItem()) { D.cart.pop(); if (!D.cart.length) D.desc = 0; render(); } },
    qtd: () => { if (!temItem()) return; const i = D.cart[D.cart.length - 1]; modal(`<h3>Quantidade</h3><p class="mut">${esc(i.nome)}</p><input id="pvI" inputmode="numeric" value="${i.qtd}" aria-label="Quantidade" style="font-size:24px;text-align:center"><button class="btn acc hr-bt3d" data-pv="qtdok" style="width:100%;margin-top:12px">Pronto</button>`); setTimeout(() => { const e = $$('#pvI'); if (e && !escreve()) { e.focus(); e.select(); } }, 60); },
    qtdok: () => { const i = D.cart[D.cart.length - 1], n = Math.round(+$$('#pvI').value); if (!i || !(n >= 1 && n <= 99)) return toast('Digite de 1 a 99'); const fe = faltaEstoque([...D.cart.slice(0, -1), { ...i, qtd: n }]); if (fe) return toast(fe); i.qtd = n; closeModal(); render(); },
    espera: () => { if (!D.cart.length) return D.esp.length ? A.volta({ i: D.esp.length - 1 }) : toast('Nenhuma venda para guardar'); D.esp.push({ cart: D.cart, desc: D.desc, t: total() }); D.esp = D.esp.slice(-6); zera(); render(); toast('Venda em espera'); },
    volta: d => { const e = D.esp.splice(+d.i, 1)[0]; if (!e) return; if (D.cart.length) D.esp.push({ cart: D.cart, desc: D.desc, t: total() }); D.cart = e.cart; D.desc = e.desc || 0; render(); },
    forma: d => forma(+d.i), tiraf: d => { pg.l.splice(+d.i, 1); pg.troco = 0; pinta(); }, qr: () => { const v = Math.min(num($$('#pvV').value) || resta(), resta()), mao = () => { if (S.loja.pixChave && $$('#pvQr')) $$('#pvQr').innerHTML = `<div class="qr" style="margin:12px auto">${qrSVG(PCPix.brcode(S.loja, v, 'BALCAO'))}</div><p class="mut center">${brl(v)}. Confira no banco antes de tocar em Pix.</p>`; }; if (!pixA()) return mao(); if (trava('pvqr', 1500)) return; const eu = pg; PCNuvem.pixBalcao(v, $$('#pvQr'), x => pixCaiu(eu, x), mao); },
    desc: desconto, descok: () => { const t = $$('#pvD').value, n = num(t), v = /%/.test(t) ? r2(sub() * n / 100) : n; if (pg && pg.l.length && r2(sub() - v) <= r2(pg.l.reduce((a, f) => a + f.valor, 0))) return toast('Já recebeu mais do que isso. Tire um pagamento antes.'); if (v > sub()) return toast('O desconto é maior que a venda'); D.desc = v; render(); if (total() <= 0) { toast('Venda sem valor: cancele em vez de dar tudo de desconto'); D.desc = 0; closeModal(); return render(); } if (dLivre && v > 0) { PCAtend.anota('Desconto', `${brl(v)} em uma venda de ${brl(sub())}`); save(); } receber(); },
    lanca: d => lanca(+d.n), cupom: d => imprime(d.id), cancela: d => cancela(d.id), nova: () => { closeModal(); foco(); }, vercupom: () => { const c = $$('#pdvC'); c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  const foco = () => { const q = $$('#pdvQ'); if (q && matchMedia('(pointer:fine)').matches) { q.focus(); q.select(); } else if (q) q.focus(); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-pv]'); if (b && !b.disabled && A[b.dataset.pv]) A[b.dataset.pv](b.dataset); });
  const TEC = Object.fromEntries(T.map(([a, k]) => [k, a])), ALT = { 1: ['caixa', 'venda'], 2: ['caixa', 'pedidos'], 3: ['caixa', 'contas'], 4: ['garcom'], 5: ['cozinha'] };
  addEventListener('keydown', e => {
    if (!on() || ui.view === 'cliente' || document.querySelector('.irp')) return; const m = modal_();
    if (e.altKey && !e.ctrlKey && ALT[e.key] && !m) { const [v, a] = ALT[e.key]; e.preventDefault(); if (a) { ui.cx.aba = a === 'pedidos' && !cozCx() ? 'contas' : a; ui.atd.on = false; } return setView(v); }
    if (!aqui()) return;
    if (m) { if ($$('#pvV') && /^F[1-4]$/.test(e.key)) { e.preventDefault(); return forma(+e.key[1] - 1); } if (e.key === 'Enter') { const a = $$('#pvI') ? 'qtdok' : $$('#pvD') ? 'descok' : ''; if (a) { e.preventDefault(); A[a](); } } else if (e.key === 'Escape') closeModal(); return; }
    if (TEC[e.key]) { e.preventDefault(); return A[TEC[e.key]]({}); }
    const q = e.target.id === 'pdvQ'; if (q && e.key === 'Enter') { e.preventDefault(); if (!D.q.trim()) return; const p = lista().l.find(p => !p.esgotado); return p ? poe(p.id) : toast('Nada com esse nome'); } if (q && e.key === 'Escape') { D.q = ''; render(); return; }
    if (!q && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1 && /[\p{L}\d]/u.test(e.key) && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) foco();   // começou a digitar: vai para a busca
  });
  window.PCPdv = { som, lanca, topo, on, tela, aqui, vendas };
  if (aqui()) render();   // a primeira tela é desenhada antes deste arquivo chegar
})();
