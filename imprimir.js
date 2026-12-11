/* imprimir.js — imprime sem abrir janela nova (cupom, carnê, recibo, fechamento, etiquetas).
   Com o atalho do painel configurado com --kiosk-printing, sai direto na impressora padrão, sem a tela de impressão. */
export function imprimeHtml(html) {
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none';
  document.body.appendChild(f);
  const d = f.contentWindow.document;
  d.open(); d.write(html.replace(/<script>[\s\S]*?<\/script>/g, '')); d.close();
  const vai = () => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { console.error(e); } setTimeout(() => f.remove(), 60000); };
  const imgs = [...d.images];
  if (imgs.length) Promise.all(imgs.map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))).then(() => setTimeout(vai, 80));
  else setTimeout(vai, 120);
}

/* Cupom na impressora térmica: letra grossa e preta (Courier fino sai apagado) e largura certa da bobina */
export function papel() { try { return localStorage.getItem('bc-papel') || '58'; } catch (e) { return '58'; } }
export function cupomHtml(titulo, corpo) {
  const mm = papel(), w = mm === '58' ? 46 : 70, f = mm === '58' ? 10.5 : 11.5;
  const css = `@page{size:${mm}mm auto;margin:0}*{box-sizing:border-box;margin:0;padding:0;color:#000!important}
    html,body{background:#fff}body{width:${w}mm;margin:0 auto;padding:1mm 0 6mm;font:600 ${f}px/1.25 Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .c{text-align:center}.b{font-weight:800}.g{font-size:${f + 2}px;font-weight:800}.gg{font-size:${f + 4}px;font-weight:800;letter-spacing:.04em}.p{font-size:${f - 1}px;font-weight:500}
    hr{border:0;border-top:1px dashed #000;margin:4px 0}hr.f{border-top:1px solid #000}
    .l{display:flex;justify-content:space-between;align-items:baseline;gap:4px}.l>span:first-child{flex:1;min-width:0}.l>span:last-child{white-space:nowrap}
    .it{margin:3px 0}.it .n{font-weight:700}.it .d{display:flex;justify-content:space-between;gap:4px}
    .inv{font-weight:800;letter-spacing:.06em;margin:2px 0}`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${titulo}</title><style>${css}</style></head><body>${corpo}</body></html>`;
}
