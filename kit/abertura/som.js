/* Som da abertura (pedido do Hangel, 27/12): um sopro que sobe com a barrinha e um toque quando ela encaixa no R. Feito na hora, sem arquivo para baixar.
   Carregar antes de viva.js. HRSom.abre(ms até a batida) · HRSom.ligado() · HRSom.pinta(ctx, t0, batida) desenha o som (também serve para gravar).
   Toca uma vez por abertura do aplicativo, baixinho. Aplicativo instalado no Android e no computador toca sozinho; iPhone e navegador comum só deixam depois de um toque: aí fica em silêncio, sem atraso nem erro.
   Chave por aparelho: <input type="checkbox" data-hrsom>, guardada em localStorage hr_som_abre. */
(function () {
  var K = 'hr_som_abre', ligado = function () { try { return localStorage.getItem(K) !== '0'; } catch (e) { return true; } };
  function pinta(c, t, bate) {
    var sai = c.createGain(), eco = c.createDelay(1), volta = c.createGain(), T = t + bate; sai.gain.value = .62; eco.delayTime.value = .17; volta.gain.value = .24; sai.connect(c.destination); eco.connect(volta); volta.connect(eco); eco.connect(sai);
    // sopro: ruído macio que abre até a batida
    var n = Math.ceil(c.sampleRate * (bate + .12)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), u = 0, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), i;
    for (i = 0; i < n; i++) { u = u * .82 + (Math.random() * 2 - 1) * .18; d[i] = u; } s.buffer = b; f.type = 'bandpass'; f.Q.value = .9; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(2600, T);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(2.6, Math.max(t + .02, T - .03)); g.gain.exponentialRampToValueAtTime(.0001, T + .1); s.connect(f); f.connect(g); g.connect(sai); s.start(t); s.stop(T + .12);
    var toque = function (tipo, de, ate, quando, vol, dur, noEco) { var o = c.createOscillator(), a = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(de, quando); if (ate !== de) o.frequency.exponentialRampToValueAtTime(ate, quando + dur * .5); a.gain.setValueAtTime(.0001, quando); a.gain.exponentialRampToValueAtTime(vol, quando + .008); a.gain.exponentialRampToValueAtTime(.0001, quando + dur); o.connect(a); a.connect(sai); if (noEco) a.connect(eco); o.start(quando); o.stop(quando + dur + .02); };
    toque('sine', 150, 58, T, .5, .26);                                                             // encaixe
    [[587.33, 0, .2], [880, .055, .16], [1174.66, .12, .13], [1479.98, .19, .07]].forEach(function (x) { toque('sine', x[0], x[0], T + x[1], x[2], 1.15, 1); toque('sine', x[0] * 2.76, x[0] * 2.76, T + x[1], x[2] * .13, .3); });   // acorde claro, com brilho de sino
  }
  function abre(ms) {
    if (!ligado() || document.visibilityState !== 'visible' || /[?&]quieto/.test(location.search)) return; try { if (sessionStorage.getItem('hr_som')) return; sessionStorage.setItem('hr_som', '1'); } catch (e) { return; }
    toca(ms);
  }
  function toca(ms) {
    var A = window.AudioContext || window.webkitAudioContext, c, t0 = performance.now(), foi = false; if (!A) return; try { c = new A(); } catch (e) { return; }
    var vai = function () { if (foi || c.state !== 'running') return; var falta = (ms - (performance.now() - t0)) / 1000; if (falta < .08) return; foi = true; pinta(c, c.currentTime + .01, falta); };
    c.onstatechange = vai; vai(); setTimeout(function () { try { c.close(); } catch (e) { } }, ms + 3200);
  }
  document.addEventListener('change', function (e) { var i = e.target; if (!i.matches || !i.matches('[data-hrsom]')) return; try { localStorage.setItem(K, i.checked ? '1' : '0'); } catch (x) { } if (i.checked) toca(500); });
  window.HRSom = { abre: abre, ligado: ligado, pinta: pinta };
})();
