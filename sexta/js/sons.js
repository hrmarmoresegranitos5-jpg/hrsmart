// HR Smart · Sexta-feira — sons próprios, discretos e graves, feitos na hora (nada de apito). Desligados até ele ligar em Ajustes.
const NOTAS = { ouve: [[146.8, 0, .5], [220, .07, .55]], pronto: [[220, 0, .5], [293.7, .09, .7]], erro: [[174.6, 0, .4], [130.8, .1, .6]] };   // [nota, começo, duração]
export function tocarSom(ctx, qual, saida = ctx.destination) {
  const filtro = ctx.createBiquadFilter(), geral = ctx.createGain(), eco = ctx.createDelay(.3), volta = ctx.createGain(); filtro.type = 'lowpass'; filtro.frequency.value = 900; geral.gain.value = .16; eco.delayTime.value = .11; volta.gain.value = .22;
  filtro.connect(geral); geral.connect(saida); geral.connect(eco); eco.connect(volta); volta.connect(saida);
  for (const [n, a, d] of NOTAS[qual] || []) for (const [k, v] of [[1, 1], [2, .18], [1.004, .5]]) { // a segunda nota quase igual dá corpo
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + .01 + a; o.type = 'sine'; o.frequency.value = n * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(filtro); o.start(t); o.stop(t + d + .02);
  }
}
