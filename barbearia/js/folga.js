// Entende o recado do dono no WhatsApp: "amanhã não vamos abrir", "o Cassio não vai trabalhar sábado", "hoje fecho às 16h".
// Só lê o texto (não grava nada), pra dar pra testar sozinho: node testes/folga-frases.mjs
const pad = n => String(n).padStart(2, '0');
export const semAc = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dt = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const soma = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); };
const SEM = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const RM = '(?:janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)', RS = `(?:${SEM.join('|')})(?:[ -]feira)?`;

const valida = (a, m, d) => { const x = new Date(a, m - 1, d, 12); return x.getMonth() === m - 1 && x.getDate() === d ? ymd(x) : ''; };
function comMes(d, m, hj) { const a = +hj.slice(0, 4), x = valida(a, m, d); return x && x < hj ? valida(a + 1, m, d) : x; }
function soDia(d, hj) { let a = +hj.slice(0, 4), m = +hj.slice(5, 7); for (let i = 0; i < 3; i++) { const x = valida(a, m, d); if (x && x >= hj) return x; if (++m > 12) { m = 1; a++; } } return ''; }
function semana(nome, hj, quevem) { const k = SEM.findIndex(s => nome.startsWith(s)); for (let i = quevem ? 1 : 0; i < 8; i++) { const d = soma(hj, i); if (dt(d).getDay() === k) return d; } return ''; }

// todas as datas da frase; devolve também o texto sem elas (pra os números das datas não virarem hora)
export function lerDatas(x, hj) {
  const ds = new Set(); let r = ` ${x} `;
  const faixa = (a, b) => { if (!a || !b) return; if (b < a) return; for (let d = a, n = 0; d <= b && n < 31; d = soma(d, 1), n++) ds.add(d); };
  const tira = (re, f) => { r = r.replace(re, (...m) => { f(m); return ' # '; }); };
  // períodos: "do dia 28 ao dia 30", "de 28/12 a 02/01", "de segunda a quarta"
  tira(new RegExp(`\\b(\\d{1,2})/(\\d{1,2}) (?:a|ao|ate)(?: o)?(?: dia)? (\\d{1,2})/(\\d{1,2})\\b`, 'g'), m => { const a = comMes(+m[1], +m[2], hj); let b = comMes(+m[3], +m[4], hj); faixa(a, b); });
  tira(new RegExp(`\\bdias? (\\d{1,2}) (?:a|ao|ate)(?: o)?(?: dia)? (\\d{1,2})(?: de (${RM}))?\\b(?!\\s*(?:h|:))`, 'g'), m => { const k = m[3] ? MES.indexOf(m[3].slice(0, 3)) + 1 : 0, a = k ? comMes(+m[1], k, hj) : soDia(+m[1], hj), b = k ? comMes(+m[2], k, hj) : a && soDia(+m[2], a); faixa(a, b); });
  tira(new RegExp(`\\b(${RS}|hoje|amanha) (?:a|ate)(?: a| o)? (${RS})\\b`, 'g'), m => { const a = m[1] === 'hoje' ? hj : m[1] === 'amanha' ? soma(hj, 1) : semana(m[1], hj); faixa(a, a && semana(m[2], a)); });
  tira(/\b(\d{4})-(\d{2})-(\d{2})\b/g, m => ds.add(valida(+m[1], +m[2], +m[3])));
  tira(/\b(\d{1,2})\/(\d{1,2})(?:\/\d{2,4})?\b/g, m => ds.add(comMes(+m[1], +m[2], hj)));
  tira(new RegExp(`\\b(?:dias? )?((?:\\d{1,2}(?:\\s*,\\s*|\\s+e\\s+(?:dia )?))*\\d{1,2})(?:o)? de (${RM})\\b`, 'g'), m => m[1].match(/\d+/g).forEach(n => ds.add(comMes(+n, MES.indexOf(m[2].slice(0, 3)) + 1, hj))));
  tira(/\bdias? (\d{1,2}(?:(?:\s*,\s*|\s+e\s+)(?:o )?(?:dia )?\d{1,2}(?!\s*(?:h|:|\d)))*)o?\b(?!\s*(?:h\b|:))/g, m => m[1].match(/\d+/g).forEach(n => ds.add(soDia(+n, hj))));
  tira(/\bdepois de amanha\b/g, () => ds.add(soma(hj, 2)));
  tira(/\bamanha\b/g, () => ds.add(soma(hj, 1)));
  tira(/\b(vespera de natal)\b/g, () => ds.add(comMes(24, 12, hj)));
  tira(/\bnatal\b/g, () => ds.add(comMes(25, 12, hj)));
  tira(/\b(vespera d[eo] ano novo|reveillon)\b/g, () => ds.add(comMes(31, 12, hj)));
  tira(/\bano novo\b/g, () => ds.add(comMes(1, 1, hj)));
  tira(new RegExp(`\\b(proxim[ao] )?(${RS})( que vem)?\\b`, 'g'), m => ds.add(semana(m[2], hj, m[1] || m[3])));
  // "hoje" só vale como dia se não for enfeite de outra data ("hoje aviso que sábado não abre")
  tira(/\bhoje\b/g, () => ds.add(hj));
  ds.delete('');
  return { datas: [...ds].sort(), resto: r.replace(/\s+/g, ' ') };
}

const HR = '(\\d{1,2}|meio[ -]?dia)(?:\\s*[:h]\\s*(\\d{2}))?\\s*(?:hrs?|horas?|h)?(?: da (manha|tarde|noite))?';
// "as 3" numa barbearia que abre das 9 às 19 é 15:00
function hora(n, mi, per, ini) { if (/meio/.test(n)) return '12:' + (mi || '00'); let h = +n; if (h > 23) return ''; if (h < 12 && (per === 'tarde' || per === 'noite' || (!per && h * 60 + 60 <= ini))) h += 12; return `${pad(h)}:${mi || '00'}`; }

const dist = (a, b) => { const l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let p = l[0]; l[0] = i; for (let j = 1; j <= b.length; j++) { const q = l[j]; l[j] = Math.min(q + 1, l[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } } return l[b.length]; };
// nome do barbeiro, aceitando erro de digitação e do corretor ("cassino" = Cassio)
const temNome = (x, nome) => { const n = semAc(nome); return x.split(/[^a-z]+/).some(w => w === n || (n.length >= 5 && w.length >= 5 && w.slice(0, 3) === n.slice(0, 3) && dist(w, n) <= (n.length >= 7 ? 2 : 1))); };

const NAO_E = /\b(sistema|programa|caixa|aplicativo|app|link|site|computador|notebook|pagina|negocio|contrato|pacote|cartao|maquininha|porta|conta)\b/;
const ABRE = 'abrir|abre|abrem|abro|abrimos|funcionar|funciona|funcionamos', TRAB = 'trabalhar|trabalha|trabalham|trabalho|trabalhamos|atender|atende|atendem|atendo|atendemos|cortar|corta|vir|vem|ir|estar|esta|estarei|estara|comparecer|poder (?:ir|vir|trabalhar|atender)';
const AUX = '(?:(?:vai|vou|vamos|vao|ira|irei|iremos|irao|pode|posso|podera|poderei|consigo|consegue|da pra|a gente vai|mais) )*';
const NEG_ABRE = new RegExp(`\\bnao ${AUX}(?:${ABRE})\\b`), NEG_TRAB = new RegExp(`\\b(?:nao|nem) ${AUX}(?:${TRAB})\\b|\\bsem (?:trabalhar|atender)\\b`);
const NEG_FECHA = new RegExp(`\\bnao ${AUX}(?:fechar|fecha|fechamos|fecho|(?:estar |ficar )?fechad[ao])\\b`);
const FECHA = /\b(fechar|fecha|fecharemos|fecharei|fechamos|fecho|fechara)\b|\b(barbearia|salao|vai|vamos|estar|esta|estara|ficar|fica|ficara|ta|tudo|estaremos)( \w+){0,2} fechad[ao]\b|\bfechada\b|\bsem expediente\b|\bnao (tem|vai ter|havera|teremos) (expediente|atendimento)\b/;
const FOLGA = /\b(de folga|folgar|folga|folgo|faltar|ausente|viajar|viajando)\b/, NEG_FOLGA = /\bnao ((vai|vou|e|tem|ter|tera|ta|esta|estar) )*((de|mais) )?(folga|folgar|faltar|viajar)\b/;
const CEDO = /\bmais cedo\b/, TARDE = /\bmais tarde\b/;

// ctx: { hoje:'2026-12-26', barbeiros:[{id,nome}], donoId, equipe:['Breno'], horario: data => ({ini,fim}) }
// Devolve null (não é sobre isso) ou { tipo:'fecha'|'abre'|'desfaz'|'talvez', datas, quem:'todos'|[ids], partes:[[ini,fim]] (vazio = dia todo), falta:'dia'|'quem'|'hora' }
export function lerFolga(txt, ctx) {
  let x = semAc(txt).replace(/[*_~"]/g, '').replace(/\bhj\b/g, 'hoje').replace(/\b(amn|amnh|amanh|amanhan|amanhã)\b/g, 'amanha').replace(/\b(n|nn|num|naum)\b(?= (vai|vou|vamos|abre|abro|trabalh|atend|vem|posso))/g, 'nao').replace(/\s+/g, ' ').trim();
  if (!x || x.length > 400) return null;
  if (/^(desfaz|desfazer|desfaca|desfaz isso|pode desfazer)\W*$/.test(x)) return { tipo: 'desfaz' };
  if (/\?\s*$/.test(x) || /\b(sera que|que horas|quando (abre|fecha))\b/.test(x)) return null;
  // "mas eu vou", "só eu": o pedaço que diz que alguém TRABALHA não entra na conta de quem falta
  const parte = x.split(/\s*[,;.]?\s*\bmas\b\s*/), neg = t => NEG_ABRE.test(t) || NEG_TRAB.test(t) || (FECHA.test(t) && !NEG_FECHA.test(t)) || (FOLGA.test(t) && !NEG_FOLGA.test(t));
  if (parte.length > 1 && neg(parte[0]) && !neg(parte.slice(1).join(' '))) x = parte[0];
  const { datas, resto } = lerDatas(x, ctx.hoje), bs = ctx.barbeiros || [], h = ctx.horario(datas[0] || ctx.hoje), ini = (+h.ini.slice(0, 2)) * 60;
  if (NAO_E.test(resto)) return null;
  const nomes = bs.filter(b => temNome(x, String(b.nome).trim().split(/\s+/)[0])).map(b => b.id);
  const negAbre = NEG_ABRE.test(x), negTrab = NEG_TRAB.test(x) || /\bnao (vou|vai|vamos|vem) (e )?nem\b/.test(resto) || /\bnao (vou|vai|vamos|vem)[\s#,.!]*$/.test(resto), negFecha = NEG_FECHA.test(x), fecha = !negFecha && FECHA.test(x), folga = !NEG_FOLGA.test(x) && FOLGA.test(x);
  // quem trabalha sozinho: "só o Hugo vai trabalhar amanhã" = os outros não vão
  const soUm = !negTrab && !negAbre && !fecha && /\b(so|somente|apenas)( quem)? (o |a |eu )?\w+ (que )?(vai|vem|vou|trabalha|atende|estara)\b/.test(x) && (nomes.length || /\bso eu\b/.test(x)) && !/\bso (vai|vou|vem)\b/.test(x);
  const soPos = !soUm && !negTrab && !negAbre && (/\b(so|somente|apenas)\b/.test(x) || CEDO.test(x) || TARDE.test(x)) && new RegExp(`\\b(${ABRE}|${TRAB}|chegar|chego|chega|vou|vai|sair|saio|sai)\\b`).test(x);
  const chega = !negTrab && !negAbre && !fecha && /\b(vou|vai|vamos) (chegar|sair|abrir|comecar)\b|\b(chego|saio)\b/.test(x) && new RegExp(`\\b(as|la pras|pelas) ${HR}`).test(resto);
  const pos = !negAbre && !negTrab && !fecha && !folga && !soUm && !soPos && !chega && (negFecha || NEG_FOLGA.test(x) || new RegExp(`\\b(vai|vou|vamos|vao|iremos) (sim )?(${ABRE}|${TRAB})\\b|\\b(abre|abrimos|abro) (sim|normal|normalmente)\\b|\\breabrir\\b|\\b(cancela|tira|desfaz) (a |essa )?folga\\b|\\b(trabalha|atende|trabalho|atendo) (sim|normal|normalmente)\\b`).test(x));
  if (!(negAbre || negTrab || fecha || folga || soUm || soPos || chega || pos)) return null;

  // ---- de quem é o recado
  const eu = /\beu\b|\b(vou|irei|trabalho|atendo|folgo|chego|saio|estarei|posso|poderei|consigo)\b/.test(x), geral = /\b(ninguem|a gente|nos|vamos|vao|todos|todo mundo|nenhum|os dois|barbearia|salao|expediente|abrimos|fechamos|funcionamos|trabalhamos|atendemos|estaremos|iremos)\b/.test(x);
  const verboCasa = negAbre || fecha || (new RegExp(`\\b(${ABRE}|fechar|fecha|reabrir)\\b`).test(x) && !nomes.length), donoFala = eu && ctx.donoId;
  let quem;
  if (soUm) { const fica = nomes.length ? nomes : [ctx.donoId]; quem = bs.map(b => b.id).filter(id => !fica.includes(id)); }
  else if (nomes.length && !((negAbre || fecha) && !negTrab && !folga)) quem = [...new Set([...nomes, ...(/\beu\b/.test(x) && donoFala ? [ctx.donoId] : [])])];
  else if (verboCasa || geral) quem = 'todos';
  else if (donoFala) quem = [ctx.donoId];
  else if (eu && bs.length === 1) quem = [bs[0].id];
  else { if ((ctx.equipe || []).some(n => temNome(x, n))) return null; quem = null; }
  if (Array.isArray(quem) && bs.length && quem.length >= bs.length) quem = 'todos';
  if (Array.isArray(quem) && !quem.length) return null;
  const base = { datas, quem };
  if (/\b(talvez|acho que|pode ser que|se der|nao sei se|quem sabe|provavelmente)\b/.test(x)) return { ...base, tipo: 'talvez' };
  if (pos) return datas.length ? { ...base, tipo: 'abre' } : null;

  // ---- parte do dia (sem isso, é o dia todo)
  const so = soPos || chega, F = t => ({ m: resto.match(new RegExp(t)) }), H = (m, i) => hora(m[i], m[i + 1], m[i + 2], ini);
  let partes = [], falta = '', m;
  const abreH = /\b(abrir|abre|abro|abrimos|chegar|chego|chega|comecar|comeca)\b/.test(x);
  if ((m = F(`\\b(?:das|de|da) ${HR} (?:as|ate as|ate|a) ${HR}`).m)) { const a = H(m, 1), b = H(m, 4); partes = so ? [['', a], [b, '']] : [[a, b]]; }
  else if ((m = F(`\\b(?:a partir d[ae]s?|depois d[ae]s?|apos as) ${HR}`).m)) partes = so ? [['', H(m, 1)]] : [[H(m, 1), '']];
  else if ((m = F(`\\bate (?:as |a |o )?${HR}`).m)) partes = so ? [[H(m, 1), '']] : [['', H(m, 1)]];
  else if ((m = F(`\\b(?:as|la pras|pelas|pras|ao|a) ${HR}`).m)) { if (negTrab || negAbre) falta = 'hora'; else partes = abreH && !fecha ? [['', H(m, 1)]] : [[H(m, 1), '']]; }
  else if (/\b(de|pela|a|na|parte da) tarde\b/.test(resto) && !TARDE.test(resto)) partes = so ? [['', '12:00']] : [['12:00', '']];
  else if (/\b(de|pela|na|parte da) manha\b/.test(resto)) partes = so ? [['12:00', '']] : [['', '12:00']];
  else if (CEDO.test(x) || TARDE.test(x) || chega) falta = 'hora';
  else if (so) return null; // "só vou trabalhar amanhã": não dá pra saber o que fecha
  if (partes.flat().some(v => v === undefined)) falta = 'hora';
  if (!datas.length) { // "não vou trabalhar" sem dia: pergunta, não adivinha
    if (/\bagora\b/.test(x) || CEDO.test(x)) base.datas = [ctx.hoje]; else falta = falta || 'dia'; }
  if (!quem) falta = 'quem';
  return { ...base, tipo: 'fecha', partes, ...(falta ? { falta } : {}) };
}

// ---- avisos pro cliente (site e Bia). a = { d, todos:1 } ou { d, b, nome }, com ini/fim quando é só parte do dia
const DS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], hc = h => h.replace(':00', 'h').replace(/^0/, '');
export const diaTxt = (d, hj) => `${d === hj ? 'hoje' : d === soma(hj, 1) ? 'amanhã' : DS[dt(d).getDay()]}, ${d.slice(8)}/${d.slice(5, 7)}`;
export function parteTxt(a, casa) {
  if (!a.ini && !a.fim) return casa ? 'a barbearia não abre' : 'não atende';
  if (a.ini && a.fim) return `${casa ? 'a barbearia fecha' : 'não atende'} das ${hc(a.ini)} às ${hc(a.fim)}`;
  if (casa) return a.ini ? `a barbearia fecha às ${hc(a.ini)}` : `a barbearia abre às ${hc(a.fim)}`;
  return a.ini ? `atende só até as ${hc(a.ini)}` : `atende só a partir das ${hc(a.fim)}`;
}
const maiu = t => t.charAt(0).toUpperCase() + t.slice(1), eLista = a => a.length > 1 ? `${a.slice(0, -1).join('; ')} e ${a.at(-1)}` : a[0] || '';
// junta os dias com o mesmo aviso numa frase só: "Hoje, 26/12 e amanhã, 27/12 a barbearia não abre."
export function frasesAviso(avs, hj) {
  const g = new Map(); for (const a of [...avs].sort((x, y) => x.d.localeCompare(y.d))) { const k = [a.todos ? '' : a.b, a.ini || '', a.fim || ''].join('|'); if (!g.has(k)) g.set(k, { a, ds: [] }); g.get(k).ds.push(a.d); }
  return [...g.values()].map(({ a, ds }) => {
    const seg = ds.length > 2 && ds.every((d, i) => !i || d === soma(ds[i - 1], 1)), quando = seg ? `de ${diaTxt(ds[0], hj)}, até ${diaTxt(ds.at(-1), hj)}` : eLista(ds.map(d => diaTxt(d, hj)));
    return a.todos ? `${maiu(quando)}: ${parteTxt(a, true)}.` : `${maiu(quando)}: ${a.nome} ${parteTxt(a, false)}.`;
  });
}
