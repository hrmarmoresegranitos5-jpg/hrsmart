// HR Smart · Sexta-feira — acha o nome certo mesmo quando o celular escreve errado o que ouviu.
// O microfone troca nome próprio por palavra parecida ("Hugo" vira "Uber" ou "Diogo"): aqui se compara o SOM em português, não a letra.
const limpo = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// como a palavra soa: h mudo, ch=x, lh=li, ss/ç/z, qu/c=k, o e e fracos no fim, r final que ninguém fala
export function som(p) {
  let t = limpo(p).replace(/ /g, '');
  t = t.replace(/ph/g, 'f').replace(/ch|sh/g, 'x').replace(/lh/g, 'li').replace(/nh/g, 'ni').replace(/th/g, 't').replace(/h/g, '').replace(/y/g, 'i').replace(/w/g, 'u')
    .replace(/qu(?=[ei])/g, 'k').replace(/q/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/ck/g, 'k').replace(/sc(?=[ei])|ss|c(?=[ei])/g, 's').replace(/c/g, 'k')
    .replace(/(.)\1+/g, '$1').replace(/o$/, 'u').replace(/os$/, 'us').replace(/e$/, 'i').replace(/es$/, 'is').replace(/([aeiou])r$/, '$1').replace(/m$/, 'n').replace(/l$/, 'u');
  return t;
}
const VOG = 'aeiou', PERTO = ['pb', 'td', 'kg', 'fv', 'sz', 'xj', 'mn', 'lr', 'bg', 'bv', 'zj', 'dg'], VPERTO = ['ou', 'ei', 'ao', 'ae'];
const tem = (l, a, b) => l.includes(a + b) || l.includes(b + a);
const troca = (a, b) => a === b ? 0 : VOG.includes(a) && VOG.includes(b) ? (tem(VPERTO, a, b) ? .3 : .5) : VOG.includes(a) || VOG.includes(b) ? 1 : tem(PERTO, a, b) ? .45 : .9;
const some = c => VOG.includes(c) ? .5 : /[rs]/.test(c) ? .6 : .85;
export function parecido(a, b) { // 0 a 1
  a = som(a); b = som(b); if (!a || !b) return 0; if (a === b) return 1;
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) d[i][0] = d[i - 1][0] + some(a[i - 1]);
  for (let j = 1; j <= n; j++) d[0][j] = d[0][j - 1] + some(b[j - 1]);
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + some(a[i - 1]), d[i][j - 1] + some(b[j - 1]), d[i - 1][j - 1] + troca(a[i - 1], b[j - 1]));
  return Math.max(0, 1 - d[m][n] / Math.max(m, n));
}
// palavras que todo nome de loja tem: sozinhas não dizem de quem se fala
const COMUM = new Set('loja lojas barbearia salao studio estudio atelie padaria mercado mercadinho mercearia store shop cell celular celulares restaurante churrascaria lanchonete bar clinica dr dra seu dona cliente empresa sistema de da do das dos e a o as os na no em para pra pro com'.split(' '));
const partes = s => limpo(s).split(' ').filter(p => p.length > 1 || /\d/.test(p));
// nota de 0 a 1 do que foi falado contra um nome (empresa ou dono)
export function nota(falado, nome) {
  const f = limpo(falado), n = limpo(nome); if (!f || !n) return 0; if (f === n) return 1;
  const pf = partes(f), pn = partes(n), forte = pf.filter(p => !COMUM.has(p)), usa = forte.length ? forte : pf; if (!usa.length || !pn.length) return 0;
  const alvo = forte.length ? pn.filter(p => !COMUM.has(p)) : pn;
  let t = 0; for (const p of usa) t += Math.max(0, ...alvo.map(x => p === x ? 1 : p.length >= 4 && x.startsWith(p) ? .95 : parecido(p, x) * (Math.min(p.length, x.length) < 3 ? .8 : 1)));
  let v = t / usa.length; if (!forte.length) v *= .75;   // só "barbearia": serve se tiver uma só
  return Math.max(Math.min(v, .99), parecido(f, n) * .98);
}
// lista: [{ id, nomes: [...] }] → do mais parecido para o menos
export function ordenar(falado, lista) {
  return lista.map(x => ({ x, n: Math.max(0, ...x.nomes.filter(Boolean).map(k => nota(falado, k))) })).sort((a, b) => b.n - a.n);
}
export const CERTO = .9, PROVAVEL = .6;
