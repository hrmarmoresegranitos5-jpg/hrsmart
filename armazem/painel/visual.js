/* Identidade da Armazém da Grife no painel: menu preto e dourado, no celular só 4 abas + "Mais",
   avisos que não ficam ocupando a tela toda vez. */
import { icon, openSheet } from './ui.js';

const $ = s => document.querySelector(s);
const PRINCIPAIS = ['vender', 'produtos', 'clientes', 'caixa'];
let ls = {}; try { ls = window.localStorage; } catch (e) { /* sem acesso */ }

export function initVisual() {
  document.body.classList.add('bc-marca');
  const nav = $('.admin-tabs'); if (!nav || nav.dataset.vis) return; nav.dataset.vis = 1;

  // número de peças esgotadas no ícone de Produtos não ajuda (a loja sempre tem): sai
  const sb = $('#stockBadge'); if (sb) { sb.style.display = 'none'; }

  // botão "Mais" (só no celular): Loja, Pedidos, Aniversários, Plaquinha
  const mais = document.createElement('button'); mais.type = 'button'; mais.className = 'tab tab-mais';
  mais.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg><span>Mais</span><i class="mais-dot" hidden></i>`;
  nav.appendChild(mais);
  const extras = () => [...nav.querySelectorAll('[data-tab]')].filter(b => !PRINCIPAIS.includes(b.dataset.tab) && !b.hidden);
  extras().forEach(b => b.classList.add('tab-extra'));
  mais.onclick = () => openSheet({ title: 'Mais', build(body, { close }) {
    body.innerHTML = `<button type="button" class="mn-mais" data-irpara><span aria-hidden="true">🔎</span>Procurar tela ou ação…</button><div class="mais-grid">${extras().map(b => `<button type="button" data-ir="${b.dataset.tab}">${b.querySelector('svg')?.outerHTML || ''}<b>${b.querySelector('span')?.textContent || ''}</b>${b.querySelector('[id$=Badge]:not([hidden])') ? `<em>${b.querySelector('[id$=Badge]').textContent}</em>` : ''}</button>`).join('')}</div>`;
    body.onclick = e => { if (e.target.closest('[data-irpara]')) { close(); setTimeout(() => window.bcIrPara?.(), 200); return; } const x = e.target.closest('[data-ir]'); if (!x) return; close(); nav.querySelector(`[data-tab="${x.dataset.ir}"]`).click(); };
  } });
  // marca o "Mais" quando a aba aberta é uma das de dentro dele, e mostra bolinha se alguma tem aviso
  const pinta = () => {
    const ativa = nav.querySelector('[data-tab].active');
    mais.classList.toggle('active', !!ativa && !PRINCIPAIS.includes(ativa.dataset.tab));
    const dot = mais.querySelector('.mais-dot'), sem = !extras().some(b => b.querySelector('[id$=Badge]:not([hidden])'));
    if (dot.hidden !== sem) dot.hidden = sem;   // só mexe se mudou (senão o observador fica rodando sem parar)
  };
  nav.addEventListener('click', () => setTimeout(pinta, 0));
  const obs = new MutationObserver(ms => { if (ms.some(m => !mais.contains(m.target))) pinta(); });
  obs.observe(nav, { subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
  pinta();

  // cartão "Instale o painel": dá pra fechar e não volta mais
  const ib = $('#installBar');
  if (ib && !ib.querySelector('.ib-x')) {
    const x = document.createElement('button'); x.type = 'button'; x.className = 'ib-x'; x.setAttribute('aria-label', 'Fechar'); x.innerHTML = icon('x', 16);
    x.onclick = () => { ib.hidden = true; try { ls.setItem('bc-sem-instalar', '1'); } catch (e) { /* sem acesso */ } };
    ib.appendChild(x);
    if (ls['bc-sem-instalar']) { ib.hidden = true; new MutationObserver(() => { if (!ib.hidden) ib.hidden = true; }).observe(ib, { attributes: true, attributeFilter: ['hidden'] }); }
  }
}
