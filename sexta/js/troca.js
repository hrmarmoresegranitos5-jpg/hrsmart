// Antes e agora da mudança: uma foto grande por vez, já aproximada no pedaço que mudou. A barra passa de um lado ao outro: à esquerda dela é o antes, à direita o agora. Parada, ela fica sempre numa ponta, para nunca misturar as duas; dá para arrastar, tocar na foto ou usar os botões.
import { esc } from '../../barbearia/js/core.js?v=72';
const PARADO = matchMedia('(prefers-reduced-motion:reduce)');
// pedaços separados que mudaram: junta os pontos vizinhos numa mancha só e joga fora sujeira da imagem. Até 5; mais que isso, ou mancha do tamanho da tela, não ajuda a achar nada
function lugares(mapa, L, H) {
  const R = H > L ? 3 : 2, g = new Uint8Array(L * H), l = []; for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) if (mapa[y * L + x]) for (let j = Math.max(0, y - R); j <= Math.min(H - 1, y + R); j++) g.fill(1, j * L + Math.max(0, x - R), j * L + Math.min(L, x + R + 1));
  for (let s = 0; s < g.length; s++) { if (g[s] !== 1) continue; const p = [s]; g[s] = 2; let n = 0, x0 = L, x1 = 0, y0 = H, y1 = 0; while (p.length) { const k = p.pop(), x = k % L, y = (k - x) / L; if (mapa[k]) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } if (x && g[k - 1] === 1) { g[k - 1] = 2; p.push(k - 1); } if (x < L - 1 && g[k + 1] === 1) { g[k + 1] = 2; p.push(k + 1); } if (y && g[k - L] === 1) { g[k - L] = 2; p.push(k - L); } if (y < H - 1 && g[k + L] === 1) { g[k + L] = 2; p.push(k + L); } } if (n > 5) l.push({ x: x0 / L, y: y0 / H, w: (x1 - x0) / L, h: (y1 - y0) / H }); }
  return l.length > 5 || l.some(r => r.w * r.h > .4) ? [] : l;
}
// compara as duas fotos em miniatura e devolve o retângulo que mudou, de 0 a 1, com os lugares; null = mudou quase tudo, mostra inteira
export function achaTroca(a, b) {
  const L = 120, H = Math.round(L * b.naturalHeight / b.naturalWidth), c = document.createElement('canvas'); c.width = L; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
  const le = i => { x.fillStyle = '#000'; x.fillRect(0, 0, L, H); x.drawImage(i, 0, 0, L, L * i.naturalHeight / i.naturalWidth); return x.getImageData(0, 0, L, H).data; }, p = le(a), q = le(b), mapa = new Uint8Array(L * H), col = new Uint16Array(L), lin = new Uint16Array(H);
  for (let i = 0; i < L * H; i++) if (Math.abs(p[i * 4] - q[i * 4]) + Math.abs(p[i * 4 + 1] - q[i * 4 + 1]) + Math.abs(p[i * 4 + 2] - q[i * 4 + 2]) > 60) { mapa[i] = 1; col[i % L]++; lin[Math.floor(i / L)]++; }
  const ponta = l => { let i = l.findIndex(n => n > 1), f = l.length - 1; while (f > i && l[f] < 2) f--; return i < 0 ? null : [i, f + 1]; }, cx = ponta(col), ly = ponta(lin); if (!cx || !ly) return null;
  // folga em volta e largura mínima: aproxima sem perder a noção de onde fica
  const cresce = ([i, f], n, min) => { let t = Math.max(f - i + n * .08, min), m = (i + f) / 2, s = Math.max(0, Math.min(n - t, m - t / 2)); t = Math.min(t, n); return [Math.max(0, s), t]; };
  const [x0, w] = cresce(cx, L, L * (H > L ? .7 : .42)), [y0, h] = cresce(ly, H, Math.min(H, w * .6)); if (w > L * .94 && h > H * .9) return null; return { x: x0 / L, y: y0 / H, w: w / L, h: h / H, l: lugares(mapa, L, H) };
}
const ABA = (l, i) => /notebook|computador/i.test(l) ? 'Notebook' : /celular/i.test(l) ? 'Celular' : `Foto ${i + 1}`;
export function trocas(m, grande, ini = 0) {
  if (!m.prints?.length) return ''; let ab = m.prints.map(ABA); if (new Set(ab).size < ab.length) ab = ab.map((_, i) => `Foto ${i + 1}`);
  return `<div class="tr${grande ? ' tr-g' : ''}" data-g="${m.id}">${ab.length > 1 ? `<div class="tr-ab" role="group" aria-label="Qual foto">${ab.map((t, i) => `<button data-act="trAba" data-i="${i}" aria-pressed="${i === ini}">${t}</button>`).join('')}</div>` : ''}${m.prints.map((l, i) => { const a = !!m.antes?.[i]; return `<figure class="tr-f${a ? '' : ' so'}" data-i="${i}" data-v="agora"${i === ini ? '' : ' hidden'}>${a ? `<div class="tr-s" role="group" aria-label="Comparar"><button data-act="trVe" data-v="antes" aria-pressed="false">Antes</button><button data-act="trVe" data-v="agora" aria-pressed="true">Agora</button></div>` : ''}<div class="tr-z"><div class="tr-q"><button class="tr-p" data-act="${a ? 'trVe' : 'obVer'}" data-id="${m.id}" data-i="${i}" aria-label="${a ? 'Trocar entre antes e agora' : 'Ver a tela inteira'}: ${esc(l)}"><img data-ob="${m.id}:${i}" alt="Agora: ${esc(l)}">${a ? `<span class="tr-c"><img class="tr-a" data-ob="${m.id}:${i}:a" alt="Antes: ${esc(l)}"></span>` : ''}</button></div>${a ? `<div class="tr-b" role="slider" tabindex="0" aria-label="Passar do antes para o agora" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></i></div>` : ''}</div><figcaption><span>${a ? 'Arraste a bolinha ou a foto' : esc(l)}</span>${grande ? '' : `<button data-act="obVer" data-id="${m.id}" data-i="${i}">Ver a tela inteira</button>`}</figcaption></figure>`; }).join('')}</div>`;
}
const poeX = (f, x) => { const q = f.querySelector('.tr-z'); q.style.setProperty('--x', x + '%'); q.dataset.meio = x > 1 && x < 99 ? 1 : ''; f.querySelector('.tr-b')?.setAttribute('aria-valuenow', Math.round(x)); marca(f, x > 50 ? 'antes' : 'agora'); };
const ve = (f, v) => { const z = f.querySelector('.tr-z'); z.classList.add('vai'); clearTimeout(f._vai); f._vai = setTimeout(() => z.classList.remove('vai'), 650); poeX(f, v === 'antes' ? 100 : 0); };   // a linha só aparece enquanto passa
const marca = (f, v) => { f.dataset.v = v; f.querySelectorAll('.tr-s button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); };
export const ACT_TR = {
  trVe: b => { const f = b.closest('.tr-f'); if (Date.now() - (f._solto || 0) < 350) return; f._mexeu = 1; ve(f, b.dataset.v || (f.dataset.v === 'agora' ? 'antes' : 'agora')); },
  trAba: b => { const t = b.closest('.tr'); t.querySelectorAll('.tr-ab button').forEach(x => x.setAttribute('aria-pressed', x === b)); t.querySelectorAll('.tr-f').forEach(f => { f.hidden = f.dataset.i !== b.dataset.i; if (!f.hidden) abre(f); }); },
};
// arrastar: em qualquer lugar da foto (menos na tela inteira, porque lá o dedo rola a foto). Ao soltar, a barra termina o caminho até a ponta mais perto
document.addEventListener('pointerdown', e => {
  const q = e.target.closest?.('.tr-z'), f = q?.closest('.tr-f'), bola = e.target.closest?.('.tr-b'); if (!f || f.classList.contains('so') || e.button || f.closest('.tr-g')) return;
  const x0 = e.clientX, y0 = e.clientY; let puxa = !!bola; f._mexeu = 1;
  const x = v => { const r = q.getBoundingClientRect(); return Math.max(0, Math.min(100, (v.clientX - r.left) / r.width * 100)); };
  const mv = v => { if (v.pointerId !== e.pointerId) return; if (!puxa) { if (Math.abs(v.clientX - x0) < 8) return; if (Math.abs(v.clientY - y0) > Math.abs(v.clientX - x0)) return fim(); puxa = true; } q.classList.add('puxa'); v.preventDefault(); f._x = x(v); poeX(f, f._x); };
  const fim = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', fim); removeEventListener('pointercancel', fim); if (!q.classList.contains('puxa')) { if (bola) ve(f, f.dataset.v === 'agora' ? 'antes' : 'agora'); return; } q.classList.remove('puxa'); f._solto = Date.now(); ve(f, f._x > 50 ? 'antes' : 'agora'); };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', fim); addEventListener('pointercancel', fim); if (bola) e.preventDefault();
});
document.addEventListener('keydown', e => { const b = e.target.closest?.('.tr-b'), d = { ArrowLeft: -10, ArrowRight: 10, Home: -100, End: 100 }[e.key]; if (!b || !d) return; e.preventDefault(); const f = b.closest('.tr-f'); f._mexeu = 1; poeX(f, Math.max(0, Math.min(100, +b.getAttribute('aria-valuenow') + d))); });
// fotos abertas: enquadra no que mudou e mostra uma vez a barra passando do antes para o agora
document.addEventListener('load', e => {
  const f = e.target.closest?.('.tr-f'); if (!f || f._ok) return; const im = [...f.querySelectorAll('img')]; if (!im.every(i => i.naturalWidth)) return; f._ok = 1; const [d, a] = im, q = f.querySelector('.tr-q'), R = d.naturalWidth / d.naturalHeight;
  let c = null; if (a && !f.closest('.tr-g')) try { c = achaTroca(a, d); } catch { } c ||= { x: 0, y: 0, w: 1, h: 1 }; q.dataset.f = R > 1 ? 'note' : 'cel'; f.querySelector('.tr-z').style.setProperty('--r', (R * c.w / c.h).toFixed(4));
  im.forEach(i => { i.style.width = 100 / c.w + '%'; i.style.left = -c.x / c.w * 100 + '%'; i.style.top = -c.y / c.h * 100 + '%'; }); f.classList.add('ok');
  // contorno nos lugares que mudaram: aparece quando a barra chega no agora. Se um lugar só já enche a foto, não precisa apontar
  if (c.l?.length && !c.l.some(r => r.w * r.h > c.w * c.h * .55)) { q.insertAdjacentHTML('beforeend', c.l.map(r => `<i class="tr-o" style="left:${(r.x - c.x) / c.w * 100}%;top:${(r.y - c.y) / c.h * 100}%;width:${r.w / c.w * 100}%;height:${r.h / c.h * 100}%"></i>`).join('')); f.querySelector('figcaption span').textContent = c.l.length > 1 ? `Mudou em ${c.l.length} lugares` : 'Mudou neste lugar'; }
  if (!f.hidden) abre(f);
}, true);
// na primeira vez que a foto aparece, a barra passa sozinha
function abre(f) {
  if (f._abriu || !f._ok || f.closest('.tr-g')) return; f._abriu = 1; const mostra = () => { f.classList.add('aponta'); setTimeout(() => f.classList.remove('aponta'), 3200); }; if (!f.querySelector('.tr-a') || PARADO.matches) return mostra(); { const z = f.querySelector('.tr-z'); z.classList.add('puxa'); ve(f, 'antes'); void z.offsetWidth; z.classList.remove('puxa'); z.classList.add('calma'); setTimeout(() => { if (!f._mexeu) ve(f, 'agora'); }, 1300); setTimeout(() => { z.classList.add('passa'); }, 1300); setTimeout(() => { z.classList.remove('calma', 'passa'); if (f.dataset.v === 'agora' && !z.classList.contains('puxa')) mostra(); }, 3600); }
}
