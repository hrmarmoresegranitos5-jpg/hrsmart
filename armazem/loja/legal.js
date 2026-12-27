/* Padrão HR Smart (LGPD/CDC): versão da política, links legais no rodapé e aviso de armazenamento na 1ª visita. */
window.BC_POLITICA_VERSAO = '2026-12-15';
(function () {
  if (!document.getElementById('productModal')) return; // só na página da loja
  var C = window.STORE_CONFIG || {}, L = C.legal || {};
  var f = document.querySelector('footer');
  if (f && !f.querySelector('.legal-links')) {
    var id = document.createElement('p'); id.className = 'legal-id';
    var pinta = function () { var W = window.BC_LEGAL || {}; id.textContent = [W.razaoSocial || L.razaoSocial || C.name, W.documento || L.documento].filter(Boolean).join(' · CNPJ/CPF '); };
    pinta(); window.addEventListener('bc-legal', pinta);
    var nav = document.createElement('p'); nav.className = 'legal-links';
    nav.innerHTML = '<a href="./privacidade.html#privacidade">Privacidade</a> <a href="./privacidade.html#termos">Termos de uso</a> <a href="./privacidade.html#trocas">Trocas e devoluções</a>';
    f.appendChild(id); f.appendChild(nav);
  }
  // Padrão visual HR: botões flutuantes (som, música, voltar ao topo) saem da frente quando o rodapé aparece
  if (f && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { document.body.classList.toggle('no-rodape', es[0].isIntersecting); }, { rootMargin: '0px 0px -60px 0px' }).observe(f);
  var K = 'bc-aviso-dados';
  try { if (localStorage.getItem(K)) return; } catch (e) { return; }
  var b = document.createElement('div'); b.className = 'aviso-dados'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Aviso sobre dados');
  b.innerHTML = '<p>Este site guarda no seu aparelho a sacola e as suas preferências, para a loja funcionar. Não usamos propaganda nem rastreamento. <a href="./privacidade.html#privacidade">Saiba mais</a></p><button type="button">Entendi</button>';
  b.querySelector('button').onclick = function () { try { localStorage.setItem(K, window.BC_POLITICA_VERSAO); } catch (e) {} b.remove(); };
  document.body.appendChild(b);
})();
