/* Varredura de contraste (Padrão visual HR): cole no console ou rode com Playwright (page.evaluate).
   Lista todo texto visível com contraste menor que 3:1 contra o fundo dele (texto escondido/apagado).
   Rodar no tema claro E no escuro (Playwright: color_scheme='dark'), rolando a página antes. Resultado vazio = aprovado. */
(() => {
  const lum = c => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r,g,b] = m.slice(0,3).map(v => { v = +v / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126*r + .7152*g + .0722*b; };
  const alfa = c => { const m = c.match(/[\d.]+/g); return m && m.length > 3 ? +m[3] : 1; };
  const fundo = el => { for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage) && !/text/.test(cs.webkitBackgroundClip||cs.backgroundClip)) return 'grad'; if (alfa(cs.backgroundColor) > .5) return cs.backgroundColor; } return getComputedStyle(document.body).backgroundColor; };
  const out = new Map();
  document.querySelectorAll('body *').forEach(el => {
    if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;
    const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(' ').trim();
    if (!txt) return;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < .2) return;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    let cor = cs.webkitTextFillColor && alfa(cs.webkitTextFillColor) > 0 ? cs.webkitTextFillColor : cs.color;
    if (alfa(cor) === 0) return; // texto com gradiente: ignora
    const f = fundo(el); if (f === 'grad') return;
    const a = lum(cor), b = lum(f); if (a == null || b == null) return;
    const ct = (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
    if (ct < 3) { const k = el.tagName.toLowerCase() + '.' + String(el.className).trim().split(/\s+/).slice(0,2).join('.'); if (!out.has(k)) out.set(k, txt.slice(0,30) + ' [' + ct.toFixed(1) + ']'); }
  });
  return [...out].map(([k,v]) => k + ' → ' + v).join('\n');
})()
