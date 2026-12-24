/* Gestos HR — kit/gestos (Biblioteca 307). Ícones que fazem o próprio gesto, folha que desce ao fechar, número que conta e tela que nasce do botão.
   HRGestos.icones.agenda → <svg>. HRGestos.toca(elemento) → repete o gesto. HRGestos.despede(folha) → anima a saída. HRGestos.conta(raiz) → conta os .dd. Sem dependências. */
(function () {
  var S = function (k, p) { return '<svg class="gi gi-' + k + '" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var icones = {
    hoje: S('hoje', '<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path class="a" d="M10 20v-6h4v6"/>'),
    agenda: S('agenda', '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17"/><path class="a" d="M8 3v4M16 3v4"/><path class="t" pathLength="1" d="M8.500 15l2.300 2.200 4.700-4.400"/>'),
    clientes: S('clientes', '<g class="a"><circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6"/></g><path class="b" d="M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>'),
    caixa: S('caixa', '<path d="M5.500 6.500h13A2.500 2.500 0 0 1 21 9v8a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17V7.200A2.200 2.200 0 0 1 5.200 5H17"/><path class="a" d="M21 11h-4a2 2 0 0 0 0 4h4"/>'),
    mais: S('mais', '<path class="a" d="M4 7h16"/><path class="b" d="M4 12h16"/><path class="c" d="M4 17h10"/>'),
    servicos: S('servicos', '<path d="M8 21v-8.500C8 6 9.500 3 12 3s4 3 4 9.500V21"/><path class="t" pathLength="1" d="M8 13c1.200-1.300 2.500-2 4-2s2.800.7 4 2"/>'),
    cilios: S('cilios', '<path class="s" d="M4 6.500C6.500 4 10 3 13.500 3.400c2.500.3 4.700 1.200 6.500 2.700"/><g class="a"><path d="M3 15c2.200-3.300 5.300-5 9-5s6.800 1.700 9 5"/><path d="M6 12l-1.600-2M9.700 10.400L9 8M14.300 10.400L15 8M18 12l1.600-2"/></g><path d="M3 15c2.200 2.700 5.300 4 9 4s6.800-1.300 9-4"/><circle cx="12" cy="14.500" r="2.300"/>'),
    atendente: S('atendente', '<path class="a" d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500V15a1.500 1.500 0 0 1-1.500 1.500h-7L7.500 20v-3.500H5A1.500 1.500 0 0 1 3.500 15V6.500A1.500 1.500 0 0 1 5 5z"/><path class="t" pathLength="1" d="M8.300 10.800l2.500 2.200L15.700 8.500"/>'),
    galeria: S('galeria', '<rect x="3.500" y="4" width="17" height="16" rx="2.500"/><circle class="a" cx="9" cy="9.500" r="1.600"/><path class="t" pathLength="1" d="M4 17l5-4.500 3.500 3L16 12l4.500 4.500"/>'),
    materiais: S('materiais', '<g class="a"><path d="M9 9V4h6v5M7.500 9h9a1.500 1.500 0 0 1 1.500 1.500V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8.500A1.500 1.500 0 0 1 7.500 9z"/><path class="b" d="M6 15c2-1.200 4 1.200 6 0s4 1.200 6 0"/></g>'),
    receber: S('receber', '<circle cx="12" cy="12" r="8.500"/><path class="a" d="M12 12V7"/><path class="b" d="M12 12l3.200 2"/>'),
    numeros: S('numeros', '<path class="a" d="M5 20v-7"/><path class="b" d="M12 20V5"/><path class="c" d="M19 20V10"/>'),
    suporte: S('suporte', '<path d="M5.500 5h13A1.500 1.500 0 0 1 20 6.500v8a1.500 1.500 0 0 1-1.500 1.500H12l-4.500 3.500V16h-2A1.500 1.500 0 0 1 4 14.500v-8A1.500 1.500 0 0 1 5.500 5z"/><path class="a" d="M12 8v5M9.500 10.500h5"/>'),
    ajustes: S('ajustes', '<path d="M4 7h16M4 17h16"/><circle class="a" cx="15" cy="7" r="2.300"/><circle class="b" cx="9" cy="17" r="2.300"/>'),
    divulgar: S('divulgar', '<g class="a"><path d="M4 10v4a1 1 0 0 0 1 1h2.500l7.500 4V5L7.500 9H5a1 1 0 0 0-1 1z"/><path d="M8 15.500l1.200 4"/></g><path class="b" d="M18 9.500a3.600 3.600 0 0 1 0 5"/><path class="c" d="M20 6.800a7.500 7.500 0 0 1 0 10.400"/>'),
    link: S('link', '<path class="a" d="M10.500 13.500a4 4 0 0 0 5.700 0l2.600-2.600a4 4 0 0 0-5.700-5.700l-1.100 1.100"/><path class="b" d="M13.500 10.500a4 4 0 0 0-5.700 0l-2.600 2.600a4 4 0 0 0 5.700 5.700l1.100-1.100"/>'),
    placa: S('placa', '<rect class="a" x="4" y="4" width="6" height="6" rx="1.200"/><rect class="b" x="14" y="4" width="6" height="6" rx="1.200"/><rect class="c" x="4" y="14" width="6" height="6" rx="1.200"/><path class="d" d="M14 14h2.500v2.500M20 14v2M14 20h2M20 19v1h-1"/>'),
    olho: S('olho', '<g class="a"><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></g>')
  };
  // barbearia e sistemas de balcão
  icones.balcao = S('balcao', '<g class="a"><path d="M3.500 9.500L5 4h14l1.500 5.500a2.800 2.800 0 0 1-5.600 0 2.900 2.900 0 0 1-5.800 0 2.800 2.800 0 0 1-5.600 0z"/></g><path d="M5 13v7h14v-7"/><path class="b" d="M10 20v-4.500h4V20"/>');
  icones.tesoura = S('tesoura', '<g class="a"><circle cx="6" cy="6.500" r="2.800"/><path d="M8.300 8.200L20 18"/></g><g class="b"><circle cx="6" cy="17.500" r="2.800"/><path d="M8.300 15.800L20 6"/></g>');
  icones.sacola = S('sacola', '<path d="M5.500 8.500h13l1 11.500h-15z"/><path class="a" d="M8.800 11V7a3.200 3.200 0 0 1 6.400 0v4"/>');
  icones.chegou = S('chegou', '<path d="M12 21s6.500-5.800 6.500-11A6.500 6.500 0 0 0 5.500 10c0 5.200 6.500 11 6.500 11z"/><path class="t" pathLength="1" d="M9.300 10.200l2 2 3.600-3.800"/>');
  // mercadinho e padaria
  icones.vender = S('vender', '<g class="a"><path d="M4 7V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V7M20 17v1.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V17"/></g><path d="M8 8.500v7M11 8.500v7M13.500 8.500v7M16 8.500v7"/><path class="b" d="M3 12h18"/>');
  icones.produtos = S('produtos', '<path d="M4 10.500V19a1.500 1.500 0 0 0 1.500 1.500h13A1.500 1.500 0 0 0 20 19v-8.500"/><path class="a" d="M3 6.500h18v4H3z"/><path d="M10 14h4"/>');
  icones.fiado = S('fiado', '<path d="M6 3.500h11.500v17H7.500A1.500 1.500 0 0 1 6 19z"/><path class="a" d="M6 3.500V19a1.500 1.500 0 0 1 1.500-1.500h10"/><path class="t" pathLength="1" d="M9 8h5.500M9 11.500h4"/>');
  icones.comandas = S('comandas', '<g class="a"><path d="M6 3.500h12V21l-2-1.500-2 1.500-2-1.500-2 1.500-2-1.500L6 21z"/></g><path class="t" pathLength="1" d="M9 8.500h6M9 12.500h6"/>');
  icones.encomendas = S('encomendas', '<path d="M4.500 12h15v8.500h-15z"/><path d="M4.500 16c2.500 1.800 5-1.800 7.500 0s5-1.800 7.500 0"/><path class="a" d="M12 12V8M12 3.800c1.300 1.200 1.300 2.700 0 2.700s-1.300-1.500 0-2.700z"/>');
  icones.producao = S('producao', '<path class="a" d="M12 3c.8 3.800 6 5.500 6 10.800A6 6 0 0 1 6 14c0-2.300 1.200-3.900 2.400-4.700.1 1.800.9 2.700 2 3.200C9.800 9 10.400 5.500 12 3z"/>');
  // lanchonete (Pedido Certo)
  icones.painel = S('painel', '<rect class="a" x="3.500" y="3.500" width="7" height="7" rx="1.500"/><rect class="b" x="13.500" y="3.500" width="7" height="7" rx="1.500"/><rect class="c" x="3.500" y="13.500" width="7" height="7" rx="1.500"/><path class="d" d="M14 17h6M17 14v6"/>');
  icones.garcom = S('garcom', '<path d="M3.500 18.500h17"/><g class="a"><path d="M5.500 18.500a6.500 6.500 0 0 1 13 0"/><path d="M12 12V9.500"/><circle cx="12" cy="8" r="1.300"/></g>');
  icones.cozinha = S('cozinha', '<path d="M5 11h14v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 11h18"/><path class="a" d="M9 8c-1.200-1.300 1.200-2.700 0-4.500M14.500 8c-1.200-1.300 1.200-2.700 0-4.500"/>');
  icones.cardapio = S('cardapio', '<rect x="5" y="3" width="14" height="18" rx="2.500"/><path class="t" pathLength="1" d="M9 8h6M9 12h6M9 16h3"/>');
  icones.entregador = S('entregador', '<g class="a"><circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17.500" cy="17.500" r="2.500"/><path d="M9 17.500h6l2-6h-4l-2 4M13 7h3l1 4.500"/></g>');
  // loja de celulares
  icones.celular = S('celular', '<g class="a"><rect x="6.500" y="2.500" width="11" height="19" rx="2.500"/><path d="M10.500 5.500h3"/></g><path class="t" pathLength="1" d="M9.500 12.500l1.800 1.800 3.400-3.600"/>');
  icones.ferramenta = S('ferramenta', '<path class="a" d="M14.500 6.500a3.800 3.800 0 0 0 4.800 4.800l-8.600 8.600a2 2 0 0 1-2.800-2.800l8.600-8.600a3.800 3.800 0 0 0-2-2z"/>');
  // o sistema diz qual atributo dispara as ações: <html data-gestos="act"> usa data-act; sem nada, data-a
  var ATR = document.documentElement.dataset.gestos || 'a';
  var calmo = function () { return matchMedia('(prefers-reduced-motion:reduce)').matches; };
  function toca(e) { if (!e || calmo()) return; e.classList.remove('gesto'); void e.offsetWidth; e.classList.add('gesto'); }
  // a folha continua na tela só para descer: sem ids, sem toque e fora do leitor de tela
  function despede(fl) {
    if (!fl || calmo()) return; var g = document.createElement('div'), t = fl.style.transform; g.className = 'hr-saindo'; g.inert = true; g.setAttribute('aria-hidden', 'true');
    fl.querySelectorAll('[id],[name],[data-a]').forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('name'); e.removeAttribute('data-a'); }); fl.removeAttribute('role'); g.append(fl); document.body.append(g);
    fl.style.animation = 'none'; fl.style.transition = 'none'; fl.style.transform = t || 'none'; void fl.offsetWidth; fl.style.transition = 'transform .24s cubic-bezier(.4,0,.8,.4)'; fl.style.transform = 'translateY(105%)'; g.classList.add('vai'); setTimeout(function () { g.remove(); }, 260);
  }
  function conta(raiz) {
    if (calmo()) return; raiz.querySelectorAll('.dd').forEach(function (e) {
      var fim = e.textContent, m = fim.match(/^(\D*)([\d.]+)(,\d+)?(\D*)$/); if (!m || e.children.length) return; var n = parseFloat(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3].slice(1) : '')), t0 = performance.now(), c = m[3] ? m[3].length - 1 : 0; if (!(n > 0)) return;
      (function passo(t) { if (!e.isConnected) return; var p = Math.min(1, Math.max(0, (t - t0) / 520)); e.textContent = p < 1 ? m[1] + (n * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) + m[4] : fim; if (p < 1) requestAnimationFrame(passo); })(t0);
    });
  }
  // arrastar a folha pelo topo para fechar, como no iPhone
  var A = null;
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('button,a'); if (b && b.querySelector('.gi')) toca(b);
    var h = e.target.closest && e.target.closest('.fl>header,.sheet>.grip,.sheet>.sh,.modal>header'); if (h && !b && e.pointerType !== 'mouse' && !(h.parentElement.scrollTop > 0)) A = { fl: h.parentElement, y: e.clientY, t: performance.now(), d: 0 };
  }, true);
  document.addEventListener('pointermove', function (e) { if (!A) return; A.d = Math.max(0, e.clientY - A.y); A.fl.style.animation = 'none'; A.fl.style.transition = 'none'; A.fl.style.transform = 'translateY(' + A.d + 'px)'; }, { passive: true });
  function solta(e) { if (!A) return; var a = A, v = a.d / Math.max(1, performance.now() - a.t); A = null; if (!a.d) return; if (e.type === 'pointerup' && (a.d > 130 || (a.d > 50 && v > .7))) { var x = a.fl.querySelector('header [data-a=fecha],.sh [data-act=fechar],header [data-fechar]'); if (x) { if (a.fl.classList.contains('sheet')) { a.fl.style.transition = 'transform .2s ease-in'; a.fl.style.transform = 'translateY(105%)'; } if (a.fl.classList.contains('modal')) { a.fl.style.transition = 'transform .2s ease-in'; a.fl.style.transform = 'translateY(105%)'; return setTimeout(function () { x.click(); }, 180); } return x.click(); } } a.fl.style.transition = 'transform .3s cubic-bezier(.3,1.35,.5,1)'; a.fl.style.transform = 'none'; }
  document.addEventListener('pointerup', solta); document.addEventListener('pointercancel', solta);
  // número que mudou: só os dígitos diferentes rolam. O texto certo está na tela desde o começo
  function rola(e, antes) {
    var novo = e.textContent; if (calmo() || !antes || antes === novo || e.children.length) return; var sobe = parseFloat(novo.replace(/[^\d]/g, '')) >= parseFloat(antes.replace(/[^\d]/g, '')), dif = novo.length - antes.length; e.textContent = '';
    novo.split('').forEach(function (c, i) { var v = antes[i - dif] || ''; if (c === v || !/\d/.test(c)) return e.append(c); var s = document.createElement('span'); s.className = 'hr-dig' + (sobe ? '' : ' desce'); s.dataset.v = /\d/.test(v) ? v : ''; s.style.setProperty('--n', i); var x = document.createElement('i'); x.textContent = c; s.append(x); e.append(s); });
    setTimeout(function () { if (e.isConnected) e.textContent = novo; }, 1000);
  }
  // puxar a linha: data-puxa='{"d":["Receber","receber",{"id":"1"}],"e":["WhatsApp","msg",{...}]}' (d = para a direita, e = para a esquerda)
  var P = null, engole = 0, LIM = 84;
  document.addEventListener('pointerdown', function (e) { var l = e.pointerType !== 'mouse' && e.target.closest && e.target.closest('[data-puxa]'); if (l) P = { l: l, x: e.clientX, y: e.clientY, d: 0, o: JSON.parse(l.dataset.puxa) }; });
  function fundo() { var f = document.createElement('div'); f.className = 'hr-puxa'; f.setAttribute('aria-hidden', 'true'); f.innerHTML = '<b></b>'; f.style.top = P.l.offsetTop + 'px'; f.style.height = P.l.offsetHeight + 'px'; P.l.parentElement.append(f); return f; }
  document.addEventListener('pointermove', function (e) {
    if (!P) return; var dx = e.clientX - P.x, dy = e.clientY - P.y; if (!P.f) { if (Math.abs(dy) > 10) return P = null; if (Math.abs(dx) < 12) return; P.f = fundo(); P.l.style.transition = 'none'; clearTimeout(L); }
    var k = dx > 0 ? 'd' : 'e', o = P.o[k], cx = P.l.parentElement.clientWidth - P.l.offsetLeft - P.l.offsetWidth, ex = k === 'd' ? P.l.offsetLeft + 'px' : 'auto', dr = k === 'e' ? cx + 'px' : 'auto'; if (!o) dx = 0; var a = Math.abs(dx); if (a > LIM) a = LIM + (a - LIM) * .35; P.d = dx > 0 ? a : -a; P.l.style.transform = 'translateX(' + P.d + 'px)'; P.f.className = 'hr-puxa ' + k + (a >= LIM ? ' pronto' : ''); P.f.style.width = a + 'px'; P.f.style.left = ex; P.f.style.right = dr; if (o) P.f.firstChild.textContent = o[0];
    if (a >= LIM && !P.v) { P.v = 1; navigator.vibrate && navigator.vibrate(10); } if (a < LIM) P.v = 0;
  }, { passive: true });
  function larga(e) {
    if (!P) return; var p = P; P = null; if (!p.f) return; engole = Date.now(); var o = p.o[p.d > 0 ? 'd' : 'e'], vai = e.type === 'pointerup' && Math.abs(p.d) >= LIM && o; p.l.style.transition = 'transform .3s cubic-bezier(.3,1.3,.5,1)'; p.l.style.transform = ''; p.f.style.transition = 'width .22s,opacity .22s'; p.f.style.width = 0; setTimeout(function () { p.f.remove(); p.l.style.transition = ''; }, 300);
    if (vai && o[3] && !calmo()) { p.l.style.transition = 'transform .2s ease-in,opacity .2s'; p.l.style.transform = 'translateX(' + (p.d > 0 ? 110 : -110) + '%)'; p.l.style.opacity = 0; p.f.style.transition = 'opacity .2s'; p.f.style.width = p.l.offsetWidth + 'px'; p.f.style.opacity = 0; }
    if (vai) { var b = document.createElement('button'); b.hidden = true; b.dataset[ATR] = o[1]; for (var k in o[2]) b.dataset[k] = o[2][k]; document.body.append(b); if (o[3] && !calmo()) some(p.l, 180).then(function () { b.click(); b.remove(); }); else setTimeout(function () { b.click(); b.remove(); }, 60); }
  }
  document.addEventListener('pointerup', larga); document.addEventListener('pointercancel', larga);
  // item que sai da lista: encolhe até sumir, para os de baixo subirem sem pulo. Devolve uma promessa; quem chama redesenha depois
  function some(l, espera) {
    return new Promise(function (ok) { if (!l || !l.isConnected || calmo()) return ok(); setTimeout(function () {
      var h = l.offsetHeight, c = getComputedStyle(l); l.style.boxSizing = 'border-box'; l.style.height = h + 'px'; l.style.overflow = 'hidden'; void l.offsetWidth;
      l.style.transition = 'height .22s ease,margin .22s ease,padding .22s ease,opacity .18s'; l.style.height = 0; l.style.marginTop = l.style.marginBottom = 0; l.style.paddingTop = l.style.paddingBottom = 0; l.style.opacity = 0; if (c.borderTopWidth) l.style.borderWidth = 0;
      setTimeout(ok, 230); }, espera || 0); });
  }
  // contador de letras: só aparece quando falta pouco para o limite do campo (maxlength a partir de 20)
  var CT = null;
  function letras(e) {
    var c = e.target, m = c && c.maxLength, n = c && c.value ? c.value.length : 0, serve = m >= 20 && (c.tagName === 'TEXTAREA' || /^(text|search|)$/.test(c.type || '')) && n >= m * .8;
    if (!serve || e.type === 'focusout') { if (CT) CT.hidden = true; return; }
    if (!CT) { CT = document.createElement('div'); CT.className = 'hr-letras'; CT.setAttribute('aria-live', 'polite'); document.body.append(CT); }
    var r = c.getBoundingClientRect(), f = m - n; CT.textContent = f ? 'faltam ' + f : 'limite de ' + m + ' letras'; CT.classList.toggle('fim', !f); CT.hidden = false; CT.style.top = (r.bottom - 9) + 'px'; CT.style.left = Math.max(8, r.right - CT.offsetWidth - 10) + 'px';
  }
  document.addEventListener('input', letras); document.addEventListener('focusout', letras); addEventListener('scroll', function () { if (CT) CT.hidden = true; }, true);
  // fileira que rola para o lado: a beira esfuma enquanto tem mais coisa naquele lado
  var BS = '.chips,.abas,.rap-l,.d-per,.rap-cats,.cl-dias,.cl-tipos,.cl-gal,.mods,.sugs,.cx-abas,.cv-rap,.mini-f,.dv-f,[data-beira]', BV = new WeakSet(), BT;
  function beira1(e) { var s = e.scrollWidth - e.clientWidth, x = e.scrollLeft; e.classList.toggle('hr-b-d', s > 8 && x < s - 4); e.classList.toggle('hr-b-e', s > 8 && x > 4); }
  function beira() { clearTimeout(BT); BT = setTimeout(function () { document.querySelectorAll(BS).forEach(function (e) { if (!BV.has(e)) { BV.add(e); e.addEventListener('scroll', function () { beira1(e); }, { passive: true }); } beira1(e); }); }, 250); }
  function liga() { beira(); new MutationObserver(beira).observe(document.body, { childList: true, subtree: true }); addEventListener('resize', beira); }
  if (document.body) liga(); else document.addEventListener('DOMContentLoaded', liga);
  // segurar para ver a prévia sem abrir: data-previa="endereço da foto" (data-previa-t = legenda). Soltar fecha; o toque normal continua abrindo
  var PV = null, PT;
  function previaFecha() { clearTimeout(PT); if (!PV) return; var v = PV; PV = null; v.classList.add('sai'); setTimeout(function () { v.remove(); }, 160); }
  document.addEventListener('pointerdown', function (e) {
    var a = e.pointerType !== 'mouse' && e.target.closest && e.target.closest('[data-previa]'); clearTimeout(PT); if (!a || !a.dataset.previa) return; var x = e.clientX, y = e.clientY;
    var mexe = function (m) { if (Math.abs(m.clientX - x) > 10 || Math.abs(m.clientY - y) > 10) { clearTimeout(PT); document.removeEventListener('pointermove', mexe); } }; document.addEventListener('pointermove', mexe, { passive: true });
    PT = setTimeout(function () { document.removeEventListener('pointermove', mexe); if (!a.isConnected) return; P = null; clearTimeout(L); engole = Date.now() + 60000; navigator.vibrate && navigator.vibrate(10);
      PV = document.createElement('div'); PV.className = 'hr-previa'; PV.setAttribute('aria-hidden', 'true'); var i = new Image(); i.src = a.dataset.previa; i.alt = ''; PV.append(i);
      if (a.dataset.previaT) { var t = document.createElement('b'); t.textContent = a.dataset.previaT; PV.append(t); } document.body.append(PV); }, 380);
  });
  ['pointerup', 'pointercancel'].forEach(function (t) { document.addEventListener(t, function () { if (PV) engole = Date.now(); previaFecha(); }, true); });
  // arrastar para confirmar o que não tem volta: <button data-arrasta="Arraste para fechar o caixa">. No toque o botão vira trilho; mouse e teclado continuam clicando
  var AR = null, livre = 0;
  document.addEventListener('pointerdown', function (e) { var b = e.pointerType !== 'mouse' && e.target.closest && e.target.closest('[data-arrasta]'); if (b && !b.disabled) AR = { b: b, x: e.clientX, max: Math.max(60, b.offsetWidth - 52), d: 0 }; });
  document.addEventListener('pointermove', function (e) { if (!AR) return; AR.d = Math.max(0, Math.min(AR.max, e.clientX - AR.x)); AR.b.classList.add('puxando'); AR.b.style.setProperty('--ar', AR.d + 'px'); AR.b.style.setProperty('--arp', AR.d / AR.max); if (AR.d >= AR.max && !AR.v) { AR.v = 1; navigator.vibrate && navigator.vibrate(14); } }, { passive: true });
  function arSolta(e) { if (!AR) return; var a = AR; AR = null; var foi = e.type === 'pointerup' && a.d >= a.max * .9; a.b.classList.remove('puxando'); if (foi) { a.b.classList.add('foi'); a.b.style.setProperty('--ar', a.max + 'px'); livre = Date.now(); setTimeout(function () { a.b.click(); }, 40); setTimeout(function () { a.b.classList.remove('foi'); a.b.style.removeProperty('--ar'); a.b.style.removeProperty('--arp'); }, 900); } else { a.b.style.removeProperty('--ar'); a.b.style.removeProperty('--arp'); if (a.d < 8 && !calmo()) { a.b.classList.remove('hr-ar-dica'); void a.b.offsetWidth; a.b.classList.add('hr-ar-dica'); } } }
  document.addEventListener('pointerup', arSolta, true); document.addEventListener('pointercancel', arSolta, true);
  var toque = false; document.addEventListener('pointerdown', function (e) { toque = e.pointerType !== 'mouse'; }, true);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-arrasta]'); if (!b) return; if (e.isTrusted && toque && e.detail) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  function mostraPuxar(l) { if (!l || calmo()) return; l.classList.add('hr-dica'); setTimeout(function () { l.classList.remove('hr-dica'); }, 1300); }
  // segurar: dispara "hr-segurou" no elemento com data-segura
  var L = 0;
  document.addEventListener('pointerdown', function (e) { var b = e.target.closest && e.target.closest('[data-segura]'); clearTimeout(L); if (b) L = setTimeout(function () { engole = Date.now() + 600; navigator.vibrate && navigator.vibrate(12); b.dispatchEvent(new CustomEvent('hr-segurou', { bubbles: true })); }, 430); });
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (t) { document.addEventListener(t, function () { clearTimeout(L); if (engole > Date.now()) engole = Date.now(); }, true); });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('[data-segura],[data-puxa]') && e.pointerType !== 'mouse') e.preventDefault(); });
  document.addEventListener('click', function (e) { if (e.isTrusted && engole && Date.now() - engole < 350) { engole = 0; e.preventDefault(); e.stopPropagation(); } }, true);
  // atalhos de quem segurou: lista [[svg, texto, ação, {dados}]]
  function atalhos(b, l) {
    var v = document.querySelector('.hr-atl'); if (v) v.remove(); var r = b.getBoundingClientRect(), d = document.createElement('div'), m = document.createElement('div'); d.className = 'hr-atl'; m.setAttribute('role', 'menu'); m.style.bottom = innerHeight - r.top + 14 + 'px';
    l.forEach(function (x, i) { var k = document.createElement('button'), t = document.createElement('span'); k.type = 'button'; k.setAttribute('role', 'menuitem'); k.style.setProperty('--i', i); k.dataset[ATR] = x[2]; for (var n in x[3] || {}) k.dataset[n] = x[3][n]; k.innerHTML = x[0]; t.textContent = x[1]; k.append(t); m.append(k); });
    d.append(m); document.body.append(d); var w = m.offsetWidth, e = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)); m.style.left = e + 'px'; m.style.transformOrigin = r.left + r.width / 2 - e + 'px 100%'; d.addEventListener('click', function () { setTimeout(function () { d.remove(); }, 0); });
  }
  window.HRGestos = { atalhos: atalhos, icones: icones, toca: toca, despede: despede, conta: conta, rola: rola, mostraPuxar: mostraPuxar, some: some, calmo: calmo };
})();
