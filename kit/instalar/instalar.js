/* Instalar o aplicativo no celular. Uma tela só, igual em todos os sistemas.
   HRInstalar.abre({ nome, sub, icone, cor, depois, pular, aoPular })
     Android: botão "Instalar" que abre a confirmação do próprio celular (um toque). Se o navegador não oferecer, mostra onde fica no menu.
     iPhone: a Apple não deixa instalar por botão. Mostra os toques com o desenho do que aparece na tela e uma seta para o botão certo do navegador (muda no iOS 26, no Chrome e no iPad).
     Aberto dentro do Instagram, Facebook, TikTok…: leva para o Safari ou o Chrome antes, porque ali não dá para instalar.
   HRInstalar.precisa() = é celular e ainda não está no aplicativo. HRInstalar.celular = é celular ou tablet. */
(function () {
  var ua = navigator.userAgent, iphone = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1), ipad = iphone && !/iphone|ipod/i.test(ua), android = /android/i.test(ua);
  var preso = /instagram|fban|fbav|fb_iab|tiktok|musical_ly|bytedance|snapchat|linkedinapp|; wv\)/i.test(ua) || (iphone && !ipad && !/safari\//i.test(ua));
  var evt = null, ouve = null, feito = false;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; if (ouve) ouve(); });
  addEventListener('appinstalled', function () { evt = null; feito = true; pronto(); });
  var noApp = function () { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || !!window.desktop; } catch (e) { return false; } };
  var IC = {
    comp: '<path d="M12 14.500V3.500M8 7l4-3.800L16 7"/><path d="M8.500 10H6.500A1.500 1.500 0 0 0 5 11.500v7.500a1.500 1.500 0 0 0 1.500 1.500h11a1.500 1.500 0 0 0 1.500-1.500v-7.500a1.500 1.500 0 0 0-1.500-1.500h-2"/>',
    mais: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M12 8.500v7M8.500 12h7"/>', pts: '<circle cx="5.500" cy="12" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="18.500" cy="12" r="1.500"/>', ptv: '<circle cx="12" cy="5.500" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="12" cy="18.500" r="1.500"/>', men: '<path d="M4.500 7h15M4.500 12h15M4.500 17h15"/>',
    cel: '<rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M12 7v7M9 11.500l3 2.800 3-2.800"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', seta: '<path d="M12 4v15M5.500 13l6.500 6.500 6.500-6.500"/>'
  };
  var ic = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (n === 'pts' || n === 'ptv' ? ' class="ch"' : '') + '>' + IC[n] + '</svg>'; };
  var esc = function (s) { var d = document.createElement('i'); d.textContent = s == null ? '' : s; return d.innerHTML.replace(/"/g, '&quot;'); };
  // cada passo mostra a mesma peça que a pessoa vai ver na tela do celular
  var linha = function (i, t) { return '<span class="in-l">' + esc(t) + ic(i) + '</span>'; }, bola = function (i) { return '<span class="in-b">' + ic(i) + '</span>'; }, botao = function (t) { return '<span class="in-t">' + esc(t) + '</span>'; };
  function passos() {
    if (iphone) {
      var v = +((ua.match(/Version\/(\d+)/) || [])[1] || 0), outro = /crios|fxios|edgios/i.test(ua), novo = !outro && !ipad && v >= 26, fim = [['Escolha', linha('mais', 'Adicionar à Tela de Início'), 'Não apareceu? Role para baixo ou toque em Ver mais.'], ['Confirme em', botao('Adicionar'), '']];
      if (novo) return { l: [['Toque nos três pontinhos', bola('pts'), ''], ['Toque em', linha('comp', 'Compartilhar'), '']].concat(fim), s: 'dir' };
      return { l: [['Toque em Compartilhar', bola('comp'), '']].concat(fim), s: outro || ipad ? 'cima' : 'meio' };
    }
    var sam = /samsungbrowser/i.test(ua);
    return { l: [[sam ? 'Toque no menu' : 'Toque nos três pontinhos', bola(sam ? 'men' : 'ptv'), ''], ['Escolha', linha('cel', sam ? 'Adicionar página a' : 'Adicionar à tela inicial'), sam ? 'Depois, Tela inicial.' : 'Em alguns celulares aparece Instalar aplicativo.'], ['Confirme em', botao('Instalar'), '']], s: sam ? 'dir' : 'cima' };
  }
  var caixa = null, op = {}, antes = null;
  function corpo(h) { caixa.querySelector('.in-c').innerHTML = h; }
  function lista(titulo) {
    var p = passos(); caixa.dataset.s = p.s; caixa.classList.remove('so');
    corpo((titulo ? '<h2>' + titulo + '</h2>' : '') + '<ol class="in-p">' + p.l.map(function (x, i) { return '<li style="--i:' + i + '"><b>' + (i + 1) + '</b><div><span class="in-d">' + x[0] + '</span>' + x[1] + (x[2] ? '<small>' + x[2] + '</small>' : '') + '</div></li>'; }).join('') + '</ol>' + (op.depois ? '<p class="in-f">' + esc(op.depois) + '</p>' : ''));
  }
  function doPreso() {
    caixa.dataset.s = ''; caixa.classList.add('so'); var url = location.href, alvo = iphone ? 'x-safari-' + url : 'intent://' + url.replace(/^https?:\/\//, '').replace(/#.*$/, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end', n = iphone ? 'Safari' : 'Chrome';
    corpo('<h2>Primeiro, abra no ' + n + '</h2><p>Aqui dentro o celular não deixa instalar.</p><a class="in-g" href="' + esc(alvo) + '">Abrir no ' + n + '</a><button type="button" class="in-s" data-in="copia">Copiar o link</button><p class="in-m">Se não abrir, copie o link e cole no ' + n + '.</p>');
  }
  function doAndroid() {
    caixa.dataset.s = ''; caixa.classList.add('so'); corpo('<button type="button" class="in-g" data-in="vai">' + ic('cel') + 'Instalar</button><p class="in-m">Ocupa pouco espaço e não precisa da Play Store.</p>');
  }
  function pronto() {
    if (!caixa) return; caixa.dataset.s = ''; caixa.classList.add('so'); caixa.classList.add('ok'); caixa.querySelector('.in-x').textContent = 'Fechar'; corpo('<span class="in-ok">' + ic('ok') + '</span><h2>Aplicativo instalado</h2><p>' + esc(op.depois || 'Procure o ícone na tela do celular e abra por ele.') + '</p>');
  }
  function vai(b) {
    var usa = function () { var e = evt; evt = null; ouve = null; e.prompt(); e.userChoice.then(function (r) { if (r.outcome !== 'accepted') return doAndroid(); if (!feito && caixa) { b.disabled = true; b.textContent = 'Instalando…'; setTimeout(function () { if (!feito) pronto(); }, 12000); } }).catch(function () { lista('Instale pelo menu do navegador'); }); };
    if (evt) return usa(); b.disabled = true; b.textContent = 'Preparando…'; var t = setTimeout(function () { ouve = null; lista('Instale pelo menu do navegador'); }, 5000); ouve = function () { clearTimeout(t); b.disabled = false; b.innerHTML = ic('cel') + 'Instalar'; usa(); };
  }
  function fecha() { if (!caixa) return; var c = caixa; caixa = null; ouve = null; c.remove(); document.documentElement.classList.remove('in-on'); if (antes && antes.isConnected) antes.focus({ preventScroll: true }); }
  function abre(o) {
    fecha(); op = o || {}; antes = document.activeElement; caixa = document.createElement('div'); caixa.id = 'hrin'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-label', 'Instalar o aplicativo'); if (/^#[0-9a-f]{6}$/i.test(op.cor || '')) { caixa.style.setProperty('--in-cor', op.cor); var n = parseInt(op.cor.slice(1), 16); caixa.style.setProperty('--in-tx', ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) > 150 ? '#16171a' : '#fff'); }
    caixa.innerHTML = '<div class="in-q"><header><img alt="" width="68" height="68"><div><h1></h1><p></p></div></header><div class="in-c"></div><button type="button" class="in-x" data-in="fecha"></button></div><i class="in-seta" aria-hidden="true">' + ic('seta') + '</i>';
    var im = caixa.querySelector('img'), lk = document.querySelector('link[rel=apple-touch-icon]'); im.src = op.icone || (lk && lk.href) || ''; im.onerror = function () { im.remove(); };
    caixa.querySelector('h1').textContent = op.nome || document.title; caixa.querySelector('header p').textContent = op.sub || 'Aplicativo para o seu celular'; caixa.querySelector('.in-x').textContent = op.pular || 'Agora não';
    caixa.onclick = function (e) { var b = e.target.closest('[data-in]'); if (!b) return; var a = b.dataset.in; if (a === 'vai') return vai(b); if (a === 'copia') { var f = function (t) { b.textContent = t; setTimeout(function () { b.textContent = 'Copiar o link'; }, 2500); }; return navigator.clipboard ? navigator.clipboard.writeText(location.href).then(function () { f('Link copiado'); }, function () { f('Copie pela barra de endereço'); }) : f('Copie pela barra de endereço'); } var g = op.aoPular; fecha(); if (g) g(); };
    caixa.onkeydown = function (e) { if (e.key === 'Escape') fecha(); };
    document.body.append(caixa); document.documentElement.classList.add('in-on'); preso ? doPreso() : iphone ? lista('Instale em ' + passos().l.length + ' toques') : doAndroid(); caixa.tabIndex = -1; caixa.focus({ preventScroll: true });
  }
  window.HRInstalar = { abre: abre, fecha: fecha, celular: iphone || android, precisa: function () { return (iphone || android) && !noApp(); }, noApp: noApp, iphone: iphone };
})();
