/* Resumo da noite: o servidor manda ao dono quando a loja fecha, e o painel mostra no Início. A mesma conta nos dois lugares.
   A noite vai de um fechamento ao outro, com folga para a mesa que paga depois da hora. Hora da Bahia. */
(function (g) {
  'use strict';
  const H = 36e5, D = 24 * H, FUSO = -3 * H, DIA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const min = (h, p) => { const m = /^(\d{1,2}):(\d{2})$/.exec(h || ''); return m ? (+m[1] % 24) * 60 + +m[2] : p; }, dia0 = t => Math.floor((t + FUSO) / D) * D - FUSO, local = t => new Date(t + FUSO);
  // último fechamento que já passou: quando fechou, o período que conta e o dia em que abriu
  function ultima(loja, agora) {
    const a = min(loja.abre, 1080), f = min(loja.fecha, 1410), fechada = ((a - f + 1440) % 1440) * 6e4, folga = Math.min(4 * H, fechada / 2);
    let c = dia0(agora) + f * 6e4; if (c > agora) c -= D; return { fecha: c, de: c - D + folga, ate: c + folga, abriu: c - (D - fechada), noite: a >= 960 || f <= a };
  }
  const conta = (S, de, ate, ex) => {
    const v = (S.vendas || []).filter(x => (ex || !x.demo) && x.em >= de && x.em < ate), it = {}, hr = {}; let t = 0; const nt = [];
    for (const x of v) { t += +x.total || 0; const h = local(x.em).getUTCHours(); hr[h] = (hr[h] || 0) + (+x.total || 0); if (x.nota) nt.push(x.nota); for (const i of x.itens || []) it[i.nome] = (it[i.nome] || 0) + (+i.qtd || 0); }
    const p = Object.entries(hr).sort((a, b) => b[1] - a[1])[0];
    return { n: v.length, total: Math.round(t * 100) / 100, media: v.length ? t / v.length : 0, itens: Object.entries(it).sort((a, b) => b[1] - a[1]).slice(0, 3), pico: p ? +p[0] : null, nota: nt.length ? nt.reduce((a, b) => a + b, 0) / nt.length : 0 };
  };
  function resumo(S, u, ex) { const r = conta(S, u.de, u.ate, ex), a = conta(S, u.de - 7 * D, u.ate - 7 * D, ex); const w = DIA[local(u.abriu).getUTCDay()]; return { ...r, dia: w, nome: (u.noite ? 'noite de ' : '') + w, dif: a.total > 0 && r.total > 0 ? Math.round((r.total / a.total - 1) * 100) : null }; }
  const R = v => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.'), pico = h => `das ${h}h às ${(h + 1) % 24}h`, ultimo = d => /o$/.test(d) ? 'último ' + d : 'última ' + d;
  const compara = r => r.dif == null ? '' : r.dif === 0 ? `Igual ${/o$/.test(r.dia) ? 'ao' : 'à'} ${ultimo(r.dia)}` : `${Math.abs(r.dif)}% ${r.dif > 0 ? 'acima' : 'abaixo'} d${/o$/.test(r.dia) ? 'o' : 'a'} ${ultimo(r.dia)}`;
  const aviso = r => ({ titulo: `${r.nome[0].toUpperCase() + r.nome.slice(1)}: ${R(r.total)}`, texto: [`${r.n} ${r.n === 1 ? 'venda' : 'vendas'}, média de ${R(r.media)}`, r.itens[0] && `Mais pedido: ${r.itens[0][0]} (${r.itens[0][1]})`, r.pico != null && `Mais movimento ${pico(r.pico)}`, compara(r)].filter(Boolean).join('. ') });
  // dias inteiros de trabalho sem nenhuma venda. Folga não conta; loja que ainda não começou a usar também não
  function parada(S, agora) {
    const v = (S.vendas || []).filter(x => !x.demo); if (v.length < 3) return { dias: 0, ult: 0 }; const ult = v.reduce((m, x) => Math.max(m, x.em || 0), 0), l = S.loja || {}, hj = dia0(agora); let n = 0;
    for (let d = dia0(ult) + D; d < hj && n < 60; d += D) { const w = local(d).getUTCDay(); if (w !== l.folga && !(l.folgas || []).includes(w)) n++; } return { dias: n, ult };
  }
  // cartão do Início, só para o dono
  function cartao() {
    if (!modOn('resumo')) return ''; const r = resumo(S, ultima(S.loja, Date.now()), DEMO_PC); if (!r.n) return ''; const c = compara(r), li = (t, v) => `<div class="tot small"><span class="mut">${t}</span><b>${v}</b></div>`;
    return `<div class="card rn"><div class="row sp"><h3 style="margin:0">${esc(r.nome[0].toUpperCase() + r.nome.slice(1))}</h3><b class="rn-t">${brl(r.total)}</b></div>${c ? `<p class="small ${r.dif >= 0 ? 'vu' : 'vd'}" style="margin:2px 0 8px">${c}</p>` : ''}
      ${li('Vendas', r.n)}${li('Média por venda', brl(r.media))}${li('Mais pedidos', r.itens.map(i => `${esc(i[0])} (${i[1]})`).join(', '))}${li('Mais movimento', pico(r.pico))}${r.nota ? li('Nota dos clientes', r.nota.toFixed(1).replace('.', ',')) : ''}
      ${NUV && PC.equipe && PC.papel === 'dono' ? PCNuvem.avisoLigado() ? '<p class="mut small" style="margin:8px 0 0">Também chega neste celular quando a loja fecha.</p>' : '<div style="margin-top:10px">' + PCNuvem.botaoAviso('Receber no celular quando fechar') + '</div>' : ''}</div>`;
  }
  // link de avaliação do Google. Aparece para todos, com nota boa ou ruim: escolher só quem gostou é contra as regras do Google
  const linkG = u => /^https:\/\/(g\.page|maps\.app\.goo\.gl|share\.google|g\.co|goo\.gl|(www\.|search\.|maps\.)?google\.com(\.br)?)\/\S+$/.test(String(u || '').trim());
  const google = () => linkG(S.loja.googleAv) ? `<a class="btn av-g" target="_blank" rel="noopener" href="${esc(S.loja.googleAv)}">Avaliar no Google</a>` : '';
  g.PCResumo = { ultima, resumo, aviso, parada, cartao, linkG, google };
})(globalThis);
