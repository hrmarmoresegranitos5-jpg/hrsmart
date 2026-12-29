/* Embalagem com a marca da loja — Pedido Certo (HR Smart).
   Hambúrguer: o papel dobra, vira embrulho e entra na sacola de papel, que fecha. Pizza: caixa. Açaí: tampa. Depois voa até o pedido.
   PCEmbala.embala({ dono, palco, tipo: 'pilha'|'pizza'|'tigela', marca: { nome, logo, cor }, comanda: [titulo, linha], alvo, chegou }) → Promise
   PCEmbala.fechada(el, marca) desenha a sacola fechada com o embrulho, parada. Tocar na tela pula para o fim. Sem biblioteca, sem internet. */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CORES = { kraft: ['#c99a63', '#b98a54', '#a3763f', '#8c6231', '#2b1a0e'], branca: ['#f7f6f4', '#e9e7e3', '#d6d3ce', '#bdb9b3', '#161616'], preta: ['#2b2b2d', '#212123', '#18181a', '#0f0f10', '#f5f5f5'] };
  const FORMA = { pizza: { d: 1, h: .13, c: 40, lar: .84, alt: 1.6 } };
  /* a letra diminui conforme a maior palavra, para o nome nunca partir no meio */
  const arte = (m, larg = .84) => { const n = m.nome || 'Sua Lanchonete', maior = Math.max(...n.split(/\s+/).map(x => x.length)); return (m.logo ? `<img src="${esc(m.logo)}" alt="">` : '') + `<b style="font-size:calc(var(--w)*${Math.min(m.logo ? .09 : .15, larg / maior / .68).toFixed(3)})">${esc(n)}</b>`; };

  /* monta a caixa em 4 camadas (fundo, tampa, comida, frente), todas com a mesma câmera */
  function monta(marca, W, tipo) {
    const f = FORMA[tipo], D = W * f.d, H = W * f.h, cor = CORES[marca.cor] || CORES.kraft, lip = Math.min(H * .34, W * .11);
    const face = (cls, w, h, t, miolo = '') => `<div class="cx-f ${cls}" style="width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:${t}">${miolo}</div>`;
    const v = document.createElement('div'); v.className = 'cx-voo'; v.setAttribute('aria-hidden', 'true');
    v.style.cssText = `--k1:${cor[0]};--k2:${cor[1]};--k3:${cor[2]};--k4:${cor[3]};--kt:${cor[4]};--cam:${-f.c}deg;--w:${W}px`;
    v.innerHTML = `<div class="cx-y"><div class="cx-sombra" style="width:${W * 1.3}px;height:${D * .62}px;left:${-W * .65}px;top:${H * .5 * Math.cos(f.c * Math.PI / 180) - D * .2}px"></div><div class="cx-cena">
      <div class="cx-lay cx-fundo"><div class="cx-cam">${face('k4', W, D, `rotateX(90deg) translateZ(${-H / 2}px)`)}${face('k3', W, H, `translateZ(${-D / 2}px)`)}${face('k4', D, H, `rotateY(90deg) translateZ(${-W / 2}px)`)}${face('k4', D, H, `rotateY(-90deg) translateZ(${-W / 2}px)`)}</div></div>
      <div class="cx-lay cx-tampa"><div class="cx-cam"><div class="cx-dob" style="transform:translate3d(0,${-H / 2}px,${-D / 2}px)"><div class="cx-giro">
        <div class="cx-f cx-dentro k3" style="width:${W}px;height:${D}px;left:${-W / 2}px;top:${-D}px"></div>
        <div class="cx-f cx-fora k1" style="width:${W}px;height:${D}px;left:${-W / 2}px;top:${-D}px"><div class="cx-arte">${arte(marca)}</div></div>
        <div class="cx-f cx-aba k2" style="width:${W}px;height:${lip}px;left:${-W / 2}px;top:${-D}px"></div></div></div></div></div>
      <div class="cx-lay cx-meio"><div class="cx-cam"></div></div>
      <div class="cx-lay cx-frente"><div class="cx-cam">${face('k2 cx-cara', W, H, `translateZ(${D / 2 - 1}px)`)}</div></div></div></div>`;
    return { v, W, D, H, c: f.c };
  }
  const ABERTA = 'rotateX(9deg)', FECHADA = 'rotateX(-90deg)';

  /* ---------- papel e sacola do hambúrguer ---------- */
  const vars = (marca, W) => { const c = CORES[marca.cor] || CORES.kraft; return `--k1:${c[0]};--k2:${c[1]};--k3:${c[2]};--k4:${c[3]};--kt:${c[4]};--w:${W}px`; };
  const selo = m => `<div class="cx-selo">${m.logo ? `<img src="${esc(m.logo)}" alt="">` : `<b>${esc((m.nome || 'S').trim().charAt(0).toUpperCase())}</b>`}</div>`;
  /* embrulho pronto: q = largura */
  const embrulho = (m, q) => `<div class="cx-emb" style="--q:${q}px;width:${q}px;height:${q * .7}px;margin:${-q * .35}px 0 0 ${-q / 2}px"><svg viewBox="0 0 100 70" preserveAspectRatio="none"><path d="M50 36L6 20M50 36L93 17M50 36L14 62M50 36L88 61M50 36L48 3M50 36L30 7M50 36L72 6"/><path class="luz" d="M51 37L8 22M51 37L94 19M51 37L16 63M51 37L50 4"/></svg>${selo(m)}</div>`;
  const serra = (() => { const p = ['0 100%', '0 6%'], n = 26; for (let i = 0; i <= n; i++) p.push(`${(i / n * 100).toFixed(2)}% ${i % 2 ? 0 : 7}%`); p.push('100% 100%'); return `polygon(${p.join(',')})`; })();
  /* sacola: origem no meio do corpo. Corpo 1,05 W; boca 0,26 W acima da dobra */
  function sacola(m, W, comanda) {
    const C = W * 1.05, B = W * .26, x = `left:${-W / 2}px;width:${W}px;`;
    return { C, B, tras: `<div class="cx-boca cx-btras" style="${x}height:${B + W * .08}px;top:${-C / 2 - B - W * .08}px;clip-path:${serra}"></div>`,
      frente: `<div class="cx-corpo${m.logo ? ' comlogo' : ''}" style="${x}height:${C}px;top:${-C / 2}px"><div class="cx-arte">${arte(m, .8)}</div>${comanda ? `<div class="cx-com"><b>${esc(comanda[0])}</b><span>${esc(comanda[1])}</span></div>` : ''}</div><div class="cx-boca cx-bfrente" style="${x}height:${B + 1}px;top:${-C / 2 - B}px;clip-path:${serra}"></div>` };
  }
  function fechada(el, marca) {
    const W = Math.min(el.clientWidth * .5, el.clientHeight * .88), k = sacola(marca, W, marca.comanda), v = document.createElement('div'); v.className = 'cx-voo'; v.setAttribute('aria-hidden', 'true'); v.style.cssText = vars(marca, W) + ';left:42%;top:49%';
    v.innerHTML = `<div class="cx-sombra" style="width:${W * 1.9}px;height:${W * .22}px;left:${-W * .72}px;top:${k.C / 2 - W * .11}px"></div><div class="cx-lay">${k.frente}</div><div class="cx-lay" style="left:${W * .56}px;top:${k.C / 2 - W * .22}px;z-index:4">${embrulho(marca, W * .68)}</div>`;
    v.querySelector('.cx-bfrente').style.transform = 'rotateX(-180deg)'; v.querySelector('.cx-bfrente').classList.add('virada'); el.replaceChildren(v);
  }
  function hamburguer(o, reto, origem, vai) {
    const pw = reto.width, ph = reto.height, q = Math.min(pw * .5, ph * .56, 260), W = Math.min(pw * .56, (ph + 30) / 1.45, 300), k = sacola(o.marca, W, o.comanda), oy = W * .17, qf = W * .8, n = q / 2 * 1.06;
    const voo = document.createElement('div'); voo.className = 'cx-voo'; voo.setAttribute('aria-hidden', 'true'); voo.style.cssText = vars(o.marca, W);
    const abas = [0, 1, 2, 3].map(i => `<div class="cx-ab" style="transform:rotate(${i * 90}deg)"><div class="cx-abg" style="width:${q}px;height:${n}px;left:${-q / 2}px;top:${-q / 2 - n + 2}px"><i></i><i class="fora"></i></div></div>`).join('');
    voo.innerHTML = `<div class="cx-y"><div class="cx-lay cx-s0" style="top:${oy}px"><div class="cx-sombra" style="width:${W * 1.25}px;height:${W * .22}px;left:${-W * .625}px;top:${k.C / 2 - W * .11}px"></div>${k.tras}</div><div class="cx-lay cx-pac"><div class="cx-lay cx-papel"><div class="cx-base" style="width:${q}px;height:${q}px;left:${-q / 2}px;top:${-q / 2}px"></div></div><div class="cx-lay cx-item" style="z-index:2"></div><div class="cx-lay cx-abas">${abas}</div><div class="cx-lay cx-pronto" style="z-index:5">${embrulho(o.marca, q)}</div></div><div class="cx-lay cx-s1" style="top:${oy}px;z-index:3">${k.frente}</div></div>`;
    const $ = c => voo.querySelector(c), it = $('.cx-item'), pi = o.palco.querySelector('.mt-pilha'), p = pi.getBoundingClientRect(), e0 = parseFloat(pi.style.getPropertyValue('--e')) || .4, topo = Math.min(...[...pi.querySelectorAll('.mt-l:not(.saiu)')].map(l => l.getBoundingClientRect().top)), alt = (p.top - topo) / e0;
    const c = copia(pi); c.classList.remove('abertas'); c.querySelector('.mt-chao').remove(); c.style.cssText = 'position:absolute;left:0;top:0;bottom:auto;transform:none'; it.append(c); pi.style.visibility = 'hidden';
    const s1 = Math.min(q * .92 / 740, q * .92 / alt), t = (x, y, s) => `translate(${x}px,${y}px) scale(${s})`;
    /* 1. o lanche encolhe e o papel abre atrás dele */
    vai(it, [{ transform: t(p.left - origem[0], p.top - origem[1], e0) }, { transform: t(0, alt * s1 / 2, s1) }], 0, 260, 'cubic-bezier(.3,0,.2,1)');
    for (const e of [$('.cx-papel'), $('.cx-abas')]) vai(e, [{ opacity: 0, scale: .5 }, { opacity: 1, scale: 1 }], 40, 220, 'cubic-bezier(.2,.8,.3,1)');
    /* 2. as quatro pontas dobram por cima */
    vai($('.cx-abas'), [{ zIndex: 1 }, { zIndex: 4 }], 262, 1, 'steps(1,start)');
    voo.querySelectorAll('.cx-abg').forEach((e, i) => vai(e, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-180deg)' }], 270 + [240, 80, 0, 160][i], 210, 'cubic-bezier(.45,0,.4,1)'));
    /* 3. o papel fechado vira embrulho */
    for (const e of [$('.cx-papel'), it, $('.cx-abas')]) vai(e, [{ opacity: 1 }, { opacity: 0 }], 750, 90, 'linear');
    vai($('.cx-pronto'), [{ opacity: 0, scale: '1.02 1.36' }, { opacity: 1, scale: '1.06 .9', offset: .5 }, { opacity: 1, scale: '1 1' }], 710, 240, 'ease-out');
    /* 4. pula para dentro da sacola de papel */
    const pac = $('.cx-pac'), f = qf / q, apice = oy - k.C / 2 - k.B - qf * .3, fundo = oy + k.C / 2 - qf * .37;
    vai(pac, [{ transform: 'translateY(0px) scale(1)', easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: `translateY(${apice}px) scale(${f}) rotate(-5deg)`, offset: .55, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translateY(${fundo}px) scale(${f})` }], 960, 460, 'linear');
    vai(pac, [{ zIndex: 6 }, { zIndex: 2 }], 1213, 1, 'steps(1,start)');
    for (const e of [$('.cx-s0'), $('.cx-s1')]) { vai(e, [{ opacity: 0, transform: 'translateY(50px) scale(.8)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], 960, 240, 'cubic-bezier(.2,.9,.3,1.2)'); e.style.transformOrigin = `0 ${k.C / 2}px`; vai(e, [{ scale: '1 1' }, { scale: '1.035 .965', offset: .35 }, { scale: '1 1' }], 1410, 200); }
    /* 5. a boca dobra para a frente e fecha */
    const bf = $('.cx-bfrente'), bt = $('.cx-btras'); bt.style.transformOrigin = '50% 100%';
    vai(bf, [{ transform: 'rotateX(0deg)', filter: 'brightness(1)' }, { filter: 'brightness(.8)', offset: .5 }, { transform: 'rotateX(-180deg)', filter: 'brightness(.93)' }], 1480, 260, 'cubic-bezier(.5,0,.5,1)');
    vai(bt, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 1480, 130, 'ease-in');
    return { voo, sai: 2020, baque: 1400 };
  }
  function copia(el) { const c = el.cloneNode(true); c.classList.add('mt-parado'); c.querySelectorAll('.mt-bis,.mt-bola,.mt-chuva').forEach(e => e.remove()); const a = el.querySelectorAll('canvas'); c.querySelectorAll('canvas').forEach((x, i) => { try { x.getContext('2d').drawImage(a[i], 0, 0); } catch (e) { } }); return c; }

  function embala(o) {
    const reto = o.palco.getBoundingClientRect(), camada = document.createElement('div'), an = []; camada.className = 'cx-camada'; o.dono.append(camada);
    const cx0 = reto.left + reto.width / 2, cy0 = reto.top + reto.height / 2;
    const vai = (el, q, t0, dur, easing = 'ease-in-out') => { const a = el.animate(q, { delay: t0, duration: dur, easing, fill: 'both' }); if (o.ritmo) a.playbackRate = o.ritmo; an.push(a); return a; };
    let voo, y, fim, origem, sai, baque = 740;
    if (o.tipo === 'tigela') {
      const pr = o.palco.querySelector('.mt-prato'), r = pr.getBoundingClientRect(), L = r.width, cor = CORES[o.marca.cor] || CORES.kraft;
      voo = document.createElement('div'); voo.className = 'cx-voo'; voo.style.cssText = `--k1:${cor[0]};--k2:${cor[1]};--k3:${cor[2]};--kt:${cor[4]};--w:${L}px`; voo.innerHTML = `<div class="cx-y"><div class="cx-pote"></div><div class="cx-red" style="width:${L}px;height:${L}px;margin:${-L / 2}px 0 0 ${-L / 2}px"><div class="cx-arte">${arte(o.marca, .66)}</div></div></div>`;
      const c = copia(pr); c.style.cssText = `position:absolute;width:${L}px;height:${L}px;left:${-L / 2}px;top:${-L / 2}px;transform:none`; pr.style.visibility = 'hidden'; voo.querySelector('.cx-pote').append(c);
      origem = [r.left + L / 2, r.top + L / 2]; y = voo.firstChild; const tampa = voo.querySelector('.cx-red'), pote = voo.querySelector('.cx-pote');
      vai(tampa, [{ transform: `translateY(${-L * .8}px) scale(1.3) rotate(-24deg)`, opacity: 0 }, { opacity: 1, offset: .18 }, { transform: 'none', opacity: 1 }], 60, 440, 'cubic-bezier(.5,0,.8,.5)');
      vai(pote, [{ scale: 1 }, { scale: .95, offset: .4 }, { scale: 1 }], 490, 220); vai(tampa, [{ scale: 1 }, { scale: .96, offset: .4 }, { scale: 1 }], 490, 220);
      sai = 1000;
    } else if (o.tipo === 'pilha') {
      origem = [cx0, cy0]; const h = hamburguer(o, reto, origem, vai); voo = h.voo; y = voo.firstChild; sai = h.sai; baque = h.baque;
    } else {
      const tipo = 'pizza', f = FORMA[tipo], W = Math.min(reto.width * f.lar, (reto.height + 40) / f.alt, 360), k = monta(o.marca, W, tipo), rad = k.c * Math.PI / 180, co = Math.cos(rad), { D, H } = k;
      voo = k.v; y = voo.querySelector('.cx-y'); origem = [cx0, cy0 + D * co / 2];
      const meio = voo.querySelector('.cx-meio'), cena = voo.querySelector('.cx-cena'), it = document.createElement('div'); it.className = 'cx-item'; meio.firstChild.append(it);
      {
        const pr = o.palco.querySelector('.mt-prato'), r = pr.getBoundingClientRect(), L = pr.offsetWidth, e0 = r.width / L, c = copia(pr); c.style.cssText = `position:absolute;width:${L}px;height:${L}px;left:${-L / 2}px;top:${-L / 2}px;transform:none`; it.append(c); pr.style.visibility = 'hidden';
        const s1 = W * .93 / L, t = (a, x, yy, z, s) => `rotateX(${a}deg) translate3d(${x}px,${yy}px,${z}px) scale(${s})`;
        vai(it, [{ transform: t(k.c, r.left + r.width / 2 - origem[0], r.top + r.height / 2 - origem[1], 0, e0), easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: t(72, 0, 0, W * .3, s1), offset: .6, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: t(90, 0, 0, -H / 2 + 3, s1) }], 40, 470, 'linear');
      }
      voo.querySelectorAll('.cx-fundo,.cx-tampa,.cx-frente,.cx-sombra').forEach(e => vai(e, [{ opacity: 0, transform: 'translateY(46px) scale(.72)' }, { opacity: 1, offset: .5 }, { opacity: 1, transform: 'none' }], 0, 260, 'cubic-bezier(.2,.9,.3,1.25)'));
      /* a comida passa por cima da borda e só então fica atrás da frente da caixa */
      vai(meio, [{ zIndex: 6 }, { zIndex: 2 }], 321, 1, 'steps(1,start)');
      const tampa = voo.querySelector('.cx-tampa'), giro = voo.querySelector('.cx-giro'); vai(tampa, [{ zIndex: 1 }, { zIndex: 5 }], 545, 1, 'steps(1,start)');
      vai(giro, [{ transform: ABERTA }, { transform: 'rotateX(14deg)', offset: .22 }, { transform: FECHADA }], 480, 270, 'cubic-bezier(.6,0,.85,.6)');
      cena.style.transformOrigin = `0 ${H / 2}px`;
      vai(cena, [{ scale: '1 1' }, { scale: '1.045 .94', offset: .35 }, { scale: '.99 1.015', offset: .7 }, { scale: '1 1' }], 750, 220);
      sai = 1080;
    }
    voo.style.left = origem[0] + 'px'; voo.style.top = origem[1] + 'px'; camada.append(voo);
    const a = o.alvo && o.alvo.getBoundingClientRect(), dx = a ? a.left + a.width / 2 - origem[0] : 0, dy = a ? a.top + a.height / 2 - origem[1] : -300;
    /* arco: x e y andam em tempos diferentes; antes de sair, um recuo curto */
    vai(voo, [{ translate: '0px 0px' }, { translate: `${dx}px 0px` }], sai, 400, 'cubic-bezier(.5,0,.75,.75)');
    vai(y, [{ translate: '0px 0px', scale: 1 }, { translate: '0px 12px', scale: 1.03, offset: .2 }, { translate: `0px ${dy}px`, scale: .1 }], sai, 400, 'cubic-bezier(.35,0,.4,1)');
    fim = vai(voo, [{ opacity: 1 }, { opacity: 0 }], sai + 340, 60, 'linear');
    const vibra = setTimeout(() => { try { navigator.vibrate && navigator.vibrate(14); } catch (e) { } }, baque / (o.ritmo || 1));
    const pula = () => an.forEach(x => { try { x.finish(); } catch (e) { } });
    camada.addEventListener('pointerdown', pula, { once: true });
    return fim.finished.catch(() => { }).then(() => { clearTimeout(vibra); camada.remove(); if (o.chegou) o.chegou(); if (o.alvo) o.alvo.animate([{ scale: 1 }, { scale: 1.22, offset: .35 }, { scale: .95, offset: .7 }, { scale: 1 }], { duration: 340, easing: 'ease-out' }); });
  }

  /* aviso que desce do topo e some sozinho */
  function aviso(dono, titulo, texto) {
    dono.querySelector('.cx-aviso')?.remove(); const d = document.createElement('div'); d.className = 'cx-aviso'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 8.500l8-4 8 4v8l-8 4-8-4zM4 8.500l8 4 8-4M12 12.500v8"/></svg><span><b>${esc(titulo)}</b><small>${esc(texto)}</small></span><i><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></i>`; dono.append(d);
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; if (!calmo) d.animate([{ transform: 'translate(-50%,-230%) scale(.8)' }, { transform: 'translate(-50%,6px) scale(1.01)', offset: .7 }, { transform: 'translate(-50%,0)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.3,1)' });
    setTimeout(() => { if (calmo) return d.remove(); d.animate([{ transform: 'translate(-50%,0)', opacity: 1 }, { transform: 'translate(-50%,-230%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => d.remove(); }, 2300);
  }

  const css = document.createElement('style'); css.textContent = `
.cx-camada{position:fixed;inset:0;z-index:70;overflow:hidden}
.cx-voo{position:absolute;width:0;height:0;left:50%;top:50%}.cx-y,.cx-pote,.cx-item,.cx-dob,.cx-giro{position:absolute;width:0;height:0;left:0;top:0}
.cx-cena{position:absolute;width:0;height:0}.cx-lay{position:absolute;width:0;height:0;perspective:1100px}
.cx-cam{position:absolute;width:0;height:0;transform-style:preserve-3d;transform:rotateX(var(--cam))}.cx-fundo{z-index:0}.cx-tampa{z-index:1}.cx-meio{z-index:2}.cx-frente{z-index:3}
.cx-dob,.cx-giro{transform-style:preserve-3d}.cx-giro{transform-origin:0 0;transform:${ABERTA}}
.cx-f{position:absolute;left:0;top:0;box-sizing:border-box}.cx-f.k1{background:linear-gradient(170deg,var(--k2),var(--k1) 55%)}.cx-f.k2{background:linear-gradient(var(--k2),var(--k3))}.cx-f.k3{background:linear-gradient(var(--k2),var(--k3) 80%)}.cx-f.k4{background:linear-gradient(var(--k3),var(--k4))}
.cx-dentro,.cx-fora{backface-visibility:hidden;-webkit-backface-visibility:hidden}.cx-fora{transform:rotateX(180deg);display:grid;place-items:center;border-radius:3px}
.cx-aba{transform-origin:50% 0;transform:rotateX(90deg)}
.cx-arte{display:grid;justify-items:center;align-content:center;gap:calc(var(--w)*.03);width:84%;height:84%;color:var(--kt);text-align:center}.cx-arte b{font:800 calc(var(--w)*.125)/1.02 Archivo,system-ui,sans-serif;letter-spacing:-.02em;overflow-wrap:anywhere}.cx-arte img{max-width:62%;max-height:calc(var(--w)*.4);object-fit:contain;border-radius:calc(var(--w)*.03)}
.cx-com{background:#fffefb;color:#161616;border-radius:3px;width:64%;padding:calc(var(--w)*.035) calc(var(--w)*.045);display:grid;gap:2px;font-family:Archivo,system-ui,sans-serif;font-size:calc(var(--w)*.058);line-height:1.2;box-shadow:0 1px 2px rgba(0,0,0,.35)}.cx-com b{font-weight:750}.cx-com span{color:#444;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cx-corpo{position:absolute;display:grid;grid-template-rows:1fr auto;justify-items:center;padding:calc(var(--w)*.24) 0 calc(var(--w)*.1);box-sizing:border-box;border-radius:0 0 3px 3px;background:linear-gradient(90deg,rgba(0,0,0,.17),transparent 9%,rgba(255,255,255,.13) 10%,transparent 24%,transparent 78%,rgba(0,0,0,.07) 90%,rgba(0,0,0,.24)),linear-gradient(168deg,transparent 58%,rgba(0,0,0,.08) 59%,transparent 72%),var(--k1)}
.cx-corpo .cx-arte{height:auto;align-self:center}.cx-corpo .cx-arte img{max-height:calc(var(--w)*.22)}.cx-corpo.comlogo{padding:calc(var(--w)*.265) 0 calc(var(--w)*.06)}.comlogo .cx-arte{gap:calc(var(--w)*.02)}.comlogo .cx-com{width:78%}.comlogo .cx-com span{-webkit-line-clamp:1}
.cx-boca{position:absolute;transform-origin:50% 100%;background:linear-gradient(90deg,rgba(0,0,0,.17),transparent 9%,rgba(255,255,255,.13) 10%,transparent 24%,transparent 78%,rgba(0,0,0,.07) 90%,rgba(0,0,0,.24)),var(--k1)}.cx-btras{background:linear-gradient(var(--k3),var(--k4))}.cx-bfrente.virada{filter:brightness(.93)}
.cx-ab{position:absolute;width:0;height:0;transform-style:preserve-3d}.cx-abg{position:absolute;transform-origin:50% 100%;transform-style:preserve-3d}.cx-abg i{position:absolute;inset:0;clip-path:polygon(50% 0,100% 100%,0 100%);background:linear-gradient(#e9e5dc,#dcd7cc);backface-visibility:hidden;-webkit-backface-visibility:hidden}.cx-abg i.fora{transform:rotateX(180deg);clip-path:polygon(50% 100%,100% 0,0 0)}
.cx-base{position:absolute;background:#d8d3c8;box-shadow:0 10px 26px rgba(0,0,0,.28)}
.cx-abg i.fora,.cx-emb{background:linear-gradient(transparent 60%,rgba(70,55,40,.13)),repeating-linear-gradient(45deg,rgba(120,100,80,.16) 0 1px,transparent 1px 11px),repeating-linear-gradient(-45deg,rgba(120,100,80,.16) 0 1px,transparent 1px 11px),#faf9f6}
.cx-emb{position:absolute;border-radius:46% 48% 26% 24%/62% 58% 32% 34%;box-shadow:inset calc(var(--q)*-.05) calc(var(--q)*-.07) calc(var(--q)*.12) rgba(80,60,40,.3),inset calc(var(--q)*.03) calc(var(--q)*.04) calc(var(--q)*.07) #fff,0 5px 10px rgba(0,0,0,.24);display:grid;place-items:center;overflow:hidden}.cx-emb svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:rgba(90,70,50,.3);stroke-width:1}.cx-emb svg .luz{stroke:rgba(255,255,255,.9)}
.cx-selo{position:relative;width:calc(var(--q)*.32);height:calc(var(--q)*.32);border-radius:50%;background:var(--k1);color:var(--kt);display:grid;place-items:center;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.35)}.cx-selo b{font:800 calc(var(--q)*.19)/1 Archivo,system-ui,sans-serif}.cx-selo img{width:74%;height:74%;object-fit:contain}
.cx-sombra{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.42),transparent)}
.cx-red{position:absolute;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,var(--k1) 0 78%,var(--k2) 79% 84%,var(--k1) 85% 93%,var(--k3) 94%);box-shadow:0 12px 22px rgba(0,0,0,.34),inset 0 2px 1px rgba(255,255,255,.35)}.cx-red .cx-arte{width:66%;height:66%}
.cx-aviso{position:fixed;z-index:80;left:50%;top:calc(62px + env(safe-area-inset-top,0px));transform:translate(-50%,0);width:min(92vw,360px);box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 16px;border-radius:999px;background:#111;color:#fff;box-shadow:0 12px 30px rgba(0,0,0,.34);pointer-events:none}
.cx-aviso svg{width:26px;height:26px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}.cx-aviso span{flex:1;min-width:0;display:grid;line-height:1.25}.cx-aviso b{font-size:15px}.cx-aviso small{font-size:13px;color:#cfcfcf;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx-aviso i{width:32px;height:32px;border-radius:50%;background:#15803d;display:grid;place-items:center;flex:none}.cx-aviso i svg{width:20px;height:20px;stroke-width:3}
@media (prefers-color-scheme:dark){.cx-aviso{background:#f2f2f2;color:#111}.cx-aviso small{color:#4a4a4a}.cx-aviso i{color:#fff}}
`; document.head.append(css);
  window.PCEmbala = { embala, fechada, aviso, cores: CORES };
})();
