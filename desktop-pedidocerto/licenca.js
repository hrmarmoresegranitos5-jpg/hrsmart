// Teste grátis do Pedido Certo para Windows: quem instala pede, a HR Smart libera (ou não) no painel.
// O pedido fica em /hrsm_pedidos (tipo 'teste') com um id sorteado neste computador; o programa guarda a resposta em <dados>/licenca.json.
// Depois de liberado funciona sem internet até o fim do prazo ('ate'); com 'ate' vazio não tem prazo.
// Isto evita uso sem combinar com a HR Smart. Não é proteção contra quem altera arquivos do programa.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const CHAVE = 'AIzaSyAIqfm-0E_aEMCpSFMURfrhifI1XFhqK1E'; // chave pública do Firebase (a mesma dos sites)
const BASE = 'https://firestore.googleapis.com/v1/projects/hr-smart-barbearia/databases/(default)/documents/hrsm_pedidos';
const AVISO = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/hr/pedido';

// O último dia vale até as 6h da manhã seguinte: lanchonete vira a noite e o sistema não pode parar no meio do movimento
const fimDoPrazo = ate => { const [a, m, d] = ate.split('-').map(Number); return new Date(a, m - 1, d + 1, 6).getTime(); };
const limpo = (t, n) => String(t == null ? '' : t).trim().replace(/\s+/g, ' ').slice(0, n);

function abrirLicenca(pasta, { direto = 0, aoMudar = () => {}, busca = (...a) => fetch(...a), agora = () => Date.now(), base = BASE } = {}) {
  const arq = path.join(pasta, 'licenca.json');
  let L = null; try { L = JSON.parse(fs.readFileSync(arq, 'utf8')); } catch (e) {}
  const novoId = () => 'p' + crypto.randomBytes(14).toString('hex'), dia = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // direto = programa feito pela HR Smart para uma loja (lojas.js): abre na hora e vale esses dias; depois pede liberação como os outros
  if (!L || !L.status) L = fs.existsSync(path.join(pasta, 'estado.json')) && !direto ? { status: 'antigo' } : direto ? { status: 'liberado', direto: 1, ate: dia(agora() + direto * 864e5), id: novoId() } : { status: 'sem', id: novoId() };
  const guarda = () => { try { fs.mkdirSync(pasta, { recursive: true }); fs.writeFileSync(arq + '.tmp', JSON.stringify(L)); fs.renameSync(arq + '.tmp', arq); } catch (e) { console.error('licença', e); } };
  guarda();
  // relógio atrasado de propósito não estica o teste: vale a maior hora já vista (acertada pela internet)
  const hora = () => Math.max(agora(), L.maior || 0);
  const permitido = () => L.status === 'antigo' || (L.status === 'liberado' && (!L.ate || hora() < fimDoPrazo(L.ate)));
  const acabouDireto = () => { if (L.direto && !permitido()) { L = { status: 'sem', id: L.id, maior: L.maior, venceu: 1 }; guarda(); } };
  const resumo = () => (acabouDireto(), { teste: permitido() && !!L.ate, ate: L.ate || '', venceu: !!L.venceu, status: L.status === 'liberado' && !permitido() ? 'terminou' : L.status, loja: L.loja || '', contato: L.contato || '', permitido: permitido() });
  // código de loja (Microsoft Store): os mesmos dias do instalador próprio, uma vez só neste computador
  const comCodigo = dias => { if (L.status !== 'sem' || L.venceu) return false; L = { ...L, status: 'liberado', direto: 1, ate: dia(agora() + dias * 864e5) }; guarda(); antes = permitido(); return true; };
  let antes = permitido(), timer = null;
  const avisa = () => { const p = permitido(); if (p !== antes) { antes = p; aoMudar(p); } };
  const campos = o => ({ fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: String(v) }])) });
  const com = (u, o = {}) => busca(u, { ...o, signal: AbortSignal.timeout(12000) });

  async function confere() {
    if (L.direto) { acabouDireto(); if (L.direto && agora() > (L.maior || 0)) { L.maior = agora(); guarda(); } return avisa(); }
    if (L.status === 'antigo' || L.status === 'sem') return;
    try {
      const r = await com(`${base}/${L.id}?key=${CHAVE}`); const srv = Date.parse(r.headers.get('date') || ''); if (!r.ok) return;
      const f = (await r.json()).fields || {}, v = k => f[k]?.stringValue || '';
      if (v('tipo') !== 'teste') return;
      const st = { novo: 'pedido', liberado: 'liberado', recusado: 'recusado', pausado: 'pausado' }[v('status')]; if (!st) return;
      L = { ...L, status: st, ate: /^\d{4}-\d\d-\d\d$/.test(v('ate')) ? v('ate') : '', contato: v('contato').replace(/\D/g, ''), maior: srv || agora() }; guarda();
    } catch (e) { if (agora() > (L.maior || 0)) { L.maior = agora(); guarda(); } } // sem internet: segue com a última resposta
    avisa();
  }
  async function pedir(d) {
    acabouDireto(); if (L.status !== 'sem') return { ok: true, ...resumo() };
    const loja = limpo(d && d.loja, 60), nome = limpo(d && d.nome, 60), cidade = limpo(d && d.cidade, 50); let zap = String((d && d.whatsapp) || '').replace(/\D/g, ''); if (zap.length === 10 || zap.length === 11) zap = '55' + zap;
    if (loja.length < 2 || nome.length < 2 || cidade.length < 2 || !/^\d{12,13}$/.test(zap)) return { erro: 'Confira os campos. O WhatsApp precisa do DDD.' };
    const em = new Date(agora()).toISOString();
    try {
      const r = await com(`${base}?documentId=${L.id}&key=${CHAVE}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(campos({ tipo: 'teste', sistema: 'pedidocerto', bid: '', loja, nome, whatsapp: zap, cidade, email: '', ramo: '', texto: `Quer testar grátis. ${nome}, de ${cidade}.`, status: 'novo', em, aceiteEm: em })) });
      if (!r.ok && r.status !== 409) throw new Error('HTTP ' + r.status); // 409 = o pedido já tinha chegado
    } catch (e) { console.warn('teste', e.message); return { erro: 'Não consegui mandar o pedido. Confira a internet e tente de novo.' }; }
    L = { ...L, status: 'pedido', loja, pedidoEm: em }; guarda(); vigiar();
    com(AVISO, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: L.id }) }).catch(() => {}); // avisa o celular da HR Smart
    return { ok: true, ...resumo() };
  }
  function vigiar() { clearTimeout(timer); if (L.status === 'antigo') return; timer = setTimeout(async () => { await confere(); avisa(); vigiar(); }, permitido() ? 30 * 60000 : 20000); timer.unref?.(); }
  return { comCodigo, permitido, resumo, confere, pedir, vigiar, parar: () => clearTimeout(timer) };
}
module.exports = { abrirLicenca, fimDoPrazo };
