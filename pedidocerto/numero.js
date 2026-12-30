/* Comanda pelo número (função 'comnum', em Configurações › Funções do sistema): teclado para achar mesa ou comanda e abrir comanda avulsa, sem mesa.
   A comanda mora em S.mesas com cmd:1 e n = 1000 + número: pedido, conta, cozinha, pagamento e fechamento são os mesmos da mesa.
   Fechada, fica guardada como livre e não aparece. Desligar esconde o teclado; comanda aberta continua na tela até ser paga. */
(function () {
  'use strict';
  const B = 1000, liga = () => modOn('comnum'), curto = m => m.teste ? 'T' : m.cmd ? m.n - B : m.n;
  const vis = () => S.mesas.filter(m => !m.cmd || m.status !== 'livre'), abertas = () => S.mesas.filter(m => m.cmd && m.status !== 'livre').sort((a, b) => a.n - b.n);
  const nome = m => m.cmd && m.nc ? ` <span class="nu-nm">${esc(m.nc)}</span>` : '';
  let v = '';

  function vai(n) {
    const m = mesaByN(n); closeModal(); if (!m || m.status === 'livre') return render();
    if (ui.view === 'garcom') { ui.gar.lancando = false; ui.gar.fil = ''; ui.gar.quem = ''; ui.gar.mesa = n; render(); setTimeout(() => { const p = document.querySelector('#gpainel .gpn'); if (p) p.scrollIntoView({ block: 'start' }); }, 60); }
    else { ui.cx.sel = 'm' + n; ui.cx.aba = 'contas'; ui.cx.quem = ''; render(); }
  }
  function abre(n) {   // n: número interno (mesa) ou B + número (comanda)
    if (trava('nu' + n, 600)) return; const nc = (($('#nuNome') || {}).value || '').trim().slice(0, 20); let m = mesaByN(n);
    if (!m) { if (!liga() || !(n > B && n < B + 1000)) return; m = { n, cmd: 1, codigo: novoCodigo(), status: 'livre', abertaEm: 0, garcom: '', serv: true }; S.mesas.push(m); }
    if (m.status !== 'livre') { toast(nomeMesa(m) + ' já foi aberta'); return vai(n); }   // outro garçom abriu enquanto esta janela estava na tela
    if (m.cmd) { if (nc) m.nc = nc; else delete m.nc; } if (ui.view !== 'garcom') ui.gar.user = '';
    abrirMesa(n); vai(n); toast(nomeMesa(m) + ' aberta');
  }
  function linha(m) {
    const ct = conta(m), min = m.abertaEm ? Math.floor((now() - m.abertaEm) / 6e4) : 0;
    return `<button class="nu-l" onclick="PCNumero.vai(${m.n})"><span><b>${esc(nomeMesa(m))}${nome(m)}</b><small>${min < 1 ? 'aberta agora' : 'aberta há ' + min + ' min'}</small></span><span class="nu-v">${brl(ct.resta)}</span></button>`;
  }
  function pinta() {
    const d = $('#nuV'), r = $('#nuR'); if (!d || !r) return; d.textContent = v || 'Digite o número'; d.classList.toggle('vazio', !v);
    if (!v) { const l = abertas(); r.innerHTML = l.length ? `<p class="mut small">Comandas abertas</p><div class="nu-ab">${l.map(m => `<button class="chip" onclick="PCNumero.vai(${m.n})">${curto(m)}${nome(m)}</button>`).join('')}</div>` : '<p class="mut small">Nenhuma comanda aberta. Digite o número para abrir uma.</p>'; return; }
    const k = +v, me = S.mesas.find(m => m.n === k && !m.cmd && !m.teste), co = mesaByN(B + k), a = [], livres = [];
    if (co && co.status !== 'livre') a.push(linha(co)); if (me) me.status !== 'livre' ? a.push(linha(me)) : livres.push(`<button class="btn" onclick="PCNumero.abre(${k})">Abrir a mesa ${k}</button>`);
    const nova = k > 0 && !(co && co.status !== 'livre');
    r.innerHTML = a.join('') + (nova ? `<label class="f" for="nuNome">Comanda ${k} está livre. Nome de quem vai usar (opcional)</label><input id="nuNome" maxlength="20" autocomplete="off"><button class="btn ${a.length ? '' : 'acc hr-bt3d'} nu-go" onclick="PCNumero.abre(${B + k})">Abrir comanda ${k}</button>` : '') + livres.join('');
  }
  function tecla(t) { if (t === 'x') v = v.slice(0, -1); else if (t === 'c') v = ''; else if (v.length < 3 && (v || t !== '0')) v += t; pinta(); }
  function abrir() {
    if (!liga()) return; v = '';
    modal(`<div id="nuBox"><h3>Achar pelo número</h3><div id="nuV" class="nu-v0" role="status" aria-live="polite"></div><div id="nuR"></div><div class="nu-t">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'c', '0', 'x'].map(t => `<button class="btn" onclick="PCNumero.tecla('${t}')">${t === 'c' ? 'Limpar' : t === 'x' ? 'Apagar' : t}</button>`).join('')}</div></div>`); pinta();
  }
  addEventListener('keydown', e => {   // teclado do notebook
    if (!$('#nuBox') || e.ctrlKey || e.metaKey || e.altKey) return; const campo = e.target.id === 'nuNome';
    if (e.key === 'Enter' && !e.target.closest('#nuR button, #mbox .x')) { const b = document.querySelector(campo ? '#nuR .nu-go' : '#nuR .nu-l,#nuR .nu-go'); if (v && b) { e.preventDefault(); b.click(); } return; }
    if (campo) return; if (/^\d$/.test(e.key)) tecla(e.key); else if (e.key === 'Backspace') { e.preventDefault(); tecla('x'); }
  });
  window.PCNumero = { liga, curto, vis, abertas, nome, vai, abre, tecla, abrir, botao: c => liga() ? `<button class="btn ${c || ''}" onclick="PCNumero.abrir()">Achar pelo número</button>` : '' };
})();
