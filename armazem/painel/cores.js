/* ============================================================
   cores.js — banco de cores de moda (nome em português → tom).
   O MESMO arquivo fica em painel/cores.js e loja/cores.js: mudou um, copie para o outro.

   corHex(nome, salvas) devolve o tom de qualquer nome:
     1. cor que a loja salvou à mão (settings.colorHex: { "verde_xyz": "#123456" })
     2. nome do banco abaixo (o nome mais comprido que caber ganha: "verde militar" antes de "verde")
     3. dedução: cor base + jeito ("rosa queimado", "azul bem claro", "verde neon", "bege escuro")
   Se nada servir, devolve '' (aí o painel pede para escolher o tom).
   ============================================================ */
export const CORES = [
  // brancos e off
  ['Branco', '#ffffff'], ['Branco gelo', '#eef1f3'], ['Branco neve', '#fbfbfb'], ['Branco óptico', '#fdfefe'], ['Off white', '#f3ede0'], ['Gelo', '#e8edf0'],
  ['Marfim', '#f4edd8'], ['Pérola', '#efe9dc'], ['Creme', '#f6ecd2'], ['Baunilha', '#f3e5ab'], ['Cru', '#eee4cc'], ['Natural', '#e9dfc8'], ['Linho', '#e6dccb'], ['Algodão', '#f2eee6'],
  // pretos e cinzas
  ['Preto', '#1a1a1a'], ['Preto ônix', '#0f0f10'], ['Preto fosco', '#232323'], ['Grafite', '#43464b'], ['Chumbo', '#3f4348'], ['Cinza chumbo', '#3f4348'], ['Carvão', '#36383b'], ['Cinza carvão', '#36383b'],
  ['Cinza escuro', '#555a5f'], ['Cinza', '#8e9196'], ['Cinza médio', '#8e9196'], ['Cinza mescla', '#9ea2a6'], ['Mescla', '#a7aaad'], ['Mescla escuro', '#5f6266'], ['Mescla claro', '#c4c6c8'],
  ['Cinza claro', '#c7c9cc'], ['Cinza gelo', '#e3e7ea'], ['Cinza pérola', '#d5d3cf'], ['Cinza rato', '#7d7a73'], ['Cinza azulado', '#7c8a99'], ['Cinza esverdeado', '#85907f'], ['Prata', '#c0c0c0'], ['Platina', '#d9d9d6'], ['Aço', '#7b8389'], ['Fumê', '#5b5a57'],
  // azuis
  ['Azul marinho', '#1f2a44'], ['Marinho', '#1f2a44'], ['Azul noite', '#18203a'], ['Azul escuro', '#1b2f5c'], ['Azul petróleo', '#1d4e5f'], ['Petróleo', '#1d4e5f'], ['Azul índigo', '#2e3a87'], ['Índigo', '#2e3a87'],
  ['Azul royal', '#2848b0'], ['Azul bic', '#1f3fb3'], ['Azul cobalto', '#0047ab'], ['Cobalto', '#0047ab'], ['Azul klein', '#002fa7'], ['Azul elétrico', '#1f5bff'], ['Azul França', '#3b6fc9'], ['Azul', '#3b6fb6'], ['Azul médio', '#3b6fb6'],
  ['Azul jeans', '#4a6fa5'], ['Azul denim', '#3f5f8a'], ['Azul aço', '#4f6d8a'], ['Azul acinzentado', '#6b7f99'], ['Azul ardósia', '#5a6f86'], ['Azul porcelana', '#6f93b8'], ['Azul serenity', '#92a8d1'], ['Azul hortênsia', '#8fa8d8'],
  ['Azul celeste', '#8cc4ec'], ['Azul céu', '#8cc4ec'], ['Azul piscina', '#3fc1d6'], ['Azul claro', '#a9cdf0'], ['Azul bebê', '#cfe3f7'], ['Azul pastel', '#c3d8ef'], ['Azul gelo', '#dce9f2'], ['Azul tiffany', '#81d8d0'], ['Tiffany', '#81d8d0'],
  ['Azul turquesa', '#2fb5b0'], ['Turquesa', '#2fb5b0'], ['Azul caribe', '#00a3b4'], ['Azul cerúleo', '#2a7fb8'], ['Azul safira', '#0f52ba'], ['Safira', '#0f52ba'], ['Azul oceano', '#1b6f8f'], ['Azul pavão', '#005f6a'], ['Azul lavanda', '#a3a9d9'],
  ['Jeans escuro', '#2f4566'], ['Jeans', '#4a6fa5'], ['Jeans médio', '#4a6fa5'], ['Jeans claro', '#8fa9cc'], ['Jeans black', '#2b2d31'], ['Jeans delavê', '#9db3cf'], ['Delavê', '#9db3cf'], ['Ciano', '#20b8d8'],
  // verdes
  ['Verde militar', '#4f5b33'], ['Verde exército', '#4b5320'], ['Verde musgo', '#5a6232'], ['Musgo', '#5a6232'], ['Verde oliva', '#6b7a3a'], ['Oliva', '#6b7a3a'], ['Verde garrafa', '#1e4d2b'], ['Verde inglês', '#1f4a36'],
  ['Verde escuro', '#24462f'], ['Verde floresta', '#228b3c'], ['Verde pinheiro', '#2a5d45'], ['Verde bandeira', '#0f8a3c'], ['Verde esmeralda', '#0b7a55'], ['Esmeralda', '#0b7a55'], ['Verde jade', '#00a36c'], ['Jade', '#00a36c'],
  ['Verde', '#3f8f5b'], ['Verde médio', '#3f8f5b'], ['Verde folha', '#4a9a3a'], ['Verde grama', '#5aa832'], ['Verde maçã', '#8dc63f'], ['Verde limão', '#9bd13a'], ['Verde lima', '#b9d83a'], ['Verde neon', '#39ff14'], ['Verde pistache', '#b5c97a'], ['Pistache', '#b5c97a'],
  ['Verde sálvia', '#9caf88'], ['Sálvia', '#9caf88'], ['Verde eucalipto', '#7ea38f'], ['Verde seco', '#8a8d5e'], ['Verde cáqui', '#7d7f4f'], ['Verde claro', '#8fcf9f'], ['Verde menta', '#a8e0c5'], ['Menta', '#a8e0c5'], ['Verde água', '#9fd8cb'],
  ['Verde tiffany', '#81d8d0'], ['Verde petróleo', '#1f5c5a'], ['Verde azulado', '#2e8b85'], ['Verde pastel', '#c1e1c1'], ['Verde abacate', '#7b8c3c'],
  // beges, caquis e terrosos
  ['Bege', '#d8c3a5'], ['Bege claro', '#e8dac3'], ['Bege escuro', '#b9a07c'], ['Areia', '#e0cfae'], ['Caqui', '#b5a27a'], ['Cáqui', '#b5a27a'], ['Khaki', '#b5a27a'], ['Kaki', '#b5a27a'], ['Fendi', '#a79c8e'],
  ['Amêndoa', '#d9c3a1'], ['Nude', '#e3c1a6'], ['Champagne', '#ead9b8'], ['Champanhe', '#ead9b8'], ['Palha', '#e4d5a7'], ['Trigo', '#e2cfa0'], ['Taupe', '#8b7d6b'], ['Greige', '#b5ab9c'], ['Avelã', '#a17a50'], ['Cappuccino', '#a58a6f'],
  ['Mocha', '#7d5a44'], ['Moca', '#7d5a44'], ['Camel', '#b98b57'], ['Conhaque', '#9a5b2e'], ['Caramelo', '#b87333'], ['Mel', '#c88a2e'], ['Whisky', '#a8682a'], ['Canela', '#a0582c'], ['Cobre', '#b46a3c'], ['Bronze', '#9c6b30'],
  ['Café', '#4b3226'], ['Café com leite', '#a07c5a'], ['Tabaco', '#6e4a2e'], ['Castanho', '#6a4128'], ['Chocolate', '#4e2f1f'], ['Marrom', '#7a4b2a'], ['Marrom escuro', '#4a2e1f'], ['Marrom claro', '#a67b5b'], ['Tijolo', '#9c4a2f'],
  ['Terracota', '#b9573a'], ['Telha', '#b5523b'], ['Ferrugem', '#a3441f'], ['Cobre queimado', '#8f4a2a'], ['Argila', '#b07a5a'], ['Mostarda escuro', '#a77d12'],
  // vermelhos e vinhos
  ['Vermelho', '#c62828'], ['Vermelho escuro', '#8b1a1a'], ['Vermelho sangue', '#8a0303'], ['Vermelho cereja', '#b0122c'], ['Cereja', '#b0122c'], ['Vermelho ferrari', '#d40000'], ['Vermelho tomate', '#e0452b'], ['Carmim', '#a1001f'], ['Escarlate', '#d0202a'], ['Rubi', '#9b111e'],
  ['Vinho', '#6d1a2b'], ['Bordô', '#6b1e2e'], ['Bordo', '#6b1e2e'], ['Borgonha', '#6a1a2a'], ['Marsala', '#8a3a3f'], ['Grená', '#7a1f2b'], ['Ameixa', '#5b2a48'], ['Berinjela', '#4a2240'], ['Uva', '#5e2a5e'],
  // rosas e corais
  ['Rosa', '#f0a8bd'], ['Rosa bebê', '#f4c9d4'], ['Rosa claro', '#f4c9d4'], ['Rosa pastel', '#f6d1da'], ['Rosa chá', '#e8b9a8'], ['Rosa nude', '#e7bcae'], ['Rosa quartzo', '#f2c4c9'], ['Rosa antigo', '#c48b95'], ['Rosa seco', '#c99a9a'],
  ['Rosa queimado', '#b5737b'], ['Rosa millennial', '#efc3b8'], ['Rosa chiclete', '#ff69b4'], ['Rosa choque', '#ff1f8e'], ['Pink', '#e83e8c'], ['Magenta', '#c2185b'], ['Fúcsia', '#c2185b'], ['Fucsia', '#c2185b'], ['Rosa escuro', '#c2577a'],
  ['Salmão', '#f4a58a'], ['Pêssego', '#f6b89a'], ['Coral', '#f2765f'], ['Goiaba', '#e5707e'], ['Melancia', '#f05a6a'], ['Blush', '#e8b4b0'],
  // laranjas e amarelos
  ['Laranja', '#f08a24'], ['Laranja queimado', '#cc5500'], ['Abóbora', '#e07a1f'], ['Tangerina', '#f28500'], ['Laranja neon', '#ff6a00'], ['Damasco', '#f3a96b'],
  ['Amarelo', '#f6d54a'], ['Amarelo canário', '#ffe135'], ['Amarelo claro', '#f8e58c'], ['Amarelo bebê', '#fbf0b3'], ['Amarelo pastel', '#f9eeb0'], ['Amarelo ouro', '#e8b21f'], ['Amarelo queimado', '#d39b2a'], ['Amarelo neon', '#e6ff00'],
  ['Mostarda', '#d4a017'], ['Ocre', '#c8902a'], ['Açafrão', '#f4a300'], ['Gema', '#f6c445'], ['Limão siciliano', '#f2e46b'], ['Dourado', '#c9a24a'], ['Ouro', '#c9a24a'], ['Ouro velho', '#a6843a'],
  // roxos e lilases
  ['Roxo', '#7b4fa3'], ['Roxo escuro', '#4b2a6b'], ['Púrpura', '#6a1b7a'], ['Violeta', '#7f3fbf'], ['Lilás', '#b79fd1'], ['Lilas', '#b79fd1'], ['Lavanda', '#c4b3e0'], ['Orquídea', '#b065b0'], ['Malva', '#b784a7'],
  ['Uva escuro', '#3f1e47'], ['Beringela', '#4a2240'], ['Roxo pastel', '#d4c4ea'], ['Ametista', '#8e5fb0'],
  // estampas e metais (bolinha aproximada)
  ['Xadrez', 'linear-gradient(135deg,#6b1e2e 0 25%,#1f2a44 0 50%,#6b1e2e 0 75%,#1f2a44 0)'], ['Listrado', 'repeating-linear-gradient(90deg,#1f2a44 0 3px,#f3ede0 3px 6px)'],
  ['Estampado', 'linear-gradient(135deg,#c62828,#f6d54a,#3f8f5b,#3b6fb6)'], ['Colorido', 'linear-gradient(135deg,#c62828,#f6d54a,#3f8f5b,#3b6fb6)'], ['Multicolor', 'linear-gradient(135deg,#c62828,#f6d54a,#3f8f5b,#3b6fb6)'],
  ['Camuflado', 'linear-gradient(135deg,#4f5b33 0 30%,#8a7a52 0 55%,#2f3320 0 75%,#6b7a3a 0)'], ['Animal print', 'radial-gradient(circle at 30% 30%,#3a2a1a 0 18%,transparent 19%),#c8a46a'], ['Oncinha', 'radial-gradient(circle at 30% 30%,#3a2a1a 0 18%,transparent 19%),#c8a46a'],
  ['Tie dye', 'linear-gradient(135deg,#e83e8c,#8cc4ec,#f6d54a)'], ['Degradê', 'linear-gradient(135deg,#1f2a44,#a9cdf0)'], ['Metalizado', 'linear-gradient(135deg,#8d9196,#e6e8ea,#8d9196)'], ['Furta-cor', 'linear-gradient(135deg,#7f3fbf,#2fb5b0,#f6d54a)']
];

// famílias: escrever "verde" mostra todos os nomes que começam com Verde + os parentes da lista
const EXTRA = {
  verde: ['Musgo', 'Oliva', 'Esmeralda', 'Jade', 'Menta', 'Sálvia', 'Pistache'],
  azul: ['Marinho', 'Petróleo', 'Índigo', 'Cobalto', 'Turquesa', 'Tiffany', 'Safira', 'Jeans', 'Ciano'],
  cinza: ['Grafite', 'Chumbo', 'Carvão', 'Mescla', 'Prata', 'Platina', 'Aço', 'Fumê', 'Gelo'],
  marrom: ['Café', 'Chocolate', 'Castanho', 'Tabaco', 'Mocha', 'Avelã', 'Cappuccino', 'Camel', 'Caramelo', 'Conhaque', 'Canela', 'Cobre', 'Bronze', 'Tijolo', 'Terracota', 'Ferrugem'],
  bege: ['Areia', 'Caqui', 'Fendi', 'Amêndoa', 'Nude', 'Champagne', 'Palha', 'Trigo', 'Taupe', 'Greige', 'Linho', 'Cru', 'Creme', 'Off white'],
  vermelho: ['Vinho', 'Bordô', 'Marsala', 'Cereja', 'Carmim', 'Escarlate', 'Rubi', 'Grená', 'Telha', 'Coral'],
  vinho: ['Vinho', 'Bordô', 'Borgonha', 'Marsala', 'Grená', 'Ameixa', 'Berinjela', 'Uva'],
  rosa: ['Pink', 'Magenta', 'Fúcsia', 'Salmão', 'Pêssego', 'Coral', 'Goiaba', 'Blush'],
  roxo: ['Púrpura', 'Violeta', 'Lilás', 'Lavanda', 'Orquídea', 'Malva', 'Ametista', 'Ameixa', 'Berinjela', 'Uva'],
  amarelo: ['Mostarda', 'Ocre', 'Açafrão', 'Gema', 'Dourado', 'Ouro', 'Ouro velho', 'Limão siciliano'],
  laranja: ['Abóbora', 'Tangerina', 'Damasco', 'Coral', 'Salmão', 'Terracota', 'Ferrugem', 'Cobre'],
  branco: ['Off white', 'Gelo', 'Marfim', 'Pérola', 'Creme', 'Baunilha', 'Cru', 'Natural', 'Linho', 'Algodão'],
  preto: ['Grafite', 'Chumbo', 'Carvão', 'Jeans black'],
  jeans: ['Delavê', 'Azul jeans', 'Azul denim'],
  dourado: ['Ouro', 'Ouro velho', 'Bronze', 'Mostarda', 'Mel'],
  estampa: ['Xadrez', 'Listrado', 'Estampado', 'Camuflado', 'Animal print', 'Tie dye', 'Degradê']
};
const SIN = { azui: 'azul', azuis: 'azul', marron: 'marrom', marrons: 'marrom', marro: 'marrom', lilas: 'roxo', lilás: 'roxo', purpura: 'roxo', bordo: 'vinho', grafite: 'cinza', caqui: 'bege', khaki: 'bege', nude: 'bege', cafe: 'marrom', pink: 'rosa', estampado: 'estampa', estampas: 'estampa', ouro: 'dourado' };

export const normCor = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
const chave = s => normCor(s).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
const LISTA = CORES.map(([n, h]) => ({ n, h, k: normCor(n) })).sort((a, b) => b.k.length - a.k.length);
const EXATO = new Map(CORES.map(([n, h]) => [normCor(n), h]));

/* família de uma palavra: "verde" → lista de tons (nomes) */
export function familia(t) {
  const n0 = normCor(t), ach = f => { f = SIN[f] || f; const base = CORES.map(c => c[0]).filter(n => normCor(n).split(' ')[0] === f); return base.length > 1 || EXTRA[f] ? { f, base } : null; };
  const r = ach(n0) || ach(n0.replace(/s$/, '')) || ach(n0.replace(/is$/, 'l')) || ach(n0.replace(/ns$/, 'm'));
  if (!r) return null; const { f, base } = r;
  const extra = (EXTRA[f] || []).filter(n => !base.some(b => normCor(b) === normCor(n)));
  const vistos = new Set(); // sem repetir o mesmo tom com dois nomes (Azul céu = Azul celeste)
  return [...new Set([...base, ...extra])].filter(n => { const h = EXATO.get(normCor(n)); if (vistos.has(h)) return false; vistos.add(h); return true; });
}
/* todos os nomes do banco (para a busca: "chumbo" acha "Cinza chumbo") */
export const todosNomes = () => [...new Set(CORES.map(c => c[0]))];

// --- dedução por jeito ("rosa queimado", "azul bem claro")
const hx = h => { const m = /^#([0-9a-f]{6})$/i.exec(h); if (!m) return null; const v = parseInt(m[1], 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
const toHex = ([r, g, b]) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const cinzaDe = c => { const l = c[0] * .3 + c[1] * .59 + c[2] * .11; return [l, l, l]; };
const JEITOS = [
  [/\b(bem|super|muito) claro\b/, c => mix(c, [255, 255, 255], .6)], [/\b(bem|super|muito) escuro\b/, c => mix(c, [0, 0, 0], .55)],
  [/\b(claro|clarinho|light)\b/, c => mix(c, [255, 255, 255], .4)], [/\b(escuro|fechado|profundo|dark)\b/, c => mix(c, [0, 0, 0], .38)],
  [/\b(bebe|pastel|candy|suave)\b/, c => mix(c, [255, 255, 255], .62)], [/\b(queimado|seco|terroso|envelhecido|antigo|vintage)\b/, c => mix(mix(c, cinzaDe(c), .35), [60, 40, 30], .22)],
  [/\b(neon|fluor|fluorescente|vibrante|vivo|choque)\b/, c => { const m = Math.max(...c); return c.map(v => v === m ? 255 : v * .55); }],
  [/\b(acinzentado|mescla|mesclado|stone|estonado|lavado|desbotado)\b/, c => mix(c, [150, 152, 156], .45)], [/\b(fosco|opaco)\b/, c => mix(c, cinzaDe(c), .2)],
  [/\b(medio|médio)\b/, c => c]
];
function deduz(t) {
  const sem = t.replace(/\b(cor|tom|de|do|da)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const base = LISTA.find(x => (' ' + sem + ' ').includes(' ' + x.k + ' ') && /^#/.test(x.h));
  if (!base) return '';
  let c = hx(base.h), mudou = false; const resto = (' ' + sem + ' ').replace(' ' + base.k + ' ', ' ');
  for (const [re, fn] of JEITOS) if (re.test(resto)) { c = fn(c); mudou = true; }
  return mudou || resto.trim() === '' ? toHex(c) : base.h;
}

/* tom de um nome. salvas = settings.colorHex (cores escolhidas à mão na loja) */
export function corHex(nome, salvas) {
  const s = String(nome ?? ''), m = s.match(/#[0-9a-f]{6}\b/i); if (m) return m[0];
  const t = normCor(s); if (!t) return '';
  if (salvas && salvas[chave(s)]) return salvas[chave(s)];
  if (EXATO.has(t)) return EXATO.get(t);
  // duas cores juntas: "preto e branco", "azul com branco" → bolinha meio a meio
  const duas = t.split(/ (?:e|com|\/|\+) | ?\/ ?/);
  if (duas.length === 2) { const a = corHex(duas[0], salvas), b = corHex(duas[1], salvas); if (/^#/.test(a) && /^#/.test(b)) return `linear-gradient(135deg,${a} 50%,${b} 50%)`; }
  return deduz(t) || (LISTA.find(x => t.includes(x.k))?.h ?? '');
}
export const corConhecida = (nome, salvas) => !!corHex(nome, salvas);
export const chaveCor = chave;
