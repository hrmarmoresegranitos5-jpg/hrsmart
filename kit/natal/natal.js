/* natal.js — Tema de Natal HR Smart (Padrão HR). Simples: luzinhas no alto, a logo da loja e
   "Feliz aniversário, Jesus!". Sem Papai Noel. Funciona em qualquer sistema (script comum, sem dependências).
   Uso:  hrNatal.aplica(ligado, { logo: './icon-192.png', nome: 'Belo Cavalheiro', onde: 'site' | 'painel' })
   - site: luzes + cartão com a logo (1 vez por dia; fecha com um toque)
   - painel: só as luzes (o recado aparece no próprio cartão de configuração)
   Respeita "reduzir movimento" (luzes paradas, sem animação). */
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
    'transform:translate(-50%,20px);opacity:0;transition:transform .5s cubic-bezier(.2,.9,.25,1.1),opacity .4s;' +
    'background:linear-gradient(160deg,#1b1712,#2a1f14);color:#fff7e6;border:1px solid rgba(255,207,90,.35);border-radius:22px;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.45);padding:18px 18px 16px;display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;font-family:inherit}' +
    '.hrn-cartao.on{transform:translate(-50%,0);opacity:1}' +
    '.hrn-logo{position:relative;width:64px;height:64px;border-radius:50%;display:grid;place-items:center}' +
    '.hrn-logo::before{content:"";position:absolute;inset:-6px;border-radius:50%;background:radial-gradient(circle,rgba(255,207,90,.55),rgba(255,207,90,0) 70%);animation:hrnHalo 3s ease-in-out infinite}' +
    '.hrn-logo img{position:relative;width:64px;height:64px;border-radius:50%;object-fit:cover;background:#fff;border:2px solid rgba(255,207,90,.7)}' +
    '.hrn-estrela{position:absolute;top:-10px;left:50%;transform:translateX(-50%);color:#ffcf5a;font-size:16px;line-height:1;text-shadow:0 0 8px #ffcf5a}' +
    '@keyframes hrnHalo{0%,100%{opacity:.6;transform:scale(.95)}50%{opacity:1;transform:scale(1.06)}}' +
    '.hrn-cartao h3{margin:0 0 4px;font-size:19px;line-height:1.2;font-weight:700;color:#ffdf8a;letter-spacing:.2px}' +
    '.hrn-cartao p{margin:0;font-size:14px;line-height:1.4;color:#f3e6cc}' +
    '.hrn-cartao button{grid-column:1/-1;justify-self:stretch;min-height:44px;border-radius:999px;border:0;font:inherit;font-weight:700;' +
    'background:linear-gradient(180deg,#ffd978,#e7b43f);color:#241a0c;cursor:pointer}' +
    '.hrn-cartao button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.hrn-b,.hrn-logo::before{animation:none}.hrn-cartao{transition:none}}';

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
  var redim = null;
  function tiraTudo() {
    ['hrnLuzes', 'hrnCartao'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
    document.documentElement.classList.remove('hr-natal');
    if (redim) { window.removeEventListener('resize', redim); redim = null; }
  }
  function cartao(o) {
    var hoje = new Date().toISOString().slice(0, 10), k = 'hrNatalVisto';
    try { if (localStorage.getItem(k) === hoje) return; } catch (e) { /* sem armazenamento: mostra */ }
    var nome = String(o.nome || '').replace(/[<>&"]/g, '');
    var el = document.createElement('div');
    el.id = 'hrnCartao'; el.className = 'hrn-cartao'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Feliz Natal');
    el.innerHTML = '<span class="hrn-logo"><img alt="" src="' + String(o.logo || '').replace(/"/g, '') + '"><span class="hrn-estrela">✦</span></span>' +
      '<div><h3>Feliz aniversário, Jesus!</h3><p>O Natal é dele. ' + (nome ? 'Toda a família ' + nome + ' deseja' : 'Desejamos') + ' a você um Natal cheio de paz.</p></div>' +
      '<button type="button">Feliz Natal! ✨</button>';
    document.body.appendChild(el);
    var fecha = function () { el.classList.remove('on'); try { localStorage.setItem(k, hoje); } catch (e) { /* */ } setTimeout(function () { el.remove(); }, 450); };
    el.querySelector('button').onclick = fecha;
    setTimeout(function () { el.classList.add('on'); }, 1200);
  }
  function aplica(ligado, o) {
    o = o || {};
    tiraTudo();
    if (!ligado) return;
    poeCss();
    document.documentElement.classList.add('hr-natal');
    var l = document.createElement('div'); l.id = 'hrnLuzes'; l.className = 'hrn-luzes'; l.innerHTML = luzes();
    document.body.appendChild(l);
    var t = null; redim = function () { clearTimeout(t); t = setTimeout(function () { var e = document.getElementById('hrnLuzes'); if (e) e.innerHTML = luzes(); }, 200); };
    window.addEventListener('resize', redim);
    if (o.onde === 'site') cartao(o);
  }
  /* pergunta só em dezembro e até 6 de janeiro (Dia de Reis) */
  function epoca(d) { d = d || new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); }
  window.hrNatal = { aplica: aplica, epoca: epoca, preview: function (o) { try { localStorage.removeItem('hrNatalVisto'); } catch (e) { /* */ } aplica(true, Object.assign({}, o, { onde: 'site' })); } };
})();
