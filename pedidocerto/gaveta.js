/* gaveta.js — dinheiro do caixa: abrir com o troco, tirar, colocar, fechar contando a gaveta e ver se sobrou ou faltou.
   S.turnos = [{ id, ab, fundo, mov: [{ id, t: 'sai' | 'entra', v, obs, em }], fe, contado, conta }]. Um caixa por loja.
   Quem conta não vê antes quanto deveria ter: a diferença só aparece depois. O dono vê todos em Relatórios. Módulo 'gaveta'. */
(function () {
  'use strict';
  const $$ = s => document.querySelector(s), r2 = v => Math.round(v * 100) / 100, L = () => S.turnos || [], VIEW = () => ui.view === 'painel' ? 'Dono' : 'Caixa';
  const on = () => modOn('gaveta'), atual = () => L().filter(t => !t.fe).sort((a, b) => a.ab - b.ab)[0];
  const num = t => { const s = String(t || '').replace(/[^\d.,]/g, ''); return !/\d/.test(s) ? NaN : r2(+(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s)); };
  const quando = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + hhmm(t);
  /* Mesa entra pelo pagamento (na hora em que pagou), não pela venda (que só nasce ao liberar a mesa): assim não soma duas vezes */
  function soma_(t, ate) {
    const den = x => x.em >= t.ab && x.em <= ate, f = {}, mais = (k, v) => { f[k] = r2((f[k] || 0) + v); }; let din = 0, gar = 0, rua = 0;
    S.vendas.filter(v => v.tipo !== 'mesa' && den(v)).forEach(v => (v.formas || []).forEach(p => { mais(p.tipo || p.forma, p.valor); if (p.forma !== 'Dinheiro') return; if (v.tipo === 'delivery' && v.entregador && !v.prestado) rua += p.valor; else din += p.valor; }));
    S.pagamentos.filter(p => p.mesa != null && den(p)).forEach(p => { mais(p.forma, p.valor); if (p.forma === 'Dinheiro') { din += p.valor; if (p.por && S.garcons.some(g => g.nome === p.por)) gar += p.valor; } });
    const m = k => r2((t.mov || []).filter(x => x.t === k).reduce((a, x) => a + x.v, 0)), entra = m('entra'), sai = m('sai');
    return { formas: f, din: r2(din), gar: r2(gar), rua: r2(rua), entra, sai, deve: r2(t.fundo + din + entra - sai) };
  }
  const li = (a, v, c) => `<div class="tot ${c || ''}"><span>${a}</span><span>${v}</span></div>`;
  let depois = null;
  const foca = id => setTimeout(() => { const e = $$(id); if (e) { e.focus(); e.select(); } }, 60);

  function abrir(f) {
    depois = f || null;
    modal(`<h3>Abrir o caixa</h3><p class="mut">Conte o troco que já está na gaveta. No fim do dia o sistema confere se bate.</p><label class="f" for="gvF">Troco na gaveta</label><input id="gvF" class="gv-v" inputmode="decimal" autocomplete="off" placeholder="0,00"><p class="gv-e" role="alert" hidden></p><button class="btn ok hr-bt3d gv-b" data-gv="abre">Abrir o caixa <kbd>Enter</kbd></button><button class="lnk" data-gv="abre0">Começar sem troco</button>`); foca('#gvF');
  }
  const erro = t => { const e = $$('.gv-e'); if (e) { e.textContent = t; e.hidden = false; } else toast(t); };
  function abre(zero) {
    if (atual()) { closeModal(); return toast('O caixa já está aberto'); } const v = zero ? 0 : num($$('#gvF').value); if (!(v >= 0)) return erro('Digite quanto tem na gaveta ou toque em Começar sem troco.'); if (trava('gvab')) return;
    S.turnos = [...L(), { id: 't' + uid() + now().toString(36), ab: now(), fundo: v, mov: [] }].slice(-400); log('Abriu o caixa com ' + brl(v) + ' de troco'); closeModal(); save(); toast('Caixa aberto'); const f = depois; depois = null; if (f) f();
  }
  function tela() {
    const t = atual(); if (!t) return abrir(); const c = soma_(t, now());
    modal(`<h3>Caixa aberto</h3><p class="mut">Desde ${quando(t.ab)}</p>${li('Troco na abertura', brl(t.fundo))}${(t.mov || []).map(m => li(`${m.t === 'sai' ? 'Tirou' : 'Colocou'} às ${hhmm(m.em)}<small>${esc(m.obs)}</small>`, (m.t === 'sai' ? '− ' : '+ ') + brl(m.v), 'small')).join('')}
      ${c.gar ? `<div class="aviso">Os garçons receberam <b>${brl(c.gar)}</b> em dinheiro nas mesas. Confira se já está na gaveta.</div>` : ''}${c.rua ? `<div class="aviso">Ainda com os entregadores: <b>${brl(c.rua)}</b>.</div>` : ''}
      <div class="pv-b" style="margin-top:14px"><button class="btn" data-gv="sai">Tirar dinheiro</button><button class="btn" data-gv="entra">Colocar dinheiro</button></div><button class="btn ok hr-bt3d gv-b" data-gv="contar">Fechar o caixa</button><button class="lnk" data-gv="dia">Ver o total vendido no dia</button>`);
  }
  function mexe(k) {
    modal(`<h3>${k === 'sai' ? 'Tirar dinheiro da gaveta' : 'Colocar dinheiro na gaveta'}</h3><label class="f" for="gvM">Valor</label><input id="gvM" class="gv-v" inputmode="decimal" autocomplete="off" placeholder="0,00" data-k="${k}"><label class="f" for="gvO">Para quê?</label><input id="gvO" maxlength="60" autocomplete="off" placeholder="${k === 'sai' ? 'Ex.: gelo, cofre, fornecedor' : 'Ex.: mais troco'}"><p class="gv-e" role="alert" hidden></p><button class="btn acc hr-bt3d gv-b" data-gv="mexeok">Salvar</button>`); foca('#gvM');
  }
  function mexeok() {
    const e = $$('#gvM'), k = e.dataset.k, v = num(e.value), o = $$('#gvO').value.trim(), t = atual(); if (!(v > 0)) return erro('Digite o valor.'); if (!o) { $$('#gvO').focus(); return erro('Escreva para quê, para o dono entender depois.'); }
    if (!t) return erro('O caixa foi fechado em outro aparelho.'); if (k === 'sai' && v > soma_(t, now()).deve + .009) return erro('Não tem tudo isso na gaveta. Confira o valor.'); if (trava('gvm')) return;
    t.mov = [...(t.mov || []), { id: uid(), t: k, v, obs: o, em: now() }]; log(`${k === 'sai' ? 'Tirou' : 'Colocou'} ${brl(v)} ${k === 'sai' ? 'do' : 'no'} caixa: ${o}`); save(); tela(); toast('Anotado');
  }
  function contar() {
    const ab = S.mesas.filter(m => m.status !== 'livre' && !m.teste).length;
    modal(`<h3>Fechar o caixa</h3>${ab ? `<div class="aviso"><b>${ab === 1 ? 'Tem 1 conta aberta' : `Tem ${ab} contas abertas`}.</b> O que for pago depois entra no próximo caixa.</div>` : ''}<p>Conte todo o dinheiro da gaveta, com o troco junto.</p><label class="f" for="gvC">Quanto tem na gaveta?</label><input id="gvC" class="gv-v" inputmode="decimal" autocomplete="off" placeholder="0,00"><p class="gv-e" role="alert" hidden></p><button class="btn ok hr-bt3d gv-b" data-gv="fecha">Conferir e fechar <kbd>Enter</kbd></button><button class="lnk" data-gv="tela">Voltar</button>`); foca('#gvC');
  }
  function fecha() {
    const t = atual(), v = num($$('#gvC').value); if (!(v >= 0)) return erro('Digite quanto você contou.'); if (!t) return erro('O caixa já foi fechado em outro aparelho.'); if (trava('gvf')) return;
    const f = now(), c = soma_(t, f); t.fe = f; t.contado = v; t.conta = c; const d = r2(v - c.deve); log(`Fechou o caixa: contou ${brl(v)}, ${d ? (d > 0 ? 'sobrou ' : 'faltou ') + brl(Math.abs(d)) : 'bateu certo'}`); save(); mostra(t.id, 1);
  }
  const dif = t => r2(t.contado - t.conta.deve), sit = d => !d ? ['Bateu certo', 'ok'] : d > 0 ? ['Sobrou ' + brl(d), 'sobra'] : ['Faltou ' + brl(-d), 'falta'];
  const linhas = t => { const c = t.conta; return [['Troco na abertura', brl(t.fundo)], ['Vendas em dinheiro', brl(c.din)], ...(c.entra ? [['Colocou', brl(c.entra)]] : []), ...(c.sai ? [['Tirou', '− ' + brl(c.sai)]] : []), ['Deveria ter', brl(c.deve)], ['Contou', brl(t.contado)]]; };
  function mostra(id, novo) {
    const t = L().find(x => x.id === id); if (!t || !t.fe) return; const [s, k] = sit(dif(t)), o = Object.entries(t.conta.formas).filter(([f]) => f !== 'Dinheiro');
    modal(`<h3>${novo ? 'Caixa fechado' : 'Caixa de ' + quando(t.ab)}</h3><div class="gv-r ${k}" role="status">${s}</div>${linhas(t).map(([a, v]) => li(a, v)).join('')}${o.length ? `<h4 style="margin:14px 0 4px">Confira também</h4>${o.map(([f, v]) => li(esc(f), brl(v))).join('')}<p class="mut small">Cartão no relatório da maquininha e Pix no aplicativo do banco.</p>` : ''}${t.conta.rua ? `<p class="mut small">Com os entregadores, fora desta conta: ${brl(t.conta.rua)}.</p>` : ''}<div class="pv-b" style="margin-top:14px"><button class="btn" data-gv="imp" data-id="${esc(t.id)}">Imprimir</button><button class="btn acc hr-bt3d" onclick="closeModal()">Pronto</button></div>`);
  }
  function imp(id) { const t = L().find(x => x.id === id); if (!t) return; const l = (a, v, b) => `<div class="l ${b || ''}"><span>${esc(a)}</span><span>${v}</span></div>`;
    imprimir('Fechamento do caixa', `<div class="b" style="text-align:center">FECHAMENTO DO CAIXA</div><div class="s">Abriu ${quando(t.ab)}<br>Fechou ${quando(t.fe)}</div><hr>${linhas(t).map(([a, v]) => l(a, v)).join('')}${l(sit(dif(t))[0], '', 'b')}<hr>${Object.entries(t.conta.formas).map(([f, v]) => l(f, brl(v))).join('')}${(t.mov || []).length ? '<hr>' + t.mov.map(m => l((m.t === 'sai' ? 'Tirou: ' : 'Colocou: ') + m.obs, brl(m.v))).join('') : ''}<hr><div class="s">Assinatura:<br><br>______________________</div>`); }
  const botao = () => { if (!on()) return ''; const a = atual(); return `<button class="btn ${a ? '' : 'acc'}" data-gv="tela"><i class="gv-p ${a ? 'on' : ''}" aria-hidden="true"></i>${a ? 'Caixa aberto' : 'Abrir o caixa'}</button>`; };
  function relatorio() {
    const l = L().filter(t => t.fe).sort((a, b) => b.fe - a.fe).slice(0, 15); if (!on() && !l.length) return '';
    return `<div class="card"><h3>Caixas fechados</h3>${l.map(t => { const [s, k] = sit(dif(t)); return `<button class="gv-l" data-gv="ver" data-id="${esc(t.id)}"><span><b>${quando(t.ab)}</b><small>até ${quando(t.fe)}</small></span><span class="gv-s ${k}">${s}</span></button>`; }).join('') || '<p class="mut small">Nenhum ainda. Quando o caixa fechar o dia, aparece aqui se sobrou ou faltou dinheiro.</p>'}</div>`;
  }
  const A = { tela, abre: () => abre(), abre0: () => abre(1), sai: () => mexe('sai'), entra: () => mexe('entra'), mexeok, contar, fecha, dia: () => fechamentoDia(), imp: d => imp(d.id), ver: d => mostra(d.id) };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-gv]'); if (b && A[b.dataset.gv]) A[b.dataset.gv](b.dataset); });
  document.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return; const f = { gvF: 'abre', gvO: 'mexeok', gvC: 'fecha' }[e.target.id]; if (f) { e.preventDefault(); e.stopPropagation(); A[f](); } else if (e.target.id === 'gvM') { e.preventDefault(); $$('#gvO').focus(); } });
  window.PCGaveta = { on, atual, abrir, tela, botao, relatorio, soma: soma_ };
})();
