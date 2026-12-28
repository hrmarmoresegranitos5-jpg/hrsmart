/* imprimir.js — imprime sem abrir janela nova (cupom, carnê, recibo, fechamento, etiquetas).
   No programa do Windows (window.hrDesktop) sai DIRETO: bobina (58/80 mm, etiqueta pequena) na térmica, A4 na impressora A4.
   No navegador abre a tela de impressão (ou sai direto com --kiosk-printing). */
import { toast } from './ui.js';
import { montaPdf, entrega } from './cartao-orcamento.js?v=2';

/* bobina/etiqueta (≤ 80 mm de largura) = térmica; resto (A4) = impressora A4 */
export function tipoImpressao(html) {
  const m = /@page\s*\{[^}]*size:\s*([0-9.]+)mm/i.exec(html);
  return m && +m[1] <= 80 ? 'termica' : 'a4';
}
export const noPrograma = () => !!(window.hrDesktop && window.hrDesktop.programa);

/* quantas vias do cupom (1 a 3), guardadas neste computador */
export function vias() { try { return Math.min(3, Math.max(1, Math.floor(+localStorage.getItem('bc-vias')) || 1)); } catch (e) { return 1; } }

let ultimoHtml = '', ultimoEnvio = 0;
export function imprimeHtml(html) {
  if (noPrograma()) return imprimePrograma(html, 0); // noPrograma() = o programa do Windows está instalado
  return celular() ? cupomCelular(html) : imprimeNavegador(html);
}

/* no celular a impressão do navegador não abre: o cupom vira PDF e vai pelo compartilhamento */
const celular = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
async function cupomCelular(html) {
  try {
    const { blob, w, h } = await cupomJpeg(html);
    const pdf = montaPdf(new Uint8Array(await blob.arrayBuffer()), w, h);
    await entrega(pdf, 'cupom.pdf', 'application/pdf');
  } catch (e) { if (e.name !== 'AbortError') toast('Não consegui gerar o cupom. Tente de novo.', { type: 'error' }); }
}
/* desenha o HTML do cupom numa imagem (SVG com foreignObject) e devolve um JPEG em 2x */
async function cupomJpeg(html) {
  const largura = 384; // ~48 mm de bobina
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const css = [...doc.querySelectorAll('style')].map(s => s.textContent).join('\n').replace(/@page[^}]*}/g, '').replace(/body\s*\{/g, '.cupom-corpo {');
  const box = document.createElement('div');
  box.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  box.className = 'cupom-corpo';
  box.style.cssText = `width:${largura}px;background:#fff;color:#000;padding:8px 14px 20px;box-sizing:border-box;font-family:Arial,Helvetica,sans-serif`;
  box.innerHTML = `<style>${css}</style>${doc.body.innerHTML}`;
  const medida = box.cloneNode(true); medida.style.cssText += ';position:absolute;left:-99999px;top:0';
  document.body.appendChild(medida); const h = medida.offsetHeight; medida.remove();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${h}"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(box)}</foreignObject></svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement('canvas'); c.width = largura * 2; c.height = h * 2;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.scale(2, 2); x.drawImage(img, 0, 0);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  return { blob, w: c.width, h: c.height };
}

/* no programa do Windows: sai direto, sem tela, sem abrir o navegador */
function imprimePrograma(html, tentativa) {
  const agora = Date.now();
  /* um toque duplo não manda dois cupons */
  if (!tentativa && html === ultimoHtml && agora - ultimoEnvio < 2500) return;
  ultimoHtml = html; ultimoEnvio = agora;
  const tentar = { label: 'Tentar novamente', onClick: () => imprimePrograma(html, tentativa + 1) };
  window.hrDesktop.imprime(html, tipoImpressao(html), tipoImpressao(html) === 'termica' ? vias() : 1).then(r => {
    if (r && r.ok) toast(r.impressora ? 'Enviado para ' + r.impressora : 'Enviado para a impressora.', { type: 'success', duration: 1600 });
    else if (r && r.faltaEscolher) toast(r.erro, { type: 'error', duration: 9000 });
    else toast((r && r.erro) || 'Não consegui imprimir.', { type: 'error', action: tentar, duration: 12000 });
  }).catch(() => toast('Não consegui falar com o programa de impressão.', { type: 'error', action: tentar, duration: 12000 }));
}

function imprimeNavegador(html) {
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
  /* 58 mm: a HPRT imprime ~48 mm no meio da bobina; conteúdo de 44 mm centralizado não corta dos lados.
     Tudo em negrito e com traço reforçado: letra fina sai apagada e falhada na térmica */
  const mm = papel(), w = mm === '58' ? 48 : 72, f = mm === '58' ? 9.5 : 13; /* área imprimível: ~48 mm na bobina de 58 e ~72 mm na de 80 */
  const css = `@page{size:${mm}mm auto;margin:0}*{box-sizing:border-box;margin:0;padding:0;color:#000!important}
    html,body{background:#fff}body{width:${w}mm;margin:0 auto;padding:2mm 0 7mm;font:700 ${f}px/1.3 Arial,Helvetica,sans-serif;-webkit-text-stroke:.3px #000;font-variant-numeric:tabular-nums;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .c{text-align:center}.r{text-align:right}.b{font-weight:700}.g{font-size:${f + 1}px;font-weight:700}.gg{font-size:${f + .5}px;font-weight:700;letter-spacing:.01em;white-space:nowrap}.p{font-size:${f - .5}px}
    .tt{font-size:${f + 1.5}px;font-weight:700;letter-spacing:.08em;margin:3px 0 1px}
    hr{border:0;border-top:2px dashed #000;margin:6px 0}hr.f{border:0;border-top:4px double #000;margin:7px 0}
    .l{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.l>span:first-child{flex:1;min-width:0}.l>span:last-child{white-space:nowrap}.l.t>span:first-child{flex:none}.l.t>span:last-child{flex:1;min-width:0;white-space:normal;text-align:right;overflow-wrap:anywhere}
    .pc{border:1.6px solid #000;padding:1.2mm 1.6mm;margin:0 0 1.6mm;break-inside:avoid}
    .cab{display:flex;justify-content:space-between;font-size:${f - .5}px;font-weight:700;border-bottom:2px solid #000;padding-bottom:3px;margin-bottom:4px}
    .it{margin:0 0 5px}.it .n{font-weight:700;text-transform:uppercase;font-size:${f}px;line-height:1.2}.it .k{font-size:${f - 1}px}
    .it .d{display:flex;justify-content:space-between;gap:4px}
    .tot{border:1.6px solid #000;padding:1mm 1.6mm;margin:3px 0 4px}.tot .l{margin:1px 0}.tot .l+.l{margin-top:2px}.tot .l:last-child{border-top:1px solid #000;padding-top:2px;margin-top:3px}.inv{font-weight:700;letter-spacing:.06em;margin:2px 0}    .sm{font-family:Georgia,'Times New Roman',serif;font-weight:400;font-size:${f + .5}px}.sm .l{font-weight:400;margin:1px 0}.sm b{font-weight:700}.sm-cab{display:flex;align-items:center;gap:1.5mm;margin-bottom:1mm}.sm .sm-logo{display:block;width:17mm;height:17mm;flex:0 0 17mm;image-rendering:pixelated}.sm-txt{flex:1;min-width:0}.sm-txt .gg{font-size:${f + .5}px;white-space:normal}.sm-txt .c{font-size:${f - 1}px}.sm .gg{font-size:${f + 3}px;font-weight:700;letter-spacing:.02em;margin-bottom:1px}.sm .g{font-size:${f + 1.5}px;font-weight:700;margin:3px 0}
    .sm-tt{font-size:${f + 4}px;font-weight:400;letter-spacing:.04em;margin:5px 0 3px}.sm-it{margin:0 0 6px}.sm-it>div:first-child{font-size:${f - 1}px}
`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${titulo}</title><style>${css}</style></head><body>${corpo}</body></html>`;
}
