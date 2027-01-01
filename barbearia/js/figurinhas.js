// Figurinhas da Bia no WhatsApp (Hangel, 29/12/2026): a logo da própria barbearia com fita e desenho de barbearia.
// As camadas (img/fig) saem de testes/figurinhas-camadas.py; mudou o desenho, suba o V; a montagem é aqui, para servir a qualquer cliente.
export const FIGS = { marcado: 'Horário marcado', obrigada: 'Muito obrigada', regua: 'Tá na régua' };
const V = 2, T = 512, abre = src => new Promise((ok, no) => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error('não abriu ' + src.slice(0, 60))); i.src = src; });
const tela = () => { const c = document.createElement('canvas'); c.width = c.height = T; return c; };
const guarda = {};
// sem logo, o meio leva o nome da barbearia escrito (uma letra sozinha ninguém entende): palavra comum pequena, o nome grande
const COMUM = /^(barbearia|barbershop|barber|shop|salão|salao|studio|estúdio|estudio)$/i, FONTE = '"Playfair Display", Georgia, serif';
export function linhasNome(nome) {
  const ps = String(nome || '').trim().split(/\s+/).filter(Boolean), pq = []; while (ps.length > 1 && COMUM.test(ps[0])) pq.push(ps.shift());
  const fim = []; while (ps.length > 1 && COMUM.test(ps[ps.length - 1])) fim.unshift(ps.pop());
  const n = Math.min(3, ps.length), alvo = ps.join(' ').length / (n || 1), L = []; // junta as palavras em até 3 linhas parecidas
  for (const p of ps) { const u = L.length - 1; if (u >= 0 && (L.length >= n || (L[u] + ' ' + p).length <= Math.max(alvo, 9))) L[u] += ' ' + p; else L.push(p); }
  return { cima: pq.join(' ').toUpperCase(), nome: (L.length ? L : ['Barbearia']).map(x => x.toUpperCase()), baixo: fim.join(' ').toUpperCase() };
}
async function escreve(x, nome, CX, CY, R) {
  try { await Promise.all([document.fonts.load('700 60px "Playfair Display"'), document.fonts.load('700 26px Inter')]); } catch { }
  x.lineWidth = 3; x.strokeStyle = '#b9bdc1'; x.beginPath(); x.arc(CX, CY, R - 14, 0, 7); x.stroke();
  const { cima, nome: L, baixo } = linhasNome(nome); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#f4f5f6';
  // o meio visível fica acima da fita; cada linha cabe no círculo naquela altura, e em cima ainda desvia da agenda e do relógio
  const bigode = L.length < 3 && !(baixo && L.length > 1), meio = CY + (cima ? 12 : 0) - (baixo ? 16 : 0) - (bigode && !cima ? 14 : 0), cabe = y => Math.min(y < 152 ? 216 : 999, 2 * Math.sqrt(Math.max(0, (R - 26) ** 2 - (y - CY) ** 2))), mede = (t, f) => { x.font = f; return x.measureText(t).width; };
  let tam = 92, ys = []; for (; tam > 18; tam -= 2) {
    const alt = tam * 1.02, topo = meio - (L.length * alt) / 2; ys = L.map((_, i) => topo + alt * (i + .86));
    if (L.length * alt <= (L.length > 2 ? 150 : 124) && L.every((t, i) => mede(t, `700 ${tam}px ${FONTE}`) <= Math.min(cabe(ys[i]), cabe(ys[i] - tam * .72)))) break;
  }
  x.font = `700 ${tam}px ${FONTE}`; L.forEach((t, i) => x.fillText(t, CX, ys[i]));
  const pequena = (t, y, ref) => { if (!t) return; let k = 27; while (k > 12 && mede(t, `700 ${k}px Inter, sans-serif`) + t.length * 3 > cabe(ref)) k--; x.font = `700 ${k}px Inter, sans-serif`; x.fillStyle = '#b9bdc1'; if ('letterSpacing' in x) x.letterSpacing = '3px'; x.fillText(t, CX + 1.5, y); if ('letterSpacing' in x) x.letterSpacing = '0px'; };
  const t0 = ys[0] - tam * .72 - 17; pequena(cima, t0, t0 - 20); const b0 = ys[ys.length - 1] + 37; pequena(baixo, b0, b0);
  if (bigode) { x.save(); x.translate(CX, Math.min(262, (baixo ? b0 : ys[ys.length - 1]) + 44)); x.fillStyle = '#f4f5f6'; x.fill(new Path2D('M0 -8 C10 -20 30 -18 40 -4 C48 6 60 6 68 -6 C68 14 48 22 30 18 C16 16 6 10 0 2 C-6 10 -16 16 -30 18 C-48 22 -68 14 -68 -6 C-60 6 -48 6 -40 -4 C-30 -18 -10 -20 0 -8Z')); x.restore(); }
}
async function monta(tipo, { logo, nome }) {
  const c = tela(), x = c.getContext('2d'), CX = 256, CY = 176, R = 162;
  x.drawImage(await abre(`img/fig/${tipo}-tras.webp?v=${V}`), 0, 0);
  // aro claro para a logo não se misturar com os desenhos de trás
  x.beginPath(); x.arc(CX, CY, R + 9, 0, 7); x.fillStyle = '#15171a'; x.fill(); x.beginPath(); x.arc(CX, CY, R + 5, 0, 7); x.fillStyle = '#f4f5f6'; x.fill();
  x.save(); x.beginPath(); x.arc(CX, CY, R, 0, 7); x.fillStyle = '#121315'; x.fill(); x.clip();
  let im = null; try { if (logo) im = await abre(logo); } catch (e) { console.warn('figurinha: logo', e); }
  if (im) { const k = 2 * R / Math.min(im.naturalWidth || T, im.naturalHeight || T) * 1.04, w = (im.naturalWidth || T) * k, h = (im.naturalHeight || T) * k; x.drawImage(im, CX - w / 2, CY - h / 2, w, h); }
  else await escreve(x, nome, CX, CY, R);
  x.restore(); x.beginPath(); x.arc(CX, CY, R, 0, 7); x.lineWidth = 6; x.strokeStyle = '#15171a'; x.stroke();
  x.drawImage(await abre(`img/fig/${tipo}-frente.webp?v=${V}`), 0, 0);
  // contorno branco de figurinha em volta de tudo
  const s = tela(), y = s.getContext('2d'); y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, T, T);
  const f = tela(), z = f.getContext('2d'), e = .95; z.translate(T * (1 - e) / 2, T * (1 - e) / 2); z.scale(e, e);
  for (let a = 0; a < 40; a++) z.drawImage(s, Math.cos(a * Math.PI / 20) * 9, Math.sin(a * Math.PI / 20) * 9);
  z.drawImage(c, 0, 0); return f;
}
// devolve a imagem em webp (data URL) com menos de 100 KB, que é o limite do WhatsApp; '' se não der
export async function figurinha(tipo, marca) {
  if (!FIGS[tipo]) return ''; const k = tipo + '|' + (marca.logo || '').length + '|' + (marca.logo || '').slice(-40) + '|' + marca.nome;
  if (guarda[k]) return guarda[k];
  try { const c = await monta(tipo, marca); for (const q of [.86, .7, .5]) { const u = c.toDataURL('image/webp', q); if (u.startsWith('data:image/webp') && u.length < 133000) return guarda[k] = u; } } catch (e) { console.warn('figurinha', e); }
  return '';
}
