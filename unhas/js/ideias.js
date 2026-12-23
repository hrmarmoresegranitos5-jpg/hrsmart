// Ideias da internet: fotos do Pexels (licença livre para uso comercial), conferidas uma a uma. A imagem vem direto de lá; aqui só fica o número, o nome e o autor.
export const TIPOS = [['frances', 'Francesinha'], ['nude', 'Nude'], ['verm', 'Vermelho'], ['rosa', 'Rosa'], ['cor', 'Coloridas'], ['deco', 'Decoradas'], ['brilho', 'Brilho']];
export const IDEIAS = [
  [34997575, 'Francesinha quadrada', 'frances', 'svliiim'], [35491156, 'Nude com flor e brilho', 'nude deco', 'jaki-kari-jelevi'], [17010955, 'Vermelho clássico', 'verm', 'andreamostiphotography'], [17471377, 'Francesinha com flores', 'frances rosa deco', 'abolfazl-zarghami'],
  [34835304, 'Oncinha com preto', 'deco', 'svliiim'], [31206346, 'Pink vibrante', 'rosa cor', 'thalittlemarc'], [10632142, 'Dourado com glitter', 'brilho', 'pexels-user'], [34941685, 'Nude rosado', 'nude', 'elena_-sher'],
  [15491630, 'Branca com corações', 'deco', 'linda-markaj'], [34971940, 'Azul-turquesa', 'cor', 'svliiim'], [17280274, 'Nude com glitter', 'nude brilho', 'papaz'], [34871553, 'Vermelho com ondas brancas', 'verm deco', 'svliiim'],
  [13038494, 'Francesinha delicada', 'frances', 'roman'], [20758448, 'Rosa cintilante', 'rosa brilho', 'estoymhrb'], [10944916, 'Roxo com brilho', 'cor brilho', 'mimfathi'], [41062014, 'Branco leitoso', 'nude', 'casa-rio-beauty-salon'],
  [18730147, 'Preto e branco com apliques', 'deco', 'honggyu-kim'], [34835283, 'Rosa degradê com glitter', 'rosa brilho', 'svliiim'], [7066298, 'Coloridas com bolinhas', 'cor deco', 'locrifa'], [3557600, 'Natural com pontinhos', 'nude deco', 'kpaukshtite'],
  [34997574, 'Francesinha longa', 'frances', 'svliiim'], [34885842, 'Rosa com flores', 'rosa deco', 'svliiim'], [34871614, 'Vermelho com desenho branco', 'verm deco', 'svliiim'], [28712961, 'Nude longo com pedraria', 'nude brilho', 'sebastian-balog'],
  [39919261, 'Francesinha curta', 'frances nude', 'dulce-panebra'], [6941115, 'Nude acinzentado', 'nude', 'cottonbro'],
].map(([id, nome, t, autor]) => ({ id: String(id), nome, t: t.split(' '), autor }));
export const fotoIdeia = (id, w = 420) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
export const ideiasDe = l => (l.ramo || 'unhas') === 'unhas' && l.ideias !== false ? IDEIAS.filter(i => !(l.ideiasFora || []).includes(i.id)) : [];
// O modelo vai escrito na observação do pedido, para o painel achar a foto de volta
export const escreveRef = r => !r ? '' : r.t === 'web' ? `Modelo da internet: ${r.nome} (nº ${r.id}).` : r.t === 'gal' ? `Modelo do catálogo: ${r.nome} (nº ${r.id}).` : 'Modelo: foto da cliente.';
export const leRef = obs => { const m = String(obs || '').match(/^Modelo (da internet|do catálogo): (.{1,70}?) \(nº ([\w-]+)\)\. ?/); if (m) return { t: m[1] === 'da internet' ? 'web' : 'gal', nome: m[2], id: m[3], resto: obs.slice(m[0].length) }; return /^Modelo: foto da cliente\. ?/.test(obs || '') ? { t: 'foto', nome: 'Foto da cliente', resto: obs.replace(/^Modelo: foto da cliente\. ?/, '') } : null; };
