/* Loja no dia a dia (docs/PADRAO-LOJA-HR.md). Igual em todos os sistemas.
   1) Teclado do celular aberto: põe a classe `teclado` no <html>; cada sistema esconde o menu e solta as barras fixas (regra 10).
   2) HRLoja.lendo(pronto, segundos): se os dados ainda não chegaram da nuvem, avisa que está lendo, em vez de mostrar tudo vazio (regra 2). `pronto()` devolve true quando chegou.
   3) HRLoja.semConexao(tentar): tela para quando não deu para ler o acesso. Tenta sozinha quando a internet volta. Nunca manda criar conta nem entrar de novo (regra 3). */
(function () {
  var vv = window.visualViewport, raiz = document.documentElement;
  if (vv) {
    var cheia = innerHeight, larg = innerWidth;
    var campo = function () { var a = document.activeElement; return !!a && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range]):not([type=button]),textarea,[contenteditable]'); };
    var ve = function () { if (innerWidth !== larg) { larg = innerWidth; cheia = innerHeight; } cheia = Math.max(cheia, innerHeight); var on = innerWidth < 900 && campo() && cheia - vv.height * vv.scale > 150, ja = raiz.classList.contains('teclado');
      if (on) raiz.style.setProperty('--teclado', Math.max(0, Math.round(innerHeight - vv.height * vv.scale - vv.offsetTop)) + 'px'); raiz.classList.toggle('teclado', on);
      if (on && !ja) setTimeout(function () { var a = document.activeElement; if (campo()) a.scrollIntoView({ block: 'center' }); }, 80); };
    vv.addEventListener('resize', ve); vv.addEventListener('scroll', ve); addEventListener('focusin', function () { setTimeout(ve, 60); }); addEventListener('focusout', function () { setTimeout(ve, 60); });
  }
  var css = '#hrlj,.hrlj-f{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9300;width:max-content;max-width:min(92vw,430px);display:flex;gap:12px;align-items:center;padding:14px 18px;border-radius:14px;background:#1d1e22;color:#f3f3f4;border:1px solid rgba(255,255,255,.16);box-shadow:0 14px 40px rgba(0,0,0,.35);font:500 15px/1.4 inherit;font-family:inherit}#hrlj b,.hrlj-f b{display:block;font-weight:700}#hrlj i{flex:none;width:20px;height:20px;border-radius:50%;border:2.5px solid rgba(255,255,255,.25);border-top-color:#fff;animation:hrlj 1s linear infinite}@keyframes hrlj{to{transform:rotate(1turn)}}' +
    '#hrsc{position:fixed;inset:0;z-index:9200;display:grid;place-items:center;padding:24px;background:#121316;color:#f1f1f2;font-family:inherit;text-align:center}#hrsc div{max-width:400px}#hrsc h1{margin:0 0 10px;font-size:25px;line-height:1.2;font-weight:700;color:inherit}#hrsc p{margin:0 0 20px;font-size:16px;line-height:1.5;color:#b9bac0}#hrsc button{width:100%;min-height:54px;border:0;border-radius:14px;background:#f1f1f2;color:#131417;font:700 16px/1.2 inherit;font-family:inherit;cursor:pointer}#hrsc button:focus-visible{outline:3px solid #7c9cff;outline-offset:3px}@media (prefers-reduced-motion:reduce){#hrlj i{animation:none}}';
  var estilo = function () { if (document.getElementById('hrlj-css')) return; var s = document.createElement('style'); s.id = 'hrlj-css'; s.textContent = css; document.head.append(s); };
  function lendo(pronto, seg) {
    raiz.classList.add('lendo');
    var t = setInterval(function () { if (!pronto()) return; clearInterval(t); clearTimeout(d); raiz.classList.remove('lendo'); var e = document.getElementById('hrlj'); if (e) e.remove(); }, 400);
    var d = setTimeout(function () { if (pronto() || document.getElementById('hrlj')) return; estilo(); var e = document.createElement('div'); e.id = 'hrlj'; e.setAttribute('role', 'status'); e.innerHTML = '<i></i><span><b>Lendo os dados da loja…</b>A internet está lenta. Nada foi perdido: espere aparecer antes de mexer.</span>'; document.body.append(e); }, (seg || 6) * 1000);
  }
  function semConexao(tentar) {
    if (document.getElementById('hrsc')) return; estilo(); var e = document.createElement('div'); e.id = 'hrsc'; e.setAttribute('role', 'alertdialog'); e.innerHTML = '<div><h1>Sem conexão agora</h1><p>Não consegui ler os dados da loja. Sua conta e seus dados estão guardados. Confira a internet: quando ela voltar, o sistema abre sozinho.</p><button type="button">Tentar de novo</button></div>';
    var vai = function () { removeEventListener('online', vai); clearInterval(t); e.remove(); (tentar || function () { location.reload(); })(); }, t = setInterval(function () { if (navigator.onLine && document.visibilityState === 'visible') vai(); }, 20000);
    e.querySelector('button').onclick = vai; addEventListener('online', vai); document.body.append(e); e.querySelector('button').focus({ preventScroll: true });
  }
  // 4) Gravação que não teve resposta da nuvem a tempo: está guardada no aparelho e sobe sozinha. Se a nuvem recusar depois, avisa.
  function faixa(id, titulo, texto, ms) { estilo(); var v = document.getElementById(id); if (v) v.remove(); var e = document.createElement('div'); e.id = id; e.className = 'hrlj-f'; e.setAttribute('role', 'status'); e.innerHTML = '<span><b></b></span>'; e.querySelector('b').textContent = titulo; e.firstChild.append(texto); document.body.append(e); setTimeout(function () { e.remove(); }, ms); }
  var ult = 0;
  addEventListener('hr-depois', function () { if (Date.now() - ult < 45000) return; ult = Date.now(); faixa('hrlj-d', 'Guardado neste aparelho', 'A internet está lenta. Vai para a nuvem sozinho quando ela voltar.', 5000); });
  addEventListener('hr-recusou', function () { faixa('hrlj-r', 'Uma alteração não foi salva', 'A nuvem recusou a última gravação feita sem internet. Confira o que você lançou.', 12000); });
  window.HRLoja = { lendo: lendo, semConexao: semConexao };
})();
