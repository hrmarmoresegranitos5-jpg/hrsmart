/* natal-chave.js — a chave do Tema de Natal igual em todos os sistemas (Padrão HR 58). Carregar depois de natal.js e de kit/chave/chave.css.
   const N = hrNatalChave({ le: () => true|false|undefined, opc: () => ({ nome, logo, cor }), salva: async liga => {}, onde: () => 'site'|'painel', avisa: (texto, tipo) => {} })
   N.linha()    → HTML da linha com a chave (Ajustes)
   N.pergunta() → a mesma linha no início, só em dezembro até 6/jan e enquanto o dono não escolheu
   N.aplica()   → liga ou desliga as luzinhas; pode chamar sempre, só mexe quando muda */
(function () {
  if (window.hrNatalChave) return;
  var css = '.hrn-l{border:1px solid rgba(127,127,127,.3);border-radius:14px;padding:9px 14px;margin:0 0 14px;text-align:left}.hrn-l>span{flex:1;min-width:0}.hrn-l b{display:block;font-size:15px}.hrn-l small{display:block;opacity:.8;font-size:13px;line-height:1.35;margin-top:2px;font-weight:400}' +
    '.hrn-l button{all:unset;cursor:pointer;text-decoration:underline;font-size:13px;padding:8px 14px 6px 0;font-weight:600}.hrn-l button:focus-visible{outline:2px solid currentColor}' +
    '.hrn-l input.hr-chave{width:52px!important;height:30px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:999px!important}.hrn-l input.hr-chave:checked{background:#18c90f!important}' +
    '.hrn-l input.hr-chave{box-sizing:border-box!important;border-width:2.5px!important}.hrn-l input.hr-chave::after{box-sizing:border-box!important;width:23px!important;height:23px!important;top:1px!important;left:1px!important;margin:0!important;border:0!important}.hrn-l input.hr-chave::before{content:none!important}' +
    '#hrnCartao button{display:block;text-align:center;padding:0 16px}';
  var x = function (s) { return String(s || '').replace(/[<>&"]/g, ''); };
  function semLogo(o) { var c = /^#[0-9a-f]{6}$/i.test(o.cor || '') ? o.cor : '#3a4390'; return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="' + c + '"/><text x="48" y="63" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="42" fill="#fff">' + (x(o.nome).trim()[0] || '').toUpperCase() + '</text></svg>'); }
  window.hrNatalChave = function (C) {
    if (!document.getElementById('hrnLCss')) { var st = document.createElement('style'); st.id = 'hrnLCss'; st.textContent = css; document.head.appendChild(st); }
    var feito = 'false', vendo = 0;
    var opc = function (onde) { var o = C.opc() || {}; return { nome: o.nome || '', cor: o.cor || '#f2f2f2', logo: o.logo || semLogo(o), onde: onde }; };
    function aplica() { if (vendo) return; var on = C.le() === true, onde = C.onde ? C.onde() : 'painel', k = on ? onde + '|' + JSON.stringify(C.opc()) : 'false'; if (k === feito) return; feito = k; hrNatal.aplica(on, opc(onde)); if (onde !== 'site') { var c = document.getElementById('hrnCartao'); if (c) c.remove(); } }
    function linha(inicio) { return '<label class="hr-chave-l hrn-l"><span><b>Tema de Natal</b><small>' + (C.texto || 'Luzinhas no alto e a logo desejando "Feliz aniversário, Jesus!"') + '</small><button type="button" data-hrn-ver>Ver como fica</button>' + (inicio ? '<button type="button" data-hrn-nao>Agora não</button>' : '') + '</span><input type="checkbox" class="hr-chave" data-hrn-sw aria-label="Tema de Natal"' + (C.le() === true ? ' checked' : '') + '></label>'; }
    async function grava(on, el) {
      try { await C.salva(on); } catch (e) { if (el) el.checked = !on; if (C.avisa) C.avisa('Não salvou: ' + (e.code || e.message || e), 'erro'); return; }
      vendo = 0; aplica(); if (C.avisa) C.avisa(on ? 'Tema de Natal ligado' : 'Tema de Natal desligado', 'ok');
    }
    document.addEventListener('change', function (e) { if (e.target.matches && e.target.matches('[data-hrn-sw]')) { e.stopPropagation(); grava(e.target.checked, e.target); } }, true);
    document.addEventListener('click', function (e) {
      var v = e.target.closest && e.target.closest('[data-hrn-ver],[data-hrn-nao]'); if (!v) return; e.preventDefault(); e.stopPropagation();
      if (v.hasAttribute('data-hrn-nao')) return grava(false);
      clearTimeout(vendo); hrNatal.preview(opc('site')); vendo = setTimeout(function () { vendo = 0; feito = ''; if (C.le() !== true) { hrNatal.aplica(false); feito = 'false'; } else aplica(); }, 9000);
    }, true);
    return { aplica: aplica, linha: function () { return linha(false); }, pergunta: function () { return C.le() === undefined && hrNatal.epoca() ? linha(true) : ''; } };
  };
})();
