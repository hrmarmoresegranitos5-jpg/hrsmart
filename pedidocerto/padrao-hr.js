/* padrao-hr.js — o que o Padrão HR pede e é igual em toda tela do Pedido Certo: letra Archivo (57), versão à vista e atualização sozinha (Loja 11), "Ir para" Ctrl+K (Loja 4).
   VER acompanha o CACHE do sw.js (montar.js confere). */
(function () {
  'use strict';
  const VER = '116', PCL = window.PC_LOCAL, eq = !PCL || !!PCL.equipe;
  if (location.protocol === 'file:') return;
  const i = location.pathname.indexOf('/pedidocerto'), kit = (i < 0 ? '/' : location.pathname.slice(0, i + 1)) + 'kit/', h = document.documentElement;
  const poe = (src, css) => new Promise(ok => { const e = document.createElement(css ? 'link' : 'script'); if (css) { e.rel = 'stylesheet'; e.href = src; } else e.src = src; e.onload = () => ok(true); e.onerror = () => ok(false); document.head.append(e); });
  const f = document.createElement('style'); f.textContent = `@font-face{font-family:Archivo;src:url(${kit}fontes/archivo.woff2) format('woff2');font-weight:100 900;font-display:swap}`; document.head.append(f);
  if (typeof PALCO !== 'undefined' && PALCO) return;   // celular ou TV dentro da noite de exemplo
  if (!eq || window.SO_CARDAPIO || typeof SO_CARDAPIO !== 'undefined' && SO_CARDAPIO) return;   // o cliente no celular não baixa isto
  addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.kc2[role=button]')) { e.preventDefault(); e.target.click(); } });
  poe(kit + 'loja/loja.js?v=9').then(ok => {
    if (!ok || !window.HRLoja) return;
    const nav = document.getElementById('demo'); if (nav && !document.getElementById('phSelo')) { const d = document.createElement('div'); d.id = 'phSelo'; d.className = 'noprint'; d.innerHTML = HRLoja.selo(); nav.append(d); }
    if (PCL && PCL.nuvem && !PCL.local) HRLoja.atualiza({ ver: VER, cache: 'pedidocerto-', url: 'padrao-hr.js', re: /VER = '(\d+)'/, ocupado: () => document.getElementById('modal').classList.contains('on') || !!(ui.gar.cart || []).length || !!(ui.pdv && ui.pdv.cart.length) || !!(ui.atd && ui.atd.cart && ui.atd.cart.length) || !!window._tourOn || !!(window.PCNuvem && PCNuvem.espera && PCNuvem.espera()) });
    else HRLoja.situacao({ ver: VER, conferiu: 1 });
  });
  Promise.all([poe(kit + 'irpara/irpara.js?v=1'), poe(kit + 'irpara/irpara.css?v=1', 1)]).then(([ok]) => {
    if (!ok || !window.HRIrPara) return;
    const trav = () => !!window.PCAtend && PCAtend.travado(), itens = () => [['caixa', 'Caixa', 'conta pagar receber'], ['garcom', 'Garçom', 'mesas'], ['cozinha', 'Cozinha', 'pedidos preparo'], ['cliente', 'Cardápio do cliente', 'ver']].filter(([v]) => (v === 'caixa' || !trav()) && document.querySelector(`#demo button[data-v=${v}]`)).map(([v, t, p]) => ({ t, p, g: 'Telas', f: () => setView(v) }))
      .concat(window.PCPdv && PCPdv.on() ? [{ t: 'Venda no balcão', p: 'pdv vender', g: 'Caixa', f: () => { ui.cx.aba = 'venda'; ui.atd.on = false; setView('caixa'); } }, { t: 'Mesas e contas', p: 'receber comanda', g: 'Caixa', f: () => { ui.cx.aba = 'contas'; setView('caixa'); } }] : [])
      .concat({ t: 'Pedido do WhatsApp', p: 'telefone delivery', g: 'Caixa', f: () => GA.atZap() }, { t: 'Fechamento do dia', p: 'total', g: 'Caixa', f: () => GA.atDia() }, { t: 'Impressora', p: 'comanda papel', g: 'Caixa', f: () => impConf() })
      .concat(window.PCGestao ? PCGestao.guia() : []).concat(PNAVv().map(([k, , t]) => ({ t, p: 'dono', g: 'Dono (com o PIN)', f: () => { ui.pn.tab = k; setView('painel'); } })));
    HRIrPara.liga(itens, { pode: () => !document.getElementById('modal').classList.contains('on') });
    const nav = document.getElementById('demo'); if (nav) { const b = document.createElement('button'); b.type = 'button'; b.id = 'phIr'; b.className = 'noprint'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.300-4.300"/></svg><span>Ir para</span><kbd>Ctrl K</kbd>'; b.onclick = () => HRIrPara.abrir({ itens: itens() }); const s = document.getElementById('phSelo'); s ? s.before(b) : nav.append(b); }
  });
})();
