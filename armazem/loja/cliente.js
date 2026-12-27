/* Armazém da Grife · lembra o cliente neste aparelho
   O cliente preenche nome, WhatsApp e endereço uma vez (no pedido ou na avaliação).
   Nas próximas visitas o site reconhece: dá boas-vindas pelo nome e já deixa tudo preenchido.
   Os dados ficam só neste aparelho (localStorage); "Não é você?" apaga. */
(() => {
  const K = 'bc_cliente';
  const ld = () => { try { return JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { return null; } };
  const sv = v => { try { localStorage.setItem(K, JSON.stringify(v)); } catch (e) {} };
  const del = () => { try { localStorage.removeItem(K); } catch (e) {} };
  const $ = id => document.getElementById(id);
  const primeiro = n => String(n || '').trim().split(/\s+/)[0] || '';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // aproveita quem já tinha feito o cadastro antigo do site (aniversário)
  if (!ld()) {
    try {
      const old = JSON.parse(localStorage.getItem('le_cadastro') || 'null');
      if (old && old.nome) sv({ nome: old.nome, tel: old.telefone || '', end: old.endereco || '' });
    } catch (e) {}
  }

  const css = document.createElement('style');
  css.textContent = `
  .bc-ola{position:fixed;left:50%;top:14px;transform:translate(-50%,-140%);z-index:9999;background:#151515;color:#dddddd;border:1px solid #9d9d9d;border-radius:999px;padding:10px 18px;font:600 14px/1.2 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:transform .45s cubic-bezier(.2,.9,.3,1.2);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
  .bc-ola.on{transform:translate(-50%,0)}
  .bc-me[hidden]{display:none!important}.bc-me{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#f3f3f3;border:1px solid #dcdcdc;border-radius:12px;padding:10px 12px;margin:0 0 12px;font-size:13.5px;color:#2b2b2b}
  .bc-me b{font-weight:700}
  .bc-me button{background:none;border:0;color:#707070;text-decoration:underline;font-size:12.5px;cursor:pointer;padding:0}
  .bc-lembrar{display:flex;gap:8px;align-items:flex-start;font-size:13px;color:#555;margin:8px 0}
  .bc-lembrar input{margin-top:2px}
  #checkout .bc-me button{all:unset;color:#707070;text-decoration:underline;font-size:12.5px;cursor:pointer;white-space:nowrap}
  #checkout label.bc-lembrar{display:flex!important;flex-direction:row!important;align-items:flex-start!important;gap:8px!important;font-size:13px!important;color:#555!important;margin:6px 0 10px!important}
  #checkout label.bc-lembrar input{width:auto!important;height:auto!important;flex:0 0 auto!important;margin:2px 0 0!important}
  @media(prefers-reduced-motion:reduce){.bc-ola{transition:none}}`;
  document.head.appendChild(css);

  function preenche(me) {
    const s = (id, v) => { const el = $(id); if (el && v && !el.value) el.value = v; };
    s('customerName', me.nome); s('customerPhone', me.tel); s('customerAddress', me.end);
    const ok = $('privacyOk'); if (ok && me.nome && me.tel) ok.checked = true;
  }
  function limpaCampos() {
    ['customerName', 'customerPhone', 'customerAddress'].forEach(id => { const el = $(id); if (el) el.value = ''; });
    const ok = $('privacyOk'); if (ok) ok.checked = false;
  }

  // caixinha no pedido: "Comprando como Fulano · Não é você?" + "Lembrar meus dados"
  function montaCheckout() {
    const f = $('checkout'); if (!f || f.dataset.bcMe) return; f.dataset.bcMe = '1';
    const me = ld();
    const box = document.createElement('div'); box.className = 'bc-me'; box.hidden = !(me && me.nome);
    box.innerHTML = `<span>Comprando como <b class="bc-me-n">${me && me.nome ? esc(me.nome) : ''}</b></span><button type="button">Não é você?</button>`;
    const h3 = f.querySelector('h3'); (h3 ? h3.after(box) : f.prepend(box));
    box.querySelector('button').onclick = () => { del(); limpaCampos(); box.hidden = true; const n = $('customerName'); n && n.focus(); };
    const lem = document.createElement('label'); lem.className = 'bc-lembrar';
    lem.innerHTML = '<input type="checkbox" id="bcLembrar" checked><span>Lembrar meus dados neste aparelho para as próximas compras</span>';
    const priv = $('privacyOk'); (priv && priv.closest('label') ? priv.closest('label').after(lem) : f.appendChild(lem));
    if (me) preenche(me);
    // salva quando o pedido é enviado
    f.addEventListener('submit', () => {
      const nome = ($('customerName') || {}).value || '', tel = ($('customerPhone') || {}).value || '', end = ($('customerAddress') || {}).value || '';
      if (!$('bcLembrar').checked) { del(); return; }
      if (nome.trim().length >= 2 && tel.replace(/\D/g, '').length >= 10) {
        sv({ nome: nome.trim(), tel: tel.trim(), end: end.trim() });
        box.querySelector('.bc-me-n').textContent = nome.trim(); box.hidden = false;
      }
    }, true);
  }

  // avaliação: já coloca o nome; e se o cliente escrever o nome lá, guarda
  function olhaAvaliacao() {
    const n = $('rvName'); if (!n || n.dataset.bcMe) return; n.dataset.bcMe = '1';
    const me = ld(); if (me && me.nome && !n.value) n.value = me.nome;
    n.addEventListener('change', () => { const v = n.value.trim(); if (v.length >= 2) { const m = ld() || {}; if (!m.nome) sv({ ...m, nome: v, tel: m.tel || '', end: m.end || '' }); } });
  }

  function boasVindas() {
    const me = ld(); if (!me || !me.nome) return;
    try { if (sessionStorage.getItem('bc_ola')) return; sessionStorage.setItem('bc_ola', '1'); } catch (e) {}
    const d = document.createElement('div'); d.className = 'bc-ola'; d.setAttribute('role', 'status');
    d.textContent = `Bem-vindo de volta, ${primeiro(me.nome)}! 👋`;
    document.body.appendChild(d);
    setTimeout(() => d.classList.add('on'), 1600);
    setTimeout(() => d.classList.remove('on'), 5600);
    setTimeout(() => d.remove(), 6400);
  }

  function tudo() { montaCheckout(); olhaAvaliacao(); const me = ld(); if (me) preenche(me); }
  const go = () => {
    tudo(); boasVindas();
    let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { montaCheckout(); olhaAvaliacao(); }, 150); })
      .observe(document.body, { childList: true, subtree: true });
    // ao abrir a sacola, completa o que estiver vazio
    document.addEventListener('click', e => { if (e.target.closest('[id*=art],[class*=sacola],[aria-label*=acola]')) setTimeout(() => { const me = ld(); if (me) preenche(me); }, 200); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
