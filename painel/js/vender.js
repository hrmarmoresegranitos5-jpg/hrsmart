// HR Smart · Vender: fila do dia, mensagem certa para cada etapa, proposta e fechamento (vira cliente, implantação e acesso).
// Nada é enviado sozinho: cada mensagem abre no WhatsApp para o Hangel conferir e mandar, uma loja por vez.
export const IMPLANTACAO = { barbearia: 199, mercadinho: 299, padaria: 299, unhas: 99, olhar: 99, completo: 99, marmoraria: 349, atelie: 99, fotos: 49 }; // sugestão de partida, o valor é digitado em cada proposta
const SO_VALOR = { bar: [249, 119.9] }; // tem preço na tabela, mas ainda não roda em loja: não entra na fila como ramo pronto
const MESES_GRATIS = 3, metade = v => Math.round(v * 50) / 100; // promoção de primeiro cliente da área (docs/PADRAO-ORCAMENTO-HR.md)
const SIS = { barbearia: 'Barbearia', mercadinho: 'Mercadinho', padaria: 'Mercadinho', unhas: 'Estúdio de unhas', olhar: 'Sobrancelhas e cílios', completo: 'Estúdio completo', marmoraria: 'Marmoraria', atelie: 'Ateliê de costura', fotos: 'Fotos na nuvem', celulares: 'Ordem de serviço (assistência)', roupas: 'Loja / vitrine', bar: 'Pedido Certo (lanchonete)' };
const DOR = {
  fotos: 'Seu celular vive cheio de foto do trabalho?',
  atelie: 'Hoje as medidas e as encomendas ficam no caderno ou no celular?',
  marmoraria: 'Hoje o orçamento de uma bancada você faz na calculadora ou já usa algum sistema?',
  barbearia: 'Hoje, quando o cliente quer marcar, ele chama no WhatsApp ou marca sozinho pelo link?',
  mercadinho: 'Hoje o fiado e o estoque de vocês ficam no caderno ou já usam algum sistema?',
  padaria: 'Hoje as encomendas e o caixa de vocês ficam no caderno ou já usam algum sistema?',
  unhas: 'Hoje você marca suas clientes no caderno ou pelo WhatsApp mesmo?', olhar: 'Hoje você marca suas clientes no caderno ou pelo WhatsApp mesmo?', completo: 'Hoje você marca suas clientes no caderno ou pelo WhatsApp mesmo?',
};
const GANHO = {
  bar: 'O garçom anota no celular, a cozinha recebe na hora, a conta da mesa sai certa e você vê o movimento da noite de onde estiver.',
  fotos: 'Você tira a foto e ela vai para a nuvem sem encher o celular. Depois manda um álbum bonito para a cliente escolher.',
  atelie: 'Você anota a encomenda no celular e as medidas da cliente ficam guardadas para a próxima vez.',
  marmoraria: 'Você põe as medidas no celular e a proposta sai com a pedra, o valor à vista e no cartão, na frente do cliente.',
  barbearia: 'O cliente marca sozinho pelo link, você vê a agenda e a fila no celular e a comissão de cada barbeiro sai pronta.',
  mercadinho: 'Caixa com leitor e balança, fiado com o nome de cada um e o que vendeu no dia aparecendo no seu celular.',
  padaria: 'Pão por peso, encomenda com data e o caixa do dia aparecendo no seu celular.',
  unhas: 'A cliente marca sozinha pelo link e o sistema mostra quem já está na hora de voltar.', olhar: 'A cliente marca sozinha pelo link e a ficha de cada uma fica guardada.', completo: 'A cliente marca sozinha pelo link e o sistema mostra quem já está na hora de voltar, em cada serviço.',
};
const RESP = [ // como foi a conversa: [chave, texto, etapa, dias até o próximo passo, o que fazer, o que responder]
  ['nresp', 'Não respondeu', null, 4, 'Tentar de novo', 'Mande só mais uma vez. Se não vier resposta, passe lá: aqui na cidade, pessoalmente vale mais.'],
  ['quer', 'Quer ver', 'contato', 0, 'Mostrar a demonstração', 'Combine 10 minutos na loja e mostre no aparelho da pessoa, com o nome da loja dela.'],
  ['pensa', 'Vai pensar', 'negocia', 3, 'Perguntar o que ficou em dúvida', '"Claro. Só para eu te ajudar: a dúvida é no preço, no jeito de usar ou em passar os dados?"'],
  ['caro', 'Achou caro', 'negocia', 5, 'Oferecer o teste de 7 dias', 'Não baixe o preço na hora. Ofereça: "Usa 7 dias sem pagar. Se não ajudar, você não me deve nada."'],
  ['tem', 'Já usa outro', 'negocia', 15, 'Perguntar do que falta no outro', '"O que você sente falta nele?" Anote a resposta: é por aí que a venda entra.'],
  ['nao', 'Não quer agora', 'perdido', 0, '', 'Agradeça e peça uma indicação: "Conhece alguém que ia gostar?"'],
];

export function vender(C) {
  const { S, $, esc, brl, I, DB, ACT, IN, sheet, shTop, fechar, toast, render, topo, hoje, addDays, dataCurta, novoId, mesAdd, mesNome, slugB, SEG, ETAPAS, etapaNome, SUG, SISTEMAS, prospects, salva, urlDe, telZap, waLink, gerar, abrirCli, telLimpo } = C;
  const acha = id => prospects().find(p => p.id === id), aberto = p => !['fechado', 'perdido'].includes(p.etapa), pronto = p => !!IMPLANTACAO[p.seg];
  const marca = (id, d) => salva(prospects().map(p => p.id === id ? { ...p, ...d, atualizadoEm: new Date().toISOString() } : p));
  const META = () => S.cfg?.metaVendas || 3, POR_DIA = 5;
  const falouHoje = p => (p.contatos || []).some(c => c.em === hoje());
  const nomeP = p => (p.dono || '').split(' ')[0];
  const oi = p => `Oi${nomeP(p) ? ', ' + nomeP(p) : ''}! Tudo bem? Aqui é o Hangel, da HR Smart, de Pilão Arcado.`;
  const sisDe = p => (SEG[p.seg] || SEG.outro).sistema.toLowerCase();
  function passo(p) {
    const n = (p.contatos || []).length;
    if (p.etapa === 'novo') return { t: 'Primeiro contato', b: 'Chamar', vai: 'contato', d: 2, msg: `${oi(p)}\n\nEu faço sistema para negócio aqui da região e queria te fazer uma pergunta rápida. ${DOR[p.seg] || 'Hoje vocês controlam as vendas no caderno ou já usam algum sistema?'}` };
    if (p.etapa === 'contato') return { t: 'Mandar a demonstração', b: 'Mandar demonstração', vai: 'demo', d: 2, msg: `${oi(p)}\n\nSeparei para você ver o ${sisDe(p)}. ${GANHO[p.seg] || ''}\n\nPode abrir e mexer à vontade, os dados são de exemplo:\n${urlDe(p)}\n\nPosso passar aí e te mostrar em 10 minutos?` };
    if (p.etapa === 'demo') return { t: n > 2 ? 'Oferecer o teste' : 'Perguntar se abriu', b: 'Perguntar', vai: 'demo', d: 3, msg: n > 2 ? `${oi(p)}\n\nSe quiser, eu deixo o sistema pronto com o nome da ${p.nome} e você usa 7 dias sem pagar. Depois você decide. Quer que eu prepare?` : `${oi(p)}\n\nConseguiu abrir o sistema que te mandei? Qualquer dúvida eu te explico por aqui ou passo aí.` };
    return { t: 'Combinar o teste de 7 dias', b: 'Oferecer o teste', vai: 'negocia', d: 3, msg: `${oi(p)}\n\nEu deixo tudo pronto com o nome da ${p.nome}, ensino vocês a usar e são 7 dias sem pagar. Qual dia fica melhor para eu passar aí?` };
  }
  function fila() {
    const h = hoje(), ps = prospects().filter(aberto).filter(p => !falouHoje(p) || (p.prox && p.prox <= h && p.marcado));
    const venc = ps.filter(p => p.prox && p.prox <= h).sort((a, b) => ETAPAS.findIndex(e => e[0] === b.etapa) - ETAPAS.findIndex(e => e[0] === a.etapa) || a.prox.localeCompare(b.prox));
    const semData = ps.filter(p => !p.prox && p.etapa !== 'novo');
    const novos = ps.filter(p => !p.prox && p.etapa === 'novo' && pronto(p)).sort((a, b) => !!telZap(b.zap) - !!telZap(a.zap));
    const feitos = prospects().filter(falouHoje).length, l = [...venc, ...semData];
    return { l: [...l, ...novos.slice(0, Math.max(0, POR_DIA - feitos - l.length))], feitos };
  }
  const linhaFila = p => { const x = passo(p), z = telZap(p.zap), n = (p.contatos || []).length;
    return `<div class="vf"><button class="vf-i" data-act="vAbrir" data-id="${p.id}"><b>${esc(p.nome)}</b><small>${esc((SEG[p.seg] || SEG.outro).nome)} · ${esc(p.prox && p.passo ? p.passo : x.t)}${p.prox && p.prox < hoje() ? ` · <b class="neg">era ${dataCurta(p.prox)}</b>` : ''}${n ? ` · ${n} contato${n > 1 ? 's' : ''}` : ''}</small></button>
      <div class="vf-b"><button class="btn sm pri" data-act="${z ? 'vChamar' : 'vCopiarMsg'}" data-id="${p.id}">${z ? I.wa + x.b : I.copy + 'Copiar mensagem'}</button><button class="btn sm" data-act="vComoFoi" data-id="${p.id}">Como foi?</button></div></div>`; };

  function tela(resto) {
    const ps = prospects(), f = fila(), mes = hoje().slice(0, 7), fech = ps.filter(p => p.etapa === 'fechado'), noMes = fech.filter(p => (p.fechadoEm || '').startsWith(mes));
    const ent = noMes.reduce((t, p) => t + (+p.venda?.mes || 0), 0), quente = ps.filter(p => ['demo', 'negocia'].includes(p.etapa));
    const filtro = S.vFiltro || 'todos', t = (S.vBusca || '').toLowerCase(), cont = k => ps.filter(p => p.etapa === k).length;
    const lista = ps.filter(p => (filtro === 'todos' ? aberto(p) : p.etapa === filtro) && (!t || (p.nome + ' ' + (p.dono || '') + ' ' + (p.end || '') + ' ' + (SEG[p.seg]?.nome || '')).toLowerCase().includes(t)))
      .sort((a, b) => ETAPAS.findIndex(e => e[0] === b.etapa) - ETAPAS.findIndex(e => e[0] === a.etapa) || pronto(b) - pronto(a) || (a.prox || '9').localeCompare(b.prox || '9') || a.nome.localeCompare(b.nome));
    return `${topo('Vender', 'Quem chamar hoje, o que falar e como fechar', `<button class="btn" data-act="vColar">${I.copy}<span class="hm">Colar lista</span></button><button class="btn pri" data-act="vNovo">${I.plus}<span class="hm">Nova loja</span></button>`)}
    <div class="kpis k3 kv"><button class="kpi" data-act="vMeta"><small>Vendas em ${mesNome(mes).split('/')[0]}</small><b class="${noMes.length >= META() ? 'ok' : ''}">${noMes.length} de ${META()}</b><span>${ent ? `+ ${brl(ent)} por mês` : 'toque para mudar a meta'}</span></button>
      <div class="kpi"><small>Falei hoje</small><b>${f.feitos} de ${POR_DIA}</b><span>${f.feitos >= POR_DIA ? 'meta do dia feita' : 'lojas por dia'}</span></div>
      <div class="kpi"><small>Perto de fechar</small><b>${quente.length}</b><span>viram ou estão negociando</span></div></div>
    <section class="card"><h3>${I.bell} Fazer hoje</h3>${f.l.length ? f.l.map(linhaFila).join('') : `<div class="vazio">${I.check}<b>${ps.length ? 'Nada para hoje' : 'Sua lista está vazia'}</b><span>${ps.length ? (f.feitos ? 'Você já falou com quem precisava. Se quiser adiantar, abra uma loja da lista.' : 'Cadastre lojas de um ramo com sistema pronto: barbearia, estúdio de beleza, mercadinho ou padaria.') : 'Cadastre a primeira loja ou cole uma lista.'}</span></div>`}</section>
    ${resto.pesquisa}
    <div class="v-fil"><div class="seg-f">${[['todos', 'Em aberto'], ...ETAPAS].map(([k, n]) => `<button class="${filtro === k ? 'on' : ''}" data-act="vFiltro" data-f="${k}">${n}${k !== 'todos' ? ` <i>${cont(k)}</i>` : ''}</button>`).join('')}</div><input id="vBusca" placeholder="Buscar loja" value="${esc(S.vBusca || '')}"></div>
    <div class="card v-lst">${lista.map(p => `<button class="v-r" data-act="vAbrir" data-id="${p.id}"><span><b>${esc(p.nome)}</b><small>${esc((SEG[p.seg] || SEG.outro).nome)}${p.prox && aberto(p) ? ` · ${p.prox < hoje() ? 'era ' : ''}${dataCurta(p.prox)}` : ''}${pronto(p) || !aberto(p) ? '' : ' · sistema ainda não vendido'}</small></span><i class="chip ${{ demo: 'aberta', contato: 'aberta', negocia: 'vence', fechado: 'paga' }[p.etapa] || ''}">${etapaNome(p.etapa)}</i></button>`).join('') || `<div class="vazio"><b>Nada aqui</b><span>${ps.length ? 'Troque o filtro ou a busca.' : 'As lojas que você cadastrar aparecem aqui.'}</span></div>`}</div>
    ${resto.demos}`;
  }

  // ---- ficha da loja
  ACT.vAbrir = el => { const p = acha(el.dataset.id); if (!p) return; const x = passo(p), z = telZap(p.zap), ab = aberto(p);
    sheet(`${shTop(esc(p.nome), `${esc((SEG[p.seg] || SEG.outro).nome)} · ${etapaNome(p.etapa)}`)}
      ${pronto(p) || !ab ? '' : '<p class="aviso">Este ramo ainda não tem um sistema da HR Smart rodando em loja. Antes de prometer prazo, confirme o que falta.</p>'}
      ${ab ? `<div class="vp"><small>Próximo passo${p.prox ? ' · ' + dataCurta(p.prox) : ''}</small><b>${esc(p.prox && p.passo ? p.passo : x.t)}</b><p>${esc(x.msg)}</p><div class="app-b">${z ? `<button class="btn sm wa" data-act="vChamar" data-id="${p.id}">${I.wa}Abrir no WhatsApp</button>` : ''}<button class="btn sm" data-act="vCopiarMsg" data-id="${p.id}">${I.copy}Copiar mensagem</button></div></div>` : ''}
      <div class="app-b vp-b">${ab ? `<button class="btn sm" data-act="vComoFoi" data-id="${p.id}">Como foi a conversa?</button><button class="btn sm" data-act="vProposta" data-id="${p.id}">Fazer proposta</button><button class="btn sm ok" data-act="vFechar" data-id="${p.id}">${I.check}Fechou</button>` : p.cliente ? `<button class="btn sm" data-act="abrirCli" data-id="${p.cliente}">Abrir o cliente</button>` : ''}
        <a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(urlDe(p))}">Abrir demonstração</a>${p.insta ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://instagram.com/${esc(p.insta.replace('@', ''))}">Instagram</a>` : ''}<button class="btn sm ghost" data-act="vEtapa" data-id="${p.id}">Mudar etapa</button><button class="btn sm ghost" data-act="vEdit" data-id="${p.id}">${I.edit}Editar</button></div>
      ${[p.dono && 'Fala com: ' + p.dono, p.zap && 'WhatsApp: ' + p.zap, p.end, p.obs].filter(Boolean).length ? `<p class="obs">${[p.dono && 'Fala com: ' + p.dono, p.zap && 'WhatsApp: ' + p.zap, p.end, p.obs].filter(Boolean).map(esc).join('<br>')}</p>` : ''}
      ${(p.contatos || []).length ? `<h4>Histórico</h4>${[...p.contatos].reverse().map(c => `<div class="ft-l"><span>${dataCurta(c.em)}</span><b>${esc(c.t)}</b></div>`).join('')}` : ''}`, 'larga'); };
  const registra = (p, t, d) => marca(p.id, { contatos: [...(p.contatos || []), { em: hoje(), t }].slice(-30), marcado: false, ...d });
  ACT.vChamar = async el => { const p = acha(el.dataset.id), x = passo(p); open(waLink(p.zap, x.msg), '_blank'); await registra(p, x.t, { etapa: x.vai, prox: addDays(hoje(), x.d), passo: '' }); fechar(); render(); toast(`Anotado. Volta para a fila em ${x.d} dias`, 'ok'); };
  ACT.vCopiarMsg = async el => { try { await navigator.clipboard.writeText(passo(acha(el.dataset.id)).msg); toast('Mensagem copiada. Depois toque em "Como foi?"', 'ok'); } catch { toast('Não deu pra copiar', 'erro'); } };
  let R = null;
  ACT.vComoFoi = el => { R = { id: el.dataset.id, k: '' }; const p = acha(R.id);
    sheet(`${shTop('Como foi a conversa?', esc(p.nome))}<div class="v-et">${RESP.map(([k, t]) => `<button class="btn" data-act="vResp" data-k="${k}">${t}</button>`).join('')}<button class="btn ok" data-act="vFechar" data-id="${p.id}">Quer testar ou fechou</button></div><div id="vrD"></div>`); };
  ACT.vResp = el => { const r = RESP.find(x => x[0] === el.dataset.k), p = acha(R.id); R.k = r[0]; el.parentNode.querySelectorAll('.btn').forEach(b => b.classList.toggle('pri', b === el));
    const ja = (p.contatos || []).filter(c => /^Não respondeu/.test(c.t)).length, dias = r[0] === 'nresp' && ja >= 2 ? 30 : r[3];
    $('#vrD').innerHTML = `<p class="cr-res" style="margin:14px 0">${esc(r[0] === 'nresp' && ja >= 2 ? 'Já é a terceira vez sem resposta. Deixe descansar 30 dias e siga com outra loja.' : r[5])}</p><div class="form">${r[0] === 'nao' ? '' : `<div class="row2"><label><span>Voltar a falar em</span><input type="date" id="vrP" value="${addDays(hoje(), dias)}"></label><label><span>O que fazer</span><input id="vrF" value="${esc(r[4])}"></label></div>`}<label><span>Anotação (opcional)</span><input id="vrO" placeholder="Ex.: decide junto com a esposa"></label></div><div class="sh-foot"><button class="btn pri" data-act="vRespOk">${I.check}Salvar</button></div>`; };
  ACT.vRespOk = async () => { const r = RESP.find(x => x[0] === R.k), p = acha(R.id), o = $('#vrO').value.trim(); await registra(p, r[1] + (o ? ': ' + o : ''), { ...(r[2] ? { etapa: r[2] } : {}), prox: r[0] === 'nao' ? '' : $('#vrP').value, passo: r[0] === 'nao' ? '' : $('#vrF').value.trim(), marcado: true }); fechar(); render(); toast('Anotado', 'ok'); };
  ACT.vMeta = () => sheet(`${shTop('Meta do mês', 'Quantos clientes novos você quer fechar por mês')}<div class="form"><label><span>Vendas por mês</span><input id="vmN" type="number" min="1" max="50" inputmode="numeric" value="${META()}"></label></div><div class="sh-foot"><button class="btn pri" data-act="vMetaOk">${I.check}Salvar</button></div>`);
  ACT.vMetaOk = async () => { const n = Math.min(50, Math.max(1, Math.round(+$('#vmN').value) || 3)); S.cfg.metaVendas = n; await DB.set('/hrsm', 'config', { metaVendas: n }, true); fechar(); render(); toast('Meta salva', 'ok'); };

  // ---- colar lista: "Nome; ramo; WhatsApp; observação", uma loja por linha
  const ramo = t => { t = String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); return /foto/.test(t) ? 'fotos' : /marmor|granit/.test(t) ? 'marmoraria' : /atelie|costur|alfaiat/.test(t) ? 'atelie' : /barb/.test(t) ? 'barbearia' : /padar|panif|confeit/.test(t) ? 'padaria' : /merc|mini ?box/.test(t) ? 'mercadinho' : /complet|salao|studio|estudio|beleza/.test(t) ? 'completo' : /unha|manic|nail/.test(t) ? 'unhas' : /sobranc|cilio|lash/.test(t) ? 'olhar' : /cel|iphone|assist/.test(t) ? 'celulares' : /constru/.test(t) ? 'construcao' : /farm/.test(t) ? 'farmacia' : /roup|moda/.test(t) ? 'roupas' : /bar|lanch|pizz|restaur/.test(t) ? 'bar' : 'outro'; };
  ACT.vColar = () => sheet(`${shTop('Colar lista de lojas', 'Uma por linha: nome; ramo; WhatsApp; observação')}<div class="form"><label><span>Lojas</span><textarea id="vcT" rows="8" placeholder="Barbearia Exemplo; barbearia; 74 99999-0000; perto da praça"></textarea></label></div><div class="sh-foot"><button class="btn pri" data-act="vColarOk">${I.check}Colocar na lista</button></div>`);
  ACT.vColarOk = async () => { const ja = new Set(prospects().map(p => p.nome.toLowerCase())), novos = [];
    $('#vcT').value.split('\n').forEach(l => { const [nome, r, zap, ...o] = l.split(';').map(x => x.trim()); if (!nome || ja.has(nome.toLowerCase())) return; ja.add(nome.toLowerCase()); novos.push({ id: novoId() + novos.length, nome, seg: ramo(r || nome), zap: (zap || '').replace(/\D/g, ''), insta: '', end: '', dono: '', obs: o.join('; '), etapa: 'novo', criadoEm: new Date().toISOString() }); });
    if (!novos.length) return toast('Nenhuma loja nova nessa lista', 'erro'); await salva([...prospects(), ...novos]); fechar(); render(); toast(`${novos.length} loja${novos.length > 1 ? 's' : ''} na lista`, 'ok'); };

  // ---- proposta
  const num = id => Math.max(0, Math.round((+$(id).value || 0) * 100) / 100);
  // v.imp é sempre o valor cheio, o da tabela; com a promoção, o que se cobra é impDe(v)
  const mesma = (a, b) => { const [x, y] = [a, b].map(t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()).sort((m, n) => m.length - n.length); return !!x && y.startsWith(x); };   // a própria loja, já cadastrada, não conta como outro cliente
  const jaTem = p => S.clientes.some(c => c.sistema === SIS[p.seg] && c.prospect !== p.id && !mesma(c.empresa, p.nome)) || prospects().some(x => x.id !== p.id && x.seg === p.seg && x.etapa === 'fechado');
  const impDe = v => v.prim ? metade(v.imp) : v.imp;
  const base = p => ({ imp: SO_VALOR[p.seg]?.[0] ?? IMPLANTACAO[p.seg] ?? '', mes: SO_VALOR[p.seg]?.[1] ?? SUG[SIS[p.seg]] ?? '', parc: 1, dias: 7, prim: !!SIS[p.seg] && !p.venda && !jaTem(p), ...(p.venda || {}) });
  const frasePrim = () => { const i = num('#vpI'), m = num('#vpM'); return $('#vpPr').checked ? `Ele paga <b>${brl(metade(i))}</b> de implantação, ${MESES_GRATIS} meses sem mensalidade e depois <b>${brl(m)}</b> por mês.` : 'Valores normais, sem a promoção.'; };
  const campoPrim = (p, v) => `<label class="chk"><input type="checkbox" id="vpPr" ${v.prim ? 'checked' : ''}><span>Primeiro cliente da área<br><small class="mut">${jaTem(p) ? 'Você já tem cliente deste ramo.' : 'Nenhum cliente deste ramo ainda.'} Metade da implantação e ${MESES_GRATIS} meses grátis.</small></span></label><p class="cr-res" id="vpR" aria-live="polite"></p>`;
  const poePrim = () => { const r = $('#vpR'); if (!r) return; r.innerHTML = frasePrim(); const t = $('#vpT'); if (t) t.closest('label').hidden = $('#vpPr').checked; };
  document.addEventListener('input', e => { if (!/^vp(I|M|Pr)$/.test(e.target.id || '')) return; poePrim(); if (e.target.id === 'vpPr' && $('#vfM')) $('#vfM').value = mesAdd(hoje().slice(0, 7), e.target.checked ? MESES_GRATIS : 1); });
  const campos = v => `<div class="row3"><label><span>Implantação (R$)</span><input id="vpI" type="number" step="0.01" min="0" inputmode="decimal" value="${v.imp}"></label><label><span>Em quantas vezes</span><select id="vpP">${[1, 2, 3, 4].map(n => `<option ${v.parc == n ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label><span>Mensalidade (R$)</span><input id="vpM" type="number" step="0.01" min="0" inputmode="decimal" value="${v.mes}"></label></div>`;
  ACT.vProposta = el => { const p = acha(el.dataset.id); sheet(`${shTop('Proposta', esc(p.nome))}<div class="form">${campos(base(p))}<p class="mut sm-t">Os valores que aparecem são sugestão. Implantação é instalar, cadastrar e ensinar a equipe.</p>${campoPrim(p, base(p))}<label class="chk"><input type="checkbox" id="vpT" ${base(p).dias ? 'checked' : ''}><span>Com 7 dias de teste sem pagar</span></label></div><div class="sh-foot"><button class="btn pri" data-act="vPropVer" data-id="${p.id}">Ver a proposta</button></div>`); poePrim(); };
  const PROMO = { unhas: 49.9, olhar: 49.9 }, promo = (p, v) => PROMO[p.seg] === v.mes; // promoção de inauguração (docs/PADRAO-ORCAMENTO-HR.md)
  const txtProp = (p, v) => `*Proposta HR Smart para ${p.nome}*\n\n${(SEG[p.seg] || SEG.outro).sistema}\n${GANHO[p.seg] || ''}\n\n${v.prim ? 'Você é o nosso primeiro cliente da área e ganha:\n' : ''}${v.imp ? `Implantação${v.prim ? ' pela metade' : ''}: ${brl(impDe(v))}${v.parc > 1 ? ` em ${v.parc}x de ${brl(impDe(v) / v.parc)}` : ''} (instalação, cadastro e treinamento)` : 'Implantação: sem custo (instalação, cadastro e treinamento)'}\n${v.prim ? `${MESES_GRATIS} primeiros meses: grátis, contando da instalação\nDepois: ${brl(v.mes)} por mês` : `Mensalidade: ${brl(v.mes)}`}, com suporte incluído\n${promo(p, v) ? 'Promoção de inauguração da HR Smart\n' : ''}${v.dias ? 'Teste: 7 dias sem pagar\n' : ''}\nProposta válida até ${dataCurta(v.ate)}.\n\nHangel, HR Smart`;
  ACT.vPropVer = async el => { const p = acha(el.dataset.id), v = { imp: num('#vpI'), parc: +$('#vpP').value, mes: num('#vpM'), prim: $('#vpPr').checked, dias: $('#vpT').checked && !$('#vpPr').checked ? 7 : 0, ate: addDays(hoje(), 15) }; if (!v.mes) return toast('Coloque a mensalidade', 'erro');
    await marca(p.id, { venda: v }); const l = (a, b) => `<div class="ft-l"><span>${a}</span><b>${b}</b></div>`;
    sheet(`${shTop('Proposta pronta', esc(p.nome))}<div class="fatura"><div class="ft-top"><div class="marca">HR<span>Smart</span></div><div class="ft-st">Proposta</div></div>${l('Para', esc(p.nome) + (p.dono ? ' · ' + esc(p.dono) : ''))}${l('Sistema', esc((SEG[p.seg] || SEG.outro).sistema))}<p>${esc(GANHO[p.seg] || '')}</p>${v.prim ? l('Promoção', 'Primeiro cliente da área') : ''}${l(v.prim && v.imp ? 'Implantação pela metade' : 'Implantação', v.imp ? brl(impDe(v)) + (v.parc > 1 ? ` em ${v.parc}x de ${brl(impDe(v) / v.parc)}` : '') : 'Sem custo')}${l('O que inclui', 'Instalação, cadastro e treinamento')}${v.prim ? l(`${MESES_GRATIS} primeiros meses`, 'Grátis') : v.dias ? l('Teste', '7 dias sem pagar') : ''}${l('Válida até', dataCurta(v.ate))}<div class="ft-v"><span>${v.prim ? `Mensalidade a partir do ${MESES_GRATIS + 1}º mês` : 'Mensalidade'}${promo(p, v) ? '<br><small>Promoção de inauguração</small>' : ''}</span><b>${brl(v.mes)}</b></div><p class="mut">Suporte incluído enquanto a mensalidade estiver em dia.</p></div>
      <div class="sh-foot col">${telZap(p.zap) ? `<button class="btn wa" data-act="vPropZap" data-id="${p.id}">${I.wa}Mandar no WhatsApp</button>` : ''}<button class="btn" data-act="vPropCopiar" data-id="${p.id}">${I.copy}Copiar o texto</button><button class="btn ghost" data-act="imprimir">${I.print}Imprimir ou salvar PDF</button><button class="btn ghost" data-act="vProposta" data-id="${p.id}">Mudar valores</button></div>`, 'larga'); };
  const propFeita = p => registra(p, `Proposta: ${brl(p.venda.mes)}/mês`, { etapa: 'negocia', prox: addDays(hoje(), 2), passo: 'Perguntar da proposta' });
  ACT.vPropZap = async el => { const p = acha(el.dataset.id); open(waLink(p.zap, txtProp(p, p.venda)), '_blank'); await propFeita(p); fechar(); render(); toast('Proposta anotada. Volta para a fila em 2 dias', 'ok'); };
  ACT.vPropCopiar = async el => { const p = acha(el.dataset.id); try { await navigator.clipboard.writeText(txtProp(p, p.venda)); } catch { return toast('Não deu pra copiar', 'erro'); } await propFeita(p); toast('Texto copiado', 'ok'); render(); };

  // ---- fechou: vira cliente com mensalidade e implantação, e já leva para o link de acesso
  ACT.vFechar = el => { const p = acha(el.dataset.id), v = base(p), d = new Date().getDate();
    sheet(`${shTop('Fechou com ' + esc(p.nome), 'Vira cliente e as cobranças já ficam marcadas')}<div class="form"><div class="row2"><label><span>Responsável</span><input id="vfN" value="${esc(p.dono || '')}"></label><label><span>WhatsApp</span><input id="vfZ" inputmode="tel" value="${esc(p.zap || '')}"></label></div>
      <label><span>Sistema</span><select id="vfS">${SISTEMAS.map(s => `<option ${SIS[p.seg] === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>${campos(v)}${campoPrim(p, v)}
      <div class="row3"><label><span>1ª parcela da implantação</span><input id="vfI" type="date" value="${addDays(hoje(), 7)}"></label><label><span>1ª mensalidade em</span><input id="vfM" type="month" value="${mesAdd(hoje().slice(0, 7), v.prim ? MESES_GRATIS : 1)}"></label><label><span>Vence todo dia</span><input id="vfD" type="number" min="1" max="31" inputmode="numeric" value="${Math.min(28, d)}"></label></div></div>
      <div class="sh-foot"><button class="btn ghost" data-act="vAbrir" data-id="${p.id}">Voltar</button><button class="btn ok" data-act="vFecharOk" data-id="${p.id}">${I.check}Virar cliente</button></div>`, 'larga'); poePrim(); };
  let indo = 0;
  ACT.vFecharOk = async el => { if (indo) return; const p = acha(el.dataset.id), cheia = num('#vpI'), prim = $('#vpPr').checked, imp = prim ? metade(cheia) : cheia, parc = +$('#vpP').value, mes = num('#vpM'), dia = Math.min(31, Math.max(1, +$('#vfD').value || 10)), sis = $('#vfS').value, ini = $('#vfM').value || mesAdd(hoje().slice(0, 7), 1), zap = telLimpo($('#vfZ').value), nome = $('#vfN').value.trim(), v1 = $('#vfI').value || hoje(), id = 'cli_' + p.id;
    indo = 1; try {
      const ops = [{ op: 'set', col: '/hrsm_clientes', id, data: { empresa: p.nome, nome, whatsapp: zap, cidade: 'Pilão Arcado', sistema: sis, status: 'ativo', inicio: ini, plano: { valor: mes, dia, permuta: '', permutaValor: 0, permutaUnit: 0 }, implantacao: imp ? `${brl(imp)}${parc > 1 ? ` em ${parc}x` : ''}${prim ? ' (promoção de primeiro cliente da área)' : ''}` : 'Sem custo', bid: '', obs: p.obs || '', links: [], prospect: p.id, criadoEm: new Date().toISOString() }, merge: true }, ...C.avulsas(id, 'Implantação', imp, v1, parc)];
      await DB.batch(ops); await marca(p.id, { etapa: 'fechado', fechadoEm: hoje(), cliente: id, dono: nome, zap, prox: '', venda: { ...(p.venda || {}), imp: cheia, prim, parc, mes }, contatos: [...(p.contatos || []), { em: hoje(), t: 'Fechou' }].slice(-30) });
      await gerar().catch(() => { }); render(); const k = { Barbearia: 'novoLink', Mercadinho: 'novoLinkMerc' }[sis] || (/Estúdio|Sobrancelhas/.test(sis) ? 'vAcessoEst' : '');
      sheet(`${shTop('Cliente novo!', esc(p.nome))}<p>${brl(mes)} por mês a partir de ${mesNome(ini)}${imp ? ` e ${brl(imp)} de implantação${parc > 1 ? ` em ${parc}x` : ''}` : ''}.</p><p class="mut">${k ? 'Agora gere o acesso: o link já deixa o sistema com o nome da loja.' : 'Este sistema é instalado no aparelho do cliente, sem link de acesso.'}</p><div class="sh-foot col">${k ? `<button class="btn pri" data-act="${k}" data-cli="${id}">Gerar o acesso</button>` : ''}<button class="btn" data-act="abrirCli" data-id="${id}">Abrir o cliente</button></div>`);
    } catch (e) { toast('Não salvou: ' + (e.code || e.message), 'erro'); } finally { indo = 0; } };
  ACT.vAcessoEst = el => { const c = S.clientes.find(x => x.id === el.dataset.cli) || {}; ACT.novoLinkUnhas({ dataset: {} }, { empresa: c.empresa, bid: slugB(c.empresa || ''), ramo: { 'Estúdio de unhas': 'unhas', 'Estúdio completo': 'completo' }[c.sistema] || 'olhar', plano: 'teste', whatsapp: c.whatsapp || '', cidade: c.cidade || '' }); };
  return { tela, fila };
}
