// Peça pela medida, como se faz no balcão: descrição, comprimento, largura, quantidade e o acabamento de cada lado. Puro, sem tela.
// p = { id, desc, w, h, q, L, bordas: { fr|fd|esq|dir: { t: 'acab'|'sainha'|'frontao', s: tipo, a: altura } } }. Peça desenhada no Projeto 2D tem `tipo`.
import { ACAB } from './acab.js?v=5';
import MProj from './projeto.js?v=5';
export const LADOS = [['fr', 'Frente'], ['fd', 'Fundo'], ['esq', 'Esquerda'], ['dir', 'Direita']];
export const BT = [['', 'Nada'], ['acab', 'Polido'], ['sainha', 'Sainha'], ['frontao', 'Frontão']];
export const SUB = { acab: [['reto', 'Reto'], ['boleado', 'Boleado'], ['chanfrado', 'Chanfrado']], sainha: [['sainha', 'Reta'], ['sainha45', '45°'], ['sainhaB', 'Boleada'], ['slim', 'Slim']], frontao: [['frontao', 'Reto'], ['frontaoC', 'Chanfrado']] };
export const ALT = { sainha: 4, frontao: 10 }, COR = { acab: '#1f8a5b', sainha: '#c62f26', frontao: '#2f6fd0' };
const n = v => parseFloat(String(v ?? '').replace(',', '.')) || 0, f1 = v => String(Math.round(n(v) * 10) / 10).replace('.', ',');
export const desenhada = p => !!p.tipo, qtdP = p => Math.max(1, Math.round(n(p.tipo ? p.qtd : p.q) || 1));
export const novaS = (desc = '') => ({ id: 'p' + Math.random().toString(36).slice(2, 9), desc, w: '', h: '', q: 1, bordas: {} });
export const nomePc = (p, i = 0) => p.tipo ? MProj.nomePeca(p) : String(p.desc || '').trim() || `Peça ${i + 1}`;
export const medPc = p => p.tipo ? MProj.rotuloPeca(p) + ' cm' : `${f1(p.w)} × ${f1(p.h)} cm`;
export const compr = (p, k) => k === 'fr' || k === 'fd' ? n(p.w) : n(p.h);
export const bordaTx = b => { const d = ACAB[b.s]; return (b.t === 'acab' ? { reto: 'Polido reto', boleado: 'Boleado', chanfrado: 'Chanfrado' }[b.s] || 'Polido' : d?.n || '') + (d?.pedra ? ` ${f1(b.a)} cm` : ''); };
export const bordasDe = p => LADOS.filter(([k]) => p.bordas?.[k]?.t).map(([k, t]) => [k, t, p.bordas[k]]);
export const descPc = p => p.tipo ? MProj.descAuto({ pecas: [{ ...p, qtd: 1 }] }).split(' com ')[1] || '' : bordasDe(p).map(([, t, b]) => `${t.toLowerCase()}: ${bordaTx(b).toLowerCase()}`).join(', ');

export function gastoS(p) {
  const G = { m2: 0, ac: {}, sv: {}, cubas: [] }, q = qtdP(p); if (!n(p.w) || !n(p.h)) return G; G.m2 = n(p.w) * n(p.h) / 1e4 * q;
  for (const [k, , b] of bordasDe(p)) { const d = ACAB[b.s]; if (!d) continue; const m = compr(p, k) / 100 * q, alt = d.pedra ? n(b.a) : 0; G.m2 += m * alt / 100; const c = b.s + '|' + alt; (G.ac[c] = G.ac[c] || { t: b.s, alt, m: 0 }).m += m; }
  return G;
}
// o que é cobrado no ambiente inteiro: sainha, frontão e rodapé por metro, e o acabamento de soleira e peitoril
// rebaixo americano marcado nos serviços: a pedra do tampo (120 × 48 mais 3 cm de cada lado) entra no valor e no corte
export const TAMPO = [126, 54];
const tampos = a => (a.pecas || []).some(p => p.tipo || (n(p.w) && n(p.h))) ? Math.round(+a.sv?.americano || 0) : 0;
export function gastoAmb(a) {
  const G = { m2: 0, ac: {} }, poe = (t, alt, m) => { const c = t + '|' + alt; (G.ac[c] = G.ac[c] || { t, alt, m: 0 }).m += m; };
  for (const [t, x] of Object.entries(a.sf || {})) { const d = ACAB[t], m = n(x.ml) * Math.max(1, n(x.q) || 1), alt = d?.pedra ? n(x.alt) : 0; if (!d || !m) continue; G.m2 += m * alt / 100; poe(t, alt, m); }
  G.m2 += tampos(a) * TAMPO[0] * TAMPO[1] / 1e4;
  if (+a.acb) poe('reto', 0, (a.pecas || []).filter(p => !p.tipo).reduce((t, p) => t + n(p.w) / 100 * qtdP(p), 0) * +a.acb); return G;
}
export function cortesS(a) {
  const l = [], poe = (nome, w, h, q, pc, de = '') => { if (!(w > 0 && h > 0)) return; const pt = pc ? 1 : Math.ceil(w / 280); for (let i = 0; i < q * pt; i++) l.push({ nome: nome + (pt > 1 ? ` (parte de ${pt})` : ''), w: Math.round(w / pt * 10) / 10, h, pc: pc ? 1 : 0, de }); };
  (a.pecas || []).forEach((p, i) => { if (p.tipo) { for (const x of MProj.corte(p)) for (let k = 0; k < x.qtd; k++) l.push({ nome: x.nome, w: x.c, h: x.l, pc: ['bancada', 'outro', 'tampo'].includes(x.tipo) ? 1 : 0, de: MProj.nomePeca(p) }); return; }
    const nm = nomePc(p, i), q = qtdP(p); poe(nm, n(p.w), n(p.h), q, 1, nm); for (const [k, t, b] of bordasDe(p)) if (ACAB[b.s]?.pedra) poe(`${ACAB[b.s].n}, ${t.toLowerCase()}`, compr(p, k), n(b.a), q, 0, nm); });
  poe('Tampo do rebaixo americano', ...TAMPO, tampos(a), 1);
  for (const [t, x] of Object.entries(a.sf || {})) if (ACAB[t]?.pedra) poe(ACAB[t].n, n(x.ml) * 100, n(x.alt), Math.max(1, n(x.q) || 1), 0); return l;
}
// desenho pequeno da peça, com os lados que se tocam
export function plantaS(p, o = {}) {
  const w = n(p.w) || 200, h = n(p.h) || 60, k = Math.min(228 / w, 104 / h), W = Math.max(56, w * k), H = Math.max(24, h * k), x = (320 - W) / 2, y = 30, t = (s, X, Y, r) => `<text x="${X}" y="${Y}" text-anchor="middle"${r ? ` transform="rotate(${r} ${X} ${Y})"` : ''}>${s}</text>`;
  const L = { fd: [x, y, x + W, y], fr: [x, y + H, x + W, y + H], esq: [x, y, x, y + H], dir: [x + W, y, x + W, y + H] };
  return `<svg viewBox="0 0 320 ${H + 62}" class="pl-s" role="img" aria-label="Desenho da peça">${o.img ? `<defs><pattern id="${o.id}" patternUnits="userSpaceOnUse" width="200" height="150"><image href="${o.img}" width="200" height="150" preserveAspectRatio="xMidYMid slice"/></pattern></defs>` : ''}<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${o.img ? `url(#${o.id})` : '#c9cdcd'}"/>${LADOS.map(([k2, nm]) => { const [a, b, c, d] = L[k2], z = p.bordas?.[k2]; return `<g class="ld-s" ${o.x ? `data-a="bdToque" ${o.x} data-k="${k2}" role="button" tabindex="0" aria-label="${nm}: ${z?.t ? bordaTx(z) : 'nada'}"` : ''}><path d="M${a} ${b}L${c} ${d}" stroke="transparent" stroke-width="30"/><path class="${z?.t ? 'on' : ''}" d="M${a} ${b}L${c} ${d}" ${z?.t ? `stroke="${COR[z.t]}" stroke-width="7"` : 'stroke-width="2" stroke-dasharray="4 4"'} stroke-linecap="round"/></g>`; }).join('')}${t(p.w ? f1(p.w) : 'comprimento', 160, y - 12)}${t(p.h ? f1(p.h) : 'largura', x + W + 20, y + H / 2, 90)}${t('frente', 160, y + H + 22)}</svg>`;
}
export const cubaD = (x, lav) => { const t = String(x.nome + ' ' + x.des).toLowerCase(), m = String(x.dim || '').replace(/,/g, '.').match(/\d+(\.\d+)?/g); return { item: x.id, tipo: /esculp/.test(t) ? 'esculpida' : x.des === 'redonda' ? 'redonda' : /oval/.test(t) && lav ? 'oval' : 'retangular', inst: /apoio|sobrepor/.test(t) ? 'sobrepor' : 'embutida', ...(m ? { w: +m[0], h: x.des === 'redonda' || m.length < 2 ? +m[0] : +m[1] } : {}) }; };
// leva as medidas do orçamento para o Projeto 2D
export function paraDesenho(a, item = () => null) {
  const out = [], lav = /Banheiro|Lavabo/.test(a.tipo), sol = /Soleira|Peitoril/.test(a.tipo), sv = a.sv || {}, SA = { sainha: 'reta', sainha45: '45', sainhaB: 'boleada', slim: 'slim' }; let pia = false;
  const ps = a.pecas || []; for (let i = 0; i < ps.length; i++) {
    const p = ps[i]; if (p.tipo) { out.push(p); pia = pia || p.cuba?.tipo && p.cuba.tipo !== 'nenhuma'; continue; } const w = n(p.w), h = n(p.h); if (!w || !h) continue; const B = p.bordas || {}, q = qtdP(p), nx = ps[i + 1], L = nx && !nx.tipo && nx.L && n(nx.w) && !lav && !sol && h >= 30, C = nx?.bordas || {};
    const banc = !sol && h >= 30 && a.tipo !== 'Escada' && a.tipo !== 'Fachada', d = MProj.novaPeca(L ? 'L' : banc ? (lav ? 'lavatorio' : 'bancada') : 'prateleira'); Object.assign(d, { nome: nomePc(p, i), A: w, p: h, qtd: q, frF: false, frE: false, frD: false, saia: 'nenhuma', bF: false, bE: false, bD: false }); d.cuba.tipo = 'nenhuma'; d.reb.on = false; d.cook.on = false;
    if (sol) { d.amb = 'soleira'; d.nome = p.desc || a.tipo; d.acabLados = [[], ['fr'], ['fr', 'fd']][+a.acb || 0]; out.push(d); continue; }
    const S = [B.fr, B.esq, B.dir, B.fd, ...(L ? [C.fr, C.esq, C.dir] : [])].find(b => b?.t === 'sainha'), F = [B.fd, B.esq, B.dir, B.fr, ...(L ? [C.fd, C.dir, C.esq] : [])].find(b => b?.t === 'frontao'), sS = !out.length && Object.keys(SA).find(k => a.sf?.[k]), sF = !out.length && ['frontao', 'frontaoC'].find(k => a.sf?.[k]);
    if (S) Object.assign(d, { saia: SA[S.s] || 'reta', saiaAlt: n(S.a) || 4, bF: B.fr?.t === 'sainha', bE: B.esq?.t === 'sainha', bD: (L ? [C.esq, C.dir].some(b => b?.t === 'sainha') : B.dir?.t === 'sainha') }); else if (sS) Object.assign(d, { saia: SA[sS], saiaAlt: n(a.sf[sS].alt) || 4, bF: true });
    if (banc) { if (F) Object.assign(d, { fr: n(F.a) || 10, frT: F.s === 'frontaoC' ? 'chanfrado' : 'reto', frF: B.fd?.t === 'frontao', frE: B.esq?.t === 'frontao', frD: L ? [C.fd, C.dir].some(b => b?.t === 'frontao') : B.dir?.t === 'frontao' }); else if (sF) Object.assign(d, { fr: n(a.sf[sF].alt) || 10, frT: sF === 'frontaoC' ? 'chanfrado' : 'reto', frF: true }); }
    if (L) { Object.assign(d, { B: n(nx.w), Bv: 2, pB: n(nx.h) && Math.abs(n(nx.h) - h) > .1 ? n(nx.h) : '' }); i++; }
    if (banc && !pia) { const c = a.cubas?.[0], x = c && item(c.id); if (x || sv.cuba) { Object.assign(d.cuba, { ref: 'esq', x: '', w: lav ? 45 : 56, h: lav ? 30 : 34, tipo: 'retangular', inst: 'embutida' }, x ? cubaD(x, lav) : {}, c?.dele ? { dele: true } : {}); d.torn = String(Math.min(3, +sv.torneira || 0)); pia = true; } if (!lav) { if (sv.americano || sv.molhada) d.reb = { ...d.reb, on: true, tipo: sv.molhada ? 'normal' : 'americano' }; if (sv.cooktop) { d.cook = { ...d.cook, on: true }; if (d.cuba.tipo !== 'nenhuma' && w >= 180) d.cuba.x = Math.round(w * .7); } } pia = true; }
    out.push(d);
  }
  return out;
}
export const obsBordas = a => [((a.pecas || []).some(p => !p.tipo) && (a.cubas?.length || ['cooktop', 'americano', 'molhada'].some(k => +a.sv?.[k]))) ? 'ATENÇÃO: o lugar da cuba, do cooktop e do rebaixo neste desenho é sugestão. Confirmar na medição antes de cortar.' : '', ...(a.pecas || []).map((p, i) => p.tipo || !bordasDe(p).length ? '' : `${nomePc(p, i)}: ${descPc(p)}.`)].filter(Boolean).join('\n');
