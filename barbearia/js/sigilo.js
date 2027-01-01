// sigilo.js: a IA do Google não fica sabendo quem é o cliente.
// O nome vira outro nome comum (não um código: assim ela responde do mesmo jeito de sempre) e o sistema desfaz na volta.
// Telefone, CPF, cartão e e-mail que o cliente escrever viram uma etiqueta.
const sa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const HOMEM = ['Heitor', 'Nilton', 'Everton'], MULHER = ['Celina', 'Jurema', 'Noeli'], RESTO = ['Moura', 'Lacerda', 'Peixoto', 'Valadares', 'Bulhoes', 'Camargo'];
// só para acertar "bem-vindo" e "bem-vinda"
const ELE_A = /^(luca|cau[a]|juca|josua|garcia|noa|jona|nicola|andrea|moura|silva|souza|costa)$/, ELA = /^(ingrid|raquel|beatriz|elen|ellen|isabel|izabel|liz|ruth|rute|ester|miriam|mirian|carmen|yasmin|iasmin|jasmin|suellen|suelen|evelyn|evelin|karen|caren|nicole|michele|michelle|daniele|danielle|gabriele|gabrielle|alice|cleide|ivone|simone|viviane|cristiane|eliane|rosane|luciene|marlene|solange|elizabete|elisabete|aline|jaqueline|caroline|emanuele|emily|emilly|stefany|stephany|thais|tais|lais|ines|agnes|rose|isis|iris)$/;
// palavras do dia a dia que também são nome: trocar estragaria a frase
const COMUM = /^(de|da|do|das|dos|dia|bom|boa|luz|paz|sol|rosa|flor|barba|corte|cabelo|hora|horas|tarde|noite|manha|hoje|amanha|pai|mae|filho|junior|neto|cliente|brasil|bahia|domingos|natal|segunda|terca|quarta|quinta|sexta|sabado|domingo|real|reais|santo|santa|sao|para|pra|com|sem|por|sim|nao|que|uma|mais|claro|branco|preto)$/;
const reg = w => new RegExp('(?<![\\p{L}\\p{N}])' + w + '(?![\\p{L}\\p{N}])', 'giu');
// "joao" acha "João" e o contrário
const AC = { a: 'aáàâã', e: 'eéê', i: 'ií', o: 'oóôõ', u: 'uúü', c: 'cç' }, solto = w => sa(w).split('').map(x => AC[x] ? `[${AC[x]}]` : x).join('');
const titulo = w => w[0].toUpperCase() + w.slice(1).toLowerCase();
const NUM = [[/[\w.+-]+@[\w-]+\.[\w.]+/g, 'e-mail'], [/(?<!\d)\d{3}\.?\d{3}\.?\d{3}-\d{2}(?!\d)/g, 'CPF'], [/(?<!\d)(?:\d{4}[ .-]?){3}\d{4}(?!\d)/g, 'cartão'], [/(?<!\d)(?:\+?55[ .-]?)?\(?\d{2}\)?[ .-]?9?[ .-]?\d{4}[ .-]?\d{4}(?!\d)/g, 'telefone'], [/(?<![\d:/])\d{11,16}(?![\d:/])/g, 'número']];

// nomes: o que se sabe do cliente. livres: barbeiros, serviços, produtos e a loja (esses nunca são trocados). textos: tudo que vai, para o nome inventado não bater com nada
export function sigilo({ nomes = [], livres = [], textos = [] } = {}) {
  const livre = new Set(livres.flatMap(x => sa(x).split(/[^a-z0-9]+/)).filter(Boolean)), tem = new Set(textos.flatMap(x => sa(x).split(/[^a-z0-9]+/)));
  const vai = new Map(), volta = new Map(), usa = l => l.find(f => !tem.has(sa(f)) && !volta.has(f));
  for (const n of nomes) String(n || '').split(/[^\p{L}']+/u).filter(Boolean).forEach((w, i) => {
    const k = sa(w).replace(/'/g, ''); if (k.length < 3 || vai.has(k) || livre.has(k) || COMUM.test(k)) return;
    const f = i ? usa(RESTO) : usa((k.endsWith('a') && !ELE_A.test(k)) || ELA.test(k) ? MULHER : HOMEM); if (!f) return;
    vai.set(k, [reg(solto(w.replace(/'/g, ''))), f]); volta.set(f, [reg(f), titulo(w)]);
  });
  const guard = [];
  const nome = t => { let r = String(t ?? ''); for (const [re, f] of vai.values()) r = r.replace(re, x => x.length > 1 && x === x.toUpperCase() ? f.toUpperCase() : f); return r; };
  const nums = t => { let r = String(t ?? ''); for (const [re, r0] of NUM) r = r.replace(re, x => { let i = guard.findIndex(g => g[1] === x); if (i < 0) i = guard.push([r0, x]) - 1; return `[${r0} ${i + 1}]`; }); return r; };
  return {
    cliente: t => nome(nums(t)), nome,
    // no texto das regras só estas duas linhas falam do cliente: o resto (barbeiros, serviços, preços) vai igualzinho
    regras: t => String(t).replace(/^(Cliente: |Rascunho do agendamento até agora: ).*$/gm, l => nome(nums(l))),
    volta: t => { let r = String(t ?? ''); for (const [re, w] of volta.values()) r = r.replace(re, x => x === x.toUpperCase() ? w.toUpperCase() : w); return r.replace(/\[(?:e-mail|CPF|cartão|telefone|número) (\d+)\]/g, (x, i) => guard[i - 1]?.[1] ?? x); },
    trocou: vai.size
  };
}
