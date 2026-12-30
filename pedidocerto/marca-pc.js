/* marca-pc.js — cores do cliente e aparência (Padrão HR 57 e 59) no Pedido Certo.
   A loja põe a logo -> o sistema tira as cores dela (kit/cores) e já aplica; o dono troca entre as paletas da logo
   e escolhe o fundo (Vidro jateado, Vidro com a logo ou Liso) e a transparência (30, 50 ou 70%).
   Guarda em S.loja.cor / amb / paletas / fundo / transp e a logo em S.marca.img.logo. Loja com marca fixa (lojas/x.js) pode mandar PC_MARCA_COR. */
(function () {
  'use strict';
  const kit = (() => { if (location.protocol === 'file:') return ''; const i = location.pathname.indexOf('/pedidocerto'); return (i < 0 ? '/' : location.pathname.slice(0, i + 1)) + 'kit/'; })();
  const carrega = (src, css) => new Promise(ok => { if (!kit) return ok(false); const e = document.createElement(css ? 'link' : 'script'); if (css) { e.rel = 'stylesheet'; e.href = src; } else e.src = src; e.onload = () => ok(true); e.onerror = () => ok(false); document.head.append(e); });
  const h = document.documentElement;
  let pronto = Promise.all([carrega(kit + 'vidro-jateado/vidro-jateado.css?v=1', 1), carrega(kit + 'vidro-jateado/vidro-jateado.js?v=1'), carrega(kit + 'cores/cores.js?v=1')]);

  function aplicar() {
    const L = S.loja, hrp = !!(window.PC_LOCAL && PC_LOCAL.forte) || /lojas\/barao/.test(im('logo') || ''), antiga = hrp && (L.cor || window.PC_MARCA_COR) === '#e0a030';   // o Barão nasceu dourado por engano: a logo dele é preta e branca (57)
    const cor = antiga ? '#141414' : L.cor || window.PC_MARCA_COR || '', amb = antiga || hrp && !L.amb ? '#7d8796' : L.amb || cor; h.classList.toggle('hrp', hrp);
    h.classList.add('pc-marca');
    if (window.HRCores) HRCores.aplica(cor || '#8a8a90', amb || cor);
    else if (cor) { h.style.setProperty('--marca', cor); h.style.setProperty('--marca-tinta', '#fff'); }
    const modo = L.fundo || 'vidro';
    if (window.HRVidroJateado) HRVidroJateado.aplicar({ cor: amb || cor || '#8a8a90', transp: L.transp || 50, modo, logo: im('logo') || '' });
    else h.classList.remove('vj');
    const m = document.querySelector('meta[name=theme-color]'); if (m && cor) m.content = cor;
  }
  // logo sem cor salva: tira as cores sozinho na primeira vez (a loja não precisa fazer nada)
  async function corSozinha() {
    const L = S.loja, logo = im('logo'), P = window.PC_LOCAL;
    if (P && P.nuvem && P.papel !== 'dono') return; // pela internet só o dono grava a cor
    if (L.cor || !logo || !window.HRCores) return;
    try { const ps = await HRCores.paletasDaLogo(logo); if (!ps.length) return; L.paletas = ps; if (!window.PC_MARCA_COR) { L.cor = ps[0].cor; L.amb = ps[0].amb; } else L.cor = window.PC_MARCA_COR, L.amb = ps[0].amb; save(); aplicar(); } catch (e) { }
  }
  pronto.then(() => { aplicar(); corSozinha(); });

  // emoji não é ícone (57): tira o emoji do começo de títulos, botões, avisos e campos de busca
  const EMO = /^[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]+\s*/u;
  const limpa = r => {
    if (!r) return; const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const pe = n.parentElement; if (!pe || !pe.closest('h1,h2,h3,h4,b,strong,button,label,summary,.sec,.chip,.pill,.gh')) continue; const t = n.nodeValue, l = t.trimStart(); if (EMO.test(l) && l.replace(EMO, '').trim()) n.nodeValue = t.slice(0, t.length - l.length) + l.replace(EMO, ''); }
    r.querySelectorAll('input[placeholder]').forEach(i => { const v = i.placeholder.trimStart(); if (EMO.test(v)) i.placeholder = v.replace(EMO, ''); });
  };
  // produto sem foto: troca o emoji por um ícone de traço do tipo do produto (57: emoji não é ícone)
  const ICP = [[/pizza|esfirra/i, '<path d="M12 3 3.5 18.5a17 17 0 0 0 17 0z"/><path d="M5.5 15a14 14 0 0 0 13 0"/><circle cx="12" cy="9.5" r="1"/><circle cx="10" cy="13" r="1"/><circle cx="14.5" cy="12.5" r="1"/>'],
    [/burger|hamb|x-|sandu|lanche|combo/i, '<path d="M4 10a8 6 0 0 1 16 0z"/><path d="M3 13.5h18"/><path d="M4 17h16v.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z"/>'],
    [/refri|suco|[aá]gua|cerveja|bebida|milk|caldo de cana|drink|dose/i, '<path d="M7 4h10l-1.4 16H8.4z"/><path d="M7.4 9h9.2"/><path d="M13 4l1-2"/>'],
    [/sorvete|picol|a[cç]a[ií]/i, '<path d="M8 11 12 21l4-10"/><path d="M7.5 11a4.5 4.5 0 1 1 9 0z"/>'],
    [/past[eé]l/i, '<path d="M3 15a9 9 0 0 1 18 0z"/><path d="M5 15l1.2 1.6L7.5 15l1.2 1.6L10 15l1.2 1.6L12.5 15l1.2 1.6L15 15l1.2 1.6L17.5 15l1.2 1.6"/>'],
    [/p[aã]o|bolo|salgad|coxinha|caf[eé]/i, '<path d="M4 15c0-5 3.5-8 8-8s8 3 8 8"/><path d="M3 15h18v1.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/>'],
    [/espet|picanha|costela|carne|churr|lingui/i, '<path d="M3 20 14 9"/><path d="M14 9l2-2"/><circle cx="17.5" cy="5.5" r="2"/><path d="M6.5 13.5l4 4M9 11l4 4"/>'],
    [/sobremesa|doce|pudim|mousse/i, '<path d="M5 13h14l-1.5 7h-11z"/><path d="M7 13a5 5 0 0 1 10 0"/><path d="M12 6V4"/>']];
  const PRATO = '<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v6M5 4v6M3 7h2M4 10v10M20 4c-1.5 1-2 3-2 6h2v10"/>';
  const fotoIcone = r => r && r.querySelectorAll('.ph').forEach(ph => {
    if (ph.querySelector('img,.ph-ic')) return; const tx = [...ph.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim()); if (!tx) return;
    const card = ph.closest('.pc,.dcard,.mp,button,li,div[class]'), nm = card && card.querySelector('b,strong,h3,h4'), nome = (nm ? nm.textContent : '') + ' ' + (ph.getAttribute('aria-label') || '');
    const f = ICP.find(([re]) => re.test(nome)); const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('viewBox', '0 0 24 24'); sv.setAttribute('class', 'ph-ic'); sv.setAttribute('aria-hidden', 'true'); sv.innerHTML = f ? f[1] : PRATO; tx.replaceWith(sv);
  });
  // ícone sozinho num quadrinho (funções, garçom, avisos): desenho de traço no lugar do emoji
  const TRACO = {
    '📺': '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 20.500h8"/>',
    '💬': '<path d="M4 5h16v11H10l-4 4v-4H4z"/>',
    '🔔': '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>',
    '🍽️': '<path d="M7 4v16M4.500 4v5a2.500 2.500 0 0 0 5 0V4M17 4c-2 1-2.500 4-2.500 7H17v9"/>',
    '✏️': '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
    '📝': '<path d="M5 4h9l5 5v11H5z"/><path d="M8.500 12.500h7M8.500 16h5"/>',
    '🔁': '<path d="M4 11a7 7 0 0 1 12-4l3 3M19 5v5h-5"/><path d="M20 13a7 7 0 0 1-12 4l-3-3M5 19v-5h5"/>',
    '🔀': '<path d="M4 7h4l8 10h4M4 17h4l2.500-3M13.500 10 16 7h4"/><path d="M17.500 4.500 20 7l-2.500 2.500M17.500 14.500 20 17l-2.500 2.500"/>',
    '💰': '<rect x="3" y="6.500" width="18" height="12" rx="2.500"/><circle cx="12" cy="12.500" r="2.600"/><path d="M6.500 12.500h.01M17.500 12.500h.01"/>',
    '🧾': '<path d="M6 3.500h12V21l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500L6 21z"/><path d="M9 8.500h6M9 12.500h6"/>',
    '💳': '<rect x="3" y="5.500" width="18" height="13" rx="2.500"/><path d="M3 10h18M7 15h3"/>',
    '🙋': '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15z"/><path d="M10 21h4"/>',
    '🍽': '<path d="M7 3v7a2.500 2.500 0 0 1-5 0M4.500 3v18M7 3v5M2 3v5" transform="translate(3)"/><path d="M17 21V3c-2.500 1.500-3.500 4.500-3.500 8.500H17"/>',
    '✅': '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
    '✏': '<path d="M5 19l1-4L16 5l3 3L9 18z"/>',
    '🔐': '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M9.800 12.200l1.600 1.600 3-3.200"/>',
    '📲': '<rect x="4" y="4" width="6" height="6" rx="1.200"/><rect x="14" y="4" width="6" height="6" rx="1.200"/><rect x="4" y="14" width="6" height="6" rx="1.200"/><path d="M14 14h2.500v2.500M20 14v6h-6"/>',
    '🛵': '<circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="17.500" r="2.500"/><path d="M9 17.500h6l2-6h-4l-2 4M13 7h3l1 4.500"/>',
    '🍔': '<path d="M4 10a8 6 0 0 1 16 0z"/><path d="M3 13.500h18"/><path d="M4 17h16v.5a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 17.500z"/>',
    '🔥': '<path d="M12 3c1 4 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.500 1.500-4 2.500-5 .3 1.500 1 2.300 2 2.500C11.500 8.500 10.500 6 12 3z"/>',
    '🧮': '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>',
    '🍺': '<path d="M6 8h9v12H6z"/><path d="M15 11h2a2.500 2.500 0 0 1 2.500 2.500v1A2.500 2.500 0 0 1 17 17h-2M9 11.500v5M12 11.500v5"/><path d="M6 8a2.500 2.500 0 0 1 1-4.500 4 4 0 0 1 7 .5A2.200 2.200 0 0 1 15 8"/>',
    '🎵': '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
    '📅': '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    '🔞': '<circle cx="12" cy="12" r="8.500"/><path d="M8 9.500 9.500 8.500v7M13.500 8.500h1a1.700 1.700 0 0 1 0 3.500 1.750 1.750 0 1 1 0 3.500h-1a1.750 1.750 0 0 1 0-3.500 1.700 1.700 0 0 1 0-3.500z"/>',
    '📦': '<path d="M4 8l8-4 8 4v8.500l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8.500"/>',
    '⭐': '<path d="M12 4l2.400 5 5.600.7-4.100 3.800 1.100 5.500-5-2.800L7 19l1.100-5.500L4 9.700 9.600 9z"/>',
    '🍱': '<rect x="3.500" y="6" width="17" height="12.500" rx="2.500"/><path d="M12 6v12.500M12 12h8.500"/>',
    '🥩': '<path d="M4 14c0-5 4-9 9-9 4 0 7 2.500 7 6 0 5-5 8.500-10 8.500-3.500 0-6-2-6-5.500z"/><circle cx="14" cy="10.500" r="2"/>',
    '📈': '<path d="M4 19h16M5 15l4.500-4.500 3 3L19 7M14.500 7H19v4.500"/>' };
  const icones = r => r && r.querySelectorAll('i,span,.gi,.ic').forEach(e => {
    if (e.children.length || e.closest('.ph')) return; const m = /^\s*(\p{Extended_Pictographic})\u{FE0F}?\s*(\d*)\s*$/u.exec(e.textContent), d = m && TRACO[m[1]]; if (!d) return;
    e.innerHTML = `<svg class="tr-ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>${m[2]}`;
  });
  const olha = id => { const el = document.getElementById(id); if (!el) return; limpa(el); fotoIcone(el); icones(el); new MutationObserver(() => { limpa(el); fotoIcone(el); icones(el); }).observe(el, { childList: true, subtree: true }); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => { olha('app'); olha('mbox'); }); else { olha('app'); olha('mbox'); }
  aplicar();

  /* ---------- Configurações › Aparência e marca ---------- */
  const FUNDOS = [['vidro', 'Vidro jateado', 'padrão HR'], ['logo', 'Vidro com a logo', 'logo atrás'], ['liso', 'Liso', 'sem vidro']];
  window.cardMarca = function () {
    const L = S.loja, logo = im('logo'), ps = L.paletas || [], at = (L.cor || '') + '|' + (L.amb || '');
    const ini = esc((L.nome || '').split(' ').map(w => w[0]).slice(0, 2).join(''));
    return `<div class="card mc"><h3>Aparência e marca</h3><p class="mut small" style="margin-top:0">Ponha a logo e o sistema usa as cores dela no cardápio e no painel.</p>
    <div class="mc-logo"><span class="mc-im">${logo ? `<img src="${esc(logo)}" alt="Logo da loja">` : ini}</span><span class="grow"><b>${logo ? 'Logo da loja' : 'Sem logo ainda'}</b><br><span class="mut small">${logo ? 'As cores abaixo saíram dela.' : 'PNG ou JPG, de preferência quadrada.'}</span></span>
      <label class="btn mc-up">${logo ? 'Trocar' : 'Pôr logo'}<input type="file" accept="image/*" onchange="pcMarca.logo(this)"></label></div>
    ${ps.length ? `<p class="mc-l">Cores tiradas da sua logo</p><div class="mc-pals" role="radiogroup" aria-label="Cores da marca">${ps.map((p, i) => { const on = at === p.cor + '|' + p.amb; return `<button class="mc-pal ${on ? 'on' : ''}" role="radio" aria-checked="${on}" style="--c:${esc(p.cor)};--a:${esc(p.amb)}" onclick="pcMarca.cor(${i})"><i></i>${esc(p.nome)}</button>`; }).join('')}</div>` : logo ? `<button class="btn" onclick="pcMarca.tirar(this)">Tirar as cores da logo</button>` : ''}
    <p class="mc-l">Fundo</p><div class="mc-seg" role="radiogroup" aria-label="Fundo">${FUNDOS.map(([v, t, s]) => { const on = (L.fundo || 'vidro') === v; return `<button role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" onclick="pcMarca.fundo('${v}')">${t}<small>${s}</small></button>`; }).join('')}</div>
    ${(L.fundo || 'vidro') !== 'liso' ? `<p class="mc-l">Transparência do vidro</p><div class="mc-seg" role="radiogroup" aria-label="Transparência">${[30, 50, 70].map(v => { const on = (L.transp || 50) === v; return `<button role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" onclick="pcMarca.transp(${v})">${v}%<small>${v === 30 ? 'mais fechado' : v === 50 ? 'padrão' : 'mais aberto'}</small></button>`; }).join('')}</div>` : ''}
    ${window.PCEmbala && modOn('monte') && modOn('embala') && S.produtos.some(p => p.monte && p.monte !== 'pastel') ? `<p class="mc-l">Cor da embalagem</p><div class="mc-seg" role="radiogroup" aria-label="Cor da embalagem">${[['kraft', 'Parda', 'papel comum'], ['branca', 'Branca', ''], ['preta', 'Preta', '']].map(([v, t, s]) => { const on = (L.embCor || 'kraft') === v; return `<button role="radio" aria-checked="${on}" class="${on ? 'on' : ''}" onclick="pcMarca.emb('${v}')">${t}${s ? `<small>${s}</small>` : ''}</button>`; }).join('')}</div>` : ''}
    </div>`;
  };
  const guarda = (msg) => { save(); aplicar(); render(); if (msg) toast(msg); };
  window.pcMarca = {
    async logo(inp) {
      const f = inp.files && inp.files[0]; if (!f) return;
      if (!/^image\//.test(f.type)) return toast('Escolha uma imagem (PNG ou JPG)');
      const lb = inp.closest('label'); if (lb) lb.firstChild.textContent = 'Lendo a logo…';
      try {
        const d = await reduz(f, 320); S.marca = S.marca || {}; S.marca.img = S.marca.img || {}; S.marca.img.logo = d;
        const ps = window.HRCores ? await HRCores.paletasDaLogo(d) : []; S.loja.paletas = ps;
        if (ps[0]) { S.loja.cor = ps[0].cor; S.loja.amb = ps[0].amb; }
        log && log('Trocou a logo da loja'); guarda(ps.length ? 'Logo salva. Cores aplicadas' : 'Logo salva');
        h.classList.remove('limpo');
      } catch (e) { toast('Não deu para ler essa imagem'); render(); }
    },
    cor(i) { const p = (S.loja.paletas || [])[i]; if (!p) return; S.loja.cor = p.cor; S.loja.amb = p.amb; guarda('Cor: ' + p.nome); },
    async tirar(b) { if (b) { b.disabled = true; b.textContent = 'Tirando as cores…'; } try { const ps = await HRCores.paletasDaLogo(im('logo')); if (!ps.length) { toast('A logo não tem cor para usar'); return render(); } S.loja.paletas = ps; S.loja.cor = ps[0].cor; S.loja.amb = ps[0].amb; guarda('Cores aplicadas'); } catch (e) { toast('Não deu para ler a logo'); render(); } },
    fundo(v) { S.loja.fundo = v; guarda(); },
    transp(v) { S.loja.transp = v; guarda(); },
    emb(v) { S.loja.embCor = v; guarda(); }
  };
  function reduz(arq, lado) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(arq), img = new Image(); img.onerror = () => { URL.revokeObjectURL(u); no(new Error('foto')); };
      img.onload = () => { URL.revokeObjectURL(u); const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = lado; const s = Math.max(lado / img.width, lado / img.height); x.drawImage(img, (lado - img.width * s) / 2, (lado - img.height * s) / 2, img.width * s, img.height * s);
        const p = c.toDataURL('image/png'); ok(p.length < 260000 ? p : c.toDataURL('image/jpeg', .85)); };
      img.src = u;
    });
  }
})();
