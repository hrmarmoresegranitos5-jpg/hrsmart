/* atendente.js — separa o que é do atendente do caixa e o que é do dono (pedido do Hangel, 28/12/2026).
   Modo PDV: no dia a dia o computador do caixa só tem a venda. Para mudar algo, o atendente sai do modo dizendo quem é, muda e volta;
   cada mudança vira um registro em S.mudancas e um aviso na hora no celular do dono (avisos.js), que confere e pode voltar como era.
   Só o dono, com o PIN: movimento, relatórios, custos, clientes, configurações, equipe e o que o atendente pode mudar (S.loja.atend). */
(function () {
  'use strict';
  const EX = !!(PC && PC.treino || S.exemplo), $$ = s => document.querySelector(s), MODO = 'pc_modo_pdv' + (EX ? '_ex' : ''), FORA = 'pc_fora_pdv', H = document.documentElement, abriuNoCaixa = ui.view === 'caixa';
  const on = () => !!(PC && PC.equipe && window.PCPdv && PCPdv.on()), dono = () => SS.getItem('pc_dono') === '1';
  const ligado = () => { if (!on() || typeof PALCO !== 'undefined' && PALCO) return false; if (EX && LS.getItem(MODO) !== '1') return false;   // a noite de exemplo abre com todas as telas, para apresentar; o quadro dela liga o Modo PDV
    const v = LS.getItem(MODO); return v === null ? noCaixa() && abriuNoCaixa : v === '1'; };
  const quem = () => SS.getItem(FORA) || '', fora = () => on() && !dono() && !!quem(), travado = () => ligado() && !dono() && !quem(), limita = () => on() && !dono();
  const P = [['preco', 'Mudar preço', 'Preço de qualquer produto do cardápio.'], ['estoque', 'Acabou e estoque', 'Marcar que acabou ou voltou, e acertar a quantidade.'], ['novo', 'Cadastrar produto', 'Produto novo, com nome, tipo e preço.'], ['cancela', 'Cancelar venda e item', 'Sem o PIN, fora do Modo PDV.'], ['desc', 'Dar desconto', 'Sem o PIN, fora do Modo PDV.'], ['pausa', 'Pausar os pedidos', 'Parar e voltar a receber pelo celular do cliente.']];
  const pode = k => (S.loja.atend || {})[k] !== 0, livre = k => fora() && pode(k);
  // t = título curto do aviso, x = o que mudou. volta = { pid, k, de, para }: o dono desfaz com um toque
  function anota(t, x, volta) { S.mudancas = [...(S.mudancas || []), { id: 'm' + now().toString(36) + uid(), em: now(), quem: quem(), t, x, ...(volta ? { volta } : {}) }].slice(-300); log(`${quem()}: ${t}. ${x}`); }

  /* ---------- entrar e sair do Modo PDV ---------- */
  function sair() {
    const u = quem() || LS.getItem('pc_at_nome') || ((S.caixas || []).find(c => !c.fim) || {}).por || '';
    modal(`<h3>Mudar alguma coisa</h3><p>Você sai do Modo PDV, muda e volta. <b>O dono recebe um aviso de cada mudança</b>, com o seu nome.</p><label class="f" for="atN">Quem é você?</label><input id="atN" maxlength="24" autocomplete="off" value="${esc(u === 'Caixa' ? '' : u)}"><p class="at-e" role="alert" hidden></p><button class="btn acc hr-bt3d" data-atd="saiok" style="width:100%;min-height:54px;margin-top:14px">Continuar</button>`); setTimeout(() => { const e = $$('#atN'); e && e.focus(); }, 60);
  }
  function saiOk() { const n = $$('#atN').value.trim(); if (n.length < 2) { const e = $$('.at-e'); e.textContent = 'Escreva o seu nome.'; e.hidden = false; return $$('#atN').focus(); } SS.setItem(FORA, n); try { LS.setItem('pc_at_nome', n); } catch (e) { } closeModal(); log(n + ' saiu do Modo PDV'); mexeu = Date.now(); setView('ajustes'); save(); }
  function volta(quieto) { const n = quem(); SS.removeItem(FORA); if (LS.getItem(MODO) !== '1') LS.setItem(MODO, '1'); if (n) log(n + ' voltou ao Modo PDV'); closeModal(); ui.atd.on = false; ui.cx.aba = 'venda'; setView('caixa'); if (n) save(); if (!quieto) toast('Modo PDV ligado'); }
  let mexeu = Date.now(); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(k => addEventListener(k, () => { mexeu = Date.now(); }, { passive: true, capture: true }));
  setInterval(() => { if (fora() && ligado() && Date.now() - mexeu > 3e5 && !window._tourOn) volta(1); }, 15000);   // esqueceu fora: volta sozinho em 5 min

  /* ---------- a tela do atendente ---------- */
  let q = ''; const semA = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), valor = v => String((+v || 0).toFixed(2)).replace('.', ',');
  const num = t => { const s = String(t || '').replace(/[^\d.,]/g, ''); return Math.round((+(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0) * 100) / 100; };
  const linha = p => `<li class="at-p${p.esgotado ? ' acabou' : ''}"><span class="at-n"><b>${esc(p.nome)}</b><small>${esc(p.cat)}</small></span>${p.grupos.some(g => g.opcoes.some(o => o.preco)) && !p.preco ? '<span class="mut small">Preço por tamanho: só o dono</span>' : `<label class="at-v"><span>R$</span><input inputmode="decimal" data-atp="${esc(p.id)}" value="${valor(p.preco)}" aria-label="Preço de ${esc(p.nome)}" ${pode('preco') ? '' : 'disabled'}></label>`}
    ${p.estoque != null ? `<label class="at-v at-q"><input inputmode="numeric" data-atq="${esc(p.id)}" value="${p.estoque}" aria-label="Quantidade de ${esc(p.nome)}" ${pode('estoque') ? '' : 'disabled'}><span>un.</span></label>` : '<span></span>'}<label class="at-t"><span>${p.esgotado ? 'Acabou' : 'Tem'}</span><input type="checkbox" class="hr-chave3d" data-ata="${esc(p.id)}" ${p.esgotado ? '' : 'checked'} ${pode('estoque') ? '' : 'disabled'} aria-label="${esc(p.nome)} está à venda"></label></li>`;
  const lista = () => { const t = semA(q).split(/\s+/).filter(Boolean), l = S.produtos.filter(p => { const a = semA(p.nome + ' ' + p.cat); return t.every(w => a.includes(w)); }); return l.map(linha).join('') || '<li class="mut" style="padding:24px 0;text-align:center">Nada com esse nome.</li>'; };
  function tela() {
    const ult = (S.mudancas || []).filter(m => now() - m.em < 432e5).slice(-6).reverse();
    return `<div class="wrap at-w"><div class="row sp"><div><h2 style="margin:4px 0 0">Mudanças do caixa</h2><p class="mut" style="margin:2px 0 12px">Vale na hora. O dono recebe um aviso de cada mudança.</p></div>${ligado() || noCaixa() ? '<button class="btn acc hr-bt3d" data-atd="volta" style="min-height:52px">Voltar ao Modo PDV</button>' : ''}</div>
      <div class="at-g"><section class="card"><div class="row sp"><h3 style="margin:0">Produtos</h3>${pode('novo') ? '<button class="btn" data-atd="novo">Produto novo</button>' : ''}</div><input id="atdQ" type="search" autocomplete="off" value="${esc(q)}" placeholder="Procurar produto" aria-label="Procurar produto" style="margin:10px 0"><ul class="at-l" id="atL">${lista()}</ul></section>
      <aside>${pode('pausa') ? `<div class="card"><label class="hr-chave-l at-pa"><span><b>Receber pedidos pelo celular</b><small>${S.loja.pausado ? 'Parado. O cliente vê que não está recebendo.' : 'Ligado. O cliente pode pedir pelo QR.'}</small></span><input type="checkbox" class="hr-chave3d" data-atd-pausa ${S.loja.pausado ? '' : 'checked'}></label></div>` : ''}
      <div class="card"><h3>Venda ou item errado</h3><p class="mut small">${pode('cancela') ? 'Cancele aqui, sem o PIN.' : 'Cancelar pede o PIN do dono.'} ${pode('desc') ? 'O desconto fica na tela de receber.' : ''}</p><div class="pv-b"><button class="btn" data-atd="vendas">Localizar venda</button><button class="btn" data-atd="mesas">Mesas e contas</button></div></div>
      <div class="card"><h3>O dono já foi avisado</h3>${ult.map(m => `<div class="tot small"><span>${esc(m.t)}<small>${esc(m.x)}</small></span><span class="mut">${hhmm(m.em)}</span></div>`).join('') || '<p class="mut small">Nada mudou hoje.</p>'}</div></aside></div></div>`;
  }
  const prod = id => S.produtos.find(p => p.id === id), refaz = () => { save(); };
  function preco(e) { const p = prod(e.dataset.atp), v = num(e.value); if (!p || !fora() || !pode('preco')) return; if (!(v > 0)) { e.value = valor(p.preco); return toast('O preço precisa ser maior que zero'); } if (v === p.preco) return; const de = p.preco; p.preco = v; anota('Preço mudou', `${p.nome}: de ${brl(de)} para ${brl(v)}`, { pid: p.id, k: 'preco', de, para: v }); refaz(); toast('Preço mudado. O dono foi avisado'); }
  function qtd(e) { const p = prod(e.dataset.atq), v = Math.max(0, Math.min(99999, Math.round(num(e.value)))); if (!p || !fora() || !pode('estoque') || v === p.estoque) return; const de = p.estoque; p.estoque = v; p.esgotado = v <= 0; anota('Estoque mudou', `${p.nome}: de ${de} para ${v}`); refaz(); toast('Quantidade mudada. O dono foi avisado'); }
  function acabou(e) { const p = prod(e.dataset.ata); if (!p || !fora() || !pode('estoque')) return; const de = !!p.esgotado, v = !e.checked; if (!v && p.estoque === 0) { e.checked = false; return toast('A quantidade está em zero. Mude a quantidade primeiro.'); } p.esgotado = v; anota(v ? 'Produto acabou' : 'Produto voltou', p.nome, { pid: p.id, k: 'esgotado', de, para: v }); refaz(); }
  function novo() { modal(`<h3>Produto novo</h3><label class="f" for="atPn">Nome</label><input id="atPn" maxlength="50" autocomplete="off"><label class="f" for="atPc">Tipo</label><select id="atPc">${[...new Set(S.produtos.map(p => p.cat))].map(c => `<option>${esc(c)}</option>`).join('')}</select><label class="f" for="atPp">Preço</label><input id="atPp" inputmode="decimal" autocomplete="off" placeholder="0,00"><label class="f" for="atPs">Quem prepara</label><select id="atPs">${S.setores.map(s => `<option>${esc(s)}</option>`).join('')}</select><p class="at-e" role="alert" hidden></p><button class="btn acc hr-bt3d" data-atd="novook" style="width:100%;min-height:54px;margin-top:14px">Cadastrar</button>`); setTimeout(() => $$('#atPn') && $$('#atPn').focus(), 60); }
  function novoOk() { const n = $$('#atPn').value.trim(), v = num($$('#atPp').value), er = $$('.at-e'), diz = t => { er.textContent = t; er.hidden = false; }; if (!livre('novo')) return closeModal(); if (n.length < 2) return diz('Escreva o nome.'); if (!(v > 0)) return diz('Digite o preço.'); if (S.produtos.some(p => semA(p.nome) === semA(n))) return diz('Já existe um produto com esse nome.'); if (trava('atnovo')) return;
    const c = $$('#atPc').value; S.produtos.push({ id: 'p' + uid() + uid(), nome: n, cat: c, preco: v, setor: $$('#atPs').value, desc: '', removiveis: [], grupos: [], esgotado: false, naoRemove: false }); anota('Produto novo', `${n}, ${brl(v)}, em ${c}`); closeModal(); q = n; refaz(); toast('Cadastrado. O dono foi avisado'); }
  function pausa(e) { if (!livre('pausa')) return; S.loja.pausado = !e.checked; anota(S.loja.pausado ? 'Pedidos pausados' : 'Pedidos voltaram', S.loja.pausado ? 'O cliente não consegue pedir pelo celular' : 'O cliente já pode pedir pelo celular'); refaz(); }

  /* ---------- o dono confere ---------- */
  const AVD = PC ? 'pcn_av_dono_' + (PC.loja || '') : '', avisaAqui = () => !!(window.PCNuvem && PCNuvem.avisoLigado() && LS.getItem(AVD) === '1');
  const ver = () => (S.mudancas || []).filter(m => !m.ok);
  const comoEra = m => { const p = m.volta && prod(m.volta.pid); return !!p && (m.volta.k === 'preco' ? p.preco : !!p.esgotado) === m.volta.para; };
  function cardDono() {
    if (!on()) return ''; const l = ver().slice().reverse(), semAviso = NUV && !avisaAqui();
    if (!l.length && !semAviso) return '';
    return `<div class="card at-c"><div class="row sp"><h3 style="margin:0">${l.length ? plural(l.length, 'mudança') + ' para conferir' : 'Mudanças do atendente'}</h3>${l.length > 1 ? '<button class="btn" data-atd="todas">Está tudo certo</button>' : ''}</div>${l.slice(0, 12).map(m => `<div class="at-m"><div><b>${esc(m.t)}</b><span>${esc(m.x)}</span><small>${esc(m.quem || 'Caixa')} · ${new Date(m.em).toDateString() === new Date(now()).toDateString() ? '' : diaDe(m.em).slice(0, 5) + ' '}${hhmm(m.em)}</small></div>${comoEra(m) ? `<button class="btn" data-atd="desfaz" data-id="${esc(m.id)}">Voltar como era</button>` : ''}<button class="btn acc" data-atd="certo" data-id="${esc(m.id)}">Está certo</button></div>`).join('')}${l.length > 12 ? `<p class="mut small">E mais ${l.length - 12}.</p>` : ''}
      ${semAviso ? `<div class="at-av"><span><b>Receba na hora, no seu celular</b><small>Abra esta tela no celular do dono e ligue o aviso. Chega mesmo com a tela bloqueada.</small></span><button class="btn" data-atd="avisar">Ligar neste aparelho</button></div>` : ''}</div>`;
  }
  const marca = f => { S.mudancas = (S.mudancas || []).map(m => f(m) ? { ...m, ok: now() } : m); };
  function desfaz(id) { const m = (S.mudancas || []).find(x => x.id === id); if (!m || !dono() || !comoEra(m)) return; prod(m.volta.pid)[m.volta.k] = m.volta.de; marca(x => x.id === id); log('Dono desfez: ' + m.t + '. ' + m.x); save(); toast('Voltou como era'); }
  async function avisar(b) {
    if (!dono()) return; LS.setItem(AVD, '1'); try { if (PCNuvem.avisoLigado()) { await PCNuvem.ligaAviso(); toast('Avisos das mudanças ligados neste aparelho'); } else await PCNuvem.ligaAviso(b); } finally { if (!PCNuvem.avisoLigado()) LS.removeItem(AVD); render(); }
  }
  // o painel do dono está aberto: avisa na hora ali também
  let vistas = null; function olha() { if (!on()) return; const l = (S.mudancas || []), ids = new Set(l.map(m => m.id)); if (vistas && dono()) { const n = l.filter(m => !vistas.has(m.id) && !m.ok); if (n.length) { beep(); const m = n[n.length - 1]; setTimeout(() => toast(`${m.quem || 'Caixa'}: ${m.t}. ${m.x}`), 0); } } vistas = ids; }
  function cardPode() {
    if (!on()) return ''; const col = (t, l) => `<div><b>${t}</b><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
    return `<div class="card fn-card"><h3>Atendente e dono</h3><div class="at-2">${col('O atendente vê', ['Venda, pedidos, mesas e contas', 'Abrir e fechar o caixa', 'Vendas dos últimos 7 dias, sem o total'])}${col('Só você vê, com o PIN', ['Movimento e relatórios', 'Custos, clientes e registro', 'Configurações, Pix e equipe'])}</div>
      <p class="mut small" style="margin-top:12px">O que o atendente pode mudar quando sai do Modo PDV. Você recebe um aviso de cada mudança. Desligado, ele precisa do seu PIN.</p>
      ${P.map(([k, n, x]) => `<label class="fn ${pode(k) ? 'on' : ''}"><span class="fn-t"><b>${n}</b><small>${x}</small></span><input type="checkbox" class="fn-in" ${pode(k) ? 'checked' : ''} data-atd-pode="${k}" aria-label="${n}"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`).join('')}
      <label class="fn ${ligado() ? 'on' : ''}"><span class="fn-t"><b>Modo PDV neste computador</b><small>Ligue só no computador do caixa. Na cozinha, deixe desligado.</small></span><input type="checkbox" class="fn-in" ${ligado() ? 'checked' : ''} data-atd-modo aria-label="Modo PDV neste computador"><span class="fn-sw" aria-hidden="true"><i></i></span></label></div>`;
  }

  /* ---------- menu, toques e desenho ---------- */
  function nav() {
    const n = document.getElementById('demo'); if (!n) return; let b = document.getElementById('atModo'); const aj = n.querySelector('[data-v=ajustes]'), mostra = on() && !dono() && (ligado() || fora());
    if (aj) aj.hidden = !fora(); H.classList.toggle('modo-pdv', travado()); H.classList.toggle('fora-pdv', fora());
    if (!mostra) return void (b && b.remove()); if (!b) { b = document.createElement('div'); b.id = 'atModo'; b.className = 'noprint'; n.append(b); }
    const h = fora() ? `<small>Fora do Modo PDV. O dono recebe cada mudança.</small><button type="button" class="btn acc at-vt" data-atd="volta">Voltar ao Modo PDV</button>` : '<button type="button" data-atd="sair">Mudar algo</button>'; if (b._h !== h) b.innerHTML = b._h = h;
  }
  const botao = () => !on() || dono() ? '' : `<button class="btn at-cel" data-atd="${fora() ? 'volta' : ligado() ? 'sair' : 'volta'}">${ligado() && !fora() ? 'Mudar algo' : 'Modo PDV'}</button>`;
  const R0 = window.render; window.render = function () { if (travado() && !['caixa', 'painel'].includes(ui.view) && !window._tourOn) ui.view = 'caixa'; if (ui.view === 'ajustes' && !fora()) ui.view = 'caixa'; const l = ui.view === 'ajustes' && $$('#atL'), y = l ? l.scrollTop : 0; olha(); nav(); R0.apply(this, arguments); nav(); if (y && $$('#atL')) $$('#atL').scrollTop = y; };
  const V0 = window.setView; window.setView = function (v) { if (travado() && !['caixa', 'painel'].includes(v) && !window._tourOn) return toast('Modo PDV ligado. Toque em Mudar algo para abrir outra tela.'); return V0.apply(this, arguments); };
  const A = { sair, saiok: saiOk, volta: () => volta(), novo, novook: novoOk, vendas: () => { ui.cx.aba = 'venda'; setView('caixa'); PCPdv.vendas(); }, mesas: () => { ui.cx.aba = 'contas'; setView('caixa'); }, todas: () => { if (!dono()) return; marca(m => !m.ok); save(); toast('Tudo conferido'); }, certo: d => { if (!dono()) return; marca(m => m.id === d.id); save(); }, desfaz: d => desfaz(d.id), avisar: (d, b) => avisar(b) };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-atd]'); if (b && !b.disabled && A[b.dataset.atd]) A[b.dataset.atd](b.dataset, b); });
  document.addEventListener('input', e => { if (e.target.id !== 'atdQ') return; q = e.target.value; $$('#atL').innerHTML = lista(); });
  document.addEventListener('change', e => { const t = e.target, d = t.dataset || {}; if (d.atp) return preco(t); if (d.atq) return qtd(t); if (d.ata) return acabou(t); if ('atdPausa' in d) return pausa(t); if (!dono()) return; if (d.atdPode) { S.loja.atend = { ...(S.loja.atend || {}), [d.atdPode]: t.checked ? 1 : 0 }; log(`${t.checked ? 'Deixou' : 'Não deixa'} o atendente: ${P.find(p => p[0] === d.atdPode)[1]}`); return save(); } if ('atdModo' in d) { LS.setItem(MODO, t.checked ? '1' : '0'); render(); } });
  document.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const t = e.target; if (t.id === 'atN') { e.preventDefault(); saiOk(); } else if (t.id === 'atPp') { e.preventDefault(); novoOk(); } else if (t.dataset && (t.dataset.atp || t.dataset.atq)) t.blur(); });
  window.PCAtend = { on, ligado, modo: v => { SS.removeItem(FORA); if (v) { SS.removeItem('pc_dono'); return volta(1); } LS.setItem(MODO, '0'); render(); }, travado, fora, limita, livre, anota, tela, cardDono, cardPode, botao, AVD, dica: k => travado() && pode(k) ? '. Sem o dono por perto, toque em Mudar algo: ele recebe o aviso' : '' };
  render();
})();
