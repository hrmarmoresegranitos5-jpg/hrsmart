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
