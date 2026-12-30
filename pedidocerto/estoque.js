/* estoque.js — a contagem acompanha o que acontece de verdade: item cancelado volta (ou não), item que acabou sai do cardápio,
   e quem começa a contar diz quantos tem em vez de nascer com um número inventado. */
(function () {
  'use strict';
  const $$ = s => document.querySelector(s), prod = id => S.produtos.find(p => p.id === id), int = v => Math.max(0, Math.min(99999, Math.round(+String(v || '').replace(/[^\d]/g, '')) || 0));
  const linha = (id, t, d, on) => `<label class="hr-chave-l es-l" for="${id}"><span>${t}<small>${d}</small></span><input type="checkbox" class="hr-chave3d" id="${id}" ${on ? 'checked' : ''}></label>`;
  // volta sozinho só o que dá para vender de novo: o que ainda não foi feito, ou bebida que não saiu do bar
  const serve = it => it.status === 'novo' || /^bar$/i.test(it.setor || '') && it.status !== 'entregue';
  function chaves(it) {
    const p = prod(it.pid); if (!p) return '';
    return (p.estoque != null ? linha('cnVolta', 'Devolver ao estoque', `Hoje tem ${p.estoque}. Desligue se já foi aberto ou preparado.`, serve(it)) : '') + `<div id="cnAc" hidden>${linha('cnAcab', 'Tirar do cardápio agora', 'Ninguém mais pede até você dizer que voltou.', 1)}</div>`;
  }
  function liga(it) {
    const m = $$('#motv'), v = $$('#cnVolta'), a = $$('#cnAc'); let mexeu = 0; if (!m) return; if (v) v.onchange = () => { mexeu = 1; };
    m.onchange = () => { const ac = m.value === 'Item acabou'; if (a) a.hidden = !ac; if (v && !mexeu) v.checked = !ac && serve(it); };
  }
  function cancelou(it, volta, acab) {
    const p = prod(it.pid); if (!p) return;
    if (volta && p.estoque != null) { if (p.estoque <= 0) p.esgotado = false; p.estoque += it.qtd; it.volt = 1; }
    if (acab && !p.esgotado) { p.esgotado = true; log(`${p.nome} acabou (tirado do cardápio)`); }
  }
  function conta(id, on) {
    const p = prod(id); if (!p) return render(); if (!on) { p.estoque = null; p.esgotado = false; log('Parou de contar o estoque de ' + p.nome); return save(); }
    render(); modal(`<h3>Contar ${esc(p.nome)}</h3><form id="esF"><label class="f" for="esQ">Quantos tem agora?</label><input id="esQ" inputmode="numeric" autocomplete="off" placeholder="Conte antes de digitar"><label class="f" for="esM">Avisar quando chegar em</label><input id="esM" inputmode="numeric" autocomplete="off" value="${p.minimo || 5}"><button class="btn acc hr-bt3d" style="width:100%;margin-top:14px;min-height:52px">Começar a contar</button></form>`);
    $$('#esF').onsubmit = e => { e.preventDefault(); const q = $$('#esQ').value.trim(), x = prod(id); if (!/\d/.test(q)) return toast('Diga quantos tem. Se não tem nenhum, digite 0'); if (!x) return closeModal(); x.estoque = int(q); x.minimo = int($$('#esM').value); x.esgotado = x.estoque <= 0; log(`Começou a contar ${x.nome}: ${x.estoque}`); closeModal(); save(); toast('Contagem começou'); };
    setTimeout(() => $$('#esQ') && $$('#esQ').focus(), 60);
  }
  const soma = (id, q) => { const p = prod(id); if (p && p.estoque != null) estAjusta(id, p.estoque + q); }, minimo = (id, v) => { const p = prod(id); if (p) { p.minimo = int(v); save(); } };
  window.PCEstoque = { chaves, liga, cancelou, conta, soma, minimo };
})();
