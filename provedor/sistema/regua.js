/* Régua de cobrança: decide qual aviso cada fatura recebe hoje e escreve o texto. Só conta, sem tela e sem banco,
   para a mesma regra servir à lista da equipe (real.js) e, quando houver WhatsApp oficial, ao envio pelo servidor. */
globalThis.REGUA = (() => {
  const DIA = 864e5, NOME = { '-3': ['3 dias antes', 'Lembrete'], 0: ['No dia', 'Vence hoje'], 3: ['3 dias depois', 'Passou batido?'], 7: ['7 dias depois', 'Aviso dos 15 dias'], 12: ['12 dias depois', 'Propor dividir'] };
  // f = fatura, c = cliente, regua = [[dia, ligado]], hoje = meia-noite. Devolve o dia da régua ou null.
  function passo(f, c, regua, hoje) {
    if (!f || !c || f.pago || f.diz || c.apagado || c.st === 'cancelado' || (f.prom && f.prom >= hoje) || (c.confia && c.confia >= hoje)) return null;   // pagou, disse que pagou, pediu prazo ou foi liberado: não incomoda
    const n = Math.round((hoje - f.venc) / DIA), l = regua.filter(r => r[1] && r[0] <= n).map(r => r[0]); if (!l.length) return null; const d = Math.max(...l); if (d < 0 && n >= 0) return null;   // lembrete de "vai vencer" não sai depois do vencimento
    const ja = Object.keys(f.av || {}).map(Number); return ja.some(j => j >= d) || Object.values(f.av || {}).some(t => t >= hoje) ? null : d;   // cada aviso uma vez, e nunca dois no mesmo dia
  }
  const texto = (d, { nome, empresa, valor, venc, fim, hoje }) => { const n = Math.round((hoje - venc.t) / DIA), oi = `Oi, ${nome}! Aqui é da ${empresa}.\n\n`; return oi + ({ '-3': `A sua fatura de ${valor} vence ${n === -1 ? 'amanhã' : 'em ' + venc.s}.`, 0: n === 0 ? `A sua fatura de ${valor} vence hoje.` : `A sua fatura de ${valor} venceu em ${venc.s}.`, 3: `A fatura de ${valor}, que venceu em ${venc.s}, ainda está em aberto. Pode ter passado batido.`, 7: `A sua fatura de ${valor}, que venceu em ${venc.s}, continua em aberto.\n\nEste é o aviso de atraso: a partir de ${fim}, a internet pode ser suspensa.`, 12: `A sua fatura de ${valor}, que venceu em ${venc.s}, continua em aberto. Se ficar mais fácil, dá para dividir. É só responder aqui.` }[d]); };
  return { NOME, passo, texto };
})();
