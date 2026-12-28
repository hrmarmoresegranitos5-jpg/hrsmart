// Manuais da HR Smart (pasta docs/ do repositório público): acha os trechos que respondem a pergunta e guarda por 1 dia no aparelho.
const RAIZ = 'https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/docs/';
const DOCS = ['PADRAO-ORCAMENTO-HR.md', 'AUDITORIA-ATENDIMENTO.md', 'PADRAO-LOJA-HR.md', 'PADRAO-HR-SMART.md', 'CONTEXTO.md', 'PADRAO-VIDEO-HR.md', 'LOJAS-DE-APPS.md'];
export const ASSUNTOS = 'preços e orçamento de cada sistema, auditoria do atendimento do cliente, dia a dia da loja (caixa, estoque, carnê), segurança e LGPD, vídeos e lojas de aplicativos';
const sem = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const VAZIAS = new Set('para como qual quais quanto quando onde porque sobre fazer faco tenho esse essa este esta isso isto uma uns das dos com sem que meu minha seu sua pelo pela mais menos muito cliente sistema smart'.split(' '));
const TROCA = { custa: 'preco mensalidade implantacao', cobrar: 'preco mensalidade implantacao', cobro: 'preco mensalidade implantacao', valor: 'preco mensalidade', vale: 'preco mensalidade', preco: 'mensalidade implantacao', vender: 'auditoria atendimento oferta', lgpd: 'privacidade consentimento', concorrente: 'concorrentes', unha: 'unhas estudio' };
let guardado = null;
async function ler() {
  if (guardado) return guardado; const c = 'caches' in window ? await caches.open('sexta-manual').catch(() => null) : null, bons = [];
  await Promise.all(DOCS.map(async d => {
    try {
      const v = await c?.match(RAIZ + d); if (v && Date.now() - Date.parse(v.headers.get('date') || 0) < 864e5) return bons.push([d, await v.text()]);
      try { const r = await fetch(RAIZ + d, { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw 0; await c?.put(RAIZ + d, r.clone()); bons.push([d, await r.text()]); } catch { if (v) bons.push([d, await v.text()]); }
    } catch { }
  }));
  const l = bons.flatMap(([arquivo, t]) => t.split(/\n(?=#{1,4} )/).flatMap(b => { const [h, ...r] = b.split('\n'), titulo = h.replace(/^#+\s*/, ''), corpo = r.join('\n').trim(), o = []; for (let i = 0; i < corpo.length; i += 3500) o.push({ arquivo, titulo, texto: corpo.slice(i, i + 3500) }); return o; }));
  if (bons.length === DOCS.length) guardado = l; return l;
}
export async function trechosDoManual(pergunta, n = 5) {
  const ps = [...new Set(sem(pergunta).split(/[^a-z0-9]+/).filter(p => p.length > 3 && !VAZIAS.has(p)).flatMap(p => [p, ...(TROCA[p] || '').split(' ')]).filter(Boolean))]; if (!ps.length) return [];
  const l = await ler(), raiz = p => p.length > 5 ? p.slice(0, -1) : p;
  return l.map(x => { const t = sem(x.texto), h = sem(x.titulo); return { ...x, nota: ps.reduce((s, p) => s + (h.includes(raiz(p)) ? 4 : 0) + (t.includes(raiz(p)) ? 2 + Math.min(3, t.split(raiz(p)).length - 2) * .4 : 0), 0) }; }).filter(x => x.nota > 1.9).sort((a, b) => b.nota - a.nota).slice(0, n);
}
