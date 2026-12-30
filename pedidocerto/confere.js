/* confere.js — nenhum pedido sai errado calado (pedido do Hangel, 29/12/2026). Lado da equipe; o celular do cliente é conferido no servidor (regras.js, refazItem).
   1. carrinho(): antes de mandar, cada item é conferido com o cardápio de agora: produto, opção e preço. 2. mesa(): não manda para mesa que fechou ou mudou de lugar enquanto lançava.
   3. tiras(): a cozinha e a TV veem o que foi cancelado e o que está parado esperando o caixa. 4. papel(): comanda já impressa ganha aviso de CANCELADO e de MUDOU DE MESA. */
(function () {
  'use strict';
  const VISTO = 4 * 6e4, ESPERA = 6e4, nomeAd = a => a.op || a.nome;
  function carrinho(cart) {
    let preco = 0; for (const i of cart) {
      const p = S.produtos.find(x => x.id === i.pid); if (!p) return `${i.nome} saiu do cardápio. Tire do pedido e lance de novo.`; if (p.esgotado) return `${i.nome} acabou. Tire do pedido antes de mandar.`;
      if (p.monte || p.sabores) continue;   // pizza e monte você mesmo têm conta própria
      for (const a of i.adics || []) { const o = p.grupos.filter(g => !a.grupo || g.nome === a.grupo).flatMap(g => g.opcoes).find(o => o.nome === nomeAd(a)); if (!o) return `A opção ${nomeAd(a)} de ${i.nome} mudou. Lance o item de novo.`; if (o.esg) return `${nomeAd(a)} acabou. Troque a opção de ${i.nome}.`; if (Math.abs((o.preco || 0) - (a.preco || 0)) > .004) { a.preco = o.preco || 0; preco = 1; } }
      for (const g of p.grupos) if (g.min > 0 && (i.adics || []).filter(a => g.opcoes.some(o => o.nome === nomeAd(a)) && (!a.grupo || a.grupo === g.nome)).length < g.min) return `Faltou escolher ${g.nome.replace(/\?$/, '')} em ${i.nome}.`;
      const v = pr(p); if (Math.abs(v - i.preco) > .004) { i.preco = v; preco = 1; }
    }
    return preco ? 'O preço mudou agora. Confira o total e mande de novo.' : '';
  }
  /* devolve true quando pode mandar; senão mostra o que fazer */
  function mesa(n, vai) {
    const m = mesaByN(n); if (m && m.status !== 'livre') return true; const foi = m && m.foi && now() - m.foiEm < 15 * 6e4 ? mesaByN(m.foi) : null, b = foi && foi.status !== 'livre' ? foi.n : 0;
    modal(`<h3>${esc(mn(n))} ${b ? 'mudou de lugar' : 'foi fechada'}</h3><p>${b ? `Enquanto você lançava, a conta passou para a <b>${esc(mn(b))}</b>.` : 'Enquanto você lançava, ela foi fechada em outro aparelho.'} O pedido ainda não foi enviado.</p>${b ? `<button class="btn acc hr-bt3d" id="cfB" style="width:100%;min-height:52px">Mandar para a ${esc(mn(b))}</button>` : ''}${m ? `<button class="btn ${b ? '' : 'acc hr-bt3d'}" id="cfA" style="width:100%;min-height:52px;margin-top:8px">Abrir a ${esc(mn(n))} de novo e mandar</button>` : ''}<button class="btn" style="width:100%;margin-top:8px" onclick="closeModal()">Voltar ao pedido</button>`);
    const B = document.getElementById('cfB'), A = document.getElementById('cfA'); if (B) B.onclick = () => { closeModal(); vai(b); };
    if (A) A.onclick = () => { const x = mesaByN(n); closeModal(); if (x.status === 'livre') Object.assign(x, { status: 'aberta', abertaEm: now(), garcom: ui.gar.user || 'caixa', serv: true }); vai(n); };
    return false;
  }
  const parados = () => S.pedidos.filter(p => esperaAc(p) && now() - p.em > ESPERA), cancelados = set => S.pedidos.flatMap(p => p.itens.filter(i => i.status === 'cancelado' && i.cancEm && now() - i.cancEm < VISTO && i.foi !== 'entregue' && (!set || set === 'todos' || i.setor === set)).map(i => ({ p, i })));
  const onde = p => p.tipo === 'mesa' ? mn(p.mesa) : (p.modo === 'entrega' ? 'Entrega' : 'Retirada') + ' · ' + p.cliente.nome;
  function tiras(set) {
    const c = cancelados(set), e = parados(); return (c.length ? `<div class="cf-t canc" role="alert"><b>Não faça mais</b>${c.map(({ p, i }) => `<span>${i.qtd}x ${esc(i.nome)} · ${esc(onde(p))}</span>`).join('')}</div>` : '') + (e.length ? `<div class="cf-t"><b>Esperando o caixa aceitar</b>${e.slice(0, 6).map(p => `<span>${esc(onde(p))} · há ${Math.floor((now() - p.em) / 6e4)} min</span>`).join('')}</div>` : '');
  }
  const caixa = () => { const e = parados(); return e.length && !(cxAba() === 'pedidos') ? `<button class="cf-t cx" onclick="ui.cx.aba='pedidos';render();scrollTo(0,0)"><b>${e.length > 1 ? e.length + ' pedidos esperando' : 'Pedido esperando'} você aceitar</b><span>${e.slice(0, 4).map(p => esc(onde(p)) + ' há ' + Math.floor((now() - p.em) / 6e4) + ' min').join(', ')}</span></button>` : ''; };
  const era = p => p.era != null && p.era !== p.mesa ? `<div class="cf-era">Era ${esc(mn(p.era))}</div>` : '';
  /* o que mudou depois de impresso. viu = {id: {m: mesa, c: [itens já cancelados]}} */
  const foto = p => ({ m: p.mesa, c: p.itens.flatMap((i, x) => i.status === 'cancelado' ? [x] : []) });
  function papel(viu, vias) {
    const r = {}, fila = []; for (const [id, v] of Object.entries(viu || {})) {
      const p = S.pedidos.find(x => x.id === +id); if (!p || p.fechado && !p.itens.some(i => i.cancEm && now() - i.cancEm < VISTO)) continue; const f = foto(p), nc = f.c.filter(x => !v.c.includes(x) && p.itens[x].foi !== 'entregue'); r[id] = f;
      if (nc.length) for (const via of vias) { const ix = nc.filter(x => via === 'tudo' || impLado(p.itens[x]) === via); if (ix.length) fila.push({ id: p.id, via, av: 'canc', ix }); }
      if (f.m !== v.m && p.tipo === 'mesa' && !p.fechado) for (const via of vias) if (p.itens.some(i => ['novo', 'preparo', 'pronto'].includes(i.status) && (via === 'tudo' || impLado(i) === via))) fila.push({ id: p.id, via, av: 'mesa', de: v.m });
    } return { viu: r, fila };
  }
  function papelHTML(p, j) {
    const T = t => `<div class="b" style="text-align:center;font-size:22px;border:3px solid #000;padding:4px;margin:4px 0">${t}</div>`, cab = `<div class="s">#${p.id} · ${hhmm(p.em)}</div><hr>`;
    if (j.av === 'canc') return T('CANCELADO') + `<div class="b" style="text-align:center;font-size:20px">${esc(onde(p)).toUpperCase()}</div>${cab}${j.ix.map(x => p.itens[x]).map(i => `<div class="b">${i.qtd}x ${esc(i.nome)}</div>`).join('')}<div class="b" style="margin-top:4px">NÃO FAZER ESTE ITEM</div>`;
    return T('MUDOU DE MESA') + `<div class="b" style="text-align:center;font-size:20px">${esc(mn(j.de)).toUpperCase()} → ${esc(mn(p.mesa)).toUpperCase()}</div>${cab}${p.itens.filter(i => ['novo', 'preparo', 'pronto'].includes(i.status) && (j.via === 'tudo' || impLado(i) === j.via)).map(i => `<div class="b">${i.qtd}x ${esc(i.nome)}</div>`).join('')}`;
  }
  /* sem ninguém olhando: o caixa ouve de novo a cada 30 s, e a tira some sozinha quando vence */
  let som = 0, tinha = ''; setInterval(() => {
    if (typeof S === 'undefined' || !S || SO_CARDAPIO || typeof PALCO !== 'undefined' && PALCO) return; const v = ui.view; if (v !== 'caixa' && v !== 'cozinha') return; const e = parados().length, k = e + '|' + (v === 'cozinha' ? cancelados().length : 0) + '|' + (e ? Math.floor(now() / 6e4) : 0);
    if (e && v === 'caixa' && now() - som > 3e4) { som = now(); beep(); } if (k !== tinha) { tinha = k; if (!(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) render(); }
  }, 5000);
  const s = document.createElement('style'); s.textContent = `.cf-t{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px 16px;border:2px solid #d9822b;border-radius:var(--canto-i,14px);background:color-mix(in srgb,#d9822b 14%,transparent);color:var(--tx);font:inherit;text-align:left}.cf-t.canc{border-color:#dc2626;background:color-mix(in srgb,#dc2626 16%,transparent)}.cf-t.cx{cursor:pointer;min-height:52px}.cf-t b{font-weight:700}.cf-era{display:inline-block;margin:4px 0;padding:3px 10px;border-radius:8px;background:#d9822b;color:#1a1206;font-weight:700;font-size:14px}.tvc .cf-t{color:#f4f4f5;font-size:22px;margin:0 0 14px}.tvc .cf-era{font-size:19px}`; document.head.append(s);
  window.PCConfere = { carrinho, mesa, tiras, caixa, era, foto, papel, papelHTML };
})();
