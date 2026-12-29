/* motoboy.js — entrega com motoboy em opções que o dono liga e desliga uma a uma (pedido do Hangel, 28/12/2026).
   A chave geral é o módulo 'entregadores' (S.loja.modulos). As opções ficam em S.loja.moto (0 = desligada; sem valor = ligada). Cada motoboy tem e.off = 1 quando não está trabalhando.
   Desligar esconde, não apaga: entrega em andamento continua no Caixa até terminar. */
(function () {
  'use strict';
  const O = [['app', 'Aplicativo do motoboy', 'Ele vê as entregas no celular dele. Desligado, o caixa cuida de tudo.'],
    ['pegar', 'Motoboy pega sozinho', 'O primeiro que tocar leva. Desligado, só o caixa escolhe quem vai.', 'app'],
    ['loc', 'Onde ele está, ao vivo', 'Você e o cliente veem no mapa, só durante a entrega. Desligado, apaga a última posição.', 'app'],
    ['zap', 'Mensagens prontas no WhatsApp', 'Saiu, chegando e na porta, com um toque.'],
    ['papel', 'Comanda do motoboy', 'Botão para imprimir o endereço, o troco e o que receber.']];
  const geral = () => modOn('entregadores'), v = k => (S.loja.moto || {})[k] !== 0, pai = k => (O.find(o => o[0] === k) || [])[3];
  const on = k => geral() && v(k) && (!pai(k) || v(pai(k))), ativos = () => (S.entregadores || []).filter(e => !e.off), abertas = () => S.pedidos.filter(p => p.tipo === 'delivery' && p.modo === 'entrega' && !p.fechado).length;
  const chave = (liga, attr, nome, x, trava) => `<label class="fn ${liga ? 'on' : ''}${trava ? ' trava' : ''}"><span class="fn-t"><b>${nome}</b><small>${x}</small></span><input type="checkbox" class="fn-in" ${liga ? 'checked' : ''} ${trava ? 'disabled' : ''} ${attr} aria-label="${nome}"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`;
  const opcoes = () => `<div class="mtb-op">${O.map(([k, n, x, p]) => chave(p && !v(p) ? false : v(k), `data-moto="${k}"`, n, p && !v(p) ? 'Precisa do aplicativo do motoboy ligado.' : x, p && !v(p))).join('')}</div>`;
  function painel() {
    return `<div class="card">${chave(true, 'data-moto-geral', 'Entrega com motoboy', 'Desligado, o cliente só pede para buscar no balcão e esta aba some.')}</div>
      <div class="card"><h3>Motoboys</h3><p class="mut small">Desligue quem não está trabalhando hoje: ele sai da escolha do caixa e não entra no aplicativo.</p>${lista()}</div>
      <div class="card"><h3>O que você quer usar</h3>${opcoes()}</div>`;
  }
  function lista() {
    const hj = vendasEntre(inicioDoDia(now()), Infinity), es = S.entregadores || [];
    return (es.map((e, i) => { const n = hj.filter(x => x.entregador === e.nome), rota = emRota(e.nome).length, pos = posRecente(e.nome);
      return `<div class="mtb-l${e.off ? ' fora' : ''}"><input value="${esc(e.nome)}" maxlength="24" data-mt-nome="${i}" aria-label="Nome do motoboy"><input value="${esc(e.tel || '')}" placeholder="WhatsApp" inputmode="tel" data-mt-tel="${i}" aria-label="WhatsApp de ${esc(e.nome)}"><span class="small mut">${rota ? '<b>Em rota</b> · ' : ''}Hoje: ${plural(n.length, 'entrega')} · ${brl(soma(n, x => x.taxa || 0))}</span>
        <label class="mtb-t"><span>${e.off ? 'De folga' : 'Trabalhando'}</span><input type="checkbox" class="hr-chave3d" ${e.off ? '' : 'checked'} data-mt-on="${i}" aria-label="${esc(e.nome)} trabalhando"></label><span class="mtb-b">${pos ? `<a class="btn" target="_blank" rel="noopener" href="${linkPos(pos)}">Onde está</a>` : ''}<button class="btn bad" data-mt-tira="${i}">Remover</button></span></div>`; }).join('') || '<p class="mut">Nenhum motoboy cadastrado.</p>') + '<button class="btn acc hr-bt3d" style="margin-top:12px;min-height:48px" data-mt-novo>Adicionar motoboy</button>';
  }
  const apagaPos = () => { for (const e of S.entregadores || []) { delete e.pos; e.gpsOn = false; } };
  function troca(k, liga) { S.loja.moto = { ...(S.loja.moto || {}), [k]: liga ? 1 : 0 }; if (!on('loc')) apagaPos(); const n = O.find(o => o[0] === k)[1]; log(`Dono ${liga ? 'ligou' : 'desligou'}: ${n}`); toast(`${n}: ${liga ? 'ligado' : 'desligado'}`); depois(); }
  // espera a animação da chave antes de redesenhar
  let rel = 0; const depois = () => { clearTimeout(rel); rel = setTimeout(() => { const y = scrollY; save(); requestAnimationFrame(() => scrollTo(0, y)); }, 420); };
  function trocaGeral(el) {
    const n = abertas(), vai = () => { S.loja.modulos = { ...Object.fromEntries(MODS_PC.map(x => [x[0], modOn(x[0])])), entregadores: el.checked }; if (!el.checked) apagaPos(); log(`Dono ${el.checked ? 'ligou' : 'desligou'} a entrega com motoboy`); if (!el.checked) ui.pn.tab = 'loja'; closeModal(); save(); toast(el.checked ? 'Entrega com motoboy ligada' : 'Entrega desligada. Para voltar: Configurações, Funções do sistema'); };
    if (el.checked || !n) return vai(); el.checked = true;
    modal(`<h3>Desligar a entrega?</h3><p>Tem ${plural(n, 'entrega')} em andamento. ${n > 1 ? 'Elas continuam' : 'Ela continua'} no Caixa até terminar. Pedido novo só para buscar no balcão.</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" onclick="closeModal()">Voltar</button><button class="btn acc" id="mtSim">Desligar</button></div>`); document.getElementById('mtSim').onclick = () => { el.checked = false; vai(); };
  }
  const dono = () => !PC || SS.getItem('pc_dono') === '1';
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset || {}; if (!('moto' in d || 'motoGeral' in d || 'mtOn' in d || 'mtNome' in d || 'mtTel' in d) || !dono()) return;
    if ('moto' in d) { t.closest('.fn').classList.toggle('on', t.checked); return troca(d.moto, t.checked); } if ('motoGeral' in d) return trocaGeral(t);
    const i = +(d.mtOn ?? d.mtNome ?? d.mtTel), m = S.entregadores[i]; if (!m) return;
    if ('mtOn' in d) { if (!t.checked && emRota(m.nome).length) { t.checked = true; return toast(m.nome + ' está em rota. Espere ele voltar.'); } if (t.checked) delete m.off; else { m.off = 1; delete m.pos; m.gpsOn = false; } toast(`${m.nome}: ${m.off ? 'de folga' : 'trabalhando'}`); return depois(); }
    if ('mtNome' in d) { const n = t.value.trim(); if (!n || S.entregadores.some((x, j) => j !== i && x.nome.toLowerCase() === n.toLowerCase())) { t.value = m.nome; return toast(n ? 'Já existe um motoboy com esse nome' : 'Escreva o nome'); } S.pedidos.forEach(p => { if (p.entregador === m.nome && !p.fechado) p.entregador = n; }); m.nome = n; } else m.tel = t.value; save();
  });
  document.addEventListener('click', e => {
    const n = e.target.closest && e.target.closest('[data-mt-novo],[data-mt-tira]'); if (!n || !dono()) return;
    if ('mtNovo' in n.dataset) { const l = S.entregadores = S.entregadores || []; let k = l.length + 1; while (l.some(x => x.nome === 'Motoboy ' + k)) k++; l.push({ nome: 'Motoboy ' + k, tel: '' }); save(); const c = document.querySelectorAll('[data-mt-nome]'); if (c.length) { c[c.length - 1].focus(); c[c.length - 1].select(); } return; }
    const i = +n.dataset.mtTira, m = S.entregadores[i]; if (!m) return; if (emRota(m.nome).length) return toast(m.nome + ' está em rota. Espere ele voltar.');
    modal(`<h3>Remover ${esc(m.nome)}?</h3><p>As entregas que ele já fez continuam nos relatórios.</p><div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" onclick="closeModal()">Voltar</button><button class="btn bad" id="mtTira">Remover</button></div>`); document.getElementById('mtTira').onclick = () => { S.entregadores.splice(S.entregadores.indexOf(m), 1); closeModal(); save(); };
  });
  // a aba do menu acompanha a chave na hora, em todos os aparelhos
  // loja de marca que ainda não entrega: o dono abriu, a escolha fica gravada como desligada (vale também no servidor). Ligar é na chave
  function comeca() { if (!PC || !PC.forte || PC.papel !== 'dono' && !PC.notebook || !S || !S.loja || S.loja.motoIni || typeof PALCO !== 'undefined' && PALCO || typeof SO_CARDAPIO !== 'undefined' && SO_CARDAPIO) return; S.loja.motoIni = 1; S.loja.modulos = { ...Object.fromEntries(MODS_PC.map(x => [x[0], modOn(x[0])])), entregadores: false }; setTimeout(save, 600); }
  function menu() { comeca(); document.documentElement.classList.toggle('entrega', geral()); const b = document.querySelector('#demo button[data-v=entregador]'); if (b) b.hidden = !on('app'); }
  window.PCMoto = { on, geral, ativos, painel, opcoes, menu };
  const s = document.createElement('style'); s.textContent = `html:not(.entrega) .so-ent{display:none!important}.mtb-op{display:grid;gap:8px}.mtb-op .fn{margin:0}.fn.trava{opacity:.55;cursor:default}.fn-sub{margin:-2px 0 0 22px;padding:10px 0 4px 14px;border-left:2px solid var(--line)}.mtb-l{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) minmax(0,1.2fr) auto auto;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}.mtb-l input:not([type=checkbox]){min-height:46px;margin:0;width:100%}.mtb-l.fora input:not([type=checkbox]),.mtb-l.fora>.small{opacity:.55}.mtb-t{display:flex;align-items:center;gap:10px;min-height:46px;font-size:14px;font-weight:600;cursor:pointer}.mtb-t span{min-width:86px;text-align:right}.mtb-b{display:flex;gap:8px}.mtb-b .btn{min-height:46px;margin:0}@media(max-width:1100px){.mtb-l{grid-template-columns:1fr 1fr}.mtb-l>.small{grid-column:1/-1}.mtb-t span{min-width:0;text-align:left}.mtb-b{justify-content:flex-end}}`; document.head.append(s);
})();
