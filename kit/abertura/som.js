/* Som da abertura (pedido do Hangel, 27/12): o ar sobe com a barrinha e uma batida grave de cinema cai quando ela encaixa no R. Feito na hora, sem arquivo para baixar.
   Carregar antes de viva.js. HRSom.abre(ms até a batida) · HRSom.ligado() · HRSom.pinta(ctx, t0, batida) desenha o som (também serve para gravar).
   Toca uma vez por abertura do aplicativo. Aplicativo instalado no Android e no computador toca sozinho; iPhone e navegador comum só deixam depois de um toque: aí fica em silêncio, sem atraso nem erro.
   Chave por aparelho: <input type="checkbox" data-hrsom>, guardada em localStorage hr_som_abre. */
(function () {
  var K = 'hr_som_abre', ligado = function () { try { return localStorage.getItem(K) !== '0'; } catch (e) { return true; } };
  function pinta(c, t, bate) {
    var T = t + bate, i, lim = c.createDynamicsCompressor(), sai = c.createGain(), sala = c.createConvolver(), molhado = c.createGain(), sr = c.sampleRate;
    lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .16; sai.gain.value = .95; sai.connect(lim); lim.connect(c.destination);
    var ir = c.createBuffer(2, sr * 1.7 | 0, sr); for (var k = 0; k < 2; k++) { var r = ir.getChannelData(k), u = 0; for (i = 0; i < r.length; i++) { u = u * .72 + (Math.random() * 2 - 1) * .28; r[i] = u * Math.pow(1 - i / r.length, 2.6); } } sala.buffer = ir; molhado.gain.value = .5; sala.connect(molhado); molhado.connect(sai);
    // o alto-falante do celular quase não toca grave puro: a saturação cria harmônicos e o ouvido completa o peso
    var suja = c.createWaveShaper(), cv = new Float32Array(1025); for (i = 0; i < 1025; i++) { var x = i / 512 - 1; cv[i] = (Math.tanh(x * 9 + .5) - Math.tanh(.5)) * .8; } suja.curve = cv; suja.oversample = '4x'; var corpo = c.createGain(); corpo.gain.value = .62; var tira = c.createBiquadFilter(), brilho = c.createBiquadFilter(); tira.type = 'highpass'; tira.frequency.value = 62; brilho.type = 'peaking'; brilho.frequency.value = 330; brilho.Q.value = .7; brilho.gain.value = 9; suja.connect(tira); tira.connect(brilho); brilho.connect(corpo); corpo.connect(sai); corpo.connect(sala);
    var env = function (g, quando, sobe, vol, dur) { g.gain.setValueAtTime(.0001, quando); g.gain.exponentialRampToValueAtTime(vol, quando + sobe); g.gain.exponentialRampToValueAtTime(.0001, quando + sobe + dur); };
    var osc = function (tipo, de, ate, em, quando, sobe, vol, dur, vai) { var o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(de, quando); if (ate !== de) o.frequency.exponentialRampToValueAtTime(ate, quando + em); env(g, quando, sobe, vol, dur); o.connect(g); g.connect(vai); o.start(quando); o.stop(quando + sobe + dur + .02); return o; };
    var ruido = function (quando, dur, tipo, de, ate, q, sobe, vol, cai, vai) { var n = c.createBuffer(1, Math.ceil(sr * dur), sr), d = n.getChannelData(0), z = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); for (var m = 0; m < d.length; m++) d[m] = Math.random() * 2 - 1; z.buffer = n; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(de, quando); f.frequency.exponentialRampToValueAtTime(ate, quando + dur); env(g, quando, sobe, vol, cai); z.connect(f); f.connect(g); g.connect(vai); z.start(quando); z.stop(quando + dur); };
    // subida: o ar puxa e corta seco um instante antes da batida
    ruido(t, bate - .02, 'bandpass', 180, 2400, 1.1, bate - .07, .5, .04, sai); osc('sawtooth', 55, 165, bate, t, bate - .07, .12, .04, suja);
    // batida: pancada, grave que desce e corpo
    osc('sine', 320, 58, .16, T, .002, 1, .95, suja); osc('sine', 98, 43, .3, T, .004, .42, 1.4, sai); ruido(T, .34, 'lowpass', 6500, 420, .8, .002, 1.5, .24, sai); ruido(T, .5, 'bandpass', 760, 190, .9, .003, 2.2, .4, sai); ruido(T, .9, 'lowpass', 420, 90, .8, .004, .9, .8, sala);
    // metal grave aberto em ré: segura o peso depois da pancada
    var abaf = c.createBiquadFilter(); abaf.type = 'lowpass'; abaf.Q.value = 1.1; abaf.frequency.setValueAtTime(3200, T); abaf.frequency.exponentialRampToValueAtTime(330, T + 1.3); abaf.connect(sai); abaf.connect(sala);
    [[73.42, .13], [73.9, .12], [146.83, .2], [147.7, .18], [220, .14], [293.66, .15], [295, .12], [440, .05]].forEach(function (n) { osc('sawtooth', n[0], n[0], 0, T, .012, n[1], 1.45, abaf); });
  }
  function abre(ms) {
    if (!ligado() || document.visibilityState !== 'visible' || /[?&]quieto/.test(location.search)) return; try { if (sessionStorage.getItem('hr_som')) return; sessionStorage.setItem('hr_som', '1'); } catch (e) { return; }
    toca(ms);
  }
  function toca(ms) {
    var A = window.AudioContext || window.webkitAudioContext, c, t0 = performance.now(), foi = false; if (!A) return; try { c = new A(); } catch (e) { return; }
    var vai = function () { if (foi || c.state !== 'running') return; var falta = (ms - (performance.now() - t0)) / 1000; if (falta < .08) return; foi = true; pinta(c, c.currentTime + .01, falta); };
    c.onstatechange = vai; vai(); setTimeout(function () { try { c.close(); } catch (e) { } }, ms + 3600);
  }
  document.addEventListener('change', function (e) { var i = e.target; if (!i.matches || !i.matches('[data-hrsom]')) return; try { localStorage.setItem(K, i.checked ? '1' : '0'); } catch (x) { } if (i.checked) toca(500); });
  window.HRSom = { abre: abre, ligado: ligado, pinta: pinta };
})();
