/* Detalhes do aplicativo (pedido do Hangel, 27/12): o cliente vê a abertura com a marca dele e escolhe o som e a animação.
   Cada sistema diz o seu modelo em window.HRModelo = { estilo: 'forte' | 'delicado', tema, som, anim }: o som e a animação da loja vêm no topo, os do estilo aparecem primeiro, os outros ficam a um toque.
   Uso: folha('Detalhes do aplicativo', HRDetalhes.html({ marca: () => ({ nome, sub, logo, cor, amb, letra, som, anim }), salva: async d => {} })). salva recebe { somAb } ou { animAb }.
   Precisa de som.js, viva.js e kit/chave/chave.css. */
(function () {
  var O = null, tk = 0, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }, hex = function (c) { return /^#[0-9a-f]{6}$/i.test(c || ''); };
  var casa = function () { return window.HRModelo || { estilo: 'delicado', som: 'cristal', anim: 'delicada' }; }, tema = function (m) { var k = m.tema || casa().tema; return window.HRTemas && Object.prototype.hasOwnProperty.call(HRTemas, k || '') ? HRTemas[k] : null; };
  function atual() { var m = O.marca(), c = casa(); m.som = Object.prototype.hasOwnProperty.call(HRSom.sons, m.som || '') ? m.som : c.som; m.anim = m.anim === 'forte' || m.anim === 'delicada' ? m.anim : tema(m) ? 'tema' : c.estilo === 'forte' ? 'forte' : 'delicada'; return m; }
  var ANIM = [['forte', 'Forte', 'A logo cai com peso e solta faíscas'], ['delicada', 'Delicada', 'A logo flutua e solta pétalas']];
  function html(o) {
    O = o; if (!window.HRSom || !window.HRAbertura) return ''; var m = atual(), est = casa().estilo, f = hex(m.amb) ? m.amb : hex(m.cor) ? m.cor : '#1b1b1c', n = parseInt(f.slice(1), 16), cl = ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255 > .52;
    var bt = function (k) { var s = HRSom.sons[k]; return '<button type="button" role="radio" aria-checked="' + (k === m.som) + '" data-hrd-som="' + k + '"><span class="hrd-o" aria-hidden="true"><i></i><i></i><i></i></span><span><b>' + s[0] + '</b><small>' + s[1] + '</small></span></button>'; };
    var do_ = function (g) { return Object.keys(HRSom.sons).filter(function (k) { return HRSom.sons[k][2] === g; }).map(bt).join(''); }, tm = tema(m), sl = casa().som, daLoja = HRSom.sons[sl][2] === 'tema' ? bt(sl) : '', outro = est === 'forte' ? 'delicado' : 'forte', fora = HRSom.sons[m.som][2] === outro;
    return '<div class="hrd"><button type="button" class="hrd-cena" data-hrd-ver style="--hrd-f:' + f + ';--hrd-t:' + (cl ? '#1a1a1b' : '#fff') + '">' + (m.logo ? '<img src="' + esc(m.logo) + '" alt="">' : '') + '<span><b>' + esc(m.nome) + '</b><small>Ver como o aplicativo abre</small></span><i aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.85l11-6.800a1 1 0 0 0 0-1.700l-11-6.800A1 1 0 0 0 8 5.200z"/></svg></i></button>'
      + '<div><h4 id="hrdS">Som da abertura</h4><div class="hrd-l" role="radiogroup" aria-labelledby="hrdS">' + daLoja + do_(est) + '</div><button type="button" class="hrd-mais" data-hrd-mais aria-expanded="' + fora + '"' + (fora ? ' hidden' : '') + '>Ver os sons ' + (outro === 'forte' ? 'fortes' : 'delicados') + '</button><div class="hrd-l" role="radiogroup" aria-label="Outros sons"' + (fora ? ' style="margin-top:10px"' : ' hidden') + '>' + do_(outro) + '</div></div>'
      + '<div><h4 id="hrdA">Animação da logo</h4><div class="hrd-l dois" role="radiogroup" aria-labelledby="hrdA">' + (tm ? [['tema', tm.nome, tm.diz]] : []).concat(ANIM).map(function (a) { return '<button type="button" role="radio" aria-checked="' + (a[0] === m.anim) + '" data-hrd-anim="' + a[0] + '"><span><b>' + a[1] + '</b><small>' + a[2] + '</small></span></button>'; }).join('') + '</div></div>'
      + '<label class="hrd-sw"><span><b>Som ao abrir</b><small>' + (ios ? 'No iPhone o som toca só aqui na prévia: a Apple não deixa aplicativo abrir com som' : 'Liga e desliga só neste aparelho') + '</small></span><input type="checkbox" class="hr-chave" data-hrsom="' + m.som + '"' + (HRSom.ligado() ? ' checked' : '') + '></label></div>';
  }
  function ver(m) { HRAbertura.mostra(m, { previa: true, v: .9, dura: 2900 }); }
  function marca(cx, atr, v) { cx.querySelectorAll('[' + atr + ']').forEach(function (b) { b.setAttribute('aria-checked', b.getAttribute(atr) === v); }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-hrd-som],[data-hrd-anim],[data-hrd-ver],[data-hrd-mais]'); if (!b || !O) return; var cx = b.closest('.hrd'), d = b.dataset;
    if ('hrdMais' in d) { b.hidden = true; b.setAttribute('aria-expanded', 'true'); b.nextElementSibling.hidden = false; b.nextElementSibling.style.marginTop = '10px'; b.nextElementSibling.firstChild.focus({ preventScroll: true }); return; }
    var m = atual(); if (cx._som) m.som = cx._som; if (cx._anim) m.anim = cx._anim; if ('hrdVer' in d) return ver(m);
    var velho = d.hrdSom ? m.som : m.anim, novo = d.hrdSom || d.hrdAnim, atr = d.hrdSom ? 'data-hrd-som' : 'data-hrd-anim';
    if (d.hrdSom) { HRSom.toca(420, novo); cx.querySelectorAll('.toca').forEach(function (x) { x.classList.remove('toca'); }); b.classList.add('toca'); clearTimeout(tk); tk = setTimeout(function () { b.classList.remove('toca'); }, 2100); cx._som = novo; var h = cx.querySelector('[data-hrsom]'); if (h) h.dataset.hrsom = novo; }
    else { cx._anim = novo; m.anim = novo; ver(m); }
    marca(cx, atr, novo); if (velho === novo) return;
    Promise.resolve().then(function () { return O.salva(d.hrdSom ? { somAb: novo } : { animAb: novo }); }).catch(function (x) { console.error(x); if (d.hrdSom) cx._som = velho; else cx._anim = velho; marca(cx, atr, velho); if (O.erro) O.erro(); });
  });
  window.HRDetalhes = { html: html };
})();
