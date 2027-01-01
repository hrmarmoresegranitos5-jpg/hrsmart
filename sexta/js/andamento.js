// O que foi feito e o que falta em cada sistema, contado em voz alta. Os dados vêm de ../andamento.json (regras: docs/ANDAMENTO.md), mais os pedidos feitos por aqui.
import { chaveDe, QUAIS } from './melhorias-dados.js?v=1';
import { codigo } from './voz.js?v=5';
const FONTE = new URL('../andamento.json', import.meta.url).href, NOMES = { ...QUAIS, sexta: 'Sexta-feira' };
const EXEMPLO = { sistemas: { padaria: { feito: [['2026-12-30', 'Botão de entrega na tela de vender.'], ['2026-12-28', 'Comanda pelo celular do garçom.']], falta: ['O dono conferir a impressão da comanda.'] }, barbearia: { feito: [['2026-12-29', 'Aviso de horário no celular do cliente.']], falta: ['O dono escolher as fotos da página.'] } }, aparte: {} };
export function andamento({ S, sem, esc, demo, apresenta, achaCli, obras, addMsg, diario = async () => null, viu = () => { } }) {
  let dados = null, em = 0;
  const le = async () => { if (demo()) return EXEMPLO; if (dados && Date.now() - em < 6e5) return dados; try { const r = await fetch(FONTE, { cache: 'no-cache' }); if (r.ok) { dados = await r.json(); em = Date.now(); } } catch { } return dados; };
  const dia = d => { const [a, m, x] = d.split('-'), h = new Date().toLocaleDateString('sv'), o = new Date(Date.now() - 864e5).toLocaleDateString('sv'); return d === h ? 'hoje' : d === o ? 'ontem' : `${x}/${m}`; }, ponto = t => t.replace(/[.\s]+$/, '');
  // ficha do cliente primeiro; sistema feito à parte é achado por um código do nome, para o nome não ficar no arquivo público
  function acha(A, { cliente = '', sistema = '' }) {
    const cli = cliente ? achaCli(cliente) : null; if (cli) { const p = A.aparte[codigo(sem(cli.empresa).replace(/[^a-z0-9]/g, ''))]; if (p) return { t: cli.empresa, ...p, cli }; const k = chaveDe(sem(cli.sistema || '')); return { t: cli.empresa, k, cli, ...(A.sistemas[k] || {}) }; }
    const n = sem(sistema || cliente), k = /\b(sexta|seu|voce)\b/.test(n) ? 'sexta' : chaveDe(n); return k ? { t: NOMES[k] || k, k, ...(A.sistemas[k] || {}) } : null;
  }
  const meus = k => obras().filter(m => m.sis !== 'video' && k && (m.sis === k || (k === 'estudio' && /^(unhas|olhar)$/.test(m.sis))));
  async function conta(q = {}) {
    if (apresenta) return { fala: 'Isso eu te conto fora da apresentação.' }; const A = await le(); if (!A) return { fala: 'Não consegui ler o andamento agora. Confira a internet e pergunte de novo.' };
    if (!q.cliente && !q.sistema) {
      const l = [...Object.entries(A.sistemas).map(([k, x]) => [NOMES[k] || k, x]), ...S.clientes.map(c => [c.empresa, A.aparte[codigo(sem(c.empresa).replace(/[^a-z0-9]/g, ''))]])].filter(([, x]) => x?.falta?.length);
      addMsg({ quem: 'sx', html: `<div class="feito anda geral"><b class="f-t">O que falta</b>${l.map(([n, x]) => `<h4>${esc(n)}</h4><ul>${x.falta.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`).join('')}</div>` });
      return { fala: l.length ? `Tem coisa para terminar em ${l.length} sistema${l.length > 1 ? 's' : ''}: ${l.map(x => x[0]).join(', ')}. Deixei a lista na tela. De qual você quer saber?` : 'Está tudo terminado.' };
    }
    const a = acha(A, q); if (!a) return { fala: `De qual sistema? ${q.cliente ? `Não achei ${q.cliente} nos seus clientes.` : 'Diga o nome do cliente ou do sistema.'}` }; if (a.cli) S.foco = { id: a.cli.id, em: Date.now() };
    const ms = meus(a.k), ja = ms.filter(m => m.est === 'publicado' && m.resumo).slice(0, 3).map(m => [new Date(m.pub || m.sinal || m.em).toLocaleDateString('sv'), m.resumo]), vai = ms.filter(m => m.est === 'pronto').map(m => `Você ver e publicar: ${ponto(m.resumo || m.falas.at(-1) || 'mudança pronta')}.`);
    const f = [...(a.feito || []), ...ja].sort((x, y) => y[0].localeCompare(x[0])).slice(0, 6), r = [...vai, ...(a.falta || [])]; if (!f.length && !r.length) { const d = await diario(a.t); return d?.achou === 0 || !d ? { fala: `Ainda não tenho nada anotado sobre o sistema ${a.cli ? 'da ' : ''}${a.t}.` } : d; }
    viu([{ assunto: a.cli ? 'Sistema' : a.t, cliente: a.cli ? a.t : '', falta: r }]);   // "pode fazer tudo" logo depois é sobre este cartão
    addMsg({ quem: 'sx', html: `<div class="feito anda"><b class="f-t">${esc(a.t)}</b>${f.length ? `<h4>O que fizemos</h4><ul>${f.map(([d, t]) => `<li><small>${dia(d)}</small>${esc(t)}</li>`).join('')}</ul>` : ''}${r.length ? `<h4>O que falta</h4><ul>${r.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}</div>` });
    const b = x => x[0].toLowerCase() + x.slice(1), so = q.parte === 'falta' && r.length;
    return { fala: `${a.t}. ${so || !f.length ? '' : `Fizemos: ${f.slice(0, 3).map(x => b(ponto(x[1]))).join('; ')}. `}${r.length ? `Falta: ${r.slice(0, 3).map(x => b(ponto(x))).join('; ')}.` : 'Não falta nada.'}` };
  }
  const FERR = { andamento_do_sistema: { d: 'Conta o que já foi feito e o que falta terminar ou confirmar no sistema de um cliente ou num sistema da HR Smart. Use para "o que fizemos no sistema do fulano", "o que falta no sistema dele", "como está o sistema da barbearia". Sem cliente e sem sistema, lista tudo o que falta. Não é sobre dinheiro.', p: { cliente: 'nome do cliente ou do dono, se ele citar', sistema: 'padaria, mercadinho, barbearia, estudio, celulares, marmoraria, atelie, fotos, pedido certo ou sexta' }, f: conta } };
  // pergunta clara responde na hora, sem gastar a IA
  function frase(t) {
    const n = sem(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); if (!/\bsistemas?\b/.test(n) || !/\b(o que (?:a gente )?(?:ja )?(?:fizemos|fez|foi feito|falta|ficou faltando|esta faltando|ta faltando)|fizemos|andamento|falta(?:m|ndo)? (?:fazer|confirmar|terminar|no sistema|nos sistemas)|como (?:esta|ta|anda) o sistema)\b/.test(n) || /\b(colo[cq]\w*|muda\w*|tir[ae]\w*|cri[ae]\w*|arrum\w*|troc\w*|devend\w*|pag[ao]u?|receber)\b/.test(n)) return null;
    const parte = /falta/.test(n) && !/fizemos|feito/.test(n) ? 'falta' : ''; if (/\b(nos sistemas|dos sistemas|todos os sistemas|cada sistema)\b/.test(n)) return conta({});
    const f = S.foco; if (/\bsistema (dele|dela)\b/.test(n)) { const c = f && Date.now() - f.em < 6e5 ? S.clientes.find(x => x.id === f.id) : null; return c ? conta({ cliente: c.empresa, parte }) : { fala: 'De qual cliente?' }; }
    const m = n.match(/\bsistema (?:(?:d|n)[aoe]s? |de )?(.+?)(?: me (?:fala|conta|diz|diga)\b.*| em audio.*| por favor.*| o que .*)?$/), q = m?.[1]?.trim(); if (!q || /^(me|em|por)\b/.test(q)) return conta({});
    return chaveDe(q) || /^sexta/.test(q) ? conta({ sistema: q, parte }) : conta({ cliente: q, parte });
  }
  return { FERR, frase };
}
