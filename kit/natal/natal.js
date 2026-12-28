/* natal.js — Tema de Natal HR Smart (Padrão HR). Simples: luzinhas no alto, a logo da loja e
   "Feliz aniversário, Jesus!". Sem Papai Noel. Funciona em qualquer sistema (script comum, sem dependências).
   Uso:  hrNatal.aplica(ligado, { logo: './icon-192.png', nome: 'Belo Cavalheiro', cor: '#b99a62', onde: 'site' | 'painel' })
   Cores: só a cor do cliente (cor), chapada; sem amarelo, degradê ou brilho (princípio 57).
   - site: luzes + cartão com a logo (1 vez por dia; fecha com um toque)
   - painel: só as luzes (o recado aparece no próprio cartão de configuração)
   Opções extras (pequenos detalhes): neve: true (nevasca fraquinha), gorro: ['seletor', ...] (gorrinho de Natal em cima da logo/mascote).
   Respeita "reduzir movimento" (luzes paradas, sem neve, sem animação).
   Tema de Ano Novo (28/12/2026): mesmo kit, com tema: 'ano'. Estrelas no alto, fogos na cor da loja (1 vez por dia) e, no site, cartão "Feliz 2027!".
   Aparece só de 26/12 a 20/01 (decisão do Hangel), mesmo com a chave ligada. Com os dois ligados, vale o de Ano Novo e, depois do dia 20, o sistema volta ao normal: o Natal só volta em novembro.
   Quem usa:  hrNatal.mostra({ natal, anonovo }, { logo, nome, cor, onde })  escolhe o tema certo sozinho. */
(function () {
  if (window.hrNatal) return;
  var CORES = ['#ffcf5a', '#e8443a', '#3fbf6b', '#fff3d6', '#5aa9ff'];
  var css = '' +
    '.hrn-luzes{position:fixed;left:0;right:0;top:0;height:34px;z-index:900;pointer-events:none;overflow:hidden}' +
    '.hrn-luzes svg{display:block;width:100%;height:34px}' +
    '.hrn-fio{fill:none;stroke:rgba(40,36,30,.55);stroke-width:1.4}' +
    '@media (prefers-color-scheme:dark){.hrn-fio{stroke:rgba(255,240,210,.28)}}' +
    '.hrn-b{transform-box:fill-box;transform-origin:50% 0;animation:hrnPisca 2.4s ease-in-out infinite}' +
    '.hrn-b .g{opacity:.55;filter:blur(3px)}' +
    '@keyframes hrnPisca{0%,100%{opacity:1}50%{opacity:.35}}' +
    '.hrn-cartao{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));z-index:9500;width:min(380px,calc(100vw - 28px));' +
    'transform:translate(-50%,20px);opacity:0;transition:transform .45s cubic-bezier(.2,.9,.25,1),opacity .35s;' +
    'background:#151515;color:#f2f2f2;border:1px solid rgba(255,255,255,.14);border-radius:22px;' +
    'box-shadow:0 12px 32px rgba(0,0,0,.35);padding:18px 18px 16px;display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;font-family:inherit}' +
    '.hrn-cartao.on{transform:translate(-50%,0);opacity:1}' +
    '.hrn-logo{position:relative;width:64px;height:64px;border-radius:50%;display:grid;place-items:center}' +
    '.hrn-logo img{position:relative;width:64px;height:64px;border-radius:50%;object-fit:cover;background:#fff;border:2px solid var(--hrn-cor,#c9a96b)}' +
    '.hrn-estrela{position:absolute;top:-9px;left:50%;transform:translateX(-50%);color:var(--hrn-cor,#c9a96b);font-size:15px;line-height:1}' +
    '.hrn-cartao h3{margin:0 0 4px;font-size:19px;line-height:1.2;font-weight:700;color:#fff;letter-spacing:.1px}' +
    '.hrn-cartao p{margin:0;font-size:14px;line-height:1.4;color:#cfcfcf}' +
    '.hrn-cartao button{grid-column:1/-1;justify-self:stretch;min-height:46px;border-radius:999px;border:0;font:inherit;font-weight:700;' +
    'background:var(--hrn-cor,#c9a96b);color:var(--hrn-txt,#111);cursor:pointer}' +
    '.hrn-cartao button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.hrn-neve{position:fixed;inset:0;z-index:890;pointer-events:none}' +
    '.hrn-gorro{position:absolute;pointer-events:none;z-index:2;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35));transform-origin:30% 90%}' +
    '.hrn-logo .hrn-gorro{width:20px;left:22px;top:-2px;transform:rotate(-12deg)}' +
    '.hrn-ano .hrn-b{animation-duration:3.4s}.hrn-fogos{position:fixed;inset:0;z-index:890;pointer-events:none}' +
    '@media (prefers-reduced-motion:reduce){.hrn-fogos{display:none}.hrn-b{animation:none}.hrn-cartao{transition:none}.hrn-neve{display:none}}';
  var GORRO = '<svg class="hrn-gorro" viewBox="0 0 64 54" aria-hidden="true"><path d="M9 41C13 22 25 9 42 8c9 0 15 6 14 16l-4 2c-1-6-5-9-10-7-6 3-7 13-3 22z" fill="#c8212b"/><path d="M42 8c9 0 15 6 14 16l-4 2c-1-6-5-9-10-7-3 1-5 4-6 8-2-9 1-17 6-19z" fill="#9e1520" opacity=".55"/><rect x="3" y="37" width="50" height="13" rx="6.5" fill="#fbfbfb"/><rect x="3" y="37" width="50" height="5" rx="2.5" fill="#fff" opacity=".9"/><circle cx="55" cy="27" r="7" fill="#fbfbfb"/><circle cx="53" cy="25" r="2.5" fill="#fff"/></svg>';

  function poeCss() {
    if (document.getElementById('hrnCss')) return;
    var s = document.createElement('style'); s.id = 'hrnCss'; s.textContent = css; document.head.appendChild(s);
  }
  function luzes() {
    var w = Math.max(320, window.innerWidth), passo = w < 700 ? 38 : 52, n = Math.ceil(w / passo) + 1, d = '', b = '';
    for (var i = 0; i < n; i++) {
      var x = i * passo, y = 6 + (i % 2 ? 7 : 2), c = CORES[i % CORES.length], atraso = ((i * 0.37) % 2.4).toFixed(2);
      d += (i ? ' Q' + (x - passo / 2) + ' ' + (y + 9) + ' ' : 'M') + x + ' ' + y;
      b += '<g class="hrn-b" style="animation-delay:-' + atraso + 's"><rect x="' + (x - 1.6) + '" y="' + (y - 1) + '" width="3.2" height="3" rx=".8" fill="#5b5145"/>' +
        '<ellipse class="g" cx="' + x + '" cy="' + (y + 7) + '" rx="6" ry="7" fill="' + c + '"/><ellipse cx="' + x + '" cy="' + (y + 7) + '" rx="3.6" ry="5" fill="' + c + '"/></g>';
    }
    return '<svg viewBox="0 0 ' + w + ' 34" preserveAspectRatio="none" aria-hidden="true"><path class="hrn-fio" d="' + d + '"/>' + b + '</svg>';
  }
  /* Ano Novo: fio fino com estrelas na cor da loja e em cinza, sem amarelo (princípio 57) */
  function estrelas(cor) {
    var w = Math.max(320, window.innerWidth), passo = w < 700 ? 44 : 60, n = Math.ceil(w / passo) + 1, d = '', b = '', E = 'M0-6 1.500-1.900 5.800-1.800 2.400.900 3.500 5 0 2.500-3.500 5-2.400.900-5.800-1.800-1.500-1.900Z';
    for (var i = 0; i < n; i++) {
      var x = i * passo, y = 5 + (i % 2 ? 6 : 1), fio = i % 2 ? 4 : 9, c = i % 3 === 2 ? '#9aa1aa' : cor;
      d += (i ? ' Q' + (x - passo / 2) + ' ' + (y + 8) + ' ' : 'M') + x + ' ' + y;
      b += '<path class="hrn-fio" d="M' + x + ' ' + y + 'v' + fio + '"/><g class="hrn-b" style="animation-delay:-' + ((i * .53) % 3.4).toFixed(2) + 's"><path transform="translate(' + x + ' ' + (y + fio + 5) + ')" d="' + E + '" fill="' + c + '"/></g>';
    }
    return '<svg viewBox="0 0 ' + w + ' 34" preserveAspectRatio="none" aria-hidden="true"><path class="hrn-fio" d="' + d + '"/>' + b + '</svg>';
  }
  var redim = null, fogosParar = null;
  /* fogos: seis estouros, uns 5 segundos, e acabou. Não segura toque nenhum */
  function fogos(cor) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'); c.id = 'hrnFogos'; c.className = 'hrn-fogos'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight, ps = [], raf = 0, t0 = 0, ant = 0, prox = 0, feitos = 0, LUG = [[.22, .3], [.78, .22], [.5, .38], [.14, .5], [.86, .46], [.5, .2]], CS = [cor, '#9aa1aa', cor];
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; x.scale(dpr, dpr);
    function fim() { cancelAnimationFrame(raf); c.remove(); fogosParar = null; }
    function estoura(l, k) { var n = W < 700 ? 30 : 46, f = W < 700 ? 150 : 230; for (var i = 0; i < n; i++) { var a = i / n * 6.283, v = f * (.55 + Math.random() * .45); ps.push({ x: l[0] * W, y: l[1] * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: 1.1 + Math.random() * .5, c: CS[(k + i % 2) % 3] }); } }
    function passo(t) {
      if (!t0) { t0 = ant = t; } var dt = Math.min(.05, (t - ant) / 1000); ant = t;
      if (feitos < LUG.length && t - t0 >= prox) { estoura(LUG[feitos], feitos); feitos++; prox += 650; }
      x.clearRect(0, 0, W, H); x.lineWidth = 2.2; x.lineCap = 'round';
      ps = ps.filter(function (p) { return (p.t += dt) < p.d; });
      ps.forEach(function (p) { var at = Math.pow(.18, dt); p.vx *= at; p.vy = p.vy * at + 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 1 - p.t / p.d; x.strokeStyle = p.c; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .06, p.y - p.vy * .06); x.stroke(); });
      if (feitos >= LUG.length && !ps.length) return fim();
      raf = requestAnimationFrame(passo);
    }
    fogosParar = fim; raf = requestAnimationFrame(passo);
  }
  function tiraTudo() {
    ['hrnLuzes', 'hrnCartao', 'hrnNeve', 'hrnFogos'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    document.querySelectorAll('.hrn-gorro-alvo').forEach(function (e) { var g = e.querySelector(':scope > .hrn-gorro'); if (g) g.remove(); e.classList.remove('hrn-gorro-alvo'); });
    if (neveParar) { neveParar(); neveParar = null; }
    if (fogosParar) fogosParar();
    document.documentElement.classList.remove('hr-natal', 'hr-anonovo');
    if (redim) { window.removeEventListener('resize', redim); redim = null; }
  }
  /* cor do cliente: texto escuro em cor clara, branco em cor escura */
  function claro(h) { var r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16); return (0.299 * r + 0.587 * g + 0.114 * b) > 150; }
  function dia() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); } // dia daqui, não o de Londres
  /* em dezembro já fala do ano que vem */
  function ano(d) { d = d || new Date(); return d.getFullYear() + (d.getMonth() === 11 ? 1 : 0); }
  function cartao(o) {
    var hoje = dia(), deAno = o.tema === 'ano', k = deAno ? 'hrAnoVisto' : 'hrNatalVisto';
    try { if (localStorage.getItem(k) === hoje) return; } catch (e) { /* sem armazenamento: mostra */ }
    var nome = String(o.nome || '').replace(/[<>&"]/g, '');
    var el = document.createElement('div');
    el.id = 'hrnCartao'; el.className = 'hrn-cartao';
    var cor = /^#[0-9a-f]{6}$/i.test(o.cor || '') ? o.cor : '#c9a96b';
    el.style.setProperty('--hrn-cor', cor); el.style.setProperty('--hrn-txt', claro(cor) ? '#111' : '#fff'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', deAno ? 'Feliz Ano Novo' : 'Feliz Natal');
    el.innerHTML = '<span class="hrn-logo"><img alt="" src="' + String(o.logo || '').replace(/"/g, '') + '">' + (o.gorro && !deAno ? GORRO : '<span class="hrn-estrela">✦</span>') + '</span>' +
      (deAno ? '<div><h3>Feliz ' + ano() + '!</h3><p>' + (nome ? 'Toda a família ' + nome + ' agradece' : 'Agradecemos') + ' a sua companhia e deseja um ano de saúde, paz e boas notícias.</p></div><button type="button">Feliz Ano Novo!</button>'
        : '<div><h3>Feliz aniversário, Jesus!</h3><p>O Natal é dele. ' + (nome ? 'Toda a família ' + nome + ' deseja' : 'Desejamos') + ' a você um Natal cheio de paz.</p></div>' +
      '<button type="button">Feliz Natal!</button>');
    document.body.appendChild(el);
    var fecha = function () { el.classList.remove('on'); try { localStorage.setItem(k, hoje); } catch (e) { /* */ } setTimeout(function () { el.remove(); }, 450); };
    el.querySelector('button').onclick = fecha;
    setTimeout(function () { el.classList.add('on'); }, 1200);
  }
  /* nevasca fraquinha: poucos flocos, devagar; para quando a aba está escondida */
  var neveParar = null;
  function neve() {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas'); c.id = 'hrnNeve'; c.className = 'hrn-neve'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    var x = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1), W, H, fl = [], vivo = true, raf = 0;
    var escuro = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
    function tam() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    tam();
    var n = W < 700 ? 18 : 34;
    for (var i = 0; i < n; i++) fl.push({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 1.8, v: .25 + Math.random() * .5, f: Math.random() * 6.28, a: .45 + Math.random() * .45 });
    function passo() {
      if (!vivo) return;
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < fl.length; i++) {
        var p = fl[i]; p.y += p.v; p.f += .012; p.x += Math.sin(p.f) * .35;
        if (p.y > H + 4) { p.y = -4; p.x = Math.random() * W; }
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283);
        x.fillStyle = escuro ? 'rgba(255,255,255,' + p.a + ')' : 'rgba(150,175,205,' + p.a + ')'; x.fill();
      }
      raf = requestAnimationFrame(passo);
    }
    function vis() { cancelAnimationFrame(raf); if (!document.hidden && vivo) raf = requestAnimationFrame(passo); }
    window.addEventListener('resize', tam); document.addEventListener('visibilitychange', vis);
    raf = requestAnimationFrame(passo);
    neveParar = function () { vivo = false; cancelAnimationFrame(raf); window.removeEventListener('resize', tam); document.removeEventListener('visibilitychange', vis); c.remove(); };
  }
  /* gorrinho bem pequeno em cima da cartola da logo/mascote (o alvo pode aparecer depois: tenta por alguns segundos) */
  function gorros(sel) {
    var tent = 0;
    (function poe() {
      var falta = false;
      sel.forEach(function (q) {
        var e = document.querySelector(q); if (!e) { falta = true; return; }
        var pai = e.parentElement; if (!pai || pai.querySelector(':scope > .hrn-gorro')) return;
        if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative';
        pai.classList.add('hrn-gorro-alvo');
        var r = e.getBoundingClientRect(), rp = pai.getBoundingClientRect(), w = r.width || 30, t = document.createElement('span'); t.innerHTML = GORRO;
        var g = t.firstChild, larg = Math.max(10, Math.min(24, w * .36));
        g.style.width = larg + 'px'; g.style.left = (r.left - rp.left + w * .5 - larg * .5) + 'px'; g.style.top = (r.top - rp.top - larg * .5) + 'px'; g.style.transform = 'rotate(-12deg)';
        pai.appendChild(g);
      });
      if (falta && ++tent < 12 && document.documentElement.classList.contains('hr-natal')) setTimeout(poe, 500);
    })();
  }
  /* cor quase preta some no escuro e quase branca some no claro: puxa para o meio só na estrela e nos fogos */
  function visivel(h) {
    var c = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }), l = .299 * c[0] + .587 * c[1] + .114 * c[2], esc = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches, alvo = esc && l < 110 ? 255 : !esc && l > 170 ? 0 : -1;
    return alvo < 0 ? h : 'rgb(' + c.map(function (v) { return Math.round(v + (alvo - v) * .45); }).join(',') + ')';
  }
  function epocaAno(d) { d = d || new Date(); return (d.getMonth() === 11 && d.getDate() >= 26) || (d.getMonth() === 0 && d.getDate() <= 20); }
  function tema(q, d) { d = d || new Date(); if (!q) return ''; if (q.anonovo === true && epocaAno(d)) return 'ano'; return q.natal === true && (q.anonovo !== true || d.getMonth() >= 10) ? 'natal' : ''; }
  function mostra(q, o) { var t = tema(q); aplica(!!t, Object.assign({}, o, { tema: t })); return t; }
  function aplica(ligado, o) {
    o = o || {};
    tiraTudo();
    if (!ligado) return;
    poeCss();
    var deAno = o.tema === 'ano', cor = /^#[0-9a-f]{6}$/i.test(o.cor || '') ? o.cor : '#7d8796', faixa = function () { return deAno ? estrelas(visivel(cor)) : luzes(); };
    document.documentElement.classList.add(deAno ? 'hr-anonovo' : 'hr-natal');
    var l = document.createElement('div'); l.id = 'hrnLuzes'; l.className = 'hrn-luzes' + (deAno ? ' hrn-ano' : ''); l.innerHTML = faixa();
    document.body.appendChild(l);
    var t = null; redim = function () { clearTimeout(t); t = setTimeout(function () { var e = document.getElementById('hrnLuzes'); if (e) e.innerHTML = faixa(); }, 200); };
    window.addEventListener('resize', redim);
    if (deAno) { var ja = 0; try { ja = !o.fogos && localStorage.getItem('hrAnoFogos') === dia(); if (!ja) localStorage.setItem('hrAnoFogos', dia()); } catch (e) { /* */ } if (!ja) fogos(visivel(cor)); }
    if (o.neve && !deAno) neve();
    if (o.gorro && o.gorro.length && !deAno) gorros(o.gorro);
    if (o.onde === 'site') cartao(o);
  }
  /* pergunta só em dezembro e até 6 de janeiro (Dia de Reis) */
  function epoca(d) { d = d || new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); }
  window.hrNatal = { aplica: aplica, mostra: mostra, tema: tema, epoca: epoca, epocaAno: epocaAno, ano: ano, preview: function (o) { try { localStorage.removeItem(o && o.tema === 'ano' ? 'hrAnoVisto' : 'hrNatalVisto'); } catch (e) { /* */ } aplica(true, Object.assign({}, o, { onde: 'site', fogos: 1 })); } };
})();
