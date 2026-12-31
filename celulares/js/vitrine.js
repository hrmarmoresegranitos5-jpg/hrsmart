// Vitrine online da loja: aparelhos disponíveis, parcelas, avaliação do usado e WhatsApp
import { $, $$, esc, brl, brl0, num, nomeAp, COND, fig, figF, fotoDe, parcela, BASE_TROCA, DESC_TROCA, avaliar, carregar, CREDITOS_DEMO, aplicarCor, logoSvg, marcaDe } from './base.js?v=6';
const D = carregar(), C = D.cfg;
aplicarCor(C.cor); window.hrNatalChave && hrNatalChave({ le: () => C.natal, leAno: () => C.anonovo, opc: () => ({ nome: C.loja, cor: C.cor }), onde: () => 'site' }).aplica(); document.title = `${C.loja} · Aparelhos disponíveis`;
const wa = t => `https://wa.me/${C.zap}?text=${encodeURIComponent(t)}`;
const p18 = v => parcela(D, v, C.maxParc).cada;
let fM = '', fC = '';
const aps = () => D.aps.filter(a => a.status === 'estoque' && a.vitrine !== false);
function pinta() {
  const todos = aps(), ct = m => todos.filter(a => a.marca === m).length;
  const l = todos.filter(a => (!fM || a.marca === fM) && (!fC || (fC === 'novo' ? a.cond === 'novo' : a.cond !== 'novo'))).sort((a, b) => b.preco - a.preco);
  $('#v').innerHTML = `
  <header class="hero"><div class="hero-in"><div class="brand">${logoSvg(C.cor)}<div><b>${esc(C.loja)}</b><small>${esc(C.cidade)}</small></div></div>
    <h1>Seu próximo celular<br><span>está aqui.</span></h1><p>${esc(C.slogan)}</p>
    <div class="selos"><span>✅ 100% original</span><span>🛡️ Garantia</span><span>💳 Até ${C.maxParc}x</span><span>🔄 Seu usado na troca</span><span>📦 Enviamos pra todo o Brasil</span></div>
    <a class="cta" href="#lista">Ver aparelhos disponíveis <b>${todos.length}</b></a></div><div class="glow"></div></header>
  <main id="lista">
    <div class="filtros"><button class="${!fM ? 'on' : ''}" data-m="">Todos</button>${['Apple', 'Xiaomi', 'Realme', 'Samsung', 'Motorola'].filter(ct).map(m => `<button class="${fM === m ? 'on' : ''}" data-m="${m}">${m === 'Apple' ? 'iPhone' : m} <small>${ct(m)}</small></button>`).join('')}<i></i><button class="${fC === 'novo' ? 'on' : ''}" data-c="novo">Lacrados</button><button class="${fC === 'semi' ? 'on' : ''}" data-c="semi">Seminovos</button></div>
    <div class="grade">${l.map(a => `<article class="item"><div class="foto ${fotoDe(a) ? 'real' : ''}" data-ver="${a.id}">${figF(a)}${(a.fotos || []).length > 1 ? `<span class="nf">📷 ${a.fotos.length}</span>` : ''}<span class="cond ${a.cond}">${COND[a.cond][0]}</span></div>
      <h2>${esc(nomeAp(a))}</h2><div class="det">${esc(a.cor)}${a.cond !== 'novo' ? ` · bateria <b>${a.bat}%</b>` : ''}</div>
      <div class="preco"><small>à vista no Pix</small><b>${brl(a.preco)}</b><span>ou <b>${C.maxParc}x de ${brl(p18(a.preco))}</b> no cartão</span></div>
      <a class="quero" target="_blank" rel="noopener" href="${wa(`Olá! Vi na vitrine o *${nomeAp(a)} ${a.cor}* (${COND[a.cond][0]}${a.cond !== 'novo' ? ', bateria ' + a.bat + '%' : ''}) por ${brl(a.preco)}. Ainda está disponível?`)}">Quero esse</a></article>`).join('') || '<p class="vazio">Nenhum aparelho nesse filtro agora. Chama no WhatsApp que a gente consegue pra você!</p>'}</div>
  </main>
  <section class="troca"><div><h2>Quanto vale o seu usado?</h2><p>Faça uma avaliação rápida. O valor entra de desconto no aparelho novo.</p></div>
    <div class="tr-f"><input id="tM" list="tL" placeholder="Seu modelo (ex.: iPhone 12)"><datalist id="tL">${Object.keys(BASE_TROCA).map(m => `<option value="${esc(m)}">`).join('')}</datalist>
      <select id="tG"><option value="64">64 GB</option><option value="128" selected>128 GB</option><option value="256">256 GB</option><option value="512">512 GB</option></select>
      <div class="tr-ck">${DESC_TROCA.filter(d => d[0] !== 'bat2').map(([k, n]) => `<label><input type="checkbox" value="${k}"> ${n}</label>`).join('')}</div>
      <div class="tr-r" id="tR">Escolha o modelo pra ver a estimativa.</div></div></section>
  <section class="porque"><div><b>🛡️</b><h3>Garantia de verdade</h3><p>Todo aparelho sai testado e com termo de garantia.</p></div><div><b>💳</b><h3>Até ${C.maxParc}x</h3><p>Dá uma entrada no Pix e parcela o resto no cartão.</p></div><div><b>🔄</b><h3>Aceitamos seu usado</h3><p>Avaliamos na hora e abatemos do valor.</p></div><div><b>📦</b><h3>Todo o Brasil</h3><p>Enviamos com código de rastreio.</p></div></section>
  <footer>${logoSvg(C.cor)}<b>${esc(C.loja)}</b><span>${esc(C.cidade)}${C.insta ? ` · <a href="https://instagram.com/${esc(C.insta)}" target="_blank" rel="noopener">@${esc(C.insta)}</a>` : ''}</span>${C.verso ? `<i>${esc(C.verso)}</i>` : ''}<small>Vitrine feita com HR Smart</small><small class="cred">${CREDITOS_DEMO}</small></footer>
  <a class="zap-f" target="_blank" rel="noopener" href="${wa('Olá! Vim pela vitrine e queria tirar uma dúvida.')}"><svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="1.8"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.6l1.2-1.2 2 .9c-.3 1.3-1.4 2-2.7 1.8-3.4-.5-6-3.1-6.5-6.5-.2-1.3.5-2.4 1.8-2.7l.9 2z"/></svg></a>`;
  $$('[data-ver]').forEach(b => b.onclick = () => verAp(D.aps.find(a => a.id === b.dataset.ver)));
  $$('[data-m]').forEach(b => b.onclick = () => { fM = b.dataset.m; pinta(); $('#lista').scrollIntoView(); });
  $$('[data-c]').forEach(b => b.onclick = () => { fC = fC === b.dataset.c ? '' : b.dataset.c; pinta(); $('#lista').scrollIntoView(); });
  const calc = () => { const mdl = $('#tM').value.trim(), r = avaliar(mdl, +$('#tG').value, $$('.tr-ck input:checked').map(i => i.value));
    $('#tR').innerHTML = r ? `<span>Estimativa pelo seu ${esc(r.base)}</span><b>até ${brl0(r.valor)}</b><a target="_blank" rel="noopener" href="${wa(`Olá! Quero dar meu ${mdl} ${$('#tG').value} GB na troca (estimativa de ${brl0(r.valor)} na vitrine). ${$$('.tr-ck input:checked').length ? 'Obs.: ' + $$('.tr-ck input:checked').map(i => i.parentElement.textContent.trim()).join(', ') + '.' : 'Está bem conservado.'} Qual aparelho fica bom pra mim?`)}">Quero fazer a troca</a>` : mdl ? 'Esse modelo a gente avalia pelo WhatsApp 😉' : 'Escolha o modelo pra ver a estimativa.'; };
  $('#tM').oninput = calc; $('#tG').onchange = calc; $$('.tr-ck input').forEach(i => i.onchange = calc);
}
pinta();

// detalhe com as fotos em tela cheia
function verAp(a) {
  const fs = (a.fotos && a.fotos.length) ? a.fotos : fotoDe(a) ? [fotoDe(a)] : [];
  const d = document.createElement('div'); d.className = 'det-f';
  d.innerHTML = `<div class="det-c"><button class="det-x">✕</button><div class="det-g">${fs.length ? fs.map(f => `<img src="${f}" alt="">`).join('') : `<div class="det-fig">${fig(a)}</div>`}</div>${fs.length > 1 ? `<div class="det-p">${fs.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
    <div class="det-i"><span class="cond ${a.cond}">${COND[a.cond][0]}</span><h2>${esc(nomeAp(a))}</h2><div class="det">${esc(a.cor)}${a.cond !== 'novo' ? ` · bateria <b>${a.bat}%</b>` : ''}${a.acess ? ' · ' + esc(a.acess) : ''}</div>
    <div class="preco"><small>à vista no Pix</small><b>${brl(a.preco)}</b><span>ou <b>${C.maxParc}x de ${brl(p18(a.preco))}</b> no cartão</span></div>
    <a class="quero" target="_blank" rel="noopener" href="${wa(`Olá! Vi na vitrine o *${nomeAp(a)} ${a.cor}* (${COND[a.cond][0]}${a.cond !== 'novo' ? ', bateria ' + a.bat + '%' : ''}) por ${brl(a.preco)}. Ainda está disponível?`)}">Quero esse</a></div></div>`;
  document.body.append(d); document.body.style.overflow = 'hidden';
  const fechar = () => { d.remove(); document.body.style.overflow = ''; };
  d.onclick = e => { if (e.target === d || e.target.classList.contains('det-x')) fechar(); };
  const g = d.querySelector('.det-g'); g.onscroll = () => { const i = Math.round(g.scrollLeft / g.clientWidth); d.querySelectorAll('.det-p i').forEach((x, k) => x.classList.toggle('on', k === i)); };
}
