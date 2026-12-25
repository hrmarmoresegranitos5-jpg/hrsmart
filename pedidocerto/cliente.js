/* Cliente lembrada (Padrão HR 64): ela escreve nome e WhatsApp uma vez; depois o site mostra "Marcando como Joana · Trocar".
   Fica só no aparelho dela (localStorage). A loja só recebe quando ela confirma o pedido.
   HRCliente.liga({ nome, tel, texto })  depois de desenhar o formulário: preenche, esconde os campos e põe o cartão
   HRCliente.guarda({ nome, tel, bairro, rua, ref, cidade })  só depois que o pedido deu certo
   HRCliente.le() / esquece()   HRCliente.demo = true nas demonstrações: não mistura com o nome de verdade
   Mesmo endereço (hrsmart.app.br) = vale para todos os sites; domínio próprio da loja guarda o dele. */
(function () {
  var K = 'hr_cliente', VELHAS = ['bb_cliente', 'unhas_eu', 'hr_site_cli'], ANO = 365 * 864e5, aberto = false, CAMPOS = ['nome', 'tel', 'bairro', 'rua', 'ref', 'cidade'];
  var dig = function (t) { var n = String(t || '').replace(/\D/g, ''); return n.length > 11 && n.slice(0, 2) === '55' ? n.slice(2) : n; };
  var json = function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  var tira = function (k) { try { localStorage.removeItem(k); } catch (e) { /* sem armazenamento */ } };
  var chave = function () { return HRCliente.demo ? K + '_demo' : K; };
  function poe(x) { try { localStorage.setItem(chave(), JSON.stringify(x)); } catch (e) { /* sem armazenamento: só não lembra */ } }
  function limpo(d) { var x = {}; CAMPOS.forEach(function (c) { var v = c === 'tel' ? dig(d[c]) : String(d[c] == null ? '' : d[c]).trim().replace(/\s+/g, ' ').slice(0, 120); if (v) x[c] = v; }); return x; }
  function le() {
    var x = json(chave());
    if (!x && !HRCliente.demo) for (var i = 0; i < VELHAS.length; i++) { var v = json(VELHAS[i]); if (v && v.nome) { x = limpo(v); x.em = Date.now(); poe(x); break; } } // quem já tinha escrito antes não escreve de novo
    if (x && Date.now() - (x.em || 0) > ANO) { esquece(); return {}; }
    return x && typeof x === 'object' ? x : {};
  }
  function guarda(d) { var x = Object.assign({}, le(), limpo(d || {})); x.em = Date.now(); poe(x); aberto = false; return x; }
  function esquece() { tira(chave()); if (!HRCliente.demo) VELHAS.forEach(tira); }
  var vale = function (nome, tel) { var n = dig(tel); return String(nome || '').trim().length > 2 && (n.length === 10 || n.length === 11); };
  var bonito = function (t) { var n = dig(t); return n.length < 10 ? n : '(' + n.slice(0, 2) + ') ' + (n.length === 11 ? n[2] + ' ' + n.slice(3, 7) : n.slice(2, 6)) + '-' + n.slice(-4); };
  function estilo() {
    if (document.getElementById('hrc-css')) return; var s = document.createElement('style'); s.id = 'hrc-css';
    s.textContent = '.hrc{display:flex;align-items:center;justify-content:space-between;gap:12px;box-sizing:border-box;width:100%;margin:0 0 14px;padding:12px 8px 12px 16px;border-radius:16px;border:1px solid color-mix(in srgb,currentColor 18%,transparent);background:color-mix(in srgb,currentColor 3%,transparent);text-align:left}' +
      '.hrc>span{min-width:0;display:grid;gap:2px}.hrc small{font-size:13px;line-height:1.35;opacity:.82}.hrc b{font-size:17px;line-height:1.3;overflow-wrap:anywhere}' +
      '.hrc button,.hrc-ap{all:unset;box-sizing:border-box;flex:none;min-height:48px;padding:0 12px;display:inline-flex;align-items:center;cursor:pointer;font:inherit;font-size:15px;font-weight:600;color:inherit;text-decoration:underline;text-underline-offset:4px;border-radius:12px}' +
      '.hrc-ap{padding:0;font-size:14px;font-weight:500;margin:0 0 10px}.hrc button:focus-visible,.hrc-ap:focus-visible{outline:2px solid currentColor;outline-offset:1px}.hrc-some{display:none!important}';
    document.head.appendChild(s);
  }
  function blocos(el) { var c = el.closest('label,.campo,.fld'); if (c) return [c]; var a = el.previousElementSibling; return a && a.tagName === 'LABEL' ? [a, el] : [el]; }
  function escreve(el, v) { if (!v || el.value.trim()) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); }
  function liga(o) {
    var n = o.nome, t = o.tel; if (!n || !t || n._hrc) return false; var x = le(); if (!x.nome && !x.tel) return false; n._hrc = 1; estilo();
    escreve(n, x.nome); escreve(t, bonito(x.tel)); if (!vale(n.value, t.value)) return false;
    var bl = blocos(n).concat(blocos(t)), pos = bl[0], ap = document.createElement('button'), c = document.createElement('div');
    ap.type = 'button'; ap.className = 'hrc-ap'; ap.textContent = 'Apagar meus dados deste aparelho'; bl[bl.length - 1].after(ap);
    ap.onclick = function () { esquece(); [n, t].forEach(function (e) { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); }); if (o.aoApagar) o.aoApagar(); ap.remove(); n.focus(); };
    c.className = 'hrc'; c.innerHTML = '<span><small></small><b></b><small></small></span><button type="button">Trocar</button>';
    var p = c.firstChild.children; p[0].textContent = o.texto || 'Marcando como'; p[1].textContent = n.value.trim(); p[2].textContent = 'WhatsApp com final ' + dig(t.value).slice(-4);
    c.lastChild.setAttribute('aria-label', 'Trocar nome e WhatsApp'); pos.before(c);
    var mostra = function (campos) { aberto = campos; c.classList.toggle('hrc-some', campos); ap.classList.toggle('hrc-some', !campos); bl.forEach(function (e) { e.classList.toggle('hrc-some', !campos); }); };
    c.lastChild.onclick = function () { mostra(true); n.focus(); }; mostra(aberto); return true;
  }
  window.HRCliente = { demo: false, le: le, guarda: guarda, esquece: esquece, liga: liga, bonito: bonito };
})();
