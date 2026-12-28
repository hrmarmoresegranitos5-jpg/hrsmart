// Leitor de pedidos: transforma a mensagem do WhatsApp ("2 arroz, meio quilo de carne moída e 3 coca") em itens do cadastro.
// Não usa IA: roda no aparelho, sem custo e sem internet. O que não tem certeza vira dúvida para a pessoa escolher, nunca chute.
export const semAcento = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, quinze: 15, vinte: 20, trinta: 30 };
const PARA = new Set('pode ser vai so mesmo desse dessa deste daquele daquela esse essa aquele aquela moca moco amiga amigo querida meu minha de do da dos das o a os as um uma uns umas com pra para por favor pfv pf e me mim marca marcas prefiro prefere manda mande mandar quero queria gostaria preciso ver tambem mais ai la bom boa dia tarde noite oi ola opa pacote pacotes pct pacotinho pacotinhos lata latas latinha latinhas garrafa garrafas caixa caixas cx saco sacos unidade unidades und un fardo fardos bandeja bandejas litro litros lt kg kilo quilo quilos kilos g gr grama gramas pedido compra lista favor so apenas tem vc voce voces'.split(' '));
const raiz = w => w.length > 4 && w.endsWith('oes') ? w.slice(0, -3) + 'ao' : w.length > 4 && w.endsWith('aes') ? w.slice(0, -3) + 'ao' : w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w;
export const palavras = s => semAcento(s).replace(/\barros\b/g, 'arroz').replace(/(\d)\s*(kg|g|ml|l|lt|un)\b/g, '$1$2').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !PARA.has(w)).map(raiz);
function perto(a, b) { // um erro de digitação em palavra de 5 letras ou mais
  if (a === b) return true; if (a === 'centro' || b === 'centro' || /^barat[ao]$/.test(a) || /^barat[ao]$/.test(b)) return false; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++; const ra = a.slice(i), rb = b.slice(i);
  return ra.slice(1) === rb.slice(1) || ra === rb.slice(1) || ra.slice(1) === rb || (ra.length > 1 && ra[0] === rb[1] && ra[1] === rb[0] && ra.slice(2) === rb.slice(2));
}
// Marcas comuns no Nordeste: servem para achar a marca dentro do nome ("ARROZ FAZENDA T1 5KG") e para saber quando o cliente pede uma que a loja não tem.
// A marca de cada produto é a do cadastro (p.marca); esta lista só ajuda quando o campo está vazio.
export const MARCAS = 'Fazenda|Tio João|Tio Jorge|Tio Urbano|Camil|Prato Fino|Urbano|Blue Ville|Maratá|Santa Clara|São Braz|Pilão|Melitta|3 Corações|Três Corações|Nescafé|Kicaldo|Kimimo|Soya|Liza|Concórdia|Vitarella|Brandini|Fortaleza|Adria|Renata|Petybon|Imperador|União|Guarani|Coringa|Vitamilho|Nordestino|Itambé|Piracanjuba|Italac|Betânia|Alimba|Camponesa|Ninho|Parmalat|Danone|Nestlé|Qualy|Delícia|Primor|Deline|Claybom|Fugini|Pomarola|Heinz|Tambaú|Elefante|Hellmanns|Sadia|Perdigão|Seara|Friboi|Aurora|Swift|Treloso|Marilan|Piraquê|Bauducco|Ypê|Omo|Tixan|Brilhante|Surf|Bombril|Limpol|Minuano|Assolan|Colgate|Sorriso|Close Up|Oral B|Palmolive|Protex|Lux|Dove|Nivea|Neve|Pampers|Huggies|Babysec|Seda|Clear|Pantene|Coca-Cola|Fanta|Sprite|Pepsi|Kuat|Antarctica|Indaiá|Skol|Brahma|Itaipava|Heineken|Spaten|Corona|Devassa|Schin'.split('|');
const plano = s => ' ' + semAcento(s).replace(/\barros\b/g, 'arroz').replace(/[^a-z0-9]+/g, ' ').trim() + ' ', LM = MARCAS.map(m => [m, plano(m)]).sort((a, b) => b[1].length - a[1].length), jaVi = new Map();
export function marcaEm(t) { // marca conhecida escrita no texto, com até um erro de digitação ("café marrata")
  const s = plano(t), m = LM.find(x => s.includes(x[1])); if (m) return m[0]; const w = s.trim().split(' '); return (LM.find(x => { const a = x[1].trim(); return !a.includes(' ') && a.length > 5 && w.some(y => perto(y, a)); }) || [''])[0];
}
export function marcaDe(p) { if (p.marca != null) return p.marca; let m = jaVi.get(p.nome); if (m == null) { const s = plano(p.nome); m = (LM.find(x => s.includes(x[1])) || [''])[0]; if (jaVi.size > 9000) jaVi.clear(); jaVi.set(p.nome, m); } return m; }
export const mesmaMarca = (a, b) => plano(a) === plano(b);
export const semMarcaNoTexto = (t, m) => { const w = plano(m).trim().split(' '); return semAcento(t).replace(/\barros\b/g, 'arroz').split(/\s+/).filter(x => !w.some(y => perto(x.replace(/[^a-z0-9]/g, ''), y))).join(' ').replace(/\b(da|de|do|marca)\s*$/, ''); };
// tamanho do pacote em gramas ou ml, para comparar 5kg com 5kg
export const tamanho = p => { const m = semAcento(p.nome).match(/(\d+(?:[.,]\d+)?)\s*(kg|g|ml|l)\b/); return m ? parseFloat(m[1].replace(',', '.')) * (/^(kg|l)$/.test(m[2]) ? 1000 : 1) : 0; };
const guardado = new WeakMap();
const ficha = p => { const k = p.nome + '|' + (p.ap || '') + '|' + (p.marca || ''); let f = guardado.get(p); if (!f || f.k !== k) { f = { k, n: palavras(p.nome + (p.marca && !plano(p.nome).includes(plano(p.marca)) ? ' ' + p.marca : '')), a: String(p.ap || '').split(',').map(palavras).filter(x => x.length) }; guardado.set(p, f); } return f; };
export function procura(txt, prods, max = 6) {
  const q = palavras(txt); if (!q.length) return []; const L = [];
  for (const p of prods) {
    if (p.off) continue; const f = ficha(p); let pts = 0, acha = 0; const todas = f.n.concat(...f.a);
    for (const w of q) { if (f.n.some(x => perto(w, x))) { acha++; pts += 2; } else if (todas.some(x => perto(w, x))) { acha++; pts += 1.8; } else if (/^\d+$/.test(w) ? todas.some(x => new RegExp('^' + w + '(kg|g|ml|l)$').test(x)) : w.length > 2 && todas.some(x => x.startsWith(w))) { acha++; pts += 1.2; } }
    if (!acha) continue; const cobre = acha / q.length, inicio = perto(q[0], f.n[0]) ? .6 : 0, exato = (f.n.length === q.length && acha === q.length) || f.a.some(a => a.length === q.length && a.every((w, i) => perto(w, q[i]))) ? 1.5 : 0;
    L.push({ p, cobre, pts: pts * cobre + inicio + exato - f.n.length * .04 - (p.falta ? .3 : 0) + (p.pri ? .06 : 0) });
  }
  return L.sort((a, b) => b.pts - a.pts || a.p.nome.localeCompare(b.p.nome)).slice(0, max);
}
const RUIDO = /^((oi+|ola|opa|bom dia|boa tarde|boa noite|moca|moco|amig[oa]|querid[oa])(\s+(moca|moco|amig[oa]|querid[oa]|bom dia|boa tarde|boa noite|tudo bem))+|oi+|ola|opa|bom dia|boa tarde|boa noite|tudo bem|td bem|blz|obrigad[oa]|obg|valeu|por favor|quero fazer (um|uma) (pedido|compra)|segue (a )?(lista|pedido)|minha lista|lista|e so|so isso|e so isso|pode mandar|entrega ai|manda ai|quanto deu|quanto fica|aqui e .{2,30}|sou (a|o) .{2,30})[\s!?.,]*$/;
const LIMPA = /^(moca|moco|amig[oa]|querid[oa]|oi+|ola|opa|bom dia|boa tarde|boa noite|tudo bem|por favor|e|ai|(eu )?(quero|queria|gostaria de|preciso de|vou querer|me ve|ve|(me |pode me )(mande|traga|traz|bote|bota|separe|separa|coloque|arrume|veja|de)|anota|anote|manda|mande|me manda|manda pra mim|pode mandar|separa|separe|traz|traga|bota|coloca|coloque|acrescenta|adiciona|inclui|poe|mais|tambem)( pra mim| para mim| ai)?)[\s!.,:]+/;
export function quantidade(t) {
  let s = semAcento(t).trim(), q = null, un = '', reais = null, m;
  if ((m = s.match(/(?:r\$\s*)?(\d+(?:[.,]\d{1,2})?)\s*(?:reais|real|conto)\b(?:\s+de)?/)) || (m = s.match(/r\$\s*(\d+(?:[.,]\d{1,2})?)(?:\s+de)?/))) { reais = Math.round(parseFloat(m[1].replace(',', '.')) * 100); return { reais, resto: s.replace(m[0], ' ') }; }
  const tira = (r, f) => { const k = s.match(r); if (!k) return false; f(k); s = s.replace(k[0], ' '); return true; };
  // peso só conta como quantidade quando vem no começo: "2kg de tomate". Em "arroz 5kg" o 5kg é o tamanho do pacote.
  tira(/^(\d+)\s*(?:e meio|e 1\/2)\s*(?:kg|kilos?|quilos?)\b/, k => { q = +k[1] + .5; un = 'kg'; }) || tira(/^(\d+)\s*(?:kg|kilos?|quilos?) e (?:meio|meia)\b/, k => { q = +k[1] + .5; un = 'kg'; }) || tira(/^(?:(um|uma|1)\s+)?(?:kg|kilo|quilo) e (?:meio|meia)\b/, () => { q = 1.5; un = 'kg'; })
    || tira(/^(?:meio|1\/2|meia)\s*(?:kg|kilo|quilo)\b/, () => { q = .5; un = 'kg'; }) || tira(/^(\d+(?:[.,]\d+)?)\s*(?:kg|kilos?|quilos?)\b/, k => { q = parseFloat(k[1].replace(',', '.')); un = 'kg'; })
    || tira(/^(\d+)\s*(?:g|gr|gramas?)\b/, k => { q = +k[1] / 1000; un = 'kg'; }) || tira(/^(?:meia duzia)\b/, () => { q = 6; }) || tira(/^(?:(\d+|uma|duas|tres)\s+)?duzias?\b/, k => { q = 12 * (NUM[k[1]] || +k[1] || 1); })
    || tira(/^(\d+)\s*(?:x|un|und|unid\w*)?\b(?![.,]\d)/, k => { q = +k[1]; }) || tira(new RegExp('^(' + Object.keys(NUM).join('|') + ')\\b'), k => { q = NUM[k[1]]; })
    || tira(/\s(?:x\s*(\d+)|(\d+)\s*(?:x|un|und|unid\w*))$/, k => { q = +(k[1] || k[2]); });
  if (q && !un) tira(/^\s*(?:kg|kilos?|quilos?)\b/, () => { un = 'kg'; });
  return { q, un, resto: s };
}
const PAG = [['pix', /\bpix\b/], ['dinheiro', /\b(dinheiro|especie|troco)\b/], ['debito', /\bdebito\b/], ['credito', /\bcredito\b/], ['cartao', /\bcartao\b/], ['fiado', /\b(fiado|anota na conta|na minha conta|caderno)\b/]];
// jeito de escrever no WhatsApp: "vcs tem", "qnt ta", "cafezinho"
const EXT = { ...NUM, treze: 13, catorze: 14, quatorze: 14, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, quarenta: 40, cinquenta: 50, sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100, cento: 100, duzentos: 200, duzentas: 200, trezentos: 300, trezentas: 300, quatrocentos: 400, quinhentos: 500, quinhentas: 500 }, NX = Object.keys(EXT).join('|'), nx = w => EXT[semAcento(w)];
// fala transcrita: "arroz de cinco quilos" vira "arroz de 5kg", "troco pra cem" vira "troco pra 100", e saem os "né", "aí", "minha filha"
const ouvido = t => t.normalize('NFC').replace(/três/gi, 'tres').replace(new RegExp(`\\b(${NX})(?:\\s+e\\s+(${NX}))?\\s+(quilos?|kilos?|kg|litros?|gramas|reais)(\\s+e\\s+mei[oa](?!\\s+(?:quilo|kilo|kg|litro|d[uú]zia)))?\\b`, 'gi'), (_, a, b, u, m) => (nx(a) + (b ? nx(b) : 0)) + (m ? ',5' : '') + (/^[qk]/i.test(u) ? 'kg' : /^l/i.test(u) ? 'l' : /^g/i.test(u) ? 'g' : ' reais')).replace(/\b(\d+)\s+(quilos?|kilos?)\s+e\s+mei[oa]\b(?!\s+(?:quilo|kilo|kg|litro|d[uú]zia))/gi, '$1,5kg').replace(/\b(\d+)\s+(quilos?|kilos?)\b/gi, '$1kg').replace(/\b(\d+)\s+litros?\b/gi, '$1l')
  .replace(new RegExp(`\\b(troco\\s+(?:pra|para|de|p))\\s+(${NX})(?:\\s+e\\s+(${NX}))?\\b`, 'gi'), (_, a, b, c) => `${a} ${nx(b) + (c ? nx(c) : 0)}`)
  .replace(/(^|[\s,.!?])(né|ne|hein|viu|ah+|éh*|hum+|hmm+|ahn?|tipo assim|assim|deixa eu ver|deixe eu ver|pera[ií]|bom|pronto|[ôó]|anota(?: a[ií])?|como é|olha|olhe|escuta|então|entao|por gentileza|min?ha (filha|fia|querida|linda|amiga|flor)|meu (filho|fio|amigo|bem|rei|querido)|minha jovem|dona moça|moça|moço)(?=[\s,.!?]|$)/gi, '$1').replace(/\b(eu )?(quero|queria|preciso) que (você|voce|ocê|a senhora) (me |já )?(mande|manda|mandasse|traga|trouxesse|separe|separasse|bote)\b/gi, 'quero').replace(/\barrozes\b/gi, 'arroz').replace(/(^|\n)[\s,.!]+/g, '$1').replace(/,\s*(?=,)/g, '').replace(/[ \t]+/g, ' ');
export const numeros = t => String(t).normalize('NFC').replace(/três/gi, 'tres').replace(new RegExp(`\\b(${NX})(?:\\s+e\\s+(${NX}))?\\b`, 'gi'), (m, a, b) => nx(a) < 2 ? m : String(nx(a) + (b ? nx(b) : 0)));
export const gira = t => ouvido(String(t || '')).replace(/\bvcs\b/gi, 'vocês').replace(/\b(vc|ce)\b/gi, 'você').replace(/\b(qnt|qto|qnto|quant)\b/gi, 'quanto').replace(/\boi{2,}\b/gi, 'oi').replace(/\bcafezinho\b/gi, 'café').replace(/(^|\s)[ñn](?=\s|$)(?!\s*\d)/gi, '$1não').replace(/\b(pfv|pfvr|pf)\b/gi, 'por favor').replace(/\bobg\b/gi, 'obrigado');
export const tiraPag = t => String(t).replace(/troco\s+(pra|para|de|p\/?)\s*(r\$)?\s*\d+([.,]\d+)?/gi, ' ').replace(/(^|\s)((e|eu|vou|quero|pago|pagar|pagamento|vai ser|é|no|na|em|com|de|o)\s+)*(pix|dinheiro|esp[eé]cie|d[eé]bito|cr[eé]dito|cart[aã]o|fiado)(?=[\s.,!]|$)/gi, ' ').replace(/\s+/g, ' ').trim();
// "2 detergente e papel" são dois produtos; "pão de alho e sal" fica junto se existir assim no cadastro
function divide(t, prods) { const p = t.split(/\s+e\s+/i); if (p.length < 2) return [t]; const bom = x => { const l = procura(quantidade(x).resto || '', prods, 1)[0]; return l && l.cobre === 1; }; return !bom(t) && p.every(bom) ? p : [t]; }
export function leMensagem(texto, prods, cli = {}) {
  const r = { itens: [], pag: '', troco: 0, tipo: '', end: '', obs: [] }, pref = cli.pref || {};
  let t = String(texto || '').replace(/[•●▪✅☑️*_~]+/g, ' ').replace(/(\d),(\d)/g, '$1¤$2');
  const partes = t.split(/\n|;|,|\+|\.(?=\s|$)|(?<=\?)\s+|(?<=quilo|kilo|quilos|kilos|kg)\s+e\s+(?=(?:\d{1,2}|um|uma|dois|duas|tr[eê]s|quatro|cinco|seis)\s+(?!g\b|gramas?\b|de\b|reais\b)[a-zà-ú])|(?<!quilo|kilo|quilos|kilos|kg)\s+e\s+(?=\d|um[a ]|dois|duas|tres|três|quatro|cinco|seis|meio|meia|uma?\s)/i).map(x => x.replace(/¤/g, ',').replace(/^[\s\-–—.:)]+/, '').trim()).filter(Boolean).flatMap(x => divide(x, prods));
  let naRua = false;
  for (let parte of partes) {
    let s = semAcento(parte), cru = parte; if (RUIDO.test(s)) continue;
    let m; const pg = PAG.find(x => x[1].test(s));
    if (pg && !/^\d+\s+(?!reais)/.test(s)) { r.pag = pg[0] === 'cartao' ? r.pag || 'debito' : pg[0]; if ((m = s.match(/troco (?:pra|para|de|p\/?)\s*(?:r\$)?\s*(\d+)/))) { r.troco = +m[1] * 100; r.pag = 'dinheiro'; } parte = tiraPag(parte); s = semAcento(parte); cru = parte; if (palavras(s).length < 2 && !/\b(busco|buscar)\b/.test(s)) continue; }
    if (/\b(vou buscar|passo ai|vou pegar|busco|pego ai|vou ai|passar ai|retirar|retiro)\b/.test(s)) { r.tipo = 'retira'; continue; }
    if (naRua && /^(casa|n[uo]?m?e?r?o?\.? ?\d|apto|ap |bloco|quadra|lote|bairro|centro|portao|portão|esquina|perto|de esquina|fundos|em cima)/.test(s)) { r.end += (r.end ? ', ' : '') + cru; continue; }
    naRua = false;
    if (/^((eu )?(moro|fico)|e|fica|entrega|aqui)?\s*(na|pra|aqui na) fazenda\b/.test(s)) { r.tipo ||= 'entrega'; r.end = r.end ? r.end + ', ' + cru : cru; naRua = true; continue; }
    if ((m = s.match(/\b(entrega\w*|endereco|rua|avenida|av|travessa|praca|loteamento|perto d[aoe]|proximo a[o]?|em frente|ao lado d[aoe])\b/)) && !/^\d+ /.test(s)) { r.tipo ||= 'entrega'; naRua = true; const e = cru.replace(/^.*?(entregar?|endere[cç]o)\s*(?:é|e|:|na|no|em|aqui)?\s*/i, '').trim(); if (/^(aqui |la |lá )?((em|na|minha) )*(casa|endere[cç]o)( mesmo| de sempre)?$/i.test(e) || /sempre|mesmo endere/.test(s)) { r.end = cli.end || ''; naRua = false; } else if (e.length > 3) r.end = r.end ? r.end + ', ' + e : e; continue; }
    for (let i = 0; i < 4 && LIMPA.test(s); i++) { const k = s.match(LIMPA)[0].length; s = s.slice(k); cru = cru.slice(k); }
    if (!s.trim() || RUIDO.test(s)) continue;
    const { q, un, reais, resto } = quantidade(s); let L = procura(resto, prods, 14), falta = ''; const mq = L.length && marcaEm(resto); // pediu uma marca que a loja não tem: nunca troca calado
    if (mq && !L.some(x => mesmaMarca(marcaDe(x.p), mq))) { const l2 = procura(semMarcaNoTexto(resto, mq), prods, 14).filter(x => x.cobre === 1); if (l2.length) { L = l2; falta = mq; } }
    const it = { txt: cru.trim(), q: q || 1, prod: '', conf: 'nada', ops: L.filter(x => x.cobre >= .5).map(x => x.p.id) };
    if (/\?$/.test(parte) && q == null && !it.ops.length) { r.obs.push(parte); continue; }
    if (q == null && reais == null && !it.ops.length && palavras(resto).length > 4) { r.obs.push(parte); continue; }
    if (it.ops.length) {
      if (falta) it.marca = falta; const a = L[0], b = L[1], bons = L.filter(x => x.cobre >= a.cobre - .01 && x.pts > a.pts - .75); let fav = L.filter(x => x.cobre === a.cobre && pref[x.p.id]).sort((x, y) => pref[y.p.id] - pref[x.p.id])[0], bf = !fav && !mq && bons.length > 1 && prods.filter(p => pref[p.id] && marcaDe(p) && palavras(p.nome)[0] === palavras(a.p.nome)[0]).sort((x, y) => pref[y.id] - pref[x.id])[0], dm = bf ? bons.filter(x => mesmaMarca(marcaDe(x.p), marcaDe(bf))) : [];
      if (dm.length === 1) fav = dm[0]; else if (dm.length > 1) it.ops = dm.map(x => x.p.id); // já compra essa marca: só falta o tamanho
      const p = (fav || dm[0] || a).p; it.prod = p.id; it.ops = [p.id, ...it.ops.filter(x => x !== p.id)];
      if (bons.length > 1 && !dm.length) it.ops = [p.id, ...bons.map(x => x.p.id).filter(x => x !== p.id)]; it.conf = falta ? 'duvida' : fav ? 'sempre' : a.cobre === 1 && (!b || bons.length === 1) ? 'certo' : 'duvida';
      if (reais) { it.q = p.un === 'kg' ? Math.round(reais / p.preco * 1000) / 1000 : Math.max(1, Math.floor(reais / p.preco)); it.nota = `R$ ${(reais / 100).toFixed(2).replace('.', ',')} de ${p.nome}`; }
      else if (p.un === 'kg' && !un) { if (q == null) { it.q = 1; if (it.conf !== 'duvida') it.ops = [p.id]; it.conf = 'duvida'; it.nota = 'Não disse o peso'; } else if (p.medio) { it.q = Math.round(q * p.medio * 1000) / 1000; it.nota = `${q} ${q === 1 ? 'unidade' : 'unidades'}, peso estimado`; } }
      else if (p.un !== 'kg' && un === 'kg') { const tam = semAcento(p.nome).match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/), kg = tam && parseFloat(tam[1].replace(',', '.')) / (tam[2] === 'g' ? 1000 : 1); it.q = kg ? Math.max(1, Math.round(it.q / kg)) : Math.max(1, Math.round(it.q)); it.nota = `Pediu ${cru.trim()}`; if (!kg) it.conf = 'duvida'; }
    }
    r.itens.push(it);
  }
  return r;
}
export const simNao = t => { const s = semAcento(t).trim().replace(/[!.,]+$/, ''); return /^(1|sim|s|ss|pode|pode ser|pode sim|sim pode|ok|okay|certo|beleza|blz|quero|quero sim|isso|manda|pode mandar|pode trocar)$/.test(s) ? 'sim' : /^(2|nao|n|nn|nao quero|nao precisa|nao obrigad[oa]|pode tirar|tira|deixa|deixa pra la)$/.test(s) ? 'nao' : ''; };
