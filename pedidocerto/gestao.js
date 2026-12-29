/* gestao.js — aba "Dinheiro" do dono: o que sobrou no mês, contas a pagar, quanto pagar à equipe e taxas da maquininha; e "Chegou mercadoria" no Estoque.
   Trazido da barbearia (divisão do dinheiro, vales, comissão, contas fixas) e do painel do Belo (fluxo, entrada de mercadoria, taxas da maquininha, "me leva lá") em 29/12/2026, a pedido do Hangel.
   Guardado em chaves que só o aparelho do dono recebe (SO_DONO_VE no regras.js): S.gContas [{id,n,cat,v,venc,pago,fx}] · S.gFixas [{id,n,cat,v,dia,de,ate}] · S.gPags [{id,nome,t:'vale'|'pag',v,mes,em}] · S.gRegras {nome:{t:'pct'|'dia'|'mes',v}} · S.gExtras [{id,nome}] · S.gRet {idDaRetirada:1 conta|2 guardou}.
   Conta = mês do vencimento. O mês do bar começa e termina de madrugada, como o dia dele (inicioDoDia). */
(function () {
  'use strict';
  const $$ = s => document.querySelector(s), r2 = v => Math.round((+v || 0) * 100) / 100, p2 = n => String(n).padStart(2, '0');
  const CATS = ['Bebidas', 'Comida', 'Gelo e gás', 'Aluguel', 'Água e luz', 'Banda e som', 'Manutenção', 'Impostos', 'Outras'];
  const L = k => S[k] || (S[k] = k === 'gRegras' || k === 'gRet' ? {} : []), ve = k => S[k] || (k === 'gRegras' || k === 'gRet' ? {} : []);
  const on = () => modOn('dinheiro'), dono = () => !PC || SS.getItem('pc_dono') === '1' && (PC.papel === 'dono' || PC.notebook || !PC.papel);
  const ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; }, hoje = () => ymd(inicioDoDia(now())), mesDe = t => ymd(inicioDoDia(t)).slice(0, 7), mesAtual = () => mesDe(now());
  const soma_ = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 15); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; }, ini0 = m => inicioDoDia(new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1, 15).getTime());
  const nomeMes = m => { const t = new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return t[0].toUpperCase() + t.slice(1); }, dia = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) : '', num = t => r2(pdec(String(t || '').replace(/[^\d.,]/g, '')));
  const val = v => v ? r2(v).toFixed(2).replace('.', ',') : '';
  const G = () => ui.gs || (ui.gs = { aba: 'mes', m: '' }), M = () => G().m || (S.exemplo && +hoje().slice(8) < 8 ? soma_(mesAtual(), -1) : mesAtual());

  /* ---------- contas ---------- */
  // conta que repete aparece todo mês sozinha; só vira registro quando é paga ou mudada
  function contas(m) {
    const l = ve('gContas').filter(c => (c.venc || '').startsWith(m)), ult = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
    ve('gFixas').forEach(f => { if (f.de <= m && (!f.ate || m <= f.ate) && !l.some(c => c.fx === f.id)) l.push({ id: 'f:' + f.id + ':' + m, n: f.n, cat: f.cat, v: f.v, venc: `${m}-${p2(Math.min(f.dia, ult))}`, pago: 0, fx: f.id }); });
    return l.filter(c => !c.fora).sort((a, b) => !!a.pago - !!b.pago || a.venc.localeCompare(b.venc));
  }
  const acha = id => ve('gContas').find(c => c.id === id) || (/^f:/.test(id) ? contas(id.split(':')[2]).find(c => c.id === id) : null);
  const grava = c => { const l = L('gContas'), i = l.findIndex(x => x.id === c.id); if (i >= 0) S.gContas = l.map((x, k) => k === i ? { ...x, ...c } : x); else S.gContas = [...l, { ...c, id: /^f:/.test(c.id || '') || !c.id ? 'ct' + uid() : c.id, em: now() }]; };
  const abertas = () => { const m = mesAtual(); return [...contas(soma_(m, -1)), ...contas(m)].filter(c => !c.pago); };
  function aviso() {
    if (!on() || !dono()) return ''; const h = hoje(), l = abertas().filter(c => c.venc <= h); if (!l.length) return ''; const at = l.filter(c => c.venc < h).length;
    return `<div class="card gs-av"><div><b>${at ? plural(at, 'conta atrasada', 'contas atrasadas') : plural(l.length, 'conta vence hoje', 'contas vencem hoje')}</b><small>${l.slice(0, 3).map(c => esc(c.n)).join(', ')} · ${brl(soma(l, c => c.v))}</small></div><button class="btn" data-gs="irContas">Ver contas</button></div>`;
  }

  /* ---------- equipe ---------- */
  const pessoas = () => [...S.garcons.map(g => g.nome), ...ve('gExtras').map(x => x.nome)].filter((n, i, a) => n && a.indexOf(n) === i);
  const vendasMes = m => vendasEntre(ini0(m), ini0(soma_(m, 1)));
  function folha(m, vs = vendasMes(m)) {
    return pessoas().map(nome => {
      const r = ve('gRegras')[nome], suas = vs.filter(v => v.garcom === nome), serv = r2(soma(suas, v => v.serv || 0)), dias = new Set(suas.map(v => inicioDoDia(v.em))).size;
      const ganhou = !r ? 0 : r2(r.t === 'pct' ? serv * r.v / 100 : r.t === 'dia' ? dias * r.v : r.v), pg = ve('gPags').filter(p => p.nome === nome && p.mes === m), vale = r2(soma(pg.filter(p => p.t === 'vale'), p => p.v)), pago = r2(soma(pg.filter(p => p.t === 'pag'), p => p.v));
      return { nome, r, serv, dias, mesas: suas.length, ganhou, vale, pago, falta: Math.max(0, r2(ganhou - vale - pago)), como: !r ? 'Falta dizer como recebe' : r.t === 'pct' ? `${String(r.v).replace('.', ',')}% do serviço das mesas dele (${brl(serv)})` : r.t === 'dia' ? `${plural(dias, 'dia')} × ${brl(r.v)}` : 'Valor fixo no mês' };
    });
  }

  /* ---------- mês ---------- */
  // taxa que a loja paga à maquininha: só quando a venda diz débito ou em quantas vezes, e o cliente não pagou os juros
  const taxaDe = f => { if (f.forma !== 'Cartão' || !f.tipo) return 0; const C = credCfg(); if (f.tipo === 'Débito') return f.valor * (+C.taxas.debito || 0) / 100; const n = f.parcelas || 1; return n > C.semJuros ? 0 : f.valor * (+C.taxas[String(n)] || 0) / 100; };
  function mes(m) {
    const vs = vendasMes(m), ct = contas(m), eq = folha(m, vs), entrou = r2(soma(vs, v => v.total)), taxas = r2(soma(vs, v => soma(v.formas || [], taxaDe))), equipe = r2(soma(eq, p => Math.max(p.ganhou, p.vale + p.pago))), cts = r2(soma(ct, c => c.v)), pagas = r2(soma(ct.filter(c => c.pago), c => c.v));
    const cat = {}; ct.forEach(c => { cat[c.cat] = r2((cat[c.cat] || 0) + c.v); }); return { m, vs, ct, eq, entrou, taxas, equipe, cts, pagas, falta: r2(cts - pagas), cat, sobra: r2(entrou - taxas - equipe - cts) };
  }
  const linha = (c, t, d, v, k) => `<div class="gs-l ${k || ''}"><i class="gs-q ${c}"></i><span>${t}${d ? `<small>${d}</small>` : ''}</span><b>${v}</b></div>`;
  function vMes() {
    const m = M(), R = mes(m), A = mes(soma_(m, -1)), at = m === mesAtual(), tot = Math.max(1, R.entrou, R.taxas + R.equipe + R.cts), pc = v => Math.max(0, v / tot * 100), hist = [5, 4, 3, 2, 1, 0].map(n => { const x = soma_(m, -n); return { l: new Date(x + '-15T12:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''), v: soma(vendasMes(x), v => v.total) }; });
    const dif = A.entrou ? Math.round((R.entrou - A.entrou) / A.entrou * 100) : null, vazio = !R.cts && !R.equipe;
    return `<div class="kgrid gs-k"><div class="kc2"><span>Entrou${at ? ' até agora' : ''}</span><b>${brl(R.entrou)}</b><small class="mut">${dif == null || at ? plural(R.vs.length, 'venda') : `${dif >= 0 ? '+' : ''}${dif}% que no mês anterior`}</small></div><div class="kc2"><span>Contas, equipe e taxas</span><b>${brl(R.cts + R.equipe + R.taxas)}</b><small class="mut">${R.falta ? `falta pagar ${brl(R.falta)} em contas` : R.cts ? 'contas todas pagas' : 'nenhuma conta lançada'}</small></div><div class="kc2 gs-s ${R.sobra < 0 ? 'neg' : 'pos'}"><span>${R.sobra < 0 ? 'Falta entrar para cobrir' : 'Sobra para o bar'}</span><b>${brl(Math.abs(R.sobra))}</b><small class="mut">${R.entrou && R.sobra > 0 ? `${Math.round(R.sobra / R.entrou * 100)}% do que entrou` : 'depois de tudo pago'}</small></div></div>
      ${vazio ? `<div class="card gs-av"><div><b>Ainda não é o lucro de verdade</b><small>Lance as contas do bar e diga como a equipe recebe. Aí o que sobra fica certo.</small></div><button class="btn acc hr-bt3d" data-gs="conta">Lançar a primeira conta</button></div>` : ''}
      <div class="card"><h3>Para onde vai o dinheiro</h3><div class="gs-bar" role="img" aria-label="Divisão do que entrou"><i class="q1" style="width:${pc(R.cts)}%"></i><i class="q2" style="width:${pc(R.equipe)}%"></i><i class="q3" style="width:${pc(R.taxas)}%"></i>${R.sobra > 0 ? `<i class="q4" style="width:${pc(R.sobra)}%"></i>` : ''}</div>
        ${linha('q0', 'Entrou', 'Todas as vendas, com o serviço', brl(R.entrou), 'f')}
        ${linha('q1', 'Contas do bar', Object.entries(R.cat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `${esc(c)} ${brl(v)}`).join(' · ') || 'Nenhuma neste mês', '− ' + brl(R.cts))}
        ${linha('q2', 'Equipe', R.eq.filter(p => p.ganhou || p.vale || p.pago).map(p => `${esc(p.nome)} ${brl(Math.max(p.ganhou, p.vale + p.pago))}`).join(' · ') || 'Diga em Equipe como cada um recebe', '− ' + brl(R.equipe))}
        ${linha('q3', 'Taxas da maquininha', R.taxas ? 'Só dos cartões anotados como débito ou crédito' : 'Preencha em Maquininha para descontar aqui', '− ' + brl(R.taxas))}
        ${linha('q4', R.sobra < 0 ? 'Falta para cobrir' : 'Sobra para o bar', '', brl(Math.abs(R.sobra)), 'f ' + (R.sobra < 0 ? 'neg' : 'pos'))}</div>
      <div class="card"><h3>Vendas mês a mês</h3>${grafBarras(hist, brl, 190)}</div>
      <div class="row noprint gs-p"><button class="btn" onclick="print()">Imprimir</button><button class="btn" data-gs="csv">Baixar planilha</button></div>`;
  }
  function vContas() {
    const m = M(), h = hoje(), l = contas(m), rt = retiradas();
    return `${rt.length ? `<div class="card"><h3>Saiu da gaveta</h3><p class="mut small">O caixa tirou este dinheiro. Foi para pagar uma conta ou você guardou?</p>${rt.map(r => `<div class="gs-r"><span><b>${brl(r.v)}</b><small>${esc(r.m || 'Sem motivo')} · ${dia(ymd(r.em))}</small></span><span class="gs-b"><button class="btn" data-gs="retGuarda" data-id="${esc(r.id)}">Guardei</button><button class="btn" data-gs="retConta" data-id="${esc(r.id)}">Foi uma conta</button></span></div>`).join('')}</div>` : ''}
      <div class="card"><div class="row sp"><h3 style="margin:0">Contas de ${nomeMes(m).split(' ')[0].toLowerCase()}</h3><button class="btn acc hr-bt3d noprint" data-gs="conta">Nova conta</button></div>
      ${l.length ? l.map(c => `<div class="gs-r${c.pago ? ' ok' : ''}"><button class="gs-n" data-gs="conta" data-id="${esc(c.id)}" aria-label="Mudar ${esc(c.n)}"><b>${esc(c.n)}</b><small>${esc(c.cat)}${c.fx ? ' · todo mês' : ''} · ${c.pago ? 'paga em ' + dia(ymd(c.pago)) : `<span class="${c.venc < h ? 'gs-at' : ''}">${c.venc < h ? 'venceu' : 'vence'} ${c.venc === h ? 'hoje' : dia(c.venc)}</span>`}</small></button><b class="gs-v">${brl(c.v)}</b>${c.pago ? '<span class="tg2 ok">Paga</span>' : `<button class="btn noprint" data-gs="paga" data-id="${esc(c.id)}">Paguei</button>`}</div>`).join('') : '<div class="vazio2"><b>Nenhuma conta neste mês</b>Lance aluguel, luz, fornecedor e banda. O que é todo mês você cadastra uma vez só.</div>'}</div>`;
  }
  function vEquipe() {
    const m = M(), l = folha(m), falta = soma(l, p => p.falta);
    return `<div class="card"><div class="row sp"><div><h3 style="margin:0">Quanto pagar à equipe</h3><p class="mut small" style="margin:4px 0 0">Falta pagar <b>${brl(falta)}</b>${m === mesAtual() ? ' até agora' : ''}. Os vales já saem da conta.</p></div><button class="btn noprint" data-gs="pessoa">Adicionar pessoa</button></div>
      ${l.length ? l.map(p => `<div class="gs-e"><div class="gs-en"><b>${esc(p.nome)}</b><small>${esc(p.como).replace(/\(R\$ /, () => '(R$\u00a0')}</small></div><div class="gs-ev"><span>Ganhou<b>${brl(p.ganhou)}</b></span><span>Vales<b>${p.vale ? '− ' + brl(p.vale) : brl(0)}</b></span><span>Já pago<b>${p.pago ? '− ' + brl(p.pago) : brl(0)}</b></span><span class="f">Falta<b>${brl(p.falta)}</b></span></div><div class="gs-b noprint"><button class="btn" data-gs="regra" data-nome="${esc(p.nome)}">${p.r ? 'Como recebe' : 'Dizer como recebe'}</button><button class="btn" data-gs="vale" data-nome="${esc(p.nome)}">Vale</button><button class="btn${p.falta ? ' acc hr-bt3d' : ''}" data-gs="pagar" data-nome="${esc(p.nome)}" ${p.falta ? '' : `disabled data-porque="Não falta pagar nada para ${esc(p.nome)}"`}>Paguei</button></div></div>`).join('') : '<div class="vazio2"><b>Ninguém cadastrado</b>Os garçons entram sozinhos. Cozinheiro e caixa você adiciona aqui.</div>'}</div>
      <label class="fn ${S.loja.garGanho ? 'on' : ''}"><span class="fn-t"><b>Garçom vê o serviço das mesas dele</b><small>No aplicativo dele aparece quanto as mesas dele deram de serviço hoje e no mês. Não mostra vale, salário nem o faturamento do bar.</small></span><input type="checkbox" class="fn-in" ${S.loja.garGanho ? 'checked' : ''} data-gsg aria-label="Garçom vê o serviço das mesas dele"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`;
  }
  function vMaq() {
    const C = credCfg(), campo = k => `<label class="gs-t"><span>${k === 'debito' ? 'Débito' : k + 'x'}</span><span class="gs-pc"><input inputmode="decimal" data-gst="${k}" value="${C.taxas[k] ? String(C.taxas[k]).replace('.', ',') : ''}" placeholder="0" aria-label="Taxa ${k === 'debito' ? 'do débito' : 'em ' + k + ' vezes'}">%</span></label>`, passo = (id, t, x, v) => `<div class="gs-r"><span><b>${t}</b><small>${x}</small></span><span class="gs-st"><button class="btn" data-gs="passo" data-k="${id}" data-d="-1" aria-label="Diminuir ${t}">−</button><b>${v}x</b><button class="btn" data-gs="passo" data-k="${id}" data-d="1" aria-label="Aumentar ${t}">+</button></span></div>`;
    const ex = [1, C.semJuros, C.max].filter((n, i, a) => a.indexOf(n) === i).map(n => condCartao(100, n, C));
    return `<div class="card"><h3>Cartão de crédito</h3>${passo('max', 'Parcelar em até', 'O máximo que o caixa pode escolher.', C.max)}${passo('semJuros', 'Sem juros até', 'Até aqui o cliente paga o preço normal e o bar paga a taxa. Acima, o cliente paga.', C.semJuros)}<p class="mut small" style="margin:12px 0 0">Numa conta de R$ 100: ${ex.map(x => `${x.n}x de ${brl(x.parcela)}${x.comJuros ? ' (com juros)' : ''}`).join(' · ')}</p></div>
      <div class="card"><h3>Taxas da sua maquininha</h3><p class="mut small">Copie do aplicativo da maquininha. Só você vê esta tela.</p><div class="gs-tx">${['debito', ...Array.from({ length: C.max }, (_, i) => String(i + 1))].map(campo).join('')}</div></div>`;
  }
  const ABAS = { mes: ['O mês', vMes], contas: ['Contas', vContas], equipe: ['Equipe', vEquipe], maq: ['Maquininha', vMaq] };
  function painel() {
    if (PC && PC.papel && PC.papel !== 'dono') return '<div class="card"><div class="vazio2"><b>Só no aparelho do dono</b>Contas, salários e vales não vão para o celular da equipe. Abra no aparelho em que o dono entrou com o Gmail.</div></div>';
    const a = ABAS[G().aba] ? G().aba : 'mes', m = M();
    return `<div class="gs"><div class="gs-top"><div class="tabs noprint" data-pilula="gs">${Object.entries(ABAS).map(([k, x]) => `<button class="chip ${k === a ? 'on' : ''}" data-gs="aba" data-k="${k}">${x[0]}</button>`).join('')}</div>${a === 'maq' ? '' : `<div class="gs-m"><button class="btn noprint" data-gs="mes" data-d="-1" aria-label="Mês anterior">‹</button><b>${nomeMes(m)}</b><button class="btn noprint" data-gs="mes" data-d="1" aria-label="Próximo mês" ${m >= soma_(mesAtual(), 1) ? 'disabled' : ''}>›</button></div>`}</div>${ABAS[a][1]()}</div>`;
  }
  const retiradas = () => (S.caixas || []).flatMap(c => (c.mov || []).filter(x => x.t === 'retirada' && x.id && !ve('gRet')[x.id] && now() - x.em < 45 * DIA)).sort((a, b) => b.em - a.em).slice(0, 8);

  /* ---------- janelas ---------- */
  const campoV = (id, t, v, ph) => `<label class="f" for="${id}">${t}</label><input id="${id}" inputmode="decimal" autocomplete="off" value="${val(v)}" placeholder="${ph || '0,00'}">`, ok = (a, t, extra = '') => `<button class="btn acc hr-bt3d" data-gs="${a}" ${extra} style="width:100%;min-height:52px;margin-top:16px">${t}</button>`, foca = s => setTimeout(() => { const e = $$(s); if (e && matchMedia('(pointer:fine)').matches) e.focus(); }, 60);
  let ed = null;   // o que está aberto na janela
  function jConta(id, pre) {
    const c = id ? acha(id) : null; ed = { t: 'conta', id: c ? c.id : '', fx: c && c.fx, ret: pre && pre.ret }; const x = c || pre || {}, m = M(), venc = x.venc || (m === mesAtual() ? hoje() : m + '-10');
    modal(`<h3>${c ? 'Mudar a conta' : 'Nova conta'}</h3><label class="f" for="gcN">O que é</label><input id="gcN" maxlength="40" autocomplete="off" placeholder="Ex.: distribuidora, aluguel, banda" value="${esc(x.n || '')}">
      <div class="g2">${`<div>${campoV('gcV', 'Valor', x.v)}</div>`}<div><label class="f" for="gcD">Vencimento</label><input id="gcD" type="date" value="${venc}"></div></div>
      <label class="f">Tipo</label><div class="gs-c" role="radiogroup" aria-label="Tipo">${CATS.map(k => `<button class="chip ${k === (x.cat || 'Bebidas') ? 'on' : ''}" role="radio" aria-checked="${k === (x.cat || 'Bebidas')}" data-gs="cat">${k}</button>`).join('')}</div>
      <label class="opt"><input type="checkbox" id="gcP" class="hr-chave3d" ${x.pago ? 'checked' : ''}> Já está paga</label>${c ? '' : pre && pre.ret ? '' : '<label class="opt"><input type="checkbox" id="gcR" class="hr-chave3d"> Repete todo mês</label>'}
      ${ok('contaOk', 'Salvar')}${c ? `<button class="btn bad" data-gs="tira" style="width:100%;min-height:48px;margin-top:8px">${c.fx ? 'Tirar ou parar de repetir' : 'Apagar'}</button>` : ''}`); if (!c) foca('#gcN');
  }
  const jValor = (t, d, titulo, x, v) => { ed = { t, ...d }; modal(`<h3>${titulo}</h3><p class="mut">${x}</p>${campoV('gvV', 'Valor', v)}${ok('valorOk', 'Confirmar')}`); foca('#gvV'); };
  function jRegra(nome) {
    const r = ve('gRegras')[nome] || { t: S.garcons.some(g => g.nome === nome) ? 'pct' : 'mes', v: '' }; ed = { t: 'regra', nome, r: r.t }; const extra = ve('gExtras').some(x => x.nome === nome);
    const O = [['pct', 'Parte do serviço', 'Uma porcentagem do serviço das mesas dele'], ['dia', 'Por dia', 'Cada dia em que ele atendeu mesa'], ['mes', 'Fixo no mês', 'O mesmo valor todo mês']].filter(o => !extra || o[0] === 'mes'), dica = { pct: 'Porcentagem do serviço (100 = tudo)', dia: 'Valor por dia', mes: 'Valor por mês' };
    modal(`<h3>Como ${esc(nome)} recebe</h3><div class="gs-op">${O.map(([k, t, x]) => `<button class="${k === ed.r ? 'on' : ''}" data-gs="tipo" data-k="${k}"><b>${t}</b><small>${x}</small></button>`).join('')}</div><label class="f" for="grV" id="grT">${dica[ed.r]}</label><input id="grV" inputmode="decimal" autocomplete="off" value="${r.v === '' ? '' : String(r.v).replace('.', ',')}" placeholder="0">${ok('regraOk', 'Salvar')}${extra ? `<button class="btn bad" data-gs="tiraP" style="width:100%;min-height:48px;margin-top:8px">Tirar da lista</button>` : ''}`); ed.dica = dica; foca('#grV');
  }

  /* ---------- chegou mercadoria (Estoque) ---------- */
  function jChegou() { ed = { t: 'chegou', l: {}, forn: '', v: '', pago: true, venc: hoje(), q: '' }; modal('<div id="gsCh"></div>'); pCh(); foca('#gsQ'); }
  function pCh() {
    const c = $$('#gsCh'); if (!c) return;
    c.innerHTML = `<h3>Chegou mercadoria</h3><input id="gsQ" class="busca" autocomplete="off" placeholder="Procurar produto" value="${esc(ed.q)}" aria-label="Procurar produto"><div id="gsLi" class="gs-li"></div><div class="g2"><div><label class="f" for="gsF">Fornecedor</label><input id="gsF" maxlength="40" autocomplete="off" placeholder="Opcional" value="${esc(ed.forn)}"></div><div>${campoV('gsV', 'Total da nota', 0, 'Opcional')}</div></div>
      <label class="opt"><input type="checkbox" id="gsP" class="hr-chave3d" checked> A nota já está paga</label><div id="gsD" hidden><label class="f" for="gsDt">Vence em</label><input id="gsDt" type="date" value="${ed.venc}"></div>${ok('chegouOk', 'Somar no estoque', 'id="gsOk"')}`; pLi();
  }
  function pLi() {
    const q = semAc(ed.q).toLowerCase().trim(), l = S.produtos.filter(p => q ? semAc(p.nome + ' ' + p.cat).toLowerCase().includes(q) : ed.l[p.id] || p.estoque != null).sort((a, b) => (ed.l[b.id] ? 1 : 0) - (ed.l[a.id] ? 1 : 0)).slice(0, 40), li = $$('#gsLi'); if (!li) return;
    li.innerHTML = l.length ? l.map(p => `<div class="gs-r"><span><b>${esc(p.nome)}</b><small>${p.estoque == null ? 'Sem contagem: começa a contar agora' : `Tem ${p.estoque}${ed.l[p.id] ? ` · fica com ${p.estoque + ed.l[p.id]}` : ''}`}</small></span><span class="gs-st"><button class="btn" data-gs="chm" data-id="${p.id}" data-d="-1" aria-label="Menos ${esc(p.nome)}">−</button><input inputmode="numeric" data-gsq="${p.id}" value="${ed.l[p.id] || ''}" placeholder="0" aria-label="Quantidade de ${esc(p.nome)}"><button class="btn" data-gs="chm" data-id="${p.id}" data-d="1" aria-label="Mais ${esc(p.nome)}">+</button></span></div>`).join('') : '<p class="mut">Nenhum produto com esse nome.</p>';
    botCh();
  }
  const botCh = () => { const n = Object.values(ed.l).reduce((a, b) => a + b, 0), b = $$('#gsOk'); if (b) { b.textContent = n ? `Somar ${plural(n, 'unidade')} no estoque` : 'Somar no estoque'; b.disabled = !n; if (!n) b.dataset.porque = 'Diga quantos chegaram'; } };
  const botaoEstoque = () => on() ? '<button class="btn acc hr-bt3d gs-ch" data-gs="chegou">Chegou mercadoria</button>' : '';

  /* ---------- garçom ---------- */
  function garcom(nome) {
    if (!S.loja.garGanho || !on() || !nome) return ''; const v = vendasMes(mesAtual()).filter(x => x.garcom === nome), h = v.filter(x => x.em >= inicioDoDia(now())), s = l => brl(soma(l, x => x.serv || 0));
    return `<div class="gs-g"><span>Serviço das suas mesas hoje<b>${s(h)}</b></span><span>No mês<b>${s(v)}</b></span></div>`;
  }

  /* ---------- "Ir para": acha pelo nome, abre a tela e contorna o lugar (guia do painel do Belo) ---------- */
  function leva(t, sel, antes) {
    if (antes) antes(); ui.pn.tab = t; setView('painel'); if (PC && SS.getItem('pc_dono') !== '1') setTimeout(() => { if (ui.view === 'painel' && !$$('#modal').classList.contains('on')) comDono('Entrar no painel', donoEntrou); }, 350); let n = 0; const i = setInterval(() => { // espera o PIN do dono
      if (++n > 240 || ui.view !== 'painel' || ui.pn.tab !== t) return clearInterval(i); if (!dono() || $$('#modal').classList.contains('on')) return; const e = [...document.querySelectorAll(sel)].find(x => x.getClientRects().length); if (!e) return; clearInterval(i);
      e.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); e.classList.add('tour-alvo'); setTimeout(() => e.classList.remove('tour-alvo'), 3200);
    }, 250);
  }
  const ig = (t, p, tab, sel, antes) => ({ t, p, g: 'Funções do dono (com o PIN)', f: () => leva(tab, sel, antes) }), aba = k => () => { G().aba = k; };
  const guia = () => [...(on() ? [ig('Quanto sobrou no mês', 'lucro dinheiro resultado fluxo', 'dinheiro', '.gs-s', aba('mes')), ig('Contas a pagar', 'despesa aluguel luz fornecedor boleto', 'dinheiro', '.gs-r,.vazio2', aba('contas')), ig('Quanto pagar à equipe', 'salario comissao vale garcom diaria', 'dinheiro', '.gs-e,.vazio2', aba('equipe')), ig('Taxas da maquininha', 'cartao parcelar juros debito credito', 'dinheiro', '.gs-tx', aba('maq'))] : []),
    ...(modOn('estoque') ? [...(on() ? [ig('Chegou mercadoria', 'estoque entrada nota compra', 'estoque', '.gs-ch')] : []), ig('Contar o estoque', 'quantidade minimo acabando', 'estoque', '.pnm .tbl')] : []),
    ig('Mudar preço de produto', 'cardapio valor nome foto', 'cardapio', '.pnm table,.pnm .card:not(.ajuda)'), ig('Vendas do período', 'relatorio faturamento garcom produto', 'relatorios', '.pnm .kgrid'), ig('Imprimir o QR das mesas', 'codigo mesa cartaz', 'mesas', '.pnm .qrc,.pnm .card:not(.ajuda)'), ...(PC && PC.nuvem ? [ig('Ensaio da equipe', 'treino teste disparada garcom cozinha caixa simular', 'celular', '.ens-c')] : []), ig('Ligar o celular da equipe', 'garcom aparelho qr', 'celular', '.pnm .qrc,.pnm .card:not(.ajuda)'),
    ig('Ligar e desligar funções', 'happy hour comanda show couvert chave', 'loja', '.fn'), ig('PIN dos garçons', 'senha funcionario equipe', 'loja', '.pnm .card:has(input[onchange*="S.garcons"])'), ig('Quem mudou alguma coisa', 'registro historico cancelou', 'registro', '.pnm .card:not(.ajuda)')];

  /* ---------- toques ---------- */
  const depois = t => { closeModal(); save(); if (t) toast(t); };
  const F = {
    aba: b => { G().aba = b.dataset.k; render(); }, mes: b => { G().m = soma_(M(), +b.dataset.d); render(); }, irContas: () => { G().aba = 'contas'; G().m = abertas().some(c => c.venc <= hoje() && c.venc.startsWith(mesAtual())) ? mesAtual() : soma_(mesAtual(), -1); ui.pn.tab = 'dinheiro'; render(); scrollTo(0, 0); },
    conta: b => jConta(b.dataset.id), cat: b => b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }),
    contaOk: () => {
      const n = $$('#gcN').value.trim(), v = num($$('#gcV').value), d = $$('#gcD').value, cat = $$('.gs-c .on').textContent, pago = $$('#gcP').checked; if (!n) return toast('Escreva o que é a conta'); if (!(v > 0)) return toast('Digite o valor'); if (!/^\d{4}-\d\d-\d\d$/.test(d)) return toast('Escolha o vencimento'); if (trava('gconta')) return;
      const velha = ed.id ? acha(ed.id) : null, c = { id: ed.id, n, v, cat, venc: d, pago: pago ? velha && velha.pago || now() : 0 };
      if ($$('#gcR') && $$('#gcR').checked) { const f = { id: 'fx' + uid(), n, cat, v, dia: +d.slice(8), de: d.slice(0, 7) }; S.gFixas = [...L('gFixas'), f]; c.fx = f.id; } else if (ed.fx) c.fx = ed.fx;
      if (ed.fx && d.slice(0, 7) !== velha.venc.slice(0, 7)) return toast('Conta que repete: escolha um dia do mesmo mês'); grava(c); if (ed.ret) S.gRet = { ...L('gRet'), [ed.ret]: 1 }; G().m = d.slice(0, 7); log(`Conta ${velha ? 'mudada' : 'lançada'}: ${n} ${brl(v)}`); depois(velha ? 'Conta salva' : 'Conta lançada');
    },
    paga: b => { const c = acha(b.dataset.id); if (!c) return; jValor('paga', { id: c.id }, `Pagar ${esc(c.n)}`, 'Confira o valor. Luz e água mudam todo mês.', c.v); },
    tira: () => { const c = acha(ed.id); if (!c) return closeModal(); modal(`<h3>${c.fx ? 'O que você quer fazer?' : 'Apagar esta conta?'}</h3><p>${esc(c.n)} · ${brl(c.v)}</p><button class="btn bad" data-gs="tiraOk" style="width:100%;min-height:50px">${c.fx ? 'Tirar só deste mês' : 'Apagar'}</button>${c.fx ? '<button class="btn bad" data-gs="para" style="width:100%;min-height:50px;margin-top:8px">Parar de repetir a partir deste mês</button>' : ''}<button class="btn" onclick="closeModal()" style="width:100%;min-height:50px;margin-top:8px">Voltar</button>`); },
    tiraOk: () => { const c = acha(ed.id); if (c.fx) grava({ ...c, fora: 1 }); else S.gContas = L('gContas').filter(x => x.id !== c.id); log('Conta apagada: ' + c.n); depois('Conta apagada'); },
    para: () => { const c = acha(ed.id), m = c.venc.slice(0, 7); S.gFixas = L('gFixas').map(f => f.id === c.fx ? { ...f, ate: soma_(m, -1) } : f); S.gContas = L('gContas').filter(x => !(x.fx === c.fx && !x.pago && x.venc.slice(0, 7) >= m)); log('Parou de repetir: ' + c.n); depois('Não repete mais'); },
    retGuarda: b => { S.gRet = { ...L('gRet'), [b.dataset.id]: 2 }; save(); toast('Anotado: dinheiro guardado'); }, retConta: b => { const r = retiradas().find(x => x.id === b.dataset.id); if (r) jConta('', { n: r.m, v: r.v, venc: ymd(inicioDoDia(r.em)), pago: r.em, cat: 'Outras', ret: r.id }); },
    regra: b => jRegra(b.dataset.nome), tipo: b => { ed.r = b.dataset.k; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $$('#grT').textContent = ed.dica[ed.r]; $$('#grV').value = ''; $$('#grV').focus(); },
    regraOk: () => { const v = num($$('#grV').value); if (!(v > 0)) return toast('Digite o valor'); if (ed.r === 'pct' && v > 100) return toast('A parte do serviço vai até 100%'); S.gRegras = { ...L('gRegras'), [ed.nome]: { t: ed.r, v } }; log('Mudou como ' + ed.nome + ' recebe'); depois('Salvo'); },
    vale: b => jValor('vale', { nome: b.dataset.nome }, `Vale para ${esc(b.dataset.nome)}`, 'Sai do que falta pagar neste mês.', 0), pagar: b => { const p = folha(M()).find(x => x.nome === b.dataset.nome); if (p) jValor('pag', { nome: p.nome }, `Pagar ${esc(p.nome)}`, `Falta ${brl(p.falta)} de ${nomeMes(M()).toLowerCase()}.`, p.falta); },
    valorOk: () => { const v = num($$('#gvV').value); if (!(v > 0)) return toast('Digite o valor'); if (trava('gvalor' + ed.t + (ed.nome || ed.id))) return; if (ed.t === 'paga') { const c = acha(ed.id); if (!c || c.pago) return closeModal(); grava({ ...c, v, pago: now() }); log(`Pagou ${c.n}: ${brl(v)}`); return depois('Conta paga'); }
      S.gPags = [...L('gPags'), { id: 'pg' + uid(), nome: ed.nome, t: ed.t, v, mes: M(), em: now() }]; log(`${ed.t === 'vale' ? 'Vale' : 'Pagamento'} de ${ed.nome}: ${brl(v)}`); depois(ed.t === 'vale' ? 'Vale anotado' : 'Pagamento anotado'); },
    pessoa: () => { ed = { t: 'pessoa' }; modal(`<h3>Adicionar pessoa</h3><p class="mut">Cozinheiro, caixa, limpeza. Garçom você cadastra em Configurações, porque ele precisa de PIN.</p><label class="f" for="gpN">Nome</label><input id="gpN" maxlength="24" autocomplete="off">${campoV('gpV', 'Quanto recebe por mês', 0)}${ok('pessoaOk', 'Adicionar')}`); foca('#gpN'); },
    pessoaOk: () => { const n = $$('#gpN').value.trim(), v = num($$('#gpV').value); if (!n) return toast('Escreva o nome'); if (pessoas().some(x => x.toLowerCase() === n.toLowerCase())) return toast('Já existe alguém com esse nome'); if (!(v > 0)) return toast('Digite quanto recebe'); S.gExtras = [...L('gExtras'), { id: 'ex' + uid(), nome: n }]; S.gRegras = { ...L('gRegras'), [n]: { t: 'mes', v } }; depois('Adicionado'); },
    tiraP: () => { S.gExtras = L('gExtras').filter(x => x.nome !== ed.nome); depois('Tirado da lista'); },
    passo: b => { const C = credCfg(), k = b.dataset.k, n = Math.max(1, Math.min(12, C[k] + +b.dataset.d)); C[k] = n; if (C.semJuros > C.max) k === 'max' ? C.semJuros = C.max : C.max = C.semJuros; S.loja.cartao = C; save(); },
    chegou: jChegou, chm: b => { const id = b.dataset.id, n = Math.max(0, (ed.l[id] || 0) + +b.dataset.d); if (n) ed.l[id] = n; else delete ed.l[id]; const i = $$(`[data-gsq="${id}"]`); if (i) i.value = n || ''; conta1(id); },
    chegouOk: () => {
      const l = Object.entries(ed.l); if (!l.length) return; const v = num($$('#gsV').value), forn = $$('#gsF').value.trim(), pago = $$('#gsP').checked, venc = $$('#gsDt').value || hoje(); if (trava('gchegou')) return;
      l.forEach(([id, q]) => { const p = S.produtos.find(x => x.id === id); if (!p) return; if (p.estoque == null) { p.estoque = 0; p.minimo = p.minimo || 5; } p.estoque += q; p.esgotado = false; });
      if (v > 0) { grava({ n: forn || 'Mercadoria', cat: 'Bebidas', v, venc: pago ? hoje() : venc, pago: pago ? now() : 0 }); } const n = l.reduce((a, x) => a + x[1], 0); log(`Chegou mercadoria: ${plural(n, 'unidade')}${forn ? ' de ' + forn : ''}${v ? ' · ' + brl(v) : ''}`); closeModal(); save(); vitoria('Estoque atualizado', plural(n, 'unidade') + (v ? ' · nota lançada nas contas' : ''));
    },
    csv: () => {
      const m = M(), R = mes(m), q = s => '"' + String(s).replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""') + '"', n = v => r2(v).toFixed(2).replace('.', ','), pd = {}; R.vs.forEach(v => { const d = ymd(inicioDoDia(v.em)); pd[d] = (pd[d] || 0) + v.total; });
      const l = [['Data', 'O que é', 'Tipo', 'Entrou', 'Saiu', 'Situação'], ...Object.entries(pd).sort().map(([d, v]) => [d.split('-').reverse().join('/'), 'Vendas do dia', 'Vendas', n(v), '', 'Recebido']), ...R.ct.map(c => [c.venc.split('-').reverse().join('/'), c.n, c.cat, '', n(c.v), c.pago ? 'Paga' : 'A pagar']), ...R.eq.filter(p => p.ganhou || p.vale || p.pago).map(p => ['', p.nome, 'Equipe', '', n(Math.max(p.ganhou, p.vale + p.pago)), p.falta ? 'Falta ' + n(p.falta) : 'Pago']), ['', 'Taxas da maquininha', 'Taxas', '', n(R.taxas), ''], ['', 'Sobra', '', n(R.sobra), '', '']];
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(x => x.map(q).join(';')).join('\n')], { type: 'text/csv' })); a.download = `dinheiro-${m}.csv`; a.click(); toast('Planilha baixada');
    }
  };
  const conta1 = id => { const p = S.produtos.find(x => x.id === id), s = $$(`[data-gsq="${id}"]`); if (s && p) s.closest('.gs-r').querySelector('small').textContent = p.estoque == null ? 'Sem contagem: começa a contar agora' : `Tem ${p.estoque}${ed.l[id] ? ` · fica com ${p.estoque + ed.l[id]}` : ''}`; botCh(); };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gs]'); if (!b || b.disabled || !dono() || !F[b.dataset.gs]) return; F[b.dataset.gs](b); });
  document.addEventListener('input', e => { const t = e.target; if (!ed || !dono()) return; if (t.id === 'gsQ') { ed.q = t.value; pLi(); } else if (t.dataset && t.dataset.gsq) { const n = Math.min(9999, parseInt(t.value) || 0); if (n > 0) ed.l[t.dataset.gsq] = n; else delete ed.l[t.dataset.gsq]; conta1(t.dataset.gsq); } });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset || {}; if (!dono()) return; if (t.id === 'gsP') return void ($$('#gsD').hidden = t.checked);
    if ('gsg' in d) { t.closest('.fn').classList.toggle('on', t.checked); S.loja.garGanho = t.checked ? 1 : 0; toast(t.checked ? 'Os garçons já veem o serviço deles' : 'Os garçons não veem mais'); setTimeout(save, 420); }
    if (d.gst) { const v = num(t.value); if (v >= 60) { t.value = ''; return toast('Essa taxa está alta demais. Confira no aplicativo da maquininha'); } const C = credCfg(); C.taxas[d.gst] = v; S.loja.cartao = C; save(); toast('Taxa salva'); }
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.matches || !e.target.matches('#mbox input')) return; const b = $$('#mbox [data-gs$=Ok]:not([data-gs=tiraOk])'); if (b && e.target.id !== 'gsQ' && !e.target.dataset.gsq) { e.preventDefault(); b.click(); } });

  /* noite de exemplo */
  function exemplo() {
    const m = +hoje().slice(8) < 8 ? soma_(mesAtual(), -1) : mesAtual(), h = hoje(), t = now(), c = (n, cat, v, d, fx) => { const venc = `${m}-${p2(d)}`; return { id: 'exct' + n.length + d, n, cat, v, venc, pago: venc < h && n !== 'Conserto do freezer' ? new Date(venc + 'T14:00').getTime() : 0, em: t, ...(fx ? { fx } : {}) }; };
    S.gFixas = [{ id: 'exf1', n: 'Aluguel', cat: 'Aluguel', v: 1800, dia: 5, de: m }, { id: 'exf2', n: 'Internet', cat: 'Outras', v: 119.9, dia: 10, de: m }];
    S.gContas = [c('Aluguel', 'Aluguel', 1800, 5, 'exf1'), c('Internet', 'Outras', 119.9, 10, 'exf2'), c('Distribuidora de bebidas', 'Bebidas', 7850, 6), c('Barril de chopp', 'Bebidas', 4960, 9), c('Carnes e porções', 'Comida', 3240, 12), c('Gelo', 'Gelo e gás', 480, 14), c('Energia', 'Água e luz', 932.4, 18), c('Voz e violão', 'Banda e som', 700, 20), c('Conserto do freezer', 'Manutenção', 260, Math.max(1, Math.min(27, m === mesAtual() ? +h.slice(8) - 1 : 27)))];
    S.gExtras = [{ id: 'exex', nome: 'Rosa (cozinha)' }]; S.gRegras = { ...Object.fromEntries(S.garcons.map(g => [g.nome, { t: 'pct', v: 100 }])), 'Rosa (cozinha)': { t: 'mes', v: 1900 } }; S.gPags = [{ id: 'exp1', nome: S.garcons[0] ? S.garcons[0].nome : 'Ana', t: 'vale', v: 150, mes: m, em: t }]; S.gRet = {}; S.loja.garGanho = 1;
  }
  window.PCGestao = { on, painel, aviso, botaoEstoque, garcom, guia, exemplo, mes, folha, contas };
  const s = document.createElement('style'); s.textContent = `.gs-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.gs-top .tabs{margin:0}.gs-top .chip{min-height:46px;padding:0 18px}.gs-m{display:flex;align-items:center;gap:8px}.gs-m b{min-width:150px;text-align:center}.gs-m .btn{width:46px;min-height:46px;padding:0;margin:0;font-size:20px}
.gs-k{grid-template-columns:repeat(3,1fr)}.gs-s.pos b,.gs-l.pos b{color:var(--ok)}.gs-s.neg b,.gs-l.neg b,.gs-at{color:var(--bad);font-weight:700}.gs-av{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}.gs-av small{display:block;color:var(--mut);margin-top:2px;font-size:14px}.gs-av .btn{margin:0;min-height:48px}
.gs-bar{display:flex;gap:3px;height:18px;margin:4px 0 14px;border-radius:9px;overflow:hidden;background:var(--card2)}.gs-bar i{display:block;min-width:0;transition:width .5s cubic-bezier(.2,.8,.2,1)}.gs .q0{background:var(--mut)}.gs .q1{background:#d9822b}.gs .q2{background:#4c86d9}.gs .q3{background:#8b6fd1}.gs .q4{background:#2f9e5b}
.gs-l{display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-top:1px solid var(--line)}.gs-l>span{flex:1;min-width:0}.gs-l small{display:block;color:var(--mut);margin-top:3px;font-size:13px;line-height:1.45;overflow-wrap:anywhere}.gs-l>b{white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:600}.gs-l.f>b,.gs-l.f>span{font-weight:700}.gs-l.f small{font-weight:400}.gs-q{width:11px;height:11px;border-radius:4px;margin-top:6px;flex:none}
.gs-p .btn{min-height:48px}.gs-r{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line);min-height:64px}.gs-r>span:first-child,.gs-n{flex:1;min-width:0;text-align:left}.gs-r small{display:block;color:var(--mut);font-size:13px;margin-top:2px}.gs-n{background:none!important;border:0;box-shadow:none!important;padding:4px 0;font:inherit;color:inherit!important;cursor:pointer;min-height:44px}.gs-n b,.gs-r b{overflow-wrap:anywhere}.gs-v{white-space:nowrap;font-variant-numeric:tabular-nums}.gs-r .btn{margin:0;min-height:46px}.gs-r .tg2{min-width:64px;text-align:center}.gs-r.ok .gs-n,.gs-r.ok .gs-v{opacity:.72}.gs-b{display:flex;gap:8px;flex-wrap:wrap}
.gs-e{display:grid;grid-template-columns:minmax(150px,1.1fr) minmax(0,1.7fr) auto;gap:14px;align-items:center;padding:14px 0;border-top:1px solid var(--line)}.gs-en small{display:block;color:var(--mut);font-size:13px;margin-top:2px}.gs-ev{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.gs-ev span{font-size:12.5px;color:var(--mut)}.gs-ev b{display:block;color:var(--tx);font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap}.gs-ev .f b{font-weight:800}.gs-e .btn{margin:0;min-height:46px;padding:0 14px}
.gs-tx{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.gs-t{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:600}.gs-pc{display:flex;align-items:center;gap:6px;color:var(--mut)}.gs-pc input{width:78px!important;margin:0;min-height:46px;text-align:right}.gs-st{display:flex;align-items:center;gap:8px}.gs-st .btn{width:46px;padding:0;font-size:20px}.gs-st>b{min-width:42px;text-align:center}.gs-st input{width:64px!important;margin:0;min-height:46px;text-align:center}
.gs-c{display:flex;flex-wrap:wrap;gap:8px}.gs-c .chip{min-height:44px}.gs-op{display:grid;gap:8px}.gs-op button{text-align:left;padding:12px 14px;border-radius:var(--canto-i);border:1.5px solid var(--line);background:none;color:inherit;font:inherit;cursor:pointer}.gs-op small{display:block;color:var(--mut);font-size:13px}.gs-op .on{border-color:var(--tx)}.gs-li{max-height:min(38vh,340px);overflow:auto;margin:8px 0}.gs-ch{min-height:50px;margin:0 0 12px}
.gs-g{display:grid;grid-template-columns:1.5fr 1fr;gap:10px;margin:10px 0;padding:12px 14px;border:1px solid var(--line);border-radius:var(--canto-c);background:var(--card)}.gs-g span{font-size:13px;color:var(--mut)}.gs-g b{display:block;font-size:19px;color:var(--tx);font-variant-numeric:tabular-nums}
@media(max-width:1100px){.gs-e{grid-template-columns:1fr}.gs-e .gs-b .btn{flex:1}}@media(max-width:640px){.gs-top .tabs{width:100%;display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.gs-top .chip{padding:0 4px;font-size:13.5px;min-width:0}.gs-m{width:100%;justify-content:space-between}.gs-k{grid-template-columns:1fr 1fr}.gs-k .gs-s{grid-column:1/-1;order:-1}.gs-k .kc2:not(.gs-s)>b{font-size:20px;white-space:nowrap}.gs-ev{grid-template-columns:1fr 1fr}.gs-r{flex-wrap:wrap}.gs-r .gs-b{width:100%}.gs-r .gs-b .btn{flex:1}.gs-tx{grid-template-columns:1fr 1fr}.gs-pc input{width:60px!important}.gs-av .btn{width:100%}}`; document.head.append(s);
})();
