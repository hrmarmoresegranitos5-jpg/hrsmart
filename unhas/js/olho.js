// Capa com o olho abrindo (ramo olhar). As imagens são nossas: olho modelado e iluminado em 3D, sem foto de ninguém.
// pele.webp = quadro inteiro com o olho fechado · abre.webp = folha só com a região do olho, do fechado ao aberto
// antes.webp = olho fechado ao natural: a sobrancelha é preenchida, os cílios entram fio a fio e só então o olho abre
const LARG = 900, ALT = 1280, FOCO = { x: 465, y: 392 }, CORTE = { x: 180, y: 258, w: 621, h: 390 }, COL = 5, N = 29, ANTES = { x: 96, y: 96, w: 772, h: 552, meio: 200 };
const guarda = {}, imagem = src => guarda[src] ??= (async () => { const i = new Image(); i.src = src; await i.decode(); return i; })().catch(e => { delete guarda[src]; throw e; });

export function capaOlho(tela, { aberto = false, fase = () => { } } = {}) {
  const x = tela.getContext('2d'), base = new URL('../olho/', import.meta.url), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, k = 1, ox = 0, oy = 0, pele = null, abre = null, antes = null, obra = 1, feitaObra = -1, agora = parado || aberto ? 1 : 0, feito = -1, raf = 0, timer = 0, vivo = true, visto = true;

  function desenha(a) {
    agora = a; if (!pele || !W) return; const q = abre ? Math.round(a * (N - 1)) : 0; if (q === feito && obra === feitaObra) return; feito = q; feitaObra = obra;
    x.setTransform(k, 0, 0, k, ox, oy); x.imageSmoothingQuality = 'high'; x.drawImage(pele, 0, 0, LARG, ALT);
    if (q) x.drawImage(abre, q % COL * CORTE.w + 2, Math.floor(q / COL) * CORTE.h + 2, CORTE.w - 4, CORTE.h - 4, CORTE.x + 2, CORTE.y + 2, CORTE.w - 4, CORTE.h - 4); // 2 px de folga: não puxa a cor do quadro vizinho
    else if (antes && obra < 1) x.drawImage(porFazer(), ANTES.x, ANTES.y);
  }
  const folha = document.createElement('canvas'); folha.width = ANTES.w; folha.height = ANTES.h; const f = folha.getContext('2d');
  function porFazer() { // o que ainda não foi feito fica por cima; a passada apaga do canto de dentro para o de fora
    f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, ANTES.w, ANTES.h); f.drawImage(antes, 0, 0); f.globalCompositeOperation = 'destination-out';
    for (const [y, h, p] of [[0, ANTES.meio, obra / .52], [ANTES.meio, ANTES.h - ANTES.meio, (obra - .46) / .54]]) { if (p <= 0) continue; const e = 60 + Math.min(1, p) * (ANTES.w - 20), g = f.createLinearGradient(e - 70, 0, e, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); f.fillStyle = g; f.fillRect(0, y, ANTES.w, h); }
    return folha;
  }
  function mede() { // em pé: olho no terço de cima, a placa cobre a bochecha; deitado: olho no meio
    const b = tela.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h || (w === W && h === H)) return;
    W = tela.width = w; H = tela.height = h; const largo = w > h * 1.25; k = Math.max(w / (largo ? 900 : 760), h / ALT);
    const prende = (v, tam, max) => Math.min(0, Math.max(tam - max * k, v)); ox = prende(w / 2 - FOCO.x * k, w, LARG); oy = prende(h * (largo ? .55 : .31) - FOCO.y * k, h, ALT); feito = -1; desenha(agora);
  }
  const suave = t => (1 - Math.cos(Math.PI * t)) / 2;
  function anda(ms, passo, fim) { cancelAnimationFrame(raf); let ini = 0; const q = t => { if (!vivo || !tela.isConnected) return para(); ini = ini || t; const p = Math.min(1, (t - ini) / ms); passo(suave(p)); p < 1 ? raf = requestAnimationFrame(q) : fim?.(); }; raf = requestAnimationFrame(q); }
  const anima = (de, ate, ms, fim) => anda(ms, p => desenha(de + (ate - de) * p), fim), espera = (ms, fn) => timer = setTimeout(fn, ms);
  const capricha = () => { fase('Antes'); espera(1000, () => anda(3000, p => { obra = p; desenha(0); fase(p < .04 ? 'Antes' : p < .5 ? 'Sobrancelha' : 'Cílios'); }, () => { fase('Depois'); espera(300, () => anima(0, 1, 1500, () => { pisca(); setTimeout(() => vivo && agora === 1 && fase(''), 2200); })); })); };
  const pisca = () => { timer = setTimeout(() => { if (!vivo || !tela.isConnected) return para(); if (!visto || document.hidden) return pisca(); anima(1, 0, 150, () => anima(0, 1, 300, pisca)); }, 4200 + Math.random() * 2600); };
  const ro = new ResizeObserver(mede), io = new IntersectionObserver(l => visto = l[0].isIntersecting); ro.observe(tela); io.observe(tela);
  function para() { vivo = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); }
  const toque = () => { // toque na capa: mostra de novo o antes e o depois
    if (!abre || parado || agora !== 1) return; clearTimeout(timer); anima(1, 0, 260, () => antes ? anda(450, p => { obra = 1 - p; desenha(0); }, capricha) : anima(0, 1, 380, pisca)); }; tela.addEventListener('click', toque);

  const pronto = (async () => { // sem internet boa, fica o olho fechado: também é uma capa bonita
    [pele, antes] = await Promise.all([imagem(new URL('pele.webp', base).href), imagem(new URL('antes.webp', base).href).catch(() => null)]); if (antes && !aberto && !parado) { obra = 0; fase('Antes'); } mede(); feito = -1; desenha(agora);
    abre = await imagem(new URL('abre.webp', base).href).catch(() => null); if (!vivo) return; feito = -1; desenha(agora); if (parado) return;
    if (aberto) pisca(); else if (antes && abre) capricha(); else if (antes) espera(800, () => anda(2800, p => { obra = p; desenha(0); }, () => fase(''))); else if (abre) espera(650, () => anima(0, 1, 1500, pisca));
  })().catch(() => {});
  return { pronto, quadro: (a, p = 1) => { cancelAnimationFrame(raf); clearTimeout(timer); obra = p; mede(); desenha(a); }, para };
}
