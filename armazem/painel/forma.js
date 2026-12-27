/* Cadastro de peça em 3 telas curtas (sem precisar descer a página inteira), com o que dá pra fazer sozinho já feito:
   categoria adivinhada pelo nome, promoção liga quando põe o preço promocional, código de barras gerado ao salvar. */
import { getCategory, setCategory, allCategories, norm } from './catalog.js';
import { icon, toast } from './ui.js';

const $ = s => document.querySelector(s);
const PAGINAS = [
  { t: 'A peça', c: 'Peça', d: 'Foto, nome, categoria e preço' },
  { t: 'Tamanhos e cores', c: 'Tamanhos', d: 'Toque nos que você tem' },
  { t: 'Estoque e etiqueta', c: 'Estoque', d: 'Quantidade e código' }
];
// palavras do nome → categoria (a primeira que bater)
const REGRAS = [
  [/\b(manga longa|social|sociais|alfaiataria)\b/, 'Camisas sociais'],
  [/\bpolo\b/, 'Polos'],
  [/\b(camiseta|basica|básica|regata|t-?shirt|primium|premium)\b/, 'Camisetas'],
  [/\bcal[cç]a\b.*\b(jeans|sarja|cargo|jogger)\b|\bjeans\b/, 'Calças casuais'],
  [/\bcal[cç]a\b/, 'Calças sociais'],
  [/\b(bermuda|short|shorts)\b/, 'Bermudas'],
  [/\b(blazer|terno|palet[oó])\b/, 'Blazers'],
  [/\b(cinto|gravata|meia|carteira|bon[eé]|pulseira|rel[oó]gio|perfume)\b/, 'Acessórios'],
  [/\b(infantil|kids|menino)\b/, 'Infantil'],
  [/\bcamisa\b/, 'Camisas casuais']
];
export function adivinhaCategoria(nome) {
  const n = norm(nome); if (n.length < 3) return '';
  const cats = allCategories();
  for (const [re, cat] of REGRAS) if (re.test(n)) { const c = cats.find(x => norm(x) === norm(cat)); if (c) return c; }
  return cats.find(c => n.includes(norm(c).replace(/s$/, ''))) || '';
}

export function initForma() {
  const form = $('#productForm'); if (!form || form.dataset.forma) return; form.dataset.forma = 1;
  form.noValidate = true;
  const secs = [...form.querySelectorAll(':scope > section.step')];
  const [sFotos, sDados, sCat, sPreco, sTam, sCores, sEst, sVit] = secs;
  const lbl = id => $('#' + id)?.closest('label');
  const pag = () => { const d = document.createElement('div'); d.className = 'fp-page'; return d; };
  const p1 = pag(), p2 = pag(), p3 = pag();

  // Tela 1: o essencial num cartão só
  const card = document.createElement('section'); card.className = 'step fp-card';
  card.innerHTML = '<div class="fp-fotos"></div><div class="fp-campos"></div>';
  card.querySelector('.fp-fotos').appendChild($('#productPhotoBox'));
  const campos = card.querySelector('.fp-campos');
  const nome = lbl('productName'); nome.firstChild.textContent = 'Nome da peça'; $('#productName').placeholder = 'Ex.: Camisa Social Slim Branca';
  campos.appendChild(nome);
  // como no SMB: preço de compra + margem + lucro, logo acima do preço de venda
  const smb = document.createElement('div'); smb.className = 'fp-linha fp-smb';
  ['productCusto', 'productMarkup', 'productLucro'].forEach(id => { const l = lbl(id); if (l) smb.appendChild(l); });
  if (smb.children.length) campos.appendChild(smb);
  const linha = document.createElement('div'); linha.className = 'fp-linha fp-precos';
  const preco = lbl('productPrice'); preco.firstChild.textContent = 'Preço a prazo — cartão e carnê (R$)';
  linha.appendChild(preco); const vis = lbl('productVista'); if (vis) { vis.firstChild.textContent = 'Preço à vista — Pix e dinheiro (R$)'; linha.appendChild(vis); } campos.appendChild(linha);
  const mg = $('#productMargem'); if (mg) campos.appendChild(mg);
  const catF = sCat.querySelector('.field'); catF.querySelector('#catLbl').textContent = 'Categoria';
  campos.appendChild(catF);
  const dica = document.createElement('small'); dica.className = 'fp-auto'; dica.hidden = true; catF.appendChild(dica);

  // "Mais detalhes": tudo que é opcional fica guardado aqui, fechado
  const mais = document.createElement('details'); mais.className = 'fp-mais';
  mais.innerHTML = `<summary>${icon('plus', 16)}Mais detalhes <small>promoção, destaque, descrição, vídeo</small></summary><div class="fp-mais-in"></div>`;
  const mi = mais.querySelector('.fp-mais-in');
  ['productSalePrice', 'productOnSale', 'productFeatured', 'productDescription', 'productModel', 'productCollection', 'productMatch'].forEach(id => { const l = lbl(id); if (l) mi.appendChild(l); });
  const vt = document.createElement('p'); vt.className = 'step-sub'; vt.textContent = 'Vídeo da peça'; mi.appendChild(vt); mi.appendChild($('#productVideoBox'));
  card.appendChild(mais);
  const mInfo = $('#maisInfo'); if (mInfo) card.appendChild(mInfo); // referência, marca, fornecedor, estoque mínimo, desativar
  p1.appendChild(card);
  [sFotos, sDados, sCat, sPreco].forEach(s => s.remove());

  p2.append(sTam, sCores); p3.append(sEst, sVit);
  const acoes = form.querySelector('.form-actions');
  form.insertBefore(p1, acoes); form.insertBefore(p2, acoes); form.insertBefore(p3, acoes);
  const paginas = [p1, p2, p3];

  // passos no topo
  const passos = document.createElement('nav'); passos.className = 'fp-passos';
  passos.innerHTML = PAGINAS.map((p, i) => `<button type="button" data-p="${i}"><i>${i + 1}</i><span><b class="lg">${p.t}</b><b class="sm">${p.c}</b><small>${p.d}</small></span></button>`).join('');
  form.insertBefore(passos, p1);

  // barra fixa embaixo
  acoes.classList.add('fp-barra');
  const salvar = $('#productSubmit'), limpar = $('#productCancel');
  salvar.textContent = 'Salvar peça';
  const voltar = document.createElement('button'); voltar.type = 'button'; voltar.className = 'secondary fp-voltar'; voltar.innerHTML = '← Voltar';
  const prox = document.createElement('button'); prox.type = 'button'; prox.className = 'secondary fp-prox'; prox.innerHTML = 'Próximo →';
  limpar.classList.add('fp-limpar'); limpar.textContent = 'Limpar';
  acoes.innerHTML = ''; acoes.append(voltar, prox, salvar, limpar);

  let atual = 0;
  const vai = (i, rolar = true) => {
    atual = Math.max(0, Math.min(2, i));
    paginas.forEach((p, n) => { p.hidden = n !== atual; });
    passos.querySelectorAll('[data-p]').forEach((b, n) => { b.classList.toggle('on', n === atual); b.classList.toggle('feito', n < atual); });
    voltar.hidden = atual === 0; prox.hidden = atual === 2;
    if (rolar) { const top = document.getElementById('pfBox'); top && top.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  };
  window.__formaPag = vai;
  passos.onclick = e => { const b = e.target.closest('[data-p]'); if (b) vai(+b.dataset.p); };
  voltar.onclick = () => vai(atual - 1);
  prox.onclick = () => { if (atual === 0 && !confere(true)) return; vai(atual + 1); };
  vai(0, false);

  // categoria sozinha pelo nome (até a pessoa escolher uma na mão)
  let auto = true;
  $('#catPicker').addEventListener('click', e => { if (e.isTrusted && e.target.closest('[data-cat]')) { auto = false; dica.hidden = true; } }, true);
  const tentaCat = () => {
    if (!auto && getCategory()) return;
    const c = adivinhaCategoria($('#productName').value);
    if (c && norm(c) !== norm(getCategory())) { setCategory(c); dica.hidden = false; dica.textContent = 'Escolhida pelo nome. Toque em outra se não for essa.'; }
  };
  $('#productName').addEventListener('input', tentaCat);

  // promoção liga sozinha quando coloca o preço promocional
  $('#productSalePrice').addEventListener('input', e => { const on = $('#productOnSale'); if (on && +e.target.value > 0 && !on.checked) { on.checked = true; on.dispatchEvent(new Event('change', { bubbles: true })); } });

  // antes de salvar: confere e leva pra tela certa
  function confere(avisar) {
    const falha = (msg, el, p = 0) => { vai(p); if (avisar) toast(msg, { type: 'error' }); setTimeout(() => { el && el.focus && el.focus(); }, 350); return false; };
    if ($('#productName').value.trim().length < 2) return falha('Escreva o nome da peça.', $('#productName'));
    if (!getCategory()) { tentaCat(); if (!getCategory()) return falha('Toque na categoria da peça.', null); }
    if (!(+$('#productPrice').value > 0)) return falha('Coloque o preço da peça.', $('#productPrice'));
    const sale = +$('#productSalePrice').value || 0;
    if (sale > 0 && sale >= +$('#productPrice').value) { mais.open = true; return falha('O preço promocional precisa ser menor que o preço normal.', $('#productSalePrice')); }
    if ($('#productOnSale').checked && !(sale > 0)) { mais.open = true; return falha('Coloque o preço promocional ou desligue a promoção.', $('#productSalePrice')); }
    const vi = +$('#productVista').value || 0;
    if (vi > 0 && vi >= +$('#productPrice').value) return falha('O preço à vista precisa ser menor que o preço normal (cartão).', $('#productVista'));
    return true;
  }
  document.addEventListener('submit', e => { if (e.target === form && !confere(true)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  // abrir pra editar/nova peça: sempre começa na tela 1; com promoção/descrição, "Mais detalhes" já vem aberto
  const abre = window.__abreForm;
  window.__abreForm = novo => {
    auto = !!novo || !getCategory(); dica.hidden = true;
    vai(0, false);
    setTimeout(() => { mais.open = !!($('#productSalePrice').value || $('#productDescription').value || $('#productModel').value || $('#productCollection').value || $('#productFeatured').checked); }, 60);
    abre && abre(novo);
  };
}
