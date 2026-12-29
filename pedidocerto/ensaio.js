/* ensaio.js — Ensaio da equipe, lado da loja: cada aparelho mostra numa faixa o que a pessoa faz agora (pedido do Hangel, 29/12/2026).
   Quem comanda é a HR Smart, no app dela (Sexta-feira › Visita › Ensaio com a equipe); o servidor dispara e marca os passos (pedidocerto-worker/hr.js) e, no fim, vendas, estoque, mesas e caixa voltam como estavam.
   S.ens (só a equipe recebe, só o servidor cria) = {id, em, pres:{quem:hora}, l:[{nome, mesa, ch, i0, p:[hora de cada passo]}]} · S.loja.ensaio avisa o cliente · S.ensaios = resultados guardados. */
(function () {
  'use strict';
  const NOVO = ['Atender', 'Lançar', 'Preparar', 'Levar', 'Pedir a conta', 'Receber'], $$ = s => document.querySelector(s), vivos = p => p.itens.filter(i => i.status !== 'cancelado');
  const pode = () => !!(typeof PC !== 'undefined' && PC && PC.nuvem && PC.equipe) && !(typeof PALCO !== 'undefined' && PALCO), on = () => pode() && !!S && !!S.ens, linhaDe = n => (S.ens.l || []).find(r => r.nome === n);
  const chave = () => ui.view === 'garcom' ? ui.gar.user || '' : ui.view === 'cozinha' ? 'Cozinha' : ui.view === 'caixa' ? 'Caixa' : '';
  function presenca() { if (!on() || document.hidden) return; const k = chave(); if (!k || (S.ens.pres || {})[k]) return; S.ens.pres = { ...(S.ens.pres || {}), [k]: now() }; save(); }
  /* ---- faixa em cada aparelho: o que a pessoa faz agora ---- */
  function agora() {
    if (ui.view === 'garcom' && ui.gar.user) { const r = linhaDe(ui.gar.user); if (!r) return ['Espere o chamado.', 0]; const M = mn(r.mesa); return [[`A ${M} está chamando. Toque em “Tô indo”.`, `Lance na ${M}: 1 porção e 1 bebida.`, 'Pedido na cozinha. Espere o aviso de pronto.', `Leve o pedido à ${M} e marque como entregue.`, `Abra a ${M} e peça a conta.`, 'Agora é com o caixa.'][r.p.length] || 'Muito bem, você fez tudo!', r.p.length]; }
    if (ui.view === 'cozinha') { const n = S.pedidos.filter(p => p.em >= S.ens.em && !p.fechado && !esperaAc(p) && vivos(p).some(i => i.status === 'novo' || i.status === 'preparo')).length; return [n ? `${plural(n, 'pedido')} para preparar. Toque quando começar e quando ficar pronto.` : 'Nada para preparar agora.']; }
    if (ui.view === 'caixa') { const l = S.mesas.filter(m => m.status === 'conta'), ac = S.pedidos.filter(p => esperaAc(p)).length; return [ac ? `Aceite ${plural(ac, 'pedido')} em Pedidos.` : l.length ? `Receba a ${mn(l[0].n)} em dinheiro ou cartão${l.length > 1 ? `. Depois, mais ${l.length - 1}` : ''}.` : (S.caixas || []).some(c => !c.fim) ? 'Espere uma mesa pedir a conta.' : 'Abra o caixa com o troco e espere uma mesa pedir a conta.']; }
    return null;
  }
  function faixa() {
    const app = $$('main#app'); if (!app) return; let f = $$('#ensF'); const cl = !pode() && S && S.loja && S.loja.ensaio, a = on() ? agora() : null, h = cl ? '<b>Ensaio da equipe</b><span>O bar está treinando. Pedido feito agora não vale.</span>' : a ? `<b>Ensaio</b><span>${esc(a[0])}</span>${a[1] != null && ui.view === 'garcom' ? `<i class="ens-pt" aria-hidden="true">${NOVO.map((x, k) => `<u class="${k < a[1] ? 'ok' : ''}"></u>`).join('')}</i>` : ''}` : on() && ui.view !== 'painel' ? '<b>Ensaio</b><span>Nada do que for feito agora conta como venda.</span>' : '';
    if (!h) { if (f) f.remove(); return; } if (!f) { f = document.createElement('div'); f.id = 'ensF'; f.className = 'noprint'; f.setAttribute('role', 'status'); } if (f.nextSibling !== app) app.before(f); if (f.dataset.h !== h) { f.dataset.h = h; f.innerHTML = h; }
    const n = $$('#demo'), r = n && n.getBoundingClientRect(), l = r && innerWidth >= 900 && r.left < 5 && r.height > innerHeight / 2 ? Math.round(r.right) + 'px' : '0px'; if (f.style.marginLeft !== l) f.style.marginLeft = l;   // no notebook o menu fica na esquerda, por cima
  }
  const s = document.createElement('style'); s.textContent = `#ensF{position:sticky;top:0;z-index:40;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:#1f3f7a;color:#fff;font-size:15px;line-height:1.35}#ensF b{padding:3px 9px;border-radius:8px;background:rgba(255,255,255,.18);font-size:13px}#ensF span{flex:1 1 200px}.ens-pt{display:flex;gap:4px}.ens-pt u{width:16px;height:6px;border-radius:3px;background:rgba(255,255,255,.3)}.ens-pt u.ok{background:#7fe0a3}`; document.head.append(s);
  addEventListener('load', () => {
    if (typeof PC === 'undefined' || !PC || !PC.nuvem) return; const R1 = window.render; window.render = function () { R1.apply(this, arguments); try { faixa(); } catch (e) { console.warn('ensaio', e); } }; faixa();
    setInterval(() => { try { presenca(); } catch (e) { console.warn('ensaio', e); } }, 1500);
  });
})();
