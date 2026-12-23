// Capa do ramo olhar: filmagem real de um olho (Pexels, uso comercial liberado; ver olho/creditos.txt). Imagem ilustrativa.
// pele.webp = quadro inteiro, olho fechado e já feito · antes.webp = o mesmo quadro ao natural · abre.webp = 22 quadros abrindo · aberto.webp = último quadro em tamanho cheio
const LARG = 1725, ALT = 1900, ROSTO = { esq: 280, dir: 1220, topo: 225, base: 1110 }, CORTE = { x: 360, y: 510, w: 900, h: 640 }, QW = 720, QH = 512, COL = 5, N = 22, ANTES = { x: 276, y: 206, w: 924, h: 960, meio: 400 };
const guarda = {}, imagem = src => guarda[src] ??= (async () => { const i = new Image(); i.src = src; await i.decode(); return i; })().catch(e => { delete guarda[src]; throw e; });

export function capaOlho(tela, { aberto = false, fase = () => { } } = {}) {
  const x = tela.getContext('2d'), base = new URL('../olho/', import.meta.url), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, k = 1, ox = 0, oy = 0, pele = null, abre = null, antes = null, cheio = null, obra = 1, feitaObra = -1, agora = parado || aberto ? 1 : 0, feito = -1, raf = 0, timer = 0, vivo = true, visto = true;

  function desenha(a) {
    agora = a; if (!pele || !W) return; const q = abre ? Math.round(a * (N - 1)) : 0; if (q === feito && obra === feitaObra) return; feito = q; feitaObra = obra;
    x.setTransform(k, 0, 0, k, ox, oy); x.imageSmoothingQuality = 'high'; x.drawImage(pele, 0, 0, LARG, ALT);
    if (q === N - 1 && cheio) x.drawImage(cheio, CORTE.x, CORTE.y);
    else if (q) x.drawImage(abre, q % COL * QW + 2, Math.floor(q / COL) * QH + 2, QW - 4, QH - 4, CORTE.x + 2.5, CORTE.y + 2.5, CORTE.w - 5, CORTE.h - 5); // folga: não puxa a cor do quadro vizinho
    else if (antes && obra < 1) x.drawImage(porFazer(), ANTES.x, ANTES.y);
  }
  const folha = document.createElement('canvas'); folha.width = ANTES.w; folha.height = ANTES.h; const f = folha.getContext('2d');
  function porFazer() { // o que ainda não foi feito fica por cima; a passada apaga do canto de dentro para o de fora
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, ANTES.w, ANTES.h); f.drawImage(antes, 0, 0); f.globalCompositeOperation = 'destination-out';
    for (const [y, h, p] of [[0, ANTES.meio, obra / .52], [ANTES.meio, ANTES.h - ANTES.meio, (obra - .46) / .54]]) { if (p <= 0) continue; const e = 60 + Math.min(1, p) * (ANTES.w - 20), g = f.createLinearGradient(e - 70, 0, e, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); f.fillStyle = g; f.fillRect(0, y, ANTES.w, h); }
    return folha;
  }
  function mede() { // sobrancelha e cílios sempre inteiros no espaço livre acima da placa
    const b = tela.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h || (w === W && h === H)) return;
    W = tela.width = w; H = tela.height = h; const p = tela.parentElement?.querySelector('.cl-placa')?.getBoundingClientRect(), livre = p && p.width > b.width * .7 && p.top > b.top ? (p.top - b.top) * d : h, alto = ROSTO.base - ROSTO.topo;
    k = Math.max(Math.min(w / 1010, livre / (alto + 90)), w / LARG, h / (ALT - 60)); const prende = (v, tam, max) => Math.min(0, Math.max(tam - max * k, v));
    ox = prende(w / 2 - (ROSTO.esq + ROSTO.dir) / 2 * k, w, LARG); oy = prende((livre - alto * k) / 2 - ROSTO.topo * k, h, ALT); feito = -1; desenha(agora);
  }
  const suave = t => (1 - Math.cos(Math.PI * t)) / 2;
  function anda(ms, passo, fim, reto) { cancelAnimationFrame(raf); let ini = 0; const q = t => { if (!vivo || !tela.isConnected) return para(); ini = ini || t; const p = Math.min(1, (t - ini) / ms); passo(reto ? p : suave(p)); p < 1 ? raf = requestAnimationFrame(q) : fim?.(); }; raf = requestAnimationFrame(q); }
  const anima = (de, ate, ms, fim) => anda(ms, p => desenha(de + (ate - de) * p), fim, true), espera = (ms, fn) => timer = setTimeout(fn, ms);
  const capricha = () => { fase('Antes'); espera(1000, () => anda(3000, p => { obra = p; desenha(0); fase(p < .04 ? 'Antes' : p < .5 ? 'Sobrancelha' : 'Cílios'); }, () => { fase('Depois'); espera(300, () => anima(0, 1, 1250, () => { pisca(); setTimeout(() => vivo && agora === 1 && fase('Imagem ilustrativa'), 2200); })); })); };
  const pisca = () => { timer = setTimeout(() => { if (!vivo || !tela.isConnected) return para(); if (!visto || document.hidden) return pisca(); anima(1, 0, 150, () => anima(0, 1, 300, pisca)); }, 4200 + Math.random() * 2600); };
  const ro = new ResizeObserver(mede), io = new IntersectionObserver(l => visto = l[0].isIntersecting); ro.observe(tela); io.observe(tela);
  function para() { vivo = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); }
  const toque = () => { // toque na capa: mostra de novo o antes e o depois
    if (!abre || parado || agora !== 1) return; clearTimeout(timer); anima(1, 0, 260, () => antes ? anda(450, p => { obra = 1 - p; desenha(0); }, capricha) : anima(0, 1, 380, pisca)); }; tela.addEventListener('click', toque);

  const pronto = (async () => { // sem internet boa, fica o olho fechado: também é uma capa bonita
    [pele, antes] = await Promise.all([imagem(new URL('pele.webp', base).href), imagem(new URL('antes.webp', base).href).catch(() => null)]); if (antes && !aberto && !parado) { obra = 0; fase('Antes'); } mede(); feito = -1; desenha(agora);
    [abre, cheio] = await Promise.all(['abre.webp', 'aberto.webp'].map(n => imagem(new URL(n, base).href).catch(() => null))); if (!vivo) return; feito = -1; desenha(agora); if (parado || aberto) fase('Imagem ilustrativa'); if (parado) return;
    if (aberto) pisca(); else if (antes && abre) capricha(); else if (antes) espera(800, () => anda(2800, p => { obra = p; desenha(0); }, () => fase(''))); else if (abre) espera(650, () => anima(0, 1, 1250, pisca));
  })().catch(() => {});
  return { pronto, quadro: (a, p = 1) => { cancelAnimationFrame(raf); clearTimeout(timer); obra = p; mede(); desenha(a); }, para };
}
