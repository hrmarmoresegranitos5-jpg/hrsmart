// Figurinhas da Bia no WhatsApp (Hangel, 29/12/2026): a logo da própria barbearia com fita e desenho de barbearia.
// As camadas (img/fig) saem de ferramentas/gerar-figurinhas.py; a montagem é aqui, para servir a qualquer cliente.
export const FIGS = { marcado: 'Horário marcado', obrigada: 'Muito obrigada', regua: 'Tá na régua' };
const T = 512, abre = src => new Promise((ok, no) => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error('não abriu ' + src.slice(0, 60))); i.src = src; });
const tela = () => { const c = document.createElement('canvas'); c.width = c.height = T; return c; };
const guarda = {};
const iniciais = n => String(n || 'B').split(/\s+/).filter(x => x.length > 2).slice(0, 2).map(x => x[0]).join('').toUpperCase() || 'B';
async function monta(tipo, { logo, nome }) {
  const c = tela(), x = c.getContext('2d'), CX = 256, CY = 200, R = 178;
  if (tipo !== 'marcado') x.drawImage(await abre(`img/fig/${tipo}-tras.webp`), 0, 0);
  x.save(); x.beginPath(); x.arc(CX, CY, R, 0, 7); x.fillStyle = '#121315'; x.fill(); x.clip();
  let im = null; try { if (logo) im = await abre(logo); } catch (e) { console.warn('figurinha: logo', e); }
  if (im) { const k = 2 * R / Math.min(im.naturalWidth || T, im.naturalHeight || T) * 1.04, w = (im.naturalWidth || T) * k, h = (im.naturalHeight || T) * k; x.drawImage(im, CX - w / 2, CY - h / 2, w, h); }
  else { x.fillStyle = '#f4f5f6'; x.font = '900 150px "Arial Black", Inter, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(iniciais(nome), CX, CY - 14); }
  x.restore(); x.beginPath(); x.arc(CX, CY, R, 0, 7); x.lineWidth = 6; x.strokeStyle = '#15171a'; x.stroke();
  x.drawImage(await abre(`img/fig/${tipo}-frente.webp`), 0, 0);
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
