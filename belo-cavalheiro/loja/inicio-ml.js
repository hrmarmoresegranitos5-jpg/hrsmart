/* inicio-ml.js — início mais enxuto (busca no topo, sem faixa correndo) + galeria estilo Mercado Livre */
(function () {
  const $ = s => document.querySelector(s);
  const desk = () => matchMedia('(min-width:900px)').matches;

  // Início: cabeçalho com a busca vai para o topo; estrelas e horário numa linha só
  function arrumaInicio() {
    const h = $('.store-header'), topo = $('.topo-preto');
    if (h && topo && h.compareDocumentPosition(topo) & Node.DOCUMENT_POSITION_PRECEDING) topo.before(h);
    const r = $('.rating-bar'), st = $('.strip');
    if (r && st && !r.closest('.bc-info')) {
      const box = document.createElement('div'); box.className = 'bc-info';
      r.before(box); box.append(r, st);
    }
    document.querySelectorAll('.bc-tick').forEach(e => e.remove());
    // busca embaixo, depois do versículo
    const busca = $('.header-search-wrap'), verso = $('.bc-verse');
    if (busca && verso && !busca.closest('.ml-busca')) {
      const box = document.createElement('div'); box.className = 'ml-busca';
      verso.after(box); box.append(busca);
    }
  }

  // Galeria: bolinhas no celular, miniatura ao passar o mouse e zoom no computador
  function pontos(media) {
    const track = media.querySelector('.g-track'); if (!track) return;
    const n = track.children.length;
    let d = media.parentElement.querySelector('.ml-dots');
    if (n < 2) { d && d.remove(); return; }
    if (!d || d.childElementCount !== n) {
      d && d.remove(); d = document.createElement('div'); d.className = 'ml-dots';
      d.innerHTML = '<i></i>'.repeat(n); media.after(d);
    }
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    [...d.children].forEach((x, k) => x.classList.toggle('on', k === i));
    if (!track._mlDots) { track._mlDots = 1; track.addEventListener('scroll', () => pontos(media), { passive: true }); }
  }
  function zoom(media) {
    if (media._mlZoom) return; media._mlZoom = 1;
    media.addEventListener('mousemove', e => {
      if (!desk()) return;
      const img = [...media.querySelectorAll('.g-slide img')].find(im => { const r = im.getBoundingClientRect(); return r.left < e.clientX && r.right > e.clientX; });
      if (!img) return;
      const r = img.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      media.classList.add('ml-zoom');
    });
    media.addEventListener('mouseleave', () => media.classList.remove('ml-zoom'));
  }
  function galeria() {
    const media = $('#detailMainMedia'); if (!media) return;
    pontos(media); // zoom ao passar o mouse desligado: parecia foto cortada. Clicar abre a foto inteira em tela cheia.
  }
  document.addEventListener('mouseover', e => {
    const t = e.target.closest && e.target.closest('.detail-thumb');
    if (t && desk() && !t.classList.contains('active')) t.click();
  });

  // Tela cheia: miniaturas embaixo (computador)
  function viewer() {
    const v = $('#imageViewer'); if (!v || !v.classList.contains('open')) return;
    const imgs = [...v.querySelectorAll('.v-slide img')]; if (imgs.length < 2) return;
    let box = v.querySelector('.ml-vthumbs');
    if (!box || box.childElementCount !== imgs.length) {
      box && box.remove(); box = document.createElement('div'); box.className = 'ml-vthumbs';
      box.innerHTML = imgs.map((im, i) => `<button type="button" data-i="${i}"><img src="${im.src}" alt=""></button>`).join('');
      v.append(box);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        const alvo = +b.dataset.i;
        for (let k = 0; k < imgs.length; k++) {
          const atual = (parseInt(($('#viewerCounter')?.textContent || '1'), 10) || 1) - 1;
          if (atual === alvo) break;
          (atual < alvo ? $('#viewerNext') : $('#viewerPrev'))?.click();
        }
        setTimeout(viewer, 50);
      });
    }
    const atual = (parseInt(($('#viewerCounter')?.textContent || '1'), 10) || 1) - 1;
    [...box.children].forEach((b, k) => b.classList.toggle('on', k === atual));
  }

  let pend = 0;
  const obs = new MutationObserver(() => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; arrumaInicio(); galeria(); viewer(); }); });
  const start = () => { arrumaInicio(); obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
