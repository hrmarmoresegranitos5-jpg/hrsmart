/* HR Smart · aviso de erros. Uma linha no <head>, antes dos outros scripts: <script src="../kit/erros/erros.js?v=1" data-app="barbearia"></script> (sistema sem módulo: acrescentar data-v="versão")
   Quando o sistema falha no aparelho de um cliente, manda para o hrsmart-avisos: qual sistema, qual loja, em que arquivo e linha, e o tipo do aparelho.
   NUNCA manda nome, telefone, valor, o que a pessoa digitou nem texto livre: mensagem que não é do próprio navegador vai como "texto oculto".
   Internet caída, extensão do navegador e recusa de permissão não contam. O mesmo erro sai 1 vez por dia por aparelho; sem internet, espera a próxima abertura. */
(function () {
  'use strict';
  var eu = document.currentScript, app = (eu && eu.dataset.app) || '', local = /^(localhost|127\.|\[::1\])/.test(location.hostname), url = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/erro', n = 0;
  if (local) { try { url = localStorage.getItem('hr_erros_url') || ''; } catch (e) { url = ''; } }
  if (!app || !url || !window.fetch) return;
  var le = function (k) { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } }, poe = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  var REDE = /failed to fetch|load failed|networkerror|network ?error|network-request-failed|internet|offline|connection|timed? ?out|timeout|unavailable|aborted|abort|cancell?ed|popup|importing a module script|dynamically imported module|resizeobserver|script error|quota/i;
  var NOMES = /^(TypeError|ReferenceError|SyntaxError|RangeError|URIError|EvalError|InvalidStateError|DataCloneError|DataError|ConstraintError|TransactionInactiveError|NotFoundError|VersionError|UnknownError|SecurityError|InvalidCharacterError|HierarchyRequestError|EncodingError|OperationError|FirebaseError)$/;

  // só o que o navegador escreve; o que estiver entre aspas some, menos nome de campo do programa
  function limpa(nome, m) {
    m = String(m || '');
    if (nome === 'FirebaseError') { var c = m.match(/\(?\b((?:auth|firestore|storage|functions)\/[a-z-]{3,50}|permission-denied|failed-precondition|resource-exhausted|invalid-argument|not-found|already-exists)\b/); return c ? c[1] : /INTERNAL ASSERTION FAILED/.test(m) ? 'INTERNAL ASSERTION FAILED' : /insufficient permissions/i.test(m) ? 'permission-denied' : 'texto oculto'; }
    if (!NOMES.test(nome)) return 'texto oculto';
    var campo = '[A-Za-z_$][\\w$.\\[\\]?]{0,60}', p = [
      new RegExp("^(Cannot (?:read|set) propert(?:y|ies) of (?:null|undefined) \\((?:reading|setting) '" + campo + "'\\))"), new RegExp('^(' + campo + ') is not (defined|a function|iterable|a constructor|an object|extensible)\\.?$'),
      new RegExp("^((?:null|undefined) is not an object) \\(evaluating '(" + campo + ")'\\)"), new RegExp("^(" + campo + " is not a function)\\. \\(In '"), new RegExp("^(Can't find variable: " + campo + ")$"), new RegExp("^(Cannot access '" + campo + "' before initialization)"),
      /^(Invalid time value|Invalid date|Invalid array length|Maximum call stack size exceeded|Assignment to constant variable|Unexpected end of (?:JSON )?input|Unexpected end of script)/i];
    for (var i = 0; i < p.length; i++) { var x = m.match(p[i]); if (x) return x.slice(1).join(' ').slice(0, 140); }
    if (/JSON/.test(m)) return 'JSON inválido';
    if (/^Failed to execute '([A-Za-z]{2,40})' on '([A-Za-z]{2,40})'/.test(m)) return 'Failed to execute ' + RegExp.$1 + ' on ' + RegExp.$2;
    return 'texto oculto';
  }
  // de onde veio: só arquivos nossos (e os do Firebase), sem o que vem depois do "?"
  function onde(pilha, arq, lin, col) {
    var l = [], R = /(?:at (?:async )?([\w$.<>]+) \(|([\w$.<>]*)@|^|\s|\()((?:https?|chrome-extension|moz-extension|safari-web-extension|webkit-masked-url):\/\/[^\s()]+?):(\d+):(\d+)/g, x, fora = false;
    var junta = function (f, u, a, b) { if (/^(chrome|moz|safari|webkit)/.test(u)) { fora = true; return; } var p; try { p = new URL(u); } catch (e) { return; }
      var nosso = p.origin === location.origin, fb = /gstatic\.com$/.test(p.hostname) && /firebase/.test(p.pathname); if (!nosso && !fb) return;
      l.push({ fn: String(f || '').replace(/^(Object|window|HTML\w+)\./, '').replace(/[^\w$.]/g, '').slice(0, 40), f: (nosso ? p.pathname.replace(/^\/hrsmart\//, '/').replace(/^\//, '') : p.pathname.split('/').pop()).slice(-70) || 'index.html', l: +a || 0, c: +b || 0, fb: fb }); };
    if (pilha) while ((x = R.exec(pilha)) && l.length < 12) junta(x[1] || x[2], x[3], x[4], x[5]);
    if (!l.length && arq) junta('', arq, lin, col);
    return fora ? [] : l;
  }
  var aparelho = function () { var u = navigator.userAgent; return window.desktop || window.hrDesktop ? 'programa Windows' : /iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : 'computador'; };
  var versao = function () { if (eu.dataset.v) return +eu.dataset.v || 0; var s = document.querySelector('script[type=module][src*="?v="]'), m = s && s.src.match(/\?v=(\d+)/); return m ? +m[1] : 0; };
  var loja = function () { if (/[?&]demo\b/.test(location.search) || window.HR_DEMO) return 'Demonstração'; return String(window.HR_LOJA || '').slice(0, 40); };

  function manda(o) { return fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'content-type': 'text/plain' }, body: JSON.stringify(o) }); }
  function envia(o) {
    var hoje = new Date().toISOString().slice(0, 10), v = le('hr_erros') || {}, k = [o.a, o.n, o.m, o.f, o.fn, o.v].join('|'); if (v.dia !== hoje) v = { dia: hoje, l: [] };
    if (n >= 5 || v.l.length >= 15 || v.l.indexOf(k) >= 0) return; n++; v.l.push(k); poe('hr_erros', v);
    var guarda = function () { var f = le('hr_erros_fila') || []; if (f.length < 5) { f.push(o); poe('hr_erros_fila', f); } };
    if (navigator.onLine === false) return guarda(); try { manda(o).catch(guarda); } catch (e) { guarda(); }
  }
  function pega(er, arq, lin, col, msg) { try {
    var nome = er && typeof er === 'object' ? String(er.name || 'Error') : (String(msg || '').match(/^(?:Uncaught )?(?:\([^)]*\) )?([A-Z]\w*Error)\b/) || [])[1] || 'Error', m = er && typeof er === 'object' ? er.message : String(msg || '').replace(/^(Uncaught )?([A-Z]\w*Error: )?/, '');
    if (er && er.hrIgnora || REDE.test(nome + ' ' + (er && er.code || '') + ' ' + m) || /^(AbortError|NotAllowedError|NetworkError|TimeoutError|QuotaExceededError)$/.test(nome)) return;
    if (er && er.code && /^[a-z/-]{4,60}$/.test(er.code)) { nome = 'FirebaseError'; m = er.code; }
    var l = onde(er && er.stack, arq, lin, col); if (!l.length) return;                        // sem arquivo nosso no caminho: não é do sistema
    var p = l.filter(function (x) { return !x.fb; })[0] || l[0];
    envia({ a: app, n: NOMES.test(nome) ? nome : 'Error', m: limpa(nome, m), f: p.f, l: p.l, c: p.c, fn: p.fn, p: l.slice(0, 5).map(function (x) { return x.f + ':' + x.l + ':' + x.c; }).join(' < '), v: versao(), d: aparelho(), j: loja() });
  } catch (e) { /* o aviso de erro nunca atrapalha o sistema */ } }

  addEventListener('error', function (e) {
    var t = e.target; if (t && t !== window && t.tagName) {   // arquivo do sistema que não abriu: só conta se ele não existe mesmo (internet ruim não conta)
      var u = t.tagName === 'SCRIPT' ? t.src : t.tagName === 'LINK' && t.rel === 'stylesheet' ? t.href : ''; if (!u || u.indexOf(location.origin) !== 0) return;
      setTimeout(function () { fetch(u, { cache: 'no-store' }).then(function (r) { if (r.status === 404) envia({ a: app, n: 'Arquivo', m: 'não encontrado', f: new URL(u).pathname.replace(/^\/hrsmart\//, '/').replace(/^\//, '').slice(-70), l: 0, c: 0, fn: '', p: '', v: versao(), d: aparelho(), j: loja() }); }).catch(function () { }); }, 3000); return;
    }
    pega(e.error, e.filename, e.lineno, e.colno, e.message);
  }, true);
  addEventListener('unhandledrejection', function (e) { var r = e.reason; if (r && typeof r === 'object') pega(r); });
  addEventListener('load', function () { setTimeout(function () { var f = le('hr_erros_fila'); if (!f || !f.length || navigator.onLine === false) return; poe('hr_erros_fila', []); f.slice(0, 5).forEach(function (o) { manda(o).catch(function () { }); }); }, 6000); });
  window.HRErros = { limpa: limpa, onde: onde };
})();
