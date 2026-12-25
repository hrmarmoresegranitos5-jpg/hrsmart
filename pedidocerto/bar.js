/* Bar e choperia (ramo 'bar'): copos animados, happy hour, comanda por pessoa, couvert e agenda de shows.
   Carrega antes do sistema; só usa S, ui e as funções da tela na hora em que é chamado. Tudo some quando o ramo não é bar ou a função está desligada.
   S.loja.happy = { dias:[0..6], ini, fim } + produto.hh = preço no happy hour (a conta fica em nuvem.js, igual na tela e no servidor)
   S.loja.shows = [{ id, d:'AAAA-MM-DD', h:'20:00', nome, couvert }] · mesa.couv = { n: pessoas, v: valor de cada } · item.quem = nome de quem pediu
   S.loja.videos = ['https://…mp4'] ou window.MARCA_VIDEOS: passam no topo do cardápio, sem som. Copo desenhado: produto.copo = { t, c1, c2, g } */
(function () {
  'use strict';
  const bar = () => S.loja.ramo === 'bar', lig = id => bar() && modOn(id), calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noite = t => { const d = new Date((t || Date.now()) - 6 * 36e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; // a noite vai até as 6h
  const DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], dt = d => { const x = new Date(d + 'T12:00'); return `${DS[x.getDay()]}, ${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`; };

  /* ---------- copos ---------- */
  let nId = 0;
  // cada copo: contorno do vidro, área do líquido, y do topo e do fundo do líquido
  const V = {
    caneca: { d: 'M52 40h78l-5 128a10 10 0 0 1-10 9H67a10 10 0 0 1-10-9z', a: 'M129 66h14a20 20 0 0 1 20 20v28a20 20 0 0 1-20 20h-17', y: 52, b: 172, x: 91, l: 38 },
    tulipa: { d: 'M66 30h68c2 40-8 66-16 88-3 9-5 20-4 32h14a7 7 0 0 1 0 14H72a7 7 0 0 1 0-14h14c1-12-1-23-4-32-8-22-18-48-16-88z', y: 44, b: 150, x: 100, l: 30 },
    torre: { d: 'M80 14h40v132H80z', a: 'M74 14h52M70 146h60M64 172h72l-8-26H72zM100 128v18M100 134h26v8', y: 26, b: 146, x: 100, l: 20 },
    longo: { d: 'M66 34h68l-8 134a9 9 0 0 1-9 8H83a9 9 0 0 1-9-8z', y: 50, b: 172, x: 100, l: 30 },
    baixo: { d: 'M54 66h92l-9 98a10 10 0 0 1-10 9H73a10 10 0 0 1-10-9z', y: 82, b: 170, x: 100, l: 40 },
    balao: { d: 'M60 34c-12 34-4 74 34 80v44H76a6 6 0 0 0 0 12h48a6 6 0 0 0 0-12h-18v-44c38-6 46-46 34-80z', y: 52, b: 114, x: 100, l: 40 }
  };
  const FRUTA = {
    limao: '<g class="cp-f"><circle cx="138" cy="44" r="20" fill="#7fb52f"/><circle cx="138" cy="44" r="16.500" fill="#e9f5c4"/><path d="M138 29v30M123 44h30M127.500 33.500l21 21M148.500 33.500l-21 21" stroke="#a6cf5b" stroke-width="2"/></g>',
    laranja: '<g class="cp-f"><circle cx="138" cy="44" r="20" fill="#f08a1c"/><circle cx="138" cy="44" r="16.500" fill="#ffd08a"/><path d="M138 29v30M123 44h30M127.500 33.500l21 21M148.500 33.500l-21 21" stroke="#f5a445" stroke-width="2"/></g>',
    morango: '<g class="cp-f"><path d="M126 36c8-8 22-6 26 2 2 14-10 26-16 28-8-4-16-18-10-30z" fill="#e23345"/><path d="M124 36c6-8 10-4 14-8 2 5 10 2 14 8-8 2-20 3-28 0z" fill="#4f9a34"/><g fill="#ffe3a0"><circle cx="134" cy="44" r="1.300"/><circle cx="142" cy="46" r="1.300"/><circle cx="137" cy="54" r="1.300"/></g></g>',
    hortela: '<g class="cp-f"><path d="M118 38c-2-14 8-20 16-20 0 10-4 20-16 20zM122 42c4-12 16-12 22-8-4 8-12 14-22 8zM114 36c-12-2-16-12-14-20 10 2 16 10 14 20z" fill="#4da34a"/><path d="M118 38l14-18M122 42l20-8M114 36l-12-18" stroke="#2f7a35" stroke-width="1.500"/></g>',
    maracuja: '<g class="cp-f"><ellipse cx="138" cy="44" rx="20" ry="17" fill="#8a4a7c"/><ellipse cx="138" cy="44" rx="16" ry="13" fill="#f7c234"/><g fill="#2c2320"><ellipse cx="132" cy="42" rx="2" ry="3"/><ellipse cx="141" cy="40" rx="2" ry="3"/><ellipse cx="138" cy="49" rx="2" ry="3"/><ellipse cx="146" cy="46" rx="2" ry="3"/></g></g>'
  };
  // o = { t: tipo, c1, c2, g: gelo, f: fruta, k: colarinho, n: nível 0..1, vivo: enche agora }
  function copo(o) {
    const v = V[o.t] || V.longo, id = 'cp' + (++nId), n = o.n == null ? 1 : o.n, topo = v.b - (v.b - v.y) * n, c1 = o.c1 || '#f7b62b', c2 = o.c2 || '#d98207', k = o.k !== false && /caneca|tulipa|torre/.test(o.t), w = v.l;
    const bolhas = k ? [0, 1, 2, 3, 4, 5].map(i => `<circle class="cp-b" cx="${v.x - w * .7 + i * w * .28}" cy="${v.b - 10}" r="${1.4 + i % 3 * .6}" style="--s:${-(v.b - topo - 16)}px;--d:${(i * .57) % 2.4}s;--t:${2.2 + i % 3 * .5}s"/>`).join('') : '';
    const gelo = o.g ? [[-.55, 8, -12], [.25, 14, 16], [-.1, 34, 34]].map(([x, y, r]) => `<rect x="${v.x + w * x - 9}" y="${topo + y}" width="20" height="20" rx="5" transform="rotate(${r} ${v.x + w * x} ${topo + y + 9})" fill="#fff" opacity=".42" stroke="#fff" stroke-opacity=".5"/>`).join('') : '';
    const espuma = k ? `<g class="cp-e" fill="#fff8e8">${[-1.02, -.62, -.2, .24, .64, 1.02].map((x, i) => `<circle cx="${v.x + w * x * .92}" cy="${topo - 2 - (i % 2) * 5}" r="${w * .32 + (i % 3) * 1.5}"/>`).join('')}<rect x="${v.x - w}" y="${topo - 4}" width="${w * 2}" height="13" rx="6"/></g>` : '';
    return `<svg class="cp ${o.vivo && !calmo() ? 'cp-vivo' : ''}" viewBox="0 0 200 190" aria-hidden="true" style="--h:${v.b - topo}px"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><clipPath id="${id}c"><path d="${v.d}"/></clipPath></defs>
      ${v.a ? `<path d="${v.a}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="7" stroke-linejoin="round"/>` : ''}<path d="${v.d}" fill="#fff" fill-opacity=".1"/>
      <g clip-path="url(#${id}c)"><g class="cp-l"><rect x="20" y="${topo}" width="160" height="${v.b - topo + 6}" fill="url(#${id}g)"/>${gelo}${bolhas}</g></g>${espuma}<path d="${v.d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3.500"/><path d="M${v.x - w * .72} ${v.y + 14}v${(v.b - v.y) * .5}" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>${o.f ? FRUTA[o.f] || '' : ''}</svg>`;
  }
  // desenho do produto; na tela de escolher muda com o tamanho e a fruta
  const FR = { Limão: ['limao', '#e8f3b8', '#a9cf52'], Morango: ['morango', '#ff8a8f', '#d62a44'], Maracujá: ['maracuja', '#ffdd6b', '#eda414'], Laranja: ['laranja', '#ffc15a', '#ee7a1b'] };
  function arte(p, esc_, vivo) {
    const c = { ...p.copo }, nomes = (esc_ || []).map(o => o.nome);
    if (c.tam) { const i = nomes.map(n => c.tam[n]).find(Boolean); if (i) c.t = i; }
    if (c.fruta) { const f = nomes.map(n => FR[n]).find(Boolean); if (f) [c.f, c.c1, c.c2] = f; }
    return `<span class="cp-w">${copo({ ...c, vivo })}</span>`;
  }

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
    const l = nomes.map((quem, k) => { const seu = its.filter(i => i.quem === quem).reduce((a, i) => a + itemTotal(i), 0); let v = Math.round(((seu + geral / nomes.length) * f + couvert(m) / nomes.length) * 100) / 100; if (k === nomes.length - 1) v = Math.round((ct.total - soma) * 100) / 100; soma = Math.round((soma + v) * 100) / 100;
      const pago = pagsMesa(m).filter(p => p.quem === quem).reduce((a, p) => a + p.valor, 0); return { quem, seu, valor: v, falta: Math.max(0, Math.min(ct.resta, Math.round((v - pago) * 100) / 100)) }; });
    return { l, geral };
  }
  const limpaNome = v => String(v || '').trim().replace(/\s+/g, ' ').slice(0, 20);
  const eu = () => { try { return limpaNome(LS.getItem('pc_quem')); } catch (e) { return ''; } };
  function souEu(depois) { modal(`<h3>Quem está pedindo?</h3><p class="mut">Seu nome separa a sua parte da conta. Sem nome, o pedido entra na conta da mesa.</p><form id="fQuem"><label class="f" for="quemIn">Seu primeiro nome</label><input id="quemIn" maxlength="20" autocomplete="given-name" value="${esc(eu())}"><button class="btn acc hr-bt3d" style="width:100%;margin-top:12px">Pedir na minha comanda</button></form><button class="btn" style="width:100%;margin-top:8px" id="quemNao">Pedir na conta da mesa</button>`);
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
  const videos = () => (S.loja.videos && S.loja.videos.length ? S.loja.videos : window.MARCA_VIDEOS || []).filter(u => /^(https:\/\/|lojas\/)/.test(u));
  let iv = 0;
  function capa() {
    const v = videos(); if (v.length) return `<div class="cv bcapa bvid"><video src="${esc(v[iv % v.length])}" muted playsinline ${calmo() ? '' : 'autoplay'} ${v.length === 1 ? 'loop' : ''} preload="metadata" onended="PCBar.proximo(this)" onerror="this.remove()"></video><button class="bpv" onclick="PCBar.pausa(this)">${calmo() ? 'Assistir' : 'Pausar'}</button></div>`;
    const novo = window._telaNova; return `<div class="cv bcapa" aria-hidden="true"><i class="bk"></i><i class="bk b2"></i><i class="bk b3"></i><i class="bk b4"></i>${copo({ t: 'longo', c1: '#ffb03a', c2: '#e2362f', g: 1, f: 'laranja', vivo: novo })}${copo({ t: 'caneca', n: .92, vivo: novo })}${copo({ t: 'baixo', c1: '#eaf4bd', c2: '#a5cc4c', g: 1, f: 'limao', vivo: novo })}</div>`;
  }
  function proximo(el) { const v = videos(); iv++; el.src = v[iv % v.length]; el.play().catch(() => { }); }
  function pausa(b) { const v = b.parentNode.querySelector('video'); if (!v) return; if (v.paused) { v.play(); b.textContent = 'Pausar'; } else { v.pause(); b.textContent = 'Assistir'; } }
  function abertura() {
    if (!bar() || calmo() || SS.getItem('pc_bar_ab') || document.getElementById('barAb')) return; SS.setItem('pc_bar_ab', '1');
    const d = document.createElement('div'), lg = im('logo'); d.id = 'barAb'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = `${copo({ t: 'caneca', n: .94, vivo: 1 })}<div class="bab-m">${lg ? `<img src="${esc(lg)}" alt="">` : `<b>${esc(S.loja.nome)}</b>`}</div>`;
    const sai = () => { d.classList.add('sai'); setTimeout(() => d.remove(), 350); }; d.onclick = sai; document.body.append(d); setTimeout(sai, 2100);
  }
  function brinde(t, sub) {
    if (!bar() || calmo()) return false; const d = document.createElement('div'); d.className = 'bbr'; d.setAttribute('role', 'status'); d.innerHTML = `<div><span class="bbr-c">${copo({ t: 'caneca', n: .9 })}${copo({ t: 'caneca', n: .9 })}<i></i><i></i><i></i><i></i><i></i></span><b>${esc(t)}</b><small>${esc(sub || '')}</small></div>`;
    const sai = () => d.remove(); d.onclick = sai; document.body.append(d); try { navigator.vibrate && navigator.vibrate([0, 420, 40]); } catch (e) { } setTimeout(sai, 2300); return true;
  }

  /* ---------- Configurações ---------- */
  function config() {
    if (!bar()) return ''; const H = S.loja.happy = S.loja.happy || { dias: [], ini: '18:00', fim: '20:00' }, L = [...(S.loja.shows || [])].sort((a, b) => a.d.localeCompare(b.d)).filter(s => s.d >= noite()), v = (S.loja.videos || [])[0] || '';
    return `${lig('happy') ? `<div class="card"><h3>Happy hour</h3><p class="mut small">O preço muda sozinho no cardápio, no garçom e no caixa.</p><div class="chips bdias">${DS.map((d, i) => `<button class="chip ${H.dias.includes(i) ? 'on' : ''}" aria-pressed="${H.dias.includes(i)}" onclick="PCBar.dia(${i})">${d}</button>`).join('')}</div>
      <div class="row"><div class="grow"><label class="f">Começa</label><input type="time" value="${esc(H.ini)}" onchange="S.loja.happy.ini=this.value;save()"></div><div class="grow"><label class="f">Termina</label><input type="time" value="${esc(H.fim)}" onchange="S.loja.happy.fim=this.value;save()"></div></div>
      <details class="bhp"><summary>Preços do happy hour (${S.produtos.filter(p => p.hh).length})</summary>${S.produtos.filter(p => !p.sabores).map(p => `<label class="bhp-l"><span>${esc(p.nome)}<small>${brl(p.preco)}</small></span><input type="number" step="0.01" min="0" inputmode="decimal" value="${p.hh || ''}" placeholder="igual" aria-label="Preço de ${esc(p.nome)} no happy hour" onchange="PCBar.hh('${esc(p.id)}',this)"></label>`).join('')}</details></div>` : ''}
    ${lig('shows') ? `<div class="card"><h3>Shows e couvert</h3>${L.map(s => `<div class="row sp grp"><span><b>${esc(s.nome)}</b><br><small class="mut">${dt(s.d)} às ${esc(s.h)} · ${+s.couvert ? 'couvert ' + brl(+s.couvert) : 'sem couvert'}</small></span><button class="btn sm bad" onclick="PCBar.tiraShow('${esc(s.id)}')">Tirar</button></div>`).join('') || '<p class="mut small">Nenhum show marcado.</p>'}
      <form onsubmit="return PCBar.poeShow(this)"><label class="f">Quem vai tocar</label><input name="nome" maxlength="60"><div class="row"><div class="grow"><label class="f">Dia</label><input name="d" type="date" min="${noite()}" value="${noite()}"></div><div class="grow"><label class="f">Hora</label><input name="h" type="time" value="20:00"></div></div><label class="f">Couvert por pessoa (R$)</label><input name="c" type="number" step="0.01" min="0" inputmode="decimal" placeholder="Vazio: sem couvert"><button class="btn acc" style="width:100%;margin-top:10px">Marcar o show</button></form>
      <p class="mut small">O valor aparece no cardápio antes de o cliente pedir. O garçom conta as pessoas na mesa.</p></div>` : ''}
    <div class="card"><h3>Vídeo no topo do cardápio</h3><label class="f">Link do vídeo (termina em .mp4)</label><input value="${esc(v)}" placeholder="https://" inputmode="url" onchange="PCBar.video(this)"><p class="mut small">Passa sem som e o cliente pode pausar. Vazio, aparecem os copos animados.</p></div>`;
  }
  function dia(i) { const H = S.loja.happy, l = new Set(H.dias); l.has(i) ? l.delete(i) : l.add(i); S.loja.happy = { ...H, dias: [...l].sort() }; save(); }
  function hh(id, el) { const p = S.produtos.find(x => x.id === id), v = +el.value || 0; if (v && v >= p.preco) { el.value = p.hh || ''; return toast('O preço do happy hour precisa ser menor que ' + brl(p.preco)); } if (v) p.hh = v; else delete p.hh; log('Happy hour: ' + p.nome + (v ? ' ' + brl(v) : ' sem desconto')); save(); }
  function poeShow(f) { const nome = f.nome.value.trim(); if (nome.length < 2) { toast('Escreva quem vai tocar'); return false; } if (!f.d.value || f.d.value < noite()) { toast('Escolha um dia que ainda não passou'); return false; } S.loja.shows = [...(S.loja.shows || []), { id: uid(), d: f.d.value, h: f.h.value || '20:00', nome, couvert: Math.max(0, +f.c.value || 0) }]; log('Marcou show: ' + nome); save(); toast('Show marcado'); return false; }
  function tiraShow(id) { S.loja.shows = (S.loja.shows || []).filter(s => s.id !== id); save(); toast('Show tirado da agenda'); }
  function video(el) { const v = el.value.trim(); if (v && !/^https:\/\/\S+\.(mp4|webm)(\?\S*)?$/i.test(v)) return toast('Use um link que começa com https:// e termina em .mp4'); S.loja.videos = v ? [v] : []; save(); toast(v ? 'Vídeo no cardápio' : 'Vídeo tirado'); }

  const topo = mesa => bar() ? (mesa ? faixaEu() : '') + faixaHappy() + faixaShows() : '';
  const passos = () => !bar() ? [] : [
    { v: 'cliente', mesa: 'delivery', alvo: '.bhh', t: 'Happy hour sozinho', x: 'Chegou a hora, o preço muda no cardápio, no garçom e no caixa. Acabou, volta ao normal. Ninguém precisa lembrar.' },
    { v: 'cliente', mesa: 'TESTE', t: 'O copo muda com a escolha', x: 'O cliente toca no tamanho do chopp ou na fruta do drink e vê o copo encher na hora.', fazTxt: 'Escolher um chopp', faz: () => { const m = S.mesas.find(x => x.teste); if (m.status === 'livre') abrirMesa(m.n); const p = S.produtos.find(x => x.copo && x.copo.tam); if (p) { ui._tourMin = true; tour(ui.tour); setTimeout(() => abrirProd('cli', p.id, 1), 250); } } },
    { v: 'garcom', gar: 1, t: 'Comanda por pessoa', x: 'O garçom escolhe a mesa e de quem é o pedido. No fim, cada um paga a sua parte, e o que foi da mesa toda divide igual.' },
    { v: 'painel', tab: 'loja', t: 'Shows e couvert', x: 'Você marca o show e o valor. O cardápio avisa antes, e o couvert entra na conta de quem aceitou.' }];
  window.PCBar = { bar, copo, arte, preco, refaz, happy, topo, capa, abertura, brinde, couvert, linhaCouv, mudaCouv, passoCouv, porPessoa, listaPessoas, cobra, quemPaga, minhaParte, pagaEu, souEu, pergunta, escolheQuem, novaPessoa, marca, eu, config, dia, hh, poeShow, tiraShow, video, proximo, pausa, passos, noite };
})();
