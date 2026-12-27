/* Pedir teste grátis: quem instalou e ainda não tem acesso preenche 4 campos; o pedido cai no painel da HR Smart, que libera ou não.
   HRTeste.abre({ alvo, sistema, user: { uid, email, nome }, banco: { get(col, id), cria(col, id, dados), token() }, ramos, classes: { pri, sec }, privacidade, extra, antes, liberado(convite) })
     sistema: 'barbearia' | 'mercadinho' | 'padaria' | 'unhas' · ramos: [[código, nome]] (só quando o sistema tem mais de um)
   Fica em /hrsm_pedidos (tipo 'teste'), um por conta em cada sistema: pedir de novo não cria outro. Regras no fim do firestore.rules.
   Enquanto espera, confere sozinho; quando a HR Smart libera, chama liberado() com o convite. */
(function () {
  'use strict';
  var AV = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/hr/pedido', NOME = { barbearia: 'da barbearia', mercadinho: 'do mercadinho', padaria: 'da padaria', unhas: 'do estúdio', marmoraria: 'da marmoraria', atelie: 'do ateliê' };
  var esc = function (s) { var d = document.createElement('i'); d.textContent = s == null ? '' : s; return d.innerHTML.replace(/"/g, '&quot;'); };
  var tel = function (t) { t = String(t || '').replace(/\D/g, ''); return t.length === 10 || t.length === 11 ? '55' + t : t; };
  function idDe(o) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('teste|' + o.sistema + '|' + o.user.uid)).then(function (b) { return 'p' + Array.from(new Uint8Array(b)).slice(0, 14).map(function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }); }
  var vigia = 0, atual = 0, olha = null;
  function para() { clearTimeout(vigia); vigia = 0; if (olha) { document.removeEventListener('visibilitychange', olha); removeEventListener('focus', olha); removeEventListener('online', olha); olha = null; } }
  // lê direto da nuvem, sem a cópia do aparelho: com o painel e o sistema no mesmo celular, a cópia podia mostrar o pedido antigo
  var NUVEM = 'https://firestore.googleapis.com/v1/projects/hr-smart-barbearia/databases/(default)/documents/hrsm_pedidos/';
  function daNuvem(o, id) {
    return Promise.resolve(o.banco.token()).then(function (t) { if (!t) throw 0; var c = new AbortController(), k = setTimeout(function () { c.abort(); }, 8000); return fetch(NUVEM + id, { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store', signal: c.signal }).then(function (r) { clearTimeout(k); if (!r.ok) throw 0; return r.json(); }); })
      .then(function (j) { var f = j.fields || {}, d = {}; ['status', 'convite', 'contato', 'loja'].forEach(function (k) { if (f[k] && f[k].stringValue) d[k] = f[k].stringValue; }); if (!d.status) throw 0; return d; });
  }
  // avisa o celular da HR Smart; se nenhum aviso saiu, tenta de novo (o servidor não repete o que já entregou)
  function avisa(o, id, vez) {
    var dnv = function () { if (vez < 3) setTimeout(function () { avisa(o, id, vez + 1); }, vez * 8000); };
    Promise.resolve(o.banco.token()).then(function (t) { return fetch(AV, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: id, idToken: t }) }); }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok || r.enviados === 0) dnv(); }).catch(dnv);
  }
  function abre(o) {
    para(); var vez = ++atual, c = o.classes || {}, id = '', cx = document.createElement('div'); cx.className = 'hrt'; o.alvo.innerHTML = ''; o.alvo.append(cx);
    var vivo = function () { return vez === atual && cx.isConnected; }, pinta = function (h) { cx.innerHTML = h + (o.extra || ''); if (o.depois) o.depois(cx); };
    function form() {
      pinta('<h2>Peça seu teste grátis</h2><p class="hrt-s">' + (o.antes || '') + 'Conte qual é o seu negócio. A HR Smart olha o pedido e libera o acesso para ' + esc(o.user.email) + '.</p>' +
        '<form class="hrt" novalidate><label>Nome ' + NOME[o.sistema] + '<input name="loja" maxlength="60" autocomplete="organization"></label>' +
        (o.ramos ? '<label>O que você faz<select name="ramo">' + o.ramos.map(function (r) { return '<option value="' + r[0] + '">' + esc(r[1]) + '</option>'; }).join('') + '</select></label>' : '') +
        '<label>Seu nome<input name="nome" maxlength="60" autocomplete="name" value="' + esc(/@/.test(o.user.nome || '') ? '' : o.user.nome) + '"></label><label>Seu WhatsApp<input name="zap" type="tel" inputmode="tel" maxlength="20" autocomplete="tel-national" placeholder="(74) 99999-9999"></label><label>Cidade<input name="cidade" maxlength="50" autocomplete="address-level2"></label>' +
        '<p class="hrt-e" role="alert" hidden></p><button class="' + (c.pri || '') + '">Pedir meu teste grátis</button><p class="hrt-m">Usamos esses dados só para responder o seu pedido. <a href="' + (o.privacidade || 'privacidade.html') + '" target="_blank" rel="noopener">Privacidade e termos</a></p></form>');
      var f = cx.querySelector('form'), er = cx.querySelector('.hrt-e'), diz = function (t, i) { er.textContent = t; er.hidden = false; if (i) i.focus(); };
      f.oninput = function () { er.hidden = true; };
      f.onsubmit = function (ev) {
        ev.preventDefault(); var v = function (k) { return f[k].value.trim().replace(/\s+/g, ' '); }, zap = tel(v('zap')), bt = f.querySelector('button');
        if (v('loja').length < 2) return diz('Escreva o nome do seu negócio.', f.loja); if (v('nome').length < 2) return diz('Escreva o seu nome.', f.nome);
        if (!/^\d{12,13}$/.test(zap)) return diz('Confira o WhatsApp, com o DDD.', f.zap); if (v('cidade').length < 2) return diz('Escreva a sua cidade.', f.cidade);
        var agora = new Date().toISOString(), d = { tipo: 'teste', sistema: o.sistema, bid: '', loja: v('loja'), nome: v('nome'), whatsapp: zap, cidade: v('cidade'), email: o.user.email, ramo: f.ramo ? f.ramo.value : '', texto: 'Quer testar grátis. ' + v('nome') + ', de ' + v('cidade') + '.', status: 'novo', em: agora, aceiteEm: agora };
        bt.disabled = true; bt.textContent = 'Mandando…';
        Promise.resolve(o.banco.cria('/hrsm_pedidos', id, d)).then(function () {
          avisa(o, id, 1);
          mostra(d);
        }).catch(function (e) { console.error(e); if (!vivo()) return; bt.disabled = false; bt.textContent = 'Pedir meu teste grátis'; diz(e.code === 'permission-denied' ? 'O pedido de teste ainda não está ligado. Tente de novo mais tarde.' : 'Não consegui mandar o pedido. Confira a internet e tente de novo.'); });
      };
    }
    function mostra(d) {
      if (!vivo()) return; if (!d) return form();
      if (d.status === 'liberado' && d.convite) { para(); return o.liberado(d.convite); }
      if (d.status === 'recusado') { para(); return pinta('<h2>O teste não foi liberado</h2><p class="hrt-s">Se quiser usar o sistema ' + NOME[o.sistema] + ', fale com a HR Smart.</p>' + (d.contato ? '<a class="hrt-b ' + (c.pri || '') + '" target="_blank" rel="noopener" href="https://wa.me/' + tel(d.contato) + '?text=' + encodeURIComponent('Oi! Pedi o teste do sistema para ' + d.loja + '.') + '">Falar com a HR Smart</a>' : '')); }
      if (!cx.querySelector('.hrt-l')) pinta('<h2>Pedido enviado</h2><p class="hrt-s">A HR Smart recebeu o pedido de <b>' + esc(d.loja) + '</b>. A resposta também pode chegar no seu WhatsApp.</p><p class="hrt-l" role="status"><i></i><span>Esperando a liberação. Esta tela abre o sistema sozinha. Se fechar, é só voltar depois.</span></p>');
      if (olha) return; var desde = Date.now(), lendo = false;
      var le = function () { if (!vivo()) return para(); if (lendo || document.visibilityState !== 'visible') return; lendo = true; daNuvem(o, id).then(function (d) { lendo = false; if (vivo() && d.status !== 'novo') mostra(d); }).catch(function () { lendo = false; confere(true); }); };
      var roda = function () { vigia = setTimeout(function () { if (!vivo()) return para(); le(); if (olha) roda(); }, Date.now() - desde < 18e4 ? 5000 : 15000); };
      olha = function () { if (document.visibilityState === 'visible') { desde = Date.now(); le(); } };   // voltou para o aplicativo: confere na hora
      document.addEventListener('visibilitychange', olha); addEventListener('focus', olha); addEventListener('online', olha); roda(); le();
    }
    function confere(quieto) {
      return Promise.resolve(o.banco.get('/hrsm_pedidos', id)).then(mostra).catch(function (e) { console.warn('teste', e.code || e); if (!quieto && vivo()) e.code === 'permission-denied' ? form() : pinta('<h2>Sem conexão</h2><p class="hrt-s">Confira a internet para pedir o teste grátis.</p><button class="' + (c.pri || '') + '" onclick="location.reload()">Tentar de novo</button>'); });
    }
    return idDe(o).then(function (x) { id = x; return confere(); });
  }
  window.HRTeste = { abre: abre, para: para };
})();
