// Imagem de divulgação feita no próprio aparelho: Story (1080x1920) ou publicação (1080x1350), com a foto, a logo e a cor do ateliê.
const abre = s => new Promise((ok, n) => { const i = new Image(); if (/^https/.test(s)) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = n; i.src = s; });
const lum = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return (r * .299 + g * .587 + b * .114) / 255; };
function cobre(x, im, X, Y, W, H) { const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip(); x.drawImage(im, X + (W - w) / 2, Y + (H - h) / 2, w, h); x.restore(); }
function linhas(x, t, max) { const l = []; let a = ''; for (const p of String(t).split(/\s+/)) { const n = a ? a + ' ' + p : p; if (x.measureText(n).width > max && a) { l.push(a); a = p; } else a = n; } if (a) l.push(a); return l.slice(0, 3); }
const caixa = (x, X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, r); };
export async function arte(cv, { foto, logo, nome, cor, titulo, texto, preco, unid, chamada, formato, estilo }) {
  await Promise.all(['700 80px Archivo', '500 40px Archivo'].map(f => document.fonts.load(f).catch(() => { })));
  const W = 1080, H = formato === 'feed' ? 1350 : 1920, x = cv.getContext('2d'); cv.width = W; cv.height = H; const im = await abre(foto).catch(() => null), lg = logo ? await abre(logo).catch(() => null) : null, st = formato !== 'feed', M = 80, pe = st ? 250 : 80; // no Story, o Instagram cobre uma faixa em cima e embaixo
  const F = (p, t) => `${p} ${t}px Archivo, system-ui, sans-serif`, painel = estilo === 'painel', fim = H - pe; x.textBaseline = 'alphabetic';
  x.font = F(700, 84); const T = linhas(x, titulo, W - M * 2 - (painel ? 0 : 20)); x.font = F(500, 42); const D = texto ? linhas(x, texto, W - M * 2) : [];
  const alt = T.length * 92 + (D.length ? D.length * 56 + 14 : 0) + (preco ? 150 : 0) + (chamada ? 116 : 0);
  let tinta = '#fff', y;
  if (painel) { const ph = alt + 120 + (st ? pe - 60 : 0), claro = lum(cor) > .55; tinta = claro ? '#171412' : '#fff'; x.fillStyle = cor; x.fillRect(0, 0, W, H); if (im) cobre(x, im, 0, 0, W, H - ph); y = H - ph + 76; }
  else { x.fillStyle = '#222'; x.fillRect(0, 0, W, H); if (im) cobre(x, im, 0, 0, W, H); const g = x.createLinearGradient(0, fim - alt - 330, 0, H); g.addColorStop(0, 'rgba(8,7,6,0)'); g.addColorStop(.42, 'rgba(8,7,6,.66)'); g.addColorStop(1, 'rgba(8,7,6,.92)'); x.fillStyle = g; x.fillRect(0, 0, W, H); y = fim - alt; }
  // marca em cima, numa placa escura ou clara conforme a foto
  const ty = st ? 250 : 64, lh = lg && lg.width / lg.height < 1.4 ? 220 : 150, cx = lg ? Math.min(400, lg.width / lg.height * lh) : 0; if (lg) { x.save(); caixa(x, M - 18, ty, cx, lh, 30); x.clip(); x.drawImage(lg, M - 18, ty, cx, lh); x.restore(); } else { x.font = F(700, 44); const w = x.measureText(nome).width; x.fillStyle = 'rgba(12,11,10,.72)'; caixa(x, M - 28, ty, w + 56, 88, 26); x.fill(); x.fillStyle = '#fff'; x.fillText(nome, M, ty + 59); }
  x.fillStyle = tinta; x.font = F(700, 84); for (const l of T) { y += 78; x.fillText(l, M, y); y += 14; } if (D.length) { y += 14; x.font = F(500, 42); x.globalAlpha = .92; for (const l of D) { y += 46; x.fillText(l, M, y); y += 10; } x.globalAlpha = 1; }
  if (preco) { y += 116; x.font = F(700, 108); x.fillText(preco, M, y); const w = x.measureText(preco).width; if (unid) { x.font = F(500, 44); x.fillText(unid, M + w + 20, y); } y += 34; }
  if (chamada) { y += 28; x.font = F(700, 38); const w = x.measureText(chamada).width; x.fillStyle = tinta; caixa(x, M, y, w + 72, 84, 42); x.fill(); x.fillStyle = tinta === '#fff' ? '#171412' : '#fff'; x.fillText(chamada, M + 36, y + 55); }
  return cv;
}

// Comprovante da encomenda: papel claro, faixa com a cor e a logo do ateliê, altura conforme o conteúdo
export async function comprovante(cv, d) {
  await Promise.all(['700 80px Archivo', '500 40px Archivo'].map(f => document.fonts.load(f).catch(() => { })));
  const W = 1080, M = 80, x = cv.getContext('2d'), lg = d.logo ? await abre(d.logo).catch(() => null) : null, F = (p, t) => { x.font = `${p} ${t}px Archivo, system-ui, sans-serif`; }, claro = lum(d.cor) > .55, L = W - M * 2;
  const cabeT = (t, p, max, w) => { let n = max; F(p, n); while (n > 26 && x.measureText(t).width > w) F(p, --n); return n; }; F(500, 38); const D = d.desc ? linhas(x, d.desc, L) : []; F(500, 34); const P = d.pix ? linhas(x, 'Pix: ' + d.pix, L) : [], C = d.contato ? linhas(x, d.contato, L) : [];
  const pinta = seco => { // a primeira passada só mede a altura
    let y = 0; const esc = (t, X, p, n, cor, al = 'left') => { if (seco) return; F(p, n); x.fillStyle = cor; x.textAlign = al; x.fillText(t, X, y); }, par = (a, b, forte, cor) => { y += forte ? 72 : 60; esc(a, M, 500, forte ? 40 : 36, forte ? '#1a1a1b' : '#5f5f63'); esc(b, W - M, forte ? 700 : 600, forte ? 46 : 36, cor || '#1a1a1b', 'right'); }, risco = () => { y += 40; if (!seco) { x.strokeStyle = '#dededd'; x.lineWidth = 2; x.beginPath(); x.moveTo(M, y); x.lineTo(W - M, y); x.stroke(); } y += 8; };
    if (!seco) { x.fillStyle = '#fff'; x.fillRect(0, 0, W, cv.height); x.fillStyle = d.cor; x.fillRect(0, 0, W, 260); } const tt = claro ? '#171412' : '#fff', lw = lg ? Math.min(300, lg.width / lg.height * 160) : 0, tx = M + (lw ? lw + 36 : 0);
    if (lg && !seco) { x.save(); caixa(x, M, 50, lw, 160, 26); x.clip(); x.fillStyle = '#fff'; x.fillRect(M, 50, lw, 160); const k = Math.min(lw / lg.width, 160 / lg.height); x.drawImage(lg, M + (lw - lg.width * k) / 2, 50 + (160 - lg.height * k) / 2, lg.width * k, lg.height * k); x.restore(); }
    y = d.sub ? 126 : 150; esc(d.nome, tx, 700, cabeT(d.nome, 700, 60, W - M - tx), tt); if (d.sub) { y = 182; esc(d.sub, tx, 500, cabeT(d.sub, 500, 34, W - M - tx), tt); }
    y = 350; esc(d.titulo, M, 700, 52, '#1a1a1b'); esc(d.dia, W - M, 500, 36, '#5f5f63', 'right'); risco(); y += 56; esc(d.cliente, M, 700, cabeT(d.cliente, 700, 44, L), '#1a1a1b'); y += 56; esc(d.peca, M, 600, 40, '#1a1a1b'); for (const l of D) { y += 50; esc(l, M, 500, 38, '#5f5f63'); } y += 14; for (const [a, b] of d.linhas) par(a, b);
    risco(); par('Valor', d.valor, true); for (const [a, b] of d.pagos) par(a, '- ' + b); if (d.falta) par('Falta', d.falta, true, '#b3261e'); else par('Tudo pago', '', true); for (const l of P) { y += 56; esc(l, M, 500, 34, '#5f5f63'); }
    risco(); for (const l of C) { y += 50; esc(l, M, 500, 34, '#1a1a1b'); } y += 48; esc('Comprovante da encomenda, não é nota fiscal.', M, 500, 28, '#5f5f63'); return y + 60;
  };
  cv.width = W; cv.height = 100; const H = pinta(true); cv.height = H; x.textBaseline = 'alphabetic'; pinta(false);
}
