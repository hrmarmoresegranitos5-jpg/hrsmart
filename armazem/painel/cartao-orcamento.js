/* cartao-orcamento.js — orçamento como cartão em imagem (PNG 1080×1350) para mandar no WhatsApp.
   Só desenha com Canvas; não guarda nada. Recebe os textos já prontos (valores em R$). */

const W = 1080, H = 1350, M = 80, INK = '#151515', MUTED = '#6b6b6b', LINE = '#d9d9d9';
const FONT = 'Archivo, Arial, Helvetica, sans-serif';

function quebra(ctx, txt, maxW) {
  const linhas = []; let atual = '';
  String(txt || '').split(' ').forEach(p => {
    const t = atual ? atual + ' ' + p : p;
    if (ctx.measureText(t).width <= maxW || !atual) atual = t; else { linhas.push(atual); atual = p; }
  });
  if (atual) linhas.push(atual);
  return linhas;
}

// paleta inspirada no orçamento da HR Mármores: fundo escuro, dourado, serifa no título
const BG = '#0d0d12', PANEL = '#17171d', GOLD = '#C9A84C', CREAM = '#F4EFE8', SOFT = '#9a958d', RED = '#C9A84C';
const SERIF = `Georgia, 'Times New Roman', serif`;

const ML = 80, MR = W - 80;

// peça: textos quebrados e altura (com foto, o cartão cresce); usado para medir e para desenhar
function medePeca(ctx, it, i) {
  const m = String(it.texto).match(/^(\d+x\s+)?(.*?)(?:\s*\((.*)\))?$/);
  const nome = (m && m[2]) || it.texto, sub = (m && m[3]) || '', fx = it.img ? 136 : 0;
  ctx.font = `600 36px ${FONT}`;
  const linhas = quebra(ctx, `${String(i + 1).padStart(2, '0')}  ${nome}`, MR - ML - 60 - fx);
  const h = Math.max(20 + linhas.length * 44 + (sub ? 34 : 0) + 50 + 14, it.img ? 150 : 0);
  return { linhas, sub, fx, h };
}

// altura do cartão: nunca menos que 1350 px, e cresce quando as peças (com foto) ocupam mais
function alturaCartao(d) {
  const ctx = document.createElement('canvas').getContext('2d');
  let y = 524;
  d.itens.forEach((it, i) => { y += medePeca(ctx, it, i).h + 16; });
  if (d.desconto) y += 44;
  if (d.obs) { ctx.font = `400 26px ${FONT}`; y += quebra(ctx, d.obs, MR - ML).length * 36; }
  return Math.max(H, y + 8 + 296 + 150);
}

/* d = { loja, tagline, endereco, zap, insta, slogan, logo (Image|null), cliente, data, validadeData,
         itens: [{ texto, total, img (ImageBitmap|null) }], desconto (texto|''), vista (texto), cartao (texto), parcela (texto|''),
         vezes (número), totalCartao (texto), economia (texto|''), obs } */
export function desenhaCartao(d) {
  const ALT = alturaCartao(d);
  const c = document.createElement('canvas'); c.width = W; c.height = ALT;
  const ctx = c.getContext('2d'); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, ALT);
  ctx.textBaseline = 'top';
  const txt = (t, x, y, font, cor, align = 'left', ls = 0) => { ctx.font = font; ctx.fillStyle = cor; ctx.textAlign = align; if ('letterSpacing' in ctx) ctx.letterSpacing = ls + 'px'; ctx.fillText(t, x, y); if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; ctx.textAlign = 'left'; };

  // cabeçalho: logo, loja e contatos; título em serifa
  if (d.logo) ctx.drawImage(d.logo, ML, 70, 150, 150);
  txt(d.loja, ML + 190, 92, `700 50px ${SERIF}`, CREAM, 'left', 1);
  if (d.tagline) txt(d.tagline, ML + 190, 160, `400 20px ${FONT}`, GOLD, 'left', 3);
  txt(d.endereco || '', ML + 190, 198, `400 24px ${FONT}`, SOFT);
  txt(d.zap ? 'WhatsApp ' + d.zap : '', ML + 190, 232, `400 24px ${FONT}`, SOFT);
  txt(d.insta || '', ML + 190, 266, `400 24px ${FONT}`, SOFT);
  ctx.fillStyle = GOLD; ctx.fillRect(ML, 312, MR - ML, 2);
  txt('Orçamento', ML, 336, `italic 400 72px ${SERIF}`, CREAM);

  // cliente e validade
  let y = 428;
  txt('PARA', ML, y, `600 20px ${FONT}`, GOLD, 'left', 3);
  txt(d.cliente || 'Cliente', ML, y + 30, `700 40px ${SERIF}`, CREAM);
  txt('DATA E VALIDADE', MR, y, `600 20px ${FONT}`, GOLD, 'right', 3);
  txt(`${d.data} · até ${d.validadeData}`, MR, y + 34, `400 30px ${FONT}`, CREAM, 'right');
  y += 96;

  // peças: descrição em cima, valor embaixo
  d.itens.forEach((it, i) => {
    const { linhas, sub, fx, h } = medePeca(ctx, it, i); // fx = espaço da foto (quando tem)
    ctx.fillStyle = PANEL; ctx.fillRect(ML, y, MR - ML, h);
    ctx.fillStyle = GOLD; ctx.fillRect(ML, y, 4, h);
    if (it.img) capa(ctx, it.img, ML + 24, y + (h - 112) / 2, 112, 112);
    const tx = ML + 34 + fx;
    linhas.forEach((t, k) => txt(t, tx, y + 20 + k * 44, `600 36px ${FONT}`, CREAM));
    let ry = y + 20 + linhas.length * 44;
    if (sub) { txt(sub, tx, ry + 2, `400 26px ${FONT}`, SOFT); ry += 34; }
    txt(it.total, tx, ry + 8, `700 42px ${SERIF}`, GOLD);
    y += h + 16;
  });
  if (d.desconto) { txt('Desconto', ML, y, `400 28px ${FONT}`, SOFT); txt(d.desconto, MR, y, `700 28px ${FONT}`, GOLD, 'right'); y += 44; }
  if (d.obs) { quebra(ctx, d.obs, MR - ML).forEach(t => { txt(t, ML, y, `400 26px ${FONT}`, SOFT); y += 36; }); }

  // preços: à vista em dourado (texto escuro), a prazo em painel escuro com contorno
  const by = y + 8, bh = 296, lw = 580, gap = 20, rw = MR - ML - lw - gap;
  ctx.fillStyle = GOLD; ctx.fillRect(ML, by, lw, bh);
  txt('À VISTA · PIX OU DINHEIRO', ML + 36, by + 32, `700 22px ${FONT}`, BG, 'left', 2);
  txt(d.vista, ML + 36, by + 62, `700 96px ${SERIF}`, BG);
  if (d.economia) {
    ctx.font = `700 22px ${FONT}`; const w = ctx.measureText('DESCONTO DE ' + d.economia + ' SÓ À VISTA').width + 40;
    ctx.fillStyle = BG; ctx.fillRect(ML + 36, by + 220, w, 46);
    txt('DESCONTO DE ' + d.economia + ' SÓ À VISTA', ML + 56, by + 232, `700 22px ${FONT}`, GOLD);
  }
  const rx = ML + lw + gap;
  ctx.fillStyle = PANEL; ctx.fillRect(rx, by, rw, bh);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.strokeRect(rx + 1, by + 1, rw - 2, bh - 2);
  txt('A PRAZO · CARTÃO', rx + 30, by + 32, `600 20px ${FONT}`, GOLD, 'left', 2);
  txt(d.parcela && d.vezes > 1 ? `${d.vezes}x de` : 'Cartão', rx + 30, by + 74, `400 36px ${SERIF}`, SOFT);
  txt(d.parcela && d.vezes > 1 ? d.parcela : d.cartao, rx + 30, by + 118, `700 58px ${SERIF}`, CREAM);
  txt('sem juros', rx + 30, by + 196, `400 24px ${FONT}`, SOFT);
  txt('total ' + (d.totalCartao || d.cartao), rx + 30, by + 228, `400 24px ${FONT}`, SOFT);

  // rodapé
  ctx.fillStyle = GOLD; ctx.fillRect(W / 2 - 40, ALT - 112, 80, 2);
  txt('Obrigado por confiar na ' + d.loja.toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()) + '.', W / 2, ALT - 92, `400 28px ${SERIF}`, CREAM, 'center');
  txt('Válido enquanto houver no estoque.', W / 2, ALT - 52, `400 22px ${FONT}`, SOFT, 'center');
  return c;
}

function rule(ctx, y, cor = INK, w = 2) { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(M, y); ctx.lineTo(W - M, y); ctx.stroke(); }

// foto cortada no quadrado (como "cover"), sem esticar
function capa(ctx, img, x, y, w, h) {
  const k = Math.max(w / img.width, h / img.height), sw = w / k, sh = h / k;
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h); ctx.restore();
}

// fotos das peças: baixa uma vez por endereço; sem internet ou sem permissão, a peça sai sem foto
const fotosBaixadas = new Map();
async function baixaFoto(url) {
  try {
    let u = String(url);
    if (/res\.cloudinary\.com\/.+\/upload\//.test(u)) u = u.replace('/upload/', '/upload/w_400,q_80,f_jpg/');
    return await createImageBitmap(await (await fetch(u, { mode: 'cors' })).blob());
  } catch (e) { return null; }
}
/* devolve { imgs (uma por peça, ou null), falhas (peças com foto que não carregou) }; não mexe nas peças */
export async function carregaFotos(itens) {
  const imgs = await Promise.all(itens.map(it => {
    if (!it.foto) return null;
    if (!fotosBaixadas.has(it.foto)) fotosBaixadas.set(it.foto, baixaFoto(it.foto));
    return fotosBaixadas.get(it.foto);
  }));
  return { imgs, falhas: itens.filter((it, i) => it.foto && !imgs[i]).length };
}

// PDF de uma página só, com a arte do cartão dentro (JPEG). Não precisa de biblioteca.
export function montaPdf(jpg, w, h) {
  const pw = +(w * 0.75).toFixed(2), ph = +(h * 0.75).toFixed(2), enc = new TextEncoder();
  const partes = []; const pos = []; let tam = 0;
  const add = x => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); tam += b.length; };
  const abre = n => { pos[n] = tam; add(`${n} 0 obj\n`); };
  const conteudo = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
  add('%PDF-1.4\n');
  abre(1); add('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  abre(2); add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  abre(3); add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>\nendobj\n`);
  abre(4); add(`<< /Length ${conteudo.length} >>\nstream\n${conteudo}\nendstream\nendobj\n`);
  abre(5); add(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
  add(jpg); add('\nendstream\nendobj\n');
  const xref = tam;
  let t = 'xref\n0 6\n0000000000 65535 f \n';
  for (let n = 1; n <= 5; n++) t += String(pos[n]).padStart(10, '0') + ' 00000 n \n';
  add(t + `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(partes, { type: 'application/pdf' });
}

// entrega o arquivo pelo compartilhamento do aparelho (WhatsApp, etc.); sem suporte, baixa
export async function entrega(blob, nome, tipo) {
  const file = new File([blob], nome, { type: tipo });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Orçamento' }); return 'compartilhou'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'baixou';
}

/* Gera o PNG (imagem) e entrega. */
export async function compartilhaCartao(d, nome = 'orcamento.png') {
  return entrega(await new Promise(r => desenhaCartao(d).toBlob(r, 'image/png')), nome, 'image/png');
}

/* Gera o PDF com a mesma arte e entrega. */
export async function compartilhaPdf(d, nome = 'orcamento.pdf') {
  const cv = desenhaCartao(d);
  const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
  return entrega(montaPdf(new Uint8Array(await jpg.arrayBuffer()), cv.width, cv.height), nome, 'application/pdf');
}
