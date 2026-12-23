// Capa com o olho abrindo (ramo olhar). As imagens são nossas: olho modelado e iluminado em 3D, sem foto de ninguém.
// pele.webp = quadro inteiro com o olho fechado · abre.webp = folha só com a região do olho, do fechado ao aberto
const LARG = 900, ALT = 1280, FOCO = { x: 465, y: 392 }, CORTE = { x: 180, y: 258, w: 621, h: 390 }, COL = 5, N = 29;
const guarda = {}, imagem = src => guarda[src] ??= (async () => { const i = new Image(); i.src = src; await i.decode(); return i; })().catch(e => { delete guarda[src]; throw e; });

export function capaOlho(tela, { aberto = false } = {}) {
  const x = tela.getContext('2d'), base = new URL('../olho/', import.meta.url), parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W = 0, H = 0, k = 1, ox = 0, oy = 0, pele = null, abre = null, agora = parado || aberto ? 1 : 0, feito = -1, raf = 0, timer = 0, vivo = true, visto = true;

  function desenha(a) {
    agora = a; if (!pele || !W) return; const q = abre ? Math.round(a * (N - 1)) : 0; if (q === feito) return; feito = q;
    x.setTransform(k, 0, 0, k, ox, oy); x.imageSmoothingQuality = 'high'; x.drawImage(pele, 0, 0, LARG, ALT);
    if (q) x.drawImage(abre, q % COL * CORTE.w + 2, Math.floor(q / COL) * CORTE.h + 2, CORTE.w - 4, CORTE.h - 4, CORTE.x + 2, CORTE.y + 2, CORTE.w - 4, CORTE.h - 4); // 2 px de folga: não puxa a cor do quadro vizinho
  }
  function mede() { // em pé: olho no terço de cima, a placa cobre a bochecha; deitado: olho no meio
    const b = tela.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.round(b.width * d), h = Math.round(b.height * d); if (!w || !h || (w === W && h === H)) return;
    W = tela.width = w; H = tela.height = h; const largo = w > h * 1.25; k = Math.max(w / (largo ? 900 : 760), h / ALT);
    const prende = (v, tam, max) => Math.min(0, Math.max(tam - max * k, v)); ox = prende(w / 2 - FOCO.x * k, w, LARG); oy = prende(h * (largo ? .55 : .31) - FOCO.y * k, h, ALT); feito = -1; desenha(agora);
  }
  const suave = t => (1 - Math.cos(Math.PI * t)) / 2;
  function anima(de, ate, ms, fim) { cancelAnimationFrame(raf); let ini = 0; const q = t => { if (!vivo || !tela.isConnected) return para(); ini = ini || t; const p = Math.min(1, (t - ini) / ms); desenha(de + (ate - de) * suave(p)); p < 1 ? raf = requestAnimationFrame(q) : fim?.(); }; raf = requestAnimationFrame(q); }
  const pisca = () => { timer = setTimeout(() => { if (!vivo || !tela.isConnected) return para(); if (!visto || document.hidden) return pisca(); anima(1, 0, 150, () => anima(0, 1, 300, pisca)); }, 4200 + Math.random() * 2600); };
  const ro = new ResizeObserver(mede), io = new IntersectionObserver(l => visto = l[0].isIntersecting); ro.observe(tela); io.observe(tela);
  function para() { vivo = false; cancelAnimationFrame(raf); clearTimeout(timer); ro.disconnect(); io.disconnect(); }
  const toque = () => { if (abre && !parado && agora === 1) { clearTimeout(timer); anima(1, 0, 150, () => anima(0, 1, 380, pisca)); } }; tela.addEventListener('click', toque);

  const pronto = (async () => { // sem internet boa, fica o olho fechado: também é uma capa bonita
    pele = await imagem(new URL('pele.webp', base).href); mede(); feito = -1; desenha(agora); tela.classList.add('pronta');
    abre = await imagem(new URL('abre.webp', base).href); if (!vivo) return; feito = -1; desenha(agora);
    if (!parado) aberto ? pisca() : timer = setTimeout(() => anima(0, 1, 1700, pisca), 650);
  })().catch(() => {});
  return { pronto, quadro: a => { cancelAnimationFrame(raf); clearTimeout(timer); mede(); desenha(a); }, para };
}
