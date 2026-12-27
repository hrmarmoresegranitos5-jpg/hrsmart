/* abertura.js — abertura do app no Padrão HR (princípio 55, Biblioteca 114).
   1) tela da marca: o anel dourado se fecha em volta da logo e o nome aparece deslizando;
   2) se precisa entrar: as ondas sobem e a tela da marca vira o topo da entrada (logo vai pro canto);
      se já está logado: some em 0,25 s. Nunca segura quem já está logado: só espera o login ser conferido.
   Tocar pula. "Reduzir movimento" = sem animação. */
(function () {
  var ab = document.getElementById('abertura'); if (!ab) return;
  var b = document.body, reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var t0 = Date.now(), MIN = reduz ? 0 : 1150, feito = false;
  if (reduz) ab.classList.add('ab-reduz');
  requestAnimationFrame(function () { ab.classList.add('ab-1'); });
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
        ab.classList.add('ab-sai'); setTimeout(function () { ab.remove(); }, reduz ? 0 : 260);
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
      if (c.hidden) { b.classList.remove('ab-login'); ab.classList.add('ab-sai'); setTimeout(function () { ab.remove(); }, 260); return; }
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
    if (s) new MutationObserver(function () { if (!s.hidden && ab.isConnected) { b.classList.remove('ab-login'); ab.classList.add('ab-sai'); setTimeout(function () { ab.remove(); }, 260); } }).observe(s, { attributes: true, attributeFilter: ['hidden'] });
  }
  setTimeout(fim, 4000);
  /* Quem já entrou neste aparelho NUNCA vê a tela de entrada por causa de internet lenta ou caída:
     fica nesta abertura, avisa e abre sozinho. A entrada só aparece quando o login foi conferido e não há ninguém,
     ou em aparelho que ainda não entrou. */
  var jaEntrou = false; try { jaEntrou = !!localStorage.getItem('bc-ultimo-email') && !localStorage.getItem('bc-saiu'); } catch (e) { /* sem acesso */ }
  var av = null, tentou = 0;
  function aviso(txt) {
    if (!av) {
      av = document.createElement('div'); av.className = 'ab-aviso'; av.setAttribute('role', 'status');
      av.innerHTML = '<p></p><button type="button">Tentar de novo</button>'; ab.removeAttribute('aria-hidden'); ab.appendChild(av);
      av.querySelector('button').addEventListener('click', function (e) { e.stopPropagation(); location.reload(); });
    }
    var p = av.querySelector('p'); if (p.textContent !== txt) p.textContent = txt;
  }
  var t1 = Date.now();
  var olha = setInterval(function () {
    if (!b.classList.contains('auth-wait')) { clearInterval(olha); if (av) av.remove(); return; }
    var s = Date.now() - t1; if (s < 3500) return;
    if (!jaEntrou && window.__painelOk) { b.classList.remove('auth-wait'); return; }
    aviso(navigator.onLine === false ? 'Sem internet. O painel abre sozinho quando ela voltar.' : 'Internet lenta. Abrindo o painel, só um instante.');
    /* os arquivos não carregaram: tenta de novo sozinho a cada 15 s quando há rede */
    if (!window.__painelOk && navigator.onLine !== false && s > 15000 && !tentou) { tentou = 1; location.reload(); }
  }, 400);
  addEventListener('online', function () { if (!window.__painelOk) location.reload(); });
  if ('serviceWorker' in navigator) addEventListener('load', function () { navigator.serviceWorker.register('../sw.js').catch(function () { /* sem acesso */ }); });
})();
