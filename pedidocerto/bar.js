/* Bar e choperia (ramo 'bar'): filmes e fotos reais, happy hour, comanda por pessoa, couvert e agenda de shows.
   Carrega antes do sistema; só usa S, ui e as funções da tela na hora em que é chamado. Tudo some quando o ramo não é bar ou a função está desligada.
   S.loja.happy = { dias:[0..6], ini, fim } + produto.hh = preço no happy hour (a conta fica em nuvem.js, igual na tela e no servidor)
   S.loja.shows = [{ id, d:'AAAA-MM-DD', h:'20:00', nome, couvert }] · mesa.couv = { n: pessoas, v: valor de cada } · item.quem = nome de quem pediu
   S.loja.videos = ['https://…mp4'] ou window.MARCA_VIDEOS: passam no topo do cardápio, sem som. produto.vid = filme em fotos/bar · produto.fotos = { opção: foto } */
(function () {
  'use strict';
  const bar = () => S.loja.ramo === 'bar', lig = id => bar() && modOn(id), calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noite = t => { const d = new Date((t || Date.now()) - 6 * 36e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; // a noite vai até as 6h
  const DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], dt = d => { const x = new Date(d + 'T12:00'); return `${DS[x.getDay()]}, ${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`; };

  /* ---------- filmes e fotos ---------- */
  // fotos/bar: Unsplash e Mixkit (uso comercial liberado, ver creditos.txt). Um <video> por filme, reaproveitado entre as telas para não recomeçar a cada toque.
  const PASTA = 'fotos/bar/', FILMES = new Map(), arqs = new Map(), nomeOk = n => /^[a-z0-9-]{2,30}$/.test(n);
  const leve = () => { const c = navigator.connection; return !!(c && (c.saveData || /2g/.test(c.effectiveType || ''))); };   // internet fraca: fica na foto
  const capaDe = n => nomeOk(n) ? PASTA + n + '.webp' : '';
  function baixa(n) { if (!nomeOk(n)) return Promise.resolve(n); if (!arqs.has(n)) { const p = fetch(PASTA + n + '.mp4').then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))); p.catch(() => arqs.delete(n)); arqs.set(n, p); } return arqs.get(n); }
  function filme(n, uma) {
    let v = FILMES.get(n); if (v) return v; v = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.loop = !uma; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true');
    v.pronto = baixa(n).then(u => { v.src = u; return new Promise((ok, nao) => { v.oncanplay = () => { v.classList.add('ok'); ok(v); }; v.onerror = nao; }); }); v.pronto.catch(() => FILMES.delete(n)); FILMES.set(n, v); return v;
  }
  const lugar = (n, cls = '') => `<span class="bfm ${cls}" data-filme="${esc(n)}">${capaDe(n) ? `<img src="${capaDe(n)}" alt="" onerror="this.remove()">` : ''}</span>`;
  let parado = false;
  function monta() {
    document.querySelectorAll('[data-filme]').forEach(l => { if (l.querySelector('video') || l.closest('.bc-a') || l.closest('.hero') && document.getElementById('barAb') || leve() || calmo() && !l.dataset.quer) return; const v = filme(l.dataset.filme); l.append(v); if (!(parado && l.closest('.hero'))) v.play().catch(() => { }); v.pronto.then(() => { if (v.isConnected && !(parado && v.closest('.hero'))) v.play().catch(() => { }); }).catch(() => { }); });
  }
  let marcado = 0; new MutationObserver(() => { if (marcado) return; marcado = 1; queueMicrotask(() => { marcado = 0; monta(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  // tela do produto: o filme do preparo, e a foto certa quando escolhe o tamanho ou a fruta. Trocou a foto no painel, vale só a foto dela.
  let antes = '';
  const vistas = new Set();
  function cena(p, escolhidas) {
    Object.values(p.fotos || {}).forEach(u => { if (!vistas.has(u)) { vistas.add(u); new Image().src = u; } });   // fotos das opções já chegam prontas
    const da = /^fotos\//.test(p.foto || ''), f = da && p.fotos ? (escolhidas || []).map(o => p.fotos[o.nome]).filter(Boolean).pop() : '', src = f || (da && p.vid ? '' : fotoSrc(p)), ch = p.id + '|' + src, ve = antes && antes !== ch && antes.startsWith(p.id + '|') ? antes.split('|')[1] : null, mudou = antes !== ch; antes = ch;
    const um = x => x ? `<img src="${esc(x)}" alt="">` : lugar(p.vid);
    return `<div class="bcena" role="img" aria-label="${esc(p.nome)}">${ve !== null && mudou ? `<div class="bc-a">${um(ve)}</div>` : ''}<div class="bc-n ${mudou ? 'entra-foto' : ''}">${um(src)}</div></div>`;
  }
  const temCena = p => bar() && !!p.foto;
  // título de cada parte do cardápio com foto larga
  const FAIXA = { Chopp: 'faixa-chopp', Drinks: 'faixa-drinks', Petiscos: 'faixa-petiscos2', 'Sem álcool': 'semalc-limao' };
  function faixa(c, i) { if (!bar()) return ''; const p = S.produtos.find(x => x.cat === c && x.foto), src = FAIXA[c] && S.produtos.some(x => x.cat === c && /^fotos\//.test(x.foto || '')) ? PASTA + FAIXA[c] + '.webp' : p ? fotoSrc(p) : ''; return src ? `<div class="sec bfx" id="cat${i}"><img src="${esc(src)}" alt="" loading="lazy" decoding="async"><b>${esc(c)}</b></div>` : ''; }

  /* ---------- happy hour ---------- */
  const happy = () => lig('happy') && window.PCHappy ? PCHappy.agora(S.loja) : null;
  const preco = p => happy() && p.hh > 0 && p.hh < p.preco ? p.hh : p.preco;
  // sacola aberta quando o happy hour começa ou acaba: o preço acompanha antes de enviar
  function refaz(cart) { let mudou = 0; cart.forEach(i => { const p = S.produtos.find(x => x.id === i.pid); if (!p || !p.hh) return; const v = preco(p); if (v !== i.preco) { i.preco = v; mudou = 1; } }); return mudou; }
  function faixaHappy() {
    const H = S.loja.happy; if (!lig('happy') || !H || !(H.dias || []).length || !S.produtos.some(p => p.hh)) return ''; const a = happy();
    const itens = S.produtos.filter(p => p.hh && !p.esgotado).slice(0, 3).map(p => `<li>${esc(p.nome)} <s>${brl(p.preco)}</s> <b>${brl(p.hh)}</b></li>`).join('');
    return `<section class="card bhh ${a ? 'on' : ''}"><div class="row sp"><b>Happy hour</b><span>${a ? `termina às ${esc(H.fim)}` : `${diasTxt(H.dias)}, ${esc(H.ini)} às ${esc(H.fim)}`}</span></div><ul>${itens}</ul>${a ? `<div class="bhh-t" role="img" aria-label="Faltam ${a.falta} minutos"><i style="width:${Math.max(3, a.falta / a.total * 100)}%"></i></div>` : ''}</section>`;
  }
  function diasTxt(l) { l = [...l].sort(); if (l.length === 7) return 'Todo dia'; const seg = l.every((d, i) => !i || d === l[i - 1] + 1) && l.length > 2; return seg ? `${DS[l[0]]} a ${DS[l[l.length - 1]].toLowerCase()}` : l.map((d, i) => i ? DS[d].toLowerCase() : DS[d]).join(', '); }

  /* ---------- shows e couvert ---------- */
  const shows = () => (S.loja.shows || []).filter(s => s.d >= noite()).sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h));
  const showHoje = () => lig('shows') ? shows().find(s => s.d === noite()) : null;
  const NOTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg>';
  function faixaShows() {
    if (!lig('shows')) return ''; const l = shows().slice(0, 3); if (!l.length) return '';
    return `<section class="card bsh"><b>Música ao vivo</b><ul>${l.map(s => `<li class="${s.d === noite() ? 'hoje' : ''}">${NOTA}<span><b>${esc(s.nome)}</b><small>${s.d === noite() ? 'Hoje' : dt(s.d)} às ${esc(s.h)}${+s.couvert ? ` · couvert ${brl(+s.couvert)} por pessoa` : ' · sem couvert'}</small></span></li>`).join('')}</ul></section>`;
  }
  const couvert = m => m.couv && m.couv.n > 0 ? Math.round(m.couv.n * m.couv.v * 100) / 100 : 0;
  const linhaCouv = m => { const c = couvert(m); return c ? `<div class="tot"><span>Couvert, ${plural(m.couv.n, 'pessoa')}</span><span>${brl(c)}</span></div>` : ''; };
  function mudaCouv(n, d) { const m = mesaByN(n), s = showHoje(), v = m.couv ? m.couv.v : s ? +s.couvert : 0; const q = Math.max(0, Math.min(60, (m.couv ? m.couv.n : 0) + d)); if (!v) return; m.couv = q ? { n: q, v } : null; if (m.status === 'paga' && conta(m).resta > .009) m.status = 'conta'; log(`Couvert ${mn(n)}: ${q}`); save(); }
  function passoCouv(m) { const s = showHoje(), v = m.couv ? m.couv.v : s ? +s.couvert : 0; if (!v || !lig('shows')) return ''; return `<div class="bcv"><span><b>Couvert</b><small>${brl(v)} por pessoa. Conte só quem aceitou.</small></span><span class="stp"><button aria-label="Menos uma pessoa" onclick="PCBar.mudaCouv(${m.n},-1)">−</button><b>${m.couv ? m.couv.n : 0}</b><button aria-label="Mais uma pessoa" onclick="PCBar.mudaCouv(${m.n},1)">+</button></span></div>`; }

  /* ---------- comanda por pessoa ---------- */
  const itensDe = m => pedidosMesa(m).flatMap(p => p.itens).filter(i => i.status !== 'cancelado');
  const nomesDe = m => [...new Set(itensDe(m).map(i => i.quem).filter(Boolean))];
  // o que é "da mesa" divide igual entre quem tem comanda; serviço acompanha o consumo; os centavos fecham no último
  function porPessoa(m) {
    if (!lig('comandas')) return null; const nomes = nomesDe(m); if (!nomes.length) return null;
    const ct = conta(m), its = itensDe(m), geral = its.filter(i => !i.quem).reduce((a, i) => a + itemTotal(i), 0), f = 1 + (ct.serv ? S.loja.taxa / 100 : 0); let soma = 0;
    const cx = Math.round, pags = pagsMesa(m), info = nomes.map(quem => { const meus = pags.filter(p => p.quem === quem), pago = meus.reduce((a, p) => a + p.valor, 0), fch = meus.filter(p => p.fecha).sort((a, b) => a.em - b.em).pop();
      const own = pedidosMesa(m).filter(p => !fch || p.em > fch.em).flatMap(p => p.itens).filter(i => i.status !== 'cancelado' && i.quem === quem).reduce((a, i) => a + itemTotal(i), 0); return { quem, pago, fch, own }; });
    const fechou = info.filter(x => x.fch), aberto = info.filter(x => !x.fch), fixo = fechou.reduce((a, x) => a + x.pago + x.own * f, 0), bolo = Math.max(0, ct.total - fixo - aberto.reduce((a, x) => a + x.own * f, 0));
    const l = info.map(x => { const v = x.fch ? cx((x.pago + x.own * f) * 100) / 100 : cx((x.own * f + bolo / aberto.length) * 100) / 100; return { quem: x.quem, seu: x.own, valor: v, fechou: !!x.fch && x.own <= 0, pago: x.pago }; });
    if (aberto.length) { const u = l.filter((x, k) => !info[k].fch).pop(); soma = l.reduce((a, x) => a + (x === u ? 0 : x.valor), 0); u.valor = Math.max(0, cx((ct.total - soma) * 100) / 100); }
    l.forEach(x => { x.falta = Math.max(0, Math.min(ct.resta, cx((x.valor - x.pago) * 100) / 100)); });
    return { l, geral };
  }
  const limpaNome = v => String(v || '').trim().replace(/\s+/g, ' ').slice(0, 20);
  const eu = () => { try { return limpaNome(LS.getItem('pc_quem')); } catch (e) { return ''; } };
  const sei = () => { const H = window.HRCliente; if (!H) return ''; H.demo = DEMO_PC; return limpaNome((H.le().nome || '').trim().split(/\s+/)[0]); }; // nome que ela já usou em outro pedido
  function souEu(depois) { modal(`<h3>Quem está pedindo?</h3><p class="mut">Seu nome separa a sua parte da conta. Sem nome, o pedido entra na conta da mesa.</p><form id="fQuem"><label class="f" for="quemIn">Seu primeiro nome</label><input id="quemIn" maxlength="20" autocomplete="given-name" value="${esc(eu() || sei())}"><button class="btn acc hr-bt3d" style="width:100%;margin-top:12px">Pedir na minha comanda</button></form><button class="btn" style="width:100%;margin-top:8px" id="quemNao">Pedir na conta da mesa</button>`);
    const vai = v => { LS.setItem('pc_quem', v); SS.setItem('pc_quem_ok', '1'); closeModal(); render(); if (depois) depois(); }; $('#fQuem').onsubmit = e => { e.preventDefault(); const v = limpaNome($('#quemIn').value); if (v.length < 2) return toast('Escreva o seu nome'); vai(v); }; $('#quemNao').onclick = () => vai(''); setTimeout(() => $('#quemIn')?.focus(), 60); }
  const pergunta = depois => { if (!lig('comandas') || SS.getItem('pc_quem_ok') === '1') return false; souEu(depois); return true; };
  const faixaEu = () => lig('comandas') && SS.getItem('pc_quem_ok') === '1' ? `<div class="beu"><span>${eu() ? `Sua comanda: <b>${esc(eu())}</b>` : 'Pedindo na conta da mesa'}</span><button class="btn sm" onclick="PCBar.souEu()">Trocar</button></div>` : '';
  function escolheQuem(m) { if (!lig('comandas')) return ''; const l = [...new Set([...nomesDe(m), ...(ui.gar.quem ? [ui.gar.quem] : [])])]; return `<div class="bqm"><b>De quem é?</b><div class="chips">${[['', 'Mesa toda'], ...l.map(n => [n, n])].map(([v, t]) => `<button class="chip ${(ui.gar.quem || '') === v ? 'on' : ''}" aria-pressed="${(ui.gar.quem || '') === v}" data-quem="${esc(v)}" onclick="ui.gar.quem=this.dataset.quem;render()">${esc(t)}</button>`).join('')}<button class="chip" onclick="PCBar.novaPessoa()">Outra pessoa</button></div></div>`; }
  function novaPessoa() { modal(`<h3>Abrir comanda</h3><form id="fNp"><label class="f" for="npIn">Nome da pessoa</label><input id="npIn" maxlength="20" autocomplete="off"><button class="btn acc hr-bt3d" style="width:100%;margin-top:12px">Lançar nesta comanda</button></form>`); $('#fNp').onsubmit = e => { e.preventDefault(); const v = limpaNome($('#npIn').value); if (v.length < 2) return toast('Escreva o nome'); ui.gar.quem = v; closeModal(); render(); }; setTimeout(() => $('#npIn')?.focus(), 60); }
  const marca = (itens, ctx) => { const q = !lig('comandas') ? '' : ctx === 'cli' ? eu() : ctx === 'gar' ? ui.gar.quem || '' : ''; return q ? itens.map(i => ({ ...i, quem: q })) : itens; };
  function listaPessoas(m, caixa) { const r = porPessoa(m); if (!r) return ''; return `<div class="bpp"><b>Conta por pessoa</b>${r.geral ? `<small class="mut">Itens da mesa (${brl(r.geral)}) divididos por ${r.l.length}.</small>` : ''}${r.l.map((x, k) => `<div class="bpp-l ${x.falta <= .009 ? 'pago' : ''}"><span><b>${esc(x.quem)}</b>${x.falta <= .009 || Math.abs(x.falta - x.valor) > .009 ? `<small>${brl(x.valor)}</small>` : ''}</span>${x.falta <= .009 ? '<span class="tag tok">Pago</span>' : caixa ? `<button class="btn sm" onclick="PCBar.cobra(${m.n},${k})">Receber ${brl(x.falta)}</button>` : `<span>${brl(x.falta)}</span>`}</div>`).join('')}</div>`; }
  function cobra(n, k) { const x = porPessoa(mesaByN(n)).l[k]; ui.cx.quem = x.quem; const c = $('#cxv'); if (!c) return; c.value = x.falta.toFixed(2); $('#cxq').innerHTML = `Recebendo de <b>${esc(x.quem)}</b>. Escolha a forma de pagamento.`; c.scrollIntoView({ block: 'center', behavior: calmo() ? 'auto' : 'smooth' }); }
  // valor mudado à mão não é mais "a parte dela"
  const quemPaga = () => { const q = ui.cx.quem; ui.cx.quem = ''; return q ? { quem: q } : {}; };
  function minhaParte(m) { const r = porPessoa(m), x = r && r.l.find(i => i.quem === eu()); if (!x) return ''; return `<div class="okbox bmp"><span>Sua parte, <b>${esc(x.quem)}</b></span><b>${x.falta > .009 ? brl(x.falta) : 'Paga'}</b>${x.falta > .009 ? `<button class="btn acc hr-bt3d" onclick="PCBar.pagaEu(${m.n})">Pagar só a minha parte</button>` : ''}</div>`; }
  function pagaEu(n) { const m = mesaByN(n), x = porPessoa(m).l.find(i => i.quem === eu()); if (x) pagarPix(x.falta, `${mn(n)} · ${x.quem}`, { mesa: n, quem: x.quem }, () => { if (conta(m).resta <= .009) m.status = 'paga'; }); }

  /* ---------- topo, abertura e brinde ---------- */
  const videoLoja = () => (S.loja.videos && S.loja.videos.length ? S.loja.videos : window.MARCA_VIDEOS || []).find(u => /^(https:\/\/|lojas\/)/.test(u)) || 'filme';
  function capa() { return `<div class="cv bcapa">${lugar(videoLoja())}</div>${leve() ? '' : `<button class="bpv" onclick="PCBar.pausa(this)">${calmo() || parado ? 'Assistir' : 'Pausar'}</button>`}`; }
  function pausa(b) { const l = b.parentNode.querySelector('[data-filme]'); let v = l.querySelector('video'); if (!v) { l.dataset.quer = 1; parado = false; monta(); b.textContent = 'Pausar'; return; } if (v.paused) { parado = false; v.play().catch(() => { }); b.textContent = 'Pausar'; } else { parado = true; v.pause(); b.textContent = 'Assistir'; } }
  // abertura (só no cardápio do cliente): a marca aparece na hora e o chopp cai na caneca. Internet lenta não segura ninguém
  function abertura() {
    if (!bar() || ui.view !== 'cliente' || calmo() || SS.getItem('pc_bar_ab') || document.getElementById('barAb')) return; SS.setItem('pc_bar_ab', '1');
    const dia_ = noite(); try { if (LS.getItem('pc_bar_abd') === dia_) return; LS.setItem('pc_bar_abd', dia_); } catch (e) { }   // uma vez por noite: quem volta cai direto no cardápio
    const d = document.createElement('div'), lg = im('logo'); d.id = 'barAb'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `<div class="bab-f"></div><div class="bab-m">${lg ? `<img src="${esc(lg)}" alt="">` : ''}<b>${esc(S.loja.nome)}</b></div>`;
    let foi = 0; const sai = () => { if (foi) return; foi = 1; d.classList.add('sai'); setTimeout(() => { d.remove(); FILMES.delete('abre'); }, 380); }; d.onclick = sai; document.body.append(d);
    let veio = 0; const v = leve() ? null : filme('abre', 1);
    if (v) { d.firstChild.append(v); v.pronto.then(() => { if (foi || veio === 2) return; veio = 1; d.classList.add('rola'); v.playbackRate = 1.5; v.play().catch(() => { }); setTimeout(sai, 1750); }).catch(() => { }); }
    setTimeout(() => { if (!veio) { veio = 2; sai(); } }, v ? 1200 : 900);   // a marca aparece já no primeiro instante; o filme entra se chegar a tempo
  }
  function brinde(t, sub) {
    if (!bar() || calmo()) return false; const d = document.createElement('div'); d.className = 'bbr'; d.setAttribute('role', 'status'); d.innerHTML = `<div class="bbr-f"><img src="${PASTA}brinde.webp" alt=""></div><div class="bbr-t"><b>${esc(t)}</b><small>${esc(sub || '')}</small></div>`;
    const sai = () => { d.classList.add('sai'); setTimeout(() => { d.remove(); FILMES.delete('brinde'); }, 400); }; d.onclick = sai; document.body.append(d);
    if (!leve()) { const v = filme('brinde', 1); d.firstChild.append(v); try { v.currentTime = 0; } catch (e) { } v.play().catch(() => { }); v.pronto.then(() => v.play()).catch(() => { }); } setTimeout(() => { try { navigator.vibrate && navigator.vibrate(40); } catch (e) { } }, 450); setTimeout(sai, 2900); return true;
  }
  const prepara = () => { if (bar() && !leve() && !calmo()) baixa('brinde').catch(() => { }); };   // deixa o brinde pronto quando a sacola tem algo

  /* ---------- Configurações ---------- */
  function config() {
    if (!bar()) return ''; const H = S.loja.happy = S.loja.happy || { dias: [], ini: '18:00', fim: '20:00' }, L = [...(S.loja.shows || [])].sort((a, b) => a.d.localeCompare(b.d)).filter(s => s.d >= noite()), v = (S.loja.videos || [])[0] || '';
    return `${lig('happy') ? `<div class="card"><h3>Happy hour</h3><p class="mut small">O preço muda sozinho no cardápio, no garçom e no caixa.</p><div class="chips bdias">${DS.map((d, i) => `<button class="chip ${H.dias.includes(i) ? 'on' : ''}" aria-pressed="${H.dias.includes(i)}" onclick="PCBar.dia(${i})">${d}</button>`).join('')}</div>
      <div class="row"><div class="grow"><label class="f">Começa</label><input type="time" value="${esc(H.ini)}" onchange="S.loja.happy.ini=this.value;save()"></div><div class="grow"><label class="f">Termina</label><input type="time" value="${esc(H.fim)}" onchange="S.loja.happy.fim=this.value;save()"></div></div>
      <details class="bhp"><summary>Preços do happy hour (${S.produtos.filter(p => p.hh).length})</summary>${S.produtos.filter(p => !p.sabores).map(p => `<label class="bhp-l"><span>${esc(p.nome)}<small>${brl(p.preco)}</small></span><input type="number" step="0.01" min="0" inputmode="decimal" value="${p.hh || ''}" placeholder="igual" aria-label="Preço de ${esc(p.nome)} no happy hour" onchange="PCBar.hh('${esc(p.id)}',this)"></label>`).join('')}</details></div>` : ''}
    ${lig('shows') ? `<div class="card"><h3>Shows e couvert</h3>${L.map(s => `<div class="row sp grp"><span><b>${esc(s.nome)}</b><br><small class="mut">${dt(s.d)} às ${esc(s.h)} · ${+s.couvert ? 'couvert ' + brl(+s.couvert) : 'sem couvert'}</small></span><button class="btn sm bad" onclick="PCBar.tiraShow('${esc(s.id)}')">Tirar</button></div>`).join('') || '<p class="mut small">Nenhum show marcado.</p>'}
      <form onsubmit="return PCBar.poeShow(this)"><label class="f">Quem vai tocar</label><input name="nome" maxlength="60"><div class="row"><div class="grow"><label class="f">Dia</label><input name="d" type="date" min="${noite()}" value="${noite()}"></div><div class="grow"><label class="f">Hora</label><input name="h" type="time" value="20:00"></div></div><label class="f">Couvert por pessoa (R$)</label><input name="c" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Vazio: sem couvert"><button class="btn acc" style="width:100%;margin-top:10px">Marcar o show</button></form>
      <p class="mut small">O valor aparece no cardápio antes de o cliente pedir. O garçom conta as pessoas na mesa.</p></div>` : ''}
    <div class="card"><h3>Vídeo no topo do cardápio</h3><label class="f">Link do vídeo (termina em .mp4)</label><input value="${esc(v)}" placeholder="https://" inputmode="url" onchange="PCBar.video(this)"><p class="mut small">Passa sem som e o cliente pode pausar. Vazio, passa o filme do chopp.</p></div>`;
  }
  function dia(i) { const H = S.loja.happy, l = new Set(H.dias); l.has(i) ? l.delete(i) : l.add(i); S.loja.happy = { ...H, dias: [...l].sort() }; save(); }
  function hh(id, el) { const p = S.produtos.find(x => x.id === id), v = +el.value || 0; if (v && v >= p.preco) { el.value = p.hh || ''; return toast('O preço do happy hour precisa ser menor que ' + brl(p.preco)); } if (v) p.hh = v; else delete p.hh; log('Happy hour: ' + p.nome + (v ? ' ' + brl(v) : ' sem desconto')); save(); }
  function poeShow(f) { const nome = f.nome.value.trim(); if (nome.length < 2) { toast('Escreva quem vai tocar'); return false; } if (!f.d.value || f.d.value < noite()) { toast('Escolha um dia que ainda não passou'); return false; } S.loja.shows = [...(S.loja.shows || []), { id: uid(), d: f.d.value, h: f.h.value || '20:00', nome, couvert: Math.max(0, +f.c.value || 0) }]; log('Marcou show: ' + nome); save(); toast('Show marcado'); return false; }
  function tiraShow(id) { S.loja.shows = (S.loja.shows || []).filter(s => s.id !== id); save(); toast('Show tirado da agenda'); }
  function video(el) { const v = el.value.trim(); if (v && !/^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i.test(v)) return toast('Use um link que começa com https:// e termina em .mp4'); S.loja.videos = v ? [v] : []; save(); toast(v ? 'Vídeo no cardápio' : 'Vídeo tirado'); }

  const topo = mesa => bar() ? (mesa ? faixaEu() : '') + faixaHappy() + faixaShows() : '';
  const passos = () => !bar() ? [] : [
    { v: 'cliente', mesa: 'delivery', alvo: '.bhh', t: 'Happy hour sozinho', x: 'Chegou a hora, o preço muda no cardápio, no garçom e no caixa. Acabou, volta ao normal. Ninguém precisa lembrar.' },
    { v: 'cliente', mesa: 'TESTE', t: 'A foto muda com a escolha', x: 'O cliente vê o chopp saindo da torneira. Tocou no tamanho ou na fruta, a foto muda na hora.', fazTxt: 'Escolher um chopp', faz: () => { const m = S.mesas.find(x => x.teste); if (m.status === 'livre') abrirMesa(m.n); const p = S.produtos.find(x => x.vid && x.fotos); if (p) { ui._tourMin = true; tour(ui.tour); setTimeout(() => abrirProd('cli', p.id, 1), 250); } } },
    { v: 'garcom', gar: 1, t: 'Comanda por pessoa', x: 'O garçom escolhe a mesa e de quem é o pedido. No fim, cada um paga a sua parte, e o que foi da mesa toda divide igual.' },
    { v: 'painel', tab: 'loja', t: 'Shows e couvert', x: 'Você marca o show e o valor. O cardápio avisa antes, e o couvert entra na conta de quem aceitou.' }];
  window.PCBar = { bar, cena, temCena, faixa, prepara, filme, preco, refaz, happy, topo, capa, abertura, brinde, couvert, linhaCouv, mudaCouv, passoCouv, porPessoa, listaPessoas, cobra, quemPaga, minhaParte, pagaEu, souEu, pergunta, escolheQuem, novaPessoa, marca, eu, config, dia, hh, poeShow, tiraShow, video, pausa, passos, noite };
})();
