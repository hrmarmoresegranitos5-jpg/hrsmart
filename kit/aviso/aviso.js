/* Aviso flutuante da HR Smart. Um por vez, em fila; arrasta para cima (ou ×) e some.
   HRAviso.mostra({ id, tipo: 'ok'|'info'|'alerta', marca, titulo, texto, cita, tempo, logo, acoes: [{ t, pri, faz }], aoFechar })
   aoTocar: função; o aviso inteiro vira botão e leva ao assunto. troca: true em confirmação rápida ("Salvo"): a nova entra no lugar da antiga, sem fila.
   selo: true = com a logo, mostra no canto dela o tipo do aviso (visto verde ou alerta laranja).
   HRAviso.validade = ms: confirmação que esperou mais que isso na fila não aparece mais (padrão: sem limite). Com mais avisos na fila, mostra "mais 2" e a pilha atrás.
   logo: imagem do cliente no lugar do símbolo (data: ou https:); sem ela, usa a de HRAviso.marca.
   HRAviso.marca({ sistema, nome, logo }): chamar ao abrir. A logo entra em todos os avisos flutuantes e fica guardada para o sw.js (HRPush.daLoja). tempo em ms; 0 = fica até a pessoa fechar. HRAviso.espera = () => true segura a fila (abertura, apresentação, janela aberta). Texto entra sempre como texto, nunca como HTML. */
(function () {
  var padrao = '', guardada = '', fila = [], atual = null, t = 0, IC = { ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', info: '<path d="M5 6.500h14a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-7L7.500 21v-3.500H5A1.500 1.500 0 0 1 3.500 16V8A1.500 1.500 0 0 1 5 6.500z"/>', alerta: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>' };
  function no(tag, cl, tx) { var e = document.createElement(tag); if (cl) e.className = cl; if (tx != null) e.textContent = tx; return e; }
  function caixa() { var c = document.getElementById('hrav'); if (!c) { c = no('div'); c.id = 'hrav'; c.setAttribute('aria-live', 'polite'); document.body.append(c); } return c; }
  function roda() {
    if (atual || !fila.length) return; if (window.HRAviso.espera && window.HRAviso.espera()) { clearTimeout(t); t = setTimeout(roda, 500); return; }
    var val = window.HRAviso.validade; if (val) fila = fila.filter(function (q) { return q.tempo === 0 || q.aoTocar || (q.acoes && q.acoes.length) || Date.now() - q.em < val; }); if (!fila.length) return;
    var o = fila.shift(), e = no('div', 'hrav av-' + (o.tipo || 'info')); atual = { o: o, e: e }; e.setAttribute('role', o.tempo === 0 ? 'alertdialog' : 'status'); e.setAttribute('aria-label', o.titulo);
    var i = no('span', 'hrav-i'); i.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (IC[o.tipo] || IC.info) + '</svg>'; var lg = o.logo === undefined ? padrao : o.logo; if (/^(data:image\/|https?:)/.test(lg || '')) { var g = no('img'); g.alt = ''; g.onload = function () { i.className = 'hrav-i logo'; i.replaceChildren(g); if (o.selo) { var s = no('i', 'hrav-s'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (o.tipo === 'alerta' ? '<path d="M12 6v8M12 18h.01"/>' : IC[o.tipo] || IC.info) + '</svg>'; i.append(s); } }; g.src = lg; } e.append(i);
    var x = no('div', 'hrav-t'); if (o.marca !== '') x.append(no('small', '', o.marca || 'HR Smart')); x.append(no('b', '', o.titulo)); if (o.texto) x.append(no('p', '', o.texto)); if (o.cita) x.append(no('q', '', o.cita)); if (o.aoTocar) { e.classList.add('toca'); x.tabIndex = 0; x.setAttribute('role', 'button'); var vai = function () { fecha(); o.aoTocar(); }; e.addEventListener('click', function (v) { if (!v.target.closest('button') && !e.mexeu) vai(); }); x.addEventListener('keydown', function (v) { if (v.key === 'Enter' || v.key === ' ') { v.preventDefault(); vai(); } }); } e.append(x);
    var f = no('button', 'hrav-x'); f.type = 'button'; f.setAttribute('aria-label', 'Fechar aviso'); f.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>'; f.onclick = function () { fecha(); }; e.append(f);
    if (o.acoes && o.acoes.length) { var b = no('div', 'hrav-b'); o.acoes.forEach(function (a) { var k = no('button', a.pri ? 'pri' : '', a.t); k.type = 'button'; k.onclick = function () { fecha(); a.faz && a.faz(); }; b.append(k); }); e.append(b); }
    caixa().append(e); conta0(); void e.offsetWidth; e.classList.add('on'); puxa(e);
    if (o.tempo !== 0) { var conta = function () { t = setTimeout(fecha, o.tempo || 7000); }; conta(); e.addEventListener('pointerenter', function () { clearTimeout(t); }); e.addEventListener('pointerleave', function () { clearTimeout(t); conta(); }); }
  }
  // logo em 192 px para a notificação do celular. Logo sem fundo ganha um: escuro se ela é clara, branco se não é
  function quadra(u) {
    var i = new Image(); i.crossOrigin = 'anonymous'; i.src = u;
    return i.decode().then(function () {
      var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), k = Math.min(192 / i.width, 192 / i.height), w = i.width * k, h = i.height * k, luz = 0, n = 0; c.width = c.height = 192; x.drawImage(i, (192 - w) / 2, (192 - h) / 2, w, h);
      var p = x.getImageData(0, 0, 192, 192).data; for (var q = 0; q < p.length; q += 64) if (p[q + 3] > 128) { luz += p[q] * .3 + p[q + 1] * .59 + p[q + 2] * .11; n++; }
      x.globalCompositeOperation = 'destination-over'; x.fillStyle = n && luz / n > 190 && n < p.length / 64 * .9 ? '#161617' : '#fff'; x.fillRect(0, 0, 192, 192); return c.toDataURL('image/png');
    });
  }
  function conta0() { if (!atual) return; var n = fila.length, m = atual.e.querySelector('.hrav-n'), s = atual.e.querySelector('.hrav-t small'); atual.e.classList.toggle('pilha', n > 0); if (!n) { if (m) m.remove(); return; } if (!m && s) { m = no('span', 'hrav-n'); s.append(m); } if (m) m.textContent = 'mais ' + n; }
  function puxa(e) { // arrastar para cima fecha
    var y0 = null; e.addEventListener('pointerdown', function (v) { if (!v.target.closest('button')) { y0 = v.clientY; e.mexeu = 0; e.classList.add('puxa'); e.setPointerCapture(v.pointerId); } });
    e.addEventListener('pointermove', function (v) { if (y0 != null && Math.abs(v.clientY - y0) > 6) e.mexeu = 1; if (y0 != null) e.style.setProperty('--dy', Math.min(0, v.clientY - y0) + 'px'); });
    var s = function (v) { if (y0 == null) return; var d = v.clientY - y0; y0 = null; e.classList.remove('puxa'); if (d < -36) fecha(); else e.style.removeProperty('--dy'); };
    e.addEventListener('pointerup', s); e.addEventListener('pointercancel', s);
  }
  function fecha() { if (!atual) return; var a = atual; atual = null; clearTimeout(t); a.e.classList.add('sai'); setTimeout(function () { a.e.remove(); roda(); }, 300); a.o.aoFechar && a.o.aoFechar(); }
  window.HRAviso = {
    mostra: function (o) { if (o.id && ((atual && atual.o.id === o.id) || fila.some(function (q) { return q.id === o.id; }))) return; o.em = Date.now(); if (o.troca) { fila = fila.filter(function (q) { return !q.troca; }); fila.push(o); if (atual && atual.o.troca) return fecha(); } else fila.push(o); roda(); conta0(); },
    marca: function (m) {
      if (m.nome) window.HR_LOJA = m.nome; // nome da loja no aviso de erros (kit/erros)
      var u = ''; try { u = m.logo ? new URL(m.logo, location.href).href : ''; } catch (e) { } padrao = u; var k = m.sistema + '|' + (m.nome || '') + '|' + u; if (guardada === k || !('caches' in window)) return Promise.resolve(); guardada = k;
      return (u ? quadra(u) : Promise.resolve('')).catch(function (e) { console.warn('logo do aviso', e); return ''; }).then(function (l) { return caches.open('hr-marca-' + m.sistema).then(function (c) { return c.put('./__marca', new Response(JSON.stringify({ nome: m.nome || '', logo: l }), { headers: { 'content-type': 'application/json' } })); }); }).catch(function (e) { console.warn('logo do aviso', e); });
    },
    fecha: fecha, espera: null, aberto: function () { return !!atual; },
    // com o app aberto em segundo plano, o mesmo aviso vai para a barra do celular
    celular: function (titulo, texto, tag, icone) { try { if (document.visibilityState === 'hidden' && Notification.permission === 'granted') navigator.serviceWorker.getRegistration().then(function (r) { r && r.showNotification(titulo, { body: texto || '', tag: tag, icon: icone }); }); } catch (e) { } }
  };
})();
