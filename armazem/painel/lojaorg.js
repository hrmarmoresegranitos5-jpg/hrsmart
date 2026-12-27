/* lojaorg.js — aba Loja no padrão HR: painel de cima (falta configurar, resumo, repor) e as configurações
   em cartões que abrem e fecham, com nome e uma frase do que tem dentro. Só reorganiza a página:
   os campos continuam os mesmos (mesmos ids), então salvar e carregar não mudam. */
const GRUPOS = [
  { t: 'Contato e atendimento', ic: '📞', d: 'WhatsApp, Instagram, endereço, CNPJ e horário', secs: ['Contato e atendimento'], aberto: true },
  { t: 'Pagamentos', ic: '💳', d: 'Pix, cartão, dinheiro e taxas da maquininha', secs: ['Pagamento', 'Cartão e formas de pagamento'] },
  { t: 'Frete e entrega', ic: '🚚', d: 'Entrega, valor do frete e retirada na loja', secs: ['Frete e entrega'] },
  { t: 'Trocas, garantia e avisos', ic: '🔁', d: 'Política de troca, garantia e aviso na página da peça', secs: ['Trocas e informações comerciais'] },
  { t: 'Estoque', ic: '📦', d: 'Quando avisar que uma peça está acabando', secs: ['Estoque'] },
  { t: 'Divulgação e campanha', ic: '📣', d: 'Grupo de promoções, aviso de campanha e foto de destaque', secs: ['Divulgação', 'Campanha na loja (opcional)'] }
];
export function initLojaOrg() {
  const tab = document.getElementById('tab-dados'); if (!tab || tab.dataset.org) return; tab.dataset.org = 1;
  const save = document.getElementById('save'); if (!save) return;
  // 1) blocos de cada título .sec (direto na aba) até o próximo título ou o Salvar
  const blocos = {};
  [...tab.children].filter(el => el.matches('p.sec')).forEach(h => {
    const itens = []; let el = h.nextElementSibling;
    while (el && !el.matches('p.sec') && el !== save && !el.contains(save)) { itens.push(el); el = el.nextElementSibling; }
    blocos[h.textContent.trim()] = { h, itens };
  });
  // 2) painel de cima
  const top = document.createElement('div'); top.className = 'lj-top';
  ['todo', 'resumo', 'restock'].forEach(id => { const el = document.getElementById(id); if (el) top.appendChild(el); });
  tab.insertBefore(top, tab.firstChild);
  const tit = document.createElement('p'); tit.className = 'lj-tit'; tit.textContent = 'Configurações da loja';
  tab.insertBefore(tit, top.nextSibling);
  // 3) cartões
  GRUPOS.forEach(g => {
    const partes = g.secs.map(s => blocos[s]).filter(Boolean); if (!partes.length) return;
    const det = document.createElement('details'); det.className = 'lj-g'; if (g.aberto) det.open = true;
    det.innerHTML = `<summary><span class="lj-ic">${g.ic}</span><span class="lj-tx"><b>${g.t}</b><small>${g.d}</small></span><i class="lj-seta">›</i></summary><div class="lj-c"></div>`;
    const c = det.querySelector('.lj-c');
    partes.forEach((p, k) => { if (partes.length > 1) { p.h.classList.add('lj-sub'); c.appendChild(p.h); } else p.h.remove(); p.itens.forEach(el => c.appendChild(el)); });
    save.parentElement.insertBefore(det, save);
  });
  // 4) Salvar sempre à vista, avisando quando tem alteração
  const bar = document.createElement('div'); bar.className = 'lj-salvar'; bar.innerHTML = '<span data-lj-pend>Tudo salvo</span>';
  save.parentElement.insertBefore(bar, save); bar.appendChild(save);
  const pend = bar.querySelector('[data-lj-pend]'), marca = on => { bar.classList.toggle('mudou', on); pend.textContent = on ? 'Alterações não salvas' : 'Tudo salvo'; };
  tab.addEventListener('input', e => { if (e.target.closest('.lj-g')) marca(true); });
  tab.addEventListener('change', e => { if (e.target.closest('.lj-g')) marca(true); });
  save.addEventListener('click', () => setTimeout(() => marca(false), 900));
  // abre o cartão certo quando a lista "Falta configurar" manda para um campo
  const todo = document.getElementById('todo');
  if (todo) todo.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = b.textContent;
    const g = /Pix/.test(t) ? 'Pagamentos' : /WhatsApp|endere|CNPJ|empresa|hor/i.test(t) ? 'Contato e atendimento' : '';
    if (g) [...tab.querySelectorAll('.lj-g')].forEach(d => { if (d.querySelector('b').textContent === g) d.open = true; }); }, true);
  tab.addEventListener('focusin', e => { const d = e.target.closest('.lj-g'); if (d && !d.open) d.open = true; });
}
