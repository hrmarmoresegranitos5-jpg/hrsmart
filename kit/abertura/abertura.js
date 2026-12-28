/* abertura.js — abertura do app no Padrão HR (princípio 55, Biblioteca 114).
   1) tela da marca: o anel dourado se fecha em volta da logo e o nome aparece deslizando;
   2) se precisa entrar: as ondas sobem e a tela da marca vira o topo da entrada (logo vai pro canto);
      se já está logado: some em 0,25 s. Nunca segura quem já está logado: só espera o login ser conferido.
   Tocar pula. "Reduzir movimento" = sem animação. */
(function () {
  var ab = document.getElementById('abertura'); if (!ab) return;
  var b = document.body, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAI = +ab.dataset.saida || 260, t0 = Date.now(), MIN = reduz ? 0 : +ab.dataset.min || 1150, feito = false;
  if (reduz) ab.classList.add('ab-reduz');
  requestAnimationFrame(function () { ab.classList.add('ab-1'); });
  // a abertura vira o app (viva.js: a logo voa até o topo e a tela sobe); sem viva.js, só some
  function vai() { if (window.HRAbertura && HRAbertura.entra && !reduz) return HRAbertura.entra(ab); ab.classList.add('ab-sai'); setTimeout(function () { ab.remove(); }, reduz ? 0 : SAI); }
  function loginVisivel() { var c = document.getElementById('loginCard'); return c && !c.hidden; }
  function fim() {
    if (feito || b.classList.contains('auth-wait')) return; feito = true; mo.disconnect();
    var espera = Math.max(40, MIN - (Date.now() - t0));
    setTimeout(function () {
      if (loginVisivel()) {
        b.classList.add('ab-login'); ab.classList.add('ab-2');
        setTimeout(function () { ab.classList.add('ab-fim'); }, reduz ? 0 : 900);
        olhaLogin();
      } else {
        vai();
      }
    }, espera);
  }
  var mo = new MutationObserver(fim); mo.observe(b, { attributes: true, attributeFilter: ['class'] });
  ab.addEventListener('click', function () { MIN = 0; t0 = 0; fim(); });
  /* entrou: a tela de entrada some e o topo sai junto; criar senha: o topo muda de texto e as ondas deslizam */
  function olhaLogin() {
    var c = document.getElementById('loginCard'), pw2 = document.getElementById('pw2Label');
    var h = ab.querySelector('.ab-txt h2'), p = ab.querySelector('.ab-txt p');
    new MutationObserver(function () {
      if (c.hidden) { if (ab.classList.contains('ab-entra')) return; b.classList.remove('ab-login'); vai(); return; }
      var novo = pw2 && !pw2.hidden;
      if (ab.classList.contains('ab-nova') === novo) return;
      ab.classList.add('ab-troca');
      setTimeout(function () {
        ab.classList.toggle('ab-nova', novo);
        h.textContent = novo ? 'Criar sua senha' : 'Bem-vindo de volta';
        p.textContent = novo ? 'Primeiro acesso: escolha uma senha forte.' : 'Entre para cuidar da loja.';
        ab.classList.remove('ab-troca');
      }, reduz ? 0 : 180);
    }).observe(c, { attributes: true, subtree: true, attributeFilter: ['hidden'] });
    var s = document.getElementById('settingsCard');
    if (s) new MutationObserver(function () { if (!s.hidden && ab.isConnected) { b.classList.remove('ab-login'); ab.classList.add('ab-sai'); setTimeout(function () { ab.remove(); }, SAI); } }).observe(s, { attributes: true, attributeFilter: ['hidden'] });
  }
  setTimeout(fim, 4000);
  /* saída de emergência: a animação nunca pode prender a pessoa. 1ª vez, abre de novo sozinho sem usar a cópia guardada no aparelho; se ainda assim parar, mostra o botão e onde parou */
  // a nuvem responde? Se não, é a internet: a cópia do aparelho continua valendo e o sistema pode abrir por ela
  function nuvem() { if (!navigator.onLine) return Promise.resolve(false); var c = new AbortController(), k = setTimeout(function () { c.abort(); }, 4000); return fetch('https://firestore.googleapis.com/v1/', { mode: 'no-cors', cache: 'no-store', signal: c.signal }).then(function () { clearTimeout(k); return true; }, function () { clearTimeout(k); return false; }); }
  var presaVez = 0;
  setTimeout(function presa() {
    if (feito || !ab.isConnected || !b.classList.contains('auth-wait')) return;
    if (document.visibilityState !== 'visible') return void setTimeout(presa, 3000);
    if (window.HRPasso === 'volta') return void setTimeout(presa, 4000);   // conferindo a volta do Google: tem o limite dela
    var ja = ''; try { ja = sessionStorage.getItem('hr_destrava') || ''; } catch (e) { ja = '-'; }
    var abre = function (boa) { if (boa) try { sessionStorage.setItem('hr_destrava', (ja ? ja + ',' : '') + (window.HRPasso || 'programa')); } catch (e) { } location.reload(); };
    return void nuvem().then(function (boa) {
    if (feito || !b.classList.contains('auth-wait')) return; if (!ja && boa) return abre(true);
    if (!boa && ++presaVez < 2) return void setTimeout(presa, 9000);   // internet ruim: dá mais um tempo para abrir pela cópia do aparelho
    var d = document.createElement('div'); d.className = 'ab-presa'; d.setAttribute('role', 'alert'); d.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(40px + env(safe-area-inset-bottom));z-index:3;display:grid;justify-items:center;gap:14px;padding:0 24px;text-align:center;font-size:16px;line-height:1.4;color:inherit';
    d.innerHTML = '<span></span><button type="button" style="min-height:54px;width:min(100%,340px);border:0;border-radius:16px;background:#f1f1f2;color:#131417;font:700 17px/1.2 inherit;font-family:inherit;cursor:pointer">Tentar de novo</button><small style="opacity:.7;font-size:13px"></small>';
    d.firstChild.textContent = boa ? 'Está demorando mais que o normal.' : 'A internet não está respondendo.'; d.lastChild.textContent = 'Parou em: ' + (window.HRPasso || 'programa'); d.onclick = function (e) { e.stopPropagation(); }; d.querySelector('button').onclick = function () { this.disabled = true; this.textContent = 'Abrindo…'; nuvem().then(abre); }; ab.append(d);
    });
  }, 11000);
})();
