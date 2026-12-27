/* Som da abertura (pedido do Hangel, 27/12): o ar sobe com a barrinha e uma batida grave de cinema cai quando ela encaixa no R. Feito na hora, sem arquivo para baixar.
   Sem nome de som = a batida da HR Smart. Com a marca do cliente, toca o que ele escolheu em Ajustes, Detalhes do aplicativo (kit/abertura/detalhes.js): o da loja (tema), 4 fortes e 4 delicados.
   Carregar antes de viva.js. HRSom.abre(ms até a batida, som) · HRSom.toca (prévia, sem limite) · HRSom.ligado() · HRSom.pinta(ctx, t0, batida, som) desenha o som (também serve para gravar).
   Toca uma vez por abertura do aplicativo. Aplicativo instalado no Android e no computador toca sozinho; iPhone e navegador comum só deixam depois de um toque: aí fica em silêncio, sem atraso nem erro.
   Chave por aparelho: <input type="checkbox" data-hrsom>, guardada em localStorage hr_som_abre. */
(function () {
  var K = 'hr_som_abre', ligado = function () { try { return localStorage.getItem(K) !== '0'; } catch (e) { return true; } };
  function mesa(c, volume) {
    var i, lim = c.createDynamicsCompressor(), sai = c.createGain(), sala = c.createConvolver(), molhado = c.createGain(), sr = c.sampleRate;
    lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .16; sai.gain.value = .95 * volume; sai.connect(lim); lim.connect(c.destination);
    var ir = c.createBuffer(2, sr * 1.7 | 0, sr); for (var k = 0; k < 2; k++) { var r = ir.getChannelData(k), u = 0; for (i = 0; i < r.length; i++) { u = u * .72 + (Math.random() * 2 - 1) * .28; r[i] = u * Math.pow(1 - i / r.length, 2.6); } } sala.buffer = ir; molhado.gain.value = .5; sala.connect(molhado); molhado.connect(sai);
    // o alto-falante do celular quase não toca grave puro: a saturação cria harmônicos e o ouvido completa o peso
    var suja = c.createWaveShaper(), cv = new Float32Array(1025); for (i = 0; i < 1025; i++) { var x = i / 512 - 1; cv[i] = (Math.tanh(x * 9 + .5) - Math.tanh(.5)) * .8; } suja.curve = cv; suja.oversample = '4x'; var corpo = c.createGain(); corpo.gain.value = .62; var tira = c.createBiquadFilter(), brilho = c.createBiquadFilter(); tira.type = 'highpass'; tira.frequency.value = 62; brilho.type = 'peaking'; brilho.frequency.value = 330; brilho.Q.value = .7; brilho.gain.value = 9; suja.connect(tira); tira.connect(brilho); brilho.connect(corpo); corpo.connect(sai); corpo.connect(sala);
    var env = function (g, quando, sobe, vol, dur) { g.gain.setValueAtTime(.0001, quando); g.gain.exponentialRampToValueAtTime(vol, quando + sobe); g.gain.exponentialRampToValueAtTime(.0001, quando + sobe + dur); };
    var osc = function (tipo, de, ate, em, quando, sobe, vol, dur, vai) { var o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(de, quando); if (ate !== de) o.frequency.exponentialRampToValueAtTime(ate, quando + em); env(g, quando, sobe, vol, dur); o.connect(g); g.connect(vai); o.start(quando); o.stop(quando + sobe + dur + .02); return o; };
    var ruido = function (quando, dur, tipo, de, ate, q, sobe, vol, cai, vai) { var n = c.createBuffer(1, Math.ceil(sr * dur), sr), d = n.getChannelData(0), z = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); for (var m = 0; m < d.length; m++) d[m] = Math.random() * 2 - 1; z.buffer = n; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(de, quando); f.frequency.exponentialRampToValueAtTime(ate, quando + dur); env(g, quando, sobe, vol, cai); z.connect(f); f.connect(g); g.connect(vai); z.start(quando); z.stop(quando + dur); };
    // corda tocada: soma de parciais [múltiplo, volume, quanto dura]
    var nota = function (f, quando, vol, dur, parc, vai, sobe) { parc.forEach(function (p) { if (f * p[0] < sr * .45) osc('sine', f * p[0], f * p[0], 0, quando, sobe || .003, vol * p[1], dur * p[2], vai); }); };
    var dois = c.createGain(); dois.connect(sai); dois.connect(sala);
    return { c: c, sai: sai, sala: sala, suja: suja, dois: dois, env: env, osc: osc, ruido: ruido, nota: nota };
  }
  var SINO = [[1, 1, 1], [2, .5, .7], [2.76, .34, .5], [5.4, .16, .28], [8.93, .07, .16]], HARPA = [[1, 1, 1], [2, .55, .6], [3, .3, .42], [4, .16, .3], [5, .08, .2]], CAIXA = [[1, 1, 1], [4, .28, .35], [6.27, .16, .14], [10.2, .06, .07]], PIANO = [[1, 1, 1], [2, .4, .7], [3, .12, .5], [14, .05, .06]];
  // t = começo, T = instante em que a logo chega, bate = quanto falta até lá
  var DESENHO = {
    impacto: function (m, t, T, bate) { var c = m.c, sai = m.sai, sala = m.sala, suja = m.suja, osc = m.osc, ruido = m.ruido;
    // subida: o ar puxa e corta seco um instante antes da batida
    ruido(t, bate - .02, 'bandpass', 180, 2400, 1.1, bate - .07, .5, .04, sai); osc('sawtooth', 55, 165, bate, t, bate - .07, .12, .04, suja);
    // batida: pancada, grave que desce e corpo
    osc('sine', 320, 58, .16, T, .002, 1, .95, suja); osc('sine', 98, 43, .3, T, .004, .42, 1.4, sai); ruido(T, .34, 'lowpass', 6500, 420, .8, .002, 1.5, .24, sai); ruido(T, .5, 'bandpass', 760, 190, .9, .003, 2.2, .4, sai); ruido(T, .9, 'lowpass', 420, 90, .8, .004, .9, .8, sala);
    // metal grave aberto em ré: segura o peso depois da pancada
    var abaf = c.createBiquadFilter(); abaf.type = 'lowpass'; abaf.Q.value = 1.1; abaf.frequency.setValueAtTime(3200, T); abaf.frequency.exponentialRampToValueAtTime(330, T + 1.3); abaf.connect(sai); abaf.connect(sala);
    [[73.42, .13], [73.9, .12], [146.83, .2], [147.7, .18], [220, .14], [293.66, .15], [295, .12], [440, .05]].forEach(function (n) { osc('sawtooth', n[0], n[0], 0, T, .012, n[1], 1.45, abaf); });
    },
    aco: function (m, t, T, bate) { // lâmina que corta o ar e canta
      m.ruido(t, bate, 'bandpass', 900, 7600, 1.6, bate - .04, .9, .035, m.dois); m.ruido(T, .12, 'highpass', 5200, 3000, .7, .001, .8, .1, m.sai);
      [[587, .3, 1.7], [881, .2, 1.4], [1373, .17, 1.15], [1868, .12, .9], [2411, .1, .7], [3490, .06, .45]].forEach(function (n) { m.osc('sine', n[0], n[0], 0, T, .002, n[1] * .55, n[2], m.dois); m.osc('sine', n[0] * 1.004, n[0] * 1.004, 0, T, .002, n[1] * .4, n[2] * .9, m.dois); });
      m.osc('sine', 190, 55, .12, T, .002, .75, .5, m.suja); m.osc('sine', 82, 50, .2, T, .004, .4, .8, m.sai);
    },
    pedra: function (m, t, T, bate) { // bloco que assenta: baque seco, estalo e o grão que escorre
      m.ruido(t, bate, 'lowpass', 240, 700, .8, bate - .05, .7, .04, m.sai); m.osc('sine', 230, 62, .09, T, .002, 1, .42, m.suja); m.osc('sine', 104, 49, .18, T, .003, .6, .7, m.sai);
      m.ruido(T, .09, 'bandpass', 2100, 900, 1.2, .001, 4.6, .1, m.dois); m.ruido(T + .055, .07, 'bandpass', 2900, 1500, 1.6, .001, 2.6, .06, m.dois); m.ruido(T + .12, .06, 'bandpass', 1900, 1200, 2, .001, 1.5, .05, m.dois); m.ruido(T + .04, .8, 'bandpass', 3400, 1300, .9, .02, .5, .7, m.sala);
      [[110, .2], [164.81, .15], [220, .12], [329.63, .06]].forEach(function (n) { m.osc('triangle', n[0], n[0], 0, T + .02, .05, n[1], 1.5, m.dois); });
    },
    noite: function (m, t, T, bate) { // piano elétrico e baixo, luz baixa
      m.ruido(t, bate, 'highpass', 5000, 8000, .7, bate - .06, .1, .05, m.dois); m.osc('triangle', 73.42, 73.42, 0, T, .008, .5, 1.5, m.suja); m.osc('sine', 73.42, 73.42, 0, T, .008, .4, 1.6, m.sai);
      [[293.66, 0], [349.23, .03], [440, .06], [523.25, .09], [659.25, .14]].forEach(function (n) { m.nota(n[0], T + n[1], .2, 1.9, PIANO, m.dois); m.nota(n[0] * 1.003, T + n[1], .09, 1.7, PIANO, m.dois); });
    },
    cristal: function (m, t, T, bate) { // sininhos que sobem e abrem num acorde
      var p = Math.min(.1, bate / 4); [[587.33, 3], [739.99, 2], [880, 1]].forEach(function (n) { m.nota(n[0], T - p * n[1], .16, .8, SINO, m.dois); });
      [[1174.66, .3, 0], [1479.98, .17, .015], [880, .2, 0], [587.33, .2, 0], [2349.32, .07, .09]].forEach(function (n) { m.nota(n[0], T + n[2], n[1], 1.9, SINO, m.dois); }); m.ruido(T, .7, 'highpass', 7000, 9500, .7, .02, .06, .6, m.sala);
    },
    harpa: function (m, t, T, bate) { // dedos correndo pelas cordas
      var E = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99], p = (bate - .02) / E.length; E.forEach(function (f, i) { m.nota(f, t + p * i, .1 + i * .018, 1.1, HARPA, m.dois); });
      [[146.83, .3], [293.66, .24], [440, .2], [739.99, .17], [880, .26], [1174.66, .12]].forEach(function (n, i) { m.nota(n[0], T + i * .012, n[1], 2, HARPA, m.dois); });
    },
    caixinha: function (m, t, T, bate) { // caixinha de música
      [[1174.66, -.0], [1479.98, .17], [1760, .34], [1479.98, .51], [2349.32, .68]].forEach(function (n, i) { m.nota(n[0], T + n[1], i === 4 ? .3 : .24, i === 4 ? 1.5 : .9, CAIXA, m.dois); m.ruido(T + n[1], .012, 'highpass', 4000, 4000, .7, .001, .12, .009, m.sai); });
      [[587.33, 0], [440, .34], [587.33, .68]].forEach(function (n) { m.nota(n[0], T + n[1], .13, 1.2, CAIXA, m.dois); });
    },
    seda: function (m, t, T, bate) { // sopro macio que se abre
      var f = m.c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .6; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3600, T + .15); f.frequency.exponentialRampToValueAtTime(700, T + 2); f.connect(m.dois);
      [146.83, 220, 293.66, 369.99, 440, 554.37].forEach(function (n) { [-.004, .004].forEach(function (d) { m.osc('sawtooth', n * (1 + d), n * (1 + d), 0, t, bate + .12, .06, 1.7, f); }); }); m.ruido(t, bate + .5, 'bandpass', 1800, 5200, .8, bate, .16, .4, m.dois);
      m.nota(1108.73, T + .02, .13, 1.6, SINO, m.dois); m.nota(1479.98, T + .16, .09, 1.5, SINO, m.dois);
    }
  };
  // sons do tema de cada loja: a cena (temas.js) e o som andam juntos
  DESENHO.navalha = function (m, t, T, bate) { // a lâmina corta, canta, e a tesoura dá duas tesouradas
    DESENHO.aco(m, t, T, bate); [.4, .67].forEach(function (d) { var q = T + d; m.ruido(q, .06, 'bandpass', 3200, 6800, 1.4, .03, 2.2, .025, m.sai); m.ruido(q + .055, .03, 'highpass', 5200, 5200, .8, .001, 2.6, .024, m.dois); [2730, 4120, 5610].forEach(function (f, i) { m.osc('sine', f, f * .985, .1, q + .055, .001, .24 / (i + 1), .16, m.dois); }); });
  };
  DESENHO.costura = function (m, t, T, bate) { // a máquina acelera ponto por ponto e a harpa fecha
    var n = 9; for (var i = 0; i < n; i++) { var q = t + (bate - .03) * (1 - Math.pow(1 - i / n, 1.25)); m.osc('triangle', 190, 95, .03, q, .001, .5, .045, m.suja); m.ruido(q, .03, 'bandpass', 2600, 1700, 1.5, .001, 1.5, .022, m.sai); m.ruido(q + .022, .02, 'highpass', 4800, 4800, .8, .001, .6, .014, m.sai); }
    [[146.83, .26], [293.66, .24], [369.99, .2], [440, .2], [587.33, .2], [880, .16]].forEach(function (k, j) { m.nota(k[0], T + j * .045, k[1] * .8, 1.9, HARPA, m.dois); });
  };
  DESENHO.serra = function (m, t, T, bate) { // o disco morde a pedra e o bloco assenta
    var c = m.c, f = c.createBiquadFilter(), k = c.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(1500, t); f.frequency.linearRampToValueAtTime(2300, t + bate * .8); f.frequency.linearRampToValueAtTime(1100, T); f.Q.value = 1.1; f.connect(k); k.connect(m.dois); m.env(k, t, bate * .25, .5, bate * .74);
    [[212, .3], [214.6, .3], [848, .18], [1272, .14], [1711, .1]].forEach(function (n) { m.osc('sawtooth', n[0] * .8, n[0], bate * .4, t, .03, n[1], bate, f); }); m.ruido(t, bate - .01, 'bandpass', 2600, 4200, .9, .06, 1.1, bate - .08, f); m.ruido(t + .04, bate - .05, 'highpass', 5000, 6500, .7, .05, .2, bate - .12, m.sai);
    DESENHO.pedra(m, T - .02, T, .02);
  };
  DESENHO.esmalte = function (m, t, T, bate) { // cerdas macias, o vidrinho que bate e o brilho
    m.ruido(t, bate * .55, 'bandpass', 2300, 4600, 1, bate * .28, .5, bate * .26, m.dois); m.ruido(t + bate * .45, bate * .52, 'bandpass', 4600, 2500, 1, bate * .2, .45, bate * .3, m.dois);
    [[2093, .22, .5], [3322, .12, .3], [5210, .07, .16]].forEach(function (n) { m.osc('sine', n[0], n[0], 0, T, .001, n[1], n[2], m.dois); }); [[1174.66, .04, .2], [1479.98, .13, .16], [1760, .22, .15], [2349.32, .33, .13]].forEach(function (n) { m.nota(n[0], T + n[1], n[2], 1.5, SINO, m.dois); }); [293.66, 440, 587.33].forEach(function (f) { m.nota(f, T + .02, .12, 1.8, HARPA, m.dois); });
  };
  // nome para o dono, uma frase, grupo e volume que iguala um som ao outro (medido)
  var SONS = {
    navalha: ['Barbearia', 'Navalha e duas tesouradas', 'tema', .72], costura: ['Costura', 'Máquina de costura e harpa', 'tema', .62], serra: ['Marmoraria', 'Serra na chapa e a pedra que assenta', 'tema', 1.15], esmalte: ['Esmalte', 'Pincel, vidrinho e brilho', 'tema', .42],
    impacto: ['Impacto', 'Batida grave de cinema', 'forte', 1], aco: ['Aço', 'Lâmina que corta o ar', 'forte', .72], pedra: ['Pedra', 'Bloco que assenta firme', 'forte', 1.1], noite: ['Noite', 'Piano e baixo, luz baixa', 'forte', .8],
    cristal: ['Cristal', 'Sininhos que se abrem', 'delicado', .36], harpa: ['Harpa', 'Dedos correndo nas cordas', 'delicado', .4], caixinha: ['Caixinha', 'Caixinha de música', 'delicado', .42], seda: ['Seda', 'Sopro macio e brilho leve', 'delicado', .72]
  };
  function pinta(c, t, bate, qual) { var q = Object.prototype.hasOwnProperty.call(SONS, qual) ? qual : 'impacto'; DESENHO[q](mesa(c, SONS[q][3]), t, t + bate, bate); }
  function abre(ms, qual) {
    if (!ligado() || document.visibilityState !== 'visible' || /[?&]quieto/.test(location.search)) return; try { if (sessionStorage.getItem('hr_som')) return; sessionStorage.setItem('hr_som', '1'); } catch (e) { return; }
    toca(ms, qual);
  }
  var atual = null;
  function toca(ms, qual) {
    var A = window.AudioContext || window.webkitAudioContext, c, t0 = performance.now(), foi = false; if (!A) return; para(); try { c = atual = new A(); } catch (e) { return; }
    var vai = function () { if (foi || c.state !== 'running') return; var falta = (ms - (performance.now() - t0)) / 1000; if (falta < .08) return; foi = true; pinta(c, c.currentTime + .01, falta, qual); };
    c.onstatechange = vai; vai(); setTimeout(function () { fecha(c); if (atual === c) atual = null; }, ms + 3600);
  }
  function fecha(c) { if (c.state !== 'closed') c.close(); }
  function para() { if (atual) fecha(atual); atual = null; }
  document.addEventListener('change', function (e) { var i = e.target; if (!i.matches || !i.matches('[data-hrsom]')) return; try { localStorage.setItem(K, i.checked ? '1' : '0'); } catch (x) { } if (i.checked) toca(500, i.dataset.hrsom); else para(); });
  window.HRSom = { abre: abre, toca: toca, para: para, ligado: ligado, pinta: pinta, sons: SONS };
})();
