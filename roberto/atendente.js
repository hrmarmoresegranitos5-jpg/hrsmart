// A atendente: conversa com o cliente, tira dúvida, oferece o que combina e fecha o pedido. Roda no aparelho e no servidor.
// Preço, estoque e taxa vêm SEMPRE do cadastro. No servidor, a IA só reescreve o que estas regras não entenderam (op.ia); ela nunca responde ao cliente nem dá preço.
import { leMensagem, tiraPag, gira, numeros, procura, quantidade, palavras, semAcento } from './leitor.js';
import { querVoz } from './fala.js';
import { dinheiro, qtdTxt, conta, FORMAS, ETAPAS } from './regras.js';
// quem leva X costuma precisar de Y (na ordem). O dono acrescenta as dele em Loja › Atendente, e o sistema aprende com as vendas.
export const PARES = [['arroz', 'feijão', 'óleo de soja'], ['feijão', 'arroz', 'calabresa'], ['macarrão', 'molho de tomate', 'carne moída'], ['café', 'açúcar', 'leite'], ['pão francês', 'manteiga', 'mussarela'], ['pão de forma', 'presunto', 'mussarela'], ['flocão', 'ovos', 'manteiga'], ['cuscuz', 'ovos', 'manteiga'], ['carne moída', 'macarrão', 'molho de tomate'], ['contra filé', 'pão de alho', 'refrigerante'], ['carne suína', 'pão de alho', 'limão'], ['coxão mole', 'batata', 'cebola'], ['linguiça', 'pão de alho', 'farinha de mandioca'], ['frango', 'batata', 'alho'], ['peito de frango', 'alface', 'tomate'], ['cerveja', 'pão de alho', 'calabresa'], ['tomate', 'cebola', 'alface'], ['cebola', 'alho', 'tomate'], ['mussarela', 'presunto', 'pão francês'], ['leite', 'café', 'biscoito'], ['biscoito', 'café', 'margarina'], ['ovos', 'flocão', 'óleo de soja'], ['sabão em pó', 'água sanitária', 'desinfetante'], ['detergente', 'esponja', 'sabão em barra'], ['água sanitária', 'desinfetante', 'sabão em pó'], ['creme dental', 'sabonete', 'shampoo'], ['shampoo', 'sabonete', 'creme dental'], ['papel higiênico', 'sabonete', 'desinfetante'], ['fralda', 'sabonete', 'leite']];
// "vou fazer um churrasco pra 8": quanto cada pessoa come, em porções redondas
const RECEITAS = [
  [/churrasc/, 'churrasco', n => [[Math.ceil(n * .25 * 2) / 2 + ' kg', 'contra filé'], [Math.ceil(n * .1 * 2) / 2 + ' kg', 'calabresa'], [Math.ceil(n / 5) + '', 'pão de alho'], [Math.ceil(n / 4) + '', 'coca']]],
  [/feijoada/, 'feijoada', n => [[Math.ceil(n / 8) + '', 'feijão preto'], [Math.ceil(n * .15 * 2) / 2 + ' kg', 'carne suína'], [Math.ceil(n * .08 * 2) / 2 + ' kg', 'calabresa'], [Math.ceil(n / 10) + '', 'arroz branco 1kg'], [Math.ceil(n / 15) + '', 'farinha de mandioca']]],
  [/macarronada/, 'macarronada', n => [[Math.ceil(n / 5) + '', 'macarrão espaguete'], [Math.ceil(n * .1 * 2) / 2 + ' kg', 'carne moída'], [Math.ceil(n / 4) + '', 'molho de tomate'], ['0.3 kg', 'mussarela']]],
  [/cafe da manha/, 'café da manhã', n => [[Math.round(n * .1 * 10) / 10 + ' kg', 'pão francês'], ['1', 'café torrado 250g'], [Math.ceil(n / 5) + '', 'leite integral'], ['1', 'manteiga'], [Math.ceil(n * .04 * 10) / 10 + ' kg', 'mussarela']]],
];
const SIM = /^(sim|s+|isso( mesmo)?|pode( ser| sim| mandar| botar| colocar| confirmar| fechar| por)?|quero( sim)?|claro|com certeza|ok(ay)?|beleza|blz|certo|correto|fechado|confirmo|confirmado|confirma|bora|aceito|vou querer|vou( precisar)?( sim)?|preciso( sim)?|bota|coloca|poe|manda( sim)?|perfeito|ta bom|ta certo|tudo certo|por favor|uhum|aham|👍+|✅)(\s+(por favor|obrigad[oa]|moca|ai|tambem))*$/;
const NAO = /^(nao+|n+|hoje nao|agora nao|ja tenho|tenho|dispenso|nao( precisa| quero| vou querer| obrigad[oa])?|precisa nao|quero nao|deixa( pra la)?|sem|so isso|nenhum)(\s+(nao|por favor|obrigad[oa]|moca|mesmo|ja tenho|precisa|hoje|quero|so isso|e so isso))*$/;
const FIM = /\b(so isso|e so|somente isso|nada mais|mais nada|pode fechar|fecha( ai| o pedido)?|encerra|finaliza\w*|so mesmo)\b/;
const HUMANO = /\b(atendente|humano|pessoa de verdade|falar com (alguem|o dono|a gerente|o gerente|uma pessoa|gente)|gerente|reclama\w*|estragad\w*|vencid\w*|errad[oa]|devolver|troca de produto|procon|absurdo|nao recebi|veio faltando|cobraram)\b/;
const pontua = s => semAcento(s).replace(/[^a-z0-9 👍✅]/gu, ' ').replace(/\s+/g, ' ').trim();
const alcool = p => /\b(cerveja|skol|brahma|spaten|corona|heineken|amstel|vinho|cachaca|vodka|whisky|gin|chopp|espumante|sidra)\b/.test(semAcento(p.nome + ' ' + (p.ap || '')));
const curto = p => { const n = String(p.nome).replace(/\s+\d+([.,]\d+)?\s*(kg|g|ml|l|un|rolos)\b.*$/i, '').replace(/\s+tipo\s+\d+/i, ''); return /^[A-ZÀ-Ú][a-zà-ú]/.test(n) && !/^(Coca|Skol|Spaten|Corona|Guaraná|Refrigerante Ind)/.test(n) ? n[0].toLowerCase() + n.slice(1) : n; };
const familia = p => palavras(p.nome)[0];
const linha = (i, p) => p.un === 'kg' ? `${qtdTxt(i.q, 'kg')} de ${p.nome}` : `${i.q} ${p.nome}`;
const junta = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const ordem = (s, ops) => { const m = s.match(/^(?:quero |pode ser |esse |essa )?(?:o |a )?(primeir|segund|terceir|quart|ultim)[oa]?(?: opcao| mesmo| por favor)*$/); return m && [0, { primeir: 1, segund: 2, terceir: 3, quart: 4, ultim: ops.length }[m[1]]]; };
export const novoRasc = () => ({ itens: [], end: '', geo: null, mapa: '', bai: '', tipo: '', pag: '', troco: 0, obs: [] });
export const novaAt = () => ({ r: novoRasc(), q: null, of: [], nent: 0, ruim: 0, lido: 0, n: 0 });

// localização: só o ponto fixo (localização atual) serve para entregar. Link do Google Maps também vale.
export const VIDEO = 'video/localizacao.mp4';
export const temMapa = u => /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.com(\.br)?\/maps|maps\.google\.com(\.br)?)[\/?]/.test(u || '');
export function leLink(t) { const u = (String(t || '').match(/https?:\/\/\S+/g) || []).map(x => x.replace(/^http:/, 'https:')).find(temMapa); if (!u) return null; const m = decodeURIComponent(u.replace(/%(?![0-9a-f]{2})/gi, '')).match(/(?:@|q=|query=|ll=|!3d)(-?\d{1,2}\.\d+)(?:,|!4d)\s*\+?(-?\d{1,3}\.\d+)/); return { url: u.slice(0, 400), ...(m ? { lat: +m[1], lng: +m[2] } : {}) }; }
const COMO = 'Veja no vídeo como mandar, passo a passo e com calma:\n1. Toque no clipe ao lado de onde você escreve (no iPhone, no +).\n2. Toque em Localização.\n3. Escolha a localização atual, não a em tempo real.\n\nSe preferir, escreva a rua e um ponto de referência que eu anoto.';
export function oferecer(S, r, cli, at, L) { // um produto que combina e ainda não está no pedido
  if ((at.of || []).length >= (L.at?.max ?? 2) || L.at?.sug === false) return null;
  const P = S.prod, tem = r.itens.map(i => P[i.prod]).filter(Boolean), fam = new Set(tem.map(familia)), pref = cli?.pref || {}, nomes = tem.map(p => [p, semAcento(p.nome + ',' + (p.ap || ''))]);
  const serve = p => p && !p.off && !p.falta && !fam.has(familia(p)) && !at.of.includes(p.id) && !alcool(p) && !at.of.some(o => P[o] && familia(P[o]) === familia(p));
  const acha = t => { if (procura(t, tem, 1)[0]?.cobre === 1) return null; const l = procura(t, Object.values(P), 8).filter(x => x.cobre === 1 && serve(x.p)); return l.length ? (l.find(x => pref[x.p.id]) || l[0]).p : null; };
  for (const [x, y] of L.at?.pares || []) if (nomes.some(([, n]) => n.includes(semAcento(x))) && serve(P[y])) return { p: P[y], por: 'dono' };
  const hab = Object.entries(pref).filter(([id, n]) => n >= 3 && serve(P[id])).sort((a, b) => b[1] - a[1])[0]; if (hab && tem.length >= 2) return { p: P[hab[0]], por: 'habito' };
  for (const p of tem) { const l = Object.entries(S.par[p.id]?.n || {}).filter(([id, n]) => n >= 5 && serve(P[id])).sort((a, b) => b[1] - a[1])[0]; if (l) return { p: P[l[0]], por: 'loja', de: p }; }
  for (const k of [1, 2]) for (const [p, n] of nomes) { const par = PARES.find(a => semAcento(p.nome).startsWith(semAcento(a[0]))) || PARES.find(a => n.split(',').some(x => x.startsWith(semAcento(a[0])))); const y = par && par[k] && acha(par[k]); if (y) return { p: y, por: 'par', de: p, termo: par[k] }; }
  return null;
}

// Lê o que chegou, muda at (c.at) e devolve { fala, pedido, humano, poe, entendeu }
export function atende(S, c, txt, h, ex = {}) {
  const at = c.at, r = at.r, L = S.loja, P = S.prod, lista = Object.values(P), cli = S.cli[c.id] || {}, out = [], bais = Object.values(S.bai), R = { fala: '', entendeu: true }, q = at.q, nome = (n => /^(dona|seu)$/i.test(n[0]) && n[1] ? n[0] + ' ' + n[1] : n[0])(String(cli.nome || c.nome || '').split(' '));
  const vivo = Object.values(S.ped).filter(p => p.tel === c.id && !['fim', 'canc'].includes(p.st)).sort((a, b) => b.h - a.h)[0], formas = Object.keys(FORMAS).filter(k => L.formas[k] && (k !== 'fiado' || cli.fiado));
  const humano = m => { R.humano = m; R.fala = 'Vou chamar uma pessoa da loja para falar com você. Só um instante, por favor.'; return R; };
  let resto = gira(txt).trim(), s = pontua(resto), novos = [], mexeu = false, respondeu = false, fechou = false;
  if (ex.ruim) { if (++at.ruim >= 2) return humano('Áudio que não dá para entender'); R.fala = 'Não consegui ouvir direito. Pode gravar de novo, mais perto do celular e longe do barulho?'; return R; }
  if (/^\[Mandou/.test(resto)) return humano('Mandou foto ou arquivo');
  if (HUMANO.test(s)) return humano(/atendente|humano|falar com|pessoa de/.test(s) ? 'Pediu para falar com uma pessoa' : 'Parece uma reclamação');
  const poe = (p, n, x = {}) => { const a = r.itens.find(i => i.prod === p.id); if (a) { a.q = Math.round((a.q + n) * 1000) / 1000; Object.assign(a, x); } else r.itens.push({ id: 'a' + (at.k = (at.k || 0) + 1), prod: p.id, q: n, conf: 'certo', ops: [], txt: '', ...x }); novos.push(r.itens.find(i => i.prod === p.id)); mexeu = true; };
  const doPedido = t => { const l = procura(t, r.itens.map(i => P[i.prod]).filter(Boolean), 3); return l[0] && l[0].cobre >= .5 ? r.itens.find(i => i.prod === l[0].p.id) : null; };
  const tiraItem = i => { r.itens = r.itens.filter(x => x !== i); mexeu = true; }; let q1, c1, depois; const corta = () => { q1 = resto.split(/[,.!\n]|\s+e\s+/)[0], c1 = pontua(q1), depois = resto.slice(q1.length).replace(/^[\s,.!]+/, '').replace(/^e\s+/i, ''); }; corta();

  const pv = querVoz(resto); if (pv != null) { resto = resto.split(/(?<=[.!?])\s+|\n|,\s*/).filter(x => querVoz(x) == null).join('. '); s = pontua(resto); if (!palavras(resto).length) { at.oi = 1; at.nent = 0; R.fala = (pv ? 'Tudo bem! A gente conversa por áudio.' : 'Certo, vou escrever.') + (at.q ? ' ' + at.q.txt : ' Pode falar o que você precisa.'); return R; } }
  // 0. localização
  const link = leLink(resto); if (link) resto = resto.replace(/https?:\/\/\S+/g, ' ').trim(); const loc = ex.loc || (link?.lat != null ? link : null);
  if (loc || link) { r.geo = loc ? { lat: loc.lat, lng: loc.lng } : null; r.mapa = link && !loc ? link.url : ''; r.tipo = 'entrega'; r.end = String(loc?.nome || '').slice(0, 120); at.ref = 0; at.geo = 1; if (at.q?.t === 'dados' || at.q?.t === 'fecha') at.q = null; out.push(link ? 'Recebi o link do mapa.' : 'Recebi sua localização.'); respondeu = true; }
  const naoSabe = /\b(nao sei|nao consigo|nao (to|estou|tou) conseguindo|nao acho|nao achei|me ensina|onde (aperta|clica|fica isso|que)|como (e que |que )?(eu |se )?(mand|envi|faz|faco|peg|coloc|compartilh))/.test(s);
  if (!loc && !link && (ex.aovivo || naoSabe && (/localiza|endereco|mapa/.test(s) || at.q?.t === 'dados' || at.pediu))) { R.video = 1; at.oi = 1; at.nent = 0; at.pediu = 1; R.fala = (ex.aovivo ? 'Essa é a localização em tempo real, que muda conforme você anda e eu não consigo abrir. Preciso da localização atual, que é um ponto fixo.\n\n' : 'Sem problema! ') + COMO; if (r.itens.length) at.q = { t: 'dados', casa: 0, txt: 'Me mande a localização atual ou escreva o endereço com um ponto de referência.' }; return R; }
  if (!loc && !link && /localiza/.test(s) && /\b(posso|pode|vou|quer que eu|serve|aceita|ja|mandar|mando|envio)\b/.test(s)) { at.oi = 1; at.nent = 0; at.pediu = 1; R.pedeLoc = 1; R.fala = 'Pode mandar, sim! Tem que ser a localização atual, não a em tempo real. Se não souber como, escreva "não sei mandar" que eu envio um vídeo.'; if (r.itens.length) at.q = { t: 'dados', casa: 0, txt: 'Pode mandar a localização atual ou escrever o endereço.' }; return R; }
  s = pontua(resto); corta();

  if (['opc', 'lista'].includes(at.q?.t)) { resto = numeros(resto); s = pontua(resto); corta(); }

  // 1. resposta ao que ela perguntou
  if (q && s) {
    const sim = SIM.test(s) ? 2 : SIM.test(c1) ? 1 : 0, nao = ['opc', 'peso'].includes(q.t) && FIM.test(s) ? 0 : NAO.test(s) || ['sug', 'oferta'].includes(q.t) && FIM.test(s) && /^(nao?|so|n)\b/.test(s) ? 2 : NAO.test(c1) ? 1 : 0, usa = v => { resto = v === 2 ? '' : depois; at.q = null; respondeu = true; };
    if (q.t === 'opc') {
      const i = r.itens.find(x => x.id === q.id), ops = (i?.ops || []).map(o => P[o]).filter(Boolean); let e = null; const n = ordem(s, ops) || s.match(/^(?:o |a |opcao |numero )?(\d)$/);
      if (!i) at.q = null; else {
        const kq = s.match(/^(?:quero |me ve |manda )?(\d+)\s+(?:de |do |da |pacotes? |d[eoa] )/); if (n) e = ops[n[1] - 1]; else if (/tanto faz|qualquer|mais barat|menor|pequen/.test(s)) e = [...ops].sort((a, b) => a.preco - b.preco)[0]; else if (/\b(maior|grande)\b/.test(s)) e = [...ops].sort((a, b) => b.preco - a.preco)[0];
        else { const l = procura(q1, ops, 4), un = palavras(q1).length, dif = l.filter(x => x.cobre > .6); if (dif.length && (dif.length === 1 || dif[0].pts > dif[1].pts + .3)) { e = dif[0].p; const outro = procura(q1, lista, 1)[0]; if (outro && !ops.includes(outro.p) && outro.pts > dif[0].pts + .5) e = null; } else if (un && !dif.length && nao) e = null; }
        if (e) { i.prod = e.id; i.conf = 'certo'; if (kq && !n) i.q = +kq[1]; novos.push(i); mexeu = true; usa(n || pontua(resto) === c1 ? 2 : 1); } else if (nao) { tiraItem(i); usa(nao); }
      }
    } else if (q.t === 'lista') { // "Temos: 1. café 250g 2. café 500g. Qual e quantos?"
      const ops = q.ops.map(o => P[o]).filter(Boolean), n = ordem(s, ops) || s.match(/^(?:o |a |opcao |numero |quero )?(?:o |a )?(\d)$/), k = quantidade(c1.replace(/^(quero|me ve|manda|coloca|bota|pode ser|sim)\s+/, '')), l = procura(k.q ? k.resto : q1, ops, 3).filter(x => x.cobre > .5), e = n ? ops[n[1] - 1] : l.length && (l.length === 1 || l[0].pts > l[1].pts + .3) ? l[0].p : null;
      if (e) { poe(e, e.un === 'kg' ? (k.un === 'kg' ? k.q : 1) : n ? 1 : k.un === 'kg' ? 1 : Math.max(1, Math.round(k.q || 1))); usa(depois ? 1 : 2); } else { at.q = null; if (nao) usa(nao); else if (sim === 2) { at.q = q; R.fala = 'Qual deles? Pode responder o número.'; return R; } }
    } else if (q.t === 'peso') {
      const i = r.itens.find(x => x.id === q.id), k = quantidade(q1), p = i && P[i.prod]; if (!i) at.q = null; else if (nao) { tiraItem(i); usa(nao); }
      else if (k.reais || k.q) { i.q = k.reais ? Math.round(k.reais / p.preco * 1000) / 1000 : k.un !== 'kg' && /unidade|\bun\b|\bund\b/.test(c1) ? Math.round(k.q * (p.medio || .15) * 1000) / 1000 : k.q; i.conf = 'certo'; delete i.nota; novos.push(i); mexeu = true; usa(depois ? 1 : 2); }
    } else if (q.t === 'sug' || q.t === 'oferta' || q.t === 'troca') {
      const p = P[q.prod], sq = quantidade(c1.replace(/^(sim|quero|pode ser|pode|bota|coloca|manda|vou querer|me ve)\s+/, '')), so = !palavras(sq.resto || '').length, k = q.t === 'sug' ? { sug: 1 } : {}, alt = !so && procura(q1.replace(/^(sim|quero|pode ser|o|a)\s+/i, ''), lista.filter(x => familia(x) === familia(p) && !x.falta), 1)[0];
      const troca = q.t === 'troca' && r.itens.find(x => x.id === q.id);
      if (sim || (sq.q && so) || (alt && alt.cobre === 1)) { const e = !sim && alt && alt.cobre === 1 ? alt.p : p, dq = sim === 1 && quantidade(depois), n = dq && dq.q && !palavras(dq.resto).length && (dq.un === 'kg') === (e.un === 'kg') ? (depois = '', dq.q) : sq.q && (so || alt) && (sq.un === 'kg') === (e.un === 'kg') ? sq.q : troca ? troca.q : 1; if (troca) tiraItem(troca); poe(e, e.un === 'kg' ? n : Math.max(1, Math.round(n)), k); if (q.t === 'troca' && troca) novos.at(-1).falta = P[troca.prod]?.nome; usa(sim || (depois ? 1 : 2)); }
      else if (nao) { if (troca) tiraItem(troca); else if (q.t === 'sug') at.fim = 1; usa(nao); if (/so isso|so mesmo/.test(s)) at.fim = 1; }
    } else if (q.t === 'fecha') {
      const x = leMensagem(sim === 1 ? depois : resto, lista, cli); if (x.troco) { r.troco = x.troco; r.pag = 'dinheiro'; }
      if (sim && !x.itens.some(i => i.prod)) { fechou = true; usa(2); } else if (sim) usa(1); else if (nao) { usa(nao); if (!resto) { R.fala = 'Sem problema. Me diga o que quer mudar: pode tirar, colocar ou trocar qualquer item.'; at.q = { t: 'muda' }; return R; } }
    } else if (q.t === 'dados') {
      if (sim && q.casa) { r.end = cli.end; r.geo = cli.geo || null; r.mapa = cli.mapa || ''; r.bai = S.bai[cli.bai] ? cli.bai : r.bai; r.tipo = 'entrega'; usa(sim); }
      else if (q.geo && sim) { at.ref = 1; usa(sim); if (resto) at.q = { ...q, geo: 0 }; } else if (q.geo && nao) { r.geo = null; r.mapa = ''; at.geo = 0; resto = nao === 2 ? '' : depois; respondeu = true; }
      else if (nao && q.casa) { q.casa = 0; r.end = ''; resto = nao === 2 ? '' : depois; respondeu = true; }
    } else if (q.t === 'muda') { at.q = null; if (nao === 2 || sim === 2) { resto = ''; respondeu = true; } }
  }

  // 2. o resto da mensagem, pedaço por pedaço
  const sobra = []; let quer = null;
  for (const parte of resto.split(/\n|(?<=[?!])\s+|\.\s+/).map(x => x.trim()).filter(Boolean)) {
    const t = pontua(parte).replace(/^(oi|ola|opa|bom dia|boa tarde|boa noite|moca|por favor)\s+/, ''); let m;
    if (/\b(cade|onde (ta|esta)|ja saiu|vai demorar|demora muito|que horas chega|ta chegando|status)\b/.test(t) && !r.itens.length) { const hoje = vivo; out.push(hoje ? { fila: `Seu pedido nº ${hoje.num} está na fila e já vai ser separado.`, sep: `Seu pedido nº ${hoje.num} está sendo separado agora.`, pronto: hoje.tipo === 'retira' ? `Seu pedido nº ${hoje.num} está pronto. Pode vir buscar.` : `Seu pedido nº ${hoje.num} está pronto e vai sair para entrega.`, rota: `Seu pedido nº ${hoje.num} já saiu com ${String(hoje.entNome).split(' ')[0]}.` }[hoje.st] : 'Não encontrei pedido seu em andamento. Quer fazer um?'); respondeu = true; continue; }
    if (/\b(de sempre|repet\w+|igual (a|da) ultima|mesma compra|mesmo pedido)\b/.test(t) && !/entrega/.test(t)) { const u = (cli.ult || []).filter(i => P[i.prod] && !P[i.prod].off); if (u.length) { u.forEach(i => poe(P[i.prod], i.q)); out.push('Peguei os itens da sua última compra.'); } else out.push('Ainda não tenho uma compra sua guardada. Me mande a lista, por favor.'); respondeu = true; continue; }
    const rec = RECEITAS.find(x => x[0].test(t)); if (rec && (/\b(pra|para|p)\s+(\d+)|(\d+)\s+pessoas/.test(t) || /\b(fazer|preparar|vai ter|ingredientes)\b/.test(t))) { const n = Math.min(60, Math.max(1, +(t.match(/(\d+)/) || [])[1] || 5)), ok = []; for (const [k, nm] of rec[2](n)) { const l = procura(nm, lista.filter(p => !p.falta), 1)[0], v = quantidade(k.replace(/ kg$/, 'kg')); if (l && l.cobre >= .6 && !r.itens.some(i => i.prod === l.p.id)) { poe(l.p, l.p.un === 'kg' ? v.q : Math.max(1, Math.ceil(v.q))); ok.push(l.p); } } if (ok.length) { out.push(`Para ${rec[1]} de ${n} ${n === 1 ? 'pessoa' : 'pessoas'}, montei uma sugestão. Pode tirar ou mudar o que quiser.`); respondeu = true; continue; } }
    if (/\bcancel\w+/.test(t)) { if (vivo && !r.itens.length) return humano(`Quer cancelar o pedido ${vivo.num}`); at.r = novoRasc(); at.q = null; at.of = []; R.fala = 'Tudo bem, cancelei essa lista. Quando precisar, é só mandar mensagem.'; return R; }
    if ((m = t.match(/^(?:nao,? )?(?:me )?(?:troca|troque|muda|mude|substitui)\s+(?:o |a |os |as )?(.+?)\s+(?:por|pra|para)\s+(.+)$/))) { const i = doPedido(m[1]), k = quantidade(m[2]); if (i && k.q && !palavras(k.resto).length) { i.q = P[i.prod].un === 'kg' ? k.q : Math.max(1, Math.round(k.q)); novos.push(i); mexeu = true; continue; } if (i) { const n = procura(k.resto, lista, 1)[0]; if (n && n.cobre >= .6) { const v = k.q || i.q; tiraItem(i); poe(n.p, n.p.un === 'kg' ? v : Math.max(1, Math.round(v))); continue; } } }
    if ((m = t.match(/^(?:pode )?(?:tira|tirar|tire|remove|remover|retira|exclui|nao quero mais|sem)\s+(?:o |a |os |as )?(.+)$/))) { let fez = 0; for (const x of m[1].split(/\s+e\s+(?:o |a )?/)) { const i = doPedido(x); if (i) { out.push(`Tirei ${curto(P[i.prod])}.`); tiraItem(i); fez = 1; } } if (fez) { respondeu = true; continue; } }
    if (/\bquanto (deu|ficou|da tudo|ta dando|ja deu)\b|\bqual o total\b/.test(t) && r.itens.length) { quer = 'total'; respondeu = true; continue; }
    if (/\b(taxa|quanto (e|custa|fica|ta) (a |pra )?entreg\w+|entregam?|fazem entrega)\b/.test(t) && /\?|taxa|quanto|entregam|fazem/.test(parte.toLowerCase()) && !/^\d/.test(t)) { out.push(bais.length ? `Entregamos sim. A taxa é ${junta(bais.map(b => `${dinheiro(b.taxa)} em ${b.nome}`))}.${L.gratis ? ` Acima de ${dinheiro(L.gratis)} a entrega é grátis.` : ''}` : 'Entregamos sim. A loja confirma a taxa.'); respondeu = true; continue; }
    if (/\b(que horas|horario|ate que hora|aberto|abre|fecha que)\b/.test(t)) { if (!L.hora) return humano('Perguntou o horário (não está cadastrado)'); out.push(`Nosso horário de entrega: ${L.hora}.`); respondeu = true; continue; }
    if (/\b(onde fica|endereco de voces|localizacao da loja)\b/.test(t)) { out.push(`Ficamos em ${L.end}.`); respondeu = true; continue; }
    if (/\b(aceita\w*|formas? de pagamento|da pra pagar)\b/.test(t) && /\?/.test(parte)) { out.push(`Aceitamos ${junta(formas.map(f => f === 'pix' ? 'Pix' : FORMAS[f].toLowerCase()))}.`); respondeu = true; continue; }
    const preco = /\b(quanto (ta|e|custa|esta|sai|fica|que ta)|qual (o )?(preco|valor)|preco d|valor d|voces? tem|tem (?!que))\b/.test(t) && !/^\d/.test(t) || /^tem\b/.test(t);
    if (preco) { const alvo = t.replace(/\b(quanto (ta|e|custa|esta|sai|fica|que ta)|qual (o )?(preco|valor)( d[aoe]s?)?|preco( d[aoe]s?)?|valor( d[aoe]s?)?|voces? tem|tem|custando|hoje|ai|o quilo|kg)\b/g, ' '), l = procura(alvo, lista, 8).filter(x => x.cobre === 1), a = l.filter(x => !x.p.falta).slice(0, 4).map(x => x.p); if (palavras(alvo).length) { respondeu = true; if (a.length === 1) { out.push(`${a[0].nome} está ${dinheiro(a[0].preco)}${a[0].un === 'kg' ? ' o quilo' : ''}.`); quer = { t: 'oferta', prod: a[0].id }; } else if (a.length) { out.push(`Temos:\n${a.map((p, n) => `${n + 1}. ${p.nome}: ${dinheiro(p.preco)}${p.un === 'kg' ? ' o quilo' : ''}`).join('\n')}`); quer = { t: 'lista', ops: a.map(p => p.id) }; } else if (l.length) out.push(`${l[0].p.nome} está em falta hoje.`); else { out.push(`Não encontrei ${palavras(alvo).join(' ')} no cadastro. Deixei anotado para a equipe conferir.`); r.obs.push('Perguntou por ' + palavras(alvo).join(' ')); } continue; } }
    if (FIM.test(t) || t === 'so') { at.fim = 1; respondeu = true; const z = parte.replace(/\b(é )?(só isso|so isso|só|e só|nada mais|mais nada|pode fechar|fecha)\b( mesmo| por hoje)?/gi, '').trim(); if (palavras(z).length) sobra.push(z); continue; }
    sobra.push(parte);
  }

  // 3. itens, endereço e pagamento que sobraram
  if (sobra.length) {
    let tx = sobra.join('\n'); const b = bais.find(b => pontua(tx).includes(pontua(b.nome))); if (at.q?.t === 'dados') { // resposta com endereço: "centro, perto da igreja, casa verde, pix"
      const pe = [], it = []; for (const x of tx.split(/\n|,|\.\s/).map(x => x.trim()).filter(Boolean).flatMap(x => { const z = tiraPag(x); return z !== x ? [/[a-zà-ú0-9]/i.test(z) ? z : '', x].filter(Boolean).map((v, n, a) => a.length > 1 && n === 1 ? 'pago no ' + (/pix/i.test(x) ? 'pix' : /d[eé]bito/i.test(x) ? 'débito' : /cr[eé]dito/i.test(x) ? 'crédito' : /cart/i.test(x) ? 'cartão' : /fiado/i.test(x) ? 'fiado' : 'dinheiro') + ' ' + (x.match(/troco.*$/i) || [''])[0] : v) : [x]; }).map(x => x.replace(/^((eu |a gente |n[oó]s )?(moro|moramos|fico|mora)|(é|e|fica|pode (entregar|trazer|levar))) (aqui |l[aá] )?(mesmo )?(?=(na|no|em|perto|rua|numa)\b)/i, '').replace(/^aqui (?=(na|no|em|perto)\b)/i, '').replace(/^(sim|isso( mesmo)?|é a[ií]( mesmo)?|ok|n[aã]o)\s+(?=\S)/i, ''))) { if (SIM.test(pontua(x)) || NAO.test(pontua(x))) continue; const y = leMensagem(x, lista, cli); if (y.pag || y.tipo === 'retira') it.push(x); else if (b && pontua(x).replace(/^(e |fica |aqui )?(no|na|em) /, '') === pontua(b.nome)) continue; else if (/^\d+\s/.test(x) && y.itens[0]?.prod && y.itens[0].conf !== 'duvida') it.push(x); else if (y.itens[0]?.conf === 'certo' && !/\b(rua|av|avenida|casa|perto|frente|lado|travessa|praca)\b/.test(pontua(x))) it.push(x); else if (palavras(x).length && (!r.end || /\b(rua|av|avenida|casa|perto|frente|lado|travessa|praca|portao|esquina|bairro|comunidade|sitio|povoado|fazenda|entrega\w*)\b/.test(pontua(x)))) pe.push(x.replace(/^(entrega(r)?|endere[cç]o|é|na|no|em)\s+(?=\S)/i, m => /^(na|no|em)/i.test(m) ? '' : '')); }
      if (pe.length && !(pe.length === 1 && pontua(pe[0]).length < 4)) { r.end = pe.join(', ').replace(/^(entregar? )?(no|na|em)\s+/i, ''); at.ref = 1; r.tipo ||= 'entrega'; mexeu = true; } if (b) mexeu = true; tx = it.join('\n'); if (!tx && (pe.length || b)) respondeu = true; }
    if (b) tx = tx.split(/\n|,/).filter(x => pontua(x).replace(/^(e |fica |aqui )?(no|na|em) /, '') !== pontua(b.nome)).join('\n'); if (b) { r.bai = b.id; r.tipo ||= 'entrega'; }
    const x = leMensagem(tx, lista, cli); if (x.end) { r.end = x.end.replace(/^(no|na|em)\s+/i, ''); at.ref = 1; mexeu = true; } if (x.tipo) { r.tipo = x.tipo; mexeu = true; } if (x.pag) { r.pag = formas.includes(x.pag) ? x.pag : ''; if (!r.pag) out.push(`Essa forma de pagamento não está disponível. Aceitamos ${junta(formas.map(f => FORMAS[f]))}.`); mexeu = true; } if (x.troco) r.troco = x.troco;
    for (const i of x.itens) {
      if (!i.prod) { if (!palavras(i.txt).filter(w => !/^\d+$/.test(w)).length) continue; if (b && !palavras(i.txt.replace(new RegExp(b.nome, 'i'), '')).length) continue; const sauda = /^(oi+|ola|opa|bom|boa|tudo|td|obrigad|valeu|blz)\b/.test(pontua(i.txt)); if (sauda) continue; if (/^\s*\d/.test(i.txt) || x.itens.some(y => y.prod)) { r.obs.push('Pediu e não achei no cadastro: ' + i.txt); out.push(`Não encontrei "${i.txt.replace(/^\d+\s*/, '')}" no cadastro. Deixei anotado para a equipe conferir.`); R.duvida = 1; mexeu = true; } else R.sobrou = (R.sobrou || '') + i.txt + '\n'; continue; }
      if (i.conf === 'certo' || i.conf === 'sempre') { poe(P[i.prod], i.q, i.nota ? { nota: i.nota } : {}); continue; } r.itens.push({ id: 'a' + (at.k = (at.k || 0) + 1), prod: i.prod, q: i.q, conf: 'duvida', ops: i.ops.slice(0, 4), txt: i.txt, ...(i.nota ? { nota: i.nota } : {}) }); mexeu = true;
    }
    if (x.obs.length) { if (x.itens.length || mexeu) r.obs.push(...x.obs); else R.sobrou = (R.sobrou || '') + x.obs.join('\n'); }
    if (at.q && mexeu && at.q.t !== 'fecha') at.q = null;
  }
  if (mexeu || respondeu) { at.nent = at.ruim = 0; if (R.sobrou) r.obs.push(...R.sobrou.trim().split('\n')); }

  // 4. o que dizer agora
  const novo1 = !at.oi; at.oi = 1; const ola = novo1 ? `Oi${nome ? ', ' + nome : ''}! Sou ${L.at?.nome ? L.at.nome + ', a' : 'a'} atendente virtual do ${L.nome}.` : '';
  if (vivo && ['fila', 'sep'].includes(vivo.st) && !vivo.pago && mexeu && novos.length && r.itens.every(i => i.conf === 'certo') && !r.itens.some(i => P[i.prod].falta) && !at.junto) { R.poe = { p: vivo.id, itens: r.itens.map(({ prod, q, nota }) => ({ prod, q, nota })) }; R.fala = `Coloquei ${junta(r.itens.map(i => linha(i, P[i.prod])))} no seu pedido nº ${vivo.num}.`; at.r = novoRasc(); at.q = null; return R; }
  if (!mexeu && !respondeu && !out.length) {
    const sauda = /^(oi+|ola|opa|bom dia|boa tarde|boa noite|tudo bem|td bem|e ai|alo|quero fazer (um|uma) (pedido|compra))( |$)/.test(s), graca = /^(obrigad|valeu|brigad|ok|blz|beleza|👍|ta bom|certo|show)/.test(s);
    if (graca && !r.itens.length) { R.fala = ''; return R; }
    if (sauda || novo1 && !s) { R.fala = `${ola || `Oi${nome ? ', ' + nome : ''}!`} Pode mandar sua lista do jeito que preferir, por texto ou áudio.${cli.ult?.length ? '\nSe quiser repetir a última compra, responda DE SEMPRE.' : ''}`; return R; }
    R.entendeu = false; if (++at.nent >= 2) return humano('Não consegui entender o cliente'); R.fala = at.q ? 'Não entendi bem. ' + at.q.txt : `${ola ? ola + ' ' : ''}Não entendi bem. Pode escrever o produto e a quantidade? Exemplo: 2 arroz, 1 kg de tomate.`; return R;
  }
  const pergunta = (o, t) => { at.rep = at.ultq === t ? (at.rep || 0) + 1 : 0; at.ultq = t; if (at.rep >= 5) humano('A conversa não saiu da mesma pergunta'); at.q = { ...o, txt: t }; out.push(t); }, tot = () => conta({ itens: r.itens.map(i => ({ q: i.q, preco: P[i.prod].preco })), tipo: r.tipo || 'retira', taxa: 0 }).prods;
  if (ola) out.unshift(ola); const certos = [...new Set(novos)].filter(i => r.itens.includes(i) && i.conf === 'certo'); if (certos.length && !fechou) out.push(`Anotei ${junta(certos.map(i => linha(i, P[i.prod])))}.`);
  if (quer === 'total') out.push(`Até agora deu ${dinheiro(tot())}, sem a entrega. O valor certo sai depois de pesar.`);
  const fim = () => { if (!R.humano) R.fala = out.join('\n\n'); return R; };
  if (at.q && !fechou && at.q.t !== 'fecha' && (at.q.t !== 'dados')) { pergunta(at.q, at.q.txt); return fim(); }
  if (quer?.t === 'oferta') { pergunta(quer, 'Quer que eu coloque no pedido? Se quiser mais de um, diga a quantidade.'); return fim(); } if (quer?.t === 'lista') { pergunta(quer, 'Quer algum? Me diga qual e quantos.'); return fim(); }
  if (!r.itens.length) { if (!out.length || mexeu) out.push('Pode mandar os produtos que você precisa.'); return fim(); }
  const f = r.itens.find(i => P[i.prod].falta && i.conf !== 'duvida'); if (f) { const p = P[f.prod], y = procura(p.nome.replace(/\d+([.,]\d+)?\s*(kg|g|ml|l|un)\b/gi, ''), lista.filter(z => !z.off && !z.falta && z.id !== p.id && z.setor === p.setor), 6).filter(z => familia(z.p) === familia(p)).sort((a, b) => Math.abs(a.p.preco - p.preco) - Math.abs(b.p.preco - p.preco))[0]?.p; if (y) { pergunta({ t: 'troca', id: f.id, prod: y.id }, `${p.nome} está em falta hoje. Pode ser ${y.nome} por ${dinheiro(y.preco)}?`); return fim(); } tiraItem(f); out.push(`${p.nome} está em falta hoje, então não coloquei.`); if (!r.itens.length) return fim(); }
  const d = r.itens.find(i => i.conf === 'duvida'); if (d) { const ops = d.ops.map(o => P[o]).filter(p => p && !p.falta), p = P[d.prod]; d.ops = ops.map(p => p.id); if (ops.length > 1) pergunta({ t: 'opc', id: d.id }, `Sobre "${d.txt}", qual você quer?\n${ops.map((p, n) => `${n + 1}. ${p.nome}: ${dinheiro(p.preco)}${p.un === 'kg' ? ' o quilo' : ''}`).join('\n')}`); else if (p.un === 'kg') pergunta({ t: 'peso', id: d.id }, `Quantos quilos de ${curto(p)}? Está ${dinheiro(p.preco)} o quilo.`); else pergunta({ t: 'troca', id: d.id, prod: p.id }, `Sobre "${d.txt}", tenho ${p.nome} por ${dinheiro(p.preco)}. Pode ser?`); return fim(); }
  if (!at.fim && !fechou) { const o = oferecer(S, r, cli, at, L); if (o) { at.of.push(o.p.id); const v = `${o.p.nome} por ${dinheiro(o.p.preco)}${o.p.un === 'kg' ? ' o quilo' : ''}`, n = curto(o.p); pergunta({ t: 'sug', prod: o.p.id }, o.por === 'habito' ? `Você costuma levar ${n}. Vai querer hoje? Tenho ${v}.` : o.por === 'loja' ? `Quem leva ${curto(o.de)} costuma levar ${n} também. Quer? Tenho ${v}.` : `Vai precisar de ${o.termo || n} também? Tenho ${v}.`); return fim(); } }
  if (r.tipo !== 'retira' && r.end && !r.bai) { if (bais.length === 1) r.bai = bais[0].id; else if (cli.end === r.end && S.bai[cli.bai]) r.bai = cli.bai; else { const b = bais.find(b => pontua(r.end).includes(pontua(b.nome))); if (b) r.bai = b.id; } }
  const noMapa = !!(r.geo || r.mapa), semRef = r.tipo !== 'retira' && noMapa && !r.end && !at.ref, semEnd = r.tipo !== 'retira' && !r.end && !noMapa, semBai = r.tipo !== 'retira' && !r.bai && bais.length > 1, semPag = !r.pag, fs = junta(formas.map(f => f === 'pix' ? 'Pix' : FORMAS[f].toLowerCase())).replace(/ e (\S+)$/, ' ou $1');
  if (at.q?.geo && !semRef) at.q = null; if (semRef && at.q?.geo && r.pag && !semBai) { at.ref = 1; return seguinte(); }
  if (semEnd && at.q?.casa && r.pag) { r.end = cli.end; r.geo = cli.geo || null; r.mapa = cli.mapa || ''; r.tipo = 'entrega'; r.bai = S.bai[cli.bai] ? cli.bai : r.bai; at.q = null; return seguinte(); }
  if (semRef || semEnd || semBai || semPag) {
    const casa = semEnd && cli.end && !(at.q?.t === 'dados' && !at.q.casa) ? 1 : 0, l = [];
    if (semEnd) l.push(!casa && at.pediu ? `Falta o endereço: mande a localização atual ou escreva a rua e um ponto de referência${bais.length > 1 ? `, dizendo se é ${junta(bais.map(b => b.nome)).replace(/ e (.+)$/, ' ou $1')}` : ''}. Se não souber mandar a localização, é só dizer.` : casa ? `Entrego em ${cli.end}, como da última vez?` : `Para entregar, mande sua localização atual (não a em tempo real) ou escreva o endereço com um ponto de referência${bais.length > 1 ? ` e se é ${junta(bais.map(b => b.nome)).replace(/ e (.+)$/, ' ou $1')}` : ''}. Se for buscar na loja, é só dizer.`); if (semRef) l.push('A entrega é aí mesmo? Me diga a cor da casa ou um ponto de referência, para o entregador achar.'); if (semEnd && !casa) { R.pedeLoc = 1; at.pediu = 1; } if (!semEnd && semBai) l.push(`É ${junta(bais.map(b => `${b.nome} (${dinheiro(b.taxa)})`)).replace(/ e (.+)$/, ' ou $1')}?`);
    if (semPag) l.push(`Vai pagar com ${fs}?`); if (semEnd && !casa && at.fim && !at.maisum) { at.maisum = 1; l.push('Se lembrar de mais algum item, é só mandar.'); } pergunta({ t: 'dados', casa, ...(semRef ? { geo: 1 } : {}) }, l.join(' ')); return fim();
  }
  return seguinte();
  function seguinte() {
    if (r.tipo !== 'retira' && !r.end && noMapa) r.end = 'Localização no mapa'; const b = S.bai[r.bai], pr = tot(), tx = r.tipo === 'retira' ? 0 : L.gratis && pr >= L.gratis ? 0 : b?.taxa || 0;
    if (!r.pag) { pergunta({ t: 'dados', casa: 0 }, `Vai pagar com ${fs}?`); return fim(); }
    if (fechou) { R.pedido = { ...r, tipo: r.tipo || 'entrega', nome: cli.nome || c.nome || 'Cliente', obs: r.obs.join('\n'), itens: r.itens.map(({ id, prod, q, nota, sug, falta }) => ({ id, prod, q, nota, sug, falta })) }; at.r = novoRasc(); at.q = null; at.of = []; at.fim = 0; at.ref = 0; at.pediu = 0; R.fala = out.join('\n\n'); return R; }
    pergunta({ t: 'fecha' }, `Confere pra mim:\n${r.itens.map(i => `• ${qtdTxt(i.q, P[i.prod].un)} ${P[i.prod].nome}: ${dinheiro(Math.round(i.q * P[i.prod].preco))}`).join('\n')}\n${r.tipo === 'retira' ? 'Você busca na loja' : `Entrega em ${r.end}${noMapa && !/no mapa/.test(r.end) ? ' (com a sua localização)' : ''}: ${tx ? dinheiro(tx) : 'grátis'}`}\nPagamento: ${FORMAS[r.pag]}${r.pag === 'dinheiro' ? (r.troco ? ', troco para ' + dinheiro(r.troco) : ' (se precisar de troco, diga para quanto)') : ''}\nTotal aproximado: ${dinheiro(pr + tx)}. O valor certo sai depois de pesar.${r.itens.some(i => alcool(P[i.prod])) ? '\nBebida alcoólica só é entregue a maior de 18 anos.' : ''}\n\nPosso mandar separar?`); return fim();
  }
}

// ensaio sem gravar nada: o servidor usa para saber se vale chamar a IA
export function entende(S, c, txt, h, ex) { const c2 = structuredClone({ ...c, msgs: [] }), r = atende(S, c2, txt, h, ex); return { bom: r.entendeu && !r.duvida && !r.sobrou && !/entender/.test(r.humano || ''), humano: r.humano, itens: c2.at.r.itens.length }; }
