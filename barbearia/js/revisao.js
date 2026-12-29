// REVISÃO E CONFERÊNCIA DA BIA (Hangel, 29/12/2026). Só contas em cima do texto, sem tela e sem banco: dá para testar no Node (testes/revisao.mjs).
const lim = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[*_]/g, '').replace(/\s+/g, ' ').trim();
const RESUMO = /\bconfirma( a mudanca)?\?/, MARCOU = /\bconfirmado\b|\bmudei seu horario\b/;
const SIM = /^(sim|s|pronto|pode( sim| marcar| ser)?|isso( mesmo)?|confirm\w*|so confirm\w*|fechado|fechou|ok|okay|beleza|blz|bora|perfeito|certo|combinado|ta (bom|certo|otimo)|quero|show|top)\b/;
export const disseSim = t => { const x = lim(t); return SIM.test(x) && !/\?|\bnao\b|\b(mas|so que|outr[oa]|mudar|trocar|fila|cancel\w*|desmarc\w*)\b/.test(x) && x.split(' ').length <= 9; };

// ---- CONFERIR ANTES DE MANDAR: devolve o motivo se a resposta não combina com o que o cliente disse ('' = pode mandar)
// c: { ult: última fala dela, txt, resp, barb: barbeiro que o cliente disse, hora: 'HH:MM' que ele disse, barbs: nomes, agora: minutos }
export function confere({ ult = '', txt = '', resp = '', barb = '', hora = '', barbs = [], agora = 0 }) {
  const u = lim(ult), r = lim(resp), x = lim(txt), resumo = RESUMO.test(r), fechou = MARCOU.test(r);
  if (RESUMO.test(u) && disseSim(txt) && !(resumo || fechou || /ja esta marcad|sobrenome|seu nome|como voce se chama|ocupad|nao (esta|tenho|tem|atende|abre|achei)|lotou|atendente/.test(r))) return 'sim';
  const ditos = barbs.filter(b => new RegExp(`\\b${lim(b)}\\b`).test(x)), nega = /\bnao\b/.test(x);
  if ((resumo || fechou) && barb && ditos.length <= 1 && !nega) { const m = r.match(/ com ([a-z]+)/); if (m && barbs.some(b => lim(b) === m[1]) && m[1] !== lim(barb)) return 'barbeiro'; }
  if ((resumo || fechou) && hora && !nega) { const hs = r.match(/\bas \d{2}:\d{2}\b/g) || []; if (hs.length && !hs.some(h => h.slice(3) === hora)) return 'hora'; }
  if (resumo || fechou || /da fila/.test(r)) for (const m of r.matchAll(/(?:hoje \(\d\d\/\d\d\) as|por volta das) (\d\d):(\d\d)/g)) if (+m[1] * 60 + +m[2] < agora - 5) return 'passou';
  return '';
}
export const MOTIVO = {
  sim: 'O cliente disse sim e ela ia responder outra coisa (segurei antes de mandar)', barbeiro: 'Ia confirmar com o barbeiro trocado', hora: 'Ia confirmar com a hora trocada', passou: 'Ia dar uma hora que já passou (segurei antes de mandar)',
  naoEnt: 'Ela não entendeu', repetiu: 'Repetiu a mesma mensagem', chamou: 'Precisou chamar um atendente', simPerdido: 'O cliente disse sim e não ficou marcado', corrigiu: 'O cliente corrigiu a resposta dela', parou: 'Cliente ficou sem horário',
};

// ---- REVISÃO DO DIA: as conversas que valem uma olhada. marcou(c, desde) diz se ele ficou com horário ou na fila depois disso
export function suspeitas(convs, { agora = Date.now(), dias = 2, feitas = new Set(), marcou = () => false } = {}) {
  const out = [], de = agora - dias * 864e5;
  for (const c of convs || []) {
    const ms = (c.msgs || []).filter(m => m && m.em), ja = new Set();
    const poe = (i, m) => { const dia = String(ms[i].em).slice(0, 10), k = `${c.id}|${m}|${ms[i].em}`; if (ja.has(m + dia)) return; ja.add(m + dia); if (!feitas.has(k)) out.push({ k, conv: c.id, nome: c.nome || 'Cliente', m, em: ms[i].em, trecho: ms.slice(Math.max(0, i - 3), i + 2).map(y => ({ de: y.de, t: String(y.t || '').slice(0, 280) })) }); };
    ms.forEach((y, i) => {
      if (Date.parse(y.em) < de) return;
      const t = lim(y.t), ant = [...ms.slice(0, i)].reverse(), cli = ant.find(z => z.de === 'cli'), bot = ant.find(z => z.de !== 'cli');
      if (y.de === 'bot' && !y.auto) {
        if (y.conf) poe(i, y.conf);
        if (/^nao entendi/.test(t)) poe(i, 'naoEnt');
        if (/(ja chamei|vou chamar) (o|um) atendente|ja chamei a equipe/.test(t) && !/atendente|humano|pessoa|falar com|reclam/.test(lim(cli?.t))) poe(i, 'chamou');
        if (bot && bot.de === 'bot' && ant[0] !== bot && lim(bot.t) === t && t.length > 25 && Date.parse(y.em) - Date.parse(bot.em) < 30 * 6e4) poe(i, 'repetiu');
      }
      if (y.de === 'cli') {
        if (/^(nao (e|foi|era) (isso|esse|essa)|(ta|esta|ficou) errad|voce (errou|nao entendeu)|eu (disse|falei|pedi)\b)/.test(t) && bot?.de === 'bot') poe(i, 'corrigiu');
        if (bot?.de === 'bot' && RESUMO.test(lim(bot.t)) && disseSim(y.t)) { const dep = ms.slice(i + 1).filter(z => z.de !== 'cli'), prox = dep[0]; if (prox?.de === 'bot' && !MARCOU.test(lim(prox.t)) && !/ja esta marcad|sobrenome|seu nome/.test(lim(prox.t)) && !marcou(c, y.em)) poe(i, 'simPerdido'); }
      }
    });
    const u = ms.at(-1), i = ms.length - 1; // ela perguntou, ele sumiu e não ficou marcado
    if (u?.de === 'bot' && !u.auto && Date.parse(u.em) >= de && agora - Date.parse(u.em) > 36e5 && (RESUMO.test(lim(u.t)) || /que horas|qual (deles|prefere|servico)|qual horario/.test(lim(u.t))) && ms.filter(z => z.de === 'cli' && Date.parse(z.em) > Date.parse(u.em) - 36e5).length >= 2 && !marcou(c, ms[Math.max(0, i - 6)].em)) poe(i, 'parou');
  }
  return out.sort((a, b) => (a.em < b.em ? 1 : -1));
}
// tira nome e telefone antes de guardar ou mandar para a HR Smart (LGPD)
export function semNome(t, nome) {
  let x = String(t || '').replace(/(?:\+?55\s?)?\(?\d{2}\)?[\s.-]?9?\s?\d{4}[\s.-]?\d{4}/g, '[telefone]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[e-mail]');
  for (const p of String(nome || '').split(/\s+/).filter(y => y.length > 2 && y !== 'Cliente')) x = x.replace(new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '[cliente]');
  return x;
}
