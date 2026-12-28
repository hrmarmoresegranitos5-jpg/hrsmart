/* natal-chave.js — chaves do Tema de Natal e do Tema de Ano Novo, iguais em todos os sistemas (Padrão HR 58). Carregar depois de natal.js e de kit/chave/chave.css.
   const N = hrNatalChave({ le: () => true|false|undefined, leAno: () => true|false|undefined, opc: () => ({ nome, logo, cor }),
     salva: async (liga, 'natal' | 'anonovo') => {}, onde: () => 'site'|'painel', avisa: (texto, tipo) => {}, dono: () => true|false, demo: true|false })
   N.linha()  → linha discreta "Datas comemorativas", fechada, com as duas chaves dentro (no fim dos Ajustes; pedido do Hangel, 28/12/2026)
   N.aplica() → liga ou desliga o tema; pode chamar sempre, só mexe quando muda
   Com dono(), a primeira vez que o dono abre o sistema em janeiro (até o dia 20) aparece o "Feliz Ano Novo" da HR Smart com a chave do tema. Uma vez por ano em cada aparelho,
   nunca por cima de janela, abertura ou apresentação. Na demonstração não aparece sozinho; para ver: ?anonovo no endereço. */
(function () {
  if (window.hrNatalChave) return;
  var css = '.hrn-l{border:1px solid rgba(127,127,127,.3);border-radius:14px;padding:9px 14px;margin:0 0 14px;text-align:left}.hrn-l>span{flex:1;min-width:0}.hrn-l b{display:block;font-size:15px}.hrn-l small{display:block;opacity:.8;font-size:13px;line-height:1.35;margin-top:2px;font-weight:400}' +
    '.hrn-l button{all:unset;cursor:pointer;text-decoration:underline;font-size:13px;padding:8px 14px 6px 0;font-weight:600}.hrn-l button:focus-visible{outline:2px solid currentColor}' +
    '.hrn-l input.hr-chave{width:52px!important;height:30px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:999px!important}.hrn-l input.hr-chave:checked{background:#18c90f!important}.hrn-l input.hr-chave:not(:checked){background:#c9ccd1!important}@media (prefers-color-scheme:dark){.hrn-l input.hr-chave:not(:checked){background:#4a4d52!important}}' +
    '.hrn-l input.hr-chave{box-sizing:border-box!important;border-width:2.5px!important}.hrn-l input.hr-chave::after{box-sizing:border-box!important;width:23px!important;height:23px!important;top:1px!important;left:1px!important;margin:0!important;border:0!important}.hrn-l input.hr-chave::before{content:none!important}' +
    '#hrnCartao button{display:block;text-align:center;padding:0 16px}' +
    '.hrn-datas{margin:10px 0 0;text-align:left}.hrn-datas>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:0 4px;cursor:pointer;list-style:none;font-size:14px;font-weight:400;opacity:.85}.hrn-datas>summary::-webkit-details-marker{display:none}.hrn-datas>summary::after,.hrn-datas>summary::before{content:none!important}.hrn-datas>summary:focus-visible{outline:2px solid currentColor;border-radius:8px}.hrn-datas>summary svg{flex:none;transition:transform .22s}.hrn-datas[open]>summary svg{transform:rotate(180deg)}.hrn-datas>div{padding:6px 0 0}.hrn-datas .hrn-l:last-child{margin-bottom:4px}' +
    '.hrn-feliz{position:fixed;inset:0;z-index:9600;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.5);opacity:0;transition:opacity .22s}.hrn-feliz.on{opacity:1}' +
    '.hrn-feliz>div{outline:0;box-sizing:border-box;width:min(400px,100%);max-height:calc(100dvh - 32px);overflow:auto;background:#f7f7f6;color:#161617;border:1px solid rgba(0,0,0,.1);border-radius:22px;padding:24px 20px 20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.35);transform:translateY(16px) scale(.97);transition:transform .32s cubic-bezier(.2,1.2,.35,1);font-family:inherit}.hrn-feliz.on>div{transform:none}' +
    '.hrn-feliz img{display:block;margin:0 auto 12px;border-radius:14px}.hrn-feliz h2{margin:0 0 8px;font-size:26px;line-height:1.15;color:inherit}.hrn-feliz p{margin:0 0 16px;font-size:16px;line-height:1.45;color:inherit}' +
    '.hrn-feliz .hr-chave-l{text-align:left;border:1px solid rgba(127,127,127,.35);border-radius:14px;padding:9px 14px;margin:0;color:inherit}.hrn-feliz .hr-chave-l>span{flex:1;min-width:0}.hrn-feliz .hr-chave-l b{display:block;font-size:15px}.hrn-feliz small{display:block;font-size:13px;line-height:1.35;opacity:.8;font-weight:400;color:inherit}.hrn-feliz .hrn-onde{margin:8px 0 16px}' +
    '.hrn-feliz button{all:unset;box-sizing:border-box;display:block;width:100%;min-height:50px;line-height:50px;text-align:center;border-radius:14px;background:#161617;color:#fff;font-weight:700;font-size:16px;cursor:pointer}.hrn-feliz button:focus-visible{outline:3px solid #18c90f;outline-offset:2px}' +
    '@media (prefers-color-scheme:dark){.hrn-feliz>div{background:#1d1e20;color:#ececec;border-color:rgba(255,255,255,.14)}.hrn-feliz button{background:#f2f2f2;color:#161617}}' +
    '@media (prefers-reduced-motion:reduce){.hrn-feliz,.hrn-feliz>div,.hrn-datas>summary svg{transition:none}}';
  // sistemas com chave própria mais forte (tamanho fixo no kit): vale dentro da saudação também
  css = css.replace(/\.hrn-l input\.hr-chave/g, ':is(.hrn-l,.hrn-feliz) input.hr-chave');
  var NOME = { natal: 'Tema de Natal', anonovo: 'Tema de Ano Novo' };
  // logo da HR Smart dentro do arquivo: aparece sem internet e também no Pedido Certo do Windows
  var MARCA = 'data:image/webp;base64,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';
  var x = function (s) { return String(s || '').replace(/[<>&"]/g, ''); };
  function semLogo(o) { var c = /^#[0-9a-f]{6}$/i.test(o.cor || '') ? o.cor : '#3a4390'; return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="' + c + '"/><text x="48" y="63" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="42" fill="#fff">' + (x(o.nome).trim()[0] || '').toUpperCase() + '</text></svg>'); }
  window.hrNatalChave = function (C) {
    if (!document.getElementById('hrnLCss')) { var st = document.createElement('style'); st.id = 'hrnLCss'; st.textContent = css; document.head.appendChild(st); }
    var feito = '', vendo = 0, aberto = false, saindo = null;
    var leAno = function () { return C.leAno ? C.leAno() : undefined; }, dados = function () { return { natal: C.le() === true, anonovo: leAno() === true }; };
    var opc = function (onde) { var o = C.opc() || {}; return { nome: o.nome || '', cor: o.cor || (onde === 'site' ? '#f2f2f2' : '#7d8796'), logo: o.logo || semLogo(o), onde: onde }; };
    function aplica() {
      if (vendo) return; var onde = C.onde ? C.onde() : 'painel', q = dados(), t = hrNatal.tema(q), k = t ? t + '|' + onde + '|' + JSON.stringify(C.opc()) : ''; if (k === feito) return; feito = k;
      hrNatal.mostra(q, opc(onde)); if (onde !== 'site') { var c = document.getElementById('hrnCartao'); if (c) c.remove(); }
    }
    function chave(q, on) { return '<input type="checkbox" class="hr-chave" data-hrn-sw="' + q + '" aria-label="' + NOME[q] + '"' + (on ? ' checked' : '') + '>'; }
    function item(q, on, texto) { return '<label class="hr-chave-l hrn-l"><span><b>' + NOME[q] + '</b><small>' + texto + '</small><button type="button" data-hrn-ver="' + q + '">Ver como fica</button></span>' + chave(q, on) + '</label>'; }
    function linha() {
      return '<details class="hrn-datas"' + (aberto ? ' open' : '') + '><summary><span>Datas comemorativas</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary><div>' +
        item('natal', C.le() === true, C.texto || 'Luzinhas no alto e a logo desejando "Feliz aniversário, Jesus!"') +
        (C.leAno ? item('anonovo', leAno() === true, 'Estrelas e fogos na cor da sua marca. Aparece de 26 de dezembro a 20 de janeiro e sai sozinho. Ao ligar, o de Natal sai.') : '') + '</div></details>';
    }
    async function grava(q, on) {
      try { await C.salva(on, q); } catch (e) { marca(q, !on); if (C.avisa) C.avisa('Não salvou: ' + (e.code || e.message || e), 'erro'); return; }
      // um tema por vez: ligar o Ano Novo tira o Natal, e o contrário (decisão do Hangel, 28/12/2026)
      var outro = q === 'natal' ? 'anonovo' : 'natal', tirou = on && dados()[outro];
      if (tirou) { try { await C.salva(false, outro); marca(outro, false); } catch (e) { tirou = false; console.warn('tema', e); } }
      vendo = 0; marca(q, on); aplica(); if (C.avisa) C.avisa(NOME[q] + (on ? ' ligado' : ' desligado') + (tirou ? '. O de ' + (outro === 'natal' ? 'Natal' : 'Ano Novo') + ' saiu' : ''), 'ok');
    }
    function marca(q, on) { document.querySelectorAll('[data-hrn-sw="' + q + '"]').forEach(function (e) { e.checked = on; }); }
    document.addEventListener('toggle', function (e) { if (e.target.matches && e.target.matches('.hrn-datas') && e.target.isConnected) aberto = e.target.open; }, true);
    document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-hrn-sw]')) { e.stopPropagation(); grava(e.target.dataset.hrnSw, e.target.checked); } }, true);
    document.addEventListener('click', function (e) {
      var v = e.target.closest && e.target.closest('[data-hrn-ver]'); if (!v) return; e.preventDefault(); e.stopPropagation();
      clearTimeout(vendo); hrNatal.preview(Object.assign(opc('site'), { tema: v.dataset.hrnVer === 'anonovo' ? 'ano' : 'natal' }));
      vendo = setTimeout(function () { vendo = 0; feito = '-'; aplica(); }, 9000);
    }, true);

    /* ---- primeiro dia de janeiro em que o dono entra ---- */
    var pede = /[?&]anonovo\b/.test(location.search), CH = 'hrAnoSaudou';
    function saudou() { try { return localStorage.getItem(CH) === String(hrNatal.ano()); } catch (e) { return true; } }
    function ocupado() {
      if (document.hidden || (window.HRAviso && HRAviso.espera && HRAviso.espera()) || (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) return true;
      return [].some.call(document.querySelectorAll('#abertura,.boot,#hrt,#tour,#hrnCartao,.nov-fundo,.modal,.modal-fundo,#modal.on,#folha,[role=dialog],[aria-modal=true],dialog[open]'), function (e) { return e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; });
    }
    function saudacao() {
      var o = opc('painel'), ano = hrNatal.ano(), f = document.createElement('div'), antes = document.activeElement; f.className = 'hrn-feliz';
      f.innerHTML = '<div role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="hrnFelizT"><img src="' + MARCA + '" alt="HR Smart" width="60" height="60"><h2 id="hrnFelizT">Feliz ' + ano + '!</h2><p>' +
        (o.nome ? x(o.nome) + ', obrigado' : 'Obrigado') + ' por caminhar com a gente. A HR Smart deseja a você, à sua família e à sua equipe um ano de saúde, paz e muito trabalho bom.</p>' +
        (C.leAno ? '<label class="hr-chave-l"><span><b>Tema de Ano Novo</b><small>Estrelas e fogos na cor da sua marca</small></span>' + chave('anonovo', leAno() === true) + '</label><small class="hrn-onde">Depois, fica no fim dos ajustes, em Datas comemorativas.</small>' : '') + '<button type="button">Feliz Ano Novo!</button></div>';
      function fecha() { if (saindo) return; saindo = 1; try { localStorage.setItem(CH, String(ano)); } catch (e) { /* */ } document.removeEventListener('keydown', tecla, true); f.classList.remove('on'); setTimeout(function () { f.remove(); if (antes && antes.isConnected) antes.focus(); }, 260); }
      function tecla(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return fecha(); }
        if (e.key === 'Tab') { var l = f.querySelectorAll('input,button'), i = [].indexOf.call(l, document.activeElement); e.preventDefault(); l[i < 0 ? (e.shiftKey ? l.length - 1 : 0) : (i + (e.shiftKey ? l.length - 1 : 1)) % l.length].focus(); }
        else if (e.key !== 'Enter' && e.key !== ' ') e.stopPropagation();
      }
      f.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === f || e.target.closest('button')) fecha(); });
      document.addEventListener('keydown', tecla, true); document.body.appendChild(f); void f.offsetWidth; f.classList.add('on'); f.firstChild.focus({ preventScroll: true });
    }
    if (C.dono && (pede || (!C.demo && new Date().getMonth() === 0 && hrNatal.epocaAno() && !saudou()))) {
      var livre = 0, rel = setInterval(function () { // duas olhadas seguidas com a tela livre: não entra no meio de nada
        var ok = false; try { ok = !!C.dono() && !ocupado(); } catch (e) { /* ainda abrindo */ }
        livre = ok ? livre + 1 : 0; if (livre >= 2) { clearInterval(rel); if (pede || !saudou()) saudacao(); }
      }, 1000);
    }
    return { aplica: aplica, linha: linha };
  };
})();
