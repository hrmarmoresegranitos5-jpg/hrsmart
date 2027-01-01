import { DB, CONFIGURADO } from './db.js?v=201';
import { sigilo } from './sigilo.js?v=1';
import { durBase, durServ,
  $, $$, esc, brl, pad, ymd, parseYmd, addDays, hoje, toMin, toHM, agoraMin, DOW, DOW_LONGO, MES, MES_LONGO, dataBonita, dataCurta,
  diasEntre, telLimpo, telBonito, waLink, novoId, slug, OCUPA, STATUS, HORARIO_PADRAO, horarioDoDia, intervalo, TRAVA, avulsosDoDia, localDe, mapaLink, lerLocal, celulas, slotId,
  horariosLivres, toast, LS, aplicaCor, COR_PADRAO,
} from './core.js?v=178';
import { qrSvg } from './qr.js?v=115';
import { lerFolga, frasesAviso, diaTxt, parteTxt } from './folga.js?v=1';
import { figurinha } from './figurinhas.js?v=3';
import { confere, suspeitas, semNome, MOTIVO } from './revisao.js?v=1';
import * as TERMOS from '../../kit/termos/termos.js?v=1';
import { registraAcesso } from '../../kit/acesso/acesso.js?v=1';

// ======================================================= ÍCONES
const I = (p, f = 0) => `<svg viewBox="0 0 24 24" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${p}</svg>`;
const ICO = {
  som: I('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'),
  agenda: I('<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><circle cx="8" cy="14" r="1" fill="currentColor"/><circle cx="12" cy="14" r="1" fill="currentColor"/>'),
  caixa: I('<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><circle cx="16.5" cy="14.5" r="1.4"/>'),
  clientes: I('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.8a3.3 3.3 0 0 1 0 6.4M18 14.8c1.9.7 3.1 2.4 3.5 5.2"/>'),
  rel: I('<path d="M4 20V10M10 20V4M16 20v-7M21.5 20h-19"/>'),
  mais: I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  plus: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  l: I('<path d="M15 5l-7 7 7 7"/>'),
  r: I('<path d="M9 5l7 7-7 7"/>'),
  cold: I('<path d="M12 2.5v19M4 7l16 10M20 7 4 17"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>'),
  lock: I('<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
  wa: I('<path d="M12 2.2A9.7 9.7 0 0 0 3.6 16.8L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/>', 1),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  play: I('<path d="M7 5l12 7-12 7z"/>'),
  cash: I('<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>'),
  edit: I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  trash: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
  link: I('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.4"/>'),
  copy: I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
  share: I('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/>'),
  scissor: I('<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.2L20 18M8.3 15.8L20 6"/>'),
  clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  store: I('<path d="M3.5 9.5L5 4h14l1.5 5.5"/><path d="M3.5 9.5a2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0M5 12v8h14v-8"/><path d="M10 20v-5h4v5"/>'),
  users: I('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>'),
  box: I('<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>'),
  star: I('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>'),
  gift: I('<rect x="3.5" y="8.5" width="17" height="4" rx="1"/><path d="M5 12.5V20h14v-7.5M12 8.5V20M12 8.5C10.5 4 7 4 7 6.2S10 8.5 12 8.5zm0 0c1.5-4.5 5-4.5 5-2.3S14 8.5 12 8.5z"/>'),
  out: I('<path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15M10 16l-4-4 4-4M6 12h10"/>'),
  phone: I('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  down: I('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
  minus: I('<path d="M5 12h14"/>'),
  bell: I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'),
  search: I('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'),
};

// ======================================================= ESTADO
const S = {
  bar: null, acesso: null, barbeiros: [], servicos: [], clientes: [], produtos: [], prodTodos: [], acessos: [],
  ags: [], vendas: [], despesas: [], retiradas: [], fila: [], ausencias: [], folha: [], conversas: null, janela: null,
  view: 'agenda', dia: hoje(), filtroB: 'todos', caixaDia: hoje(), relMes: hoje().slice(0, 7),
  cliTab: 'todos', cliBusca: '', prontos: new Set(), vistosOnline: null,
};
const unsubs = {};
// Modo balcão: no aparelho do balcão o sistema sempre abre na tela do atendente (Breno).
// O dono entra como administrador com senha; ao fechar o sistema (ou 10 min parado) volta pro atendente.
// Celular do dono nunca é balcão: no celular o Hugo já entra como administrador. O balcão é o notebook.
const ehCelular = () => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600; } catch { return false; } };
const ehBalcao = () => S.acesso?.papel === 'dono' && (S.acesso?.balcao === true || (!ehCelular() && (DB.modo === 'demo' || LS.getItem('bb_balcao') === '1')));
// Chaves do aparelho de verdade (balcão, senha, avisos, marca...). O teste nunca apaga essas.
// Entrada da equipe sem Gmail (login anônimo). Liga quando o login "Anônimo" estiver ativo no Firebase.
const SEM_GMAIL = false;
const ehChaveReal = k => /^bb_(ia_modelo|ver_vista|ia_chave|zoom|balcao|pin|av|avisados|cliente|convite|entrada|marca|demo_user)/.test(k);
const zoomTela = () => { const z = parseFloat(LS.getItem('bb_zoom') || '1'); return z >= .7 && z <= 1.6 ? z : 1; };
const aplicaZoom = () => { try { document.documentElement.style.zoom = zoomTela() === 1 ? '' : String(zoomTela()); } catch {} };
const SS = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} } };
const travado = () => ehBalcao() && SS.get('bb_admin') !== '1';
const dono = () => S.acesso?.papel === 'dono' && !travado();
const atendente = () => S.acesso?.papel === 'atendente' || travado();
const nomeAtend = () => S.acessos?.find?.(a => a.papel === 'atendente')?.nome || S.bar?.atendente || 'o atendente';
const atendCurto = () => curto(nomeAtend()).split(' ')[0];
const podeCaixa = () => dono() || atendente();
const podeCaixaPapel = () => ['dono', 'atendente'].includes(S.acesso?.papel);
const ehBarbeiro = () => S.acesso?.papel === 'barbeiro' && !!S.acesso?.barbeiroId;
const meuBarbeiro = () => travado() ? null : S.acesso?.barbeiroId;
const barb = id => S.barbeiros.find(b => b.id === id) || { nome: '—', cor: '#777', comissao: 0 };
const ativosB = () => S.barbeiros.filter(b => b.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99) || a.nome.localeCompare(b.nome));
const ativosS = () => S.servicos.filter(s => s.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
const cli = id => S.clientes.find(c => c.id === id);
const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito' };
const FORMA_NOME = f => FORMAS[f] || ({ credito_hr: 'Crédito HR Smart', cartao: 'Cartão', nao_informado: 'Não informado' })[f] || f || '';
// Parceiro HR Smart: quem tem crédito mensal em serviços (ex.: o Hangel). Vem da mensalidade do sistema.
const parceiro = () => S.lic?.parceiro?.nome ? S.lic.parceiro : null;
const ehParceiro = c => { const p = parceiro(); if (!p || !c) return false; const t = telLimpo(p.tel); return c.id === 'hrsmart' || (t && telLimpo(c.tel) === t); };
async function garantirParceiro() {
  const p = parceiro(); if (!p || !S.prontos.has('clientes') || S._parcOk) return; S._parcOk = true;
  const t = telLimpo(p.tel), ex = S.clientes.find(c => c.id === 'hrsmart' || (t && telLimpo(c.tel) === t));
  const d = { nome: p.nome, tel: t, parceiro: true, obs: `HR Smart · crédito de ${brl(p.credito || 0)} por mês em serviços` };
  if (!ex) await DB.set('clientes', 'hrsmart', { ...d, visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje() }, false).catch(() => {});
  else if (!ex.parceiro || ex.nome !== p.nome) await DB.set('clientes', ex.id, d, true).catch(() => {});
}
function creditoMes() { // quanto do crédito do mês já foi usado aqui na barbearia
  const p = parceiro(); if (!p) return null; const mes = hoje().slice(0, 7);
  const us = S.ags.filter(a => a.pagamento?.forma === 'credito_hr' && diaPago(a).startsWith(mes)).reduce((t, a) => t + (a.pagamento.total || 0), 0);
  return { credito: +p.credito || 0, usado: us, livre: (+p.credito || 0) - us };
}
const linkOnline = () => LINK_PRO.ok && DB.bid ? `https://${DB.bid}.hrsmart.app.br/agendar` : `${location.origin}${location.pathname.replace(/[^/]*$/, '')}agendar.html?b=${DB.bid}${DB.modo === 'demo' ? '&demo' + DemoMarca.qs : ''}`;
const curto = n => { const p = String(n || '').trim().split(/\s+/); return p.length > 1 && p[1].length <= 2 ? p.slice(0, 2).join(' ') : p[0]; };
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const largo = () => window.innerWidth >= 900;

// ======================================================= BOOT
async function boot() {
  // toda vez que o sistema abre, começa na tela do atendente (menos quando foi o botão "Atualizar": volta onde estava)
  const voltaUpd = (() => { try { return JSON.parse(sessionStorage.getItem('bb_upd') || 'null'); } catch { return null; } })();
  try { sessionStorage.removeItem('bb_upd'); } catch {}
  if (!voltaUpd || Date.now() - voltaUpd.em > 60e3) SS.set('bb_admin', null); else S._voltaUpd = voltaUpd;
  // Demonstração: a cada vez que abre/atualiza a página, os dados de exemplo são refeitos com o horário de agora
  if (DB.modo === 'demo') { const ks = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('bb_') && !ehChaveReal(k)) ks.push(k); } ks.forEach(k => LS.removeItem(k)); }
  try { await DB.init(); } catch (e) { console.error(e); return telaErro('Não foi possível iniciar o Firebase. Confira o arquivo firebase-config.js.'); }
  DB.onAuth(async u => {
    if (!u) { if (SEM_GMAIL && entradaCod() && DB.modo === 'firebase') { try { await DB.loginAparelho(); return; } catch (e) { console.error(e); toast('Não deu pra entrar: ' + (e.code || e.message), 'erro'); } } return telaLogin(); }
    let ac; try { ac = await DB.le('/acessos', u.email); } catch (e) { console.error(e); $('#boot').hidden = true; return HRLoja.semConexao(); } // falha de internet nunca vira "não tem conta"
    if (!ac && DB.modo === 'demo') { DB.user.nome = DemoMarca.dono; const { seedDemo } = await import('./seed.js?v=200'); await seedDemo(); ac = await DB.get('/acessos', u.email); }
    if (DB.modo === 'demo' && ac && /[?&]como=barbeiro/.test(location.search)) { ac = { ...ac, papel: 'barbeiro', barbeiroId: 'b2', nome: DemoMarca.troca('Cassio Bittencourtt') }; DB.user.nome = ac.nome; }
    if (entradaCod() && await telaEntrada(ac)) return;
    if (!ac) return telaCriar();
    S.acesso = ac; DB.bid = ac.bid;
    iniciarApp();
  });
}

function telaErro(msg) { $('#boot').hidden = true; const l = $('#login'); l.hidden = false; l.innerHTML = `<div class="login-card"><h1>Ops</h1><p>${esc(msg)}</p></div>`; }

function telaLogin() {
  $('#boot').hidden = true; $('#app').hidden = true;
  const l = $('#login'); l.hidden = false; if (DB.modo === 'demo' && DemoMarca.cor) aplicaCor(DemoMarca.cor);
  l.innerHTML = `
  <div class="login-card">
    ${DB.modo === 'demo' ? `<img class="login-logo" src="${esc(DemoMarca.logo)}" alt="${esc(DemoMarca.nome)}">` : `<div class="login-mark">${ICO.scissor}</div>`}
    <h1>${DB.modo === 'demo' ? esc(DemoMarca.bitt ? 'Bittencourtt' : DemoMarca.nome) : 'Barbearia'}<span>.</span></h1>
    <p class="muted">Agenda, caixa, clientes e comissões.<br>No celular e no notebook, tudo sincronizado.</p>
    ${ultimoBtn()}
    <button class="btn-google" data-act="login">
      <svg ${DB.modo === 'demo' ? 'hidden ' : ''}viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
      ${DB.modo === 'demo' ? 'Entrar e testar o sistema' : 'Entrar com Google'}
    </button>
    ${DB.modo === 'firebase' ? blocoCodigo() : ''}
    ${DB.modo === 'firebase' && !instalado() ? `<button class="btn ghost full" data-act="instalar">${ICO.down}Instalar ${window.HRInstalar?.celular ? 'o aplicativo' : 'no computador'}</button>` : ''}
    ${DB.modo === 'firebase' ? '<a class="btn ghost full" href="index.html?demo">Ver demonstração com clientes de exemplo</a>' : ''}
    ${DB.modo === 'demo' ? `<p class="aviso-demo">Versão de teste com dados de exemplo no horário de agora. Pode mexer à vontade: ao atualizar a página, tudo recomeça.</p><a class="btn ghost full" href="agendar.html?demo${DemoMarca.qs}">Ver a página onde o cliente agenda</a>` : ''}
  </div>`;
}

// Quem já usou este aparelho entra com um toque (sem escolher conta de novo)
const ultimo = () => { try { return DB.modo === 'firebase' ? JSON.parse(LS.getItem('bb_ultimo') || 'null') : null; } catch { return null; } };
const ultimoBtn = () => { const u = ultimo(); return u?.email ? `<button class="btn primary full ultimo-btn" data-act="loginUltimo">${u.foto ? `<img src="${esc(u.foto)}" alt="" referrerpolicy="no-referrer">` : ICO.check}<span><b>Entrar como ${esc(prim(u.nome || u.email))}</b><small>${esc(u.email)}</small></span></button>` : ''; };
const ACT = {}, IN = {};
// ======================================================= ENTRADA DA EQUIPE
// O dono gera um link (ou código) que vale 15 minutos e uma vez só. Quem abre entra com o próprio Gmail
// e já fica como barbeiro (ou no balcão), sem o dono precisar digitar Gmail de ninguém.
const entradaCod = () => SS.get('bb_entrada');
(() => { try { const c = new URLSearchParams(location.search).get('entrar'); if (c) { SS.set('bb_entrada', c.trim().toUpperCase()); history.replaceState(null, '', location.pathname + location.search.replace(/[?&]entrar=[^&]*/, '').replace(/^&/, '?')); } } catch {} })();
const minRest = e => Math.max(0, Math.ceil((e.expiraMs - Date.now()) / 60e3));
const blocoCodigo = () => `<details class="cod-in"><summary>${ICO.lock}Tenho um código de acesso</summary><div class="cod-row"><input id="codIn" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex.: K7M2QX"><button class="btn primary" data-act="usarCodigo">Entrar</button></div><small class="muted">O dono gera o código em Ajustes → Barbeiros e acessos.</small></details>`;
ACT.usarCodigo = () => { const c = ($('#codIn')?.value || '').replace(/\s/g, '').toUpperCase(); if (c.length < 5) return toast('Digite o código que o dono mandou', 'erro'); SS.set('bb_entrada', c); if (DB.user) location.reload(); else if (SEM_GMAIL && DB.modo === 'firebase') DB.loginAparelho().catch(e => toast('Não deu pra entrar: ' + (e.code || e.message), 'erro')); else ACT.login(); };
async function telaEntrada(ac) {
  const cod = entradaCod(), e = await DB.get('/entradas', cod).catch(() => null);
  if (ac && e && e.papel === 'barbeiro' && e.bid === ac.bid && e.barbeiroId && ac.barbeiroId !== e.barbeiroId) {
    // o link é de um barbeiro, mas este celular está conectado com o Gmail de outra pessoa (ex.: o do dono)
    $('#boot').hidden = true; $('#app').hidden = true;
    const l = $('#login'); l.hidden = false; if (DB.modo === 'demo' && DemoMarca.cor) aplicaCor(DemoMarca.cor);
    const quem = ac.nome || DB.user.nome || DB.user.email, adm = ac.papel === 'dono';
    l.innerHTML = `<div class="login-card left"><h2>Este celular está com outra conta</h2>
      <p class="muted">O link é do <b>${esc(prim(e.nome))}</b>, mas este aparelho está conectado como <b>${esc(quem)}</b> (${esc(DB.user.email)})${adm ? ', que é <b>administrador</b> e vê tudo: caixa, relatórios e ajustes' : ''}.</p>
      <div class="aviso-acesso"><b>Pro ${esc(prim(e.nome))} ver só o app de barbeiro</b><span>Saia desta conta e entre com o Gmail dele. O link continua valendo por mais ${minRest(e)} min.</span></div>
      <button class="btn primary full" data-act="sairParaEntrada">Sair e entrar com o Gmail do ${esc(prim(e.nome))}</button>
      <button class="btn ghost full" data-act="seguirComo">Continuar como ${esc(prim(quem))}</button></div>`;
    return true;
  }
  if (ac) { // já faz parte de uma barbearia
    SS.set('bb_entrada', null);
    if (e && ac.bid === e.bid && ['atendente', 'balcao'].includes(e.papel) && ac.papel === 'dono') { try { LS.setItem('bb_balcao', '1'); } catch {} setTimeout(() => toast('Este aparelho virou o balcão da barbearia', 'ok'), 1500); }
    return false;
  }
  $('#boot').hidden = true; $('#app').hidden = true;
  const l = $('#login'); l.hidden = false; if (DB.modo === 'demo' && DemoMarca.cor) aplicaCor(DemoMarca.cor);
  const ok = e && !e.usadoPor && Date.now() < e.expiraMs;
  if (!ok) {
    SS.set('bb_entrada', null);
    l.innerHTML = `<div class="login-card left"><h2>${e?.usadoPor ? 'Esse código já foi usado' : e ? 'Esse código venceu' : 'Código não encontrado'}</h2>
      <p class="muted">${e ? 'O link vale só 15 minutos e uma vez. Peça pro dono gerar outro em Ajustes → Barbeiros e acessos.' : 'Confira as letras e tente de novo, ou peça um código novo pro dono.'}</p>
      ${blocoCodigo()}${DB.user.anonimo ? '' : '<button class="btn ghost full" data-act="logout">Usar outro Gmail</button>'}</div>`;
    $('.cod-in')?.setAttribute('open', '');
    return true;
  }
  const bal = ['atendente', 'balcao'].includes(e.papel), anon = DB.user.anonimo;
  l.innerHTML = `<div class="login-card">
    ${e.logo ? `<img class="login-logo" src="${esc(e.logo)}" alt="">` : `<div class="login-mark">${ICO.scissor}</div>`}
    <span class="tag-conv">${ICO.check}Convite da ${esc(e.barbearia || 'barbearia')}</span>
    <h2>${bal ? 'Balcão da barbearia' : `Oi, ${esc(prim(e.nome))}!`}</h2>
    <p class="muted">${bal ? 'Este aparelho vai cuidar do balcão: fila, agenda, clientes e caixa.' : 'Você vai entrar como <b>barbeiro</b>: vê sua fila, sua agenda e quanto tem de comissão a receber.'}<br>${anon ? 'Não precisa de Gmail nem senha: este aparelho fica conectado.' : `Gmail: <b>${esc(DB.user.email)}</b>`}${e.papel === 'balcao' ? '<br><b>Na próxima tela, o dono cria a senha do administrador deste notebook.</b>' : ''}</p>
    <button class="btn primary full" data-act="aceitarEntrada">${ICO.check}Entrar na ${esc(e.barbearia || 'barbearia')}</button>
    ${anon ? '' : '<button class="btn ghost full" data-act="logout">Usar outro Gmail</button>'}
    <small class="muted">Este convite vale por mais ${minRest(e)} min</small></div>`;
  S._entrada = { id: cod, ...e };
  return true;
}
ACT.sairParaEntrada = async () => { try { LS.removeItem('bb_ultimo'); LS.removeItem('bb_balcao'); } catch {} await DB.logout(); }; // o código da entrada fica guardado e volta na tela de login
ACT.seguirComo = () => { SS.set('bb_entrada', null); location.reload(); };
ACT.aceitarEntrada = async el => {
  const e = S._entrada; if (!e) return; el.disabled = true;
  const balc = e.papel === 'balcao';
  // Notebook do balcão: fica como administrador travado (abre na tela do atendente; relatórios só com a senha do dono)
  if (balc && !LS.getItem('bb_pin')) { toast('Crie a senha do administrador deste notebook', 'ok'); await ACT.trocarPin(); if (!LS.getItem('bb_pin')) { el.disabled = false; return toast('Sem a senha não dá pra ligar o balcão', 'erro'); } }
  const ac = balc ? { bid: e.bid, papel: 'dono', balcao: true, nome: 'Notebook do balcão', entrada: e.id }
    : { bid: e.bid, papel: e.papel, nome: e.papel === 'barbeiro' ? e.nome : (DB.user.anonimo ? e.nome : (DB.user.nome || e.nome)), entrada: e.id, ...(e.barbeiroId ? { barbeiroId: e.barbeiroId } : {}) };
  if (balc) try { LS.setItem('bb_balcao', '1'); } catch {}
  try {
    await DB.batch([{ op: 'set', col: '/acessos', id: DB.user.email, data: ac }, { op: 'set', col: '/entradas', id: e.id, data: { usadoPor: DB.user.email, usadoEm: new Date().toISOString() }, merge: true }]);
    SS.set('bb_entrada', null); location.reload();
  } catch (err) { console.error(err); el.disabled = false; toast('Não deu pra entrar: o código pode ter vencido. Peça outro pro dono.', 'erro'); }
};

// Lê o link de acesso (?convite=CODIGO) gerado no painel da HR Smart e guarda até o login terminar
const CONVITE = (() => { try { const c = new URLSearchParams(location.search).get('convite'); if (c) SS.set('bb_convite', c); return c || SS.get('bb_convite'); } catch { return null; } })();
async function telaCriar() {
  $('#boot').hidden = true; $('#app').hidden = true;
  const l = $('#login'); l.hidden = false; if (DB.modo === 'demo' && DemoMarca.cor) aplicaCor(DemoMarca.cor);
  let cv = null;
  if (CONVITE) cv = DB.modo === 'demo' ? { empresa: 'Minha Barbearia', usado: false } : await DB.get('/convites', CONVITE).catch(() => null);
  const outroGmail = cv && cv.email && cv.email !== DB.user.email;
  const valido = cv && !cv.usado && !cv.cancelado && (!cv.validoAte || cv.validoAte >= hoje()) && !outroGmail;
  // Sem link de acesso: é dono querendo conhecer (pede o teste grátis) ou é da equipe (usa o código)
  if (!cv && DB.modo === 'firebase' && !DB.user.anonimo && window.HRTeste) {
    l.innerHTML = '<div class="login-card left"></div>';
    return HRTeste.abre({ alvo: l.firstChild, sistema: 'barbearia', user: DB.user, banco: { get: (c, i) => DB.get(c, i), cria: (c, i, d) => DB.set(c, i, d, false), token: () => DB.token() }, classes: { pri: 'btn primary full', sec: 'btn ghost full' }, privacidade: '../kit/teste/privacidade.html',
      extra: `<p class="hrt-m">Trabalha numa barbearia que já usa o sistema? Peça o código para o dono:</p>${blocoCodigo()}<button class="btn ghost full" data-act="logout">Usar outro Gmail</button>`,
      liberado: c => { SS.set('bb_convite', c); location.href = location.pathname; } });
  }
  if (!valido) {
    l.innerHTML = `<div class="login-card left">
      <h2>Olá, ${esc((DB.user.nome || '').split(' ')[0])}!</h2>
      <p class="muted">O Gmail <b>${esc(DB.user.email)}</b> ainda não faz parte de nenhuma barbearia.</p>
      <div class="aviso-acesso"><b>${outroGmail ? `Este link é do Gmail ${esc(cv.email)}` : cv?.usado ? 'Este link de acesso já foi usado' : cv ? 'Este link de acesso venceu ou foi cancelado' : 'Pra criar uma barbearia nova, precisa do link de acesso'}</b>
      <span>${outroGmail ? 'Toque em “Usar outro Gmail” e entre com o Gmail certo. ' : ''}Se você é barbeiro ou vai usar o balcão, peça pro dono o <b>código de acesso</b> (vale 15 min) e digite abaixo. Se é dono e quer o sistema, fale com a HR Smart.</span></div>
      ${blocoCodigo()}
      ${cv?.contato || HR_ZAP ? `<a class="btn primary full" target="_blank" rel="noopener" href="${waLink(cv?.contato || HR_ZAP, 'Oi! Quero o sistema da barbearia da HR Smart.')}">${ICO.wa}Falar com a HR Smart</a>` : ''}
      <button class="btn ghost full" data-act="logout">Usar outro Gmail</button>
    </div>`;
    return;
  }
  S._convite = { id: CONVITE, ...cv };
  l.innerHTML = `
  <div class="login-card left">
    <span class="tag-conv">${ICO.check}Link de acesso da HR Smart</span>
    <h2>Bem-vindo, ${esc((DB.user.nome || '').split(' ')[0])}!</h2>
    <p class="muted">Vamos criar a sua barbearia. O Gmail <b>${esc(DB.user.email)}</b> vai ser o administrador.</p>
    <label class="fld"><span>Nome da barbearia</span><input id="cNome" value="${esc(cv.empresa || '')}" placeholder="Ex.: Bittencourtt Barbershop"></label>
    <label class="fld"><span>WhatsApp da barbearia</span><input id="cZap" inputmode="tel" value="${esc(telBonito(cv.whatsapp || ''))}" placeholder="(74) 99999-9999"></label>
    <label class="fld"><span>Cidade</span><input id="cCidade" value="${esc(cv.cidade || '')}" placeholder="Pilão Arcado - BA"></label>
    <button class="btn primary full" data-act="criarBar">Criar minha barbearia</button>
    <button class="btn ghost full" data-act="logout">Usar outro Gmail</button>
  </div>`;
}

function avisoLoginNavegador() {
  const l = $('#login'); if (!l || l.hidden) return toast('Entre com o Gmail no navegador que abriu e volte aqui', 'ok');
  l.innerHTML = `<div class="login-card"><h2>Entre pelo navegador</h2>
    <p class="muted">${window.desktop ? 'Abrimos o <b>Chrome</b> (ou o navegador do computador). Entre lá com o Gmail e depois volte aqui: o programa entra sozinho.' : 'Abrimos uma janela do navegador. Entre lá com o Gmail, feche a janela e volte pro app: ele entra sozinho e fica conectado.'}</p>
    <div class="aviso-acesso"><b>Por que no navegador?</b><span>O Google só deixa fazer login com segurança dentro do navegador. Isso é só na primeira vez.</span></div>
    <p class="lpn-st" id="lpnSt"><span class="spin"></span> Esperando você entrar no navegador…</p>
    <button class="btn primary full" data-act="login">Abrir o navegador de novo</button></div>`;
}
window.addEventListener('login-navegador', e => { const t = e.detail; if (t === 'ok') return; const el = $('#lpnSt'); if (el) { el.innerHTML = esc(t); el.className = 'lpn-st' + (/Erro|Aviso|tempo/.test(t) ? ' neg' : ''); } else if (/Erro|Aviso|tempo/.test(t)) toast(t, 'erro'); });
const HR_ZAP = ''; // WhatsApp da HR Smart (vem do link de acesso ou da mensalidade)
ACT.loginUltimo = async () => { try { if (await DB.login(ultimo()?.email) === 'externo') return avisoLoginNavegador(); } catch (e) { console.error(e); toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } };
ACT.login = async () => { try { if (await DB.login() === 'externo') return avisoLoginNavegador(); } catch (e) { console.error(e); toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } };
ACT.logout = async () => { if (DB.user?.anonimo && !await pergunta('Este aparelho entrou pelo link, sem Gmail. Se sair, só entra de novo com um link novo do dono. Sair mesmo?')) return; DB.logout(); };
ACT.criarBar = async el => {
  const nome = $('#cNome').value.trim(); if (!nome) return toast('Informe o nome da barbearia', 'erro');
  if (!S._convite) return toast('Precisa do link de acesso da HR Smart', 'erro');
  const cv = S._convite, m = cv.modelo || {}; // configuração feita pela HR Smart no painel
  const bid = cv.bid || slug(nome) || 'barbearia';
  if (await DB.getBar(bid)) return toast('Esse sistema já foi criado. Fale com a HR Smart.', 'erro');
  const CORES_B = ['#c9a35b', '#5b8dc9', '#4fbf83', '#c96b8a', '#a07be0', '#e0a94a', '#5bc9c1'];
  const barbs = (m.barbeiros?.length ? m.barbeiros : [{ nome: DB.user.nome || 'Barbeiro', comissao: 0, dono: true }]).map((b, i) => ({ id: 'b' + (i + 1), ...b }));
  const dono = barbs.find(b => b.dono) || barbs[0];
  const serv = m.servicos?.length ? m.servicos : [{ nome: 'Corte', preco: 30, duracao: 30 }, { nome: 'Barba', preco: 20, duracao: 30 }, { nome: 'Corte + Barba', preco: 45, duracao: 60 }, { nome: 'Sobrancelha', preco: 10, duracao: 15 }];
  if (el) el.disabled = true;
  try {
    await DB.criarBarbearia(bid, {
      nome, logo: m.logo || '', whatsapp: telLimpo($('#cZap').value) || cv.whatsapp || '', cidade: $('#cCidade').value.trim() || cv.cidade || '',
      instagram: m.instagram || '', endereco: m.endereco || '', atendente: m.atendente || '',
      horarios: m.horarios || HORARIO_PADRAO, intervalo: +m.intervalo || 30,
      pausa: { ativo: false, ini: '12:00', fim: '13:00' }, folgas: [], fidelidade: m.fidelidade || { ativo: true, meta: 10 },
      online: { ativo: true, autoConfirmar: false, diasMax: 15, antecedenciaMin: 30, ...(m.online || {}) }, passos: {},
    }, dono.id, cv.id);
    DB.bid = bid;
    const ops = [
      ...barbs.map((b, i) => ({ op: 'set', col: 'barbeiros', id: b.id, data: { nome: b.nome, comissao: +b.comissao || 0, cor: CORES_B[i % CORES_B.length], ativo: true, ordem: i + 1 } })),
      ...barbs.filter(b => !b.dono && +b.comissao > 0).map(b => ({ op: 'set', col: 'folha', id: 'b_' + b.id, data: { tipo: 'barbeiro', nome: b.nome, modo: 'pct', pct: +b.comissao, fixo: 0 } })),
      ...serv.map((x, i) => ({ op: 'set', col: 'servicos', id: 's' + (i + 1), data: { nome: x.nome, preco: +x.preco || 0, duracao: +x.duracao || 30, ativo: true, ordem: i + 1 } })),
    ];
    await DB.batch(ops);
    SS.set('bb_convite', null); try { sessionStorage.removeItem('hr_som'); LS.setItem('bb_marca', JSON.stringify({ nome, cidade: ($('#cCidade')?.value.trim() || cv.cidade || '').replace(/ - /, ' · '), logo: m.logo || '' })); } catch {} // o sistema criado abre com a marca e o som dele
    location.href = location.pathname;
  } catch (e) { console.error(e); if (el) el.disabled = false; toast('Erro ao criar: ' + (e.code || e.message), 'erro'); }
};

// ======================================================= APP
function iniciarApp() {
  $('#boot').hidden = true; $('#login').hidden = true; $('#app').hidden = false;
  S.view = ehBarbeiro() ? 'meu' : atendente() || largo() ? 'balcao' : 'agenda';
  if (S._voltaUpd?.view && S._voltaUpd.view !== 'zapTeste') { S.view = S._voltaUpd.view; S._voltaUpd = null; }
  { const ir = new URLSearchParams(location.search).get('ir'); if (['balcao', 'agenda', 'caixa', 'clientes', 'zap', ...(ehBarbeiro() ? ['meu'] : [])].includes(ir)) S.view = ir; }
  unsubs.bar = DB.listenBar(b => { if (!b) return; const nova = !S.bar; S.bar = b; marcaFechados(); pronto('bar'); if (nova) carregarLicenca(); }); // o prazo do teste conta do dia em que a barbearia nasceu: só dá para conferir com ela carregada
  carregarLicenca(); setInterval(carregarLicenca, 30 * 60e3);
  if (DB.modo === 'firebase') registraAcesso({ sistema: 'barbearia', token: () => DB.token() }); // Marco Civil, art. 15
  if (DB.modo === 'firebase') window.HRLoja?.lendo(() => NECESSARIOS.every(x => S.prontos.has(x)));
  const L = (col, key, f) => { unsubs[key] = DB.listen(col, arr => { S[key] = arr; pronto(key); }, f); };
  unsubs.barbeiros = DB.listen('barbeiros', arr => { S.barbCru = arr; juntaComis(); marcaFechados(); pronto('barbeiros'); });
  unsubs.comis = DB.listen('comissoes', arr => { S.comis = arr; S.comisOk = true; juntaComis(); pronto('comis'); }, null, () => { S.comis = []; S.comisOk = false; pronto('comis'); });
  unsubs.folgas = DB.listen('ausencias', arr => { S.folgas = arr.filter(x => !x.cancelada); marcaFechados(); if (S.prontos.has('bar')) { publicaAgora(); if (!sheetAberto()) render(); } }, { campo: 'tipo', eq: 'folga' }); // fora da janela: o aviso no site não pode sumir quando alguém olha outro mês
  L('servicos', 'servicos'); L('clientes', 'clientes');
  unsubs.produtos = DB.listen('produtos', arr => { S.prodTodos = arr; S.produtos = arr.filter(p => p.ativo !== false); pronto('produtos'); }); // S.produtos = só os que estão à venda
  if (S.acesso?.papel === 'dono') { L('/acessos', 'acessos', { campo: 'bid', eq: DB.bid }); L('folha', 'folha'); } // folha = salários/comissões (só o dono)
  unsubs.conversas = DB.listen('conversas', arr0 => { const arr = tiraSaber(arr0), antes = S.conversas; S.conversas = arr; avisarZap(antes, arr); piscaTitulo(); if (S.prontos.has('bar')) atualizaZap(); enviaPendentesZap(); });
  garantirJanela(S.dia);
  window.addEventListener('resize', debounce(() => S.view === 'agenda' && render(), 200));
  setInterval(() => { if (((S.view === 'agenda' && S.dia === hoje()) || S.view === 'balcao' || S.view === 'meu' || S.view === 'tempos') && !sheetAberto()) render(); }, 30000);
}
const NECESSARIOS = ['bar', 'comis', 'barbeiros', 'servicos', 'clientes', 'produtos', 'ags', 'vendas', 'despesas', 'retiradas', 'fila', 'ausencias'];
// A comissão de cada barbeiro mora em /comissoes (só a equipe lê). /barbeiros é público: a página de agendamento mostra nome e cor.
// Enquanto o campo antigo existir em /barbeiros, vale ele: pode ter sido mudado num aparelho que ainda não atualizou.
function juntaComis() {
  if (!S.barbCru) return;
  const p = Object.fromEntries((S.comis || []).map(x => [x.id, x.pct]));
  S.barbeiros = S.barbCru.map(b => ({ ...b, comissao: b.comissao ?? p[b.id] }));
  if (S.barbeiros.every(b => b.removido || b.comissao != null)) pronto('comis');
}
// o que gravar quando a comissão muda: no lugar novo e, só durante a mudança, também no antigo
function comisGrava(id, pct) {
  const cru = (S.barbCru || []).find(b => b.id === id), antigo = !S.comisOk || (cru ? cru.comissao != null : (S.barbCru || []).some(b => b.comissao != null));
  return { ops: S.comisOk ? [{ op: 'set', col: 'comissoes', id, data: { pct }, merge: true }] : [], pub: antigo ? { comissao: pct } : {} };
}
// Muda sozinho no aparelho do dono: copia para /comissoes e, 3 dias depois (tempo de o notebook e os celulares atualizarem), tira do lugar público. O Gmail do dono sai na hora.
const COMIS_ESPERA = 3 * 864e5;
async function mudaComis() {
  if (S.acesso?.papel !== 'dono' || !S.comisOk || !S.barbCru || !navigator.onLine || Date.now() - (S._comisEm || 0) < 60e3) return; S._comisEm = Date.now();
  const ops = [], ag = Date.now();
  for (const b of S.barbCru) if (b.comissao != null) {
    const c = S.comis.find(x => x.id === b.id), pct = +b.comissao || 0;
    if (!c || c.pct !== pct || !c.desde) ops.push({ op: 'set', col: 'comissoes', id: b.id, data: { pct, desde: c?.desde || ag }, merge: true });
    else if (ag - c.desde > COMIS_ESPERA) ops.push({ op: 'set', col: 'barbeiros', id: b.id, data: {}, merge: true, apaga: ['comissao'] });
  }
  if (S.bar.donoEmail || S.bar.donoUid) ops.push({ op: 'set', col: '/barbearias', id: DB.bid, data: {}, merge: true, apaga: ['donoEmail', 'donoUid'] });
  if (ops.length) try { await DB.batch(ops); } catch (e) { console.warn('comissões', e); }
}
function pronto(k) { S.prontos.add(k); if (NECESSARIOS.every(x => S.prontos.has(x))) { render(); iniciarZap(); checaImplantacao(); setTimeout(mudaComis, 4000); setTimeout(pedeTermos, 6000); } }
function debounce(f, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; }

// Janela enxuta pra gastar poucas leituras no Firebase: do começo do mês (ou 1 semana antes) até 5 semanas pra frente.
// Meses antigos (relatórios, finanças, pagamentos) são buscados só quando alguém abre essas telas.
function garantirJanela(d) {
  const ini = d.slice(0, 8) + '01', de = addDays(d, -7) < ini ? addDays(d, -7) : ini, ate = addDays(d, 35);
  if (S.janela && S.janela[0] <= de && S.janela[1] >= addDays(d, 21)) return;
  S.janela = [de, ate];
  ['ags', 'vendas', 'despesas', 'retiradas', 'fila', 'ausencias'].forEach(k => unsubs[k]?.());
  const f = { campo: 'data', de, ate }, fDia = { campo: 'data', de: addDays(hoje(), -1), ate: addDays(hoje(), 1) };
  unsubs.ags = DB.listen('agendamentos', arr => { avisarOnline(arr); dispararAvisos('ag', arr); avisarAgsZap(S._agsVistos ? S.ags : null, arr); S._agsVistos = 1; S.ags = arr; pronto('ags'); setTimeout(() => consertaAgsZap().catch(e => console.warn('conserto', e)), 3000); }, f);
  unsubs.vendas = DB.listen('vendas', arr => { S.vendas = arr; pronto('vendas'); }, f);
  if (S.acesso?.papel === 'dono') unsubs.despesas = DB.listen('despesas', arr => { S.despesas = arr; pronto('despesas'); }, f);
  else pronto('despesas'); // só o administrador vê despesas
  unsubs.fila = DB.listen('fila', arr => { dispararAvisos('fl', arr); S.fila = arr; pronto('fila'); }, fDia); // fila é só de hoje
  if (podeCaixaPapel()) unsubs.retiradas = DB.listen('retiradas', arr => { avisarVales(S._rtVistas ? S.retiradas : null, arr); S._rtVistas = 1; S.retiradas = arr; pronto('retiradas'); }, f);
  else if (ehBarbeiro()) { unsubs.retiradas?.(); unsubs.retiradas = DB.listen('retiradas', arr => { avisarVales(S._rtVistas ? S.retiradas : null, arr); S._rtVistas = 1; S.retiradas = arr; pronto('retiradas'); }, { campo: 'barbeiroId', eq: S.acesso.barbeiroId }); }
  else pronto('retiradas');
  unsubs.ausencias = DB.listen('ausencias', arr => { avisarPedidos(S._ausVistas ? S.ausencias : null, arr); S._ausVistas = 1; S.ausencias = arr; pronto('ausencias'); }, f);
}

function avisarOnline(arr) {
  const pend = arr.filter(a => a.origem === 'online' && a.status === 'pendente');
  if (S.vistosOnline) {
    const novos = pend.filter(a => !S.vistosOnline.has(a.id) && (dono() || a.barbeiroId === meuBarbeiro()));
    if (novos.length) {
      const a = novos[0];
      toast(`Novo agendamento online: ${a.clienteNome} · ${dataCurta(a.data)} ${a.hora}`, 'ok');
      navigator.vibrate?.([120, 60, 120]);
      if ('Notification' in window && Notification.permission === 'granted') {
        try { new Notification('Novo agendamento', { body: `${a.clienteNome} — ${dataCurta(a.data)} às ${a.hora}`, icon: 'icons/hr-192.png' }); } catch {}
      }
    }
  }
  S.vistosOnline = new Set(pend.map(a => a.id));
}

/* ---------- Funções que ligam e desligam (Padrão HR princípio 50) ----------
   Básico sempre ligado: balcão, agenda, caixa, clientes, relatórios. O resto o dono liga em Ajustes.
   Barbearia antiga (sem "modulos" salvo) continua com tudo como estava. Fidelidade e agendamento online usam o liga/desliga que já existia. */
const MODULOS_B = [
  { id: 'zap', ic: '💬', nome: 'WhatsApp da barbearia', x: 'Conversas com clientes, respostas e avisos automáticos.' },
  { id: 'produtos', ic: '🧴', nome: 'Perfumes, bebidas e produtos', x: 'Vender produto no balcão e junto do corte, com estoque.' },
  { id: 'fidelidade', ic: '💳', nome: 'Cartão fidelidade', x: 'Selo a cada corte e prêmio no fim, no celular do cliente.', campo: 'fidelidade' },
  { id: 'online', ic: '📅', nome: 'Agendamento online', x: 'O cliente marca horário pelo link, sem precisar ligar.', campo: 'online' },
];
const BASICO_B = ['Balcão', 'Agenda', 'Caixa', 'Clientes', 'Relatórios'];
const modOn = id => { const m = MODULOS_B.find(x => x.id === id); if (m?.campo) return !!S.bar?.[m.campo]?.ativo; const md = S.bar?.modulos; return md ? !!md[id] : true; };
// O barbeiro só vê o que é dele: o início (cadeira, fila e dinheiro dele), a agenda dele e o Mais
// ícones do menu que fazem o próprio gesto (kit/gestos); sem o kit, ficam os de sempre
const GS = window.HRGestos, NI = { balcao: 'balcao', agenda: 'agenda', caixa: 'caixa', clientes: 'clientes', meu: 'tesoura', tempos: 'receber', relatorios: 'numeros', mais: 'ajustes' };
const puxa = o => ` data-puxa="${esc(JSON.stringify(o))}"`;
const VIEWS = () => ehBarbeiro() ? [
  { id: 'meu', nome: 'Início', ico: ICO.scissor },
  { id: 'agenda', nome: 'Minha agenda', ico: ICO.agenda },
  { id: 'mais', nome: 'Mais', ico: ICO.mais },
] : [
  ...(ehBarbeiro() ? [{ id: 'meu', nome: 'Início', ico: ICO.scissor }] : []),
  { id: 'balcao', nome: ehBarbeiro() ? 'Fila' : 'Balcão', ico: ICO.store },
  { id: 'agenda', nome: 'Agenda', ico: ICO.agenda },
  ...(podeCaixa() ? [{ id: 'caixa', nome: 'Caixa', ico: ICO.caixa }] : []),
  { id: 'clientes', nome: 'Clientes', ico: ICO.clientes },
  ...(modOn('zap') ? [{ id: 'zap', nome: 'WhatsApp', ico: ICO.wa }] : []),
  ...(dono() ? [{ id: 'tempos', nome: 'Tempo dos cortes', ico: ICO.clock, soLado: true }] : []),
  ...(dono() ? [{ id: 'relatorios', nome: 'Relatórios', ico: ICO.rel, soLado: true }] : []),
  { id: 'mais', nome: dono() ? 'Ajustes' : 'Mais', ico: ICO.mais },
];

// Resumo público de hoje pro site de agendamento: quem está cortando, quem espera e quando cada barbeiro fica livre.
// Só o primeiro nome do cliente. Só grava quando muda.
function resumoPublico() {
  const P = planoBalcao(), agora = P.agora, fimD = P.fimDia, barbs = {};
  const ultAv = toMin(avulsosDoDia(S.bar, hoje()).at(-1) || '00:00'), fimAv = ultAv ? Math.max(fimD, Math.min(1439, ultAv + 180)) : fimD; // avulso depois de fechar também aparece no site
  for (const id in P.barb) {
    const pb = P.barb[id], ocup = [];
    if (pb.atual) ocup.push({ ini: agora, fim: Math.max(agora + 5, pb.termina || agora) });
    for (const x of pb.blocos) if (x.fim > agora) ocup.push({ ini: Math.max(x.ini, agora), fim: x.fim, tipo: x.tipo, nome: x.tipo === 'ag' ? x.ref.clienteNome : x.tipo === 'fila' ? x.ref.nome : '' });
    ocup.sort((a, b) => a.ini - b.ini);
    // quem está na vez em seguida (sem buraco grande entre um e outro)
    let cur = pb.atual ? Math.max(agora, pb.termina || agora) : agora; const espera = [];
    for (const o of ocup) { if (o.ini > cur + 10) break; if (o.fim > cur) cur = o.fim; if (o.tipo === 'ag' || o.tipo === 'fila') espera.push(prim(o.nome || 'Cliente')); }
    // faixas livres até o fechamento
    const livres = []; let t = agora;
    for (const o of ocup) { if (o.ini - t >= 15) livres.push([toHM(t), toHM(o.ini)]); t = Math.max(t, o.fim); }
    if (fimAv - t >= 15) livres.push([toHM(t), toHM(fimAv)]);
    barbs[id] = { nome: prim(pb.b.nome), cor: pb.b.cor || '', atual: pb.atual ? prim(pb.atual.clienteNome || 'Cliente') : '', ate: pb.atual && pb.termina ? toHM(pb.termina) : '', espera: espera.slice(0, 6), livreAs: cur < fimD ? toHM(cur) : '', livres, pausa: pb.fora ? toHM(toMin(pb.fora.fim)) : '' };
  }
  return { data: hoje(), barbs, avisos: avisosFolga() };
}
let _pubUlt = '', _pubTo = null;
function publicaAgora() {
  if (!S.acesso || !S.bar || !S.barbeiros?.length || !S.folgas) return; // sem as folgas na mão não publica: apagaria o aviso do site
  clearTimeout(_pubTo);
  _pubTo = setTimeout(() => {
    try {
      const r = resumoPublico(), k = JSON.stringify(r);
      const velho = Date.now() - (S._pubEm || 0) > 10 * 60e3; // renova de 10 em 10 min pra o site saber que está ao vivo
      if (k === _pubUlt && !velho) return;
      _pubUlt = k; S._pubEm = Date.now();
      DB.set('publico', 'hoje', { ...r, em: Date.now() }, false).catch(e => console.warn('publico', e));
    } catch (e) { console.warn(e); }
  }, 2500);
}
setInterval(() => { if (document.visibilityState === 'visible') publicaAgora(); }, 60e3);

function render() {
  garantirParceiro();
  if (!S.bar) return;
  if (DB.modo === 'demo' && !S._apres) { S._apres = 1; carregarApres(); }
  ouvirResolvidos();
  publicaAgora();
  if (dono() && !S._envChk && DB.modo === 'firebase') { S._envChk = 1; setTimeout(avisarEnviosApagados, 3000); }
  if (dono() && !S.bar.donoNome && DB.user?.nome && !S._donoNomeOk) { S._donoNomeOk = 1; DB.saveBar({ donoNome: DB.user.nome }).catch(() => {}); }
  document.title = S.bar.nome;
  const vs = VIEWS();
  const nz = convPendentes().length;
  const navI = v => `<button class="nav-i ${S.view === v.id ? 'on' : ''}" data-act="ir" data-v="${v.id}"${ATALHOS[v.id] ? ' data-segura' : ''}>${GS?.icones[NI[v.id]] || v.ico}<span>${v.nome}</span>${v.id === 'zap' && nz ? `<i class="bdg">${nz}</i>` : ''}</button>`;
  if ($('#sideSelo') && !$('#sideSelo').firstChild) $('#sideSelo').innerHTML = window.HRLoja?.selo?.() || '';
  $('#sideNav').innerHTML = vs.map(navI).join(''); $('#bottomNav').innerHTML = vs.filter(v => !v.soLado).map(navI).join(''); if (window.HRVidro && !S.vidro) { S.vidro = 1; HRVidro.aplicar($('#bottomNav')); HRVidro.lente($('#bottomNav'), '.nav-i.on'); }
  if (!S.bar.logo && /^bittencourt/.test(DB.bid || '')) S.bar.logo = 'img/logo.png'; // logo da Bittencourtt mesmo em dados antigos
  marcaDaBarbearia();
  window.HRAviso?.marca({ sistema: 'barbearia', nome: S.bar.nome, logo: S.bar.logo });
  aplicaFundo();
  NT?.aplica();
  $('#brandLogo').innerHTML = S.bar.logo ? `<img src="${esc(S.bar.logo)}" alt="">` : esc(iniciais(S.bar.nome).slice(0, 1));
  $('#brandLogo').classList.toggle('img', !!S.bar.logo);
  $('#brandNome').textContent = S.bar.nome;
  const nomeU = travado() ? nomeAtend() : DB.user.nome, fotoU = travado() ? '' : DB.user.foto;
  $('#sideUser').innerHTML = `<div class="su-l"><div class="avatar">${fotoU ? `<img src="${esc(fotoU)}" alt="">` : iniciais(nomeU)}</div><div class="su-t"><b>${esc(nomeU)}</b><small>${dono() ? 'Administrador' : atendente() ? 'Atendente' : 'Barbeiro'}</small></div></div>
    ${ehBalcao() ? (travado() ? `<button class="su-adm" data-act="entrarAdmin">${ICO.lock}Entrar como administrador</button>` : `<button class="su-adm sair" data-act="sairAdmin">${ICO.lock}Voltar pro ${esc(prim(nomeAtend()))}</button>`) : (dono() && !ehCelular() && DB.modo === 'firebase' ? `<button class="su-adm sair" data-act="travarBalcao">${ICO.lock}Sair do administrador</button>` : '')}`;
  if (ehBarbeiro() && !['meu', 'agenda', 'mais'].includes(S.view)) S.view = 'meu';
  if (S.view === 'tempos' && !dono()) S.view = 'balcao';
  const fn = { meu: vMeu, balcao: vBalcao, agenda: vAgenda, caixa: vCaixa, tempos: vTempos, clientes: vClientes, relatorios: vRel, mais: vMais, zap: vZap, zapTeste: vZapTeste }[S.view] || vAgenda;
  const scrollY = $('#view').scrollTop, tela = [S.view, S.cxModo, S.caixaDia, S.dia].join('|'), era = S._telaAnt === tela ? valoresTela() : null; S._telaAnt = tela;
  $('#view').innerHTML = (['balcao', 'agenda', 'caixa', 'mais'].includes(S.view) ? feriadoPergunta() : '') + (['balcao', 'agenda', 'caixa'].includes(S.view) ? bannerPedidos() : '') + comAjuda(fn());
  talvezBoasVindas();
  $('#fab').hidden = !['agenda', 'clientes', 'balcao'].includes(S.view);
  if (S.view === 'agenda') posAgenda(); else $('#view').scrollTop = scrollY;
  { const ch = S.view + '|' + (S.view === 'caixa' ? S.cxModo || 'dia' : ''); if (S._chAnim !== ch) { S._chAnim = ch; animarEntrada(); } }
  if (S.view === 'relatorios') carregarRel();
  if (S.view === 'caixa' && S.cxModo === 'mes') carregarMes();
  if (S.view === 'caixa' && (S.cxModo === '6m' || S.cxModo === 'ano') && dono()) carregarPer();
  if (S.view === 'clientes' && S.cliTab === 'ano') carregarAno();
  if (S.view === 'zap') { pintaZap(); pintaChat(); ajustaInbox(); }
  if (S.view === 'zapTeste') pintaZap();
  marcarPilulas();
  if (GS && era) rolaValores(era);
}
// valor que mudou com a tela aberta: só os dígitos diferentes rolam. Com janela aberta, espera ela fechar
const elsValor = () => $$('#view .kpi[data-k] b, #view .formas [data-k] b'), valoresTela = () => new Map(elsValor().map(e => [e.closest('[data-k]').dataset.k, e.textContent]));
let VPend = new Map();
function rolaValores(era) { for (const e of elsValor()) { const k = e.closest('[data-k]').dataset.k, v = era.get(k); if (!v || v === e.textContent) continue; if (sheetAberto()) { if (!VPend.has(k)) VPend.set(k, v); } else GS.rola(e, v); } }
// segurar um botão da barra de baixo abre os atalhos dele
const ATALHOS = {
  balcao: () => [[GS.icones.chegou, 'Cliente chegou', 'chegou'], [GS.icones.tesoura, 'Já cortou', 'jaCortou']],
  agenda: () => [[ICO.plus, 'Marcar horário', 'novoAg']],
  caixa: () => [...(modOn('produtos') ? [[GS.icones.sacola, 'Vender produto', 'venda']] : []), ...(dono() ? [[ICO.minus, 'Lançar despesa', 'despesa']] : []), ...(podeCaixa() ? [[ICO.out, 'Retirada / vale', 'retirada']] : [])],
  clientes: () => [[ICO.plus, 'Novo cliente', 'novoCli'], [ICO.clock, 'Quem sumiu', 'verSumidos']],
};
ACT.verSumidos = () => { S.view = 'clientes'; S.cliTab = 'sumidos'; render(); };
document.addEventListener('hr-segurou', e => { const l = ATALHOS[e.target.dataset.v]?.(); if (l?.length) GS.atalhos(e.target, l); });
// fundo da tela escolhido pelo dono (Ajustes › Fundo da tela): logo da barbearia (padrão), couro e ouro ou preto liso
const FUNDOS = { logo: 'Logo da barbearia', couro: 'Couro e ouro', liso: 'Preto liso' };
function aplicaFundo() {
  aplicaCor(S.bar?.cor);
  const f = FUNDOS[S.bar?.fundo] ? S.bar.fundo : 'logo', b = document.documentElement; // padrão (e quem tinha 'listras'): logo
  ['logo', 'couro', 'liso', 'listras'].forEach(k => b.classList.toggle('fd-' + k, k === f));
  let lg = S.bar?.logo || ''; try { if (lg) lg = new URL(lg, location.href).href; } catch {} document.documentElement.style.setProperty('--cp-logo', lg ? `url("${String(lg).replace(/"/g, '')}")` : 'none'); // endereço completo: senão o CSS procura a logo dentro de css/
}
// escolher o fundo: toca e já vê; vale pra todos os aparelhos da barbearia
const CORES_MARCA = [['Dourado', '#c9a35b'], ['Prata', '#b8bec7'], ['Azul', '#4f8fe0'], ['Vermelho', '#d9534f'], ['Verde', '#3fbf7f'], ['Roxo', '#9b7be0'], ['Laranja', '#e08a3c'], ['Rosa', '#e07aa8']];
ACT.cfgDetalhes = () => sheet(`${sh('Detalhes do aplicativo', 'Como o sistema abre com a marca da barbearia')}${HRDetalhes.html({
  marca: () => ({ nome: S.bar.nome, sub: (S.bar.cidade || '').replace(/ - /, ' · '), logo: S.bar.logo || '', cor: S.bar.cor || COR_PADRAO, amb: '#121110', som: S.bar.somAb, anim: S.bar.animAb }),
  salva: async d => { await DB.saveBar(d); S.bar = { ...S.bar, ...d }; marcaDaBarbearia(); }, erro: () => toast('Não salvou. Confira a internet.', 'erro') })}`);
ACT.cfgFundo = () => {
  const at = FUNDOS[S.bar.fundo] ? S.bar.fundo : 'logo', cor = S.bar.cor || COR_PADRAO, propria = !CORES_MARCA.some(c => c[1] === cor);
  sheet(`${sh('Aparência', 'A cor e o fundo da barbearia. Vale no sistema, no site de agendar e no cartão fidelidade')}
    <h4 class="sec">Cor da marca</h4>
    <div class="cor-l">${CORES_MARCA.map(([n, c]) => `<button class="cor-i ${c === cor ? 'on' : ''}" data-act="corEscolhe" data-c="${c}" aria-pressed="${c === cor}" aria-label="${n}"><i style="background:${c}"></i><span>${n}</span></button>`).join('')}
      <label class="cor-i ${propria ? 'on' : ''}"><i class="cor-mais" style="${propria ? `background:${cor}` : ''}"><input type="color" data-in="corPropria" value="${cor}" aria-label="Escolher outra cor"></i><span>Outra</span></label></div>
    <h4 class="sec">Fundo da tela</h4>
    <div class="fdo-l">${Object.entries(FUNDOS).map(([k, n]) => `<button class="fdo-i fd-prev-${k} ${k === at ? 'on' : ''}" data-act="fundoEscolhe" data-f="${k}" aria-pressed="${k === at}"><span class="fdo-amostra"></span><b>${n}</b></button>`).join('')}</div>`);
};
async function salvaCor(c) {
  S.bar.cor = c; aplicaCor(c); render();
  $$('.cor-i').forEach(b => { const on = b.dataset.c === c || (!b.dataset.c && !CORES_MARCA.some(x => x[1] === c)); b.classList.toggle('on', on); });
  await DB.saveBar({ cor: c }); toast('Cor da marca salva', 'ok');
}
ACT.corEscolhe = el => salvaCor(el.dataset.c);
{ let t = 0; IN.corPropria = el => { aplicaCor(el.value); const i = el.closest('.cor-mais'); if (i) i.style.background = el.value; clearTimeout(t); t = setTimeout(() => salvaCor(el.value.toLowerCase()), 500); }; }
ACT.fundoEscolhe = async el => {
  const f = el.dataset.f; if (!FUNDOS[f]) return;
  $$('.fdo-i').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); });
  S.bar.fundo = f; aplicaFundo();
  await DB.saveBar({ fundo: f }); toast(`Fundo: ${FUNDOS[f]}`, 'ok');
};
// pílula dourada que escorrega nos chips, segmentos e abas (kit/micro.js). Também nas janelas, que abrem fora do render.
function marcarPilulas() {
  try {
    // só onde se escolhe UMA opção (filtros e segmentos); listas em que dá pra marcar várias (.wrap, serviços) ficam como estão
    const umSo = c => !c.matches('.wrap, .multi') && c.querySelectorAll(':scope > .on').length <= 1;
    $$('#view .chips, #view .seg').filter(umSo).forEach((c, i) => { if (!c.hasAttribute('data-pilula')) c.setAttribute('data-pilula', S.view + ':' + (S.cxModo || '') + ':' + i); });
    $$('.sheet .seg').filter(umSo).forEach((c, i) => { if (!c.hasAttribute('data-pilula')) c.setAttribute('data-pilula', 'janela:' + i); });
    window.HRMicro?.iniciar(document);
  } catch (e) {}
}
{ let t = 0; new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('.sheet-bg, .sheet') || n.querySelector?.('.sheet .chips, .sheet .seg'))))) { clearTimeout(t); t = setTimeout(marcarPilulas, 40); } }).observe(document.body, { childList: true, subtree: true }); }
// A caixa do WhatsApp ocupa o resto da tela (notebook pequeno não fica com a conversa cortada nem com duas rolagens)
function ajustaInbox() {
  const ib = $('.inbox'), v = $('#view'); if (!ib || !v || innerWidth < 900) { if (ib) ib.style.height = ''; return; }
  const topo = ib.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop;
  ib.style.height = Math.max(430, v.clientHeight - topo - 14) + 'px';
}
window.addEventListener('resize', debounce(() => S.view === 'zap' && ajustaInbox(), 150));
ACT.ir = el => { S.view = el.dataset.v; if (S.view === 'caixa') S.caixaDia = hoje(); if (S.view === 'agenda' || S.view === 'caixa') garantirJanela(S.view === 'agenda' ? S.dia : S.caixaDia); render(); $('#view').scrollTop = 0; };

// ======================================================= AJUDA DE CADA TELA
// Cada tela explica em poucas linhas pra que serve e o que fazer. Some no "Entendi" e volta no "?".
const AJUDA = {
  balcao: {
    t: 'O balcão é o dia a dia da barbearia',
    at: ['Cada coluna é um barbeiro: em cima quem está cortando, embaixo quem vem depois, na ordem.', 'Chegou cliente sem marcar? Toque em <b>Chegou cliente sem marcar</b>.', 'O barbeiro estava livre e já cortou direto? Toque em <b>Já cortou</b>: o corte entra na agenda e no caixa.', 'O barbeiro terminou? Toque em <b>Terminou · cobrar</b>, escolha como o cliente pagou e pronto: já entra no caixa.', 'Com o WhatsApp ligado no programa do balcão e a assistente ligada, quem saiu da fila recebe os avisos sozinho: quando o barbeiro começa o corte de quem está na frente, 10 min antes de acabar e, se não chegar em 5 min de tolerância, a vez passa pra quem já está aqui. Quando ele chegar, toque em <b>Chegou</b> (ou ele responde "Cheguei").', 'Etiqueta verde <b>Só 1 na frente</b>: avise no WhatsApp quem saiu, pra ir voltando. Quem está esperando aqui é só chamar pelo nome.', '<b>Pausa</b>: o barbeiro vai sair (almoço, compromisso). O sistema só deixa sair depois dos clientes dele.'],
    barb: ['Aqui você vê a fila de todos os barbeiros, na ordem em que vão ser atendidos.', 'Os clientes que são seus aparecem na sua coluna. Quem escolheu "qualquer barbeiro" vai pra quem ficar livre primeiro.'],
  },
  agenda: { t: 'A agenda mostra os horários marcados', at: ['Toque num horário vazio pra marcar um cliente. Horário que já passou serve pra lançar um corte feito.', 'Tracejado = agendou online e falta confirmar · listrado = barbeiro fora · pontilhado = chegou sem marcar (previsão).', 'O barbeiro cortou alguém que chegou sem marcar? Toque em <b>Já cortou</b> (ou no horário que já passou) e lance o corte.', 'No celular, puxe o horário pra direita e cobre, ou pra esquerda e mande o lembrete. Segure um botão da barra de baixo pra abrir os atalhos.', 'Toque no nome do cliente pra ver, remarcar, avisar que chegou ou que faltou.', 'Use as setas lá em cima pra trocar de dia.', 'Quem marca pelo link do Instagram aparece aqui sozinho.'] },
  caixa_dia: {
    t: 'O caixa do dia se monta sozinho',
    at: ['Tudo que é cobrado no balcão entra aqui na hora. Não precisa lançar nada.', '<b>Na gaveta</b>: quanto tem que ter em dinheiro agora.', 'Vendeu perfume, bebida ou produto sem corte? Toque em <b>Vender perfume / bebida / produto</b>.', 'Alguém pegou dinheiro do caixa? Toque em <b>Retirada / vale</b>. Vale da equipe vai pro dono liberar.'],
    dono: ['Tudo que é cobrado no balcão entra aqui na hora.', '<b>Na gaveta</b>: quanto tem que ter em dinheiro. Confira no fim do dia.', '<b>Fechamento</b>: manda o resumo do dia no seu WhatsApp.', 'As outras abas (Pagamentos, Mês, 6 meses, Ano) só aparecem no seu celular, nunca no computador do balcão.'],
  },
  caixa_pagar: { t: 'Pagamentos: quanto sai pra cada um', dono: ['<b>Equipe</b>: quanto cada um tem a receber, já descontando os vales. Pagou? Toque em <b>Paguei</b>.', '<b>Contas fixas</b>: água, luz e aluguel. Toque em <b>Paguei</b> e digite o valor que veio no mês.', '<b>Pró-labore</b>: o seu salário de dono, que é a metade do lucro do mês. Mostra quanto ainda pode retirar.'] },
  caixa_mes: { t: 'Finanças do mês, montadas sozinhas', dono: ['Tudo vem dos cortes cobrados, das vendas e das despesas. Não precisa digitar nada.', 'Use as setas pra ver outros meses e as abas 6 meses e Ano pra comparar.'] },
  clientes: { t: 'Todos os clientes da barbearia', at: ['Busque pelo nome ou pelo telefone.', 'Toque no cliente pra ver quando veio, quanto gastou, os selos de fidelidade e falar com ele no WhatsApp.', 'Cliente novo entra sozinho quando é atendido ou marca pelo link.'] },
  zap: { t: 'WhatsApp da barbearia', at: ['Aqui chegam as mensagens dos clientes. Responda daqui mesmo: sai pelo número da barbearia.', 'Com a assistente ligada, ela responde preço, fila e horário vago e marca sozinha. Em cada conversa tem a chave <b>liga/desliga da assistente</b>: toque nela para escolher quem a assistente responde. Desligada, ela não manda nada pra aquele cliente. Quando o cliente pede uma pessoa, ou quando você responde, ela se desliga sozinha naquela conversa.', 'Pelo <b>celular da barbearia</b>, direto no WhatsApp: mande <b>#assumir</b> na conversa do cliente pra desligar a assistente só pra ele, e <b>#bia</b> pra ligar de novo. O comando some da conversa. Se você responder o cliente pelo celular, ela também se desliga sozinha nele.', 'Pra conectar o número: no programa do notebook, toque em Conectar e leia o QR Code com o celular da barbearia.'] },
  meu: { t: 'Sua tela, ' , barb: ['<b>Seu dinheiro</b>: a comissão do mês e quanto vai receber no dia do pagamento, já tirando os vales.', '<b>Na sua cadeira</b>: toque em <b>Começar</b> e em <b>Terminei</b> pra marcar o tempo certo do corte. O balcão recebe o pagamento normalmente.', '<b>Tempo dos seus cortes</b>: quanto você levou em cada um, sua média por serviço e quanto ganha por hora de corte.', '<b>Sua fila</b>: quem vem depois, com a hora prevista e a que horas você termina.', 'Precisa de dinheiro antes? <b>Pedir adiantamento</b>. Precisa sair? <b>Pedir pra sair</b>. O dono libera pelo celular.'] },
  mais: { t: 'Ajustes', dono: ['Aqui ficam a equipe, os serviços e preços, os horários, o pró-labore e as contas, e os links de acesso.', 'O que você muda aqui vale pra todo mundo, no celular e no notebook.'], at: ['Seus dados, instalar o app, as notificações e o botão de sair.'] },
  relatorios: { t: 'Relatórios', dono: ['Faturamento por dia, a divisão do dinheiro, a equipe e os clientes. Tudo é calculado sozinho.'] },
};
function chaveAjuda() { return S.view === 'caixa' ? 'caixa_' + (['mes', '6m', 'ano'].includes(S.cxModo) ? 'mes' : S.cxModo || 'dia') : S.view; }
function papelAjuda() { return ehBarbeiro() ? 'barb' : dono() ? 'dono' : 'at'; }
function textoAjuda() { const a = AJUDA[chaveAjuda()]; if (!a) return null; const l = a[papelAjuda()] || a.at || a.dono || a.barb; return l ? { t: a.t + (chaveAjuda() === 'meu' ? prim(barb(meuBarbeiro()).nome) : ''), l } : null; }
// Demonstração: cards de 1 linha, apresentação e voz (Padrão HR 49 e 56) no lugar da lista aberta e das boas-vindas
let APRES = null;
function comAjudaDemo(html) {
  if (!APRES) return html;
  html = html.replace('<div class="vhead-r">', `<div class="vhead-r">${APRES.botao()}<button class="ib aj-b" data-act="ajuda" aria-label="Como usar esta tela" title="Como usar esta tela">?</button>`);
  const c = APRES.card(S.view), i = html.indexOf('</header>');
  return i < 0 ? c + html : html.slice(0, i + 9) + c + html.slice(i + 9);
}
function comAjuda(html) {
  if (APRES && !ehBarbeiro()) return comAjudaDemo(html);
  const a = textoAjuda(); if (!a) return html;
  const k = 'bb_aj_' + chaveAjuda() + '_' + papelAjuda(); let visto = false; try { visto = LS.getItem(k) === '1'; } catch {}
  html = html.replace('<div class="vhead-r">', `<div class="vhead-r"><button class="ib aj-b" data-act="ajuda" aria-label="Como usar esta tela" title="Como usar esta tela">?</button>`);
  if (visto) return html;
  const box = `<div class="aj-box"><div class="aj-t">${ICO.info || ICO.bell}<b>${esc(a.t)}</b></div><ul>${a.l.map(x => `<li>${x}</li>`).join('')}</ul><button class="btn sm" data-act="ajudaOk" data-k="${k}">Entendi</button></div>`;
  const i = html.indexOf('</header>');
  return i < 0 ? box + html : html.slice(0, i + 9) + box + html.slice(i + 9);
}
ACT.ajudaOk = el => { try { LS.setItem(el.dataset.k, '1'); } catch {} render(); };
ACT.ajuda = () => { if (APRES && !ehBarbeiro()) { APRES.ajuda(S.view); $('#view').scrollTop = 0; return; } try { LS.removeItem('bb_aj_' + chaveAjuda() + '_' + papelAjuda()); } catch {} render(); $('#view').scrollTop = 0; };
async function carregarApres() {
  try {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '../kit/apresentacao/apresentacao.css?v=2'; document.head.append(css);
    await new Promise((ok, no) => { const j = document.createElement('script'); j.src = '../kit/apresentacao/apresentacao.js?v=2'; j.onload = ok; j.onerror = no; document.head.append(j); });
    const { ligarApresentacao } = await import('./apresentacao-demo.js?v=1');
    APRES = ligarApresentacao({ ir: v => { if (S.view !== v) { S.view = v; if (v === 'caixa') S.caixaDia = hoje(); render(); $('#view').scrollTop = 0; } }, redesenha: () => render(), nome: esc(S.bar.nome) });
    S._bvChk = 0; render();
  } catch (e) { console.warn('apresentação', e); }
}
// ======================================================= BOAS-VINDAS (apresentação guiada na 1ª vez de cada pessoa neste aparelho)
const PASSOS_BV = () => {
  const n = esc(prim(DB.user?.nome || '')), b = esc(S.bar?.nome || 'sua barbearia');
  if (ehBarbeiro()) return [
    { t: `Bem-vindo${n ? ', ' + n : ''}! 👋`, x: `Este é o sistema da <b>${b}</b>. Em 1 minuto eu mostro o que você usa no dia a dia.` },
    { v: 'meu', t: 'Sua tela', x: 'Aqui aparecem <b>seu dinheiro</b> do mês (comissão menos vales) e <b>sua fila</b>: quem está na cadeira e quem vem depois.' },
    { v: 'meu', t: 'Tempo de cada corte', x: 'Toque em <b>Começar</b> e em <b>Terminei</b>. O sistema mostra quanto você levou em cada corte e a sua média.' },
    { v: 'agenda', t: 'Sua agenda', x: 'Os horários marcados com você, inclusive os que o cliente marcou sozinho pelo link.' },
    { v: 'mais', t: 'Pedidos ao dono', x: 'Precisa de adiantamento ou sair mais cedo? Peça pelo sistema e o dono libera.', fim: true },
  ];
  const P = [
    { t: `Bem-vindo${n ? ', ' + n : ''}! 👋`, x: `Este é o sistema da <b>${b}</b>. Em 2 minutos eu mostro como fica o dia a dia. Toque em <b>Próximo</b>.` },
    { v: 'balcao', t: 'Balcão: o dia a dia', x: 'Cada coluna é um barbeiro. Chegou cliente sem marcar? <b>Chegou cliente sem marcar</b>. Terminou o corte? <b>Terminou</b> e cobre: vai direto pro caixa.' },
    { v: 'agenda', t: 'Agenda', x: 'Toque num horário vazio pra marcar. Quem agenda pelo link aparece tracejado até você confirmar.' },
    ...(podeCaixa() ? [{ v: 'caixa', t: 'O caixa se monta sozinho', x: 'Tudo que é cobrado entra aqui na hora. <b>Na gaveta</b> mostra quanto tem que ter em dinheiro. Vendeu produto? <b>Vender perfume / bebida / produto</b>.' }] : []),
    { v: 'clientes', t: 'Clientes e fidelidade', x: 'Cada cliente tem a ficha com as visitas, quanto gastou e os selos do cartão fidelidade. Fale com ele no WhatsApp com um toque.' },
    { v: 'zap', t: 'WhatsApp da barbearia', x: 'As mensagens dos clientes chegam aqui. Com a assistente ligada, ela responde preço e horário e marca sozinha.' },
  ];
  if (dono()) P.push(
    { v: 'mais', t: '1º passo: seus serviços e preços', x: 'Em <b>Ajustes</b>, toque em <b>Serviços e preços</b>.<br>• Toque num serviço pra mudar o <b>Preço (R$)</b> e a <b>Duração</b> (quantos minutos leva). É a duração que monta a agenda: corte de 30 min ocupa 30 min.<br>• Falta algum (degradê, pigmentação, luzes)? Toque em <b>+ Novo serviço</b>, dê o nome, o preço e os minutos.<br>• Não faz algum? Desative ou apague.' },
    { v: 'mais', t: '2º passo: horários e equipe', x: 'Em <b>Horários</b>, marque os dias e o horário de abrir e fechar.<br>Em <b>Equipe</b>, cadastre cada barbeiro com o Gmail dele e a % de comissão. Trabalha sozinho? Deixe só você.' },
    { v: 'zap', t: '3º passo: ligar a assistente no WhatsApp', x: 'A assistente responde os clientes, passa preço e horário vago e marca sozinha.<br>• No <b>computador do balcão</b>, baixe e abra o <b>programa da barbearia</b> (Ajustes → Instalar no computador).<br>• No programa, vá em <b>WhatsApp</b> → <b>Conectar</b>.<br>• No celular da barbearia: WhatsApp → <b>Aparelhos conectados</b> → <b>Conectar aparelho</b> e leia o QR Code da tela.<br>• Deixe ligado <b>Assistente responde, marca horário e coloca na fila</b>.<br>• Toque em <b>Testar a assistente</b> pra conversar com ela como se fosse cliente.' },
    { v: 'mais', t: '4º passo: link de agendamento', x: 'Em <b>Link de agendamento</b>, toque em <b>Copiar</b> e coloque na bio do Instagram e no status do WhatsApp: o cliente marca sozinho, 24 horas.' },
  );
  P.push({ t: 'Pronto! 🎉', x: 'Toda tela tem um botão <b>?</b> lá em cima que explica de novo. Qualquer dúvida, chame a HR Smart no WhatsApp.', fim: true });
  return P;
};
// Terminar o cadastro: uma bolha pra cada coisa que falta (só as que faltam), com o botão que leva ao lugar certo
const VIEW_FALTA = { pag: 'zap', end: 'mais', local: 'clientes', prog: 'balcao' };
const PASSOS_CAD = () => {
  const n = esc(prim(DB.user?.nome || '')), falta = listaFalta().filter(x => !x.ok);
  return [
    { t: `Falta pouco${n ? ', ' + n : ''}!`, x: `${falta.length === 1 ? 'Falta <b>1 coisa</b>' : `Faltam <b>${falta.length} coisas</b>`} pra Bia e o cartão fidelidade funcionarem 100%. Eu te mostro uma por uma, leva poucos minutos.` },
    ...falta.map(f => ({ k: f.k, v: VIEW_FALTA[f.k], ...(f.k === 'local' ? { tab: 'fid' } : {}), t: f.t, x: `<small class="bv-sub">${f.s}</small><ol class="bv-ol">${f.p.map(t => `<li>${t}</li>`).join('')}</ol>`, act: f.act, bt: f.bt })),
    { t: 'Tudo certo!', x: 'Quando terminar, os cards de <b>Falta ajustar</b> somem sozinhos. Quer ver de novo? Toque em qualquer card que ainda estiver lá.', fim: true },
  ];
};
// Novidades da versão (aparece uma vez pra cada pessoa que já conhecia o sistema)
const PASSOS_NOV = () => {
  const n = esc(prim(DB.user?.nome || '')), fidOn = !!S.bar.fidelidade?.ativo;
  if (ehBarbeiro()) return [
    { t: `Novidade${n ? ', ' + n : ''}! 💳`, x: 'Agora o cliente tem o <b>cartão fidelidade no celular</b>. Cortou e pagou, o selo entra sozinho no cartão dele.' },
    { t: 'QR na hora de cobrar', x: 'Na <b>primeira vez</b> que o cliente paga, aparece um <b>QR</b> na tela. Mostre pra ele: aponta a câmera do celular e toca em <b>Salvar no Google Carteira</b>. Depois toque em <b>Pronto</b>. Nas próximas vezes não aparece mais.' },
    { t: 'O que muda pra você', x: 'É só cobrar normal: o selo entra sozinho e quem salvou na Carteira recebe <b>"Parabéns! +1 selo, faltam X"</b> no celular. Cliente sem o cartão? Abra a ficha dele → <b>QR</b>.', fim: true },
  ];
  const P = [
    { t: `Novidade${n ? ', ' + n : ''}! 💳`, x: 'Chegou a <b>fidelidade digital</b>: o cliente tem o cartão de selos no celular, o sistema chama de volta quem sumiu e avisa quem está perto do dia de cortar. Em 1 minuto eu mostro.' },
    { v: 'clientes', tab: 'fid', t: 'Painel Fidelidade', x: 'Em <b>Clientes</b>, toque em <b>💳 Fidelidade</b>. Aqui você vê quantos têm selos, quem já ganhou o prêmio, <b>quem sumiu e quem voltou</b> (os laranja voltaram) e o <b>Top 20</b> clientes.' },
    { v: 'clientes', tab: 'fid', t: 'QR na hora de cobrar', x: 'Na <b>primeira vez</b> que o cliente paga, aparece um <b>QR do cartão dele</b> na tela (cada cliente tem o seu). Vire a tela pro cliente: ele aponta a câmera, abre o cartão e toca em <b>Salvar no Google Carteira</b> (no iPhone: salvar na tela inicial). Toque em <b>Pronto</b>. Nas próximas vezes o QR não aparece mais.' },
    { v: 'clientes', tab: 'fid', t: 'Cliente sem o cartão?', x: 'Não salvou na hora ou trocou de celular? Abra a ficha do cliente e, em <b>Cartão digital</b>: <b>QR</b> mostra o QR de novo, <b>Mandar</b> envia o link pelo WhatsApp e <b>Ver</b> abre o cartão.' },
    { v: 'clientes', tab: 'fid', t: '🎉 Parabéns no celular', x: 'Quem salvou na <b>Google Carteira</b> recebe uma notificação a cada selo: <b>"Parabéns! +1 selo. Faltam 3 pro seu corte grátis"</b>, e quando completa, <b>"Completou o cartão!"</b>. Não é WhatsApp, é o próprio celular que avisa.' },
    { v: 'clientes', tab: 'fid', t: 'Cortou e pagou: cartão preenchido', x: 'Cobrou o corte, o selo entra <b>na hora</b> no cartão do cliente. Logo depois, a Bia manda só um <b>obrigada</b>. Pra convidar a voltar, ela só chama quem cortou há pelo menos 7 dias, não está no salão, não tem horário marcado e não conversou nos últimos 2 dias.' },
    { v: 'clientes', tab: 'fid', t: 'Chamar de volta quem sumiu', x: 'O sistema aprende de <b>quantos em quantos dias</b> cada cliente corta. Passou muito do ritmo, ele manda: "Faz 30 dias do seu último corte… faltam 2 selos pro seu corte grátis". Até 8 por dia. Quem responder <b>parar</b> não recebe mais.' + (dono() ? '<br>Ligue em <b>Chamar de volta quem está sumindo</b>, no topo do painel.' : '') },
    { v: 'clientes', tab: 'fid', t: '📣 Cadeira livre agora', x: 'Ficou um horário vago? Toque em <b>Cadeira livre agora</b>: aparece quem está perto do dia de cortar. Marque quem avisar e toque em <b>Avisar</b>.' },
  ];
  if (dono()) P.push({ v: 'clientes', tab: 'fid', t: 'Aviso quando passar na frente', x: 'Cliente com Android pode salvar o cartão no <b>Google Carteira</b>: quando ele passa perto da barbearia, o próprio celular mostra o cartão.<br>Pra ligar: <b>Meta e prêmio</b> → passo 4 → <b>Marcar agora</b> (estando <b>dentro da barbearia</b>) e ligue o botão do Google Carteira.' });
  if (!fidOn && dono()) P.push({ v: 'clientes', t: 'Primeiro: ligar a fidelidade', x: 'A fidelidade está desligada. Em <b>Clientes</b>, abra um cliente e toque em <b>Fidelidade</b> → escolha a meta e o prêmio → ligue <b>Fidelidade ligada</b>.' });
  P.push({ t: 'Pronto! 🎉', x: 'Pra ver de novo: <b>Ajustes → Ver as novidades</b>. Qualquer dúvida, chame a HR Smart no WhatsApp.', fim: true });
  return P;
};
const chaveNov = () => 'bb_nov_fid3_' + (DB.bid || '') + '_' + papelAjuda();
const chaveBV = () => 'bb_bv_' + (DB.bid || '') + '_' + papelAjuda();
function boasVindas(i = 0, modo = S.bvModo || 'bv') {
  if (S.lic?.bloqueado) return;
  S.bvModo = modo; const P = S.bvLista && modo === 'cad' ? S.bvLista : modo === 'nov' ? PASSOS_NOV() : modo === 'cad' ? (S.bvLista = PASSOS_CAD()) : PASSOS_BV(); i = Math.max(0, Math.min(P.length - 1, i)); const p = P[i]; S.bv = i;
  if (p.tab && S.cliTab !== p.tab) { S.cliTab = p.tab; if (S.view === p.v) render(); if ($('#view')) $('#view').scrollTop = 0; }
  document.querySelectorAll('.bv-alvo').forEach(e => e.classList.remove('bv-alvo'));
  if (p.v && S.view !== p.v) { S.view = p.v; render(); if ($('#view')) $('#view').scrollTop = 0; }
  let el = $('#bv'); if (!el) { el = document.createElement('div'); el.id = 'bv'; document.body.append(el); }
  el.innerHTML = `<div class="bv-cab"><span>${modo === 'nov' ? 'Novidades' : modo === 'cad' ? 'Terminar o cadastro' : 'Conhecendo o sistema'} · ${i + 1}/${P.length}</span><button class="ib" data-bv="x" aria-label="Fechar">✕</button></div>
    <div class="bv-bar"><i style="width:${((i + 1) / P.length) * 100}%"></i></div><h3>${p.t}</h3><div class="bv-x">${p.x}</div>${feitoCad(p) ? '<div class="bv-ok">✓ Feito! Pode ir pro próximo.</div>' : ''}
    <div class="bv-bts">${i ? '<button class="btn" data-bv="ant">Voltar</button>' : '<button class="btn ghost" data-bv="x">Pular</button>'}${p.act && !feitoCad(p) ? `<button class="btn primary" data-bv="faz">${esc(p.bt || 'Fazer agora')}</button><button class="btn ghost" data-bv="prox">Depois</button>` : `<button class="btn primary" data-bv="prox">${p.fim ? (modo === 'cad' ? 'Fechar' : 'Começar a usar') : 'Próximo'}</button>`}</div>`;
  el.style.display = '';
  el.querySelector('[data-bv=faz]')?.addEventListener('click', () => fazCad(p, i));
  el.querySelectorAll('[data-bv=x]').forEach(b => b.onclick = fimBV);
  el.querySelector('[data-bv=prox]').onclick = () => p.fim ? fimBV() : boasVindas(i + 1);
  el.querySelector('[data-bv=ant]')?.addEventListener('click', () => boasVindas(i - 1));
  setTimeout(() => { const a = p.v && [...document.querySelectorAll(`#bottomNav [data-v="${p.v}"], #sideNav [data-v="${p.v}"]`)].find(e => e.offsetParent); if (a) a.classList.add('bv-alvo'); }, 80);
}
function fimBV() { S.bv = null; clearInterval(S._cadT); S.bvLista = null; try { LS.setItem(S.bvModo === 'nov' ? chaveNov() : S.bvModo === 'cad' ? chaveCad() : chaveBV(), '1'); } catch { } S.bvModo = null; $('#bv')?.remove(); document.querySelectorAll('.bv-alvo').forEach(e => e.classList.remove('bv-alvo')); }
function talvezBoasVindas() { if (DB.modo === 'demo' && !APRES && !ehBarbeiro()) return; if (S._bvChk || !S.bar || !DB.user) return; S._bvChk = 1; if (APRES && !ehBarbeiro()) { setTimeout(APRES.convite, 3800); return; } let visto = false; try { visto = LS.getItem(chaveBV()) === '1'; } catch { } if (!visto) setTimeout(() => boasVindas(0, 'bv'), 3800); // depois da abertura animada
  else { let nov = false, cad = false; try { nov = LS.getItem(chaveNov()) === '1'; cad = LS.getItem(chaveCad()) === '1'; } catch { } if (!nov) setTimeout(() => boasVindas(0, 'nov'), 3800); else if (!cad && dono() && DB.modo !== 'demo' && listaFalta().some(x => !x.ok)) setTimeout(() => ACT.terminarCad(), 3800); } }
ACT.boasVindas = () => APRES && !ehBarbeiro() ? window.HRTour.iniciar(window.HRTour.geral(), window.HRTour.op) : boasVindas(0, 'bv');
// "Fazer agora": a bolha sai da frente, abre o lugar certo e volta quando a janela fecha (marcando feito se já ficou pronto)
const chaveCad = () => 'bb_cad_' + (DB.bid || '') + '_' + hoje();
const feitoCad = p => !!p.k && !!listaFalta().find(x => x.k === p.k)?.ok;
function fazCad(p, i) {
  const el = $('#bv'); if (el) el.style.display = 'none';
  document.querySelectorAll('.bv-alvo').forEach(e => e.classList.remove('bv-alvo'));
  ACT[p.act]?.(document.createElement('button'));
  clearInterval(S._cadT); let abriu = false;
  S._cadT = setInterval(() => { const ab = sheetAberto(); if (ab) abriu = true; if (abriu && !ab) { clearInterval(S._cadT); setTimeout(() => boasVindas(feitoCad(p) && i + 1 < (S.bvLista?.length || 0) ? i + 1 : i, 'cad'), 400); } }, 500);
}
ACT.terminarCad = el => { S.bvLista = null; const P = PASSOS_CAD(); S.bvLista = P; const k = el?.dataset?.k; const i = k ? Math.max(0, P.findIndex(x => x.k === k)) : 0; boasVindas(i, 'cad'); };
ACT.novidades = () => boasVindas(0, 'nov');

// ======================================================= ANIMAÇÕES (leves: só opacidade e posição, roda liso até em celular simples)
const semAnim = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
function animarEntrada() {
  if (semAnim()) return;
  const v = $('#view'); clearTimeout(S._tAnim);
  [...v.children].slice(0, 16).forEach((el, i) => el.style.setProperty('--i', i));
  v.classList.remove('v-in'); void v.offsetWidth; v.classList.add('v-in');
  S._tAnim = setTimeout(() => v.classList.remove('v-in'), 1100);
  $$('.nav-i.on svg, #bottomNav .on svg').forEach(el => { el.classList.remove('pop'); void el.getBoundingClientRect(); el.classList.add('pop'); });
  $$('.nav-i.on').forEach(b => GS?.toca(b));
  if (GS && ['agenda', 'clientes'].includes(S.view)) try { const l = $('#view [data-puxa]'); if (l && !matchMedia('(pointer:fine)').matches && !localStorage.getItem('barb_puxou')) { localStorage.setItem('barb_puxou', 1); setTimeout(() => GS.mostraPuxar($('#view [data-puxa]')), 1100); } } catch {}
  contarNumeros(v);
}
// Os valores grandes (R$ e contagens) sobem de 0 até o valor quando a tela abre
function contarNumeros(raiz) {
  const els = [...raiz.querySelectorAll('.kpi b, .meu-c b, .pg-v.tot b, .rel-k b')].slice(0, 12);
  for (const el of els) {
    const txt = el.textContent.trim(), m = txt.match(/^(-?)R\$\s?([\d.]+),(\d{2})$/), inteiro = /^\d{1,5}$/.test(txt);
    if (!m && !inteiro) continue;
    const alvo = m ? +(m[2].replace(/\./g, '') + '.' + m[3]) * (m[1] ? -1 : 1) : +txt; if (!alvo) continue;
    const t0 = performance.now(), dur = 650;
    const passo = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); if (!el.isConnected) return; el.textContent = k < 1 ? (m ? brl(alvo * e) : String(Math.round(alvo * e))) : txt; if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
}
function topo(titulo, sub = '', direita = '') {
  return `<header class="vhead"><div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="vhead-r">${direita}</div></header>`;
}

// ======================================================= AGENDA
const RH = 54; // altura de cada linha da grade
function agsDoDia(d, b = 'todos') {
  return S.ags.filter(a => a.data === d && a.status !== 'cancelado' && (b === 'todos' || a.barbeiroId === b))
    .sort((a, c) => a.hora.localeCompare(c.hora));
}
function vAgenda() {
  const d = S.dia, h = horarioDoDia(S.bar, d), iv = intervalo(S.bar);
  if (!dono() && meuBarbeiro() && S.filtroB === 'todos' && !S._filtroTocado) S.filtroB = meuBarbeiro();
  if (ehBarbeiro()) S.filtroB = meuBarbeiro(); // barbeiro vê só a agenda dele
  const barbs = ehBarbeiro() ? ativosB().filter(b => b.id === meuBarbeiro()) : ativosB();
  const mostra = S.filtroB === 'todos' ? barbs : barbs.filter(b => b.id === S.filtroB);
  const lista = agsDoDia(d, S.filtroB);
  const validos = lista.filter(a => a.status !== 'faltou');
  const previsto = validos.reduce((s, a) => s + (a.pagamento?.total ?? a.valor ?? 0), 0);
  const recebido = lista.filter(a => a.status === 'concluido').reduce((s, a) => s + (a.pagamento?.total || 0), 0);
  const pend = S.ags.filter(a => a.status === 'pendente' && a.data >= hoje() && (dono() || a.barbeiroId === meuBarbeiro()));

  const strip = Array.from({ length: 7 }, (_, i) => addDays(d, i - 3)).map(x => {
    const dt = parseYmd(x), n = agsDoDia(x, ehBarbeiro() ? meuBarbeiro() : undefined).filter(a => OCUPA.includes(a.status)).length;
    return `<button class="day ${x === d ? 'on' : ''} ${x === hoje() ? 'today' : ''} ${horarioDoDia(S.bar, x).aberto ? '' : 'closed'}" data-act="dia" data-d="${x}">
      <small>${DOW[dt.getDay()]}</small><b>${dt.getDate()}</b><i>${n ? n : ''}</i></button>`;
  }).join('');

  const chips = barbs.length > 1 ? `<div class="chips">
      <button class="chip ${S.filtroB === 'todos' ? 'on' : ''}" data-act="filtroB" data-b="todos">Todos</button>
      ${barbs.map(b => `<button class="chip ${S.filtroB === b.id ? 'on' : ''}" data-act="filtroB" data-b="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`).join('')}
    </div>` : '';

  const usarGrade = mostra.length === 1 || largo();
  let corpo;
  if (!h.aberto && !lista.length) corpo = `<div class="vazio">${ICO.store}<b>Fechado neste dia</b><span>Altere os horários em Ajustes, se precisar.</span></div>`;
  else if (usarGrade) corpo = grade(d, h, mostra, iv);
  else corpo = listaAg(lista);

  return `
  ${topo(d === hoje() ? 'Hoje' : dataBonita(d).split(',')[0], dataBonita(d) + (h.aberto ? ` · ${h.ini}–${h.fim}` : ' · fechado'),
    `<button class="ib" data-act="diaMv" data-n="-1" aria-label="Dia anterior">${ICO.l}</button>
     ${d !== hoje() ? `<button class="btn sm" data-act="dia" data-d="${hoje()}">Hoje</button>` : ''}
     <label class="ib" aria-label="Escolher data">${ICO.agenda}<input type="date" class="hid-date" data-in="diaPick" value="${d}"></label>
     <button class="ib" data-act="diaMv" data-n="1" aria-label="Próximo dia">${ICO.r}</button>
     ${d <= hoje() ? `<button class="btn sm" data-act="jaCortou" data-d="${d}">${ICO.scissor}Já cortou</button>` : ''}
     <button class="btn primary sm hide-m" data-act="novoAg">${ICO.plus}Agendar</button>`)}
  <div class="days">${strip}</div>
  ${d === hoje() ? faixaTempos() : ''}
  ${choques().length ? `<button class="banner" data-act="verChoques">${ICO.bell}<span><b>Dois clientes no mesmo horário</b> toque para resolver</span>${ICO.r}</button>` : ''}${pend.length ? `<button class="banner" data-act="verPendentes">${ICO.bell}<span><b>${pend.length} agendamento${pend.length > 1 ? 's' : ''} online</b> aguardando confirmação</span>${ICO.r}</button>` : ''}
  <div class="ag-barra">${chips || '<span></span>'}<div class="ag-res"><span><b>${validos.length}</b> atendimento${validos.length === 1 ? '' : 's'}</span><span>Previsto <b>${brl(previsto)}</b></span><span>Recebido <b class="ok">${brl(recebido)}</b></span></div></div>
  ${corpo}`;
}

function cardAg(a, compacto = false, naGrade = false) {
  const b = barb(a.barbeiroId), st = STATUS[a.status] || STATUS.confirmado;
  const fim = toHM(toMin(a.hora) + (a.duracao || 30));
  const serv = (a.servicos || []).map(s => s.nome).join(' + ');
  const fimTag = a.status === 'concluido' ? `<span class="ag-ok">${ICO.check}${brl(a.pagamento?.total ?? a.valor)}</span>` : a.status === 'confirmado' ? '' : `<span class="st ${st.cor}">${st.nome}</span>`;
  const onl = a.status === 'concluido' ? '' : a.origem === 'online' ? '<span class="tag">online</span>' : a.origem === 'whatsapp' ? '<span class="tag zap">💬 WhatsApp</span>' : '';
  if (compacto && naGrade) return `<button class="ag mini st-${a.status}" data-act="abrirAg" data-id="${a.id}" style="--c:${b.cor}">
    <span class="ag-t">${a.hora}</span><span class="ag-n">${esc(a.clienteNome || 'Cliente')}</span>${onl}${fimTag}</button>`;
  if (naGrade) return `<button class="ag st-${a.status}" data-act="abrirAg" data-id="${a.id}" style="--c:${b.cor}">
    <div class="ag-h"><span class="ag-t">${a.hora}–${fim}</span>${onl}${fimTag}</div>
    <div class="ag-n">${esc(a.clienteNome || 'Cliente')}</div><div class="ag-s">${esc(serv)}</div></button>`;
  const pux = ['confirmado', 'atendendo'].includes(a.status) ? puxa({ d: ['Cobrar', 'comanda', { id: a.id }], ...(a.status === 'confirmado' && (a.clienteTel || cli(a.clienteId)?.tel) ? { e: ['Lembrar', 'lembrarAg', { id: a.id }] } : {}) }) : '';
  return `<button class="ag st-${a.status}" data-act="abrirAg" data-id="${a.id}" style="--c:${b.cor}"${pux}>
    <div class="ag-h"><span class="ag-t">${a.hora}–${fim}</span>${a.origem === 'online' ? '<span class="tag">online</span>' : a.origem === 'whatsapp' ? '<span class="tag zap">💬 WhatsApp</span>' : ''}<span class="st ${st.cor}">${st.nome}</span></div>
    <div class="ag-n">${esc(a.clienteNome || 'Cliente')}</div>
    ${compacto ? '' : `<div class="ag-s">${esc(serv)}</div>`}
    ${compacto ? '' : `<div class="ag-f">${S.filtroB === 'todos' && !naGrade ? `<span><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</span>` : '<span></span>'}<b>${brl(a.pagamento?.total ?? a.valor)}</b></div>`}
  </button>`;
}

function listaAg(lista) {
  const d = S.dia, ehHoje = d === hoje(), agora = agoraMin();
  const feitos = lista.filter(a => ['concluido', 'faltou'].includes(a.status));
  const itens = lista.filter(a => !feitos.includes(a)).map(a => ({ t: toMin(a.hora), html: cardAg(a) }));
  const bs = S.filtroB === 'todos' ? ativosB() : ativosB().filter(b => b.id === S.filtroB);
  for (const b of bs) for (const x of ausDe(b.id, d)) if (!ehHoje || toMin(x.fim) > agora)
    itens.push({ t: toMin(x.ini), html: `<button class="ausbox lin" data-act="verAus" data-id="${x.id}"><b>${esc(curto(b.nome))} fora · ${esc(x.motivo || 'Saída')}</b><span>${x.ini}–${x.fim}</span></button>` });
  if (ehHoje) for (const x of planoBalcao().fila) if (bs.some(b => b.id === x.barbeiroId))
    itens.push({ t: x.inicio, html: `<button class="chegbox lin" data-act="menuFila" data-id="${x.f.id}"><span class="cb-h"><b>~${toHM(x.inicio)}</b><i>chegada · ${esc(curto(barb(x.barbeiroId).nome))}</i></span><span class="cb-n">${esc(x.f.nome)}</span></button>` });
  itens.sort((a, b) => a.t - b.t);
  if (!itens.length && !feitos.length) return `<div class="vazio">${ICO.agenda}<b>Nenhum agendamento</b><span>Toque em + para marcar um horário.</span></div>`;
  let html = feitos.length ? `<button class="feitos" data-act="verFeitos">${ICO.check}<span><b>${feitos.length} já atendido${feitos.length > 1 ? 's' : ''}</b> ${S.verFeitos ? 'toque pra esconder' : 'toque pra ver'}</span>${S.verFeitos ? ICO.x : ICO.r}</button>` : '';
  if (S.verFeitos) html += feitos.map(a => cardAg(a, true)).join('');
  let marcou = !ehHoje;
  for (const it of itens) {
    if (!marcou && it.t > agora) { html += `<div class="agora-l" id="agoraMark"><span>agora ${toHM(agora)}</span></div>`; marcou = true; }
    html += it.html;
  }
  if (!marcou) html += `<div class="agora-l" id="agoraMark"><span>agora ${toHM(agora)}</span></div>`;
  return `<div class="lista">${html}</div>`;
}
ACT.verFeitos = () => { S.verFeitos = !S.verFeitos; render(); };

function grade(d, h, barbs, ivC) {
  const iv = ivC * Math.ceil(15 / ivC); // intervalo de 5 ou 10 min: uma linha a cada 15 ou 20, senão a agenda fica comprida demais
  const lista = agsDoDia(d).filter(a => barbs.some(b => b.id === a.barbeiroId)), avs = avulsosDoDia(S.bar, d).map(toMin);
  let ini = toMin(h.ini), fim = toMin(h.fim);
  avs.forEach(m => { ini = Math.min(ini, m); fim = Math.max(fim, m + 30); });
  lista.forEach(a => { ini = Math.min(ini, toMin(a.hora)); fim = Math.max(fim, toMin(a.hora) + (a.duracao || iv)); });
  const certo = 60 % iv === 0 && toMin(h.ini) % iv === 0; // as linhas batem com a hora cheia; senão seguem os horários que o cliente vê
  if (certo) { ini = Math.floor(ini / 60) * 60; fim = Math.ceil(fim / 60) * 60; }
  else { const b0 = toMin(h.ini); ini = b0 - Math.ceil((b0 - ini) / iv) * iv; fim = ini + Math.ceil((fim - ini) / iv) * iv; }
  const linhas = (fim - ini) / iv, alt = linhas * RH;
  const horas = []; for (let m = ini; m < fim; m += iv) horas.push(m);
  const pausa = S.bar.pausa?.ativo ? [toMin(S.bar.pausa.ini), toMin(S.bar.pausa.fim)] : null;
  const ehHoje = d === hoje(), agora = agoraMin(), plano = ehHoje ? planoBalcao() : null;
  const cols = barbs.map(b => {
    const cells = horas.map(m => {
      const semAv = m < toMin(h.ini) || m >= toMin(h.fim) || !h.aberto || (pausa && m >= pausa[0] && m < pausa[1]), av = semAv ? avs.find(x => x >= m && x < m + iv) : undefined, fora = semAv && av === undefined;
      if (av !== undefined && !(d < hoje() || (ehHoje && m + iv <= agora))) return `<div class="cell avulso" data-act="novoAg" data-b="${b.id}" data-h="${toHM(av)}"><span>${toHM(av)} · avulso</span></div>`;
      const passado = d < hoje() || (ehHoje && m + iv <= agora);
      if (passado) return `<div class="cell passou ${fora ? 'fora' : ''}" data-act="jaCortou" data-b="${b.id}" data-h="${toHM(m)}" data-d="${d}"><span>${toHM(m)} · lançar corte feito</span></div>`;
      return `<div class="cell ${fora ? 'fora' : ''}" ${fora ? '' : `data-act="novoAg" data-b="${b.id}" data-h="${toHM(m)}"`}><span>${toHM(m)}</span></div>`;
    }).join('');
    const pausas = ausDe(b.id, d).map(x => { const t0 = Math.max(toMin(x.ini), ini), t1 = Math.min(toMin(x.fim), fim); if (t1 <= t0) return ''; return `<div class="gpos" style="top:${(t0 - ini) / iv * RH + 2}px;height:${Math.max((t1 - t0) / iv * RH - 4, 24)}px"><button class="ausbox" data-act="verAus" data-id="${x.id}"><b>${esc(x.motivo || 'Fora')}</b><span>${x.ini}–${x.fim}</span></button></div>`; }).join('');
    const chegs = (plano ? plano.fila.filter(x => x.barbeiroId === b.id) : []).map(x => {
      const t0 = Math.max(x.inicio, ini), dur = x.f.duracao || 30; if (t0 >= fim) return '';
      return `<div class="gpos" style="top:${(t0 - ini) / iv * RH + 2}px;height:${Math.max(dur / iv * RH - 4, 30)}px"><button class="chegbox" data-act="menuFila" data-id="${x.f.id}"><span class="cb-h"><b>~${toHM(x.inicio)}</b><i>chegada</i></span><span class="cb-n">${esc(x.f.nome)}</span></button></div>`;
    }).join('');
    // atendimentos que se cruzam ficam lado a lado (não um em cima do outro)
    const doB = lista.filter(a => a.barbeiroId === b.id).map(a => ({ a, i: toMin(a.hora), f: toMin(a.hora) + (a.duracao || iv) })).sort((x, y) => x.i - y.i || y.f - x.f);
    let grupo = [], fimG = -1; const fechaG = () => { const n = Math.max(...grupo.map(x => x.l)) + 1; grupo.forEach(x => x.n = n); grupo = []; };
    for (const x of doB) {
      if (grupo.length && x.i >= fimG) fechaG();
      const ocup = grupo.filter(y => y.f > x.i).map(y => y.l); let l = 0; while (ocup.includes(l)) l++;
      x.l = l; grupo.push(x); fimG = Math.max(fimG, x.f);
    }
    if (grupo.length) fechaG();
    const cards = pausas + chegs + doB.map(({ a, l, n }) => {
      const top = (toMin(a.hora) - ini) / iv * RH, hh = Math.max((a.duracao || iv) / iv * RH - 4, 34);
      const lado = n > 1 ? `;left:calc(${l * 100 / n}% + ${l ? 2 : 4}px);right:calc(${(n - l - 1) * 100 / n}% + ${l === n - 1 ? 4 : 2}px)` : '';
      return `<div class="gpos${n > 1 ? ' lado' : ''}" style="top:${top + 2}px;height:${hh}px${lado}">${cardAg(a, hh < 80 || n > 2, true)}</div>`;
    }).join('');
    return `<div class="gcol"><div class="gcol-h"><i class="dot" style="--c:${b.cor}"></i>${esc(b.nome)}</div><div class="gcol-b" style="height:${alt}px">${cells}${cards}</div></div>`;
  }).join('');
  const regua = horas.map(m => `<div class="rh" style="height:${RH}px">${!certo || m % 60 === 0 ? toHM(m) : ''}</div>`).join('');
  const linhaAgora = ehHoje && agora >= ini && agora <= fim ? `<div class="nowline" id="agoraMark" style="top:${(agora - ini) / iv * RH + 38}px"><span>${toHM(agora)}</span></div>` : '';
  const leg = `<div class="legenda-ag"><span><i class="lg-m"></i>Hora marcada</span><span><i class="lg-p"></i>Online, falta confirmar</span>${ehHoje ? '<span><i class="lg-c"></i>Chegou sem marcar (previsão)</span>' : ''}<span><i class="lg-a"></i>Barbeiro fora</span><span><i class="lg-l"></i>Livre: toque pra marcar</span>${d <= hoje() ? '<span><i class="lg-f"></i>Já passou: toque pra lançar corte feito</span>' : ''}</div>`;
  return `<div class="grade" style="--cols:${barbs.length}"><div class="regua"><div class="gcol-h"></div>${regua}</div><div class="gcols">${cols}</div>${linhaAgora}</div>`;
}

function posAgenda() {
  const v = $('#view'), m = $('#agoraMark');
  if (S._agendaPosDia === S.dia) return; S._agendaPosDia = S.dia;
  if (m) { const top = m.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop; v.scrollTop = Math.max(0, top - 260); }
  else v.scrollTop = 0;
}
ACT.dia = el => { S.dia = el.dataset.d; S._agendaPosDia = null; garantirJanela(S.dia); render(); };
ACT.diaMv = el => { S.dia = addDays(S.dia, +el.dataset.n); S._agendaPosDia = null; garantirJanela(S.dia); render(); };
IN.diaPick = el => { if (el.value) { S.dia = el.value; S._agendaPosDia = null; garantirJanela(S.dia); render(); } };
ACT.filtroB = el => { S.filtroB = el.dataset.b; S._filtroTocado = true; render(); };
// soltar um horário: se outro cliente também está nele (encaixe ou marcado sem internet), continua ocupado no nome do outro
function soltaSlot(sid, menos) {
  const o = S.ags.find(x => x.id !== menos && OCUPA.includes(x.status) && x.slots?.includes(sid)); if (!o) return { op: 'del', col: 'slots', id: sid };
  return { op: 'set', col: 'slots', id: sid, data: { data: o.data, hora: celulas(S.bar, o.hora, o.duracao)[o.slots.indexOf(sid)] || o.hora, barbeiroId: o.barbeiroId, agId: o.id } };
}
// dois clientes na mesma hora: só quando o balcão marcou sem internet e um cliente pegou o horário pelo link (encaixe combinado não entra aqui)
const choques = () => { const r = new Map(), h = hoje(), l = S.ags.filter(a => a.data >= h && OCUPA.includes(a.status) && a.status !== 'concluido' && a.slots?.length && (!ehBarbeiro() || a.barbeiroId === meuBarbeiro()));
  l.filter(a => a.semNet).forEach(a => l.forEach(b => { if (b.id !== a.id && b.origem === 'online' && b.slots.some(s => a.slots.includes(s))) r.set([a.id, b.id].sort().join(), [a, b]); })); return [...r.values()]; };
ACT.verChoques = () => sheet(`${sh('Dois clientes no mesmo horário', 'Um foi marcado sem internet. Mude o horário de um deles')}
    <div class="lista">${choques().map(p => p.map(a => `<div class="pend"><div><b>${esc(a.clienteNome)}</b><small>${dataBonita(a.data)} · ${a.hora} · ${esc(curto(barb(a.barbeiroId).nome))}</small><small>${a.semNet ? 'Marcado no balcão sem internet' : 'Marcou pelo link'}</small></div><button class="btn sm" data-act="editarAg" data-id="${a.id}">Mudar</button></div>`).join('')).join('<hr>') || '<p class="muted">Já está tudo certo.</p>'}</div>`);
ACT.verPendentes = () => {
  const pend = S.ags.filter(a => a.status === 'pendente' && a.data >= hoje() && (dono() || a.barbeiroId === meuBarbeiro())).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  sheet(`${sh('Agendamentos online', 'Confirme ou recuse os pedidos que chegaram pelo link')}
    <div class="lista">${pend.map(a => `<div class="pend"><div><b>${esc(a.clienteNome)}</b><small>${dataBonita(a.data)} · ${a.hora} · ${esc(curto(barb(a.barbeiroId).nome))}</small><small>${esc((a.servicos || []).map(s => s.nome).join(' + '))} · ${brl(a.valor)}</small></div>
      <div class="pend-a"><button class="ib red" data-act="recusar" data-id="${a.id}" aria-label="Recusar">${ICO.x}</button><button class="ib green" data-act="confirmar" data-id="${a.id}" data-zap="1" aria-label="Confirmar">${ICO.check}</button></div></div>`).join('') || '<p class="muted">Nada pendente.</p>'}</div>`);
};

// ======================================================= DETALHE DO AGENDAMENTO
function msgConfirma(a) {
  return `Olá, ${a.clienteNome.split(' ')[0]}! Seu horário na *${S.bar.nome}* está confirmado ✂️\n\n📅 ${dataBonita(a.data)}\n⏰ ${a.hora}\n💈 ${(a.servicos || []).map(s => s.nome).join(' + ')} com ${curto(barb(a.barbeiroId).nome)}\n💰 ${brl(a.valor)}\n\nSe não puder vir, avise por aqui. Até lá!`;
}
function msgLembrete(a) {
  return `Fala, ${a.clienteNome.split(' ')[0]}! Passando pra lembrar do seu horário ${a.data === hoje() ? 'hoje' : 'em ' + dataBonita(a.data)} às *${a.hora}* na ${S.bar.nome} 💈\nTe esperamos!`;
}
ACT.lembrarAg = el => { const a = S.ags.find(x => x.id === el.dataset.id), tel = a && (a.clienteTel || cli(a.clienteId)?.tel); if (tel) abrirLink(waLink(tel, msgLembrete(a)), 'Lembrar ' + prim(a.clienteNome), 'Abrir no WhatsApp', msgLembrete(a)); };
ACT.abrirAg = el => abrirAg(el.dataset.id);
function abrirAg(id) {
  const a = S.ags.find(x => x.id === id); if (!a) return;
  const b = barb(a.barbeiroId), st = STATUS[a.status], c = cli(a.clienteId);
  const fim = toHM(toMin(a.hora) + (a.duracao || 30));
  const P = a.pagamento;
  const bt = (act, ico, txt, cls = '') => `<button class="btn ${cls}" data-act="${act}" data-id="${a.id}">${ico}${txt}</button>`;
  let acoes = '';
  const tel = a.clienteTel || c?.tel;
  if (a.status === 'pendente') acoes = bt('confirmar', ICO.check, 'Confirmar', 'primary') + (tel ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(tel, msgConfirma(a))}" data-act="confirmarSilencioso" data-id="${a.id}">${ICO.wa}Confirmar no WhatsApp</a>` : '') + bt('recusar', ICO.x, 'Recusar', 'ghost red');
  else if (a.status === 'confirmado') acoes = bt('iniciar', ICO.play, 'Iniciar atendimento', 'primary') + bt('comanda', ICO.cash, 'Finalizar e cobrar') + (tel ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(tel, msgLembrete(a))}">${ICO.wa}Lembrete</a>` : '') + bt('editarAg', ICO.edit, 'Remarcar', 'ghost') + bt('faltou', ICO.x, 'Faltou', 'ghost') + bt('cancelar', ICO.trash, 'Cancelar', 'ghost red');
  else if (a.status === 'atendendo') acoes = bt('comanda', ICO.cash, 'Finalizar e cobrar', 'primary') + (a.agindoEm ? bt('voltarAgindo', ICO.check, 'Voltou pro cliente', 'ghost') : `<button class="btn ghost" data-act="agindoProx" data-id="${a.id}" data-b="${a.barbeiroId}">${ICO.clock}Produto agindo · atender o próximo</button>`) + bt('editarAg', ICO.edit, 'Editar', 'ghost');
  else if (a.status === 'concluido') acoes = (tel ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(tel, msgRecibo(a))}">${ICO.wa}Enviar recibo</a>` : '') + (!ehBarbeiro() && a.pagamento && a.pagamento.forma !== 'credito_hr' ? bt('corrigirAt', ICO.edit, 'Corrigir', 'ghost') : '') + (dono() ? bt('estornar', ICO.trash, 'Estornar pagamento', 'ghost red') : '');
  else acoes = bt('reagendar', ICO.agenda, 'Agendar de novo', 'primary') + (dono() ? bt('apagarAg', ICO.trash, 'Apagar', 'ghost red') : '');

  sheet(`${sh(esc(a.clienteNome || 'Cliente'), `<span class="st ${st.cor}">${st.nome}</span>${a.origem === 'online' ? ' <span class="tag">agendou online</span>' : a.origem === 'whatsapp' ? ` <span class="tag zap">💬 ${a.criadoPor === 'assistente' ? 'a ' + esc(nomeZap()) + ' marcou' : 'marcado'} pelo WhatsApp</span>` : ''}`)}
    <div class="info">
      <div><small>Quando</small><b>${dataBonita(a.data)} · ${a.hora}–${fim}</b></div>
      <div><small>Barbeiro</small><b><i class="dot" style="--c:${b.cor}"></i>${esc(b.nome)}</b></div>
      <div class="w"><small>Serviços</small><b>${(a.servicos || []).map(s => `${esc(s.nome)} <span class="muted">${brl(s.preco)}</span>`).join('<br>')}</b></div>
      ${tel ? `<div><small>WhatsApp</small><b><a href="${waLink(tel, '')}" target="_blank" rel="noopener">${telBonito(tel)}</a></b></div>` : ''}
      ${c ? `<div><small>Cliente</small><b><button class="lnk" data-act="perfil" data-id="${c.id}">${c.visitas || 0} visitas · ver ficha</button></b></div>` : ''}
      ${a.obs ? `<div class="w"><small>Observação</small><b>${esc(a.obs)}</b></div>` : ''}
      ${P ? `<div class="w pago"><small>Pagamento</small><b>${brl(P.total)} · ${FORMA_NOME(P.forma)}${P.desconto ? ` · desconto ${brl(P.desconto)}` : ''}${P.fidelidade ? ' · 🎁 fidelidade' : ''}</b>
        ${(P.produtos || []).length ? `<small>Produtos: ${P.produtos.map(p => `${p.qtd}× ${esc(p.nome)}`).join(', ')}</small>` : ''}</div>` : `<div><small>Valor</small><b>${brl(a.valor)}</b></div>`}
    </div>
    <div class="acoes">${acoes}</div>`);
}

// Agendamento online chega sem ficha de cliente: acha pelo WhatsApp ou cria uma
function clienteDoAg(a) {
  const c = cli(a.clienteId); if (c) return { c, novo: false };
  const tel = telLimpo(a.clienteTel);
  const ex = S.clientes.find(x => tel && telLimpo(x.tel) === tel); if (ex) return { c: ex, novo: false };
  return { c: { id: novoId(), nome: a.clienteNome, tel, visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje() }, novo: true };
}
async function mudarStatus(id, status, extra = {}) {
  const a = S.ags.find(x => x.id === id); if (!a) return;
  const ops = [];
  if (status === 'confirmado' && !cli(a.clienteId)) {
    const { c, novo } = clienteDoAg(a); extra.clienteId = c.id;
    if (novo) { const { id: cid, ...d } = c; ops.push({ op: 'set', col: 'clientes', id: cid, data: d }); }
  }
  ops.push({ op: 'set', col: 'agendamentos', id, data: { status, ...extra }, merge: true });
  if (!OCUPA.includes(status)) (a.slots || celulas(S.bar, a.hora, a.duracao).map(h => slotId(a.barbeiroId, a.data, h))).forEach(sid => ops.push(soltaSlot(sid, a.id)));
  await DB.batch(ops);
}
ACT.confirmar = async el => {
  const daLista = !!el.closest('.pend'); await mudarStatus(el.dataset.id, 'confirmado'); toast('Confirmado', 'ok');
  if (el.dataset.zap) { const a = S.ags.find(x => x.id === el.dataset.id); const tel = a?.clienteTel || cli(a?.clienteId)?.tel; if (tel) setTimeout(() => abrirLink(waLink(tel, msgConfirma(a)), 'Avisar o cliente', 'Abrir no WhatsApp'), 260); }
  fecharSheet(); if (daLista) setTimeout(() => { if (S.ags.some(a => a.status === 'pendente' && a.data >= hoje())) ACT.verPendentes(); }, 240);
};
ACT.confirmarSilencioso = el => { setTimeout(async () => { await mudarStatus(el.dataset.id, 'confirmado'); fecharSheet(); }, 300); return 'nav'; };
ACT.recusar = async el => {
  const a = S.ags.find(x => x.id === el.dataset.id), daLista = !!el.closest('.pend');
  if (!await pergunta(`Recusar o horário de ${a.clienteNome}?`)) return;
  await mudarStatus(a.id, 'cancelado', { canceladoEm: new Date().toISOString() });
  const tel = a.clienteTel; fecharSheet();
  if (tel && await pergunta('Avisar o cliente no WhatsApp?')) setTimeout(() => abrirLink(waLink(tel, `Olá, ${a.clienteNome.split(' ')[0]}! Infelizmente não conseguimos te atender ${dataBonita(a.data)} às ${a.hora}. Quer escolher outro horário? ${linkOnline()}`), 'Avisar o cliente', 'Abrir no WhatsApp'), 260);
  if (daLista) setTimeout(() => { if (S.ags.some(a => a.status === 'pendente' && a.data >= hoje())) ACT.verPendentes(); }, 240);
};
ACT.iniciar = async el => { const a0 = S.ags.find(x => x.id === el.dataset.id); await mudarStatus(el.dataset.id, 'atendendo', { inicioReal: new Date().toISOString(), chegouEm: a0?.chegouEm || new Date().toISOString() }); fecharSheet(); toast('Atendimento iniciado'); };
ACT.faltou = async el => { if (!await pergunta('Marcar que o cliente faltou?')) return; await mudarStatus(el.dataset.id, 'faltou'); fecharSheet(); };
ACT.cancelar = async el => { if (!await pergunta('Cancelar este agendamento?')) return; await mudarStatus(el.dataset.id, 'cancelado', { canceladoEm: new Date().toISOString() }); fecharSheet(); toast('Cancelado'); };
ACT.apagarAg = async el => { if (!await pergunta('Apagar de vez este registro?')) return; await DB.del('agendamentos', el.dataset.id); fecharSheet(); };
ACT.estornar = async el => {
  const a = S.ags.find(x => x.id === el.dataset.id); if (!a?.pagamento) return;
  if (!await pergunta(`Estornar ${brl(a.pagamento.total)}? O atendimento volta para "Confirmado" e o estoque/fidelidade são devolvidos.`)) return;
  const ops = [{ op: 'set', col: 'agendamentos', id: a.id, data: { ...a, id: undefined, status: 'confirmado', pagamento: null }, merge: false }];
  (a.pagamento.produtos || []).forEach(p => { const pr = S.prodTodos.find(x => x.id === p.id); if (pr) ops.push({ op: 'set', col: 'produtos', id: pr.id, inc: { estoque: p.qtd } }); });
  const c = cli(a.clienteId);
  if (c) ops.push({ op: 'set', col: 'clientes', id: c.id, data: { visitas: Math.max(0, (c.visitas || 1) - 1), totalGasto: Math.max(0, (c.totalGasto || 0) - a.pagamento.total), selos: a.pagamento.fidelidade ? (c.selos || 0) + (S.bar.fidelidade?.meta || 10) : Math.max(0, (c.selos || 1) - 1) }, merge: true });
  await DB.batch(ops); fecharSheet(); toast('Pagamento estornado');
};
function msgRecibo(a) {
  const P = a.pagamento || {};
  return `*${S.bar.nome}* — Recibo\n${dataBonita(a.data)}\n\n${(a.servicos || []).map(s => `• ${s.nome} — ${brl(s.preco)}`).join('\n')}${(P.produtos || []).map(p => `\n• ${p.qtd}× ${p.nome} — ${brl(p.preco * p.qtd)}`).join('')}${P.desconto ? `\nDesconto: -${brl(P.desconto)}` : ''}\n\n*Total: ${brl(P.total)}* (${FORMA_NOME(P.forma)})${S.bar.fidelidade?.ativo ? `\n\n🎁 Fidelidade: ${cli(a.clienteId)?.selos ?? 0}/${S.bar.fidelidade.meta} cortes` : ''}\n\nValeu pela preferência! 💈`;
}

// ======================================================= FORMULÁRIO DE AGENDAMENTO
let F = null;
ACT.novoAg = el => formAg(null, { barbeiroId: el?.dataset?.b, hora: el?.dataset?.h, clienteId: el?.dataset?.cli });
ACT.editarAg = el => { fecharSheet(); formAg(S.ags.find(a => a.id === el.dataset.id)); };
ACT.reagendar = el => {
  const a = S.ags.find(x => x.id === el.dataset.id); fecharSheet();
  formAg(null, { clienteId: a.clienteId, clienteNome: a.clienteNome, clienteTel: a.clienteTel, servicos: (a.servicos || []).map(s => s.id), barbeiroId: a.barbeiroId });
};
ACT.fab = () => S.view === 'clientes' ? formCliente() : S.view === 'balcao' ? ACT.chegou() : formAg();

function formAg(ag, pre = {}) {
  const c = cli(ag?.clienteId || pre.clienteId);
  const bPadrao = pre.barbeiroId || ag?.barbeiroId || (S.filtroB !== 'todos' ? S.filtroB : (meuBarbeiro() && !dono() ? meuBarbeiro() : ativosB()[0]?.id));
  F = {
    id: ag?.id || null, orig: ag || null,
    clienteId: c?.id || null, nome: ag?.clienteNome || c?.nome || pre.clienteNome || '', tel: ag?.clienteTel || c?.tel || pre.clienteTel || '',
    serv: ag ? (ag.servicos || []).map(s => s.id) : (pre.servicos || [ativosS()[0]?.id].filter(Boolean)),
    b: bPadrao, data: ag?.data || S.dia, hora: ag?.hora || pre.hora || '', obs: ag?.obs || '', livre: !!pre.hora && !ag,
  };
  if (F.data < hoje() && !ag) F.data = hoje();
  sheet(`${sh(ag ? 'Editar agendamento' : 'Novo agendamento')}
    <div class="frm">
      <label class="fld"><span>Cliente</span><input id="fNome" data-in="fNome" autocomplete="off" placeholder="Nome do cliente" value="${esc(F.nome)}"></label>
      <div id="fSug" class="sug"></div>
      <label class="fld"><span>WhatsApp</span><input id="fTel" data-in="fTel" inputmode="tel" placeholder="(74) 9 9999-9999" value="${esc(telBonito(F.tel))}"></label>
      <div class="fld"><span>Serviços</span><div class="chips wrap" id="fServ"></div></div>
      ${ativosB().length > 1 ? `<div class="fld"><span>Barbeiro</span><div class="chips wrap" id="fBarb"></div></div>` : ''}
      <label class="fld"><span>Dia</span><input type="date" id="fData" data-in="fData" value="${F.data}"></label>
      <div class="fld"><span>Horário <em id="fHoraLbl"></em></span><div class="horas" id="fHoras"></div></div>
      <label class="fld"><span>Observação</span><input id="fObs" placeholder="Opcional" value="${esc(F.obs)}"></label>
    </div>
    <div class="sheet-foot"><div class="tot" id="fTot"></div><button class="btn primary" data-act="salvarAg">${ICO.check}${ag ? 'Salvar' : 'Agendar'}</button></div>`);
  pintaForm();
}
function fServicos() { return F.serv.map(id => S.servicos.find(s => s.id === id)).filter(Boolean); }
async function ocupadasDe(data, b, ignorar) {
  let arr = S.janela && data >= S.janela[0] && data <= S.janela[1] ? S.ags.filter(a => a.data === data) : await DB.query('agendamentos', { campo: 'data', eq: data });
  const set = new Set();
  arr.filter(a => a.barbeiroId === b && OCUPA.includes(a.status) && a.id !== ignorar).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(h => set.add(h)));
  ausDe(b, data).forEach(x => celulasAus(x).forEach(h => set.add(h)));
  return set;
}
async function pintaForm() {
  if (!F) return;
  $('#fServ').innerHTML = ativosS().map(s => `<button class="chip ${F.serv.includes(s.id) ? 'on' : ''}" data-act="fServ" data-id="${s.id}">${esc(s.nome)} <em>${brl(s.preco)}</em></button>`).join('');
  if ($('#fBarb')) $('#fBarb').innerHTML = ativosB().map(b => `<button class="chip ${F.b === b.id ? 'on' : ''}" data-act="fBarb" data-id="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`).join('');
  const sv = fServicos(), dur = durServ(sv), tot = sv.reduce((a, s) => a + (+s.preco || 0), 0);
  $('#fTot').innerHTML = `<b>${brl(tot)}</b><small>${dur} min</small>`;
  const ocup = await ocupadasDe(F.data, F.b, F.id);
  let livres = horariosLivres(S.bar, F.data, dur, ocup);
  const h = horarioDoDia(S.bar, F.data);
  // Ao editar, mantém o horário atual disponível
  if (F.hora && !livres.includes(F.hora)) livres = [F.hora, ...livres].sort();
  $('#fHoraLbl').textContent = h.aberto ? `${livres.length} livres` : 'barbearia fechada neste dia';
  $('#fHoras').innerHTML = livres.length ? livres.map(x => `<button class="hr ${F.hora === x ? 'on' : ''}" data-act="fHora" data-h="${x}">${x}</button>`).join('')
    : `<p class="muted">Sem horário livre. ${h.aberto ? 'Escolha outro dia ou barbeiro.' : ''}</p>`;
  $('#fHoras').insertAdjacentHTML('beforeend', `<label class="hr outro ${F.hora && !livres.includes(F.hora) ? 'on' : ''}">Outro<input type="time" data-in="fHoraLivre" value="${F.hora || ''}" step="300"></label>`);
}
ACT.fServ = el => { if (!F) return; const id = el.dataset.id; F.serv = F.serv.includes(id) ? F.serv.filter(x => x !== id) : [...F.serv, id]; pintaForm(); };
ACT.fBarb = el => { if (!F) return; F.b = el.dataset.id; pintaForm(); };
ACT.fHora = el => { if (!F) return; F.hora = el.dataset.h; $$('#fHoras .hr').forEach(x => x.classList.toggle('on', x === el)); };
IN.fHoraLivre = el => { F.hora = el.value; $$('#fHoras .hr').forEach(x => x.classList.toggle('on', x.contains(el))); };
IN.fData = el => { F.data = el.value; F.hora = ''; pintaForm(); };
IN.fTel = el => { F.tel = el.value; };
IN.fNome = el => {
  F.nome = el.value; F.clienteId = null;
  const q = el.value.trim().toLowerCase();
  const sug = q.length < 2 ? [] : S.clientes.filter(c => c.nome.toLowerCase().includes(q) || String(c.tel || '').includes(q.replace(/\D/g, '') || '§')).slice(0, 5);
  $('#fSug').innerHTML = sug.map(c => `<button class="sug-i" data-act="fCli" data-id="${c.id}"><b>${esc(c.nome)}</b><small>${telBonito(c.tel)} · ${c.visitas || 0} visitas</small></button>`).join('');
};
ACT.fCli = el => {
  const c = cli(el.dataset.id); F.clienteId = c.id; F.nome = c.nome; F.tel = c.tel || '';
  $('#fNome').value = c.nome; $('#fTel').value = telBonito(c.tel); $('#fSug').innerHTML = '';
};
// Primeiro pelo WhatsApp; pelo nome só quando um dos dois não tem número. Mesmo nome com outro WhatsApp é outra pessoa
function achaCli(nome, tel) {
  const n = String(nome || '').trim().toLowerCase(), t = telLimpo(tel || '');
  return (t && S.clientes.find(c => telLimpo(c.tel || '') === t)) || S.clientes.find(c => (c.nome || '').trim().toLowerCase() === n && (!t || !telLimpo(c.tel || '')));
}
ACT.salvarAg = async el => {
  F.obs = $('#fObs').value.trim(); F.nome = $('#fNome').value.trim();
  if (!F.nome) return toast('Informe o nome do cliente', 'erro');
  const sv = fServicos(); if (!sv.length) return toast('Escolha pelo menos um serviço', 'erro');
  if (!F.b) return toast('Escolha o barbeiro', 'erro');
  if (!F.hora) return toast('Escolha o horário', 'erro');
  const dur = durServ(sv);
  const ocup = await ocupadasDe(F.data, F.b, F.id);
  if (celulas(S.bar, F.hora, dur).some(h => ocup.has(h)) && !await pergunta('Esse horário bate com outro atendimento. Agendar mesmo assim (encaixe)?')) return;
  el.disabled = true;
  try {
    const ops = [];
    let clienteId = F.clienteId;
    const tel = telLimpo(F.tel);
    if (!clienteId) {
      const existe = achaCli(F.nome, tel);
      if (existe) { clienteId = existe.id; if (tel && !telLimpo(existe.tel)) ops.push({ op: 'set', col: 'clientes', id: clienteId, data: { tel }, merge: true }); }
      else { clienteId = novoId(); ops.push({ op: 'set', col: 'clientes', id: clienteId, data: { nome: F.nome, tel, visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje() } }); }
    } else if (tel && tel !== telLimpo(cli(clienteId)?.tel)) ops.push({ op: 'set', col: 'clientes', id: clienteId, data: { tel }, merge: true });
    const id = F.id || novoId();
    const slots = celulas(S.bar, F.hora, dur).map(h => slotId(F.b, F.data, h));
    const ag = {
      data: F.data, hora: F.hora, duracao: dur, barbeiroId: F.b, clienteId, clienteNome: F.nome, clienteTel: tel,
      servicos: sv.map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 })), valor: sv.reduce((a, s) => a + (+s.preco || 0), 0),
      obs: F.obs, slots, ...(navigator.onLine ? {} : { semNet: true }),
    };
    if (F.orig) {
      (F.orig.slots || celulas(S.bar, F.orig.hora, F.orig.duracao).map(h => slotId(F.orig.barbeiroId, F.orig.data, h))).filter(s => !slots.includes(s)).forEach(s => ops.push(soltaSlot(s, id)));
      ops.push({ op: 'set', col: 'agendamentos', id, data: ag, merge: true });
    } else ops.push({ op: 'set', col: 'agendamentos', id, data: { ...ag, status: 'confirmado', origem: 'balcao', criadoEm: new Date().toISOString(), criadoPor: DB.user.email } });
    slots.forEach((h, i) => ops.push({ op: 'set', col: 'slots', id: h, data: { data: F.data, hora: celulas(S.bar, F.hora, dur)[i], barbeiroId: F.b, agId: id } }));
    await DB.batch(ops);
    fecharSheet(); toast(F.orig ? 'Agendamento atualizado' : 'Agendado!', 'ok');
    if (S.view === 'agenda' && F.data !== S.dia) { S.dia = F.data; garantirJanela(S.dia); render(); }
    F = null;
  } catch (e) { console.error(e); toast('Erro ao salvar: ' + (e.code || e.message), 'erro'); el.disabled = false; }
};

// ======================================================= COMANDA (FINALIZAR E COBRAR)
let C = null;
ACT.comanda = el => { const a = S.ags.find(x => x.id === el.dataset.id); if (a) abrirComanda(a); };
// Corrigir um atendimento já cobrado (ex.: lançou "Corte" mas foi "Corte + Sobrancelha"): abre a mesma tela de cobrar,
// já preenchida; ao salvar troca os serviços, o valor, a forma de pagamento e o barbeiro, sem contar a visita de novo.
ACT.corrigirAt = el => { const a = S.ags.find(x => x.id === el.dataset.id); if (a?.pagamento) abrirComanda({ ...a }, null, a); };
function abrirComanda(a, novo = null, corr = null) {
  fecharSheet();
  const c = cli(a.clienteId) || clienteDoAg(a).c, meta = S.bar.fidelidade?.meta || 10;
  const parc = !corr && (ehParceiro(c) || ehParceiro({ tel: a.clienteTel }));
  const P0 = corr?.pagamento;
  const cDesc = !corr && c && S.clientes.some(x => x.id === c.id) && +c.descontoPadrao > 0 ? +c.descontoPadrao : 0;
  C = { a, novo, corr, parc, cliD: c && S.clientes.some(x => x.id === c.id) ? c.id : null, serv: (a.servicos || []).map(s => ({ ...s })), prods: P0 ? Object.fromEntries((P0.produtos || []).map(p => [p.id, p.qtd])) : {}, desc: P0 && !P0.fidelidade ? Math.max(0, +P0.desconto || 0) : cDesc, forma: P0 ? P0.forma : parc ? 'credito_hr' : 'pix', recebido: '', fid: !!P0?.fidelidade, podeFid: !corr && !parc && !!(S.bar.fidelidade?.ativo && c && (c.selos || 0) >= meta) };
  sheet(`${sh(corr ? 'Corrigir atendimento' : 'Finalizar e cobrar', esc(a.clienteNome) + ' · ' + (corr ? `já cobrado ${brl(P0.total)} no ${FORMA_NOME(P0.forma)}` : esc(barb(a.barbeiroId).nome)))}
    <div class="frm">
      ${corr ? `<div class="fld"><span>Quem atendeu</span><div class="chips wrap" id="cBarb"></div></div>` : ''}
      ${a.semNome ? `<label class="fld"><span>Nome do cliente</span><input id="cNome" data-in="cNome" autocomplete="off" placeholder="Nome do cliente"></label><div id="cSug" class="sug"></div>
      <label class="fld"><span>WhatsApp (opcional, pra mandar o recibo)</span><input id="cTel" inputmode="tel" placeholder="(74) 9 9999-9999"></label>` : ''}
      <div class="fld"><span>Serviços realizados</span><div class="chips wrap" id="cServ"></div></div>
      ${S.produtos.length && modOn('produtos') ? `<div class="fld"><span>Pegou bebida no freezer ou levou algum produto?</span><div id="cProd" class="prods"></div></div>` : ''}
      ${C.podeFid ? `<label class="fid-box"><input type="checkbox" data-in="cFid"> ${ICO.gift}<span><b>Prêmio liberado: ${esc(premioNome())}</b><small>${esc(c.nome.split(' ')[0])} completou ${meta} ${fidUnid(meta)}. Usar agora?</small></span></label>` : ''}
      <label class="fld"><span>Desconto (R$)</span><input id="cDesc" data-in="cDesc" inputmode="decimal" placeholder="0,00" value="${C.desc && !C.fid ? String(C.desc).replace('.', ',') : ''}"></label>
      <div id="cDescP"></div>
      ${C.parc ? `<div class="parc-box" id="cParc"></div>` : ''}
      <div class="fld"><span>Forma de pagamento</span><div class="pays" id="cPay"></div></div>
      <div id="cTroco"></div>
    </div>
    <div class="sheet-foot">${novo ? `<button class="btn ghost" data-act="jaVoltar">${ICO.l}Voltar</button>` : ''}<div class="tot" id="cTot"></div><button class="btn primary" id="cRecBtn" data-act="${corr ? 'salvarCorrecao' : 'fecharComanda'}">${ICO.check}${corr ? 'Salvar correção' : 'Receber'}</button></div>`);
  pintaComanda();
}
IN.cNome = el => {
  C.cliId = null; C.cliD = null; pintaDescP(); const q = el.value.trim().toLowerCase();
  const sug = q.length < 2 ? [] : S.clientes.filter(c => (c.nome || '').toLowerCase().includes(q)).slice(0, 4);
  $('#cSug').innerHTML = sug.map(c => `<button class="sug-i" data-act="cCli" data-id="${c.id}"><b>${esc(c.nome)}</b><small>${telBonito(c.tel)} · ${c.visitas || 0} visitas</small></button>`).join('');
};
ACT.cCli = el => { const c = cli(el.dataset.id); C.cliId = c.id; C.cliD = c.id; $('#cNome').value = c.nome; $('#cTel').value = telBonito(c.tel); $('#cSug').innerHTML = '';
  if (+c.descontoPadrao > 0 && !C.desc) { C.desc = +c.descontoPadrao; $('#cDesc').value = String(C.desc).replace('.', ','); } pintaComanda(); };
ACT.cBarb = el => { C.a.barbeiroId = el.dataset.id; pintaComanda(); };
ACT.salvarCorrecao = async el => {
  if (!C.serv.length && !Object.values(C.prods).some(q => q)) return toast('Escolha o que foi feito', 'erro');
  el.disabled = true;
  const r = calcComanda(), a0 = C.corr, P0 = a0.pagamento, a = C.a;
  const pagamento = { ...P0, forma: C.forma, total: r.total, servicosTotal: r.servTot, produtos: r.prods, desconto: r.desconto, comissao: r.comissao,
    corrigido: { em: new Date().toISOString(), por: prim(travado() ? nomeAtend() : DB.user.nome), antes: { total: P0.total, forma: P0.forma, servicos: (a0.servicos || []).map(s => s.nome).join(' + ') } } };
  const dur = C.serv.reduce((t, s) => t + (+s.duracao || 0), 0);
  const ops = [{ op: 'set', col: 'agendamentos', id: a0.id, merge: true, data: { servicos: C.serv, valor: r.servTot, barbeiroId: a.barbeiroId, pagamento, ...(dur ? { duracao: dur } : {}) } }];
  // estoque: só a diferença do que mudou nos produtos
  const antes = Object.fromEntries((P0.produtos || []).map(p => [p.id, p.qtd]));
  for (const id of new Set([...Object.keys(antes), ...r.prods.map(p => p.id)])) { const dif = (r.prods.find(p => p.id === id)?.qtd || 0) - (antes[id] || 0); if (dif && S.prodTodos.some(p => p.id === id)) ops.push({ op: 'set', col: 'produtos', id, inc: { estoque: -dif } }); }
  const c = cli(a0.clienteId); if (c && r.total !== P0.total) ops.push({ op: 'set', col: 'clientes', id: c.id, merge: true, data: { totalGasto: Math.max(0, Math.round(((c.totalGasto || 0) + r.total - P0.total) * 100) / 100) } });
  // resumo de pagamentos guardado daquele mês (se for mês fechado) é refeito
  if (dono() && a0.data.slice(0, 7) < hoje().slice(0, 7) && S.folha.some(x => x.id === 'r_' + a0.data.slice(0, 7))) ops.push({ op: 'del', col: 'folha', id: 'r_' + a0.data.slice(0, 7) });
  try { await DB.batch(ops); fecharSheet(); C = null; toast(`Corrigido: ${brl(r.total)} · ${FORMA_NOME(pagamento.forma)}${r.total !== P0.total ? ` (antes ${brl(P0.total)})` : ''}`, 'ok'); }
  catch (e) { console.error(e); toast('Erro: ' + (e.code || e.message), 'erro'); el.disabled = false; }
};
const num = v => Number(String(v || '').replace(/\./g, '').replace(',', '.')) || 0;
function calcComanda() {
  const servTot = C.serv.reduce((a, s) => a + (+s.preco || 0), 0);
  const prods = Object.entries(C.prods).filter(([, q]) => q > 0).map(([id, qtd]) => { const p = S.prodTodos.find(x => x.id === id) || C.a.pagamento?.produtos?.find(x => x.id === id) || {}; return { id, nome: p.nome || 'Produto', preco: +p.preco || 0, custo: +p.custo || 0, qtd }; });
  const prodTot = prods.reduce((a, p) => a + p.preco * p.qtd, 0);
  const fidDesc = C.fid ? valorPremio(prods) : 0;
  const desconto = Math.min(servTot + prodTot, C.desc + fidDesc);
  const total = Math.max(0, servTot + prodTot - desconto);
  const servLiq = Math.max(0, servTot - desconto);
  return { servTot, prods, prodTot, desconto, total, comissao: +(servLiq * (+barb(C.a.barbeiroId).comissao || 0) / 100).toFixed(2) };
}
function pintaComanda() {
  const ids = C.serv.map(s => s.id);
  pintaDescP();
  if ($('#cBarb')) $('#cBarb').innerHTML = ativosB().map(b => `<button class="chip ${C.a.barbeiroId === b.id ? 'on' : ''}" data-act="cBarb" data-id="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`).join('');
  $('#cServ').innerHTML = ativosS().map(s => `<button class="chip ${ids.includes(s.id) ? 'on' : ''}" data-act="cServ" data-id="${s.id}">${esc(s.nome)} <em>${brl(s.preco)}</em></button>`).join('');
  if ($('#cProd')) $('#cProd').innerHTML = ['Bebidas', ...CATS_PROD.filter(c => c !== 'Bebidas')].map(c => { const l = S.produtos.filter(p => catDe(p) === c).sort((a, b) => ((b.estoque ?? 0) > 0) - ((a.estoque ?? 0) > 0) || a.nome.localeCompare(b.nome)); return l.length ? `<small class="cp-cat">${c === 'Bebidas' ? 'Freezer' : c}</small>` + l.map(p => { const q = C.prods[p.id] || 0; return `<div class="prod ${q ? 'on' : ''}"><span class="pthumb sm">${fotoProd(p)}</span><div><b>${esc(p.nome)}</b><small>${brl(p.preco)} · ${(p.estoque ?? 0) > 0 ? `${p.estoque} em estoque` : '<i class="neg">estoque zerado</i>'}</small></div><div class="qty"><button class="ib" data-act="cQ" data-id="${p.id}" data-n="-1">${ICO.minus}</button><b>${q}</b><button class="ib" data-act="cQ" data-id="${p.id}" data-n="1">${ICO.plus}</button></div></div>`; }).join('') : ''; }).join('');
  $('#cPay').innerHTML = Object.entries({ ...(C.parc ? { credito_hr: 'Crédito HR Smart' } : {}), ...FORMAS }).map(([k, n]) => `<button class="pay ${C.forma === k ? 'on' : ''} ${k === 'credito_hr' ? 'hr' : ''}" data-act="cPay" data-f="${k}">${n}</button>`).join('');
  const r = calcComanda();
  if ($('#cRecBtn')) $('#cRecBtn').innerHTML = `${ICO.check}${C.corr ? 'Salvar correção' : C.forma === 'credito_hr' ? 'Lançar no crédito' : 'Receber'}`;
  if ($('#cParc')) { const cm = creditoMes(), dep = cm.livre - (C.forma === 'credito_hr' ? r.total : 0);
    $('#cParc').innerHTML = `<span class="pc-i">HR</span><span><b>Parceiro HR Smart · crédito do mês</b><small>${brl(cm.credito)} por mês · já usou ${brl(cm.usado)}${C.forma === 'credito_hr' ? ` · ${dep >= 0 ? `depois deste fica ${brl(dep)}` : `passa ${brl(-dep)} do crédito (ele acerta no fim do mês)`}` : ''}</small></span>`; }
  $('#cTot').innerHTML = `<b>${brl(r.total)}</b><small>${r.desconto ? 'desc. ' + brl(r.desconto) : 'total'}</small>`;
  $('#cTroco').innerHTML = C.forma === 'dinheiro' ? `<label class="fld"><span>Valor recebido (troco)</span><input data-in="cRec" inputmode="decimal" value="${esc(C.recebido)}" placeholder="${brl(r.total)}"></label>${num(C.recebido) > r.total ? `<p class="troco">Troco: <b>${brl(num(C.recebido) - r.total)}</b></p>` : ''}` : '';
}
ACT.cServ = el => { if (!C) return; const s = S.servicos.find(x => x.id === el.dataset.id); const i = C.serv.findIndex(x => x.id === s.id); if (i >= 0) C.serv.splice(i, 1); else C.serv.push({ id: s.id, nome: s.nome, preco: +s.preco, duracao: +s.duracao }); pintaComanda(); };
ACT.cQ = el => { if (!C) return; const id = el.dataset.id, p = S.produtos.find(x => x.id === id), q = Math.max(0, (C.prods[id] || 0) + +el.dataset.n); if (+el.dataset.n > 0 && q > (p?.estoque ?? 0)) toast(`O estoque de ${p?.nome || 'produto'} está em ${p?.estoque ?? 0}: lança a venda e depois acerta a quantidade em Produtos e estoque`, 'aviso'); C.prods[id] = q; pintaComanda(); };
ACT.cPay = el => { if (!C) return; C.forma = el.dataset.f; pintaComanda(); };
IN.cDesc = el => { if (!C) return; C.desc = num(el.value); const r = calcComanda(); $('#cTot').innerHTML = `<b>${brl(r.total)}</b><small>${r.desconto ? 'desc. ' + brl(r.desconto) : 'total'}</small>`; pintaDescP(); };
// Desconto padrão do cliente fiel: o funcionário padroniza uma vez e toda vez já vem com o desconto
function pintaDescP() {
  const box = $('#cDescP'); if (!box || !C) return;
  const c = C.cliD && cli(C.cliD), pd = +c?.descontoPadrao || 0;
  if (!c || C.corr) { box.innerHTML = ''; return; }
  box.innerHTML = pd && C.desc === pd ? `<div class="desc-p"><span>${ICO.check}Desconto padrão de <b>${esc(prim(c.nome))}</b>: ${brl(pd)} toda vez</span><button class="btn sm ghost" data-act="descPadrao" data-v="0">Tirar o padrão</button></div>`
    : C.desc > 0 ? `<div class="desc-p"><span>${pd ? `O padrão de ${esc(prim(c.nome))} é ${brl(pd)}.` : `Cliente fiel? Deixe esse desconto sempre pra ${esc(prim(c.nome))}.`}</span><button class="btn sm" data-act="descPadrao" data-v="${C.desc}">${ICO.check}Padronizar ${brl(C.desc)}</button></div>`
    : pd ? `<div class="desc-p"><span>${esc(prim(c.nome))} tem desconto padrão de ${brl(pd)}.</span><button class="btn sm ghost" data-act="descPadrao" data-v="0">Tirar o padrão</button></div>` : '';
}
ACT.descPadrao = async el => {
  const c = cli(C?.cliD); if (!c) return; const v = Math.max(0, +el.dataset.v || 0);
  await DB.set('clientes', c.id, { descontoPadrao: v || null }); c.descontoPadrao = v || null;
  toast(v ? `${prim(c.nome)} sempre com ${brl(v)} de desconto` : `Desconto padrão de ${prim(c.nome)} tirado`, 'ok'); pintaDescP();
};
IN.cFid = el => {
  C.fid = el.checked; const pr = cfgFid().premio;
  // prêmio de serviço/produto entra sozinho na comanda (e sai se desmarcar)
  if (pr.tipo === 'servico' && pr.id) { const sv = S.servicos.find(x => x.id === pr.id); if (sv && C.fid && !C.serv.some(x => x.id === sv.id)) { C.serv.push({ id: sv.id, nome: sv.nome, preco: +sv.preco, duracao: +sv.duracao, premio: true }); } if (!C.fid) C.serv = C.serv.filter(x => !x.premio); }
  if (pr.tipo === 'produto' && pr.id) { if (C.fid) C.prods[pr.id] = Math.max(1, C.prods[pr.id] || 0); else if (C.prods[pr.id] === 1) delete C.prods[pr.id]; }
  pintaComanda();
};
IN.cRec = el => { C.recebido = el.value; const r = calcComanda(); const t = $('#cTroco .troco'); const v = num(el.value) - r.total; if (t) t.innerHTML = v > 0 ? `Troco: <b>${brl(v)}</b>` : ''; else if (v > 0) $('#cTroco').insertAdjacentHTML('beforeend', `<p class="troco">Troco: <b>${brl(v)}</b></p>`); };
ACT.fecharRecibo = () => { fecharSheet(); if (S.view !== 'balcao' && S.view !== 'agenda') render(); };
ACT.irCaixa = () => { fecharSheet(); S.view = 'caixa'; S.caixaDia = hoje(); garantirJanela(hoje()); render(); };
ACT.fecharComanda = async el => {
  if (!C.serv.length && !Object.values(C.prods).some(q => q)) return toast('Nada para cobrar', 'erro');
  const a = C.a, extra = {};
  if (a.semNome) { // começou sem nome: agora entra o cliente
    const nome = ($('#cNome')?.value || '').trim(), tel = telLimpo($('#cTel')?.value || '');
    if (!nome) { $('#cNome')?.focus(); return toast('Coloque o nome do cliente', 'erro'); }
    const ex = (C.cliId && cli(C.cliId)) || achaCli(nome, tel);
    Object.assign(a, { clienteNome: ex?.nome || nome, clienteTel: tel || ex?.tel || '', clienteId: ex?.id || null });
    Object.assign(extra, { clienteNome: a.clienteNome, clienteTel: a.clienteTel, semNome: false, duracao: durServ(C.serv) });
  }
  el.disabled = true;
  const r = calcComanda(), meta = S.bar.fidelidade?.meta || 10;
  const { c, novo } = a.clienteNome ? clienteDoAg(a) : { c: null, novo: false };
  const pagamento = { forma: C.forma, total: r.total, servicosTotal: r.servTot, produtos: r.prods, desconto: r.desconto, comissao: r.comissao, fidelidade: C.fid ? premioNome() : false, recebidoPor: DB.user.email, em: C.novo && C.novo.data < hoje() ? C.novo.fimReal : new Date().toISOString() };
  const ops = [C.novo
    ? { op: 'set', col: 'agendamentos', id: a.id, data: { ...C.novo, ...extra, status: 'concluido', servicos: C.serv, valor: r.servTot, duracao: C.novo.duracao, pagamento, clienteId: c ? c.id : null } }
    : { op: 'set', col: 'agendamentos', id: a.id, data: { ...extra, status: 'concluido', fimReal: new Date().toISOString(), servicos: C.serv, valor: r.servTot, pagamento, ...(c ? { clienteId: c.id } : {}) }, merge: true }];
  r.prods.forEach(p => ops.push({ op: 'set', col: 'produtos', id: p.id, inc: { estoque: -p.qtd } }));
  if (c) {
    let selos = (c.selos || 0); if (C.fid) selos -= meta; else if (C.serv.some(contaSelo)) selos += 1;
    ops.push({ op: 'set', col: 'clientes', id: c.id, data: { ...(novo ? { nome: c.nome, tel: c.tel, criadoEm: c.criadoEm } : {}), visitas: (c.visitas || 0) + 1, totalGasto: (c.totalGasto || 0) + r.total, ultimaVisita: a.data > (c.ultimaVisita || '') ? a.data : c.ultimaVisita, selos: Math.max(0, selos), ...fidNaVisita(c, a.data, !C.fid && C.serv.some(contaSelo)) }, merge: true });
    C._fid = { c, selos: Math.max(0, selos), visitas: (c.visitas || 0) + 1, ganhou: !C.fid && C.serv.some(contaSelo) };
  }
  try {
    await DB.batch(ops); fecharSheet(); if (r.prods.length) vitrineDepois();
    if (C._fid) fidDepoisDaVisita(C._fid).catch(e => console.warn('fidelidade', e));
    const a0 = C.a, troco = C.forma === 'dinheiro' && num(C.recebido) > r.total ? num(C.recebido) - r.total : 0;
    const pb0 = planoBalcao().barb[a0.barbeiroId], prox = pb0?.proximo, nx = prox && (prox.tipo === 'ag' ? prox.ref.clienteNome : prox.ref.nome);
    const fila0 = (pb0?.blocos || []).filter(x => x.tipo !== 'aus' && x.ref.id !== a0.id), seg = fila0[1];
    const segAvisar = seg && seg.tipo === 'fila' && seg.ref.tel && !naBarbearia(seg.ref, 'fila') && !seg.ref.avisadoEm ? seg : null;
    const segMin = segAvisar ? Math.max(5, Math.round(segAvisar.ini - fila0[0].ini)) : 0;
    fecharSheet();
    toast(`${C.forma === 'credito_hr' ? 'Lançado no crédito HR Smart' : 'Entrou no caixa'}: ${brl(r.total)}${C.forma === 'credito_hr' ? '' : ' · ' + FORMA_NOME(C.forma)}${troco ? ` · troco ${brl(troco)}` : ''}${segAvisar ? ` · avise o ${prim(segAvisar.ref.nome)}: só 1 na frente` : ''}`, 'ok');
    if (segAvisar) navigator.vibrate?.(80);
    C = null; return;
    sheet(`<div class="recibo"><div class="rc-ok">${ICO.check}</div><h2>${C.forma === 'credito_hr' ? 'Descontado do crédito HR Smart' : 'Entrou no caixa'}</h2><p class="rc-v">${brl(r.total)}</p><p class="muted">${FORMA_NOME(C.forma)} · ${esc(a0.clienteNome)} · ${esc(curto(barb(a0.barbeiroId).nome))}${troco ? ` · <b class="ok">troco ${brl(troco)}</b>` : ''}</p>
      ${nx ? `<p class="rc-prox">Próximo com ${esc(curto(barb(a0.barbeiroId).nome))}: <b>${esc(nx)}</b></p>` : ''}
      ${segAvisar ? `<div class="rc-um"><span><b>${esc(segAvisar.ref.nome)}</b> vem depois e saiu da barbearia: só tem 1 na frente agora. Avise pra ele ir vindo (~${segMin} min).</span><button class="btn wa-um" data-act="avisarUm" data-id="${segAvisar.ref.id}" data-b="${a0.barbeiroId}" data-min="${segMin}">${ICO.wa}Avisar ${esc(prim(segAvisar.ref.nome))}</button></div>` : ''}
      <div class="acoes col"><button class="btn primary" data-act="fecharRecibo">Ok</button>${(a.clienteTel || c?.tel) ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(a.clienteTel || c?.tel, msgRecibo({ ...a0, servicos: C.serv, pagamento }))}" data-act="fecharDepois">${ICO.wa}Mandar recibo no WhatsApp</a>` : ''}<button class="btn ghost" data-act="irCaixa">Ver caixa de hoje</button></div></div>`);
    C = null;
  } catch (e) { console.error(e); toast('Erro: ' + (e.code || e.message), 'erro'); el.disabled = false; }
};
ACT.fecharDepois = () => { setTimeout(fecharSheet, 300); return 'nav'; };

// ======================================================= JÁ CORTOU (atendimento feito sem marcar)
// O cliente chegou, o barbeiro estava livre e cortou na hora. Depois é só lançar: entra na agenda já concluído e no caixa.
let J = null;
const arred5 = m => Math.max(0, Math.round(m / 5) * 5);
ACT.jaCortou = el => {
  const ds = el?.dataset || {}, me = meuBarbeiro();
  const d = ds.d && ds.d <= hoje() ? ds.d : hoje();
  const livre = ativosB().find(b => !S.ags.some(a => a.data === hoje() && a.barbeiroId === b.id && a.status === 'atendendo' && !a.agindoEm));
  const b = ds.b || me || (S.view === 'agenda' && S.filtroB !== 'todos' ? S.filtroB : null) || livre?.id || ativosB()[0]?.id;
  J = { d, b, nome: '', tel: '', clienteId: null, serv: [ativosS()[0]?.id].filter(Boolean), quando: ds.h ? 'hora' : (d === hoje() ? 'agora' : 'hora'), hora: ds.h || (d === hoje() ? '' : horarioDoDia(S.bar, d).ini || '09:00') };
  pintaJa(true);
};
ACT.jaVoltar = () => { if (J) pintaJa(true); };
function jaServ() { return J.serv.map(id => S.servicos.find(s => s.id === id)).filter(Boolean); }
function jaInicio() {
  const dur = durServ(jaServ()), ag = agoraMin();
  if (J.quando === 'agora') return arred5(ag - dur);
  if (J.quando === '30') return arred5(ag - 30 - dur);
  if (J.quando === '60') return arred5(ag - 60 - dur);
  return J.hora ? toMin(J.hora) : null;
}
function pintaJa(abrir) {
  if (abrir) {
    const hojeD = J.d === hoje();
    sheet(`${sh('Já cortou', `Cliente que chegou e foi atendido na hora · ${hojeD ? 'hoje' : dataBonita(J.d)}`)}
      <div class="frm">
        <div class="fld"><span>Quem cortou?</span><div class="chips wrap" id="jBarb"></div></div>
        <label class="fld"><span>Nome do cliente</span><input id="jN" data-in="jNome" autocomplete="off" placeholder="Nome do cliente" value="${esc(J.nome)}"></label>
        <div id="jSug" class="sug"></div>
        <label class="fld"><span>WhatsApp (opcional, pra mandar o recibo)</span><input id="jT" inputmode="tel" placeholder="(74) 9 9999-9999" value="${esc(telBonito(J.tel))}"></label>
        <div class="fld"><span>O que fez?</span><div class="chips wrap" id="jServ"></div></div>
        <div class="fld"><span>Quando?</span><div class="chips wrap" id="jQuando"></div></div>
        <div class="previsao" id="jPrev"></div>
      </div>
      <div class="sheet-foot"><div class="tot" id="jTot"></div><button class="btn primary" data-act="jaCobrar">${ICO.cash}Lançar e cobrar</button></div>`);
  }
  $('#jBarb').innerHTML = ativosB().map(b => `<button class="chip ${J.b === b.id ? 'on' : ''}" data-act="jBarb" data-id="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`).join('');
  $('#jServ').innerHTML = ativosS().map(s => `<button class="chip ${J.serv.includes(s.id) ? 'on' : ''}" data-act="jServ" data-id="${s.id}">${esc(s.nome)} <em>${brl(s.preco)}</em></button>`).join('');
  const op = J.d === hoje() ? [['agora', 'Acabou agora'], ['30', 'Há 30 min'], ['60', 'Há 1 hora']] : [];
  $('#jQuando').innerHTML = op.map(([k, t]) => `<button class="chip ${J.quando === k ? 'on' : ''}" data-act="jQuando" data-q="${k}">${t}</button>`).join('')
    + `<label class="chip hr-chip ${J.quando === 'hora' ? 'on' : ''}">${op.length ? 'Começou às' : 'Começou às'}<input type="time" step="300" data-in="jHora" value="${J.quando === 'hora' ? J.hora : ''}"></label>`;
  const sv = jaServ(), dur = durServ(sv), tot = sv.reduce((a, s) => a + (+s.preco || 0), 0), ini = jaInicio();
  $('#jTot').innerHTML = `<b>${brl(tot)}</b><small>${dur} min</small>`;
  const choque = ini == null ? null : S.ags.find(a => a.data === J.d && a.barbeiroId === J.b && ['concluido', 'atendendo', 'confirmado'].includes(a.status) && toMin(a.hora) < ini + dur && ini < toMin(a.hora) + (a.duracao || 30));
  $('#jPrev').innerHTML = ini == null ? '<small>Na agenda</small><span>Escolha a hora em que começou</span>'
    : `<small>Vai ficar na agenda</small><b>${toHM(ini)}–${toHM(ini + dur)} com ${esc(curto(barb(J.b).nome))}</b>${choque ? `<span class="neg">Nesse horário já tem ${esc(choque.clienteNome)} (${choque.hora}). Confira se é outro cliente.</span>` : '<span>Já entra como concluído e o valor vai pro caixa.</span>'}`;
}
ACT.jBarb = el => { J.b = el.dataset.id; pintaJa(); };
ACT.jServ = el => { const id = el.dataset.id; J.serv = J.serv.includes(id) ? J.serv.filter(x => x !== id) : [...J.serv, id]; pintaJa(); };
ACT.jQuando = el => { J.quando = el.dataset.q; pintaJa(); };
IN.jHora = el => { J.hora = el.value; J.quando = el.value ? 'hora' : J.quando; $$('#jQuando .chip').forEach(x => x.classList.toggle('on', x.contains(el))); pintaJaPrev(); };
const pintaJaPrev = () => { const v = $('#jHora')?.value; pintaJa(); const i = $('#jHora'); if (i) { i.value = v; i.focus(); } };
IN.jNome = el => {
  J.nome = el.value; J.clienteId = null;
  const q = el.value.trim().toLowerCase();
  const sug = q.length < 2 ? [] : S.clientes.filter(c => c.nome.toLowerCase().includes(q) || String(c.tel || '').includes(q.replace(/\D/g, '') || '§')).slice(0, 4);
  $('#jSug').innerHTML = sug.map(c => `<button class="sug-i" data-act="jCli" data-id="${c.id}"><b>${esc(c.nome)}</b><small>${telBonito(c.tel)} · ${c.visitas || 0} visitas</small></button>`).join('');
};
ACT.jCli = el => { const c = cli(el.dataset.id); J.clienteId = c.id; J.nome = c.nome; J.tel = c.tel || ''; $('#jN').value = c.nome; $('#jT').value = telBonito(c.tel); $('#jSug').innerHTML = ''; };
ACT.jaCobrar = async () => {
  J.nome = $('#jN').value.trim(); J.tel = telLimpo($('#jT').value);
  if (!J.nome) return toast('Informe o nome do cliente', 'erro');
  const sv = jaServ(); if (!sv.length) return toast('Escolha o que foi feito', 'erro');
  const ini = jaInicio(); if (ini == null) return toast('Escolha a hora em que começou', 'erro');
  const dur = durServ(sv);
  if (J.d === hoje() && ini > agoraMin()) return toast('Esse horário ainda não chegou. Pra marcar, use Agendar.', 'erro');
  const choque = S.ags.find(a => a.data === J.d && a.barbeiroId === J.b && ['concluido', 'atendendo'].includes(a.status) && toMin(a.hora) < ini + dur && ini < toMin(a.hora) + (a.duracao || 30));
  if (choque && !await pergunta(`${curto(barb(J.b).nome)} já tem ${choque.clienteNome} às ${choque.hora}. Lançar ${J.nome} mesmo assim?`, 'Lançar', 'Voltar')) return;
  let clienteId = J.clienteId;
  if (!clienteId) { const ex = achaCli(J.nome, J.tel); if (ex) clienteId = ex.id; }
  const servicos = sv.map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 }));
  const isoDe = m => { const t = parseYmd(J.d); t.setHours(0, m, 0, 0); return t.toISOString(); };
  const id = novoId(), hora = toHM(ini);
  const novo = { data: J.d, hora, duracao: dur, barbeiroId: J.b, clienteId: clienteId || null, clienteNome: J.nome, clienteTel: J.tel, origem: 'chegada', semMarcar: true, lancadoDepois: true,
    chegouEm: isoDe(ini), inicioReal: isoDe(ini), fimReal: isoDe(ini + dur), criadoEm: agoraISO(), criadoPor: DB.user.email, slots: [] };
  abrirComanda({ id, ...novo, servicos, valor: servicos.reduce((a, s) => a + s.preco, 0) }, novo);
};

// ======================================================= CAIXA
const diaPago = a => { const e = a.pagamento?.em; if (!e) return a.data; const t = new Date(e); return isNaN(t) ? a.data : ymd(t); };
function movCaixa(d) {
  const at = S.ags.filter(a => a.status === 'concluido' && a.pagamento && diaPago(a) === d).map(a => ({ tipo: 'at', hora: a.hora, nome: a.clienteNome, det: (a.servicos || []).map(s => s.nome).join(' + ') + ((a.pagamento.produtos || []).length ? ' + produtos' : ''), forma: a.pagamento.forma, valor: a.pagamento.total, id: a.id, barbeiroId: a.barbeiroId, comissao: a.pagamento.comissao || 0, prodTot: (a.pagamento.produtos || []).reduce((s, p) => s + p.preco * p.qtd, 0) }));
  const vd = S.vendas.filter(v => v.data === d).map(v => ({ tipo: 'vd', hora: v.hora || '', nome: 'Venda de produto', det: (v.itens || []).map(i => `${i.qtd}× ${i.nome}`).join(', '), forma: v.forma, valor: v.total, id: v.id, prodTot: v.total }));
  const dp = S.despesas.filter(x => x.data === d).map(x => ({ tipo: 'dp', hora: '', nome: x.desc, det: x.categoria, forma: x.forma || '', valor: -x.valor, id: x.id }));
  const rt = S.retiradas.filter(x => x.data === d && (x.tipo !== 'vale' || x.status === 'pago')).map(x => ({ tipo: 'rt', hora: x.hora || '', nome: x.tipo === 'vale' ? `Vale · ${prim(x.nome || barb(x.barbeiroId).nome)}` : x.tipo === 'pag' ? `Pagamento · ${prim(x.nome || '')}` : `Retirada · ${prim(x.para || donoNome())}`, det: `${x.tipo === 'vale' ? 'adiantamento da comissão' : x.tipo === 'pag' ? `referente a ${mesNome(x.mes, 1).toLowerCase()}` : 'pró-labore'} · lançado por ${prim(x.porNome || '')}`, forma: x.forma || '', valor: -x.valor, id: x.id }));
  return [...at, ...vd, ...dp, ...rt].sort((a, b) => (a.hora || '99').localeCompare(b.hora || '99'));
}
// Todo número do resumo abre a lista do que ele soma (PADRAO-LOJA-HR, regra 10)
ACT.verNum = el => {
  const k = el.dataset.k, soma = l => l.reduce((t, x) => t + x.v, 0);
  if (k === 'rLu') return $('#relRes')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  const at = (a, v) => ({ q: a.pagamento ? diaPago(a) : a.data, h: a.hora, n: a.clienteNome || 'Cliente', d: [(a.servicos || []).map(s => s.nome).join(' + '), curto(barb(a.barbeiroId).nome), a.pagamento ? FORMA_NOME(a.pagamento.forma) : ''].filter(Boolean).join(' · '), v: v ? v(a) : a.pagamento?.total, act: S.ags.some(x => x.id === a.id) ? 'abrirAg' : '', id: a.id });
  let t = '', l = [], sub = '', dia = false;
  if (k[0] === 'f') { t = { fSe: 'Clientes com selos', fLi: 'Prêmio liberado', fRe: 'Recados no mês', fVo: 'Voltaram depois do recado' }[k]; l = (S._fid?.[k] || []).map(c => ({ n: c.nome, d: `${c.selos || 0} selos · ${c.visitas || 0} visitas${k === 'fRe' ? (c.recadoVoltou ? ' · voltou' : ' · ainda não voltou') : ''}`, act: 'perfil', id: c.id })); }
  else if (k[0] === 'r' && S._rel) {
    const R = S._rel; t = { rFat: 'Faturamento do mês', rAt: 'Atendimentos do mês', rTk: 'Do maior para o menor', rOn: 'Agendamentos online', rFa: 'Faltas do mês' }[k];
    l = k === 'rOn' ? R.ags.filter(a => a.origem === 'online' && a.status !== 'cancelado').map(a => at(a, x => x.pagamento?.total ?? x.valor ?? 0)) : k === 'rFa' ? R.ags.filter(a => a.status === 'faltou').map(a => at(a, x => x.valor || 0)) : R.conc.map(a => at(a));
    if (k === 'rFat') l.push(...R.vendas.map(v => ({ q: v.data, h: v.hora || '', n: 'Venda de produto', d: (v.itens || []).map(i => `${i.qtd}× ${i.nome}`).join(', '), v: v.total })));
    if (k === 'rTk') l.sort((a, b) => b.v - a.v); else l.sort((a, b) => (b.q + b.h).localeCompare(a.q + a.h));
  } else if (k[0] === 'm') { const mes = hoje().slice(0, 7); t = { mAt: 'Meus atendimentos no mês', mFa: 'Quanto eu faturei', mCo: 'Minha comissão' }[k]; l = S.ags.filter(a => a.barbeiroId === meuBarbeiro() && a.status === 'concluido' && a.pagamento && a.data.startsWith(mes)).map(a => at(a, k === 'mCo' ? x => x.pagamento.comissao || 0 : null)).sort((a, b) => (b.q + b.h).localeCompare(a.q + a.h)); }
  else {
    dia = true; const mv = movCaixa(S.caixaDia), F = k.startsWith('x:') ? k.slice(2) : ''; t = { ent: 'Entradas do dia', sai: 'Saídas do dia', com: 'Comissões do dia', sal: 'De onde vem o saldo' }[k] || `Recebido: ${FORMAS[F]}`; sub = dataBonita(S.caixaDia);
    l = mv.filter(m => k === 'ent' ? m.valor > 0 : k === 'sai' ? m.valor < 0 : k === 'com' ? m.comissao > 0 : F ? m.valor > 0 && m.forma === F : true).map(m => ({ h: m.hora, n: m.nome, d: [m.det, k === 'com' ? curto(barb(m.barbeiroId).nome) : m.forma ? FORMA_NOME(m.forma) : ''].filter(Boolean).join(' · '), v: k === 'com' ? m.comissao : m.valor, act: m.tipo === 'at' ? 'abrirAg' : '', id: m.id }));
  }
  const vals = l.filter(x => x.v != null), corta = l.slice(0, 300);
  sheet(`${sh(t, [sub, l.length ? `${l.length} ${l.length > 1 ? 'itens' : 'item'}` : ''].filter(Boolean).join(' · '))}
    <div class="movs">${corta.map(x => { const g = x.act ? `button class="mov at" data-act="${x.act}" data-id="${x.id}"` : 'div class="mov"'; return `<${g}>${k[0] === 'f' ? '' : `<span class="mov-h">${dia ? x.h || '—' : dataCurta(x.q)}</span>`}<span class="mov-n"><b>${esc(x.n)}</b><small>${esc(x.d)}</small></span>${x.v == null ? '' : `<b class="mov-v">${x.v < 0 ? '−' + brl(-x.v) : brl(x.v)}</b>`}</${x.act ? 'button' : 'div'}>`; }).join('') || `<div class="vazio"><b>Nada aqui ainda</b><span>Quando tiver lançamento, aparece nesta lista.</span></div>`}</div>
    ${l.length > 300 ? `<p class="muted">Mostrando 300 de ${l.length}.</p>` : ''}${vals.length && k !== 'rFa' ? `<div class="dre tot"><span>${k === 'rTk' ? 'Média' : 'Total'}</span><b>${brl(k === 'rTk' ? soma(vals) / vals.length : soma(vals))}</b></div>` : ''}`);
};
function vCaixa() {
  if (!finVisivel() && S.cxModo && S.cxModo !== 'dia') S.cxModo = 'dia';
  if (S.cxModo === 'pagar') return vCaixaPagar();
  if (S.cxModo === 'mes') return vCaixaMes();
  if (S.cxModo === '6m' || S.cxModo === 'ano') return vCaixaPer();
  const d = S.caixaDia, mv = movCaixa(d);
  const ent = mv.filter(m => m.valor > 0), sai = mv.filter(m => m.valor < 0);
  const totE = ent.reduce((s, m) => s + m.valor, 0), totS = -sai.reduce((s, m) => s + m.valor, 0);
  const porF = Object.keys(FORMAS).map(f => [f, ent.filter(m => m.forma === f).reduce((s, m) => s + m.valor, 0)]);
  const comiss = ent.reduce((s, m) => s + (m.comissao || 0), 0);
  return `${topo('Caixa', dataBonita(d), `<button class="ib" data-act="cxMv" data-n="-1">${ICO.l}</button>${d !== hoje() ? `<button class="btn sm" data-act="cxHoje">Hoje</button>` : ''}<button class="ib" data-act="cxMv" data-n="1">${ICO.r}</button>`)}
  ${abasCx()}<div class="kpis">
    <button class="kpi big" data-act="verNum" data-k="ent"><small>Entradas do dia</small><b>${brl(totE)}</b><span>${ent.filter(m => m.tipo === 'at').length} atendimentos${ent.some(m => m.tipo === 'vd') ? ` · ${ent.filter(m => m.tipo === 'vd').length} vendas` : ''}</span></button>
    <button class="kpi" data-act="verNum" data-k="sai"><small>Saídas</small><b class="neg">${brl(totS)}</b></button>
    <button class="kpi" data-act="verNum" data-k="com"><small>Comissões do dia</small><b>${brl(comiss)}</b></button>
    <button class="kpi" data-act="verNum" data-k="sal"><small>Saldo</small><b class="${totE - totS >= 0 ? 'ok' : 'neg'}">${brl(totE - totS)}</b></button>
  </div>
  <div class="formas">${porF.map(([f, v]) => `<div class="abre" role="button" tabindex="0" data-act="verNum" data-k="x:${f}"><small>${FORMAS[f]}</small><b>${brl(v)}</b></div>`).join('')}${sai.some(m => m.forma === 'dinheiro') ? `<div class="gav"><small>Na gaveta (dinheiro)</small><b>${brl(gaveta(mv))}</b></div>` : ''}</div>
  ${quadroBarbeiros(d)}
  <div class="row-btns">
    ${modOn('produtos') ? `<button class="btn" data-act="venda">${ICO.box}Vender perfume / bebida / produto</button>` : ''}
    ${dono() ? `<button class="btn" data-act="despesa">${ICO.minus}Lançar despesa</button>` : ''}
    ${podeCaixa() ? `<button class="btn" data-act="retirada">${ICO.out}Retirada / vale</button>` : ''}
    ${dono() ? '' : '<!--'}<button class="btn ghost" data-act="enviarFech">${ICO.wa}Fechamento</button>${dono() ? '' : '-->'}
  </div>
  <h3 class="sec">Movimentos</h3>
  <div class="movs">${mv.length ? mv.map(m => `<button class="mov ${m.tipo}" data-act="${m.tipo === 'at' ? 'abrirAg' : m.tipo === 'vd' ? 'apagarVenda' : m.tipo === 'rt' ? 'apagarRetirada' : 'apagarDespesa'}" data-id="${m.id}">
      <span class="mov-h">${m.hora || '—'}</span><span class="mov-n"><b>${esc(m.nome)}</b><small>${esc(m.det || '')}${m.forma ? ' · ' + FORMA_NOME(m.forma) : ''}</small></span><b class="mov-v">${m.valor < 0 ? '−' + brl(-m.valor) : brl(m.valor)}</b></button>`).join('')
    : `<div class="vazio">${ICO.caixa}<b>Sem movimento neste dia</b><span>Ao finalizar um atendimento na agenda, ele entra aqui.</span></div>`}</div>`;
}
// Quadro igual à planilha deles: por barbeiro, quantos cortes, o que fez, total, parte do barbeiro e da barbearia
function quadroBarbeiros(d, agsIn, vendIn, titulo) {
  const ags = agsIn || S.ags.filter(a => a.status === 'concluido' && a.pagamento && diaPago(a) === d);
  const bs = [...ativosB(), ...S.barbeiros.filter(b => !ativosB().includes(b) && ags.some(a => a.barbeiroId === b.id))];
  const linhas = bs.map(b => {
    const x = ags.filter(a => a.barbeiroId === b.id), serv = x.reduce((t, a) => t + Math.max(0, (a.pagamento.servicosTotal ?? a.valor ?? 0) - (a.pagamento.desconto || 0)), 0);
    const com = x.reduce((t, a) => t + (a.pagamento.comissao || 0), 0), cont = {};
    x.forEach(a => (a.servicos || []).forEach(sv => { cont[sv.nome] = (cont[sv.nome] || 0) + 1; }));
    return { b, x, serv, com, casa: serv - com, cont };
  });
  const prodAt = ags.reduce((t, a) => t + (a.pagamento.produtos || []).reduce((y, p) => y + p.preco * p.qtd, 0), 0), prodVd = (vendIn || S.vendas.filter(v => v.data === d)).reduce((t, v) => t + v.total, 0);
  const prod = prodAt + prodVd, tS = linhas.reduce((t, l) => t + l.serv, 0), tC = linhas.reduce((t, l) => t + l.com, 0), tN = linhas.reduce((t, l) => t + l.x.length, 0);
  const aberto = S.cxAberto || {};
  return `<div class="card cx-barb"><h3>${ICO.scissor} ${titulo || `Por barbeiro ${d === hoje() ? 'hoje' : dataCurta(d)}`}</h3>
    <div class="tb-wrap"><table class="tb cxb">
      <tr><th>Barbeiro</th><th>Cortes</th><th>O que fez</th><th>Total</th><th>Barbeiro</th><th>Barbearia</th></tr>
      ${linhas.map(l => `<tr class="cxb-l" data-act="cxAbre" data-b="${l.b.id}"><td><i class="dot" style="--c:${l.b.cor}"></i><b>${esc(curto(l.b.nome))}</b></td><td><b class="n">${l.x.length}</b></td>
        <td class="oq">${Object.entries(l.cont).sort((a, b) => b[1] - a[1]).map(([n, q]) => `<span>${q}× ${esc(n)}</span>`).join('') || '<span class="muted">—</span>'}</td>
        <td><b>${brl(l.serv)}</b></td><td class="vend">${brl(l.com)}<small>${l.b.comissao || 0}%</small></td><td>${brl(l.casa)}</td></tr>
        ${aberto[l.b.id] ? `<tr class="cxb-det"><td colspan="6">${l.x.sort((a, b) => a.hora.localeCompare(b.hora)).map(a => `<div><span>${a.hora}</span><b>${esc(a.clienteNome)}</b><em>${esc((a.servicos || []).map(sv => sv.nome).join(' + '))}</em><i>${FORMA_NOME(a.pagamento.forma)}</i><b>${brl(Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)))}</b></div>`).join('') || '<p class="muted">Nenhum atendimento</p>'}</td></tr>` : ''}`).join('')}
      <tr class="cxb-v"><td><b>Vendas</b></td><td></td><td class="oq"><span>perfumes, freezer e produtos</span></td><td><b>${brl(prod)}</b></td><td></td><td>${brl(prod)}</td></tr>
      <tr class="cxb-t"><td><b>Total</b></td><td><b class="n">${tN}</b></td><td></td><td><b>${brl(tS + prod)}</b></td><td class="vend"><b>${brl(tC)}</b></td><td><b>${brl(tS - tC + prod)}</b></td></tr>
    </table></div><small class="muted">Toque no barbeiro pra ver cada atendimento. "Barbeiro" é a parte dele (comissão); "Barbearia" é o que fica pra casa.</small></div>`;
}
ACT.cxAbre = el => { S.cxAbre = S.cxAbre; S.cxAberto = S.cxAberto || {}; S.cxAberto[el.dataset.b] = !S.cxAberto[el.dataset.b]; render(); };
// ======================================================= FINANÇAS (mês · 6 meses · ano)
const CX_ABAS = [['dia', 'Caixa do dia'], ['pagar', 'Pagamentos'], ['mes', 'Mês'], ['6m', '6 meses'], ['ano', 'Ano']];
// só o dono vê o mês, os 6 meses e o ano; atendente e barbeiro ficam só no caixa do dia
const finVisivel = () => dono() && !ehBalcao(); // no computador do balcão só o caixa do dia; mês/6 meses/ano só no celular do dono
const abasCx = () => finVisivel() ? `<div class="seg cx-abas a5">${CX_ABAS.map(([k, t]) => `<button class="${(S.cxModo || 'dia') === k ? 'on' : ''}" data-act="cxModo" data-m="${k}">${t}</button>`).join('')}</div>` : '';
ACT.cxModo = el => { if (!finVisivel()) return; S.cxModo = el.dataset.m; const a = hoje().slice(0, 7); if (!S.cxMes) S.cxMes = a; if (!S.cxFim) S.cxFim = a; if (!S.cxAno) S.cxAno = +a.slice(0, 4); render(); };
ACT.cxMesMv = el => { S.cxMes = mesAdd(S.cxMes, +el.dataset.n); render(); };
ACT.cxMesHoje = () => { S.cxMes = hoje().slice(0, 7); render(); };
ACT.cxIrDia = el => { S.cxModo = 'dia'; S.caixaDia = el.dataset.d; garantirJanela(S.caixaDia); render(); };
ACT.cxIrMes = el => { S.cxModo = 'mes'; S.cxMes = el.dataset.m; render(); };
ACT.cxPerMv = el => { const n = +el.dataset.n, a = hoje().slice(0, 7); if (S.cxModo === 'ano') S.cxAno = Math.min(+a.slice(0, 4), S.cxAno + n); else { const f = mesAdd(S.cxFim, n); S.cxFim = f > a ? a : f; } render(); };
ACT.cxPerHoje = () => { const a = hoje().slice(0, 7); S.cxFim = a; S.cxAno = +a.slice(0, 4); render(); };
const mesAdd = (mes, n) => { const [y, m] = mes.split('-').map(Number), d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const mesNome = (mes, longo) => { const [y, m] = mes.split('-').map(Number); return longo ? `${MES_LONGO[m - 1]} de ${y}` : `${MES[m - 1]}/${String(y).slice(2)}`; };
const pct = (a, b) => b ? (a - b) / Math.abs(b) * 100 : null;
const varTag = (a, b, inv) => { const p = pct(a, b); if (p === null || !isFinite(p)) return ''; const bom = inv ? p <= 0 : p >= 0; return `<em class="var ${bom ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p).toFixed(Math.abs(p) < 10 ? 1 : 0).replace('.', ',')}%</em>`; };
const pctTxt = v => (v || 0).toFixed(1).replace('.', ',') + '%';

// Resumo de um mês (fica guardado pra os meses já fechados: abre rápido e não gasta leitura do banco)
function resumir(mes, ags, vendas, desp) {
  const serv = ags.reduce((t, a) => t + Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)), 0);
  const ent = ags.reduce((t, a) => t + a.pagamento.total, 0) + vendas.reduce((t, v) => t + v.total, 0), prod = ent - serv;
  const custo = ags.reduce((t, a) => t + (a.pagamento.produtos || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0) + vendas.reduce((t, v) => t + (v.itens || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0);
  const eq = calcFolha(ags, serv, prod).reduce((t, r) => t + r.total, 0), dsp = desp.reduce((t, x) => t + (+x.valor || 0), 0);
  const formas = {}, barb = {}, sv = {}, pr = {}, dcat = {}, dias = Array(31).fill(0), dn = Array(31).fill(0);
  ags.forEach(a => {
    const f = a.pagamento.forma; formas[f] = (formas[f] || 0) + a.pagamento.total;
    const b = barb[a.barbeiroId] = barb[a.barbeiroId] || { nome: S.barbeiros.find(x => x.id === a.barbeiroId)?.nome || 'Barbeiro', n: 0, serv: 0, com: 0 };
    b.n++; b.serv += Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)); b.com += a.pagamento.comissao || 0;
    (a.servicos || []).forEach(s => { const o = sv[s.nome] = sv[s.nome] || { q: 0, v: 0 }; o.q++; o.v += +s.preco || 0; });
    (a.pagamento.produtos || []).forEach(p => { const o = pr[p.nome] = pr[p.nome] || { q: 0, v: 0 }; o.q += p.qtd; o.v += p.preco * p.qtd; });
    const i = +diaPago(a).slice(8) - 1; dias[i] += a.pagamento.total; dn[i]++;
  });
  vendas.forEach(v => { formas[v.forma] = (formas[v.forma] || 0) + v.total; dias[+v.data.slice(8) - 1] += v.total; (v.itens || []).forEach(p => { const o = pr[p.nome] = pr[p.nome] || { q: 0, v: 0 }; o.q += p.qtd; o.v += p.preco * p.qtd; }); });
  desp.forEach(x => { const c = x.categoria || 'Outros'; dcat[c] = (dcat[c] || 0) + (+x.valor || 0); });
  const r2 = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]));
  return { tipo: 'resumo', mes, n: ags.length, ent, serv, prod, custo, eq, desp: dsp, lucro: ent - eq - dsp - custo, formas: r2(formas), barb, serv_: sv, prod_: pr, dcat: r2(dcat), dias, dn, feitoEm: new Date().toISOString() };
}
async function obterResumos(meses, forcar) {
  const atual = hoje().slice(0, 7), out = {}, falta = [];
  for (const m of meses) { const r = !forcar && S.folha.find(x => x.id === 'r_' + m); if (r && m < atual) out[m] = r; else if (m <= atual) falta.push(m); else out[m] = null; }
  if (falta.length) {
    falta.sort(); const de = falta[0] + '-01', ate = falta[falta.length - 1] + '-31';
    const [ags0, vendas, desp] = await Promise.all([DB.query('agendamentos', { campo: 'data', de: addDays(de, -10), ate: addDays(ate, 10) }), DB.query('vendas', { campo: 'data', de, ate }), DB.query('despesas', { campo: 'data', de, ate })]);
    const conc = ags0.filter(a => a.status === 'concluido' && a.pagamento), ops = [];
    for (const m of falta) {
      const r = resumir(m, conc.filter(a => diaPago(a).startsWith(m)), vendas.filter(v => v.data.startsWith(m)), desp.filter(x => x.data.startsWith(m)));
      out[m] = r;
      if (m < atual && (r.n || r.ent || r.desp)) ops.push({ op: 'set', col: 'folha', id: 'r_' + m, data: r, merge: false });
    }
    if (ops.length) DB.batch(ops).catch(e => console.warn('resumo', e));
  }
  return out;
}
const vazioR = m => ({ mes: m, n: 0, ent: 0, serv: 0, prod: 0, custo: 0, eq: 0, desp: 0, lucro: 0, formas: {}, barb: {}, serv_: {}, prod_: {}, dcat: {}, dias: [], dn: [] });
function somaR(rs) {
  const t = vazioR(''), soma = (dst, src, sub) => Object.entries(src || {}).forEach(([k, v]) => { if (sub) { const o = dst[k] = dst[k] || { ...Object.fromEntries(Object.keys(v).map(x => [x, typeof v[x] === 'number' ? 0 : v[x]])) }; Object.keys(v).forEach(x => { if (typeof v[x] === 'number') o[x] += v[x]; }); } else dst[k] = (dst[k] || 0) + v; });
  rs.forEach(r => { if (!r) return; ['n', 'ent', 'serv', 'prod', 'custo', 'eq', 'desp', 'lucro'].forEach(k => t[k] += r[k] || 0); soma(t.formas, r.formas); soma(t.dcat, r.dcat); soma(t.barb, r.barb, 1); soma(t.serv_, r.serv_, 1); soma(t.prod_, r.prod_, 1); });
  return t;
}

// ---------- MÊS ----------
// ======================================================= PAGAMENTOS (só o dono): quanto cada um recebe, pró-labore e contas
function vCaixaPagar() {
  if (!S.pgMes) { const h = hoje(); S.pgMes = +h.slice(8) <= diaPagEquipe() + 2 ? addMes(h.slice(0, 7), -1) : h.slice(0, 7); }
  setTimeout(carregarPag, 0);
  return `${topo('Pagamentos', `Referente a ${mesNome(S.pgMes, 1).toLowerCase()}`, `<button class="ib" data-act="pgMv" data-n="-1">${ICO.l}</button><button class="ib" data-act="pgMv" data-n="1">${ICO.r}</button>`)}
  ${abasCx()}<div id="pgBody"><div class="vazio"><b>Calculando…</b></div></div>`;
}
const addMes = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
ACT.pgMv = el => { const n = addMes(S.pgMes, +el.dataset.n); if (n > hoje().slice(0, 7)) return; S.pgMes = n; render(); };
async function dadosMes(mes) {
  const de = mes + '-01', ate = mes + '-31', prox = addMes(mes, 1);
  const [ags, vendas, despesas, rts] = await Promise.all([DB.query('agendamentos', { campo: 'data', de, ate }), DB.query('vendas', { campo: 'data', de, ate }), DB.query('despesas', { campo: 'data', de, ate }), DB.query('retiradas', { campo: 'data', de, ate: prox + '-31' }).catch(() => [])]);
  const conc = ags.filter(a => a.status === 'concluido' && a.pagamento);
  const fat = conc.reduce((s, a) => s + a.pagamento.total, 0) + vendas.reduce((s, v) => s + v.total, 0);
  const servFat = conc.reduce((s, a) => s + Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)), 0), prodFat = fat - servFat;
  const custoProd = conc.reduce((s, a) => s + (a.pagamento.produtos || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0) + vendas.reduce((s, v) => s + (v.itens || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0);
  const eq = calcFolha(conc, servFat, prodFat), totEq = eq.reduce((s, r) => s + r.total, 0);
  const retiradas = rts.filter(r => (r.data || '').startsWith(mes) && r.tipo !== 'pag'), pags = rts.filter(r => r.tipo === 'pag' && r.mes === mes);
  return { mes, conc, fat, eq, totEq, custoProd, despesas, retiradas, pags, D: divisao({ fat, totEq, custoProd, despesas, retiradas, mes }) };
}
async function carregarPag() {
  const tk = (S._pgTk = Math.random()), M = await dadosMes(S.pgMes);
  if (tk !== S._pgTk || !$('#pgBody')) return;
  const linhas = M.eq.map(r => {
    const id = r.tipo === 'barbeiro' ? 'b_' + r.ref : 'a_' + slug(r.nome);
    const vl = M.retiradas.filter(x => x.tipo === 'vale' && x.status === 'pago' && (r.tipo === 'barbeiro' ? x.barbeiroId === r.ref : x.pessoa === id)).reduce((t, x) => t + (+x.valor || 0), 0);
    const pg = M.pags.filter(x => x.pessoa === id).reduce((t, x) => t + (+x.valor || 0), 0), falta = Math.max(0, r.total - vl - pg);
    return `<div class="pg-p"><div class="pg-n"><b>${esc(r.nome)}</b><small>${r.papel} · ${esc(r.como)}</small></div>
      <div class="pg-v"><span>Ganhou</span><b>${brl(r.total)}</b></div>${vl ? `<div class="pg-v neg"><span>Vales</span><b>−${brl(vl)}</b></div>` : ''}${pg ? `<div class="pg-v neg"><span>Já pago</span><b>−${brl(pg)}</b></div>` : ''}
      <div class="pg-v tot"><span>${falta ? 'Falta pagar' : 'Pago'}</span><b class="${falta ? '' : 'ok'}">${falta ? brl(falta) : '✓'}</b></div>
      ${falta ? `<button class="btn primary pg-b" data-act="pagarPessoa" data-id="${id}" data-nome="${esc(r.nome)}" ${r.tipo === 'barbeiro' ? `data-b="${r.ref}"` : ''} data-v="${falta.toFixed(2)}">${ICO.check}Paguei ${brl(falta)}</button>` : ''}</div>`;
  }).join('');
  const totFalta = M.eq.reduce((t, r) => { const id = r.tipo === 'barbeiro' ? 'b_' + r.ref : 'a_' + slug(r.nome); const vl = M.retiradas.filter(x => x.tipo === 'vale' && x.status === 'pago' && (r.tipo === 'barbeiro' ? x.barbeiroId === r.ref : x.pessoa === id)).reduce((a, x) => a + (+x.valor || 0), 0); return t + Math.max(0, r.total - vl - M.pags.filter(x => x.pessoa === id).reduce((a, x) => a + (+x.valor || 0), 0)); }, 0);
  $('#pgBody').innerHTML = `<div class="kpis k3"><div class="kpi big"><small>Falta pagar à equipe</small><b>${brl(totFalta)}</b><span>pagamento combinado dia ${diaPagEquipe()}</span></div>
    <div class="kpi"><small>Seu pró-labore</small><b>${brl(M.D.prolabore)}</b><span>${M.D.disp ? `pode retirar ${brl(M.D.disp)}` : M.D.proPago > M.D.prolabore + .01 ? `<i class="neg">retirou ${brl(M.D.proPago)} · passou ${brl(M.D.proPago - M.D.prolabore)}</i>` : M.D.proPago ? `retirado ${brl(M.D.proPago)}` : '—'}</span></div>
    <div class="kpi"><small>Contas fixas</small><b>${brl(M.D.fixosPrev)}</b><span>${M.D.fixosPago >= M.D.fixosPrev - .01 ? 'tudo pago' : `falta ${brl(M.D.fixosPrev - M.D.fixosPago)}`}</span></div></div>
    <div class="card"><h3>${ICO.users} Equipe: quanto cada um recebe</h3><div class="pg-l">${linhas || '<p class="muted">Ninguém da equipe recebe comissão ou salário.</p>'}</div></div>
    ${cardDivisao(M.D)}`;
}
ACT.pagarPessoa = async el => {
  const v = num(await pedirValor(`Quanto você pagou pro ${prim(el.dataset.nome)}?`, +el.dataset.v)); if (!v) return;
  await DB.add('retiradas', { tipo: 'pag', pessoa: el.dataset.id, nome: el.dataset.nome, ...(el.dataset.b ? { barbeiroId: el.dataset.b } : {}), mes: S.pgMes, valor: v, forma: 'pix', data: hoje(), hora: toHM(agoraMin()), por: DB.user.email, porNome: DB.user.nome || '', criadoEm: agoraISO() });
  toast(`Pagamento de ${brl(v)} pro ${prim(el.dataset.nome)} registrado`, 'ok');
  if (el.dataset.b && DB.modo === 'firebase') avApi('/avisar', { para: el.dataset.b, tag: 'pag-' + Date.now(), url: './?ir=meu', titulo: `💵 Pagamento de ${brl(v)}`, texto: `Comissão de ${mesNome(S.pgMes, 1).toLowerCase()}.` }).catch(() => {});
  render();
};
function vCaixaMes() {
  const mes = S.cxMes || hoje().slice(0, 7);
  return `${topo('Caixa', mesNome(mes, 1), `<button class="ib" data-act="cxMesMv" data-n="-1">${ICO.l}</button>${mes !== hoje().slice(0, 7) ? `<button class="btn sm" data-act="cxMesHoje">Mês atual</button>` : ''}<button class="ib" data-act="cxMesMv" data-n="1">${ICO.r}</button>`)}
  ${abasCx()}<div id="mesBody"><div class="vazio"><div class="spin"></div><span>Somando o mês…</span></div></div>`;
}
async function carregarMes() {
  const mes = S.cxMes || hoje().slice(0, 7), atual = hoje().slice(0, 7), de = mes + '-01', ate = mes + '-31', tk = (S._mesTk = Math.random()), hj = hoje();
  const mesAnt = mesAdd(mes, -1), nd = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(), dias = Array.from({ length: nd }, (_, i) => `${mes}-${pad(i + 1)}`);
  const salvo = dono() && mes < atual && S.folha.find(x => x.id === 'r_' + mes);
  let M;
  if (salvo) { // mês fechado: vem do resumo guardado
    const r = salvo, ra = S.folha.find(x => x.id === 'r_' + mesAnt);
    M = { r, fechado: true, porDia: dias.map((d, i) => ({ d, n: r.dn?.[i] || 0, e: r.dias?.[i] || 0, s: 0 })), formas: Object.keys(FORMAS).map(f => [f, r.formas?.[f] || 0]),
      ant: ra ? `<span>Mês anterior: <b>${brl(ra.ent)}</b> ${varTag(r.ent, ra.ent)}</span>` : '',
      barbHtml: quadroResumo(r, 'Por barbeiro no mês'),
      despHtml: Object.keys(r.dcat || {}).length ? Object.entries(r.dcat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="dre"><span>${esc(c)}</span><b class="neg">${brl(v)}</b></div>`).join('') : '<p class="muted">Nenhuma despesa lançada.</p>' };
  } else {
    const [ags0, vendas, desp] = await Promise.all([DB.query('agendamentos', { campo: 'data', de: addDays(mesAnt + '-01', 0), ate: addDays(ate, 10) }), DB.query('vendas', { campo: 'data', de, ate }), dono() ? DB.query('despesas', { campo: 'data', de, ate }) : Promise.resolve([])]);
    if (tk !== S._mesTk || !$('#mesBody')) return;
    const ags = ags0.filter(a => a.status === 'concluido' && a.pagamento && diaPago(a).startsWith(mes));
    const r = dono() ? resumir(mes, ags, vendas, desp) : { ...vazioR(mes), n: ags.length, ent: ags.reduce((t, a) => t + a.pagamento.total, 0) + vendas.reduce((t, v) => t + v.total, 0), serv: ags.reduce((t, a) => t + Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)), 0), com: ags.reduce((t, a) => t + (a.pagamento.comissao || 0), 0) };
    if (!dono()) r.prod = r.ent - r.serv;
    if (dono() && mes < atual && (r.n || r.ent || r.desp)) DB.set('folha', 'r_' + mes, r, false).catch(() => {});
    const agsAnt = ags0.filter(a => a.status === 'concluido' && a.pagamento && diaPago(a).startsWith(mesAnt) && +diaPago(a).slice(8) <= (mes === atual ? +hj.slice(8) : 31));
    M = { r, porDia: dias.map(d => { const a = ags.filter(x => diaPago(x) === d), v = vendas.filter(x => x.data === d), sd = desp.filter(x => x.data === d); return { d, n: a.length, e: a.reduce((t, x) => t + x.pagamento.total, 0) + v.reduce((t, x) => t + x.total, 0), s: sd.reduce((t, x) => t + (+x.valor || 0), 0) }; }),
      formas: Object.keys(FORMAS).map(f => [f, ags.filter(a => a.pagamento.forma === f).reduce((t, a) => t + a.pagamento.total, 0) + vendas.filter(v => v.forma === f).reduce((t, v) => t + v.total, 0)]),
      ant: agsAnt.length ? `<span>${mes === atual ? 'Mês passado, até o mesmo dia' : 'Mês anterior'}: <b>${brl(agsAnt.reduce((t, a) => t + a.pagamento.total, 0))}</b> em ${agsAnt.length} atendimentos</span>` : '',
      barbHtml: quadroBarbeiros(null, ags, vendas, 'Por barbeiro no mês'),
      despHtml: (desp.length ? desp.sort((a, b) => a.data.localeCompare(b.data)).map(x => `<div class="dre"><span>${dataCurta(x.data)} · ${esc(x.desc)}<small> ${esc(x.categoria || '')}</small></span><b class="neg">${brl(+x.valor)}</b></div>`).join('') : '<p class="muted">Nenhuma despesa lançada.</p>') + `<button class="btn sm" data-act="despesa" style="margin-top:10px">${ICO.minus}Lançar despesa</button>` };
  }
  if (tk !== S._mesTk || !$('#mesBody')) return;
  const r = M.r, porDia = M.porDia, mx = Math.max(1, ...porDia.map(x => x.e));
  const abertos = porDia.filter(x => x.e > 0), media = abertos.length ? r.ent / abertos.length : 0, melhor = [...abertos].sort((a, b) => b.e - a.e)[0];
  const ticket = r.n ? r.serv / r.n : 0;
  $('#mesBody').innerHTML = `
  <div class="kpis">
    <div class="kpi big"><small>Entradas do mês${M.fechado ? ' · mês fechado' : ''}</small><b>${brl(r.ent)}</b><span>${r.n} atendimentos · serviços ${brl(r.serv)} · vendas ${brl(r.prod)} · ticket médio ${brl(ticket)}</span></div>
    ${dono() ? `<div class="kpi"><small>Despesas</small><b class="neg">${brl(r.desp)}</b></div>
    <div class="kpi"><small>Equipe a pagar</small><b>${brl(r.eq)}</b></div>
    <div class="kpi"><small>Lucro do mês</small><b class="${r.lucro >= 0 ? 'ok' : 'neg'}">${brl(r.lucro)}</b><span>margem ${pctTxt(r.ent ? r.lucro / r.ent * 100 : 0)}</span></div>` : `<div class="kpi"><small>Média por dia aberto</small><b>${brl(media)}</b></div><div class="kpi"><small>Comissões do mês</small><b>${brl(r.com || 0)}</b></div>`}
  </div>
  <div class="formas">${M.formas.map(([f, v]) => `<div><small>${FORMAS[f]}</small><b>${brl(v)}</b></div>`).join('')}</div>
  <div class="card"><h3>${ICO.rel} Entradas por dia</h3>
    <div class="barras-mes">${porDia.map(x => `<button class="bm ${x.d === hj ? 'hj' : ''} ${x.d > hj ? 'fut' : ''}" ${M.fechado ? '' : `data-act="cxIrDia" data-d="${x.d}"`} title="${dataCurta(x.d)}: ${brl(x.e)}"><i style="height:${Math.max(x.e ? 4 : 0, x.e / mx * 100)}%"></i><span>${+x.d.slice(8)}</span></button>`).join('')}</div>
    <div class="mes-info"><span>Média por dia aberto: <b>${brl(media)}</b></span>${melhor ? `<span>Melhor dia: <b>${dataCurta(melhor.d)} · ${brl(melhor.e)}</b></span>` : ''}${M.ant}</div>
  </div>
  ${M.barbHtml}
  ${dono() ? `<div class="cols2">
    ${cardDre(r, 'Resultado do mês')}
    <div class="card"><h3>${ICO.minus} Despesas do mês</h3>${M.despHtml}</div>
  </div>` : ''}
  ${M.fechado ? '' : `<div class="card"><h3>${ICO.agenda} Dia a dia</h3><div class="tb-wrap"><table class="tb dias"><tr><th>Dia</th><th>Atend.</th><th>Entradas</th>${dono() ? '<th>Saídas</th>' : ''}</tr>
    ${porDia.filter(x => x.e || x.s).reverse().map(x => `<tr data-act="cxIrDia" data-d="${x.d}"><td>${dataBonita(x.d).split(',')[0]} ${dataCurta(x.d)}</td><td>${x.n}</td><td><b>${brl(x.e)}</b></td>${dono() ? `<td class="neg">${x.s ? '−' + brl(x.s) : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="4" class="muted">Sem movimento</td></tr>'}</table></div></div>`}`;
}
function cardDre(r, titulo) {
  return `<div class="card"><h3>${ICO.rel} ${titulo}</h3>
    <div class="dre"><span>Entradas</span><b>${brl(r.ent)}</b></div>
    <div class="dre neg"><span>Equipe (comissões e salários)</span><b>−${brl(r.eq)}</b></div>
    <div class="dre neg"><span>Custo dos produtos vendidos</span><b>−${brl(r.custo)}</b></div>
    <div class="dre neg"><span>Despesas</span><b>−${brl(r.desp)}</b></div>
    <div class="dre tot"><span>Sobra pra barbearia</span><b class="${r.lucro >= 0 ? 'ok' : 'neg'}">${brl(r.lucro)}</b></div></div>`;
}
function quadroResumo(r, titulo) {
  const bs = Object.entries(r.barb || {}).sort((a, b) => b[1].serv - a[1].serv), tot = bs.reduce((t, [, b]) => t + b.serv, 0) || 1;
  return `<div class="card"><h3>${ICO.scissor} ${titulo}</h3><div class="tb-wrap"><table class="tb rk">
    <tr><th>Barbeiro</th><th>Atend.</th><th>Faturou</th><th>Parte dele</th><th class="hm">Ticket</th><th class="hm">Fatia</th></tr>
    ${bs.map(([id, b]) => { const cor = S.barbeiros.find(x => x.id === id)?.cor || '#888'; return `<tr><td><i class="dot" style="--c:${cor}"></i><b>${esc(curto(b.nome))}</b></td><td>${b.n}</td><td><b>${brl(b.serv)}</b></td><td>${brl(b.com)}</td><td class="hm">${brl(b.n ? b.serv / b.n : 0)}</td><td class="hm"><span class="fatia"><i style="width:${b.serv / tot * 100}%;--c:${cor}"></i></span>${Math.round(b.serv / tot * 100)}%</td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">Sem atendimentos</td></tr>'}
    ${r.prod ? `<tr class="cxb-v"><td><b>Vendas</b></td><td></td><td><b>${brl(r.prod)}</b></td><td></td><td class="hm"></td><td class="hm"></td></tr>` : ''}
  </table></div></div>`;
}

// ---------- 6 MESES E ANO ----------
function mesesPer() { const a = hoje().slice(0, 7); if (S.cxModo === 'ano') return Array.from({ length: 12 }, (_, i) => `${S.cxAno}-${pad(i + 1)}`); const f = S.cxFim || a; return Array.from({ length: 6 }, (_, i) => mesAdd(f, i - 5)); }
function vCaixaPer() {
  const ano = S.cxModo === 'ano', ms = mesesPer(), a = hoje().slice(0, 7), noAtual = ano ? S.cxAno === +a.slice(0, 4) : (S.cxFim || a) === a;
  const sub = ano ? `Ano de ${S.cxAno}` : `${MES_LONGO[+ms[0].slice(5) - 1]}${ms[0].slice(0, 4) !== ms[5].slice(0, 4) ? ' de ' + ms[0].slice(0, 4) : ''} a ${mesNome(ms[5], 1)}`;
  return `${topo('Finanças', sub, `<button class="ib" data-act="cxPerMv" data-n="-1">${ICO.l}</button>${noAtual ? '' : `<button class="btn sm" data-act="cxPerHoje">Atual</button>`}<button class="ib" data-act="cxPerMv" data-n="1" ${noAtual ? 'disabled' : ''}>${ICO.r}</button>`)}
  ${abasCx()}<div id="perBody"><div class="vazio"><div class="spin"></div><span>Juntando os meses…</span></div></div>`;
}
async function carregarPer(forcar) {
  const tk = (S._perTk = Math.random()), ms = mesesPer(), ant = ms.map(m => mesAdd(m, -12)), a = hoje().slice(0, 7), ano = S.cxModo === 'ano';
  const R = await obterResumos([...ant, ...ms], forcar);
  if (tk !== S._perTk || !$('#perBody')) return;
  const rs = ms.map(m => R[m] || vazioR(m)), ra = ant.map(m => R[m] || vazioR(m));
  const T = somaR(rs.filter(r => r.mes <= a)), TA = somaR(ra.filter((r, i) => ms[i] <= a)); // compara só até o mês de hoje
  const com = rs.filter(r => r.mes <= a && (r.ent || r.n)), fechados = com.filter(r => r.mes < a);
  if (!com.length) { $('#perBody').innerHTML = `<div class="vazio">${ICO.rel}<b>Ainda sem movimento neste período</b><span>Conforme o caixa for sendo usado, os meses aparecem aqui.</span></div>`; return; }
  const mediaM = (fechados.length ? somaR(fechados).ent / fechados.length : T.ent), melhor = [...com].sort((x, y) => y.ent - x.ent)[0], pior = [...fechados].sort((x, y) => x.ent - y.ent)[0];
  const ticket = T.n ? T.serv / T.n : 0, ticketA = TA.n ? TA.serv / TA.n : 0, margem = T.ent ? T.lucro / T.ent * 100 : 0;
  let proj = '';
  if (ano && S.cxAno === +a.slice(0, 4)) { const hj = new Date(), nd = new Date(hj.getFullYear(), hj.getMonth() + 1, 0).getDate(), dec = hj.getMonth() + hj.getDate() / nd; if (dec > 0.5) proj = `<span>Projeção do ano: <b>${brl(T.ent / dec * 12)}</b></span>`; }
  const mx = Math.max(1, ...rs.map(r => r.ent), ...ra.map(r => r.ent));
  const top = (o, n) => Object.entries(o || {}).sort((x, y) => y[1].v - x[1].v).slice(0, n);
  const sv = top(T.serv_, 6), pr = top(T.prod_, 5), svMx = Math.max(1, ...sv.map(x => x[1].v)), prMx = Math.max(1, ...pr.map(x => x[1].v));
  const fTot = Object.values(T.formas).reduce((t, v) => t + v, 0) || 1, dTot = T.desp || 1;
  const cmpTxt = ano ? `vs ${S.cxAno - 1}` : 'vs mesmo período do ano passado';
  $('#perBody').innerHTML = `
  <div class="kpis k4">
    <div class="kpi big"><small>Faturamento ${ano ? 'do ano' : 'dos 6 meses'}</small><b>${brl(T.ent)}</b><span>${T.n} atendimentos · serviços ${brl(T.serv)} · vendas ${brl(T.prod)} ${TA.ent ? `· ${cmpTxt} ${varTag(T.ent, TA.ent)}` : ''}</span></div>
    <div class="kpi"><small>Lucro</small><b class="${T.lucro >= 0 ? 'ok' : 'neg'}">${brl(T.lucro)}</b><span>margem ${pctTxt(margem)} ${TA.ent ? varTag(T.lucro, TA.lucro) : ''}</span></div>
    <div class="kpi"><small>Média por mês</small><b>${brl(mediaM)}</b><span>${fechados.length ? `${fechados.length} ${fechados.length > 1 ? 'meses fechados' : 'mês fechado'}` : 'mês em andamento'}</span></div>
    <div class="kpi"><small>Ticket médio</small><b>${brl(ticket)}</b><span>por atendimento ${ticketA ? varTag(ticket, ticketA) : ''}</span></div>
    <div class="kpi"><small>Equipe + despesas</small><b>${brl(T.eq + T.desp)}</b><span>equipe ${brl(T.eq)} · despesas ${brl(T.desp)}</span></div>
  </div>
  <div class="card"><h3>${ICO.rel} Mês a mês <span class="leg-per"><i class="l-e"></i>Faturamento <i class="l-l"></i>Lucro <i class="l-a"></i>Ano passado</span></h3>
    <div class="barras-per ${ano ? 'b12' : 'b6'}">${rs.map((r, i) => { const fut = r.mes > a, p = ra[i]; return `<button class="bp ${r.mes === a ? 'atual' : ''} ${fut ? 'fut' : ''}" ${fut ? 'disabled' : `data-act="cxIrMes" data-m="${r.mes}"`} title="${mesNome(r.mes, 1)}: ${brl(r.ent)} · lucro ${brl(r.lucro)}${p.ent ? ' · ano passado ' + brl(p.ent) : ''}">
      <span class="bp-v">${fut || !r.ent ? '' : brlK(r.ent)}</span><span class="bp-c">${p.ent ? `<i class="a" style="height:${p.ent / mx * 100}%"></i>` : ''}<i class="e" style="height:${r.ent / mx * 100}%"></i><i class="l ${r.lucro < 0 ? 'neg' : ''}" style="height:${Math.max(0, r.lucro) / mx * 100}%"></i></span><span class="bp-m">${MES[+r.mes.slice(5) - 1]}${r.mes === a ? '*' : ''}</span></button>`; }).join('')}</div>
    <div class="mes-info">${melhor ? `<span>Melhor mês: <b>${mesNome(melhor.mes, 1)} · ${brl(melhor.ent)}</b></span>` : ''}${pior && pior !== melhor ? `<span>Mais fraco: <b>${mesNome(pior.mes, 1)} · ${brl(pior.ent)}</b></span>` : ''}${proj}${rs.some(r => r.mes === a) ? '<span class="muted">* mês em andamento</span>' : ''}</div>
  </div>
  <div class="card"><h3>${ICO.agenda} Tabela mês a mês</h3><div class="tb-wrap"><table class="tb per">
    <tr><th>Mês</th><th>Atend.</th><th>Faturamento</th><th class="hm">Equipe</th><th class="hm">Despesas</th><th>Lucro</th><th class="hm">Margem</th><th class="hm">vs ano passado</th></tr>
    ${rs.filter(r => r.mes <= a).reverse().map((r, i, arr) => { const p = ra[rs.indexOf(r)]; return `<tr data-act="cxIrMes" data-m="${r.mes}"><td><b>${MES_LONGO[+r.mes.slice(5) - 1]}</b>${r.mes === a ? ' <small class="muted">parcial</small>' : ''}</td><td>${r.n}</td><td><b>${brl(r.ent)}</b></td><td class="hm">${brl(r.eq)}</td><td class="hm">${brl(r.desp)}</td><td class="${r.lucro >= 0 ? 'ok' : 'neg'}"><b>${brl(r.lucro)}</b></td><td class="hm">${pctTxt(r.ent ? r.lucro / r.ent * 100 : 0)}</td><td class="hm">${p.ent && r.mes !== a ? varTag(r.ent, p.ent) : '<span class="muted">—</span>'}</td></tr>`; }).join('')}
    <tr class="cxb-t"><td><b>Total</b></td><td><b>${T.n}</b></td><td><b>${brl(T.ent)}</b></td><td class="hm">${brl(T.eq)}</td><td class="hm">${brl(T.desp)}</td><td class="${T.lucro >= 0 ? 'ok' : 'neg'}"><b>${brl(T.lucro)}</b></td><td class="hm">${pctTxt(margem)}</td><td class="hm">${TA.ent ? varTag(T.ent, TA.ent) : ''}</td></tr>
  </table></div><small class="muted">Toque num mês pra abrir o detalhe dele.</small></div>
  ${quadroResumo(T, ano ? 'Por barbeiro no ano' : 'Por barbeiro nos 6 meses')}
  <div class="cols2">
    ${cardDre(T, ano ? 'Resultado do ano' : 'Resultado dos 6 meses')}
    <div class="card"><h3>${ICO.cash} Como os clientes pagam</h3>
      <div class="pilha">${Object.keys(FORMAS).map((f, i) => `<i class="f${i}" style="width:${(T.formas[f] || 0) / fTot * 100}%"></i>`).join('')}</div>
      ${Object.keys(FORMAS).map((f, i) => `<div class="dre"><span><i class="qd f${i}"></i>${FORMAS[f]}</span><b>${brl(T.formas[f] || 0)} <small class="muted">${pctTxt((T.formas[f] || 0) / fTot * 100)}</small></b></div>`).join('')}
      <h4 class="sub">Para onde vão as despesas</h4>
      ${Object.entries(T.dcat).sort((x, y) => y[1] - x[1]).map(([c, v]) => `<div class="hbar"><span>${esc(c)}</span><i style="width:${v / dTot * 100}%"></i><b>${brl(v)}</b></div>`).join('') || '<p class="muted">Nenhuma despesa lançada.</p>'}
    </div>
  </div>
  <div class="cols2">
    <div class="card"><h3>${ICO.scissor} Serviços que mais faturam</h3>${sv.map(([n, o]) => `<div class="hbar"><span>${esc(n)} <small class="muted">${o.q}×</small></span><i style="width:${o.v / svMx * 100}%"></i><b>${brl(o.v)}</b></div>`).join('') || '<p class="muted">—</p>'}</div>
    <div class="card"><h3>${ICO.box} Produtos que mais vendem</h3>${pr.map(([n, o]) => `<div class="hbar"><span>${esc(n)} <small class="muted">${o.q}×</small></span><i class="p" style="width:${o.v / prMx * 100}%"></i><b>${brl(o.v)}</b></div>`).join('') || '<p class="muted">Nenhuma venda de produto.</p>'}</div>
  </div>
  <div class="row-btns"><button class="btn" data-act="cxExportar">${ICO.down}Baixar planilha (Excel)</button><button class="btn ghost" data-act="cxRecalc">Recalcular os meses</button></div>`;
  S._perDados = { ms, rs, T };
}
const brlK = v => v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace('.', ',') + 'k' : Math.round(v) + '';
ACT.cxRecalc = async () => { if (!await pergunta('Recalcular os meses deste período a partir dos atendimentos? Use se corrigiu algum lançamento antigo.')) return; $('#perBody').innerHTML = '<div class="vazio"><div class="spin"></div><span>Recalculando…</span></div>'; await carregarPer(true); toast('Meses recalculados', 'ok'); };
ACT.cxExportar = () => {
  const D = S._perDados; if (!D) return;
  const n = v => String((Math.round((v || 0) * 100) / 100)).replace('.', ',');
  const lin = [['Mês', 'Atendimentos', 'Faturamento', 'Serviços', 'Vendas', 'Equipe', 'Custo produtos', 'Despesas', 'Lucro', 'Margem %', ...Object.values(FORMAS)]];
  D.rs.filter(r => r.mes <= hoje().slice(0, 7)).forEach(r => lin.push([mesNome(r.mes, 1), r.n, n(r.ent), n(r.serv), n(r.prod), n(r.eq), n(r.custo), n(r.desp), n(r.lucro), n(r.ent ? r.lucro / r.ent * 100 : 0), ...Object.keys(FORMAS).map(f => n(r.formas?.[f]))]));
  const T = D.T; lin.push(['TOTAL', T.n, n(T.ent), n(T.serv), n(T.prod), n(T.eq), n(T.custo), n(T.desp), n(T.lucro), n(T.ent ? T.lucro / T.ent * 100 : 0), ...Object.keys(FORMAS).map(f => n(T.formas[f]))]);
  lin.push([]); lin.push(['Barbeiro', 'Atendimentos', 'Faturou', 'Parte dele']); Object.values(T.barb).forEach(b => lin.push([b.nome, b.n, n(b.serv), n(b.com)]));
  const csv = '﻿' + lin.map(l => l.map(c => /[;"\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `Financas ${S.bar.nome} ${S.cxModo === 'ano' ? S.cxAno : D.ms[0] + ' a ' + D.ms[5]}.csv`; document.body.appendChild(a); a.click(); a.remove();
  toast('Planilha baixada', 'ok');
};
ACT.cxMv = el => { S.caixaDia = addDays(S.caixaDia, +el.dataset.n); garantirJanela(S.caixaDia); render(); };
ACT.cxHoje = () => { S.caixaDia = hoje(); garantirJanela(S.caixaDia); render(); };
// dinheiro vivo: entrou em dinheiro menos o que saiu em dinheiro (retiradas, vales e despesas pagas em dinheiro)
const gaveta = mv => mv.filter(m => m.forma === 'dinheiro').reduce((t, m) => t + m.valor, 0);
ACT.enviarFech = () => {
  const d = S.caixaDia, mv = movCaixa(d), ent = mv.filter(m => m.valor > 0);
  const totE = ent.reduce((s, m) => s + m.valor, 0), totS = -mv.filter(m => m.valor < 0).reduce((s, m) => s + m.valor, 0);
  const porB = ativosB().map(b => { const x = ent.filter(m => m.barbeiroId === b.id); return x.length ? `• ${b.nome}: ${x.length} atend. · ${brl(x.reduce((s, m) => s + m.valor, 0))}${b.comissao ? ` (comissão ${brl(x.reduce((s, m) => s + m.comissao, 0))})` : ''}` : ''; }).filter(Boolean).join('\n');
  const txt = `*Fechamento ${S.bar.nome}*\n${dataBonita(d)}\n\n${Object.keys(FORMAS).map(f => `${FORMAS[f]}: ${brl(ent.filter(m => m.forma === f).reduce((s, m) => s + m.valor, 0))}`).join('\n')}\n\n*Entradas: ${brl(totE)}*\nSaídas: ${brl(totS)}\n*Saldo: ${brl(totE - totS)}*\n\n${porB}${mv.some(m => m.tipo === 'rt') ? `\n\n*Retiradas e vales*\n${mv.filter(m => m.tipo === 'rt').map(m => `• ${m.nome}: ${brl(-m.valor)}${m.forma ? ` (${FORMA_NOME(m.forma)})` : ''}`).join('\n')}` : ''}\n\n💵 *Tem que ter na gaveta: ${brl(gaveta(mv))}*`;
  abrirLink('https://wa.me/?text=' + encodeURIComponent(txt), 'Fechamento do dia', 'Enviar no WhatsApp', txt);
};
let V = null;
ACT.vendaBalcao = el => { S.caixaDia = hoje(); S._vCat = el?.dataset?.c || null; ACT.venda(); };
ACT.venda = () => {
  if (!S.produtos.length) return toast('Cadastre os produtos em Ajustes → Perfumes e produtos', 'erro');
  V = { q: {}, forma: 'pix', cat: S._vCat || 'Perfumes', busca: '' }; S._vCat = null;
  sheet(`${sh('Catálogo', 'Toque no produto pra adicionar à venda')}
    <div class="cat-top"><div class="seg" id="vCats"></div><input class="nofoco" id="vBusca" data-in="vBusca" placeholder="Buscar perfume ou produto…" autocomplete="off"></div>
    <div id="vProd" class="catalogo"></div>
    <div class="fld"><span>Pagamento</span><div class="pays" id="vPay"></div></div>
    <div class="sheet-foot"><div class="tot" id="vTot"></div><button class="btn primary" data-act="salvarVenda">${ICO.check}Registrar venda</button></div>`, 'larga');
  pintaVenda();
};
function estoqueTag(p) { const e = p.estoque ?? 0; return e <= 0 ? '<i class="etq esg">Esgotado</i>' : e <= (p.minimo ?? 2) ? `<i class="etq ult">Últimas ${e}</i>` : `<i class="etq ok">${e} em estoque</i>`; }
function pintaVenda() {
  const cats = CATS_PROD.filter(c => S.produtos.some(p => catDe(p) === c));
  if (!cats.includes(V.cat)) V.cat = cats[0];
  $('#vCats').innerHTML = cats.map(c => `<button class="${V.cat === c ? 'on' : ''}" data-act="vCat" data-c="${c}">${CAT_ROT[c] || c}</button>`).join('');
  const b = norm(V.busca || '');
  const l = S.produtos.filter(p => b ? norm(p.nome + ' ' + (p.desc || '')).includes(b) : catDe(p) === V.cat).sort((x, y) => ((y.estoque ?? 0) > 0) - ((x.estoque ?? 0) > 0) || x.nome.localeCompare(y.nome));
  $('#vProd').innerHTML = l.map(p => { const q = V.q[p.id] || 0, esg = (p.estoque ?? 0) <= 0;
    return `<div class="pc ${q ? 'on' : ''} ${esg ? 'esg' : ''}" ${esg ? '' : `data-act="vQ" data-id="${p.id}" data-n="1"`}>
      <div class="pc-img">${fotoProd(p)}${q ? `<i class="pc-q">${q}</i>` : ''}</div>
      <div class="pc-c"><b>${esc(p.nome)}</b>${p.desc ? `<small>${esc(p.desc)}</small>` : ''}
        <div class="pc-f"><span class="pc-p">${brl(p.preco)}</span>${estoqueTag(p)}</div>
        ${q ? `<div class="qty"><button class="ib" data-act="vQ" data-id="${p.id}" data-n="-1">${ICO.minus}</button><b>${q}</b><button class="ib" data-act="vQ" data-id="${p.id}" data-n="1">${ICO.plus}</button></div>` : ''}</div></div>`; }).join('') || '<p class="muted pad">Nada encontrado.</p>';
  $('#vPay').innerHTML = Object.entries(FORMAS).map(([k, n]) => `<button class="pay ${V.forma === k ? 'on' : ''}" data-act="vPay" data-f="${k}">${n}</button>`).join('');
  const itens = Object.entries(V.q).filter(([, q]) => q > 0), n = itens.reduce((s, [, q]) => s + q, 0);
  $('#vTot').innerHTML = `<b>${brl(itens.reduce((s, [id, q]) => s + q * (+S.produtos.find(p => p.id === id)?.preco || 0), 0))}</b><small>${n ? `${n} ${n > 1 ? 'itens' : 'item'}` : 'nenhum item'}</small>`;
}
ACT.vCat = el => { V.cat = el.dataset.c; V.busca = ''; $('#vBusca').value = ''; pintaVenda(); };
IN.vBusca = el => { V.busca = el.value; pintaVenda(); };
ACT.vQ = (el, e) => { e?.stopPropagation?.(); const p = S.produtos.find(x => x.id === el.dataset.id); const q = Math.max(0, (V.q[el.dataset.id] || 0) + +el.dataset.n);
  if (+el.dataset.n > 0 && q > (p?.estoque ?? 0)) toast(`O estoque de ${p?.nome || 'produto'} está em ${p?.estoque ?? 0}: lança a venda e depois acerta a quantidade em Produtos e estoque`, 'aviso'); V.q[el.dataset.id] = q; pintaVenda(); };
ACT.vPay = el => { V.forma = el.dataset.f; pintaVenda(); };
ACT.salvarVenda = async () => {
  const itens = Object.entries(V.q).filter(([, q]) => q > 0).map(([id, qtd]) => { const p = S.produtos.find(x => x.id === id); return { id, nome: p.nome, preco: +p.preco, custo: +p.custo || 0, qtd }; });
  if (!itens.length) return toast('Escolha um produto', 'erro');
  const total = itens.reduce((s, i) => s + i.preco * i.qtd, 0), d = new Date();
  const ops = [{ op: 'set', col: 'vendas', id: novoId(), data: { data: S.caixaDia, hora: S.caixaDia === hoje() ? toHM(d.getHours() * 60 + d.getMinutes()) : '', itens, total, forma: V.forma, por: DB.user.email, vendedor: travado() ? nomeAtend() : DB.user.nome } }];
  itens.forEach(i => ops.push({ op: 'set', col: 'produtos', id: i.id, inc: { estoque: -i.qtd } }));
  await DB.batch(ops); fecharSheet(); toast('Venda registrada', 'ok'); vitrineDepois();
};
ACT.apagarVenda = async el => {
  const v = S.vendas.find(x => x.id === el.dataset.id);
  if (!await pergunta(`Excluir esta venda de ${brl(v.total)}? O estoque volta.`)) return;
  const ops = [{ op: 'del', col: 'vendas', id: v.id }];
  (v.itens || []).forEach(i => { const p = S.prodTodos.find(x => x.id === i.id); if (p) ops.push({ op: 'set', col: 'produtos', id: p.id, inc: { estoque: i.qtd } }); });
  await DB.batch(ops);
};
const CATS = ['Aluguel', 'Energia', 'Água', 'Internet', 'Produtos', 'Comissão / vale', 'Manutenção', 'Pró-labore', 'Outros'];
// ======================================================= PRÓ-LABORE E CUSTOS (divisão do dinheiro do mês)
// Fica na folha (só o dono lê). Pró-labore = salário fixo do dono; custos fixos = contas que vêm todo mês.
const PRO_PCT = 50; // padrão: metade do lucro do mês pro dono, metade fica na barbearia (reserva e investimento)
const PLANO_PADRAO = { modo: 'pct', pct: PRO_PCT, prolabore: 0, diaPro: 5, fixos: [{ id: 'f1', nome: 'Aluguel', valor: 0, dia: 5 }, { id: 'f2', nome: 'Energia', valor: 0, dia: 10 }, { id: 'f3', nome: 'Água', valor: 0, dia: 15 }, { id: 'f4', nome: 'Internet', valor: 0, dia: 10 }] };
const plano = () => S.folha.find(x => x.id === 'plano') || PLANO_PADRAO;
const ehPro = d => d.categoria === 'Pró-labore';
const fixoDe = (d, fx) => fx.find(f => d.fixoId === f.id || (!d.fixoId && (d.categoria === f.nome || (d.desc || '').toLowerCase().startsWith(f.nome.toLowerCase()))));
// divide o mês: o que entrou, equipe, fixos, variáveis, pró-labore e o que sobra pra barbearia
function divisao({ fat, totEq, custoProd, despesas, retiradas = [], mes }) {
  const pl = { ...PLANO_PADRAO, ...plano() }, fx = (pl.fixos || []).filter(f => f.nome);
  const pro = despesas.filter(ehPro), proPago = pro.reduce((t, d) => t + (+d.valor || 0), 0) + retiradas.filter(r => !r.tipo).reduce((t, r) => t + (+r.valor || 0), 0);
  const fixos = fx.map(f => { const ds = despesas.filter(d => !ehPro(d) && fixoDe(d, fx) === f), pago = ds.reduce((t, d) => t + (+d.valor || 0), 0); return { ...f, pago, prev: Math.max(+f.valor || 0, pago) }; });
  const fixosPrev = fixos.reduce((t, f) => t + f.prev, 0), fixosPago = fixos.reduce((t, f) => t + f.pago, 0);
  const varDesp = despesas.filter(d => !ehPro(d) && !fixoDe(d, fx)), variaveis = varDesp.reduce((t, d) => t + (+d.valor || 0), 0) + custoProd;
  const livre = fat - totEq; // o que é da barbearia depois de pagar a equipe
  const base = livre - fixosPrev - variaveis; // lucro do mês antes do pró-labore
  const pct = pl.modo === 'fixo' ? 0 : (+pl.pct || PRO_PCT);
  const prolabore = pl.modo === 'fixo' ? (+pl.prolabore || 0) : Math.max(0, Math.floor(base * pct / 100 * 100) / 100), proPrev = Math.max(prolabore, proPago);
  const sobra = livre - fixosPrev - variaveis - proPrev;
  return { pl, pct, base, fixos, fixosPrev, fixosPago, variaveis, varDesp, custoProd, prolabore, proPago, proPrev, livre, sobra, fat, totEq, mes, disp: Math.max(0, prolabore - proPago) };
}
function cardDivisao(D) {
  const tot = Math.max(1, D.fat), pc = v => Math.max(0, v / tot * 100);
  const partes = [['eq', 'Equipe', D.totEq], ['fx', 'Custos fixos', D.fixosPrev], ['vr', 'Custos variáveis', D.variaveis], ['pl', `Pró-labore ${prim(DB.user?.nome || 'do dono')}`, D.proPrev], ['sb', D.sobra >= 0 ? 'Fica na barbearia' : 'Faltou', Math.abs(D.sobra)]];
  const atual = D.mes === hoje().slice(0, 7), diaM = +hoje().slice(8);
  const faltaTxt = atual ? 'Falta entrar pra cobrir tudo' : 'Faltou pra fechar o mês';
  const proOk = D.livre - D.fixosPrev - D.variaveis >= D.prolabore;
  const semPlano = false;
  return `<div class="card div-c"><div class="div-h"><h3>${ICO.cash} Divisão do dinheiro do mês</h3><button class="btn sm ghost" data-act="cfgPlano">${ICO.edit}Ajustar</button></div>
    ${semPlano ? `<div class="div-av">Defina o <b>pró-labore</b> (seu salário fixo) e as <b>contas fixas</b> do mês. Assim o sistema separa o dinheiro de cada coisa e mostra o que sobra de verdade pra barbearia.<button class="btn sm primary" data-act="cfgPlano">Definir agora</button></div>` : ''}
    <div class="div-bar">${partes.map(([k, n, v]) => v > 0 ? `<i class="d-${k}${k === 'sb' && D.sobra < 0 ? ' neg' : ''}" style="width:${pc(v)}%" title="${esc(n)}: ${brl(v)}"></i>` : '').join('')}</div>
    <div class="div-l">
      <div class="dre"><span><i class="dq d-eq"></i>Entrou no mês</span><b>${brl(D.fat)}</b></div>
      <div class="dre neg"><span><i class="dq d-eq"></i>Equipe (comissões e salários)</span><b>−${brl(D.totEq)}</b></div>
      <div class="dre neg"><span><i class="dq d-fx"></i>Custos fixos<small>${D.fixosPago >= D.fixosPrev - .01 ? ' · tudo pago' : ` · pago ${brl(D.fixosPago)}, falta ${brl(D.fixosPrev - D.fixosPago)}`}</small></span><b>−${brl(D.fixosPrev)}</b></div>
      <div class="dre neg"><span><i class="dq d-vr"></i>Custos variáveis<small> · material, produtos e outras despesas</small></span><b>−${brl(D.variaveis)}</b></div>
      <div class="dre neg"><span><i class="dq d-pl"></i>Pró-labore do dono${D.pct ? ` · ${D.pct}% do lucro` : ''}<small>${D.proPago ? ` · já retirou ${brl(D.proPago)}` : ''}${D.disp > 0 ? ` · pode retirar ${brl(D.disp)}` : D.proPago > D.prolabore + .01 ? ` · passou ${brl(D.proPago - D.prolabore)}` : ''}</small></span><b>−${brl(D.proPrev)}</b></div>
      <div class="dre tot"><span><i class="dq d-sb"></i>${D.sobra >= 0 ? 'Fica na barbearia (reserva)' : faltaTxt}</span><b class="${D.sobra >= 0 ? 'ok' : 'neg'}">${brl(D.sobra)}</b></div>
    </div>
    ${D.pct ? (D.base > 0
      ? `<div class="div-st ${D.proPago <= D.prolabore + .01 ? 'ok' : 'neg'}">${D.proPago <= D.prolabore + .01 ? ICO.check : ICO.clock}<span>${D.proPago <= D.prolabore + .01 ? `O lucro ${atual ? 'até agora' : 'do mês'} é <b>${brl(D.base)}</b>: ${D.pct}% é seu (<b>${brl(D.prolabore)}</b>) e ${100 - D.pct}% fica na barbearia.${D.disp > 0 ? ` Ainda pode retirar <b>${brl(D.disp)}</b>.` : ''}` : `As retiradas passaram <b>${brl(D.proPago - D.prolabore)}</b> dos ${D.pct}% do lucro. Segure as próximas até o caixa recuperar.`}</span></div>`
      : `<div class="div-st neg">${ICO.clock}<span>${atual ? `Por enquanto o mês ainda não cobriu a equipe e as contas: o pró-labore libera quando der lucro. Faltam ${new Date(+D.mes.slice(0, 4), +D.mes.slice(5), 0).getDate() - diaM} dias pro mês fechar.` : 'O mês não deu lucro depois das contas: não sobrou pró-labore.'}${D.proPago ? ` Já foram retirados ${brl(D.proPago)}.` : ''}</span></div>`)
    : D.prolabore ? `<div class="div-st ${proOk ? 'ok' : 'neg'}">${proOk ? ICO.check : ICO.clock}<span>${proOk ? `O mês já cobre as contas e o seu pró-labore de <b>${brl(D.prolabore)}</b>.` : `Ainda faltam <b>${brl(D.prolabore - D.base)}</b> pra cobrir as contas e o pró-labore${atual ? ` · faltam ${new Date(+D.mes.slice(0, 4), +D.mes.slice(5), 0).getDate() - diaM} dias pro mês fechar` : ''}.`}</span></div>` : ''}
    <h4 class="sub">Contas fixas do mês</h4>
    ${D.fixos.length ? D.fixos.map(f => `<div class="dre fx-i"><span>${f.pago >= (+f.valor || 0) - .01 && f.pago ? `<i class="fx-ok">${ICO.check}</i>` : '<i class="fx-ab"></i>'}${esc(f.nome)}<small> · dia ${f.dia || '—'}</small></span><b>${brl(f.prev)}</b>${f.pago >= (+f.valor || 0) - .01 && f.pago ? '' : atual || D.mes < hoje().slice(0, 7) ? `<button class="btn sm" data-act="pagarFixo" data-id="${f.id}" data-mes="${D.mes}">Paguei</button>` : ''}</div>`).join('') : '<p class="muted">Nenhuma conta fixa cadastrada.</p>'}
    ${D.mes <= hoje().slice(0, 7) ? `<button class="btn full div-pro" data-act="retirada" data-mes="${D.mes}" data-v="${D.disp}">${ICO.cash}${D.disp > 0 ? `Registrar retirada (pode até ${brl(D.disp)})` : 'Registrar retirada'}</button>` : ''}
  </div>`;
}
ACT.cfgPlano = () => {
  const pl = JSON.parse(JSON.stringify({ ...PLANO_PADRAO, ...plano() })); S._pl = pl;
  pintaPlano();
};
// sugestão de pró-labore pelo que sobrou nos últimos meses fechados (guarda 30% de reserva)
function sugestaoPro() {
  const atual = hoje().slice(0, 7), rs = S.folha.filter(x => x.tipo === 'resumo' && x.mes < atual && (x.ent || 0) > 0).sort((a, b) => b.mes.localeCompare(a.mes)).slice(0, 3);
  if (!rs.length) return '';
  const fx = (S._pl?.fixos || []).reduce((t, f) => t + (+f.valor || 0), 0);
  const media = rs.reduce((t, r) => t + (r.lucro || 0) + (r.dcat?.['Pró-labore'] || 0), 0) / rs.length;
  const seguro = Math.max(0, Math.floor(media * .7 / 50) * 50);
  return `<div class="div-av"><span>Nos últimos ${rs.length} meses sobrou em média <b>${brl(media)}</b> depois da equipe e das contas. Um pró-labore seguro é até <b>${brl(seguro)}</b>: assim ainda ficam uns 30% na barbearia de reserva.</span><button class="btn sm" data-act="usarSug" data-v="${seguro}">Usar ${brl(seguro)}</button></div>`;
}
ACT.usarSug = el => { $('#plPro').value = String(el.dataset.v).replace('.', ','); };
function pintaPlano() {
  const pl = S._pl;
  sheet(`${sh('Pró-labore e custos fixos', 'Separa o dinheiro do mês: suas contas, o seu salário e o que fica na barbearia')}
    <div class="frm">
      <div class="fld"><span>Como calcular o pró-labore</span><div class="chips"><button class="chip ${pl.modo !== 'fixo' ? 'on' : ''}" data-act="plModo" data-m="pct">% do lucro (recomendado)</button><button class="chip ${pl.modo === 'fixo' ? 'on' : ''}" data-act="plModo" data-m="fixo">Valor fixo</button></div></div>
      ${pl.modo !== 'fixo' ? `<label class="fld"><span>Porcentagem do lucro pro dono</span><div class="pl-pct"><input id="plPct" type="number" min="10" max="90" step="5" value="${pl.pct || PRO_PCT}"><b>%</b></div></label>
      <div class="div-av"><span><b>Por que ${PRO_PCT}%?</b> O pró-labore sai do lucro: o que sobra depois da equipe, das contas fixas e dos gastos. Com metade pro dono e metade na barbearia, o salário acompanha o movimento (mês fraco, retirada menor; mês bom, retirada maior) e nunca tira o dinheiro das contas. A outra metade vira reserva pra meses fracos, reforma e investimento.</span></div>
      <input id="plPro" type="hidden" value="${pl.prolabore || ''}">`
      : `<label class="fld"><span>Pró-labore do dono (por mês)</span><input id="plPro" inputmode="decimal" value="${pl.prolabore ? String(pl.prolabore).replace('.', ',') : ''}" placeholder="Ex.: 2.500,00"></label>${sugestaoPro()}`}
      <label class="fld"><span>Dia de costume pra retirar</span><input id="plDia" type="number" min="1" max="31" value="${pl.diaPro || 5}"></label>
      <p class="muted sm-t">Pró-labore é o seu salário de dono: um valor fixo que você tira todo mês, igual a um funcionário. O resto fica na barbearia pra reserva, reforma e meses fracos. Assim o caixa da barbearia não se mistura com o seu dinheiro.</p>
      <h4 class="sub">Contas fixas (vêm todo mês)</h4>
      <div class="pl-fx">${(pl.fixos || []).map((f, i) => `<div class="pl-r"><input data-in="plFx" data-i="${i}" data-f="nome" value="${esc(f.nome)}" placeholder="Conta"><input data-in="plFx" data-i="${i}" data-f="valor" inputmode="decimal" value="${f.valor ? String(f.valor).replace('.', ',') : ''}" placeholder="R$"><input data-in="plFx" data-i="${i}" data-f="dia" type="number" min="1" max="31" value="${f.dia || ''}" placeholder="Dia"><button class="ib red" data-act="plTira" data-i="${i}" aria-label="Tirar">${ICO.trash}</button></div>`).join('')}</div>
      <button class="btn sm ghost" data-act="plMais">${ICO.plus}Conta fixa</button>
      <p class="muted sm-t">Custos variáveis (lâmina, talco, produtos, manutenção) entram sozinhos pelas despesas que você lança no caixa.</p>
    </div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarPlano">${ICO.check}Salvar</button></div>`);
}
const lerPl = () => { S._pl.prolabore = num($('#plPro')?.value); S._pl.diaPro = +$('#plDia')?.value || 5; if ($('#plPct')) S._pl.pct = Math.min(90, Math.max(10, +$('#plPct').value || PRO_PCT)); };
ACT.plModo = el => { lerPl(); S._pl.modo = el.dataset.m; pintaPlano(); };
IN.plFx = el => { const f = S._pl.fixos[+el.dataset.i], k = el.dataset.f; f[k] = k === 'nome' ? el.value : k === 'dia' ? +el.value || 0 : num(el.value); };
ACT.plMais = () => { lerPl(); S._pl.fixos.push({ id: 'f' + Date.now().toString(36), nome: '', valor: 0, dia: 10 }); pintaPlano(); setTimeout(() => { const l = $$('[data-f=nome]'); l[l.length - 1]?.focus(); }, 60); };
ACT.plTira = el => { lerPl(); S._pl.fixos.splice(+el.dataset.i, 1); pintaPlano(); };
ACT.salvarPlano = async () => {
  lerPl();
  const pl = { tipo: 'plano', modo: S._pl.modo === 'fixo' ? 'fixo' : 'pct', pct: S._pl.pct || PRO_PCT, prolabore: num($('#plPro').value), diaPro: Math.min(31, Math.max(1, +$('#plDia').value || 5)), fixos: S._pl.fixos.filter(f => f.nome.trim()).map(f => ({ id: f.id, nome: f.nome.trim(), valor: +f.valor || 0, dia: +f.dia || 0 })) };
  await DB.set('folha', 'plano', pl, false); S.folha = [...S.folha.filter(x => x.id !== 'plano'), { id: 'plano', ...pl }];
  fecharSheet(); toast('Pró-labore e custos salvos', 'ok'); render();
};
const diaDoMes = (mes, dia) => { const ult = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(); const d = `${mes}-${pad(Math.min(dia || 1, ult))}`; return d > hoje() && mes === hoje().slice(0, 7) ? hoje() : d; };
ACT.pagarFixo = async el => {
  const f = (plano().fixos || []).find(x => x.id === el.dataset.id); if (!f) return;
  const v = num(await pedirValor(`Quanto deu ${f.nome.toLowerCase()} este mês?`, f.valor)); if (!v) return;
  await DB.add('despesas', { desc: f.nome, valor: v, categoria: CATS.includes(f.nome) ? f.nome : 'Outros', fixoId: f.id, data: diaDoMes(el.dataset.mes, f.dia), por: DB.user.email });
  toast(`${f.nome} pago`, 'ok'); if (S.view === 'relatorios') carregarRel(); else render();
};
// Retirada do dono: ele mesmo lança, ou o atendente lança no balcão quando ele pega dinheiro do caixa
ACT.retirada = el => {
  const mes = el?.dataset?.mes || hoje().slice(0, 7), sug = +el?.dataset?.v || 0;
  S._rtForma = 'dinheiro'; S._rtQuem = el?.dataset?.b || 'dono';
  const bs = ativosB().filter(b => S.acessos?.find?.(a => a.barbeiroId === b.id)?.papel !== 'dono' && b.id !== (S.acesso?.papel === 'dono' ? S.acesso.barbeiroId : ''));
  const ats = meuAtendente() ? [meuAtendente()] : dono() ? pessoasEquipe().filter(p => p.tipo === 'atendente').map(p => p.nome) : [];
  sheet(`${sh('Retirada de dinheiro', 'Dono: conta como pró-labore. Equipe: vale, descontado do que tem a receber. Fica registrado quem lançou')}
    <div class="frm"><div class="fld"><span>Quem pegou</span><div class="chips wrap">${[['dono', prim(donoNome()) + ' (dono)'], ...bs.map(b => [b.id, prim(b.nome) + ' (vale)']), ...ats.map(n => ['at:' + n, prim(n) + ' (vale)'])].map(([k, n]) => `<button class="chip ${S._rtQuem === k ? 'on' : ''}" data-act="rtQuem" data-q="${k}">${esc(n)}</button>`).join('')}</div><small class="muted" id="rtInfo"></small></div>
    <label class="fld"><span>Quanto (R$)</span><input id="rtV" inputmode="decimal" value="${sug ? String(sug.toFixed(2)).replace('.', ',') : ''}" placeholder="0,00"></label>
    <div class="fld"><span>De onde saiu</span><div class="chips"><button class="chip on" data-act="rtForma" data-f="dinheiro">Dinheiro do caixa</button><button class="chip" data-act="rtForma" data-f="pix">Pix / conta</button></div></div>
    <label class="fld"><span>Observação (opcional)</span><input id="rtObs" placeholder="Ex.: pediu pra pagar conta de casa"></label>
    <input id="rtMes" type="hidden" value="${mes}"></div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarRetirada">${ICO.check}Registrar retirada</button></div>`);
  setTimeout(() => { $('#rtV')?.focus(); infoRt(); }, 80);
};
// atendente que está usando o balcão agora (pra vale dele mesmo virar pedido pro dono liberar)
function meuAtendente() { return travado() ? nomeAtend() : S.acesso?.papel === 'atendente' ? (S.acesso.nome || DB.user?.nome || '') : null; }
function infoRt() { const i = $('#rtInfo'); if (!i) return; if (S._rtQuem === 'dono') { i.textContent = ''; return; }
  if (S._rtQuem.startsWith('at:')) { const n = S._rtQuem.slice(3); i.innerHTML = meuAtendente() === n && !(dono() && !travado()) ? `Vale pra você mesmo: vai como <b>pedido</b> e só conta depois que ${esc(donoP())} liberar` : `Descontado do salário de ${esc(prim(n))} no dia do pagamento`; return; } const c = contaBarbeiro(S._rtQuem); i.innerHTML = `${esc(prim(barb(S._rtQuem).nome))} tem <b>${brl(c.livre)}</b> de comissão livre este mês`; }
ACT.rtQuem = el => { S._rtQuem = el.dataset.q; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); infoRt(); };
ACT.rtForma = el => { S._rtForma = el.dataset.f; el.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); };
ACT.salvarRetirada = async el => {
  const v = num($('#rtV').value); if (!v) return toast('Informe o valor', 'erro');
  const mes = $('#rtMes').value, d = mes === hoje().slice(0, 7) ? hoje() : diaDoMes(mes, plano().diaPro || 5);
  el.disabled = true;
  const vale = S._rtQuem && S._rtQuem !== 'dono', at = vale && S._rtQuem.startsWith('at:') ? S._rtQuem.slice(3) : null;
  if (at) {
    const proprio = meuAtendente() === at && !(dono() && !travado());
    const x = { tipo: 'vale', pessoa: 'a_' + slug(at), nome: at, status: proprio ? 'pedido' : 'pago', data: hoje(), hora: toHM(agoraMin()), valor: v, forma: S._rtForma || 'dinheiro', obs: $('#rtObs').value.trim(), por: DB.user.email, porNome: travado() ? nomeAtend() : (DB.user.nome || ''), criadoEm: agoraISO(), ...(proprio ? {} : { pagoEm: agoraISO() }) };
    el.disabled = true; await DB.add('retiradas', x); fecharSheet();
    toast(proprio ? `Pedido de vale de ${brl(v)} enviado ${proDono()}` : `Vale de ${brl(v)} pro ${prim(at)}`, 'ok');
    if (DB.modo === 'firebase' && !dono()) avApi('/avisar', { para: 'donos', tag: 'valat-' + Date.now(), url: './?ir=balcao', titulo: proprio ? `💵 ${prim(at)} pediu ${brl(v)} de vale` : `💵 Vale de ${brl(v)} pro ${prim(at)}`, texto: proprio ? 'Toque pra liberar ou não.' : `Lançado no balcão (${x.forma === 'pix' ? 'Pix' : 'dinheiro do caixa'}).` }).catch(() => {});
    return render();
  }
  if (vale) { const c = contaBarbeiro(S._rtQuem); if (v > c.livre + .01 && !await pergunta(`${prim(barb(S._rtQuem).nome)} só tem ${brl(c.livre)} de comissão livre. Lançar ${brl(v)} mesmo assim? (fica devendo a diferença)`, 'Lançar')) { el.disabled = false; return; } }
  const x = { data: d, hora: toHM(agoraMin()), valor: v, forma: S._rtForma || 'dinheiro', obs: $('#rtObs').value.trim(), por: DB.user.email, porNome: travado() ? nomeAtend() : (DB.user.nome || ''), criadoEm: agoraISO(),
    ...(vale ? { tipo: 'vale', barbeiroId: S._rtQuem, status: 'pago', pagoEm: agoraISO() } : { para: donoNome() }) };
  await DB.add('retiradas', x); fecharSheet(); toast(vale ? `Vale de ${brl(v)} pro ${prim(barb(S._rtQuem).nome)}` : `Retirada de ${brl(v)} registrada`, 'ok');
  if (vale && DB.modo === 'firebase') avApi('/avisar', { para: S._rtQuem, tag: 'vale-' + Date.now(), url: './?ir=meu', titulo: `💵 Vale de ${brl(v)} lançado`, texto: 'Já está descontado da sua comissão do mês.' }).catch(() => {});
  if (vale && !dono() && DB.modo === 'firebase') avApi('/avisar', { para: 'donos', tag: 'valed-' + Date.now(), url: './?ir=caixa', titulo: `💵 Vale de ${brl(v)} pro ${prim(barb(S._rtQuem).nome)}`, texto: `${prim(x.porNome) || 'O balcão'} lançou (${x.forma === 'pix' ? 'Pix' : 'dinheiro do caixa'}).` }).catch(() => {});
  if (!vale && !dono() && DB.modo === 'firebase') avApi('/avisar', { para: 'donos', tag: 'rt-' + Date.now(), url: './?ir=caixa', titulo: `💵 Retirada de ${brl(v)} lançada`, texto: `${prim(x.porNome) || 'O balcão'} registrou que você pegou ${brl(v)} (${x.forma === 'pix' ? 'Pix' : 'dinheiro do caixa'}). Conta como pró-labore.` }).catch(() => {});
  if (S.view === 'relatorios') carregarRel(); else render();
};
// Comissão do mês do barbeiro, vales já pegos e o que ainda está livre pra adiantar
function contaBarbeiro(bid, mes = hoje().slice(0, 7)) {
  const com = S.ags.filter(a => a.barbeiroId === bid && a.status === 'concluido' && a.pagamento && a.data.startsWith(mes)).reduce((t, a) => t + (+a.pagamento.comissao || 0), 0);
  const vs = S.retiradas.filter(r => r.tipo === 'vale' && r.barbeiroId === bid && (r.data || '').startsWith(mes));
  const vales = vs.filter(r => r.status === 'pago').reduce((t, r) => t + (+r.valor || 0), 0);
  return { com, vales, livre: Math.max(0, com - vales), saldo: com - vales, pedido: vs.find(r => r.status === 'pedido'), lista: vs.filter(r => r.status === 'pago') };
}
const diaPagEquipe = () => +S.bar?.pagEquipe?.dia || 5;
ACT.pedirVale = () => {
  const me = meuBarbeiro(), c = contaBarbeiro(me);
  if (c.livre <= 0) return toast('Ainda não tem comissão livre pra adiantar este mês', 'erro');
  sheet(`${sh('Pedir adiantamento', `${esc(donoP())} recebe o pedido no celular e libera`)}
    <div class="frm"><div class="previsao"><small>Comissão livre agora</small><b>${brl(c.livre)}</b><span>Você fez ${brl(c.com)} de comissão este mês${c.vales ? ` e já pegou ${brl(c.vales)} de vale` : ''}. O pagamento combinado é dia ${diaPagEquipe()}.</span></div>
    <label class="fld"><span>Quanto você quer (R$)</span><input id="vlV" inputmode="decimal" placeholder="Até ${brl(c.livre)}"></label>
    <div class="chips wrap">${[.25, .5, 1].map(f => Math.floor(c.livre * f)).filter((v, i, a) => v > 0 && a.indexOf(v) === i).map(v => `<button class="chip" data-act="vlAtal" data-v="${v}">${brl(v)}</button>`).join('')}</div>
    <div class="fld"><span>Como prefere receber</span><div class="chips"><button class="chip on" data-act="rtForma" data-f="dinheiro">Dinheiro</button><button class="chip" data-act="rtForma" data-f="pix">Pix</button></div></div></div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="enviarVale">${ICO.check}Mandar pedido ${esc(proDono())}</button></div>`);
  S._rtForma = 'dinheiro';
};
ACT.vlAtal = el => { $('#vlV').value = String(el.dataset.v); };
ACT.enviarVale = async el => {
  const me = meuBarbeiro(), c = contaBarbeiro(me), v = num($('#vlV').value);
  if (!v) return toast('Informe o valor', 'erro');
  if (v > c.livre + .01) return toast(`O máximo agora é ${brl(c.livre)}`, 'erro');
  el.disabled = true;
  const id = novoId();
  await DB.set('retiradas', id, { tipo: 'vale', status: 'pedido', barbeiroId: me, valor: v, forma: S._rtForma || 'dinheiro', data: hoje(), hora: toHM(agoraMin()), por: DB.user.email, porNome: DB.user.nome || '', criadoEm: agoraISO() }, false);
  fecharSheet(); toast(`Pedido enviado ${proDono()}`, 'ok');
  if (DB.modo === 'firebase') avApi('/avisar', { para: 'donos', tag: 'vale-' + id, url: './?ir=balcao', titulo: `💵 ${prim(barb(me).nome)} pediu adiantamento`, texto: `${brl(v)} (${S._rtForma === 'pix' ? 'Pix' : 'dinheiro'}). Ele tem ${brl(c.livre)} de comissão livre. Toque pra liberar.` }).catch(() => {});
};
ACT.cancelarVale = async el => { if (!await pergunta('Cancelar o pedido de adiantamento?')) return; await DB.set('retiradas', el.dataset.id, { status: 'cancelado' }); };
ACT.liberarVale = async el => {
  const x = S.retiradas.find(r => r.id === el.dataset.id); if (!x) return; el.disabled = true;
  await DB.set('retiradas', x.id, { status: 'pago', pagoEm: agoraISO(), data: hoje(), hora: toHM(agoraMin()), liberadoPor: DB.user.email });
  toast(`Vale de ${brl(x.valor)} liberado pro ${prim(x.nome || barb(x.barbeiroId).nome)}`, 'ok');
  if (DB.modo === 'firebase' && x.barbeiroId) avApi('/avisar', { para: x.barbeiroId, tag: 'vale-' + x.id, url: './?ir=meu', titulo: '✅ Adiantamento liberado', texto: `${brl(x.valor)} ${x.forma === 'pix' ? 'no Pix' : 'em dinheiro, pega no balcão'}. Já sai da comissão do mês.` }).catch(() => {});
};
ACT.negarVale = async el => {
  const x = S.retiradas.find(r => r.id === el.dataset.id); if (!x) return;
  await DB.set('retiradas', x.id, { status: 'negado', liberadoPor: DB.user.email }); toast('Vale não liberado');
  if (DB.modo === 'firebase' && x.barbeiroId) avApi('/avisar', { para: x.barbeiroId, tag: 'vale-' + x.id, url: './?ir=meu', titulo: '❌ Adiantamento não liberado', texto: `O pedido de ${brl(x.valor)} não foi liberado agora. Fala com ${donoP()}.` }).catch(() => {});
};
function avisarVales(antes, arr) {
  if (!antes) return;
  const velho = new Map(antes.map(x => [x.id, x.status]));
  for (const x of arr) {
    if (x.tipo !== 'vale' || velho.get(x.id) === x.status) continue;
    if (x.status === 'pedido' && dono()) { toast(`${prim(x.nome || barb(x.barbeiroId).nome)} pediu ${brl(x.valor)} de vale`, 'ok'); navigator.vibrate?.([120, 60, 120]); }
    if (x.barbeiroId === meuBarbeiro() && !dono() && velho.has(x.id)) { if (x.status === 'pago') toast(`Adiantamento de ${brl(x.valor)} liberado`, 'ok'); if (x.status === 'negado') toast('Adiantamento não liberado agora', 'erro'); }
  }
}
ACT.apagarRetirada = async el => {
  const x = S.retiradas.find(r => r.id === el.dataset.id); if (!x) return;
  if (!dono()) return toast(`Lançada por ${prim(x.porNome || '')}. Só o ${prim(donoNome())} pode apagar.`);
  if (await pergunta(`Apagar a retirada de ${brl(x.valor)}?`)) await DB.del('retiradas', x.id);
};
ACT.retirarPro = async el => {
  const D = plano(), mes = el.dataset.mes;
  const v = num(await pedirValor('Quanto você vai retirar de pró-labore?', D.prolabore)); if (!v) return;
  await DB.add('despesas', { desc: 'Pró-labore ' + (prim(DB.user.nome) || 'do dono'), valor: v, categoria: 'Pró-labore', data: diaDoMes(mes, D.diaPro), por: DB.user.email });
  toast('Pró-labore registrado', 'ok'); if (S.view === 'relatorios') carregarRel(); else render();
};
async function pedirValor(msg, padrao) {
  return new Promise(res => {
    sheet(`${sh(esc(msg))}<div class="frm"><label class="fld"><span>Valor (R$)</span><input id="pvV" inputmode="decimal" value="${padrao ? String(padrao).replace('.', ',') : ''}"></label></div>
      <div class="sheet-foot"><button class="btn ghost" data-act="pvNao">Cancelar</button><button class="btn primary" data-act="pvSim">${ICO.check}Confirmar</button></div>`);
    setTimeout(() => $('#pvV')?.select(), 80);
    ACT.pvSim = () => { const v = $('#pvV').value; fecharSheet(); res(v); };
    ACT.pvNao = () => { fecharSheet(); res(''); };
  });
}
ACT.despesa = () => sheet(`${sh('Lançar despesa')}<div class="frm">
  <label class="fld"><span>Descrição</span><input id="dDesc" placeholder="Ex.: conta de energia"></label>
  <label class="fld"><span>Valor (R$)</span><input id="dVal" inputmode="decimal" placeholder="0,00"></label>
  <div class="fld"><span>Categoria</span><select id="dCat">${CATS.map(c => `<option>${c}</option>`).join('')}</select></div>
  <label class="fld"><span>Data</span><input type="date" id="dData" value="${S.caixaDia}"></label></div>
  <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarDespesa">${ICO.check}Salvar</button></div>`);
ACT.salvarDespesa = async () => {
  const valor = num($('#dVal').value), desc = $('#dDesc').value.trim() || $('#dCat').value;
  if (!valor) return toast('Informe o valor', 'erro');
  await DB.add('despesas', { desc, valor, categoria: $('#dCat').value, data: $('#dData').value || S.caixaDia, por: DB.user.email });
  fecharSheet(); toast('Despesa lançada', 'ok');
};
ACT.apagarDespesa = async el => { const x = S.despesas.find(d => d.id === el.dataset.id); if (await pergunta(`Excluir a despesa "${x.desc}" (${brl(x.valor)})?`)) await DB.del('despesas', x.id); };

// ======================================================= CLIENTES
const sumValor = l => l.reduce((t, c) => t + (c.visitas > 0 ? (c.totalGasto || 0) / c.visitas : 0), 0);
function vClientes() {
  const H = hoje(), mesAtual = H.slice(5, 7), meta = S.bar.fidelidade?.meta || 10;
  const q = S.cliBusca.trim().toLowerCase();
  let arr = [...S.clientes];
  const sumidos = arr.filter(c => c.ultimaVisita && diasEntre(c.ultimaVisita, H) > 30);
  const aniv = arr.filter(c => c.nasc && c.nasc.slice(5, 7) === mesAtual);
  if (S.cliTab === 'sumidos') arr = sumidos.sort((a, b) => a.ultimaVisita.localeCompare(b.ultimaVisita));
  else if (S.cliTab === 'aniv') arr = aniv.sort((a, b) => a.nasc.slice(8).localeCompare(b.nasc.slice(8)));
  else if (S.cliTab === 'fieis') arr = arr.sort((a, b) => (b.visitas || 0) - (a.visitas || 0)).slice(0, 30);
  else arr.sort((a, b) => a.nome.localeCompare(b.nome));
  if (q) arr = arr.filter(c => c.nome.toLowerCase().includes(q) || String(c.tel || '').includes(q.replace(/\D/g, '') || '§'));
  if (S.cliTab === 'fid' && !S.bar.fidelidade?.ativo) S.cliTab = 'todos';
  const tabs = [['todos', `Todos ${S.clientes.length}`], ...(S.bar.fidelidade?.ativo ? [['fid', '💳 Fidelidade']] : []), ['ano', `🏆 Cliente do ano`], ['sumidos', `Sumidos ${sumidos.length}`], ['aniv', `Aniversariantes ${aniv.length}`], ['fieis', 'Mais fiéis']];
  return `${topo('Clientes', `${S.clientes.length} cadastrados`, `<button class="btn primary sm hide-m" data-act="novoCli">${ICO.plus}Cliente</button>`)}
  <label class="busca">${ICO.search}<input data-in="cliBusca" placeholder="Buscar por nome ou telefone" value="${esc(S.cliBusca)}"></label>
  <div class="chips">${tabs.map(([k, n]) => `<button class="chip ${S.cliTab === k ? 'on' : ''}" data-act="cliTab" data-t="${k}">${n}</button>`).join('')}</div>
  ${S.cliTab === 'sumidos' ? '<p class="dica">Clientes que não aparecem há mais de 30 dias. Mande uma mensagem chamando de volta 👇</p>' + (dono() && sumValor(sumidos) ? `<div class="sum-v"><small>Se cada um voltar uma vez</small><b>${brl(sumValor(sumidos))}</b><span>pelo que cada um costuma gastar por visita</span></div>` : '') : ''}
  ${S.cliTab === 'fid' ? vFidelidade() : S.cliTab === 'ano' ? `<div id="anoBox"><div class="vazio"><div class="spin"></div><span>Calculando o ranking do ano…</span></div></div>` : `<div class="clis" id="cliLista">${arr.map(c => {
    const dias = c.ultimaVisita ? diasEntre(c.ultimaVisita, H) : null;
    const sub = S.cliTab === 'aniv' ? `🎂 ${dataCurta(c.nasc)}` : dias == null ? 'Ainda não veio' : dias === 0 ? 'Veio hoje' : `Última vez há ${dias} dia${dias > 1 ? 's' : ''}`;
    const msg = S.cliTab === 'aniv' ? `Feliz aniversário, ${c.nome.split(' ')[0]}! 🎉 A ${S.bar.nome} te deseja tudo de bom! Quando quiser dar aquele trato no visual, é só agendar: ${linkOnline()}` : `E aí, ${c.nome.split(' ')[0]}! Tá sumido 😄 Bora dar um trato no visual? Agenda aqui rapidinho: ${linkOnline()}`;
    return `<div class="cli"${puxa({ d: ['Marcar', 'novoAg', { cli: c.id }], ...(c.tel ? { e: ['WhatsApp', 'chamarCli', { id: c.id, t: S.cliTab === 'aniv' || S.cliTab === 'sumidos' ? S.cliTab : '' }] } : {}) })}><button class="cli-m" data-act="perfil" data-id="${c.id}"><div class="avatar">${iniciais(c.nome)}</div><div><b>${esc(c.nome)}</b><small>${sub} · ${c.visitas || 0} visitas</small>
      ${S.bar.fidelidade?.ativo ? `<span class="selos">${Array.from({ length: meta }, (_, i) => `<i class="${i < (c.selos || 0) ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div></button>
      ${c.tel && (S.cliTab === 'sumidos' || S.cliTab === 'aniv') ? `<a class="ib wa" target="_blank" rel="noopener" href="${waLink(c.tel, msg)}" aria-label="WhatsApp">${ICO.wa}</a>` : ''}</div>`;
  }).join('') || `<div class="vazio">${ICO.clientes}<b>Nenhum cliente aqui</b></div>`}</div>`}`;
}
ACT.chamarCli = el => { const c = cli(el.dataset.id); if (!c?.tel) return; const n = prim(c.nome), t = el.dataset.t, m = t === 'aniv' ? `Feliz aniversário, ${n}! 🎉 A ${S.bar.nome} te deseja tudo de bom! Quando quiser dar aquele trato no visual, é só agendar: ${linkOnline()}` : t === 'sumidos' ? `E aí, ${n}! Tá sumido 😄 Bora dar um trato no visual? Agenda aqui rapidinho: ${linkOnline()}` : `Fala, ${n}! Aqui é da ${S.bar.nome}. `; abrirLink(waLink(c.tel, m), 'Chamar ' + n, 'Abrir no WhatsApp', m); };
IN.cliBusca = el => { S.cliBusca = el.value; const pos = el.selectionStart; render(); const i = $('[data-in="cliBusca"]'); i.focus(); i.setSelectionRange(pos, pos); };
// ======================================================= CLIENTE DO ANO
function cfgAno() { const c = S.bar.clienteAno || {}; return { ativo: c.ativo !== false, criterio: c.criterio || 'visitas', premios: c.premios || ['Perfume árabe à escolha', 'Corte + barba grátis', 'Corte grátis'], entrega: c.entrega || `${hoje().slice(0, 4)}-12-31` }; }
async function rankingAno(ano) {
  const ags = await DB.query('agendamentos', { campo: 'data', de: `${ano}-01-01`, ate: `${ano}-12-31` });
  const r = {};
  ags.filter(a => a.status === 'concluido' && a.pagamento).forEach(a => {
    const c = cli(a.clienteId) || S.clientes.find(x => norm(x.nome) === norm(a.clienteNome || '')); if (!c) return;
    const o = r[c.id] = r[c.id] || { c, n: 0, g: 0, ult: '' }; o.n++; o.g += a.pagamento.total || 0; if (a.data > o.ult) o.ult = a.data;
  });
  const crit = cfgAno().criterio;
  return Object.values(r).sort((a, b) => crit === 'gasto' ? b.g - a.g || b.n - a.n : b.n - a.n || b.g - a.g);
}
async function carregarAno() {
  const box = $('#anoBox'); if (!box) return;
  const ano = hoje().slice(0, 4), f = cfgAno(), tk = (S._anoTk = Math.random());
  const rk = await rankingAno(ano); if (tk !== S._anoTk || !$('#anoBox')) return;
  const falta = diasEntre(hoje(), f.entrega), med = ['🥇', '🥈', '🥉'], unid = x => f.criterio === 'gasto' ? brl(x.g) : `${x.n} ${x.n === 1 ? 'visita' : 'visitas'}`;
  const top = rk.slice(0, 3), msg = (x, i) => `Parabéns, ${prim(x.c.nome)}! 🏆 Você é o ${i + 1}º Cliente do Ano ${ano} da ${S.bar.nome}, com ${x.n} visitas! Seu prêmio: ${f.premios[i] || f.premios[0]}. Passa aqui pra buscar 💈`;
  $('#anoBox').innerHTML = `
    <div class="ano-top"><div><small>Cliente do ano ${ano}</small><b>${f.criterio === 'gasto' ? 'Quem mais gastou' : 'Quem mais veio'} na barbearia</b><span>${falta > 0 ? `Resultado em ${dataCurta(f.entrega)} · faltam ${falta} dias` : falta === 0 ? '<b class="ok">É hoje a premiação!</b>' : 'Premiação encerrada'}</span></div>${dono() ? `<button class="btn sm" data-act="cfgAno">${ICO.edit}Configurar</button>` : ''}</div>
    ${top.length ? `<div class="podio">${[1, 0, 2].filter(i => top[i]).map(i => `<div class="pd p${i + 1}"><span class="md">${med[i]}</span><div class="avatar">${iniciais(top[i].c.nome)}</div><b>${esc(top[i].c.nome)}</b><small>${unid(top[i])}</small><div class="pd-pr">${ICO.gift}${esc(f.premios[i] || '')}</div>
      ${top[i].c.tel ? `<a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(top[i].c.tel, msg(top[i], i))}">${ICO.wa}Avisar</a>` : ''}<div class="pd-base">${i + 1}º</div></div>`).join('')}</div>` : '<div class="vazio">Ainda não tem atendimentos este ano.</div>'}
    ${rk.length > 3 ? `<h3 class="sec">Ranking</h3><div class="lst rank">${rk.slice(3, 20).map((x, j) => `<button class="lst-i" data-act="perfil" data-id="${x.c.id}"><span class="rk-n">${j + 4}º</span><span><b>${esc(x.c.nome)}</b><small>${x.n} visitas · ${brl(x.g)} · última ${dataCurta(x.ult)}</small></span><b>${unid(x)}</b></button>`).join('')}</div>` : ''}
    <p class="muted">Conta só os atendimentos pagos de ${ano}. ${rk[0] && rk[1] ? `Pra passar o 1º lugar, ${esc(prim(rk[1].c.nome))} precisa de mais ${f.criterio === 'gasto' ? brl(rk[0].g - rk[1].g + 1) : (rk[0].n - rk[1].n + 1) + ' visita(s)'}.` : ''}</p>`;
}
let CA = null;
ACT.cfgAno = () => {
  CA = JSON.parse(JSON.stringify(cfgAno()));
  const sug = ['Perfume árabe à escolha', 'Corte + barba grátis', 'Corte grátis', '1 mês de cortes grátis', 'Kit barba (óleo + pomada)', 'Pigmentação grátis'];
  const campo = i => `<label class="fld"><span>${['🥇 Prêmio do 1º lugar', '🥈 Prêmio do 2º lugar', '🥉 Prêmio do 3º lugar'][i]}</span><input data-in="caPr" data-i="${i}" value="${esc(CA.premios[i] || '')}" placeholder="${i ? 'Opcional' : 'Ex.: Perfume árabe à escolha'}"></label>
    <div class="chips wrap">${sug.map(t => `<button class="chip" data-act="caSug" data-i="${i}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  sheet(`${sh('Cliente do ano', 'Quem mais vier no ano ganha um prêmio no fim do ano')}<div class="frm">
    <div class="fld"><span>Como escolher o vencedor?</span><div class="seg"><button class="${CA.criterio === 'visitas' ? 'on' : ''}" data-act="caCrit" data-c="visitas">Quem mais veio</button><button class="${CA.criterio === 'gasto' ? 'on' : ''}" data-act="caCrit" data-c="gasto">Quem mais gastou</button></div></div>
    ${campo(0)}${campo(1)}${campo(2)}
    <label class="fld"><span>Dia da premiação</span><input type="date" data-in="caData" value="${CA.entrega}"></label>
  </div><div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarAno">${ICO.check}Salvar</button></div>`);
};
ACT.caCrit = el => { CA.criterio = el.dataset.c; $$('[data-act=caCrit]').forEach(b => b.classList.toggle('on', b === el)); };
ACT.caSug = el => { const i = +el.dataset.i; CA.premios[i] = el.dataset.t; const inp = $(`[data-in=caPr][data-i="${i}"]`); if (inp) inp.value = el.dataset.t; };
IN.caPr = el => { CA.premios[+el.dataset.i] = el.value; };
IN.caData = el => { CA.entrega = el.value; };
ACT.salvarAno = async () => { if (!CA.premios[0]?.trim()) return toast('Escolha o prêmio do 1º lugar', 'erro'); await DB.saveBar({ clienteAno: { ...CA, premios: CA.premios.map(x => (x || '').trim()) } }); fecharSheet(); toast('Cliente do ano salvo', 'ok'); render(); };
ACT.cliTab = async el => { S.cliTab = el.dataset.t; if (S.cliTab === 'fid') await fidDemo().catch(() => {}); render(); };
ACT.novoCli = () => formCliente();
ACT.perfil = async el => {
  const c = cli(el.dataset.id); if (!c) return;
  if (sheetAberto()) fecharSheet();
  const meta = S.bar.fidelidade?.meta || 10;
  sheet(`${sh(esc(c.nome), c.tel ? telBonito(c.tel) : 'sem telefone')}
    <div class="acoes">
      ${c.tel ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(c.tel, `Olá, ${c.nome.split(' ')[0]}!`)}">${ICO.wa}WhatsApp</a>` : ''}
      <button class="btn primary" data-act="agendarCli" data-id="${c.id}">${ICO.agenda}Agendar</button>
      <button class="btn ghost" data-act="editCli" data-id="${c.id}">${ICO.edit}Editar</button>
    </div>
    <div class="kpis k3">
      <div class="kpi"><small>Visitas</small><b>${c.visitas || 0}</b></div>
      <div class="kpi"><small>Total gasto</small><b>${brl(c.totalGasto)}</b></div>
      <div class="kpi"><small>Ticket médio</small><b>${brl(c.visitas ? c.totalGasto / c.visitas : 0)}</b></div>
    </div>
    ${fidPerfilHTML(c)}
    ${S.bar.fidelidade?.ativo ? `<div class="fid"><div><b>${ICO.gift} Fidelidade</b><small>${(c.selos || 0) >= meta ? `<b class="ok">Prêmio liberado: ${esc(premioNome())}</b>` : `Faltam ${meta - (c.selos || 0)} pra ganhar ${esc(premioNome())}`}</small></div><span class="selos big">${Array.from({ length: meta }, (_, i) => `<i class="${i < (c.selos || 0) ? 'on' : ''}"></i>`).join('')}</span></div>` : ''}
    <div class="info">
      <div><small>Última visita</small><b>${c.ultimaVisita ? dataBonita(c.ultimaVisita) : '—'}</b></div>
      <div><small>Aniversário</small><b>${c.nasc ? dataCurta(c.nasc) : '—'}</b></div>
      ${c.obs ? `<div class="w"><small>Anotações</small><b>${esc(c.obs)}</b></div>` : ''}
    </div>
    <h3 class="sec">Histórico</h3><div id="hist" class="hist"><p class="muted">Carregando…</p></div>`);
  const hs = (await DB.query('agendamentos', { campo: 'clienteId', eq: c.id })).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  const box = $('#hist'); if (!box) return;
  box.innerHTML = hs.length ? hs.slice(0, 40).map(a => `<button class="hi" data-act="abrirAgDeHist" data-id="${a.id}"><span>${dataCurta(a.data)}<small>${a.data.slice(0, 4)}</small></span><span><b>${esc((a.servicos || []).map(s => s.nome).join(' + '))}</b><small>${esc(curto(barb(a.barbeiroId).nome))} · <i class="st ${STATUS[a.status]?.cor}">${STATUS[a.status]?.nome}</i></small></span><b>${brl(a.pagamento?.total ?? a.valor)}</b></button>`).join('') : '<p class="muted">Nenhum atendimento ainda.</p>';
};
ACT.abrirAgDeHist = el => { if (S.ags.find(a => a.id === el.dataset.id)) { fecharSheet(); abrirAg(el.dataset.id); } };
ACT.agendarCli = el => { fecharSheet(); const c = cli(el.dataset.id); formAg(null, { clienteId: c.id }); };
ACT.editCli = el => { fecharSheet(); formCliente(cli(el.dataset.id)); };
function formCliente(c) {
  sheet(`${sh(c ? 'Editar cliente' : 'Novo cliente')}<div class="frm">
    <label class="fld"><span>Nome</span><input id="kNome" value="${esc(c?.nome || '')}"></label>
    <label class="fld"><span>WhatsApp</span><input id="kTel" inputmode="tel" value="${esc(telBonito(c?.tel || ''))}" placeholder="(74) 9 9999-9999"></label>
    <label class="fld"><span>Aniversário</span><input type="date" id="kNasc" value="${esc(c?.nasc || '')}"></label>
    <label class="fld"><span>Anotações (estilo de corte, preferências)</span><textarea id="kObs" rows="3" placeholder="Ex.: degradê navalhado, risquinho do lado esquerdo">${esc(c?.obs || '')}</textarea></label>
    ${c && S.bar.fidelidade?.ativo && dono() ? `<label class="fld"><span>Selos de fidelidade</span><input type="number" id="kSelos" min="0" data-era="${c.selos || 0}" value="${c.selos || 0}"></label>` : ''}
  </div><div class="sheet-foot">${c && dono() ? `<button class="btn ghost red" data-act="delCli" data-id="${c.id}">${ICO.trash}</button>` : '<span></span>'}<button class="btn primary" data-act="salvarCli" data-id="${c?.id || ''}">${ICO.check}Salvar</button></div>`);
}
ACT.salvarCli = async el => {
  const nome = $('#kNome').value.trim(); if (!nome) return toast('Informe o nome', 'erro');
  const d = { nome, tel: telLimpo($('#kTel').value), nasc: $('#kNasc').value, obs: $('#kObs').value.trim() };
  if ($('#kSelos') && $('#kSelos').value !== $('#kSelos').dataset.era) d.selos = Math.max(0, +$('#kSelos').value || 0);
  if (el.dataset.id) await DB.set('clientes', el.dataset.id, d); else await DB.add('clientes', { ...d, visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje() });
  if (el.dataset.id) { const c0 = cli(el.dataset.id); if (c0?.cartao) publicaCartao({ ...c0, ...d }).catch(() => {}); }
  fecharSheet(); toast('Cliente salvo', 'ok');
};
ACT.delCli = async el => { if (!await pergunta('Excluir este cliente? O histórico de atendimentos continua no caixa.')) return; await DB.del('clientes', el.dataset.id); fecharSheet(); };

// ======================================================= RELATÓRIOS
function vRel() {
  const [y, m] = S.relMes.split('-').map(Number);
  return `${topo('Relatórios', `${MES_LONGO[m - 1]} de ${y}`, `<button class="ib" data-act="relMv" data-n="-1">${ICO.l}</button><button class="ib" data-act="relMv" data-n="1">${ICO.r}</button>`)}<div id="relBody"><p class="muted pad">Calculando…</p></div>`;
}
ACT.relMv = el => { const [y, m] = S.relMes.split('-').map(Number); const d = new Date(y, m - 1 + +el.dataset.n, 1); S.relMes = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; render(); };
async function carregarRel() {
  const mes = S.relMes, de = mes + '-01', ate = mes + '-31', tk = (S._relTk = Math.random());
  const [ags, vendas, despesas, retiradas] = await Promise.all([DB.query('agendamentos', { campo: 'data', de, ate }), DB.query('vendas', { campo: 'data', de, ate }), DB.query('despesas', { campo: 'data', de, ate }), DB.query('retiradas', { campo: 'data', de, ate }).catch(() => [])]);
  if (tk !== S._relTk || !$('#relBody')) return;
  const conc = ags.filter(a => a.status === 'concluido' && a.pagamento);
  const fat = conc.reduce((s, a) => s + a.pagamento.total, 0) + vendas.reduce((s, v) => s + v.total, 0);
  const servFat = conc.reduce((s, a) => s + Math.max(0, (a.pagamento.servicosTotal ?? a.valor) - (a.pagamento.desconto || 0)), 0);
  const prodFat = fat - servFat;
  const custoProd = conc.reduce((s, a) => s + (a.pagamento.produtos || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0) + vendas.reduce((s, v) => s + (v.itens || []).reduce((x, p) => x + (p.custo || 0) * p.qtd, 0), 0);
  const comiss = conc.reduce((s, a) => s + (a.pagamento.comissao || 0), 0);
  const proRet = despesas.filter(ehPro).reduce((s, d) => s + (+d.valor || 0), 0);
  const desp = despesas.reduce((s, d) => s + (+d.valor || 0), 0) - proRet;
  const eq = calcFolha(conc, servFat, prodFat), totEq = eq.reduce((s, r) => s + r.total, 0);
  const lucro = fat - totEq - desp - custoProd;
  const D = divisao({ fat, totEq, custoProd, despesas, retiradas, mes });
  const faltas = ags.filter(a => a.status === 'faltou').length;
  const online = ags.filter(a => a.origem === 'online' && a.status !== 'cancelado').length;
  const ticket = conc.length ? conc.reduce((s, a) => s + a.pagamento.total, 0) / conc.length : 0;
  const novos = S.clientes.filter(c => (c.criadoEm || '').startsWith(mes)).length;

  // Faturamento por dia
  const [y, mm] = mes.split('-').map(Number), nd = new Date(y, mm, 0).getDate();
  const porDia = Array.from({ length: nd }, (_, i) => { const d = `${mes}-${pad(i + 1)}`; return conc.filter(a => a.data === d).reduce((s, a) => s + a.pagamento.total, 0) + vendas.filter(v => v.data === d).reduce((s, v) => s + v.total, 0); });
  const max = Math.max(1, ...porDia), W = largo() ? 1300 : 700, Hh = 160, bw = W / nd;
  const hojeIdx = hoje().startsWith(mes) ? +hoje().slice(8) - 1 : -1;
  const chart = `<svg viewBox="0 0 ${W} ${Hh + 22}" class="chart" role="img" aria-label="Faturamento por dia">${porDia.map((v, i) => { const h = v / max * Hh; return `<rect x="${i * bw + bw * .18}" y="${Hh - h}" width="${bw * .64}" height="${Math.max(h, v ? 2 : 0)}" rx="2" class="${i === hojeIdx ? 'hj' : ''}"><title>${pad(i + 1)}/${pad(mm)}: ${brl(v)}</title></rect>${(i + 1) % 5 === 0 || i === 0 ? `<text x="${i * bw + bw / 2}" y="${Hh + 16}">${i + 1}</text>` : ''}`; }).join('')}</svg>`;

  const porB = ativosB().map(b => { const x = conc.filter(a => a.barbeiroId === b.id); return { b, n: x.length, fat: x.reduce((s, a) => s + a.pagamento.total, 0), com: x.reduce((s, a) => s + (a.pagamento.comissao || 0), 0) }; });
  const servCont = {}; conc.forEach(a => (a.pagamento && a.servicos || []).forEach(s => { servCont[s.nome] = servCont[s.nome] || { n: 0, v: 0 }; servCont[s.nome].n++; servCont[s.nome].v += +s.preco || 0; }));
  const top = Object.entries(servCont).sort((a, b) => b[1].n - a[1].n).slice(0, 6), topMax = Math.max(1, ...top.map(t => t[1].n));
  const formas = Object.keys(FORMAS).map(f => [f, conc.filter(a => a.pagamento.forma === f).reduce((s, a) => s + a.pagamento.total, 0) + vendas.filter(v => v.forma === f).reduce((s, v) => s + v.total, 0)]);
  const baixo = S.produtos.filter(p => (p.estoque ?? 0) <= (p.minimo ?? 2));
  const pv = {}; [...conc.flatMap(a => a.pagamento.produtos || []), ...vendas.flatMap(v => v.itens || [])].forEach(i => { pv[i.nome] = pv[i.nome] || { q: 0, v: 0, l: 0 }; pv[i.nome].q += i.qtd; pv[i.nome].v += i.preco * i.qtd; pv[i.nome].l += (i.preco - (i.custo || 0)) * i.qtd; });
  const topProd = Object.entries(pv).sort((a, b) => b[1].v - a[1].v).slice(0, 8);

  S._rel = { conc, vendas, ags, mes };
  $('#relBody').innerHTML = `
  <div class="kpis">
    <button class="kpi big" data-act="verNum" data-k="rFat"><small>Faturamento</small><b>${brl(fat)}</b><span>serviços ${brl(servFat)} · produtos ${brl(prodFat)}</span></button>
    <button class="kpi" data-act="verNum" data-k="rAt"><small>Atendimentos</small><b>${conc.length}</b></button>
    <button class="kpi" data-act="verNum" data-k="rTk"><small>Ticket médio</small><b>${brl(ticket)}</b></button>
    <button class="kpi" data-act="verNum" data-k="rLu"><small>Lucro estimado</small><b class="${lucro >= 0 ? 'ok' : 'neg'}">${brl(lucro)}</b></button>
  </div>
  ${cardDivisao(D)}
  <div class="card"><h3>Faturamento por dia</h3>${chart}</div>
  <div class="cols2">
    <div class="card"><h3>Por barbeiro</h3><table class="tb"><tr><th>Barbeiro</th><th>Atend.</th><th>Faturou</th><th>Comissão</th></tr>
      ${porB.map(r => `<tr><td><i class="dot" style="--c:${r.b.cor}"></i>${esc(r.b.nome)}</td><td>${r.n}</td><td>${brl(r.fat)}</td><td><b>${brl(r.com)}</b><small>${r.b.comissao || 0}%</small></td></tr>`).join('')}</table></div>
    <div class="card"><h3>Serviços mais feitos</h3>${top.map(([n, v]) => `<div class="barra"><span>${esc(n)}</span><div><i style="width:${v.n / topMax * 100}%"></i></div><b>${v.n}</b></div>`).join('') || '<p class="muted">Sem dados</p>'}</div>
  </div>
  <div class="cols2">
    <div class="card" id="relRes"><h3>Resultado do mês</h3>
      <div class="dre"><span>Faturamento</span><b>${brl(fat)}</b></div>
      <div class="dre neg"><span>Equipe (comissões e salários)</span><b>−${brl(totEq)}</b></div>
      <div class="dre neg"><span>Custo dos produtos vendidos</span><b>−${brl(custoProd)}</b></div>
      <div class="dre neg"><span>Despesas</span><b>−${brl(desp)}</b></div>
      <div class="dre tot"><span>Lucro antes do pró-labore</span><b>${brl(lucro)}</b></div>
      <div class="dre neg"><span>Pró-labore do dono</span><b>−${brl(D.proPrev)}</b></div>
      <div class="dre tot"><span>Fica na barbearia</span><b class="${lucro - D.proPrev >= 0 ? 'ok' : 'neg'}">${brl(lucro - D.proPrev)}</b></div>
    </div>
    <div class="card"><h3>Números do mês</h3>
      <div class="dre"><span>Formas de pagamento</span><b></b></div>
      ${formas.map(([f, v]) => `<div class="dre sub"><span>${FORMAS[f]}</span><b>${brl(v)}</b></div>`).join('')}
      <button class="dre" data-act="verNum" data-k="rOn"><span>Agendamentos online</span><b>${online}</b></button>
      <button class="dre" data-act="verNum" data-k="rFa"><span>Faltas</span><b>${faltas}${ags.length ? ` <small>(${Math.round(faltas / ags.filter(a => a.status !== 'cancelado').length * 100) || 0}%)</small>` : ''}</b></button>
      <div class="dre"><span>Clientes novos</span><b>${novos}</b></div>
    </div>
  </div>
  <div class="card"><h3>${ICO.cash} Equipe: quanto pagar neste mês</h3>${eq.length ? `<table class="tb"><tr><th>Pessoa</th><th>Comissão</th><th>Total</th><th>Vales</th><th>Falta pagar</th></tr>${eq.map(r => { const vl = retiradas.filter(x => x.tipo === 'vale' && x.status === 'pago' && (r.tipo === 'barbeiro' ? x.barbeiroId === r.ref : x.pessoa === 'a_' + slug(r.nome))).reduce((t, x) => t + (+x.valor || 0), 0); r.vl = vl; return `<tr><td>${esc(r.nome)}<small>${r.papel} · ${esc(r.como)}</small></td><td>${r.var ? brl(r.var) : '—'}</td><td>${brl(r.total)}</td><td>${vl ? '−' + brl(vl) : '—'}</td><td><b>${brl(r.total - vl)}</b></td></tr>`; }).join('')}<tr class="tot"><td colspan="4">Falta pagar à equipe (dia ${diaPagEquipe()})</td><td><b>${brl(eq.reduce((t, r) => t + r.total - (r.vl || 0), 0))}</b></td></tr></table>` : '<p class="muted">Configure em Ajustes → Equipe e pagamentos.</p>'}<button class="btn sm ghost" data-act="cfgPag">Alterar pagamentos</button></div>
  <div class="card"><h3>${ICO.box} Perfumes e produtos vendidos</h3>${topProd.length ? `<table class="tb"><tr><th>Produto</th><th>Qtd.</th><th>Vendeu</th><th>Lucro</th></tr>${topProd.map(([n, x]) => `<tr><td>${esc(n)}</td><td>${x.q}</td><td>${brl(x.v)}</td><td><b class="ok">${brl(x.l)}</b></td></tr>`).join('')}</table>` : '<p class="muted">Nenhuma venda de produto neste mês.</p>'}</div>
  ${baixo.length ? `<div class="card estbaixo"><h3>${ICO.box} Estoque baixo</h3>${baixo.map(p => `<button class="dre" data-act="editProd" data-id="${p.id}"><span>${esc(p.nome)}</span><b>${p.estoque ?? 0} un.</b></button>`).join('')}</div>` : ''}`;
}

// ======================================================= AJUSTES / MAIS
function vMais() {
  if (atendente()) return `${topo('Mais')}${travado() ? `<button class="btn primary full adm-b" data-act="entrarAdmin">${ICO.lock}Entrar como administrador</button>` : ''}<div class="set"><button class="set-i destaque" data-act="ir" data-v="zap">${ICO.wa}<span><b>WhatsApp da barbearia</b><small>Todas as conversas, avisos de mensagem nova e sugestões de resposta</small></span>${ICO.r}</button><button class="set-i" data-act="cfgServ">${ICO.scissor}<span><b>Serviços e preços</b><small>Cadastrar serviço novo (ex.: luzes), mudar valor e tempo</small></span>${ICO.r}</button><button class="set-i" data-act="cfgProd">${ICO.box}<span><b>Produtos e estoque</b><small>Cadastrar produto, mudar preço de venda e quantidade${(() => { const n = S.produtos.filter(p => (p.estoque ?? 0) <= (p.minimo ?? 2)).length; return n ? ` · <b class="neg">${n} acabando</b>` : ''; })()}</small></span>${ICO.r}</button></div>${blocoLink()}${blocoConta()}`;
  if (!dono()) {
    const mes = hoje().slice(0, 7), meus = S.ags.filter(a => a.barbeiroId === meuBarbeiro() && a.status === 'concluido' && a.data.startsWith(mes) && a.pagamento);
    return `${topo('Mais')}
    <div class="kpis k3"><button class="kpi" data-act="verNum" data-k="mAt"><small>Meus atendimentos no mês</small><b>${meus.length}</b></button><button class="kpi" data-act="verNum" data-k="mFa"><small>Faturei</small><b>${brl(meus.reduce((s, a) => s + a.pagamento.total, 0))}</b></button><button class="kpi" data-act="verNum" data-k="mCo"><small>Minha comissão</small><b class="ok">${brl(meus.reduce((s, a) => s + (a.pagamento.comissao || 0), 0))}</b></button></div>
    <div class="set"><button class="set-i destaque" data-act="cfgAvisos">${ICO.bell}<span><b>Avisos no celular</b><small>Cliente novo pra você apita na hora, mesmo com o app fechado</small></span>${ICO.r}</button></div>
    ${blocoLink()}${blocoConta()}`;
  }
  const it = (act, ico, t, s) => `<button class="set-i" data-act="${act}">${ico}<span><b>${t}</b><small>${s}</small></span>${ICO.r}</button>`;
  const baixo = S.produtos.filter(p => (p.estoque ?? 0) <= (p.minimo ?? 2)).length;
  return `${topo('Ajustes')}
  ${bannerLic()}${cardFalta()}${cardPassos()}
  <div class="atl" role="group" aria-label="Mais usados">
    <button data-act="cfgBar">${ICO.agenda}<b>Horários e intervalo</b></button>
    <button data-act="ir" data-v="tempos">${ICO.clock}<b>Tempo dos cortes</b></button>
    <button data-act="cfgServ">${ICO.scissor}<b>Serviços e preços</b></button>
    <button data-act="ir" data-v="relatorios">${ICO.rel}<b>Relatórios</b></button></div>
  ${blocoLink()}
  <section class="fn-card"><h3>Funções do sistema</h3><p class="muted">Ligue só o que a barbearia usa. Desligar só esconde, nada é apagado.</p>
    <div class="fn-bas"><span>Sempre ligado</span>${BASICO_B.map(b => `<i>${b}</i>`).join('')}</div>
    ${MODULOS_B.map(m => `<label class="fn ${modOn(m.id) ? 'on' : ''}"><span class="fn-ic">${m.ic}</span><span class="fn-t"><b>${m.nome}</b><small>${m.x}</small></span>
      <input type="checkbox" class="fn-in" data-in="fnMod" data-m="${m.id}" ${modOn(m.id) ? 'checked' : ''} aria-label="${esc(m.nome)}"><span class="fn-sw" aria-hidden="true"><i></i></span></label>`).join('')}
    <button class="fn-pedir" data-act="pedirHR"><span>💬</span><span><b>Não gostou de algo ou sentiu falta de um botão?</b><small>Mande a foto da tela com a legenda: a gente ajusta pra você.</small></span>${ICO.r}</button></section>
  <div class="set">
    <button class="set-i so-mob" data-act="ir" data-v="relatorios">${ICO.rel}<span><b>Relatórios</b><small>Faturamento, lucro, equipe a pagar, perfumes vendidos</small></span>${ICO.r}</button>
    ${modOn('zap') ? `<button class="set-i destaque" data-act="ir" data-v="zap">${ICO.wa}<span><b>WhatsApp da barbearia</b><small>Conversas com clientes, respostas e avisos automáticos</small></span>${ICO.r}</button>` : ''}
    ${it('cfgBar', ICO.store, 'Barbearia e horários', `${esc(S.bar.nome)} · intervalo de ${intervalo(S.bar)} min`)}
    ${it('cfgFundo', ICO.store, 'Aparência: cor e fundo', `${(CORES_MARCA.find(c => c[1] === (S.bar.cor || COR_PADRAO)) || ['Cor própria'])[0]} · ${FUNDOS[S.bar.fundo] || FUNDOS.logo}`)}
    ${window.HRDetalhes ? it('cfgDetalhes', ICO.som, 'Detalhes do aplicativo', 'Som e animação de quando abre') : ''}
    ${it('cfgServ', ICO.scissor, 'Cortes e preços', `${ativosS().length} serviços`)}
    ${it('cfgPlano', ICO.cash, 'Pró-labore e custos fixos', `${(plano().modo || 'pct') === 'fixo' ? `Pró-labore fixo ${brl(plano().prolabore)}` : `Pró-labore ${plano().pct || PRO_PCT}% do lucro`} · ${(plano().fixos || []).length} contas fixas`)}
    ${it('cfgPag', ICO.cash, 'Equipe e pagamentos', resumoEquipe())}
    ${it('cfgBarb', ICO.users, 'Barbeiros e acessos', `${ativosB().length} barbeiros · login pelo Gmail`)}
    ${modOn('produtos') ? it('cfgProd', ICO.box, 'Perfumes, bebidas e produtos', `${S.produtos.length} produtos${baixo ? ` · <b class="neg">${baixo} com estoque baixo</b>` : ''}`) : ''}
    ${!modOn('fidelidade') ? '' : it('cfgFid', ICO.gift, 'Cartão fidelidade', S.bar.fidelidade?.ativo ? `${S.bar.fidelidade.meta} ${fidUnid(S.bar.fidelidade.meta)} = ${premioNome()}` : 'Desligado')}
    ${it('cfgAvisos', ICO.bell, 'Avisos no celular', 'Cliente novo pra você apita no celular, mesmo com o app fechado')}
    ${ehCelular() ? '' : it('cfgBalcao', ICO.lock, 'Notebook do balcão e senha', ehBalcao() ? 'Ligado: este aparelho abre na tela do atendente' : 'Desligado neste aparelho')}
    ${!modOn('online') ? '' : it('cfgOnline', ICO.link, 'Agendamento online', S.bar.online?.ativo ? (S.bar.online.autoConfirmar ? 'Ligado · confirma sozinho' : 'Ligado · você confirma') : 'Desligado')}
    ${it('verTermos', ICO.check, 'Termos de uso', S.termos?.em ? `Aceitos em ${termosQuando(S.termos)}` : 'O que ficou combinado com a HR Smart')}
  </div>
  ${blocoConta()}
  ${NT?.linha() || ''}`;
}
// ======================================================= TERMOS DE USO (Padrão HR, 31/12/2026)
// Só o dono, nunca na tela do atendente. "Agora não" pergunta de novo no outro dia: ninguém fica sem trabalhar por causa disso.
const termosDe = () => ({ colecao: 'barbearias', loja: DB.bid, demo: DB.modo === 'demo', sistema: 'barbearia', user: DB.user });
const termosQuando = t => new Date(t.em).toLocaleDateString('pt-BR', { timeZone: 'America/Bahia' });
async function pedeTermos(teste) {
  if (!dono() || (DB.modo === 'demo' && teste !== 'teste') || S.termos?.em || S._termosVendo) return; S._termosVendo = true;
  try { S.termos = await TERMOS.le(termosDe()); } finally { S._termosVendo = false; }
  if (S.termos !== null || LS.getItem('hr_termos_depois') === hoje()) return;
  const digita = () => document.activeElement?.matches?.('input,textarea,select');
  for (let n = 0; n < 60 && (sheetAberto() || digita() || document.hidden); n++) await new Promise(k => setTimeout(k, 5000)); // espera acabar o que está fazendo
  if (dono() && !S.termos?.em && !sheetAberto() && !digita() && !document.hidden) telaTermos();
}
if (DB.modo === 'demo') window.__pedeTermos = () => pedeTermos('teste'); // só para o testes/termos.py
function telaTermos() {
  const t = S.termos?.em ? S.termos : null, pode = t === null && S.termos !== 'sem-regra';
  sheet(`${sh('Termos de uso', t ? 'O que ficou combinado com a HR Smart' : 'Leva um minuto. É o combinado entre a barbearia e a HR Smart.')}
    <div class="frm">
      <ul class="tm-l">${TERMOS.RESUMO('da sua barbearia').map(([a, b]) => `<li>${ICO.check}<span><b>${a}</b>${b}</span></li>`).join('')}</ul>
      <p class="tm-k">Isto é um resumo. Vale o texto completo: <a href="${TERMOS.LINK}" target="_blank" rel="noopener">termos de uso</a> e <a href="${TERMOS.PRIV}" target="_blank" rel="noopener">política de privacidade</a>.</p>
      ${t ? `<div class="env-seg">${ICO.check}<span><b>Aceitos em ${termosQuando(t)}</b> por ${esc(t.nome || t.email)}. Versão de ${TERMOS.VERSAO.split('-').reverse().join('/')}.</span></div>` : pode ? '<p class="tm-k">Ao aceitar, guardamos o seu nome, o seu e-mail, a data e a versão dos termos.</p>' : ''}
    </div>
    ${pode ? `<div class="sheet-foot"><button class="btn ghost" data-act="termosDepois">Agora não</button><button class="btn primary" data-act="termosAceita">${ICO.check}Li e aceito</button></div>` : ''}`);
}
ACT.verTermos = async () => { if (!S.termos?.em) S.termos = await TERMOS.le(termosDe()); telaTermos(); };
ACT.termosDepois = () => { LS.setItem('hr_termos_depois', hoje()); fecharSheet(); toast('Tudo bem. Está em Ajustes › Termos de uso'); };
ACT.termosAceita = async el => {
  if (el.disabled) return; el.disabled = true; el.innerHTML = 'Salvando…';
  try { S.termos = await TERMOS.aceita(termosDe()); fecharSheet(); if (S.view === 'mais') render(); toast('Termos aceitos. Obrigado!', 'ok'); }
  catch (e) { console.error(e); el.disabled = false; el.innerHTML = `${ICO.check}Li e aceito`; toast(['sem-internet', 'demorou', 'unavailable'].includes(e.code) ? 'Sem internet agora. Tente de novo quando voltar' : 'Não deu para salvar. Tente de novo mais tarde', 'erro'); }
};

// ======================================================= ENVIAR ARQUIVOS PRA HR SMART (22/12/2026, Hangel: saiu do menu do cliente)
// O dono manda planilhas e fotos direto do sistema; chegam no painel da HR Smart. Ficam no Firestore em pedaços (sem servidor de arquivos).
const PEDACO = 600000, MAX_ARQ = 15 * 1024 * 1024;
const tamTxt = n => n > 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
ACT.enviarHR = async () => {
  S._envios = await DB.query('/envios', { campo: 'bid', eq: DB.bid }).catch(() => []);
  pintaEnvio();
};
function pintaEnvio(prog) {
  const l = (S._envios || []).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  sheet(`${sh('Enviar arquivos pra HR Smart', 'Mande as planilhas (Excel), fotos ou documentos. Chegam direto pra HR Smart configurar o seu sistema.')}
    <div class="frm">
      <label class="env-drop"><input type="file" id="envArq" multiple accept=".xlsx,.xls,.csv,.ods,.pdf,.doc,.docx,.txt,image/*" hidden data-in="envEscolher">${ICO.up || ICO.down}<b>Escolher arquivos</b><small>Planilhas do Excel, PDF, fotos · até 15 MB cada</small></label>
      <div class="env-seg">${ICO.lock}<span><b>Seus arquivos ficam seguros.</b> Só a HR Smart vê. Assim que o seu sistema for configurado, eles são <b>apagados por completo</b> e você vê aqui quando isso acontecer.</span></div>
      <div id="envSel" class="env-sel">${(S._envSel || []).map(f => `<span>${esc(f.name)} <small>${tamTxt(f.size)}</small></span>`).join('')}</div>
      <label class="fld"><span>O que é? (opcional)</span><input id="envDesc" placeholder="Ex.: planilha de clientes, caixa de novembro, tabela de preços" value="${esc(S._envDescTxt || '')}"></label>
      ${prog ? `<div class="previsao"><small>Enviando</small><b>${esc(prog)}</b></div>` : ''}
      ${l.length ? `<h4 class="sub">Já enviados</h4><div class="env-l">${l.map(e => `<div class="env-i">${/^image\//.test(e.tipo) ? ICO.foto || ICO.box : ICO.down}<span><b>${esc(e.nome)}</b><small>${e.apagado ? 'Usado na configuração e apagado por segurança' : `${tamTxt(e.tamanho || 0)} · ${dataCurta((e.criadoEm || '').slice(0, 10))}${e.desc ? ' · ' + esc(e.desc) : ''}`}</small></span><i class="tag ${e.apagado || e.visto ? 'ok' : ''}">${e.apagado ? `${ICO.lock}Apagado ${dataCurta((e.apagadoEm || '').slice(0, 10))}` : e.status === 'enviando' ? 'enviando…' : e.visto ? 'HR Smart recebeu' : 'enviado'}</i></div>`).join('')}</div>` : ''}
    </div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="envMandar" ${prog ? 'disabled' : ''}>${ICO.check}Enviar</button></div>`);
}
IN.envEscolher = el => { S._envSel = [...el.files].filter(f => f.size <= MAX_ARQ); if ([...el.files].some(f => f.size > MAX_ARQ)) toast('Arquivo acima de 15 MB ficou de fora', 'erro'); S._envDescTxt = $('#envDesc')?.value || ''; pintaEnvio(); };
async function comprimeFoto(f) {
  if (!/^image\/(jpeg|png|webp)/.test(f.type) || f.size < 1.5e6) return f;
  const img = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); return new File([b], f.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}
const paraB64 = f => new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = erro; r.readAsDataURL(f); });
// Avisa o dono quando a HR Smart terminou de configurar e apagou os arquivos
async function avisarEnviosApagados() {
  if (!dono() || travado()) return;
  const l = (await DB.query('/envios', { campo: 'bid', eq: DB.bid }).catch(() => [])).filter(e => e.apagado && !e.avisado);
  if (!l.length) return;
  sheet(`<div class="recibo"><div class="rc-ok">${ICO.lock}</div><h2>Seus arquivos foram apagados</h2>
    <p class="muted">A HR Smart terminou de configurar o seu sistema com as planilhas que você mandou. Por segurança, ${l.length === 1 ? 'o arquivo foi apagado por completo e não fica guardado' : `os ${l.length} arquivos foram apagados por completo e não ficam guardados`} em lugar nenhum:</p>
    <div class="env-l">${l.map(e => `<div class="env-i">${ICO.check}<span><b>${esc(e.nome)}</b><small>apagado ${dataCurta((e.apagadoEm || '').slice(0, 10))}</small></span></div>`).join('')}</div>
    <div class="acoes col"><button class="btn primary" data-act="envOkApagados" data-ids="${l.map(e => e.id).join(',')}">Entendi</button></div></div>`);
}
if (DB.modo === 'demo') window.__avisarEnv = avisarEnviosApagados; // só pra testar na demonstração
ACT.envOkApagados = async el => { fecharSheet(); for (const id of el.dataset.ids.split(',')) await DB.set('/envios', id, { avisado: true }).catch(() => {}); };
ACT.envMandar = async () => {
  const fs0 = S._envSel || []; if (!fs0.length) return toast('Escolha pelo menos um arquivo', 'erro');
  const desc = ($('#envDesc')?.value || '').trim(); S._envDescTxt = desc;
  try {
    for (let i = 0; i < fs0.length; i++) {
      const f = await comprimeFoto(fs0[i]), b64 = await paraB64(f), n = Math.ceil(b64.length / PEDACO) || 1, id = novoId();
      pintaEnvio(`${i + 1} de ${fs0.length} · ${f.name}`);
      await DB.set('/envios', id, { bid: DB.bid, empresa: S.bar.nome, nome: f.name, tipo: f.type || '', tamanho: f.size, desc, partes: n, status: 'enviando', por: DB.user.email, porNome: DB.user.nome || '', criadoEm: agoraISO() }, false);
      for (let p = 0; p < n; p++) await DB.set(`/envios/${id}/partes`, String(p), { d: b64.slice(p * PEDACO, (p + 1) * PEDACO) }, false);
      await DB.set('/envios', id, { status: 'ok' });
    }
    S._envSel = []; S._envDescTxt = '';
    toast(`${fs0.length} arquivo${fs0.length > 1 ? 's' : ''} enviado${fs0.length > 1 ? 's' : ''} pra HR Smart`, 'ok');
    ACT.enviarHR();
  } catch (e) { console.error(e); toast('Não deu pra enviar: ' + (e.code || e.message), 'erro'); pintaEnvio(); }
};
function blocoLink() {
  const on = S.bar.online?.ativo;
  return `<div class="linkbox ${on ? '' : 'off'}"><div class="lb-t">${ICO.link}<div><b>Link de agendamento</b><small>${on ? 'Coloque na bio do Instagram e no WhatsApp' : 'Agendamento online desligado'}</small></div></div>
    <code>${esc(linkOnline())}</code>
    <div class="row-btns"><button class="btn sm" data-act="copiarLink">${ICO.copy}Copiar</button><button class="btn sm" data-act="compLink">${ICO.share}Compartilhar</button><a class="btn sm ghost" href="${esc(DB.modo === 'demo' ? linkOnline() : 'agendar.html?b=' + DB.bid)}">Abrir</a></div></div>`;
}
// Cópia de tudo, só para o dono. As conversas do WhatsApp não entram (são de outras pessoas e pesam muito).
ACT.baixarCopia = async el => {
  if (!dono()) return toast('Só o dono baixa a cópia dos dados', 'erro');
  if (DB.modo === 'firebase' && !navigator.onLine) return toast('Precisa de internet para juntar tudo', 'erro');
  el.disabled = true; toast('Juntando os dados…');
  const cols = ['barbeiros', 'comissoes', 'servicos', 'clientes', 'produtos', 'agendamentos', 'vendas', 'despesas', 'retiradas', 'folha', 'fila', 'ausencias'], dados = {}, falta = [];
  for (const c of cols) try { dados[c] = await DB.daNuvem(c); } catch (e) { console.error(c, e); falta.push(c); }
  el.disabled = false; if (falta.length) return toast('Não consegui juntar tudo. Confira a internet e tente de novo.', 'erro');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ sistema: 'HR Smart Barbearia', geradoEm: new Date().toISOString(), barbearia: S.bar, ...dados }, null, 1)], { type: 'application/json' }));
  a.download = `copia-${slug(S.bar.nome) || 'barbearia'}-${hoje()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast(`Cópia baixada: ${cols.reduce((n, c) => n + dados[c].length, 0)} registros. Guarde em lugar seguro.`, 'ok');
};
function blocoConta() {
  return `<div class="set">
    ${blocoInstalar()}
    <button class="set-i" data-act="atualizarSistema">${ICO.down}<span><b>Atualizar o sistema</b><small>Versão ${esc(VER_ATUAL || '')} · procura melhoria nova e atualiza sem sair</small></span>${ICO.r}</button>
    ${DB.modo !== 'demo' && dono() && S.bar?.passos?.oculto ? `<button class="set-i" data-act="passoMostrar">${ICO.check}<span><b>Primeiros passos</b><small>Mostrar de novo a lista pra deixar o sistema pronto</small></span>${ICO.r}</button>` : ''}
    ${dono() ? `<button class="set-i" data-act="baixarCopia">${ICO.down}<span><b>Baixar cópia dos dados</b><small>Clientes, agenda, vendas e gastos num arquivo só seu</small></span>${ICO.r}</button>` : ''}
    ${'Notification' in window && Notification.permission === 'default' ? `<button class="set-i" data-act="notif">${ICO.bell}<span><b>Avisar novos agendamentos</b><small>Notificação quando um cliente marcar pelo link</small></span>${ICO.r}</button>` : ''}
    ${DB.modo === 'demo' ? `<button class="set-i" data-act="resetDemo">${ICO.trash}<span><b>Recomeçar o teste</b><small>Apaga o que você mexeu. Atualizar a página também recomeça, com os horários de agora</small></span></button>` : ''}
    <button class="set-i" data-act="novidades">${ICO.gift}<span><b>Ver as novidades</b><small>Fidelidade digital: cartão no celular, recados e Google Carteira</small></span></button>
    <button class="set-i" data-act="boasVindas">${ICO.info || ICO.bell}<span><b>Ver a apresentação de novo</b><small>Mostra como usar o sistema, passo a passo</small></span></button>
    <button class="set-i" data-act="logout">${ICO.out}<span><b>Sair</b><small>${DB.user.anonimo ? 'Aparelho conectado pelo link (sem Gmail)' : esc(DB.user.email)}${DB.modo === 'demo' ? ' · modo demonstração' : ''}</small></span></button>
  </div><p class="ver">${window.HRLoja?.selo?.() || ''}</p>`;
}
ACT.copiarLink = async () => { try { await navigator.clipboard.writeText(linkOnline()); toast('Link copiado', 'ok'); } catch { abrirLink('https://wa.me/?text=' + encodeURIComponent(linkOnline()), 'Copie o link', 'Mandar no WhatsApp', linkOnline()); } };
ACT.compLink = () => { const t = `Agende seu horário na ${S.bar.nome} 💈
${linkOnline()}`; abrirLink('https://wa.me/?text=' + encodeURIComponent(t), 'Compartilhar o link', 'Mandar no WhatsApp', t); };
ACT.resetDemo = async () => { if (!await pergunta('Apagar tudo que foi feito no teste e começar de novo?')) return; const ks = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('bb_') && !ehChaveReal(k)) ks.push(k); } ks.forEach(k => LS.removeItem(k)); location.reload(); };
ACT.notif = async () => { await Notification.requestPermission(); render(); };

// --- Barbearia e horários
ACT.cfgBar = () => {
  const b = S.bar, hs = b.horarios || HORARIO_PADRAO; AVS = (b.avulsos || []).map(x => ({ h: x.h, dias: [...(x.dias || [])] }));
  sheet(`${sh('Barbearia e horários')}<div class="frm">
    <div class="fld"><span>Logo</span><div class="logo-up">${b.logo ? `<img src="${esc(b.logo)}" alt="">` : '<i>sem logo</i>'}<label class="btn sm">${ICO.down}Escolher imagem<input type="file" accept="image/*" data-in="logoArq" hidden></label>${b.logo ? '<button class="btn sm ghost red" data-act="tirarLogo">Tirar</button>' : ''}</div></div>
    <label class="fld"><span>Nome</span><input id="bNome" value="${esc(b.nome)}"></label>
    <label class="fld"><span>WhatsApp</span><input id="bZap" inputmode="tel" value="${esc(telBonito(b.whatsapp))}"></label>
    <label class="fld"><span>Endereço</span><input id="bEnd" value="${esc(b.endereco || '')}" placeholder="Rua, número, bairro"></label>
    <div class="fld loc-f"><span>Localização no mapa</span><div class="loc-l"><input id="bLoc" value="${localDe(b, DB.bid) ? `${localDe(b, DB.bid).lat}, ${localDe(b, DB.bid).lng}` : ''}" placeholder="Cole aqui a localização do Google Maps" autocomplete="off" aria-label="Localização no mapa"><button type="button" class="btn" data-act="locAqui">Estou aqui</button></div>
      <small class="muted">É para esse ponto que o cliente vai. No Google Maps, segure o dedo na barbearia e copie os números. <a href="#" data-act="locVer">Ver no mapa</a></small></div>
    <label class="fld"><span>Cidade</span><input id="bCid" value="${esc(b.cidade || '')}"></label>
    <label class="fld"><span>Instagram</span><input id="bInsta" value="${esc(b.instagram || '')}" placeholder="sem @"></label>
    <div class="fld"><span>Horário de funcionamento</span>
      <div class="hor">${[1, 2, 3, 4, 5, 6, 0].map(d => `<div class="hor-l"><label class="sw"><input type="checkbox" id="hA${d}" ${hs[d]?.aberto ? 'checked' : ''}><i></i>${DOW_LONGO[d]}</label><input type="time" id="hI${d}" value="${hs[d]?.ini || '09:00'}"><span>às</span><input type="time" id="hF${d}" value="${hs[d]?.fim || '19:00'}"></div>`).join('')}</div></div>
    <div class="fld"><span>Pausa (almoço)</span><div class="hor-l"><label class="sw"><input type="checkbox" id="pA" ${b.pausa?.ativo ? 'checked' : ''}><i></i>Ativa</label><input type="time" id="pI" value="${b.pausa?.ini || '12:00'}"><span>às</span><input type="time" id="pF" value="${b.pausa?.fim || '13:00'}"></div></div>
    <div class="fld iv-f"><span>Intervalo entre os horários</span><input type="hidden" id="bIv" value="${intervalo(b)}">
      <div class="iv-n"><button type="button" class="ib" data-act="ivMv" data-n="-5" aria-label="Menos 5 minutos">−</button><b id="ivV"></b><button type="button" class="ib" data-act="ivMv" data-n="5" aria-label="Mais 5 minutos">+</button></div>
      <small class="muted" id="ivEx" aria-live="polite"></small>
      <div class="iv-g">${[5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 90].map(n => `<button type="button" class="chip" data-act="ivPoe" data-n="${n}">${n}</button>`).join('')}</div></div>
    <div class="fld hv-f"><span>Horários avulsos</span><small class="muted">Hora extra que o cliente pode marcar, mesmo na pausa ou depois de fechar. Só vale nos dias em que a barbearia abre.</small>
      <div id="avL" class="hv-l"></div>
      <div class="hv-n"><input type="time" id="avH" step="300" aria-label="Hora do horário avulso"><button type="button" class="btn" data-act="avMais">${ICO.plus}Adicionar</button></div>
      <div class="hv-d" role="group" aria-label="Dias do horário avulso">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" class="chip ${hs[d]?.aberto ? 'on' : ''}" data-act="avDia" data-d="${d}" aria-pressed="${!!hs[d]?.aberto}" aria-label="${DOW_LONGO[d]}">${DOW_LONGO[d].slice(0, 3)}</button>`).join('')}</div></div>
    <div class="fld"><span>Dias fechados (feriado, folga)</span><div class="chips wrap" id="folgas">${(b.folgas || []).filter(f => f >= hoje()).sort().map(f => `<button class="chip on" data-act="rmFolga" data-d="${f}">${dataCurta(f)} ${ICO.x}</button>`).join('')}<label class="chip">${ICO.plus}Adicionar<input type="date" class="hid-date" data-in="addFolga"></label></div></div>
  </div><div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarBar">${ICO.check}Salvar</button></div>`);
  pintaIv(); pintaAv();
};
IN.addFolga = async el => { if (!el.value) return; await DB.saveBar({ folgas: [...new Set([...(S.bar.folgas || []), el.value])] }); fecharSheet(); ACT.cfgBar(); };
ACT.rmFolga = async el => { await DB.saveBar({ folgas: (S.bar.folgas || []).filter(f => f !== el.dataset.d) }); fecharSheet(); ACT.cfgBar(); };
IN.logoArq = el => {
  const f = el.files?.[0]; if (!f) return;
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = async () => { // reduz pra 256 px e guarda junto com a barbearia
    const c = document.createElement('canvas'), n = 256, k = Math.max(n / img.width, n / img.height);
    c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = '#121214'; g.fillRect(0, 0, n, n);
    g.drawImage(img, (n - img.width * k) / 2, (n - img.height * k) / 2, img.width * k, img.height * k);
    URL.revokeObjectURL(url); await DB.saveBar({ logo: c.toDataURL('image/jpeg', 0.85) }); fecharSheet(); ACT.cfgBar(); toast('Logo atualizada', 'ok');
  };
  img.src = url;
};
ACT.tirarLogo = async () => { await DB.saveBar({ logo: '' }); fecharSheet(); ACT.cfgBar(); };
// intervalo: botões prontos ou de 5 em 5, com a prévia do que o cliente vai ver
const ivTxt = n => n < 60 ? `${n} min` : n % 60 ? `${Math.floor(n / 60)}h${pad(n % 60)}` : `${n / 60} h`;
function pintaIv() {
  const n = +$('#bIv')?.value; if (!n) return;
  $('#ivV').textContent = ivTxt(n); $$('.iv-g .chip').forEach(x => { const on = +x.dataset.n === n; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
  const d = [1, 2, 3, 4, 5, 6, 0].find(x => $('#hA' + x).checked); if (d === undefined) { $('#ivEx').textContent = 'Nenhum dia aberto.'; return; }
  const dia = Array.from({ length: 7 }, (_, i) => addDays(hoje(), i + 1)).find(x => parseYmd(x).getDay() === d);
  const l = horariosLivres({ intervalo: n, horarios: { [d]: { aberto: true, ini: $('#hI' + d).value || '09:00', fim: $('#hF' + d).value || '19:00' } }, pausa: { ativo: $('#pA').checked, ini: $('#pI').value || '12:00', fim: $('#pF').value || '13:00' } }, dia, 30, new Set());
  $('#ivEx').textContent = l.length ? `O cliente vê: ${l.slice(0, 5).join(', ')}${l.length > 5 ? '…' : ''} · ${l.length} opções na ${DOW_LONGO[d].toLowerCase()} pra serviço de 30 min` : 'Com esse horário não sobra nenhuma opção.';
}
// horários avulsos: ficam na lista e só valem depois de Salvar
let AVS = [];
const ORD = [1, 2, 3, 4, 5, 6, 0];
function diasTxt(ds) {
  const i = ORD.map((d, k) => ds.includes(d) ? k : -1).filter(k => k >= 0); if (i.length === 7) return 'Todo dia';
  const n = k => DOW_LONGO[ORD[k]].slice(0, 3); return i.length > 2 && i.at(-1) - i[0] === i.length - 1 ? `${n(i[0])} a ${n(i.at(-1))}` : i.map(n).join(', ');
}
function pintaAv() {
  const l = $('#avL'); if (!l) return; AVS.sort((a, b) => a.h.localeCompare(b.h));
  l.innerHTML = AVS.length ? AVS.map((x, i) => `<div class="hv-i"><b>${esc(x.h)}</b><span>${diasTxt(x.dias)}</span><button type="button" class="ib" data-act="avTira" data-i="${i}" aria-label="Tirar ${esc(x.h)}">${ICO.x}</button></div>`).join('') : '<p class="muted hv-v">Nenhum horário avulso.</p>';
}
function avPoe() {
  const h = $('#avH').value, dias = $$('.hv-d .chip.on').map(x => +x.dataset.d);
  if (!/^\d{2}:\d{2}$/.test(h)) return 'Escolha a hora'; if (!dias.length) return 'Escolha pelo menos um dia';
  const ja = AVS.find(x => x.h === h); if (!ja && AVS.length >= 40) return 'O limite é de 40 horários avulsos';
  if (ja) ja.dias = [...new Set([...ja.dias, ...dias])]; else AVS.push({ h, dias });
  $('#avH').value = ''; pintaAv(); return '';
}
ACT.avMais = () => { const e = avPoe(); if (e) toast(e, 'erro'); };
ACT.avTira = el => { AVS.splice(+el.dataset.i, 1); pintaAv(); };
ACT.avDia = el => { const on = el.classList.toggle('on'); el.setAttribute('aria-pressed', on); };
ACT.ivMv = el => { const i = $('#bIv'); i.value = Math.max(5, Math.min(120, +i.value + +el.dataset.n)); pintaIv(); };
ACT.ivPoe = el => { $('#bIv').value = el.dataset.n; pintaIv(); };
document.addEventListener('change', e => { if (/^(h[AIF]\d|p[AIF])$/.test(e.target.id || '')) pintaIv(); });
// Quem marcou antes tinha a trava no intervalo antigo: completa as travas de 5 em 5 min pra ninguém marcar em cima
async function completaTravas(lista) {
  const fut = lista.filter(a => a.data >= hoje() && OCUPA.includes(a.status) && a.barbeiroId && a.hora), donoDe = {}, ops = [];
  fut.forEach(a => (a.slots || []).forEach(s => { donoDe[s] = a.id; }));
  for (const a of fut) {
    const cel = celulas(S.bar, a.hora, a.duracao), falta = cel.filter(h => !donoDe[slotId(a.barbeiroId, a.data, h)]); if (!falta.length) continue;
    const g = falta.map(h => { const id = slotId(a.barbeiroId, a.data, h); donoDe[id] = a.id; ops.push({ op: 'set', col: 'slots', id, data: { data: a.data, hora: h, barbeiroId: a.barbeiroId, agId: a.id } }); return id; });
    ops.push({ op: 'set', col: 'agendamentos', id: a.id, data: { slots: [...(a.slots || []), ...g] }, merge: true });
  }
  for (const x of S.ausencias.filter(x => x.data === hoje() && !x.cancelada && (!x.pedido || x.status === 'aprovado'))) {
    const falta = celulasAus(x).filter(h => !donoDe[slotId(x.barbeiroId, x.data, h)] && !(x.slots || []).includes(slotId(x.barbeiroId, x.data, h))); if (!falta.length) continue;
    const g = falta.map(h => { const id = slotId(x.barbeiroId, x.data, h); ops.push({ op: 'set', col: 'slots', id, data: { data: x.data, hora: h, barbeiroId: x.barbeiroId, agId: 'pausa-' + x.id } }); return id; });
    ops.push({ op: 'set', col: 'ausencias', id: x.id, data: { slots: [...(x.slots || []), ...g] }, merge: true });
  }
  for (let i = 0; i < ops.length; i += 400) await DB.batch(ops.slice(i, i + 400));
  return ops.length;
}
// O programa do balcão fica aberto dias: quando sai versão nova do sistema, recarrega sozinho num momento parado (ninguém mexendo, nenhuma janela aberta).
// O WhatsApp não cai: a conexão fica no programa, e mensagem não confirmada é entregue de novo.
let ultToque = Date.now(); ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, () => { ultToque = Date.now(); }, { passive: true, capture: true }));
async function versaoNova() {
  if (!window.desktop || DB.modo !== 'firebase' || Date.now() - ultToque < 3 * 60e3 || sheetAberto() || $('#cvIn')?.value || $('.zpop-in')?.value) return;
  const minha = +new URL(import.meta.url).searchParams.get('v') || 0;
  try { const t = await (await fetch('./index.html?nc=' + Date.now(), { cache: 'no-store' })).text(), nova = +(t.match(/js\/app\.js\?v=(\d+)/) || [])[1] || 0; if (nova > minha && Date.now() - ultToque > 3 * 60e3) { await ZAP.cadeia; location.reload(); } } catch {}
}
setInterval(versaoNova, 10 * 60e3);
const travasAgora = () => { if (S.prontos?.has('ags') && (dono() || travado())) completaTravas(S.ags).catch(e => console.warn('travas', e)); };
setTimeout(travasAgora, 12000); setInterval(travasAgora, 10 * 60e3);
ACT.locVer = () => { const l = lerLocal($('#bLoc').value); if (!l) return toast('Cole a localização primeiro', 'erro'); window.open(`https://maps.google.com/?q=${l.lat},${l.lng}`, '_blank', 'noopener'); };
ACT.locAqui = el => {
  if (!navigator.geolocation) return toast('Este aparelho não informa a localização', 'erro');
  const volta = () => { el.disabled = false; el.textContent = 'Estou aqui'; }; el.disabled = true; el.textContent = 'Procurando…';
  navigator.geolocation.getCurrentPosition(p => { volta(); if (!$('#bLoc')) return; $('#bLoc').value = `${p.coords.latitude.toFixed(6)}, ${p.coords.longitude.toFixed(6)}`; const e = Math.round(p.coords.accuracy); toast(e > 60 ? `O GPS está com ${e} m de erro. Chegue na porta e tente de novo` : 'Peguei o ponto. Confira no mapa e toque em Salvar', e > 60 ? 'aviso' : 'ok'); },
    e => { volta(); toast(e.code === 1 ? 'Permita a localização para o sistema e tente de novo' : 'Não consegui pegar a localização agora', 'erro'); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
};
// ponto certo que a HR Smart recebeu: grava no cadastro, que é de onde o cartão do Google Carteira lê
setTimeout(() => { if (DB.modo !== 'firebase' || !dono() || !S.bar) return; const l = localDe(S.bar, DB.bid); if (l && l !== S.bar.local) DB.saveBar({ local: { ...l } }).catch(e => console.warn('local', e)); }, 9000);
ACT.salvarBar = async () => {
  const tl = $('#bLoc').value.trim(), loc = lerLocal(tl), at = localDe(S.bar, DB.bid);
  if (tl && !loc) return toast(/goo\.gl|maps\.app/.test(tl) ? 'O link curto não serve. No Maps, segure o dedo no lugar e copie os números' : 'Não entendi a localização. Exemplo: -10.002119, -42.483834', 'erro');
  const mudouLoc = loc ? !at || +at.lat !== loc.lat || +at.lng !== loc.lng : !!S.bar.local;
  if ($('#avH').value) { const e = avPoe(); if (e) return toast(e, 'erro'); } // escolheu a hora e esqueceu de tocar em Adicionar
  if (+$('#bIv').value !== intervalo(S.bar)) { // antes de abrir horários novos, protege todos os que já estão marcados
    try { await completaTravas(await DB.query('agendamentos', { campo: 'data', de: hoje(), ate: addDays(hoje(), 365) })); }
    catch (e) { console.warn('travas', e); return toast('Não salvou: confira a internet e tente de novo', 'erro'); }
  }
  const horarios = {}; for (let d = 0; d < 7; d++) horarios[d] = { aberto: $('#hA' + d).checked, ini: $('#hI' + d).value || '09:00', fim: $('#hF' + d).value || '19:00' };
  await DB.saveBar({ nome: $('#bNome').value.trim() || S.bar.nome, whatsapp: telLimpo($('#bZap').value), endereco: $('#bEnd').value.trim(), cidade: $('#bCid').value.trim(), instagram: $('#bInsta').value.trim().replace(/^@/, ''), horarios, pausa: { ativo: $('#pA').checked, ini: $('#pI').value, fim: $('#pF').value }, intervalo: +$('#bIv').value, avulsos: AVS, ...(mudouLoc ? { local: loc ? { ...loc, em: new Date().toISOString() } : null } : {}) });
  fecharSheet(); toast('Salvo', 'ok');
};

// --- Serviços
function tabelaTempos() {
  const bs = ativosB(), lst = ativosS();
  return `<h3 class="sec">Tempo real de cada serviço</h3><p class="muted">O sistema mede cada corte, do "Cortar" até "Finalizar e cobrar", e usa a média pra prever a fila e o horário de volta.</p>
    <div class="tb-wrap"><table class="tb tempos"><tr><th>Serviço</th><th>Cadastrado</th>${bs.map(b => `<th><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</th>`).join('')}</tr>
    ${lst.map(sv => `<tr><td>${esc(sv.nome)}</td><td>${sv.duracao} min</td>${bs.map(b => { const t = temposAprendidos().bc[b.id + '|' + sv.id]; return `<td>${t && t.n >= 3 ? `<b class="${t.med > sv.duracao + 4 ? 'amb' : t.med < sv.duracao - 4 ? 'ok' : ''}">${t.med} min</b><small>${t.n} cortes</small>` : `<small>${t?.n || 0} de 3 pra aprender</small>`}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
}
ACT.cfgServ = () => {
  const lst = [...S.servicos].sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  sheet(`${sh('Cortes e preços')}<div class="lst">${lst.map(s => `<button class="lst-i ${s.ativo === false ? 'off' : ''}" data-act="editServ" data-id="${s.id}"><span><b>${esc(s.nome)}</b><small>${s.duracao} min${s.ativo === false ? ' · desativado' : ''}</small></span><b>${brl(s.preco)}</b></button>`).join('')}</div>
    ${tabelaTempos()}
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="editServ">${ICO.plus}Novo serviço</button></div>`, 'larga');
};
ACT.editServ = el => {
  const s = S.servicos.find(x => x.id === el.dataset.id); fecharSheet();
  sheet(`${sh(s ? 'Editar serviço' : 'Novo serviço')}<div class="frm">
    <label class="fld"><span>Nome</span><input id="sNome" value="${esc(s?.nome || '')}" placeholder="Ex.: Corte degradê"></label>
    <div class="fld2"><label class="fld"><span>Preço (R$)</span><input id="sPreco" inputmode="decimal" value="${s ? String(s.preco).replace('.', ',') : ''}"></label>
    <label class="fld"><span>Duração</span><select id="sDur">${[...new Set([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 90, 120, 150, 180, +(s?.duracao || 30)])].sort((x, y) => x - y).map(n => `<option value="${n}" ${(s?.duracao || 30) === n ? 'selected' : ''}>${n} min</option>`).join('')}</select></label></div>
    <label class="fld"><span>Ordem na lista</span><input type="number" id="sOrd" value="${s?.ordem || S.servicos.length + 1}"></label>
    <label class="sw"><input type="checkbox" id="sAt" ${s?.ativo === false ? '' : 'checked'}><i></i>Ativo (aparece na agenda e no link)</label>
  </div><div class="sheet-foot">${s && dono() ? `<button class="btn ghost red" data-act="delServ" data-id="${s.id}">${ICO.trash}</button>` : '<span></span>'}<button class="btn primary" data-act="salvarServ" data-id="${s?.id || ''}">${ICO.check}Salvar</button></div>`);
};
ACT.salvarServ = async el => {
  const nome = $('#sNome').value.trim(); if (!nome) return toast('Informe o nome', 'erro');
  await DB.set('servicos', el.dataset.id || null, { nome, preco: num($('#sPreco').value), duracao: +$('#sDur').value, ordem: +$('#sOrd').value || 99, ativo: $('#sAt').checked });
  fecharSheet(); ACT.cfgServ();
};
ACT.delServ = el => { const id = el.dataset.id, x = S.servicos.find(s => s.id === id); if (x) apagaOuEsconde('servicos', x, S.ags.filter(a => (a.servicos || []).some(s => s.id === id)).length); };

// --- Barbeiros
const CORES = ['#c9a35b', '#5b8dc9', '#c95b6e', '#5bc98a', '#9b6bd1', '#d18a4a', '#4ab8c9', '#c9c35b'];
ACT.cfgBarb = () => {
  const lst = [...S.barbeiros].sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  sheet(`${sh('Barbeiros e acessos', SEM_GMAIL ? 'Cada um entra pelo link que você gera aqui, sem Gmail e sem senha' : 'Cada um entra pelo link que você gera aqui')}<div class="lst">${lst.map(b => { const ac = S.acessos.find(x => x.barbeiroId === b.id); return `<button class="lst-i ${b.ativo === false ? 'off' : ''}" data-act="editBarb" data-id="${b.id}"><i class="dot lg" style="--c:${b.cor}"></i><span><b>${esc(b.nome)}</b><small>${ac ? (/^anon_/.test(ac.id) ? 'entrou pelo link' : esc(ac.id)) + (ac.papel === 'dono' ? ' · administrador' : '') : 'sem acesso ao app'}</small></span><b>${b.comissao || 0}%</b></button>`; }).join('')}</div>
    <h3 class="sec">Atendentes</h3>
    <div class="lst">${S.acessos.filter(x => x.papel === 'atendente' || x.balcao).map(x => `<div class="lst-i"><span><b>${esc(x.nome || x.id)}</b><small>${/^anon_/.test(x.id) ? (x.balcao ? 'aparelho do balcão · senha pros relatórios' : 'entrou pelo link') : esc(x.id)} · balcão, agenda, clientes e caixa</small></span><button class="ib red" data-act="delAtend" data-id="${esc(x.id)}" aria-label="Remover">${ICO.trash}</button></div>`).join('') || '<p class="muted pad">Nenhum atendente. Ele entra com o Gmail e cuida do balcão, sem ver relatórios e ajustes.</p>'}</div>
    <h3 class="sec">Link de acesso · vale 15 minutos</h3>
    <p class="muted pad">Gere e mande pro barbeiro. Ele abre no celular, entra com o Gmail dele e pronto: você não precisa digitar o Gmail de ninguém.</p>
    <div class="ent-gera">${ativosB().filter(b => S.acessos.find(x => x.barbeiroId === b.id)?.id !== DB.user.email).map(b => `<button class="btn" data-act="gerarEntrada" data-p="barbeiro" data-b="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`).join('')}<button class="btn" data-act="gerarEntrada" data-p="${SEM_GMAIL ? 'balcao' : 'atendente'}">${ICO.store}Notebook do balcão</button></div>
    <div class="sheet-foot"><button class="btn" data-act="novoAtend">${ICO.plus}Atendente</button><button class="btn primary" data-act="editBarb">${ICO.plus}Novo barbeiro</button></div>`);
};
const COD_LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => { const r = crypto.getRandomValues(new Uint32Array(6)); return [...r].map(n => COD_LETRAS[n % COD_LETRAS.length]).join(''); };
const linkEntrada = c => location.origin + location.pathname.replace(/index\.html$/, '') + '?entrar=' + c;
ACT.gerarEntrada = async el => {
  const papel = el.dataset.p, bid = el.dataset.b, b = bid ? barb(bid) : null, cod = novoCodigo();
  const e = { bid: DB.bid, papel, nome: b ? b.nome : 'Notebook do balcão', barbearia: S.bar.nome, logo: /^https?:|^data:/.test(S.bar.logo || '') && (S.bar.logo || '').length < 300000 ? S.bar.logo : '', expiraMs: Date.now() + 15 * 60e3, criadoPor: DB.user.email, criadoEm: new Date().toISOString(), ...(bid ? { barbeiroId: bid } : {}) };
  el.disabled = true;
  try { await DB.set('/entradas', cod, e, false); } catch (err) { console.error(err); el.disabled = false; return toast('Não deu pra gerar o link agora', 'erro'); }
  const url = linkEntrada(cod), msg = b ? `Oi, ${prim(b.nome)}! Seu acesso ao sistema da ${S.bar.nome} 💈\n\n${SEM_GMAIL ? 'Abra no seu celular (vale 15 minutos, não precisa de Gmail):' : 'Abra no seu celular e entre com o seu Gmail (vale 15 minutos):'}\n${url}\n\nOu digite o código: ${cod}` : `Acesso do balcão da ${S.bar.nome}\n\n${SEM_GMAIL ? 'Abra no notebook (vale 15 minutos, não precisa de Gmail):' : 'Abra no notebook (vale 15 minutos):'}\n${url}\n\nOu toque em "Tenho um código de acesso" e digite: ${cod}`;
  S._entMsg = msg; S._entUrl = url;
  sheet(`${sh(b ? `Acesso do ${esc(prim(b.nome))}` : 'Acesso do notebook do balcão', !SEM_GMAIL ? (b ? 'Ele abre no celular dele e entra com o Gmail dele' : 'Abra no notebook e entre com o Gmail') : b ? 'Ele abre no celular dele e já entra, sem Gmail' : 'Abra no notebook e ele já entra, sem Gmail')}
    <div class="ent">
      <div class="ent-qr">${qrSvg(url, { margem: 2 })}</div>
      <div class="ent-cod"><small>Código</small><b>${cod.slice(0, 3)} ${cod.slice(3)}</b><span id="entCont" class="ent-t" data-exp="${e.expiraMs}"></span></div>
      <ol class="passos-inst">${b ? `<li>Mande o link no WhatsApp do ${esc(prim(b.nome))} (ou peça pra ele apontar a câmera do celular pro QR)</li>${SEM_GMAIL ? '<li>Ele toca em <b>Entrar</b>. Não precisa de Gmail nem senha</li>' : '<li>Ele toca em <b>Entrar com Google</b> com o Gmail dele</li>'}<li>Pronto: ele vê a fila dele, a comissão e pode pedir pra sair. Depois é só instalar o app no celular dele</li>` : `<li>No notebook, abra o link no <b>Chrome</b> (ou toque em <b>Tenho um código de acesso</b> e digite o código)</li>${SEM_GMAIL ? '<li>Toque em <b>Entrar</b>. Não precisa de Gmail</li><li>Crie a senha do administrador: o notebook abre no balcão e só com ela mostra relatórios e lucros</li>' : '<li>Entre com o Gmail. Se for o do dono, o notebook vira o balcão e pede a senha pra ver relatórios</li>'}`}</ol>
    </div>
    <div class="sheet-foot"><button class="btn" data-act="copiarEntrada">${ICO.copy}Copiar link</button><a class="btn primary" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${ICO.wa}Mandar no WhatsApp</a></div>`);
  clearInterval(S._entTimer);
  const tic = () => { const c = $('#entCont'); if (!c) return clearInterval(S._entTimer); const r = +c.dataset.exp - Date.now(); c.textContent = r > 0 ? `vale por mais ${Math.floor(r / 60e3)}:${pad(Math.floor(r / 1e3) % 60)}` : 'venceu · gere outro'; c.classList.toggle('neg', r <= 0); };
  tic(); S._entTimer = setInterval(tic, 1000);
};
ACT.copiarEntrada = async () => { try { await navigator.clipboard.writeText(S._entMsg); toast('Copiado: é só colar no WhatsApp', 'ok'); } catch { prompt('Copie o link:', S._entUrl); } };
ACT.novoAtend = () => { fecharSheet(); sheet(`${sh('Novo atendente', 'Cuida do balcão: fila, agenda, clientes e cobrança')}<div class="frm">
  <label class="fld"><span>Nome</span><input id="atN"></label>
  <label class="fld"><span>Gmail para entrar</span><input id="atM" type="email" placeholder="atendente@gmail.com"></label></div>
  <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarAtend">${ICO.check}Salvar</button></div>`); };
ACT.salvarAtend = async () => {
  const nome = $('#atN').value.trim(), mail = $('#atM').value.trim().toLowerCase();
  if (!nome || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return toast('Informe nome e um Gmail válido', 'erro');
  await DB.set('/acessos', mail, { bid: DB.bid, papel: 'atendente', nome }, false); fecharSheet(); ACT.cfgBarb(); toast('Atendente cadastrado', 'ok');
};
ACT.delAtend = async el => { if (!await pergunta('Tirar o acesso deste atendente?')) return; await DB.del('/acessos', el.dataset.id); fecharSheet(); ACT.cfgBarb(); };
ACT.editBarb = el => {
  const b = S.barbeiros.find(x => x.id === el.dataset.id); fecharSheet();
  const ac = b && S.acessos.find(x => x.barbeiroId === b.id);
  const ehEu = ac && ac.id === DB.user.email;
  sheet(`${sh(b ? 'Editar barbeiro' : 'Novo barbeiro')}<div class="frm">
    <label class="fld"><span>Nome</span><input id="eNome" value="${esc(b?.nome || '')}"></label>
    <label class="fld"><span>Comissão sobre serviços (%)</span><input type="number" id="eCom" min="0" max="100" value="${b?.comissao ?? 50}"></label>
    <div class="fld"><span>Cor na agenda</span><div class="cores">${CORES.map((c, i) => `<label><input type="radio" name="eCor" value="${c}" ${(b?.cor || CORES[S.barbeiros.length % CORES.length]) === c ? 'checked' : ''}><i style="--c:${c}"></i></label>`).join('')}</div></div>
    <label class="fld"><span>Gmail para entrar no app</span><input id="eMail" type="email" ${ehEu ? 'disabled' : ''} value="${esc(ac?.id || '')}" placeholder="barbeiro@gmail.com (opcional)"></label>
    <label class="fld"><span>Permissão</span><select id="ePap" ${ehEu ? 'disabled' : ''}><option value="barbeiro">Barbeiro — agenda e clientes</option><option value="dono" ${ac?.papel === 'dono' ? 'selected' : ''}>Administrador — tudo (caixa, relatórios, ajustes)</option></select></label>
    <label class="sw"><input type="checkbox" id="eAt" ${b?.ativo === false ? '' : 'checked'}><i></i>Ativo na agenda</label>
  </div><div class="sheet-foot">${b && !ehEu ? `<button class="btn ghost red" data-act="delBarb" data-id="${b.id}">${ICO.trash}</button>` : '<span></span>'}<button class="btn primary" data-act="salvarBarb" data-id="${b?.id || ''}">${ICO.check}Salvar</button></div>`);
};
ACT.salvarBarb = async el => {
  const nome = $('#eNome').value.trim(); if (!nome) return toast('Informe o nome', 'erro');
  const id = el.dataset.id || novoId();
  const com = comisGrava(id, Math.min(100, Math.max(0, +$('#eCom').value || 0)));
  const ops = [...com.ops, { op: 'set', col: 'barbeiros', id, data: { nome, ...com.pub, cor: $('input[name=eCor]:checked')?.value || CORES[0], ativo: $('#eAt').checked, ordem: S.barbeiros.find(b => b.id === id)?.ordem || S.barbeiros.length + 1 }, merge: true }];
  const mailEl = $('#eMail');
  if (!mailEl.disabled) {
    const mail = mailEl.value.trim().toLowerCase(), velho = S.acessos.find(x => x.barbeiroId === id);
    if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return toast('E-mail inválido', 'erro');
    if (velho && velho.id !== mail) ops.push({ op: 'del', col: '/acessos', id: velho.id });
    if (mail) ops.push({ op: 'set', col: '/acessos', id: mail, data: { bid: DB.bid, papel: $('#ePap').value, barbeiroId: id, nome } });
  }
  try { await DB.batch(ops); fecharSheet(); ACT.cfgBarb(); toast('Salvo', 'ok'); } catch (e) { console.error(e); toast('Erro: ' + (e.code || e.message), 'erro'); }
};
ACT.delBarb = async el => {
  if (!await pergunta('Remover este barbeiro? O histórico continua nos relatórios. (Dica: desmarcar "Ativo" esconde sem apagar.)')) return;
  const ac = S.acessos.find(x => x.barbeiroId === el.dataset.id);
  await DB.batch([{ op: 'set', col: 'barbeiros', id: el.dataset.id, data: { ativo: false, removido: true }, merge: true }, ...(ac ? [{ op: 'del', col: '/acessos', id: ac.id }] : [])]);
  fecharSheet(); ACT.cfgBarb();
};

// --- Equipe e pagamentos: % dos cortes, salário fixo ou os dois (barbeiros e atendentes). Fica em "folha" (só o dono lê)
const MODOS_PAG = { pct: '% dos cortes', fixo: 'Salário fixo', misto: 'Fixo + %' };
function pessoasEquipe() {
  const out = [];
  for (const b of S.barbeiros.filter(x => !x.removido)) {
    const ac = S.acessos.find(a => a.barbeiroId === b.id), f = S.folha.find(x => x.id === 'b_' + b.id);
    const ehDono = ac?.papel === 'dono' && !f;
    out.push({ id: 'b_' + b.id, ref: b.id, tipo: 'barbeiro', nome: b.nome, ehDono, cfg: f || { modo: 'pct', pct: b.comissao || 0, fixo: 0 } });
  }
  const ats = new Map();
  S.acessos.filter(a => a.papel === 'atendente').forEach(a => ats.set('a_' + slug(a.id), { nome: a.nome || a.id, mail: a.id }));
  S.folha.filter(f => f.tipo === 'atendente').forEach(f => ats.set(f.id, { nome: f.nome, mail: f.mail || ats.get(f.id)?.mail || '' }));
  for (const [id, a] of ats) out.push({ id, tipo: 'atendente', nome: a.nome, mail: a.mail, cfg: S.folha.find(x => x.id === id) || { modo: 'fixo', pct: 0, fixo: 0, pctProd: 0 } });
  return out;
}
function comoRecebe(p) {
  const c = p.cfg; if (p.ehDono) return 'Dono';
  const base = p.tipo === 'atendente' ? 'dos cortes da barbearia' : 'dos cortes dele';
  const extra = p.tipo === 'atendente' && +c.pctProd ? ` + ${c.pctProd}% dos perfumes` : '';
  return c.modo === 'fixo' ? `${brl(+c.fixo || 0)}/mês${extra}` : c.modo === 'misto' ? `${brl(+c.fixo || 0)} + ${c.pct || 0}% ${base}${extra}` : `${c.pct || 0}% ${base}${extra}`;
}
const resumoEquipe = () => { const ps = pessoasEquipe().filter(p => !p.ehDono); return ps.length ? ps.map(p => `${prim(p.nome)}: ${p.cfg.modo === 'fixo' ? 'fixo' : p.cfg.modo === 'misto' ? 'fixo + %' : (p.cfg.pct || 0) + '%'}`).join(' · ') : 'Comissão ou salário fixo'; };
function calcFolha(conc, servFat, prodFat) {
  return pessoasEquipe().filter(p => !p.ehDono).map(p => {
    const c = p.cfg, fixo = c.modo === 'pct' ? 0 : +c.fixo || 0;
    let v = 0;
    if (p.tipo === 'barbeiro') v = c.modo === 'fixo' ? 0 : conc.filter(a => a.barbeiroId === p.ref).reduce((s, a) => s + (a.pagamento.comissao || 0), 0);
    else v = (c.modo === 'fixo' ? 0 : servFat * (+c.pct || 0) / 100) + prodFat * (+c.pctProd || 0) / 100;
    return { nome: p.nome, ref: p.ref, tipo: p.tipo, papel: p.tipo === 'atendente' ? 'Atendente' : 'Barbeiro', como: comoRecebe(p), var: v, total: fixo + v };
  });
}
IN.pagDia = debounce(el => { const d = Math.min(31, Math.max(1, +el.value || 5)); DB.saveBar({ pagEquipe: { dia: d } }).then(() => toast(`Pagamento da equipe: dia ${d}`, 'ok')); }, 600);
ACT.cfgPag = () => {
  fecharSheet();
  const ps = pessoasEquipe();
  sheet(`${sh('Equipe e pagamentos', 'Escolha como cada um recebe: porcentagem dos cortes, salário fixo ou os dois')}
    <div class="lst">${ps.map(p => `<button class="lst-i" ${p.ehDono ? '' : `data-act="editPag" data-id="${esc(p.id)}"`}><span><b>${esc(p.nome)}</b><small>${p.tipo === 'atendente' ? 'Atendente' : 'Barbeiro'} · ${esc(comoRecebe(p))}</small></span>${p.ehDono ? '<small class="muted">dono</small>' : ICO.r}</button>`).join('')}</div>
    <label class="fld pg-dia"><span>Dia combinado de pagar a equipe</span><input type="number" min="1" max="31" data-in="pagDia" value="${diaPagEquipe()}"></label>
    <p class="muted">A comissão dos barbeiros é calculada em cada corte finalizado. Antes do dia combinado, o barbeiro pode pedir adiantamento (vale) pelo app dele, até o que já fez de comissão. O total a pagar aparece em Relatórios, já descontando os vales.</p>
    <div class="sheet-foot"><span></span><button class="btn" data-act="novoAtendPag">${ICO.plus}Atendente</button></div>`);
};
let PG = null;
ACT.editPag = el => {
  const p = pessoasEquipe().find(x => x.id === el.dataset.id); if (!p) return; fecharSheet();
  PG = { p, modo: p.cfg.modo || 'pct' };
  const at = p.tipo === 'atendente';
  sheet(`${sh(esc(p.nome), at ? 'Atendente · como recebe' : 'Barbeiro · como recebe')}
    <div class="frm">
      ${at ? `<label class="fld"><span>Nome</span><input id="pgNome" value="${esc(p.nome)}"></label>` : ''}
      <div class="fld"><span>Forma de pagamento</span><div class="seg" id="pgModo">${Object.entries(MODOS_PAG).map(([k, n]) => `<button class="${PG.modo === k ? 'on' : ''}" data-act="pgModo" data-m="${k}">${n}</button>`).join('')}</div></div>
      <label class="fld pg-fixo"><span>Salário fixo por mês (R$)</span><input type="number" inputmode="decimal" id="pgFixo" min="0" step="50" value="${+p.cfg.fixo || 0}"></label>
      <label class="fld pg-pct"><span>${at ? 'Porcentagem sobre os cortes da barbearia (%)' : 'Porcentagem sobre os cortes que ele fizer (%)'}</span><input type="number" inputmode="decimal" id="pgPct" min="0" max="100" value="${+p.cfg.pct || 0}"></label>
      ${at ? `<label class="fld"><span>Comissão sobre perfumes e produtos vendidos (%) · opcional</span><input type="number" inputmode="decimal" id="pgProd" min="0" max="100" value="${+p.cfg.pctProd || 0}"></label>` : ''}
      <div class="previsao" id="pgEx"></div>
    </div>
    <div class="sheet-foot">${at ? `<button class="btn ghost red" data-act="delPag" data-id="${esc(p.id)}">${ICO.trash}</button>` : '<span></span>'}<button class="btn primary" data-act="salvarPag">${ICO.check}Salvar</button></div>`);
  pintaPag();
};
function pintaPag() {
  const m = PG.modo; $$('#pgModo button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('.pg-fixo').hidden = m === 'pct'; $('.pg-pct').hidden = m === 'fixo';
  const fx = m === 'pct' ? 0 : +$('#pgFixo').value || 0, pc = m === 'fixo' ? 0 : +$('#pgPct').value || 0;
  const ex = PG.p.tipo === 'atendente' ? 6000 : 3000;
  $('#pgEx').innerHTML = `<small>Exemplo</small><span>Se ${PG.p.tipo === 'atendente' ? 'a barbearia fizer' : 'ele fizer'} ${brl(ex)} em cortes no mês, recebe <b>${brl(fx + ex * pc / 100)}</b></span>`;
}
ACT.pgModo = el => { PG.modo = el.dataset.m; pintaPag(); };
IN.pgNum = () => pintaPag();
document.addEventListener('input', e => { if (['pgFixo', 'pgPct'].includes(e.target.id) && PG) pintaPag(); });
ACT.salvarPag = async () => {
  const p = PG.p, m = PG.modo, pct = Math.min(100, Math.max(0, +$('#pgPct').value || 0)), fixo = Math.max(0, +$('#pgFixo').value || 0);
  if (m !== 'pct' && !fixo) return toast('Informe o salário fixo', 'erro');
  const data = { tipo: p.tipo, nome: p.tipo === 'atendente' ? ($('#pgNome').value.trim() || p.nome) : p.nome, modo: m, pct: m === 'fixo' ? 0 : pct, fixo: m === 'pct' ? 0 : fixo };
  if (p.tipo === 'atendente') { data.pctProd = Math.min(100, Math.max(0, +$('#pgProd').value || 0)); if (p.mail) data.mail = p.mail; }
  const ops = [{ op: 'set', col: 'folha', id: p.id, data }];
  if (p.tipo === 'barbeiro') { const com = comisGrava(p.ref, data.pct); ops.push(...com.ops); if (com.pub.comissao != null) ops.push({ op: 'set', col: 'barbeiros', id: p.ref, data: com.pub, merge: true }); } // usado no cálculo de cada corte
  try { await DB.batch(ops); fecharSheet(); ACT.cfgPag(); toast('Pagamento salvo', 'ok'); } catch (e) { console.error(e); toast('Erro: ' + (e.code || e.message), 'erro'); }
};
ACT.novoAtendPag = async () => {
  const id = 'a_' + novoId();
  S.folha = [...S.folha, { id, tipo: 'atendente', nome: 'Novo atendente', modo: 'fixo', fixo: 0, pct: 0 }];
  ACT.editPag({ dataset: { id } }); $('#pgNome').value = ''; $('#pgNome').focus();
};
ACT.delPag = async el => { if (!await pergunta('Tirar este atendente da folha de pagamento?')) return; await DB.del('folha', el.dataset.id); S.folha = S.folha.filter(x => x.id !== el.dataset.id); fecharSheet(); ACT.cfgPag(); };

// --- Produtos (perfumes, barba e cabelo, outros)
const CATS_PROD = ['Perfumes', 'Bebidas', 'Barba e cabelo', 'Outros'];
const catDe = p => p.categoria || (/perfume/i.test(p.nome) ? 'Perfumes' : 'Barba e cabelo');
const CAT_ROT = { Bebidas: 'Freezer' }; // nome curto nas abas
// vitrine pública (página de agendamento): só nome, notas, preço e se tem
async function syncVitrine() {
  if (!dono()) return;
  const lista = S.produtos.filter(p => p.vitrine).sort((a, b) => a.nome.localeCompare(b.nome));
  const minis = await Promise.all(lista.map(p => p.mini ? p.mini : /^data:/.test(p.foto || '') ? miniFoto(p.foto) : Promise.resolve('')));
  const v = lista.map((p, i) => ({ ...p, mini: minis[i] })).map(p => ({ id: p.id, nome: p.nome, marca: p.marca || '', desc: p.desc || '', preco: +p.preco || 0, categoria: catDe(p), tem: (p.estoque ?? 0) > 0, foto: p.mini || (/^https?:/.test(p.foto || '') ? p.foto : '') }));
  try { await DB.saveBar({ vitrine: v }); } catch (e) { console.warn(e); }
}
const vitrineDepois = () => setTimeout(syncVitrine, 900);
// Foto do produto: a do Hugo (tirada no celular) ou uma ilustração padrão enquanto não tem foto
const CORES_PROD = ['#c9a35b', '#7a4bd1', '#c0392b', '#1f8a70', '#2e6bd1', '#b0567a', '#8a6d3b', '#3a3a3a'];
function fotoProd(p, cls = '') {
  if (p.foto) return `<img class="${cls}" src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy" data-previa="${esc(p.foto)}" data-previa-t="${esc(p.nome)}">`;
  let h = 0; for (const ch of p.id + p.nome) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c = CORES_PROD[h % CORES_PROD.length], f = h % 3, g = 'g' + p.id.replace(/\W/g, '');
  if (catDe(p) === 'Bebidas') {
    const lata = !/long neck|garrafa|água|agua/i.test(p.nome), cb = /água|agua/i.test(p.nome) ? '#5aa9e6' : c;
    return `<svg class="${cls}" viewBox="0 0 120 120" role="img" aria-label="${esc(p.nome)}"><defs><radialGradient id="${g}b" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${cb}" stop-opacity=".35"/><stop offset="1" stop-color="#121214"/></radialGradient><linearGradient id="${g}v" x1="0" x2="1"><stop offset="0" stop-color="${cb}"/><stop offset=".5" stop-color="${cb}" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>
      <rect width="120" height="120" fill="url(#${g}b)"/><ellipse cx="60" cy="106" rx="28" ry="4.5" fill="#000" opacity=".35"/>
      ${lata ? `<rect x="40" y="30" width="40" height="74" rx="7" fill="url(#${g}v)" stroke="rgba(255,255,255,.35)"/><rect x="42" y="26" width="36" height="8" rx="3" fill="#c9cdd2"/><rect x="40" y="52" width="40" height="22" fill="rgba(255,255,255,.85)"/><path d="M46 36v62" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="M53 14h14v18c0 6 11 12 11 24v44a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6V56c0-12 11-18 11-24z" fill="url(#${g}v)" stroke="rgba(255,255,255,.35)"/><rect x="52" y="10" width="16" height="7" rx="2" fill="#e9c77f"/><rect x="44" y="66" width="32" height="20" rx="2" fill="rgba(255,255,255,.85)"/><path d="M49 58v40" stroke="rgba(255,255,255,.4)" stroke-width="3" stroke-linecap="round"/>`}
      <g fill="#fff" opacity=".55"><circle cx="30" cy="40" r="1.6"/><circle cx="92" cy="58" r="1.4"/><circle cx="28" cy="80" r="1.2"/><circle cx="94" cy="30" r="1.2"/></g></svg>`;
  }
  const per = catDe(p) === 'Perfumes';
  const vidro = per ? [
    `<rect x="34" y="40" width="52" height="62" rx="6"/>`, `<rect x="30" y="44" width="60" height="58" rx="20"/>`, `<path d="M40 40h40l12 18v38a6 6 0 0 1-6 6H34a6 6 0 0 1-6-6V58z"/>`][f]
    : [`<rect x="30" y="58" width="60" height="44" rx="8"/>`, `<rect x="42" y="38" width="36" height="64" rx="8"/>`, `<path d="M44 34h32l4 68H40z"/>`][f];
  const tampa = per ? `<rect x="50" y="22" width="20" height="18" rx="3" fill="#d8b46a"/><rect x="46" y="18" width="28" height="8" rx="3" fill="#e9c77f"/>`
    : f === 0 ? `<rect x="28" y="48" width="64" height="12" rx="4" fill="#e9c77f"/>` : `<rect x="50" y="24" width="20" height="16" rx="3" fill="#e9c77f"/>`;
  return `<svg class="${cls}" viewBox="0 0 120 120" role="img" aria-label="${esc(p.nome)}"><defs><radialGradient id="${g}b" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="#121214"/></radialGradient><linearGradient id="${g}v" x1="0" x2="1"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset=".55" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient></defs>
    <rect width="120" height="120" fill="url(#${g}b)"/><ellipse cx="60" cy="104" rx="34" ry="5" fill="#000" opacity=".35"/>
    <g fill="url(#${g}v)" stroke="rgba(255,255,255,.35)" stroke-width="1.2">${vidro}</g>${tampa}
    <rect x="${per ? 44 : 46}" y="${per ? 66 : 72}" width="${per ? 32 : 28}" height="14" rx="2" fill="rgba(255,255,255,.85)"/><path d="M${per ? 40 : 38} 48v40" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/></svg>`;
}
function reduzFoto(file, max = 640) {
  return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), cv = document.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg', .8)); };
    img.onerror = rej; img.src = url; });
}
let PF = null; // foto escolhida no formulário
document.addEventListener('change', async e => {
  if (e.target.id !== 'pFoto' || !e.target.files?.[0]) return;
  const arq = e.target.files[0];
  try { PF = await reduzFoto(arq); S._pfUser = PF; $('#pFotoPrev').innerHTML = `<img src="${PF}" alt="">`; $('#pFotoTxt').textContent = 'Trocar foto'; } catch { return toast('Não consegui abrir essa imagem', 'erro'); }
  lerCodigoDaFoto(arq);
});
// ======================================================= PRODUTO PELA FOTO: lê o código de barras e busca nome e marca
// Sem IA: o código de barras da embalagem é procurado nas bases abertas Open Food Facts (bebidas, comidas) e Open Beauty Facts (perfumes, cosméticos).
async function detectorDeCodigo() {
  const fmts = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];
  if ('BarcodeDetector' in window) { try { return new window.BarcodeDetector({ formats: fmts }); } catch {} }
  try { const m = await import('https://cdn.jsdelivr.net/npm/barcode-detector@2/dist/es/pure.min.js'); return new m.BarcodeDetector({ formats: fmts }); } catch { return null; }
}
async function lerCodigoDaFoto(arq) {
  const st = $('#pAuto'); if (!st) return;
  st.className = 'p-auto lendo'; st.innerHTML = `${ICO.clock}Procurando o código de barras na foto…`;
  let cod = '';
  try { const det = await detectorDeCodigo(); if (det) { const img = await createImageBitmap(arq); const r = await det.detect(img); cod = (r.find(x => /^\d{8,14}$/.test(x.rawValue)) || r[0])?.rawValue || ''; } } catch {}
  if (!cod && ($('#pEan').value || $('#pNome').value.trim())) { st.className = 'p-auto ok'; st.innerHTML = `${ICO.check}Foto do produto atualizada: é ela que aparece no catálogo.`; return; }
  if (!cod) { st.className = 'p-auto'; st.innerHTML = `${ICO.check}Foto do produto salva. Agora toque em <b>Escanear código de barras</b> pra preencher o nome e a marca sozinho.`; return; }
  $('#pEan').value = cod; buscarProduto(cod);
}
// Escaneia o código de barras com a câmera ao vivo: aponta e ele lê sozinho
ACT.escanear = async () => {
  if (!navigator.mediaDevices?.getUserMedia) return toast('Este aparelho não deixa abrir a câmera aqui. Digite o número do código.', 'erro');
  const ov = document.createElement('div'); ov.className = 'scan';
  ov.innerHTML = `<video playsinline muted></video><div class="scan-mira"><i></i></div><p class="scan-t">Aponte a câmera pro código de barras</p><button class="btn scan-x" data-act="scanFechar">${ICO.x || '✕'} Cancelar</button>`;
  document.body.appendChild(ov); S._scan = { ov, on: true };
  try {
    const [stream, det] = await Promise.all([navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }), detectorDeCodigo()]);
    S._scan.stream = stream; const v = ov.querySelector('video'); v.srcObject = stream; await v.play();
    if (!det) { scanFim(); return toast('Não consegui carregar o leitor. Confira a internet ou digite o número.', 'erro'); }
    const loop = async () => {
      if (!S._scan?.on) return;
      try { const r = await det.detect(v); const c = (r.find(x => /^\d{8,14}$/.test(x.rawValue)) || r[0])?.rawValue; if (c) { navigator.vibrate?.(80); ov.classList.add('achou'); setTimeout(() => { scanFim(); if ($('#pEan')) { $('#pEan').value = c; buscarProduto(c); } }, 250); return; } } catch {}
      setTimeout(loop, 180);
    };
    loop();
  } catch (e) { scanFim(); toast(e?.name === 'NotAllowedError' ? 'Libere a câmera pro sistema nas permissões do navegador' : 'Não deu pra abrir a câmera', 'erro'); }
};
function scanFim() { const sc = S._scan; if (!sc) return; sc.on = false; sc.stream?.getTracks().forEach(t => t.stop()); sc.ov.remove(); S._scan = null; }
ACT.scanFechar = () => scanFim();
IN.pEan = debounce(el => { const c = el.value.replace(/\D/g, ''); if (c.length >= 8) buscarProduto(c); }, 700);
async function buscarProduto(cod) {
  const st = $('#pAuto'); if (!st) return;
  const ja = S.prodTodos.find(x => x.ean === cod && x.id !== S._pEdit);
  if (ja) { st.className = 'p-auto'; st.innerHTML = `Esse produto já está cadastrado: <b>${esc(ja.nome)}</b> (${brl(ja.preco)}, ${ja.estoque ?? 0} em estoque). <button class="btn sm" data-act="editProd" data-id="${ja.id}">Abrir ele</button>`; return; }
  st.className = 'p-auto lendo'; st.innerHTML = `${ICO.clock}Buscando o produto ${esc(cod)}…`;
  const campos = 'product_name,product_name_pt,brands,quantity,image_front_small_url,categories_tags';
  let pr = null, base = '';
  for (const [b, url] of [['comida', 'https://world.openfoodfacts.org'], ['beleza', 'https://world.openbeautyfacts.org']]) {
    try { const j = await (await fetch(`${url}/api/v2/product/${cod}.json?fields=${campos}`)).json(); if (j.status === 1 && j.product && (j.product.product_name_pt || j.product.product_name)) { pr = j.product; base = b; break; } } catch {}
  }
  if (!$('#pAuto')) return;
  if (!pr) { st.className = 'p-auto'; st.innerHTML = `Código <b>${esc(cod)}</b> lido, mas esse produto não está na base pública. Escreva o nome e a marca uma vez: das próximas vezes ele já fica salvo aqui.`; return; }
  const nome = [(pr.product_name_pt || pr.product_name).trim(), pr.quantity && !(pr.product_name_pt || pr.product_name).includes(pr.quantity) ? pr.quantity : ''].filter(Boolean).join(' ');
  const marca = (pr.brands || '').split(',')[0].trim();
  if (!$('#pNome').value.trim()) $('#pNome').value = nome;
  if (marca && !$('#pMarca').value.trim()) $('#pMarca').value = marca;
  const cats = (pr.categories_tags || []).join(' ');
  if (base === 'beleza') $('#pCat').value = /perfum|fragran|eau-de/i.test(cats + nome) ? 'Perfumes' : 'Barba e cabelo';
  else if (/beverage|bebida|drink|water|agua|soda|beer|cerveja|juice/i.test(cats + nome)) $('#pCat').value = 'Bebidas';
  const proUrl = pr.image_front_url || pr.image_front_small_url;
  let usouPro = false;
  if (proUrl) { // foto profissional do fabricante: fica no lugar da foto do código de barras
    let f = proUrl; try { const b = await (await fetch(proUrl)).blob(); f = await reduzFoto(new File([b], 'pro.jpg', { type: b.type || 'image/jpeg' })); } catch {}
    if (!$('#pFotoPrev')) return;
    PF = f; S._pfPro = f; usouPro = true; $('#pFotoPrev').innerHTML = `<img src="${esc(f)}" alt="">`; $('#pFotoTxt').textContent = 'Trocar foto';
  }
  st.className = 'p-auto ok'; st.innerHTML = `${ICO.check}Achei: <b>${esc(nome)}</b>${marca ? ` · ${esc(marca)}` : ''}. ${usouPro ? `Coloquei a <b>foto profissional</b> do produto no catálogo.${S._pfUser ? ' <button class="btn sm" data-act="pFotoMinha">Usar a minha foto</button>' : ''}` : 'Essa base não tem foto do produto: tire uma foto da <b>frente</b> (botão Trocar foto) pra ficar bonito no catálogo.'} Confira e coloque o preço.`;
}
// Preço: só o de venda, ou custo + margem (%) que calcula o de venda
function pintaPreco() {
  const modo = S._pModo || 'venda', c = num($('#pCusto')?.value), pct = num($('#pPct')?.value);
  $$('[data-act=pModo]').forEach(b => b.classList.toggle('on', b.dataset.m === modo));
  if (!$('#pPctBox')) { $('#pLucro').innerHTML = ''; return; } // atendente: só preço de venda
  $('#pPctBox').hidden = modo !== 'margem';
  if (modo === 'margem' && c && pct >= 0) $('#pPreco').value = (Math.round(c * (1 + pct / 100) * 100) / 100).toFixed(2).replace('.', ',');
  $('#pPreco').readOnly = modo === 'margem';
  const v = num($('#pPreco').value), luc = v - c;
  $('#pLucro').innerHTML = v && c ? `Lucro de <b class="${luc >= 0 ? 'ok' : 'neg'}">${brl(luc)}</b> por unidade (${Math.round(luc / c * 100)}% em cima do custo)` : v ? 'Coloque o custo pra ver o lucro de cada venda.' : '';
}
ACT.pFotoMinha = el => { if (!S._pfUser) return; PF = S._pfUser; $('#pFotoPrev').innerHTML = `<img src="${PF}" alt="">`; el.outerHTML = S._pfPro ? '<button class="btn sm" data-act="pFotoPro">Voltar pra foto profissional</button>' : ''; };
ACT.pFotoPro = el => { if (!S._pfPro) return; PF = S._pfPro; $('#pFotoPrev').innerHTML = `<img src="${esc(PF)}" alt="">`; el.outerHTML = '<button class="btn sm" data-act="pFotoMinha">Usar a minha foto</button>'; };
// miniatura leve pra vitrine pública (página de agendamento)
function miniFoto(src) {
  if (!src) return Promise.resolve('');
  if (!/^data:/.test(src)) return Promise.resolve(src);
  return new Promise(res => { const img = new Image(); img.onload = () => { const k = Math.min(1, 180 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .72)); }; img.onerror = () => res(''); img.src = src; });
}
ACT.pModo = el => { S._pModo = el.dataset.m; pintaPreco(); if (el.dataset.m === 'margem') $('#pCusto').focus(); };
IN.pPreco = () => pintaPreco();
ACT.tirarFoto = () => { PF = ''; $('#pFotoPrev').innerHTML = fotoProd({ id: 'novo', nome: $('#pNome').value || 'x', categoria: $('#pCat').value }); $('#pFotoTxt').textContent = 'Adicionar foto'; };

ACT.cfgProd = () => {
  const grupos = CATS_PROD.map(c => [c, S.produtos.filter(p => catDe(p) === c).sort((a, b) => a.nome.localeCompare(b.nome))]).filter(([, l]) => l.length);
  sheet(`${sh('Perfumes, bebidas e produtos', 'Catálogo da barbearia: foto, nome, preço e estoque')}${grupos.map(([c, l]) => `<h3 class="sec">${c}</h3><div class="lst">${l.map(p => `<button class="lst-i" data-act="editProd" data-id="${p.id}"><span class="pthumb">${fotoProd(p)}</span><span><b>${esc(p.nome)}${p.vitrine ? ' <i class="tagc che">no link</i>' : ''}</b><small class="${(p.estoque ?? 0) <= (p.minimo ?? 2) ? 'neg' : ''}">${p.desc ? esc(p.desc) + ' · ' : ''}${p.estoque ?? 0} em estoque${(p.estoque ?? 0) <= (p.minimo ?? 2) ? ' · repor' : ''}</small></span><b>${brl(p.preco)}</b></button>`).join('')}</div>`).join('') || '<p class="muted pad">Nenhum produto. Cadastre perfumes, pomadas, óleos…</p>'}
    ${(l => l.length ? `<h3 class="sec">Desativados</h3><div class="lst">${l.map(p => `<div class="lst-i off"><span><b>${esc(p.nome)}</b><small>fora da venda e do link</small></span><button class="btn sm" data-act="voltaItem" data-c="produtos" data-id="${p.id}">Reativar</button></div>`).join('')}</div>` : '')(S.prodTodos.filter(p => p.ativo === false).sort((a, b) => a.nome.localeCompare(b.nome)))}
    <div class="sheet-foot">${S.produtos.some(p => (p.estoque ?? 0) <= (p.minimo ?? 2)) ? `<button class="btn" data-act="listaCompras">${ICO.box}Lista de compras</button>` : '<span></span>'}<button class="btn primary" data-act="editProd">${ICO.plus}Novo produto</button></div>`);
};
// Lista de compras: o que está acabando, quanto comprar (completa até o dobro do mínimo) e o custo
ACT.listaCompras = () => {
  const l = S.produtos.filter(p => (p.estoque ?? 0) <= (p.minimo ?? 2)).map(p => { const min = p.minimo ?? 2, alvo = Math.max(min * 2, min + 3), q = Math.max(1, alvo - Math.max(0, p.estoque ?? 0)); return { p, q, custo: q * (+p.custo || 0) }; })
    .sort((a, b) => catDe(a.p).localeCompare(catDe(b.p)) || a.p.nome.localeCompare(b.p.nome));
  const tot = dono() ? l.reduce((t, x) => t + x.custo, 0) : 0;
  if (!dono()) l.forEach(x => x.custo = 0); // custo só o dono vê
  const txt = `*Lista de compras · ${S.bar.nome}*\n${dataBonita(hoje())}\n\n${CATS_PROD.map(c => { const g = l.filter(x => catDe(x.p) === c); return g.length ? `*${c === 'Bebidas' ? 'Freezer' : c}*\n${g.map(x => `• ${x.q}× ${x.p.nome} (tem ${Math.max(0, x.p.estoque ?? 0)})`).join('\n')}` : ''; }).filter(Boolean).join('\n\n')}${tot ? `\n\nCusto estimado: ${brl(tot)}` : ''}`;
  fecharSheet();
  sheet(`${sh('Lista de compras', 'O que está acabando e quanto comprar')}
    <div class="lst">${l.map(x => `<div class="lst-i"><span class="pthumb">${fotoProd(x.p)}</span><span><b>${x.q}× ${esc(x.p.nome)}</b><small class="${(x.p.estoque ?? 0) <= 0 ? 'neg' : 'amb'}">${(x.p.estoque ?? 0) <= 0 ? 'Acabou' : `Só ${x.p.estoque} no estoque`} · ${catDe(x.p) === 'Bebidas' ? 'Freezer' : catDe(x.p)}</small></span><b>${x.custo ? brl(x.custo) : ''}</b></div>`).join('')}</div>
    ${tot ? `<div class="dre tot"><span>Custo estimado</span><b>${brl(tot)}</b></div>` : ''}
    <div class="acoes"><a class="btn wa" target="_blank" rel="noopener" href="${waLink('', txt)}">${ICO.wa}Mandar a lista no WhatsApp</a><button class="btn" data-act="cfgProd">Voltar</button></div>`);
};
ACT.editProd = el => {
  S._pfUser = null; S._pfPro = null;
  const p = S.prodTodos.find(x => x.id === el.dataset.id); fecharSheet(); S._pEdit = p?.id || null; S._pModo = p?.margem != null && p.custo ? 'margem' : 'venda'; setTimeout(pintaPreco, 30);
  const cat = p ? catDe(p) : 'Perfumes';
  PF = null;
  sheet(`${sh(p ? 'Editar produto' : 'Novo produto')}<div class="frm">
    <div class="foto-up"><div class="foto-prev" id="pFotoPrev">${fotoProd(p || { id: 'novo', nome: 'x', categoria: cat })}</div>
      <div class="foto-b"><label class="btn">${ICO.plus}<span id="pFotoTxt">${p?.foto ? 'Trocar foto' : 'Adicionar foto'}</span><input type="file" id="pFoto" accept="image/*" hidden></label>
      ${p?.foto ? `<button class="btn ghost" data-act="tirarFoto">Tirar foto</button>` : ''}<small class="muted">Foto da frente do produto: é ela que aparece no catálogo. No celular dá pra tirar na hora.</small></div></div>
    <button class="btn primary full scan-b" data-act="escanear">${ICO.box}Escanear código de barras</button>
    <div class="p-auto" id="pAuto">${p ? '' : 'Toque em <b>Escanear código de barras</b> e aponte a câmera pro código: o nome, a marca e a foto do produto entram sozinhos. Se o produto não tiver foto na base, tire uma da frente.'}</div>
    <label class="fld"><span>Nome</span><input id="pNome" value="${esc(p?.nome || '')}" placeholder="Ex.: Lattafa Asad 100 ml"></label>
    <div class="fld2"><label class="fld"><span>Marca</span><input id="pMarca" value="${esc(p?.marca || '')}" placeholder="Ex.: Lattafa"></label>
    <label class="fld"><span>Código de barras</span><input id="pEan" inputmode="numeric" data-in="pEan" value="${esc(p?.ean || '')}" placeholder="Opcional"></label></div>
    <label class="fld"><span>Tipo</span><select id="pCat">${CATS_PROD.map(c => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label class="fld"><span>Descrição (notas, fragrância, pra quem é)</span><input id="pDesc" value="${esc(p?.desc || '')}" placeholder="Ex.: amadeirado e especiado, bom pra noite"></label>
    ${dono() ? `<div class="fld"><span>Como quer colocar o preço</span><div class="chips"><button class="chip" data-act="pModo" data-m="venda">Só o preço de venda</button><button class="chip" data-act="pModo" data-m="margem">Custo + margem (%)</button></div></div>
    <div class="fld2"><label class="fld"><span>Custo (quanto pagou)</span><input id="pCusto" inputmode="decimal" data-in="pPreco" value="${p?.custo != null && p.custo !== 0 ? String(p.custo).replace('.', ',') : ''}" placeholder="Opcional"></label>
    <label class="fld" id="pPctBox" hidden><span>Margem em cima do custo</span><div class="pl-pct"><input id="pPct" type="number" min="0" step="5" data-in="pPreco" value="${p?.margem ?? 50}"><b>%</b></div></label></div>` : ''}
    <label class="fld"><span>Preço de venda</span><input id="pPreco" inputmode="decimal" data-in="pPreco" value="${p ? String(p.preco).replace('.', ',') : ''}"></label>
    <small class="muted" id="pLucro"></small>
    <div class="fld2"><label class="fld"><span>Estoque</span><input type="number" id="pEst" data-era="${p?.estoque ?? 0}" value="${p?.estoque ?? 0}"></label>
    <label class="fld"><span>Avisar quando chegar em</span><input type="number" id="pMin" value="${p?.minimo ?? 2}"></label></div>
    <label class="sw"><input type="checkbox" id="pVit" ${p ? (p.vitrine ? 'checked' : '') : 'checked'}><i></i>Mostrar no link de agendamento (vitrine)</label>
  </div><div class="sheet-foot">${p && dono() ? `<button class="btn ghost red" data-act="delProd" data-id="${p.id}">${ICO.trash}</button>` : '<span></span>'}<button class="btn primary" data-act="salvarProd" data-id="${p?.id || ''}">${ICO.check}Salvar</button></div>`);
};
ACT.salvarProd = async el => {
  const nome = $('#pNome').value.trim(); if (!nome) return toast('Informe o nome', 'erro');
  if (!num($('#pPreco').value)) return toast('Coloque o preço de venda (ou o custo e a margem)', 'erro');
  const d = { nome, marca: $('#pMarca').value.trim(), ean: $('#pEan').value.replace(/\D/g, ''), categoria: $('#pCat').value, desc: $('#pDesc').value.trim(), preco: num($('#pPreco').value), estoque: +$('#pEst').value || 0, minimo: +$('#pMin').value || 0, vitrine: $('#pVit').checked };
  if (el.dataset.id && String(d.estoque) === String(+$('#pEst').dataset.era || 0)) delete d.estoque; // não mexeu na quantidade: não apaga a venda feita em outro aparelho
  if (dono()) { d.margem = S._pModo === 'margem' ? num($('#pPct').value) : null; d.custo = num($('#pCusto').value); } // o custo só o dono vê e muda
  else { const ant = S.produtos.find(x => x.id === el.dataset.id); d.margem = null; }
  if (PF !== null) { d.foto = PF; d.mini = await miniFoto(PF); } // '' = sem foto
  await DB.set('produtos', el.dataset.id || null, d, dono() ? undefined : !!el.dataset.id); PF = null; // atendente: junta com o que existe (não apaga o custo)
  fecharSheet(); ACT.cfgProd(); vitrineDepois();
};
// Apagar oferece "Só desativar" (PADRAO-LOJA-HR, regra 9): sai da venda e do link, o histórico fica e volta quando quiser
function apagaOuEsconde(col, x, usos) {
  sheet(`${sh(`Tirar ${esc(x.nome)}?`, usos ? `Aparece em ${usos} ${usos > 1 ? 'lançamentos recentes' : 'lançamento recente'}.` : '')}
    <p class="muted">Desativado some da venda e do link do cliente, e volta com um toque. O que já foi vendido continua nos relatórios dos dois jeitos.</p>
    <div class="acoes col"><button class="btn primary full" data-act="escondeItem" data-c="${col}" data-id="${x.id}">Só desativar</button><button class="btn ghost red full" data-act="apagaItem" data-c="${col}" data-id="${x.id}">${ICO.trash}Excluir de vez</button></div>`);
}
const voltaLista = c => { if (c === 'produtos') { ACT.cfgProd(); vitrineDepois(); } else ACT.cfgServ(); };
ACT.escondeItem = async el => { const c = el.dataset.c; await DB.set(c, el.dataset.id, { ativo: false }); fecharSheet(); fecharSheet(); voltaLista(c); toast('Desativado. Para voltar, toque em Reativar', 'ok'); };
ACT.voltaItem = async el => { const c = el.dataset.c; await DB.set(c, el.dataset.id, { ativo: true }); fecharSheet(); voltaLista(c); toast('Voltou para a venda', 'ok'); };
ACT.apagaItem = async el => { const c = el.dataset.c; if (!await pergunta('Excluir de vez?')) return; await DB.del(c, el.dataset.id); fecharSheet(); fecharSheet(); voltaLista(c); toast('Excluído', 'ok'); };
ACT.delProd = el => { const id = el.dataset.id, x = S.prodTodos.find(p => p.id === id); if (x) apagaOuEsconde('produtos', x, S.vendas.filter(v => (v.itens || []).some(i => i.id === id)).length + S.ags.filter(a => (a.pagamento?.produtos || []).some(i => i.id === id)).length); };

// --- Fidelidade
// ---- Fidelidade: quantos atendimentos, o que conta selo e qual o prêmio (serviço, produto, desconto ou personalizado)
function cfgFid() { const f = S.bar.fidelidade || {}; return { aviso: f.aviso !== false, recado: !!f.recado, ativo: f.ativo !== false, meta: f.meta || 10, conta: f.conta || 'todos', contaIds: f.contaIds || [], premio: f.premio || { tipo: 'servico', id: (S.servicos.find(x => /^corte$/i.test(x.nome)) || ativosS()[0])?.id } }; }
const fidUnid = n => (cfgFid().conta === 'todos' ? (n === 1 ? 'atendimento' : 'atendimentos') : (n === 1 ? 'corte' : 'cortes'));
const contaSelo = sv => { const f = cfgFid(); return !sv.premio && (f.conta === 'todos' || f.contaIds.includes(sv.id)); };
function premioNome(pr = cfgFid().premio) {
  if (pr.tipo === 'servico') return `${S.servicos.find(x => x.id === pr.id)?.nome || 'Corte'} grátis`;
  if (pr.tipo === 'produto') return `${S.prodTodos.find(x => x.id === pr.id)?.nome || 'Produto'} de brinde`;
  if (pr.tipo === 'desconto') return `${brl(+pr.valor || 0)} de desconto`;
  return pr.nome || 'Prêmio';
}
function valorPremio(prods) {
  const pr = cfgFid().premio;
  if (pr.tipo === 'servico') return +(C.serv.find(x => x.id === pr.id)?.preco ?? S.servicos.find(x => x.id === pr.id)?.preco ?? 0);
  if (pr.tipo === 'produto') return +(prods.find(x => x.id === pr.id)?.preco || 0);
  return +pr.valor || 0;
}
let FD = null;
ACT.cfgFid = () => {
  FD = JSON.parse(JSON.stringify(cfgFid()));
  sheet(`${sh('Cartão fidelidade', 'Dois passos: quantos e qual prêmio')}<div class="frm" id="fdFrm"></div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarFid">${ICO.check}Salvar</button></div>`, 'larga');
  pintaFid();
};
function pintaFid() {
  const f = FD, pr = f.premio, unid = f.conta === 'todos' ? 'atendimentos' : 'cortes';
  const sel = (t, id, v) => pr.tipo === t && (id == null || pr.id === id) && (v == null || +pr.valor === v);
  const prodSel = pr.tipo === 'produto' ? S.produtos.find(x => x.id === pr.id) : null;
  $('#fdFrm').innerHTML = `
    <div class="fid-cartao"><div class="fc-top"><span>${S.bar.logo ? `<img src="${esc(S.bar.logo)}" alt="">` : ''}</span><div><b>${esc(S.bar.nome)}</b><small>Cartão fidelidade</small></div></div>
      <div class="fc-selos">${Array.from({ length: f.meta }, (_, i) => `<i class="${i < Math.min(3, f.meta - 1) ? 'on' : ''} ${i === f.meta - 1 ? 'ult' : ''}">${i === f.meta - 1 ? ICO.gift : i < Math.min(3, f.meta - 1) ? ICO.scissor : i + 1}</i>`).join('')}</div>
      <div class="fc-pr">Assim o cliente vê: complete ${f.meta} ${unid} e ganhe <b>${esc(premioNome(pr))}</b></div></div>

    <div class="fd-passo"><span class="fd-n">1</span><div><b>A cada quantos ${unid} o cliente ganha?</b>
      <div class="fd-meta"><button class="ib big" data-act="fdMeta" data-n="-1" aria-label="Menos">${ICO.minus}</button><b>${f.meta}</b><button class="ib big" data-act="fdMeta" data-n="1" aria-label="Mais">${ICO.plus}</button></div></div></div>

    <div class="fd-passo"><span class="fd-n">2</span><div><b>O que ele ganha?</b><small>Toque em uma opção</small>
      <div class="fd-ops">
        ${ativosS().map(sv => `<button class="fd-op ${sel('servico', sv.id) ? 'on' : ''}" data-act="fdPr" data-t="servico" data-id="${sv.id}">${ICO.scissor}<b>${esc(sv.nome)} grátis</b><small>vale ${brl(sv.preco)}</small></button>`).join('')}
        ${[10, 20, 30].map(v => `<button class="fd-op ${sel('desconto', null, v) ? 'on' : ''}" data-act="fdPr" data-t="desconto" data-v="${v}">${ICO.cash}<b>${brl(v)} de desconto</b><small>na conta</small></button>`).join('')}
        <button class="fd-op ${pr.tipo === 'produto' ? 'on' : ''}" data-act="fdPr" data-t="produto">${ICO.box}<b>${prodSel ? esc(prodSel.nome) : 'Um produto de brinde'}</b><small>${prodSel ? 'toque pra trocar' : 'perfume, bebida, pomada…'}</small></button>
        <button class="fd-op ${pr.tipo === 'livre' ? 'on' : ''}" data-act="fdPr" data-t="livre">${ICO.edit}<b>${pr.tipo === 'livre' && pr.nome ? esc(pr.nome) : 'Escrever outro prêmio'}</b><small>do jeito que quiser</small></button>
      </div>
      ${pr.tipo === 'produto' ? `<div class="fd-prods">${[...S.produtos].sort((a, b) => catDe(a).localeCompare(catDe(b)) || a.nome.localeCompare(b.nome)).map(p => `<button class="fd-p ${pr.id === p.id ? 'on' : ''}" data-act="fdPrId" data-id="${p.id}"><span class="pthumb">${fotoProd(p)}</span><span><b>${esc(p.nome)}</b><small>${brl(p.preco)} · ${p.estoque ?? 0} em estoque</small></span></button>`).join('')}</div>` : ''}
      ${pr.tipo === 'livre' ? `<label class="fld"><span>Escreva o prêmio</span><input data-in="fdNome" value="${esc(pr.nome || '')}" placeholder="Ex.: Corte + barba + uma cerveja"></label>
        <label class="fld"><span>Quanto desconta na conta (R$)</span><input inputmode="decimal" data-in="fdValor" value="${pr.valor || ''}" placeholder="0"></label>` : ''}
    </div></div>

    <details class="fd-mais"><summary>Mais opções</summary>
      <div class="fld"><span>O que conta selo?</span><div class="seg"><button class="${f.conta === 'todos' ? 'on' : ''}" data-act="fdConta" data-c="todos">Qualquer serviço</button><button class="${f.conta !== 'todos' ? 'on' : ''}" data-act="fdConta" data-c="escolher">Só alguns</button></div>
        ${f.conta !== 'todos' ? `<div class="chips wrap" style="margin-top:8px">${ativosS().map(sv => `<button class="chip ${f.contaIds.includes(sv.id) ? 'on' : ''}" data-act="fdContaId" data-id="${sv.id}">${esc(sv.nome)}</button>`).join('')}</div>` : ''}</div>
      <label class="sw"><input type="checkbox" data-in="fdAtivo" ${f.ativo ? 'checked' : ''}><i></i>Fidelidade ligada</label>
    </details>
    <div class="fd-passo"><span class="fd-n">3</span><div><b>Recados automáticos no WhatsApp</b><small>Saem pelo programa do balcão (ou pelo servidor 24 h), das 9h às 20h</small>
      <p class="dica" style="margin:6px 0">✅ O cartão se preenche sozinho assim que o corte é pago. Logo depois do corte a Bia só agradece (dá pra desligar em WhatsApp). Pra convidar a voltar, ela só chama quem cortou há pelo menos ${RECADO_MIN_DIAS} dias, não está no salão, não tem horário marcado e não conversou nos últimos 2 dias.</p>
      <label class="sw"><input type="checkbox" data-in="fdRecado" ${f.recado ? 'checked' : ''}><i></i>Quem está sumindo: chama de volta sozinho (no ritmo de cada cliente, até ${RECADO_DIA} por dia)</label>
    </div></div>
    <div class="fd-passo"><span class="fd-n">4</span><div><b>Aviso quando o cliente passar na frente</b><small>O cliente salva o cartão no Google Carteira (Android). Quando ele passa perto da barbearia, o celular mostra o cartão na tela de bloqueio, <b>só pra quem já está há alguns dias sem cortar</b> (perto do dia em que costuma voltar). Quem cortou há pouco não recebe. Quem decide a distância é o Google.</small>
      <div class="fd-loc"><span>Agora recebem o aviso: <b>${S.clientes.filter(chamarPerto).length}</b> de ${S.clientes.filter(c => c.cartao).length} clientes com cartão</span></div>
      <label class="sw"><input type="checkbox" data-in="fdCarteira" ${(S.bar.carteira ?? (DB.bid === 'bittencourtt')) ? 'checked' : ''}><i></i>Mostrar "Salvar no Google Carteira" no cartão do cliente</label>
      <div class="fd-loc"><span>${S.bar.local ? `📍 Localização marcada (${(+S.bar.local.lat).toFixed(5)}, ${(+S.bar.local.lng).toFixed(5)})` : '📍 Localização da barbearia ainda não marcada'}</span>
        <button class="btn ghost sm" data-act="fdLocal">${S.bar.local ? 'Marcar de novo' : 'Marcar agora'}</button></div>
      <small>Faça isso estando <b>dentro da barbearia</b>, com o celular.</small>
    </div></div>`;
  const bt = $('[data-act=salvarFid]'); if (bt) bt.innerHTML = `${ICO.check}Salvar`;
  if (S._fdMaisAberto) $('.fd-mais').open = true;
  $('.fd-mais').addEventListener('toggle', e => { S._fdMaisAberto = e.target.open; });
}
ACT.fdPr = el => {
  const t = el.dataset.t;
  if (t === 'servico') FD.premio = { tipo: 'servico', id: el.dataset.id };
  else if (t === 'desconto') FD.premio = { tipo: 'desconto', valor: +el.dataset.v };
  else if (t === 'produto') FD.premio = { tipo: 'produto', id: FD.premio.tipo === 'produto' ? FD.premio.id : (S.produtos.find(p => catDe(p) === 'Perfumes') || S.produtos[0])?.id };
  else FD.premio = { tipo: 'livre', nome: FD.premio.tipo === 'livre' ? FD.premio.nome : '', valor: FD.premio.tipo === 'livre' ? FD.premio.valor : 0 };
  pintaFid(); if (t === 'livre') setTimeout(() => $('[data-in=fdNome]')?.focus(), 50);
};
ACT.fdMeta = el => { FD.meta = Math.min(30, Math.max(2, FD.meta + +el.dataset.n)); pintaFid(); };
ACT.fdMetaSet = el => { FD.meta = +el.dataset.n; pintaFid(); };
ACT.fdConta = el => { FD.conta = el.dataset.c; if (FD.conta !== 'todos' && !FD.contaIds.length) FD.contaIds = ativosS().filter(x => /corte/i.test(x.nome)).map(x => x.id); pintaFid(); };
ACT.fdContaId = el => { const id = el.dataset.id; FD.contaIds = FD.contaIds.includes(id) ? FD.contaIds.filter(x => x !== id) : [...FD.contaIds, id]; pintaFid(); };
ACT.fdTipo = el => { FD.premio = { tipo: el.dataset.t, ...(el.dataset.t === 'servico' ? { id: ativosS()[0]?.id } : el.dataset.t === 'produto' ? { id: S.produtos[0]?.id } : el.dataset.t === 'desconto' ? { valor: 20 } : { nome: '', valor: 0 }) }; pintaFid(); };
ACT.fdPrId = el => { FD.premio.id = el.dataset.id; pintaFid(); };
IN.fdAtivo = el => { FD.ativo = el.checked; };
IN.fdAviso = el => { FD.aviso = el.checked; };
IN.fdRecado = el => { FD.recado = el.checked; };
IN.fdCarteira = async el => { await DB.saveBar({ carteira: el.checked }); toast(el.checked ? 'O cartão do cliente agora tem "Salvar no Google Carteira"' : 'Botão do Google Carteira escondido', 'ok'); };
ACT.fdLocal = el => {
  if (!navigator.geolocation) return toast('Este aparelho não informa a localização', 'erro');
  el.disabled = true; el.textContent = 'Procurando…';
  navigator.geolocation.getCurrentPosition(async p => {
    const { latitude: lat, longitude: lng, accuracy } = p.coords;
    if (accuracy > 150 && !await pergunta(`A localização veio com ${Math.round(accuracy)} m de erro. Salvar assim mesmo? (perto da porta e com o GPS ligado fica mais certo)`, 'Salvar', 'Tentar de novo')) { pintaFid(); return; }
    await DB.saveBar({ local: { lat: +lat.toFixed(6), lng: +lng.toFixed(6), em: new Date().toISOString() } }); toast('Localização da barbearia salva', 'ok'); pintaFid();
  }, e => { toast(e.code === 1 ? 'Permita a localização para o site e tente de novo' : 'Não consegui pegar a localização agora', 'erro'); pintaFid(); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
};
IN.fdValor = el => { FD.premio.valor = num(el.value); const b = $('.fc-pr b'); if (b) b.textContent = premioNome(FD.premio); };
IN.fdNome = el => { FD.premio.nome = el.value; const b = $('.fc-pr b'); if (b) b.textContent = premioNome(FD.premio); };
ACT.salvarFid = async () => {
  const f = FD; if (f.premio.tipo === 'livre' && !f.premio.nome?.trim()) return toast('Escreva o prêmio', 'erro');
  if (f.conta !== 'todos' && !f.contaIds.length) return toast('Escolha pelo menos um serviço que conta selo', 'erro');
  await DB.saveBar({ fidelidade: { ativo: f.ativo, meta: f.meta, conta: f.conta, contaIds: f.contaIds, premio: f.premio, aviso: !!f.aviso, recado: !!f.recado } }); fecharSheet(); toast('Fidelidade salva', 'ok'); render();
  republicaCartoes().catch(() => {}); // meta ou prêmio mudou: os cartões dos clientes acompanham
};

// ======================================================= FIDELIDADE DIGITAL
// Cartão do cliente (cartao.html, lê /cartoes/{token}: só primeiro nome, selos, meta e prêmio), ritmo de cada cliente,
// recados automáticos no WhatsApp (selo novo, quem está sumindo, cadeira livre) e o painel "Fidelidade" em Clientes.
const CARTEIRA = 'https://hrsmart-carteira.giliardhangel18.workers.dev'; // cartão no Google Carteira (carteira-worker/)
const RECADO_DIA = 8;           // no máximo 8 recados de "sumido" por dia
const RECADO_INTERVALO = 30;    // o mesmo cliente não recebe outro recado de "sumido" por 30 dias
const tokCartao = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
function linkCartao(c) {
  if (!c?.cartao) return '';
  if (LINK_PRO.ok && DB.modo !== 'demo') return `https://${DB.bid}.hrsmart.app.br/cartao.html?k=${c.cartao}`;
  const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/[^/]*$/, '') : 'https://hrsmart.app.br/barbearia/';
  return `${base}cartao.html?b=${encodeURIComponent(DB.bid)}&k=${c.cartao}${DB.modo === 'demo' ? '&demo' + DemoMarca.qs : ''}`;
}
// Google Carteira avisa "passou perto da barbearia" só pra quem já está há dias sem cortar (perto do dia em que costuma voltar).
// Quem cortou há pouco, tem horário marcado ou pediu "parar" não recebe.
function chamarPerto(c) {
  const d = diasSem(c);
  return !!(S.bar.fidelidade?.perto !== false && c?.cartao && !c.semRecado && d != null && d >= Math.max(RECADO_MIN_DIAS, ritmo(c) - 3) && d <= 180 && !temAgendaFutura(c));
}
// confere 1 vez por hora quem entrou ou saiu da lista do aviso e atualiza o cartão dele (e a Carteira)
let pertoEm = 0;
async function cartoesPerto() {
  if (!S.bar.fidelidade?.ativo || Date.now() - pertoEm < 3600e3) return; pertoEm = Date.now();
  for (const c of S.clientes) {
    if (!c.cartao) continue; const p = chamarPerto(c);
    if (!!c.cartaoPerto === p) continue;
    await DB.set('clientes', c.id, { cartaoPerto: p }); await publicaCartao(c);
  }
}
async function publicaCartao(c, novoSelo = false) {
  if (!c?.cartao || !S.bar.fidelidade?.ativo) return;
  const f = cfgFid();
  await DB.set('cartoes', c.cartao, { perto: chamarPerto(c), nome: prim(c.nome) || 'Cliente', selos: Math.max(0, Math.min(+c.selos || 0, f.meta * 5)), meta: f.meta, premio: premioNome(), novoSelo: !!novoSelo, atualizadoEm: new Date().toISOString() }, false);
  // quem salvou no Google Carteira vê os selos novos lá também
  if ((S.bar.carteira ?? (DB.bid === 'bittencourtt')) && DB.modo !== 'demo') fetch(CARTEIRA + '/atualizar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ b: DB.bid, k: c.cartao }) }).catch(() => {});
}
async function garantirCartao(c) {
  if (!c) return '';
  if (!c.cartao) { c.cartao = tokCartao(); await DB.set('clientes', c.id, { cartao: c.cartao }); }
  await publicaCartao(c); return linkCartao(c);
}
async function republicaCartoes() { for (const c of S.clientes) if (c.cartao) await publicaCartao(c); }
// ritmo: de quantos em quantos dias o cliente costuma voltar (média móvel das últimas visitas)
const ritmo = c => Math.max(7, Math.min(90, Math.round(+c.intervalo || 30)));
const diasSem = c => c.ultimaVisita ? diasEntre(c.ultimaVisita, hoje()) : null;
const temAgendaFutura = c => S.ags.some(a => a.clienteId === c.id && a.data >= hoje() && (a.status === 'confirmado' || a.status === 'pendente'));
const sumindo = c => { const d = diasSem(c); return d != null && d >= Math.max(ritmo(c) + 7, Math.round(ritmo(c) * 1.5)) && d <= 150; };
const recadoRecente = (c, dias) => c.recadoEm && Date.now() - Date.parse(c.recadoEm) < dias * 864e5;
const faltaSelos = c => { const m = cfgFid().meta, s = +c.selos || 0; return s >= m ? 0 : m - s; };
// o que muda no cliente quando ele é atendido (vai junto na mesma gravação da comanda)
function fidNaVisita(c, data) {
  const o = {};
  if (c.ultimaVisita && data > c.ultimaVisita) { const gap = diasEntre(c.ultimaVisita, data); if (gap >= 3 && gap <= 120) o.intervalo = c.intervalo ? Math.round(c.intervalo * .6 + gap * .4) : gap; }
  if (c.recadoEm && !c.recadoVoltou && Date.now() - Date.parse(c.recadoEm) < 45 * 864e5) o.recadoVoltou = data; // voltou depois do recado
  return o;
}
async function fidDepoisDaVisita({ c, selos, visitas, ganhou }) {
  if (!S.bar.fidelidade?.ativo) return;
  const c2 = { ...c, selos, visitas, ultimaVisita: hoje() }, f = cfgFid();
  // cortou e pagou: o cartão já fica preenchido na hora. Nada de mensagem agora (o cliente acabou de sair da cadeira).
  if (c2.cartao || c2.tel) { await garantirCartao(c2); await publicaCartao(c2, ganhou); }
  // primeira vez com cartão: mostra o QR no balcão pro cliente pegar o cartão ali mesmo (sem mandar mensagem)
  if (c2.cartao && !c2.cartaoQR) { await DB.set('clientes', c2.id, { cartaoQR: new Date().toISOString() }); qrCartao(c2, true); }
}
function textoRecado(c, tipo) {
  const f = cfgFid(), n = prim(c.nome) || 'tudo bem', falta = faltaSelos(c), pr = premioNome(), bar = S.bar.nome, lk = linkCartao(c);
  const fid = f.ativo ? (falta ? `Faltam só *${falta}* ${falta === 1 ? 'selo' : 'selos'} pro seu *${pr}* 🎁` : `Seu *${pr}* já tá liberado! 🎁`) : '';
  if (tipo === 'selo') return `Valeu pela visita, ${n}! ✂️ ${falta ? `Seu cartão fidelidade da *${bar}* tá com *${+c.selos || 0}/${f.meta}* selos.\n${fid}` : `Seu cartão fidelidade da *${bar}* completou! 🎁 Seu *${pr}* tá liberado: é só avisar na próxima.`}${lk ? `\n\nSeu cartão: ${lk}` : ''}`;
  if (tipo === 'livre') return `Oi, ${n}! Aqui é a Bia, da *${bar}* 💈 A cadeira tá livre agora. Passando por aqui? É só chegar.${f.ativo && falta ? `\nE ainda conta selo: faltam ${falta} pro seu ${pr}.` : ''}\nOu marca pelo link: ${linkOnline()}`;
  const d = diasSem(c);
  return `Oi, ${n}! Aqui é a Bia, da *${bar}* 💈 Faz ${d} dias do seu último corte.\n${fid}\nBora marcar? ${linkOnline()}${lk ? `\nSeu cartão: ${lk}` : ''}\n\n_Se não quiser receber esses recados, é só responder "parar"._`;
}
// Recado de qualquer aparelho: fica na ficha do cliente e o programa do balcão (ou o servidor 24 h) envia
async function filaRecado(c, tipo) {
  if (!podeRecado(c, tipo)) return false;
  if (tipo !== 'selo' && !c.cartao && S.bar.fidelidade?.ativo) await garantirCartao(c).catch(e => console.warn('cartão', e)); // sem cartão o recado vai assim mesmo
  const em = new Date().toISOString();
  if (DB.modo === 'demo') { // teste: "envia" na hora e aparece nas Conversas
    const tl = telLimpo(c.tel), cv = convDoTel(tl), t = textoRecado(c, tipo);
    await DB.set('conversas', cv?.id || 'wa' + tl, { nome: cv?.nome || c.nome, tel: tl, msgs: [...(cv?.msgs || []), { de: 'bot', t, em, auto: 'fidelidade' }].slice(-300), status: cv?.status || 'bot', naoLidas: cv?.naoLidas || 0, ultimaEm: em });
    if (tipo !== 'selo') await DB.set('clientes', c.id, { recadoEm: em, recadoTipo: tipo, recadoVoltou: null, recados: (c.recados || 0) + 1 });
    return true;
  }
  await DB.set('clientes', c.id, { recadoPend: { tipo, em } });
  return true;
}
let _recRodando = false;
async function recadosFidelidade() {
  if (_recRodando || !S.bar.fidelidade?.ativo || DB.modo === 'demo') return;
  const h = new Date().getHours(); if (h < 9 || h >= 20) return;
  _recRodando = true;
  try {
    // 1) pedidos de qualquer aparelho (selo novo, cadeira livre, chamar de volta)
    for (const c of S.clientes) {
      const p = c.recadoPend; if (!p) continue;
      await DB.set('clientes', c.id, { recadoPend: null }); // tira da fila antes de enviar: nunca manda duas vezes
      if (p.tipo === 'selo' || Date.now() - Date.parse(p.em) > 8 * 3600e3 || !podeRecado(c, p.tipo)) continue; // conferido de novo agora
      const ok = await zapAuto(c.tel, c.nome, textoRecado(c, p.tipo), 'fidelidade');
      if (ok && p.tipo !== 'selo') await DB.set('clientes', c.id, { recadoEm: new Date().toISOString(), recadoTipo: p.tipo, recadoVoltou: null, recados: (c.recados || 0) + 1 });
    }
    // 2) automático: quem passou do ritmo dele
    if (!cfgFid().recado) return;
    const H = hoje(); let n = S.bar.fidRecHoje?.data === H ? +S.bar.fidRecHoje.n || 0 : 0;
    for (const c of candidatosSumindo()) {
      if (n >= RECADO_DIA) break; if (!podeRecado(c, 'sumiu')) continue;
      const ok = await zapAuto(c.tel, c.nome, textoRecado(c, 'sumiu'), 'fidelidade'); if (!ok) continue;
      n++; await DB.set('clientes', c.id, { recadoEm: new Date().toISOString(), recadoTipo: 'sumiu', recadoVoltou: null, recados: (c.recados || 0) + 1 });
      await DB.saveBar({ fidRecHoje: { data: H, n } });
    }
  } finally { _recRodando = false; }
}
// Quando a Bia pode chamar um cliente (vale pra 'sumiu' e 'cadeira livre'; o cartão nunca sai logo depois do corte):
// cortou há pelo menos 7 dias, não está nem esteve no salão hoje, não tem horário marcado, não conversou nas últimas 48 h
// e não recebeu recado recente. Tudo é conferido de novo na hora de enviar.
const RECADO_MIN_DIAS = 7;
const naFilaHoje = c => (S.fila || []).some(f => f.data === hoje() && (f.clienteId === c.id || (c.tel && f.tel && telLimpo(f.tel) === telLimpo(c.tel))));
const conversouRecente = c => { const cv = c.tel && convDoTel(telLimpo(c.tel)); return !!(cv?.ultimaEm && Date.now() - Date.parse(cv.ultimaEm) < 48 * 3600e3); };
function podeRecado(c, tipo) {
  if (!c?.tel || c.semRecado) return false;
  const d = diasSem(c); if (d == null || d < RECADO_MIN_DIAS) return false;            // acabou de cortar: nunca
  if (c.ultimaVisita === hoje() || naFilaHoje(c) || temAgendaFutura(c) || conversouRecente(c)) return false;
  if (tipo === 'sumiu') return sumindo(c) && !recadoRecente(c, RECADO_INTERVALO);
  if (tipo === 'livre') return d >= Math.max(RECADO_MIN_DIAS, ritmo(c) - 3) && d <= 120 && !recadoRecente(c, 7);
  return false;
}
const candidatosSumindo = () => S.clientes.filter(c => podeRecado(c, 'sumiu'))
  .sort((a, b) => (b.visitas || 0) - (a.visitas || 0));
// cliente "no ponto": já está perto do dia em que costuma voltar (bom pra "cadeira livre agora")
const noPonto = () => S.clientes.filter(c => podeRecado(c, 'livre'))
  .sort((a, b) => (diasSem(b) - ritmo(b)) - (diasSem(a) - ritmo(a)));

// ---- ficha do cliente
function fidPerfilHTML(c) {
  if (!S.bar.fidelidade?.ativo) return '';
  const d = diasSem(c), r = ritmo(c), atras = d != null && d > r;
  return `<div class="fdc">
    <div class="fdc-l"><span class="fdc-ic">💳</span><div><b>Cartão digital</b><small>${c.cartao ? 'O cliente vê os selos no celular' : 'Ainda não mandado'}</small></div>
      <div class="fdc-bts">${c.tel ? `<button class="btn primary sm" data-act="fidCartaoZap" data-id="${c.id}">${ICO.wa}Mandar</button>` : ''}<button class="btn ghost sm" data-act="fidCartaoQR" data-id="${c.id}">QR</button><button class="btn ghost sm" data-act="fidCartaoAbrir" data-id="${c.id}">Ver</button></div></div>
    <div class="fdc-r"><div><small>Ritmo</small><b>a cada ~${r} dias</b></div><div><small>Último corte</small><b class="${atras ? 'atr' : ''}">${d == null ? '—' : d === 0 ? 'hoje' : `há ${d} dias`}</b></div>
      <div><small>Recados</small><b>${c.recadoEm ? `${dataCurta(c.recadoEm.slice(0, 10))}${c.recadoVoltou ? ' · voltou ✓' : ''}` : 'nenhum'}</b></div></div>
    ${c.tel ? `<label class="sw"><input type="checkbox" data-in="fidSemRecado" data-id="${c.id}" ${c.semRecado ? '' : 'checked'}><i></i>Recados automáticos pra este cliente</label>` : ''}
  </div>`;
}
ACT.fidCartaoZap = async el => {
  const c = cli(el.dataset.id); if (!c) return; el.disabled = true;
  try { const lk = await garantirCartao(c); const f = cfgFid(), falta = faltaSelos(c);
    window.open(waLink(c.tel, `Oi, ${prim(c.nome)}! Esse é o seu cartão fidelidade da *${S.bar.nome}* 💈\n${falta ? `Você tem *${Math.min(+c.selos || 0, f.meta)}/${f.meta}* selos: faltam ${falta} pro seu *${premioNome()}* 🎁` : `Seu *${premioNome()}* já tá liberado! 🎁`}\n\nAbra e salve na tela inicial: ${lk}`), '_blank');
  } catch (e) { console.warn(e); toast('Não consegui criar o cartão agora. Confira a internet e tente de novo.', 'erro'); } finally { el.disabled = false; }
};
// QR do cartão na tela: o cliente aponta a câmera, abre o cartão e salva no Google Carteira (ou na tela inicial, no iPhone)
function qrCartao(c, primeira) {
  const lk = linkCartao(c); if (!lk) return;
  sheet(`<div class="fd-qr" style="text-align:center"><h2>${primeira ? '💳 Cartão fidelidade de ' : 'Cartão de '}${esc(prim(c.nome) || 'cliente')}</h2>
    <p class="muted">Peça pro cliente <b>apontar a câmera do celular</b> aqui e tocar em <b>Salvar no Google Carteira</b>.</p>
    <div class="fd-qr-box" style="background:#fff;border-radius:18px;padding:14px;width:min(260px,70vw);margin:14px auto">${qrSvg(lk, { margem: 1 })}</div>
    <p class="muted" style="font-size:.9em">Os selos se atualizam sozinhos a cada corte.</p>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">${c.tel ? `<button class="btn ghost" data-act="fidCartaoZap" data-id="${c.id}">${ICO.wa}Mandar no WhatsApp</button>` : ''}<button class="btn primary" data-act="fecharRecibo">Pronto</button></div></div>`);
}
ACT.fidCartaoQR = async el => { const c = cli(el.dataset.id); if (!c) return; try { await garantirCartao(c); qrCartao(c, false); } catch (e) { console.warn(e); toast('Não consegui criar o cartão agora. Tente de novo.', 'erro'); } };
ACT.fidCartaoAbrir = async el => { const c = cli(el.dataset.id); if (!c) return; try { window.open(await garantirCartao(c), '_blank'); } catch (e) { console.warn(e); toast('Não consegui abrir o cartão agora. Tente de novo.', 'erro'); } };
IN.fidSemRecado = async el => { await DB.set('clientes', el.dataset.id, { semRecado: !el.checked }); toast(el.checked ? 'Recados ligados pra este cliente' : 'Este cliente não recebe mais recados automáticos', 'ok'); };
ACT.fidChamar = async el => { const c = cli(el.dataset.id); if (!c) return; if (!podeRecado(c, 'sumiu')) return toast(`Agora não: ${prim(c.nome)} cortou há pouco, tem horário marcado ou conversou com a barbearia nos últimos 2 dias`, 'aviso'); el.disabled = true; await filaRecado(c, 'sumiu'); toast(DB.modo === 'demo' ? `Recado enviado pra ${prim(c.nome)}` : `Recado pra ${prim(c.nome)} na fila: sai pelo programa do balcão`, 'ok'); render(); };

// ---- painel Fidelidade (Clientes › 💳 Fidelidade)
function vFidelidade() {
  const f = cfgFid(), H = hoje(), mes = H.slice(0, 7);
  const comSelo = S.clientes.filter(c => (c.selos || 0) > 0), liberados = S.clientes.filter(c => (c.selos || 0) >= f.meta);
  const doMes = S.clientes.filter(c => c.recadoEm && c.recadoEm.slice(0, 7) === mes).sort((a, b) => (a.recadoVoltou ? 0 : 1) - (b.recadoVoltou ? 0 : 1) || b.recadoEm.localeCompare(a.recadoEm));
  const voltaram = doMes.filter(c => c.recadoVoltou), sum = candidatosSumindo(), quase = S.clientes.filter(c => c.tel && faltaSelos(c) > 0 && faltaSelos(c) <= 2 && (c.selos || 0) > 0);
  S._fid = { fSe: comSelo, fLi: liberados, fRe: doMes, fVo: voltaram };
  const top = S.fidTop || 'vem', base = S.clientes.filter(c => (c.visitas || 0) > 0);
  const lista = top === 'gasta' ? [...base].sort((a, b) => (b.totalGasto || 0) - (a.totalGasto || 0)) : top === 'sumindo' ? S.clientes.filter(sumindo).sort((a, b) => (b.visitas || 0) - (a.visitas || 0)) : [...base].sort((a, b) => (b.visitas || 0) - (a.visitas || 0));
  return `<div class="fdp">
    <div class="fdp-hero">
      <div class="fdp-cart"><div class="fc-top"><span>${S.bar.logo ? `<img src="${esc(S.bar.logo)}" alt="">` : ''}</span><div><b>${esc(S.bar.nome)}</b><small>Cartão digital</small></div><em>3/${f.meta}</em></div>
        <div class="fdp-selos">${Array.from({ length: Math.min(f.meta, 10) }, (_, i) => `<i class="${i < 3 ? 'on' : ''}" style="--d:${i}">${i < 3 ? ICO.check : ''}</i>`).join('')}</div>
        <small>Recompensa: <b>${esc(premioNome())}</b></small></div>
      <div class="fdp-txt"><b>O cartão vai pro celular do cliente</b><span>Ele vê os selos, salva na tela inicial e agenda de lá. Cortou e pagou, o cartão já se preenche sozinho. A Bia só manda mensagem pra quem cortou há uns dias.</span>
        <div class="fdp-sw">${dono() ? ` <label class="sw"><input type="checkbox" data-in="fidAuto" data-k="recado" ${f.recado ? 'checked' : ''}><i></i>Chamar de volta quem está sumindo</label>` : ''}
          <button class="btn ghost sm" data-act="cfgFid">${ICO.gift}Meta e prêmio</button></div></div>
    </div>
    <div class="kpis fdp-k">
      <button class="kpi" data-act="verNum" data-k="fSe"><small>Com selos</small><b>${comSelo.length}</b><span>clientes no cartão</span></button>
      <button class="kpi" data-act="verNum" data-k="fLi"><small>Prêmio liberado</small><b>${liberados.length}</b><span>esperando resgatar</span></button>
      <button class="kpi" data-act="verNum" data-k="fRe"><small>Recados no mês</small><b>${doMes.length}</b><span>chamando de volta</span></button>
      <button class="kpi ok" data-act="verNum" data-k="fVo"><small>Voltaram</small><b>${voltaram.length}</b><span>${doMes.length ? Math.round(voltaram.length / doMes.length * 100) + '% de quem recebeu' : 'depois do recado'}</span></button>
    </div>
    <div class="fdp-box"><div class="fdp-h"><b>Clientes que sumiram este mês</b><span class="ok">${voltaram.length} voltaram ✓</span></div>
      ${doMes.length ? `<div class="fdp-av">${doMes.map((c, i) => `<button class="${c.recadoVoltou ? 'volt' : ''}" style="--d:${i}" data-act="perfil" data-id="${c.id}" title="${esc(c.nome)}${c.recadoVoltou ? ' · voltou' : ''}">${iniciais(c.nome)}</button>`).join('')}</div>`
        : `<p class="dica">Ninguém recebeu recado este mês ainda.${f.recado ? '' : ' Ligue "Chamar de volta quem está sumindo" e o sistema faz sozinho.'}</p>`}</div>
    <div class="fdp-duas">
      <div class="fdp-box"><div class="fdp-h"><b>Passaram do ritmo</b><span>${sum.length}</span></div>
        ${sum.slice(0, 8).map(c => `<div class="fdp-l"><button class="fdp-n" data-act="perfil" data-id="${c.id}"><i>${iniciais(c.nome)}</i><span><b>${esc(c.nome)}</b><small>corta a cada ~${ritmo(c)} dias · há ${diasSem(c)} dias</small></span></button><button class="btn sm primary" data-act="fidChamar" data-id="${c.id}">Chamar</button></div>`).join('') || '<p class="dica">Todo mundo no ritmo 👌</p>'}
      </div>
      <div class="fdp-box"><div class="fdp-h"><b>Quase no prêmio</b><span>${quase.length}</span></div>
        ${quase.slice(0, 8).map(c => `<div class="fdp-l"><button class="fdp-n" data-act="perfil" data-id="${c.id}"><i>${iniciais(c.nome)}</i><span><b>${esc(c.nome)}</b><small>faltam ${faltaSelos(c)} pro ${esc(premioNome())}</small></span></button><span class="selos">${Array.from({ length: f.meta }, (_, i) => `<i class="${i < (c.selos || 0) ? 'on' : ''}"></i>`).join('')}</span></div>`).join('') || '<p class="dica">Ninguém a 1 ou 2 selos do prêmio agora.</p>'}
      </div>
    </div>
    <button class="fdp-livre" data-act="fidLivre"><span>📣</span><div><b>Cadeira livre agora</b><small>Avisa no WhatsApp quem está perto do dia de cortar</small></div>${ICO.r}</button>
    <div class="fdp-box"><div class="fdp-h"><b>Top 20 clientes</b></div>
      <div class="seg fdp-seg">${[['vem', 'Vem mais'], ['gasta', 'Gasta mais'], ['sumindo', 'Sumindo']].map(([k, t]) => `<button class="${top === k ? 'on' : ''}" data-act="fidTop" data-k="${k}">${t}</button>`).join('')}</div>
      ${lista.slice(0, 20).map((c, i) => `<button class="fdp-t" data-act="perfil" data-id="${c.id}"><em>${i + 1}</em><i>${iniciais(c.nome)}</i><span><b>${esc(c.nome)}</b><small>${top === 'sumindo' ? `há ${diasSem(c)} dias · corta a cada ~${ritmo(c)}` : `cliente fiel · a cada ~${ritmo(c)} dias`}</small></span><b>${top === 'gasta' ? brl(c.totalGasto) : `${c.visitas || 0} ${(c.visitas || 0) === 1 ? 'corte' : 'cortes'}`}</b></button>`).join('') || '<p class="dica">Sem clientes aqui.</p>'}
    </div>
  </div>`;
}
ACT.fidTop = el => { S.fidTop = el.dataset.k; render(); };
IN.fidAuto = async el => {
  const k = el.dataset.k, v = el.checked, f = { ...(S.bar.fidelidade || {}) }; f[k] = v;
  await DB.saveBar({ fidelidade: f });
  toast(k === 'aviso' ? (v ? 'O cartão sai sozinho no WhatsApp depois de cada visita' : 'Envio do cartão desligado') : (v ? `Ligado: chama de volta quem passou do ritmo (até ${RECADO_DIA} por dia, das 9h às 20h)` : 'Recado automático desligado'), 'ok');
};
let FL = null;
ACT.fidLivre = () => {
  const c = noPonto().slice(0, 12); FL = new Set(c.slice(0, 5).map(x => x.id));
  if (!c.length) return toast('Ninguém perto do dia de cortar agora', 'aviso');
  sheet(`${sh('📣 Cadeira livre agora', 'Quem está perto do dia de cortar. Marque quem avisar.')}
    <div class="frm"><div class="fdp-pick">${c.map(x => `<label class="fdp-p"><input type="checkbox" data-in="flPick" data-id="${x.id}" ${FL.has(x.id) ? 'checked' : ''}><i>${iniciais(x.nome)}</i><span><b>${esc(x.nome)}</b><small>há ${diasSem(x)} dias · costuma vir a cada ~${ritmo(x)}</small></span></label>`).join('')}</div>
    <p class="dica" style="margin-top:10px">Mensagem: “A cadeira tá livre agora na ${esc(S.bar.nome)}. Passando por aqui? É só chegar.”</p></div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="flEnviar">${ICO.wa}Avisar</button></div>`);
};
IN.flPick = el => { el.checked ? FL.add(el.dataset.id) : FL.delete(el.dataset.id); };
ACT.flEnviar = async el => {
  if (!FL?.size) return toast('Marque pelo menos um cliente', 'erro'); el.disabled = true;
  let n = 0; for (const id of FL) { const c = cli(id); if (c && await filaRecado(c, 'livre')) n++; }
  fecharSheet(); toast(DB.modo === 'demo' ? `Aviso enviado pra ${n} ${n === 1 ? 'cliente' : 'clientes'}` : `${n} ${n === 1 ? 'aviso' : 'avisos'} na fila: saem pelo programa do balcão agora`, 'ok'); render();
};
if (DB.modo === 'demo') window.__fidTeste = { podeRecado, fidNaVisita, fidDepoisDaVisita, textoRecado, ritmo, sumindo, candidatosSumindo, linkCartao };
// teste: deixa o painel com cara de uso (recados do mês, alguns voltaram)
async function fidDemo() {
  if (DB.modo !== 'demo' || S._fidDemo || S.clientes.some(c => c.recadoEm)) return; S._fidDemo = true;
  const H = hoje(), cs = [...S.clientes].filter(c => c.tel && !sumindo(c)).sort(() => Math.random() - .5).slice(0, 12);
  for (const [i, c] of cs.entries()) {
    const dia = addDays(H, -Math.min(new Date().getDate() - 1, 2 + i)), volt = i % 3 !== 2;
    await DB.set('clientes', c.id, { recadoEm: dia + 'T10:30:00', recadoTipo: 'sumiu', recados: 1, recadoVoltou: volt ? addDays(dia, 2 + (i % 4)) : null, intervalo: 14 + (i % 4) * 7 });
  }
}

// --- Online
ACT.cfgOnline = () => {
  const o = S.bar.online || {};
  sheet(`${sh('Agendamento online', 'Página onde o cliente escolhe serviço, barbeiro e horário sozinho')}<div class="frm">
    <label class="sw"><input type="checkbox" id="oAt" ${o.ativo ? 'checked' : ''}><i></i>Aceitar agendamentos pelo link</label>
    <label class="sw"><input type="checkbox" id="oAuto" ${o.autoConfirmar ? 'checked' : ''}><i></i>Confirmar automaticamente (sem eu aprovar)</label>
    <div class="fld2"><label class="fld"><span>Até quantos dias à frente</span><input type="number" id="oDias" min="1" max="60" value="${o.diasMax || 15}"></label>
    <label class="fld"><span>Antecedência mínima (min)</span><input type="number" id="oAnt" min="0" step="15" value="${o.antecedenciaMin ?? 30}"></label></div>
    <label class="fld"><span>Recado na página (opcional)</span><input id="oMsg" value="${esc(o.recado || '')}" placeholder="Ex.: Tolerância de 10 minutos de atraso"></label>
  </div><div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarOnline">${ICO.check}Salvar</button></div>`);
};
ACT.salvarOnline = async () => { await DB.saveBar({ online: { ativo: $('#oAt').checked, autoConfirmar: $('#oAuto').checked, diasMax: +$('#oDias').value || 15, antecedenciaMin: +$('#oAnt').value || 0, recado: $('#oMsg').value.trim() } }); fecharSheet(); toast('Salvo', 'ok'); };


// ======================================================= BALCÃO (ordem de chegada + agenda)
const TOLERANCIA = 5; // minutos de tolerância para o cliente aparecer
const minDeISO = iso => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };
const agoraISO = () => new Date().toISOString();
const filaHoje = () => S.fila.filter(f => f.data === hoje());

/**
 * Planeja o resto do dia: quem está cortando, quando cada agendado deve começar
 * e em que horário/barbeiro cada cliente da fila de chegada vai ser atendido.
 * Agendados têm prioridade; a fila ocupa os buracos, por ordem de chegada.
 */
// ======================================================= TEMPO REAL DE CADA SERVIÇO (o sistema aprende)
// A cada corte finalizado guarda início e fim reais. A previsão usa a mediana dos últimos 20 do mesmo barbeiro e do mesmo serviço.
const comboDe = sv => (sv || []).map(x => x.id).sort().join('+');
let _tRef = null, _t = null;
function temposAprendidos() {
  if (_tRef === S.ags && _t) return _t; _tRef = S.ags;
  // corte que ficou aberto esquecido (começou e só cobrou bem depois) não entra na média
  const am = S.ags.filter(a => a.status === 'concluido' && a.inicioReal && a.fimReal && !a.lancadoDepois).map(a => ({ b: a.barbeiroId, c: comboDe(a.servicos), d: (new Date(a.terminouEm || a.fimReal) - new Date(a.inicioReal)) / 6e4, em: a.fimReal, base: durServ(a.servicos || []) }))
    .filter(x => x.d >= Math.max(4, x.base * 0.4) && x.d <= Math.min(240, Math.max(x.base * 2.2, x.base + 30))).sort((x, y) => y.em.localeCompare(x.em));
  const med = l => { const v = l.slice(0, 20).map(x => x.d).sort((a, b) => a - b), m = v.length >> 1; return Math.round(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2); };
  const grp = f => { const o = {}; am.forEach(x => (o[f(x)] = o[f(x)] || []).push(x)); for (const k in o) o[k] = { n: o[k].length, med: med(o[k]) }; return o; };
  return (_t = { bc: grp(x => x.b + '|' + x.c), c: grp(x => x.c), n: am.length });
}
function tempoInfo(bid, sv) { const t = temposAprendidos(), c = comboDe(sv), a = t.bc[bid + '|' + c]; if (a && a.n >= 5) return { min: a.med, n: a.n, de: 'barbeiro' }; const g = t.c[c]; if (g && g.n >= 5) return { min: g.med, n: g.n, de: 'geral' }; return null; }
function duracaoPrevista(bid, sv, padrao) { return tempoInfo(bid, sv)?.min || padrao; }

function planoBalcao() {
  const H = hoje(), agora = agoraMin(), hor = horarioDoDia(S.bar, H), fimDia = toMin(hor.fim);
  const barbs = ativosB();
  const agsHoje = S.ags.filter(a => a.data === H);
  const P = { barb: {}, fila: [], ags: [], alertas: [], agora, fimDia };
  for (const b of barbs) {
    // cliente com produto agindo (luzes, platinado…) não prende o barbeiro: ele pode atender outro enquanto isso
    const atual = agsHoje.find(a => a.barbeiroId === b.id && a.status === 'atendendo' && !a.agindoEm);
    const agindo = agsHoje.filter(a => a.barbeiroId === b.id && a.status === 'atendendo' && a.agindoEm);
    let livre = agora, termina = null;
    if (atual) {
      const ini = atual.inicioReal ? minDeISO(atual.inicioReal) : toMin(atual.hora);
      termina = atual.terminouEm ? minDeISO(atual.terminouEm) : ini + duracaoPrevista(b.id, atual.servicos, atual.duracao || 30); livre = Math.max(agora, termina);
    }
    // pausas (almoço, saída) do barbeiro hoje
    const aus = ausDe(b.id, H).map(x => ({ ini: toMin(x.ini), fim: toMin(x.fim), tipo: 'aus', ref: x })).filter(x => x.fim > agora);
    const fora = aus.find(x => x.ini <= agora && agora < x.fim);
    if (fora && !atual) livre = Math.max(livre, fora.fim);
    const pulaPausa = t => { let mudou = true; while (mudou) { mudou = false; for (const x of aus) if (t >= x.ini && t < x.fim) { t = x.fim; mudou = true; } } return t; };
    // agendados que ainda vão acontecer
    const pend = agsHoje.filter(a => a.barbeiroId === b.id && ['confirmado', 'pendente'].includes(a.status)).sort((x, y) => x.hora.localeCompare(y.hora));
    const blocos = []; let cursor = livre;
    for (const a of pend) {
      const h = toMin(a.hora), chegou = !!a.chegouEm;
      const estourou = !chegou && agora > h + TOLERANCIA;
      if (estourou) { P.alertas.push({ tipo: 'ag', a, min: agora - h }); continue; } // tolerância esgotada: não segura a cadeira
      const dur = duracaoPrevista(b.id, a.servicos, a.duracao || 30);
      const choque = aus.find(x => h < x.fim && h + dur > x.ini);
      if (choque) P.alertas.push({ tipo: 'choque', a, x: choque.ref });
      let ini = pulaPausa(Math.max(h, cursor)); const p2 = aus.find(x => ini < x.ini && ini + dur > x.ini); if (p2) ini = pulaPausa(p2.fim);
      const fim = ini + dur;
      blocos.push({ ini, fim, tipo: 'ag', ref: a });
      P.ags.push({ a, previsto: ini, atraso: Math.max(0, ini - h), esperando: !chegou && agora >= h, chegou });
      cursor = fim;
    }
    blocos.push(...aus);
    P.barb[b.id] = { b, atual, agindo, termina, livre, blocos, ultimaFila: -1, fora: fora?.ref, aus };
  }
  // fila de chegada, por ordem
  const fila = filaHoje().filter(f => ['esperando', 'chamado'].includes(f.status)).sort((x, y) => (x.ordem || 0) - (y.ordem || 0));
  for (const f of fila) {
    if (f.status === 'chamado' && f.chamadoEm && agora - minDeISO(f.chamadoEm) > TOLERANCIA) P.alertas.push({ tipo: 'fila', f, min: agora - minDeISO(f.chamadoEm) });
    const durDe = bid => duracaoPrevista(bid, f.servicos, f.duracao || 30);
    const cands = f.barbeiroId && f.barbeiroId !== 'qualquer' ? [f.barbeiroId] : barbs.map(b => b.id);
    let melhor = null;
    for (const bid of cands) {
      const pb = P.barb[bid]; if (!pb) continue;
      let t = Math.max(pb.livre, pb.ultimaFila); const dur = durDe(bid);
      for (const bl of pb.blocos.slice().sort((x, y) => x.ini - y.ini)) {
        if (bl.fim <= t) continue;
        if (t + dur <= bl.ini) break; // cabe antes deste agendado
        t = Math.max(t, bl.fim);
      }
      if (!melhor || t < melhor.t) melhor = { t, bid };
    }
    if (!melhor) continue;
    // se o cliente escolheu um barbeiro, mostra quando sairia com outro (sem reservar)
    let alt = null;
    if (cands.length === 1) for (const b of barbs) {
      if (b.id === melhor.bid) continue; const pb2 = P.barb[b.id];
      let t = Math.max(pb2.livre, pb2.ultimaFila); const dur = durDe(b.id);
      for (const bl of pb2.blocos.slice().sort((x, y) => x.ini - y.ini)) { if (bl.fim <= t) continue; if (t + dur <= bl.ini) break; t = Math.max(t, bl.fim); }
      if (t + 30 <= melhor.t && (!alt || t < alt.t)) alt = { t, bid: b.id };
    }
    const pb = P.barb[melhor.bid], dur = durDe(melhor.bid);
    pb.blocos.push({ ini: melhor.t, fim: melhor.t + dur, tipo: 'fila', ref: f });
    pb.ultimaFila = melhor.t;
    P.fila.push({ f, inicio: melhor.t, barbeiroId: melhor.bid, espera: Math.max(0, melhor.t - agora), foraHora: melhor.t + dur > fimDia, alt });
  }
  // próximo de cada barbeiro
  for (const id in P.barb) { const pb = P.barb[id]; pb.blocos.sort((x, y) => x.ini - y.ini); pb.proximo = pb.blocos.find(x => x.tipo !== 'aus') || null; }
  return P;
}

// ======================================================= INÍCIO DO BARBEIRO (celular dele)
// Ganhos do barbeiro: só a parte dele (comissão), nunca o total da barbearia
// meses fora da janela carregada (ou o ano inteiro) são buscados uma vez e guardados
function mgDados(me, conc, de, ate) {
  if (S.janela && de >= S.janela[0] && ate <= S.janela[1]) return conc;
  const k = me + de + ate; S.mgCache = S.mgCache || {};
  if (S.mgCache[k]) return S.mgCache[k];
  S.mgCache[k] = null;
  if (!S['mgBusca' + k]) { S['mgBusca' + k] = 1; DB.query('agendamentos', { campo: 'data', de: addDays(de, -3), ate: addDays(ate, 3) }).then(arr => { S.mgCache[k] = arr.filter(a => a.barbeiroId === me && a.status === 'concluido' && a.pagamento); render(); }).catch(() => { S['mgBusca' + k] = 0; }); }
  return null;
}
function meusGanhos(me, conc0, fixo) {
  const per = S.mgPer || 'mes', H = hoje();
  const faixa = per === 'dia' ? [S.mgDia || H, S.mgDia || H] : per === 'mes' ? [(S.mgMes || H.slice(0, 7)) + '-01', (S.mgMes || H.slice(0, 7)) + '-31'] : [(S.mgAno || +H.slice(0, 4)) + '-01-01', (S.mgAno || +H.slice(0, 4)) + '-12-31'];
  const conc = mgDados(me, conc0, faixa[0], faixa[1]);
  if (!conc) return `<div class="card mg"><h3>${ICO.cash} Seus ganhos</h3><p class="muted">Carregando…</p></div>`;
  const val = a => fixo ? 1 : (+a.pagamento.comissao || 0), fmt = v => fixo ? `${v} corte${v === 1 ? '' : 's'}` : brl(v);
  const seg = `<div class="seg mg-seg">${[['dia', 'Dia'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, t]) => `<button class="${per === k ? 'on' : ''}" data-act="mgPer" data-p="${k}">${t}</button>`).join('')}</div>`;
  let cab = '', linhas = '', tot = 0;
  if (per === 'dia') {
    const d = S.mgDia || H, x = conc.filter(a => diaPago(a) === d).sort((a, b) => (a.hora || '').localeCompare(b.hora || ''));
    tot = x.reduce((t, a) => t + val(a), 0);
    cab = `<button class="ib" data-act="mgMv" data-n="-1">${ICO.l}</button><b>${d === H ? 'Hoje' : dataCurta(d)}</b><button class="ib" data-act="mgMv" data-n="1" ${d >= H ? 'disabled' : ''}>${ICO.r}</button>`;
    linhas = x.map(a => `<div class="dre"><span>${a.hora || ''} · ${esc(a.clienteNome || 'Cliente')}<small> · ${esc((a.servicos || []).map(sv => sv.nome).join(' + '))}</small></span><b>${fixo ? '✓' : brl(val(a))}</b></div>`).join('');
  } else if (per === 'mes') {
    const m = S.mgMes || H.slice(0, 7), x = conc.filter(a => diaPago(a).slice(0, 7) === m), dias = {};
    x.forEach(a => { const d = diaPago(a); dias[d] = (dias[d] || 0) + val(a); }); tot = x.reduce((t, a) => t + val(a), 0);
    cab = `<button class="ib" data-act="mgMv" data-n="-1">${ICO.l}</button><b>${MES_LONGO[+m.slice(5) - 1]} ${m.slice(0, 4)}</b><button class="ib" data-act="mgMv" data-n="1" ${m >= H.slice(0, 7) ? 'disabled' : ''}>${ICO.r}</button>`;
    linhas = Object.keys(dias).sort().reverse().map(d => `<div class="dre"><span>${dataCurta(d)}<small> · ${x.filter(a => diaPago(a) === d).length} corte(s)</small></span><b>${fmt(dias[d])}</b></div>`).join('');
  } else {
    const y = S.mgAno || +H.slice(0, 4), x = conc.filter(a => +diaPago(a).slice(0, 4) === y), ms = {};
    x.forEach(a => { const k = diaPago(a).slice(0, 7); ms[k] = (ms[k] || 0) + val(a); }); tot = x.reduce((t, a) => t + val(a), 0);
    cab = `<button class="ib" data-act="mgMv" data-n="-1">${ICO.l}</button><b>${y}</b><button class="ib" data-act="mgMv" data-n="1" ${y >= +H.slice(0, 4) ? 'disabled' : ''}>${ICO.r}</button>`;
    linhas = Object.keys(ms).sort().reverse().map(k => `<div class="dre"><span>${MES_LONGO[+k.slice(5) - 1]}<small> · ${x.filter(a => diaPago(a).slice(0, 7) === k).length} corte(s)</small></span><b>${fmt(ms[k])}</b></div>`).join('');
  }
  return `<div class="card mg"><h3>${ICO.cash} Seus ganhos <span class="muted">· só a sua parte${fixo ? '' : ` (${barb(me).comissao || 0}%)`}</span></h3>${seg}
    <div class="mg-nav">${cab}</div>
    <div class="mg-tot"><small>${fixo ? 'Cortes' : 'Sua parte'}</small><b>${fmt(tot)}</b></div>
    ${linhas || '<p class="muted">Nada nesse período.</p>'}</div>`;
}
ACT.mgPer = el => { S.mgPer = el.dataset.p; render(); };
ACT.mgMv = el => { const n = +el.dataset.n, H = hoje(), per = S.mgPer || 'mes';
  if (per === 'dia') { const d = new Date((S.mgDia || H) + 'T12:00:00'); d.setDate(d.getDate() + n); const k = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; S.mgDia = k > H ? H : k; garantirJanela?.(S.mgDia); }
  else if (per === 'mes') { const m = mesAdd(S.mgMes || H.slice(0, 7), n); S.mgMes = m > H.slice(0, 7) ? H.slice(0, 7) : m; }
  else S.mgAno = Math.min(+H.slice(0, 4), (S.mgAno || +H.slice(0, 4)) + n);
  render(); };
// Tempo de cada corte: do "Começar" até o "Terminei" (ou até receber, se ele não marcar). Só os cortes do próprio barbeiro.
function tempoCorte(a) {
  if (a.lancadoDepois || !a.inicioReal || !(a.terminouEm || a.fimReal)) return null; // lançado depois não tem tempo de verdade
  const d = Math.round((new Date(a.terminouEm || a.fimReal) - new Date(a.inicioReal)) / 6e4), base = durServ(a.servicos || []) || a.duracao || 30;
  if (a.voltouEm || a.agindoEm) return { d, base, por: 'teve produto agindo' };
  if (d < Math.max(4, base * 0.4)) return { d, base, por: 'curto demais, fora da média' };
  if (d > Math.min(240, Math.max(base * 2.2, base + 30))) return { d, base, por: 'ficou aberto, fora da média' };
  return { d, base, ok: 1 };
}
const minTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${pad(m % 60)}`;
const difTxt = (d, base) => { const x = d - base; return Math.abs(x) < 2 ? '<i class="tc-d">no tempo</i>' : x < 0 ? `<i class="tc-d ok">${-x} min a menos</i>` : `<i class="tc-d mais">${x} min a mais</i>`; };
function meusTempos(conc, fixo, op = {}) { // op.dono: visão do administrador (faturamento por hora no lugar da comissão)
  const per = S.tcPer || 'dia', H = hoje(), de = per === 'dia' ? H : per === 'sem' ? addDays(H, -6) : H.slice(0, 7) + '-01';
  const com = l => l.map(a => ({ a, t: tempoCorte(a) })).filter(x => x.t), media = l => l.length ? Math.round(l.reduce((t, x) => t + x.t.d, 0) / l.length) : 0;
  const todos = com(conc.filter(a => a.data >= de && a.data <= H)).sort((x, y) => y.a.inicioReal.localeCompare(x.a.inicioReal)), bons = todos.filter(x => x.t.ok);
  const mesOk = com(conc.filter(a => a.data.slice(0, 7) === H.slice(0, 7))).filter(x => x.t.ok), md = media(bons), mm = media(mesOk);
  const min = bons.reduce((t, x) => t + x.t.d, 0), ganho = bons.reduce((t, x) => t + (op.dono ? +(x.a.pagamento.servicosTotal ?? x.a.pagamento.total) || 0 : +x.a.pagamento.comissao || 0), 0), rap = bons.length ? bons.reduce((p, x) => x.t.d < p.t.d ? x : p) : null;
  const sv = {}; bons.forEach(x => { const k = (x.a.servicos || []).map(s => s.nome).join(' + ') || 'Corte'; (sv[k] = sv[k] || []).push(x); });
  const lim = S.tcTudo ? todos.length : 6;
  return `<div class="card tc"><h3>${ICO.clock} ${op.dono ? `Cortes de ${esc(op.nome)}` : 'Tempo dos seus cortes'}</h3>
    ${op.dono ? '' : tcSeg(per)}
    ${bons.length ? `<div class="tc-k"><div><small>Tempo médio</small><b>${minTxt(md)}</b></div><div><small>Mais rápido</small><b>${minTxt(rap.t.d)}</b></div><div><small>${op.dono ? 'Fatura por hora' : fixo ? 'Cortes' : 'Ganho por hora'}</small><b>${fixo ? bons.length : brl(ganho / min * 60)}</b></div></div>
    ${per === 'dia' && mesOk.length > bons.length ? `<p class="muted tc-n">${op.dono ? 'A' : 'Sua'} média do mês é ${minTxt(mm)}.</p>` : ''}
    <h4>Por serviço</h4>${Object.entries(sv).sort((a, b) => b[1].length - a[1].length).map(([n, l]) => `<div class="dre"><span>${esc(n)}<small> · ${l.length} vez${l.length === 1 ? '' : 'es'}</small></span><b>${minTxt(media(l))}</b></div>`).join('')}` : `<p class="muted">${todos.length ? 'Ainda não há corte com tempo certo pra fazer a média.' : per === 'dia' ? 'Nenhum corte com tempo marcado hoje.' : 'Nenhum corte com tempo marcado nesse período.'}</p>`}
    ${todos.length ? `<h4>Cada corte</h4>${todos.slice(0, lim).map(({ a, t }) => `<div class="tc-l"><span><b>${esc(a.clienteNome || 'Cliente')}</b><small>${per === 'dia' ? '' : dataCurta(a.data) + ' · '}${toHM(minDeISO(a.inicioReal))} às ${toHM(minDeISO(a.terminouEm || a.fimReal))} · ${esc((a.servicos || []).map(s => s.nome).join(' + ') || 'Corte')}</small></span><span class="tc-t"><b>${minTxt(t.d)}</b>${t.ok ? difTxt(t.d, t.base) : `<i class="tc-d">${t.por}</i>`}</span></div>`).join('')}
    ${todos.length > 6 ? `<button class="btn full tc-v" data-act="tcTudo">${S.tcTudo ? 'Mostrar menos' : `Ver todos (${todos.length})`}</button>` : ''}` : ''}</div>`;
}
const tcSeg = per => `<div class="seg mg-seg">${[['dia', 'Hoje'], ['sem', '7 dias'], ['mes', 'Mês']].map(([k, t]) => `<button class="${per === k ? 'on' : ''}" data-act="tcPer" data-p="${k}">${t}</button>`).join('')}</div>`;
// Administrador: o tempo de cada barbeiro. Entra pela faixa no topo do Balcão e da Agenda, pelo menu do lado e pelos atalhos em Ajustes.
const concDe = bid => S.ags.filter(a => a.barbeiroId === bid && a.status === 'concluido' && a.pagamento);
function tcResumo(bid, per) {
  const H = hoje(), de = per === 'dia' ? H : per === 'sem' ? addDays(H, -6) : H.slice(0, 7) + '-01';
  const l = concDe(bid).filter(a => a.data >= de && a.data <= H).map(tempoCorte).filter(t => t?.ok);
  return { n: l.length, med: l.length ? Math.round(l.reduce((t, x) => t + x.d, 0) / l.length) : 0, rap: l.length ? Math.min(...l.map(x => x.d)) : 0 };
}
function faixaTempos() {
  if (!dono()) return '';
  const l = ativosB().map(b => ({ b, r: tcResumo(b.id, 'dia') })).filter(x => x.r.n);
  return `<button class="tc-fx" data-act="ir" data-v="tempos">${ICO.clock}<span><b>Tempo dos cortes</b><small>${l.length ? 'Média de hoje: ' + l.map(x => `${esc(curto(x.b.nome))} ${minTxt(x.r.med)}`).join(' · ') : 'Veja quanto cada barbeiro leva em cada corte'}</small></span>${ICO.r}</button>`;
}
function vTempos() {
  const per = S.tcPer || 'dia', bs = ativosB(), sel = bs.find(b => b.id === S.tcB), ag = agoraMin(), P = planoBalcao();
  const ativo = sel || bs.find(x => tcResumo(x.id, per).n) || bs[0];
  const linha = b => { const r = tcResumo(b.id, per), at = P.barb[b.id]?.atual, m = at ? Math.max(0, (at.terminouEm ? minDeISO(at.terminouEm) : ag) - (at.inicioReal ? minDeISO(at.inicioReal) : toMin(at.hora))) : 0;
    return `<button class="tc-bb ${ativo?.id === b.id ? 'on' : ''}" data-act="tcB" data-b="${b.id}" aria-pressed="${ativo?.id === b.id}"><span><b>${esc(curto(b.nome))}</b><small>${r.n ? `${r.n} corte${r.n === 1 ? '' : 's'} · mais rápido ${minTxt(r.rap)}` : 'Sem corte com tempo marcado'}${at ? `<br>${at.terminouEm ? 'Terminou' : 'Cortando'} ${esc(prim(at.clienteNome))} · ${minTxt(m)}` : ''}</small></span><span class="tc-bm"><b>${r.n ? minTxt(r.med) : '–'}</b><small>média</small></span></button>`; };
  return `${topo('Tempo dos cortes', 'Quanto cada barbeiro leva em cada corte')}
  <div class="meu tc-dono"><div class="card tc">${tcSeg(per)}<div class="tc-bs">${bs.map(linha).join('')}</div><p class="muted tc-n">Toque no nome pra ver corte por corte.</p></div>
  ${ativo ? meusTempos(concDe(ativo.id), false, { dono: 1, nome: curto(ativo.nome) }) : ''}</div>`;
}
ACT.tcB = el => { S.tcB = el.dataset.b; S.tcTudo = 0; render(); };
ACT.tcPer = el => { S.tcPer = el.dataset.p; S.tcTudo = 0; render(); };
ACT.tcTudo = () => { S.tcTudo = !S.tcTudo; render(); };
ACT.terminei = async el => { el.disabled = true; try { await DB.set('agendamentos', el.dataset.id, { terminouEm: agoraISO() }); toast('Tempo marcado. Agora é só o balcão receber', 'ok'); } catch (e) { el.disabled = false; toast('Não salvou. Tente de novo', 'erro'); } };
ACT.naoTerminei = async el => { el.disabled = true; try { await DB.set('agendamentos', el.dataset.id, { terminouEm: null }); toast('Voltou a contar o tempo'); } catch (e) { el.disabled = false; toast('Não salvou. Tente de novo', 'erro'); } };
function minhaCadeira(atual, pb, prox, me, agora, fora) {
  if (atual) {
    const ini = atual.inicioReal ? minDeISO(atual.inicioReal) : toMin(atual.hora), prev = duracaoPrevista(me, atual.servicos, atual.duracao || 30), fim = atual.terminouEm ? minDeISO(atual.terminouEm) : agora, m = Math.max(0, fim - ini);
    return `<div class="tc-ag"><div class="tc-c"><b>${minTxt(m)}</b><small>${atual.terminouEm ? 'foi o tempo' : `de uns ${prev}`}</small></div><span><b>${esc(atual.clienteNome)}</b><small>${esc((atual.servicos || []).map(s => s.nome).join(' + ') || 'Corte')} · começou às ${toHM(ini)}</small></span></div>
      <div class="tc-b" role="progressbar" aria-valuemin="0" aria-valuemax="${prev}" aria-valuenow="${Math.min(m, prev)}" aria-label="Tempo do corte"><i class="${m > prev ? 'mais' : ''}" style="width:${Math.min(100, Math.round(m / prev * 100))}%"></i></div>
      ${atual.terminouEm ? `<p class="muted tc-n">Terminou às ${toHM(fim)}. Falta o balcão receber.</p><button class="btn full" data-act="naoTerminei" data-id="${atual.id}">Ainda não terminei</button>` : `<button class="btn primary full tc-go" data-act="terminei" data-id="${atual.id}">${ICO.check}Terminei</button>`}`;
  }
  const p = fora ? null : prox[0], aqui = p && (p.tipo === 'ag' ? p.ref.chegouEm : naBarbearia(p.ref, 'fila'));
  return `<p class="muted">Ninguém cortando com você agora.</p>${aqui ? `<button class="btn primary full tc-go" data-act="${p.tipo === 'ag' ? 'iniciar' : 'iniciarFila'}" data-id="${p.ref.id}" data-b="${me}">${ICO.play}Começar ${esc(prim(p.tipo === 'ag' ? p.ref.clienteNome : p.ref.nome))}</button>` : ''}`;
}
function vMeu() {
  const me = meuBarbeiro(), b = barb(me), H = hoje(), mes = H.slice(0, 7), agora = agoraMin();
  const conc = S.ags.filter(a => a.barbeiroId === me && a.status === 'concluido' && a.pagamento);
  const cHoje = conc.filter(a => a.data === H), cMes = conc.filter(a => a.data.slice(0, 7) === mes);
  const soma = arr => arr.reduce((t, a) => t + (+a.pagamento.comissao || 0), 0);
  const fixo = b.comissao === 0 || b.comissao == null;
  const P = planoBalcao(), pb = P.barb[me] || { blocos: [] };
  const atual = pb.atual;
  const prox = pb.blocos.filter(x => x.tipo !== 'aus' && x.fim > agora);
  const filaGeral = P.fila.filter(x => !x.f.barbeiroId || x.f.barbeiroId === 'qualquer').filter(x => x.barbeiroId !== me);
  const meus = S.ausencias.filter(x => x.barbeiroId === me && x.data === H && !x.cancelada).sort((a, c) => (c.criadoEm || '').localeCompare(a.criadoEm || ''));
  const pend = meus.find(x => x.pedido && x.status === 'pendente');
  const fora = meus.find(x => (!x.pedido || x.status === 'aprovado') && toMin(x.ini) <= agora && agora < toMin(x.fim));
  const liberado = meus.find(x => x.pedido && x.status === 'aprovado' && toMin(x.fim) > agora);
  const negado = meus.find(x => x.pedido && x.status === 'negado');
  const nomeF = x => x.tipo === 'ag' ? x.ref.clienteNome : x.ref.nome;
  const servF = x => (x.ref.servicos || []).map(s => s.nome).join(' + ') || 'Corte';
  const linha = x => `<div class="meu-l"><b class="meu-h">${toHM(Math.max(x.ini, agora))}</b><span><b>${esc(nomeF(x))}</b><small>${esc(servF(x))} · ${x.tipo === 'ag' ? (x.ref.chegouEm ? 'agendado · já chegou' : `agendado ${x.ref.hora}`) : x.ref.barbeiroId === me ? 'chegou e escolheu você' : 'chegou · qualquer barbeiro'}</small></span>${x.ini <= agora + 2 ? '<i class="tag ok">próximo</i>' : `<small class="muted">em ${x.ini - agora >= 60 ? `${Math.floor((x.ini - agora) / 60)}h${pad((x.ini - agora) % 60)}` : `${x.ini - agora} min`}</small>`}</div>`;
  const saida = fora ? `<div class="meu-sai on">${ICO.clock}<span><b>Você está fora até ${fora.fim}</b><small>${esc(fora.motivo || 'Saída')}</small></span><button class="btn sm" data-act="voltou" data-id="${fora.id}">Já voltei</button></div>`
    : pend ? `<div class="meu-sai esp">${ICO.clock}<span><b>Pedido enviado: ${pend.ini} às ${pend.fim}</b><small>Esperando ${esc(donoP())} liberar · ${esc(pend.motivo)}</small></span><button class="btn sm ghost" data-act="cancelarAus" data-id="${pend.id}">Cancelar</button></div>`
    : liberado ? `<div class="meu-sai ok">${ICO.check}<span><b>Liberado: ${liberado.ini} às ${liberado.fim}</b><small>${esc(liberado.motivo)}</small></span></div>`
    : `${negado ? `<p class="muted meu-neg">${esc(donoP())} não liberou a saída das ${negado.ini}.</p>` : ''}<button class="btn full meu-pede" data-act="novaAus" data-b="${me}" data-ped="1">${ICO.out}Pedir pra sair</button>`;
  return `${topo(`Olá, ${esc(prim(b.nome))}`, dataBonita(H), `<button class="btn sm" data-act="jaCortou">${ICO.scissor}Já cortei</button>`)}
  <div class="meu">
    <div class="meu-k">
      <div class="card meu-c big"><small>${fixo ? 'Cortes no mês' : `Comissão a receber · ${MES_LONGO[+mes.slice(5) - 1]}`}</small><b>${fixo ? cMes.length : brl(soma(cMes))}</b><span>${cMes.length} corte${cMes.length === 1 ? '' : 's'} no mês${fixo ? '' : ` · ${b.comissao}% do serviço`}</span></div>
      <div class="card meu-c"><small>Hoje</small><b>${fixo ? cHoje.length : brl(soma(cHoje))}</b><span>${cHoje.length} corte${cHoje.length === 1 ? '' : 's'}</span></div>
    </div>
    <div class="card"><h3>${ICO.scissor} Na sua cadeira</h3>${minhaCadeira(atual, pb, prox, me, agora, fora)}</div>
    ${meusTempos(conc, fixo)}
    ${(() => { const c = contaBarbeiro(me); return `<div class="card"><h3>${ICO.cash} Seu dinheiro do mês</h3>
      <div class="dre"><span>Comissão feita</span><b>${brl(c.com)}</b></div>
      ${c.lista.map(r => `<div class="dre neg"><span>Vale ${dataCurta(r.data)}<small> · ${r.forma === 'pix' ? 'Pix' : 'dinheiro'}</small></span><b>−${brl(r.valor)}</b></div>`).join('')}
      <div class="dre tot"><span>A receber no dia ${diaPagEquipe()}</span><b class="${c.saldo >= 0 ? 'ok' : 'neg'}">${brl(c.saldo)}</b></div>
      ${c.pedido ? `<div class="meu-sai esp">${ICO.clock}<span><b>Pedido de ${brl(c.pedido.valor)} enviado</b><small>Esperando ${esc(donoP())} liberar</small></span><button class="btn sm ghost" data-act="cancelarVale" data-id="${c.pedido.id}">Cancelar</button></div>`
        : `<button class="btn full meu-pede" data-act="pedirVale" ${c.livre <= 0 ? 'disabled data-porque="Ainda não há valor livre para adiantar"' : ''}>${ICO.cash}Pedir adiantamento${c.livre > 0 ? ` (até ${brl(c.livre)})` : ''}</button>`}</div>`; })()}
    ${meusGanhos(me, conc, fixo)}
    <div class="card"><h3>${ICO.users} Sua fila <span class="muted">· ${prox.length}</span></h3>${prox.length ? `<p class="muted tc-n">Você termina por volta das <b>${toHM(Math.max(...prox.map(x => x.fim)))}</b>, se ninguém mais chegar.</p>` + prox.map(linha).join('') : '<p class="muted">Ninguém esperando por você.</p>'}
      ${filaGeral.length ? `<p class="muted meu-ger">Na fila geral (o balcão escolhe o barbeiro): ${filaGeral.map(x => esc(prim(x.f.nome))).join(', ')}</p>` : ''}</div>
    <div class="card"><h3>${ICO.out} Sair do salão</h3>${saida}</div>
  </div>`;
}

function vBalcao() {
  const H = hoje(), P = planoBalcao(), agora = P.agora;
  const espera = m => m <= 0 ? 'agora' : m < 60 ? `em ${m} min` : `em ${Math.floor(m / 60)}h${pad(m % 60)}`;
  const naFila = P.fila.length;
  const filaPos = {}; P.fila.forEach((x, i) => { filaPos[x.f.id] = { ...x, n: i + 1 }; });
  const agInfo = {}; P.ags.forEach(x => { agInfo[x.a.id] = x; });

  // ---- coluna de cada barbeiro: agora + ordem de quem vem
  const colunas = Object.values(P.barb).map(({ b, atual, agindo, termina, fora, blocos, proximo }) => {
    let status;
    const agHtml = (agindo || []).map(a => `<div class="bc-agindo"><button class="bc-now-i" data-act="abrirAg" data-id="${a.id}"><span class="tagc aus">${ICO.clock}Produto agindo</span><b>${esc(a.clienteNome)}</b><small>${esc((a.servicos || []).map(s => s.nome).join(' + '))} · desde ${toHM(minDeISO(a.agindoEm))} (${Math.max(0, agora - minDeISO(a.agindoEm))} min)</small></button><div class="bc-fim-b"><button class="btn sm" data-act="voltarAgindo" data-id="${a.id}">${ICO.scissor}Voltou pra ${esc(prim(a.clienteNome))}</button><button class="btn sm" data-act="comanda" data-id="${a.id}">${ICO.cash}Cobrar</button></div></div>`).join('');
    const px = proximo && proximo.tipo !== 'aus' ? proximo.ref : null, pxNome = px && prim(px.clienteNome || px.nome), pxAqui = px && naBarbearia(px, proximo.tipo), pxAvis = px && (pxAqui ? (px.chamadoEm || (proximo.tipo === 'ag' && px.avisadoEm)) : px.avisadoEm);
    if (atual) status = `<div class="bc-now cut"><button class="bc-now-i" data-act="abrirAg" data-id="${atual.id}"><span class="tagc ${atual.terminouEm ? 'ok' : 'cut'}">${atual.terminouEm ? 'Terminou, falta cobrar' : atual.voltouEm ? 'Terminando' : 'Cortando'}</span><b>${esc(atual.clienteNome)}</b><small>${esc((atual.servicos || []).map(s => s.nome).join(' + '))} · ${atual.terminouEm ? `terminou às ${toHM(termina)}` : `termina ~${toHM(termina)}${termina < agora ? ' · <i class="neg">passou do tempo</i>' : ''}`}</small></button><div class="bc-fim-b">${px && !pxAqui ? (pxAvis ? `<span class="bc-avisado">${ICO.check}${esc(pxNome)} ${pxAqui ? 'chamado' : 'avisado'} às ${toHM(minDeISO(pxAvis))}</span>` : `<button class="btn bc-avisa" data-act="avisarProx" data-b="${b.id}">${ICO.bell}Tá terminando · ${pxAqui ? `chamar ${esc(pxNome)} (está aqui)` : `avisar ${esc(pxNome)}`}</button>`) : ''}<button class="btn bc-agir" data-act="agindoProx" data-id="${atual.id}" data-b="${b.id}">${ICO.clock}Produto agindo (luzes, química) · atender o próximo</button><button class="btn primary bc-fim" data-act="comanda" data-id="${atual.id}">${ICO.cash}Terminou · cobrar</button></div></div>`;
    else if (fora) status = `<div class="bc-now fora"><span class="tagc aus">Fora</span><b>${esc(fora.motivo || 'Saiu')} · volta ${fora.fim}</b><button class="btn sm" data-act="voltou" data-id="${fora.id}">${ICO.check}Já voltou</button></div>`;
    else status = `<div class="bc-now livre"><span class="tagc ok">Livre</span><b>Pode atender agora</b></div>`;
    status = agHtml + status;
    const prox = blocos.filter(x => !(x.tipo === 'aus' && fora && x.ref.id === fora.id));
    let n = 0;
    const linhas = prox.map(x => {
      if (x.tipo === 'aus') return `<button class="bc-aus" data-act="verAus" data-id="${x.ref.id}">${ICO.clock}${esc(x.ref.motivo || 'Pausa')} · ${x.ref.ini} às ${x.ref.fim}</button>`;
      n++;
      const primeiro = n === 1;
      if (x.tipo === 'ag') {
        const a = x.ref, info = agInfo[a.id] || {}, tol = toMin(a.hora) + TOLERANCIA - agora;
        const sit = a.chegouEm ? '<i class="ok">✓ já chegou</i>' : info.esperando ? `<i class="amb">aguardando · ${Math.max(0, tol)} min de tolerância</i>` : '<i class="muted">ainda não chegou</i>';
        return `<div class="bc-row ${primeiro ? 'prim' : ''}">
          <div class="bc-hora"><b>${toHM(x.ini)}</b>${info.atraso ? `<small class="neg">+${info.atraso} min</small>` : ''}</div>
          <div class="bc-c"><div class="bc-n"><b>${esc(a.clienteNome)}</b><span class="tagc mar">Marcou ${a.hora}</span>${a.avisadoEm ? `<span class="tagc aqui">Avisado ${toHM(minDeISO(a.avisadoEm))}</span>` : ''}</div><small>${esc((a.servicos || []).map(s => s.nome).join(' + '))} · ${sit}</small></div>
          <div class="bc-a">${!a.chegouEm ? `<button class="btn sm" data-act="chegouAg" data-id="${a.id}">Chegou</button>` : ''}${primeiro ? `<button class="btn sm primary" data-act="iniciar" data-id="${a.id}">${ICO.play}Cortar</button>` : ''}<button class="ib" data-act="abrirAg" data-id="${a.id}" aria-label="Mais">${ICO.r}</button></div></div>`;
      }
      const f = x.ref, fp = filaPos[f.id] || {}, chamado = f.status === 'chamado', umNaFrente = (atual ? 1 : 0) + n - 1 === 1;
      const msg = `Oi, ${f.nome.split(' ')[0]}! Aqui é da ${S.bar.nome} 💈 Sua vez é por volta das *${toHM(x.ini)}* com ${curto(b.nome)}. Pode voltar às ${toHM(Math.max(agora, x.ini - 5))}. Se atrasar mais de ${TOLERANCIA} minutos, passamos pro próximo, tá?`;
      const msgVez = `${f.nome.split(' ')[0]}, sua vez chegou na ${S.bar.nome}! Pode vir agora 💈`;
      return `<div class="bc-row ${primeiro ? 'prim' : ''} ${chamado ? 'cham' : ''}">
        <div class="bc-hora"><b>${toHM(x.ini)}</b><small>${espera(x.ini - agora)}</small></div>
        <div class="bc-c"><div class="bc-n"><b>${esc(f.nome)}</b>${umNaFrente && !naBarbearia(f, 'fila') && !f.avisadoEm ? '<span class="tagc um">Só 1 na frente</span>' : ''}<span class="tagc che">${f.origem === 'whatsapp' ? 'Pelo WhatsApp' : 'Chegou'} ${f.chegada || ''} · ${fp.n || ''}º da fila</span>${f.fica === false && f.indo ? `<span class="tagc aqui">Está vindo</span>` : ''}${f.fica === false && f.limiteVez != null ? `<span class="tagc volta">Até ${toHM(f.limiteVez)}</span>` : ''}${f.avisadoEm ? `<span class="tagc aqui">Avisado ${toHM(minDeISO(f.avisadoEm))}</span>` : f.fica === false ? `<span class="tagc volta">${f.origem === 'whatsapp' && !f.voltaAs ? 'Ainda não chegou' : `Saiu · volta ${f.voltaAs || ''}`}</span>` : f.fica ? '<span class="tagc aqui">Esperando aqui</span>' : ''}</div><small>${esc((f.servicos || []).map(s => s.nome).join(' + '))}${f.barbeiroId === 'qualquer' ? ' · qualquer barbeiro' : ''}${chamado ? ` · <i class="amb">chamado ${toHM(minDeISO(f.chamadoEm))}</i>` : ''}${fp.alt ? ` · <i class="amb">com ${esc(curto(barb(fp.alt.bid).nome))} sairia ${toHM(fp.alt.t)}</i>` : ''}${fp.foraHora ? ' · <i class="neg">passa do fechamento</i>' : ''}</small></div>
        <div class="bc-a">${f.fica === false ? `<button class="btn sm" data-act="chegouFila" data-id="${f.id}">Chegou</button>` : ''}${umNaFrente && f.tel && !naBarbearia(f, 'fila') && !f.avisadoEm ? `<button class="btn sm wa-um" data-act="avisarUm" data-id="${f.id}" data-b="${b.id}" data-ini="${x.ini}">${ICO.wa}Avisar · ~${Math.max(1, x.ini - agora)} min</button>` : ''}${f.tel && !naBarbearia(f, 'fila') && !(umNaFrente && !f.avisadoEm) ? `<a class="ib wa" target="_blank" rel="noopener" href="${waLink(f.tel, x.ini - agora <= 10 ? msgVez : msg)}" aria-label="Avisar no WhatsApp">${ICO.wa}</a>` : ''}${primeiro ? (chamado || naBarbearia(f, 'fila') ? '' : `<button class="btn sm" data-act="chamarFila" data-id="${f.id}">Chamar</button>`) + `<button class="btn sm primary" data-act="iniciarFila" data-id="${f.id}" data-b="${b.id}">${ICO.play}Cortar</button>` : ''}<button class="ib" data-act="menuFila" data-id="${f.id}" aria-label="Mais">${ICO.r}</button></div></div>`;
    }).join('');
    return `<section class="bcol2" style="--c:${b.cor}">
      <header class="bc-h"><i class="dot lg" style="--c:${b.cor}"></i><b>${esc(b.nome)}</b>${fora ? '' : `<button class="btn sm ghost" data-act="novaAus" data-b="${b.id}">${ICO.clock}Pausa</button>`}</header>
      ${status}
      <div class="bc-sub">Próximos, na ordem</div>
      <div class="bc-list">${linhas || '<p class="bc-vazio">Ninguém na espera. Quem chegar agora corta na hora.</p>'}</div>
    </section>`;
  }).join('');

  const alertas = P.alertas.map(x => x.tipo === 'choque'
    ? `<div class="alerta"><div><b>${esc(x.a.clienteNome)} marcou ${x.a.hora} com ${esc(curto(barb(x.a.barbeiroId).nome))}, que vai estar fora</b><small>${esc(x.x.motivo || 'Pausa')} ${x.x.ini}–${x.x.fim}. Passe pro outro barbeiro ou remarque.</small></div>
       <div class="alerta-a">${outroLivre(x.a) ? `<button class="btn sm" data-act="passarAg" data-id="${x.a.id}" data-b="${outroLivre(x.a).id}">Passar pro ${esc(curto(outroLivre(x.a).nome))}</button>` : ''}<button class="btn sm ghost" data-act="editarAg" data-id="${x.a.id}">Remarcar</button></div></div>`
    : x.tipo === 'ag'
    ? `<div class="alerta"><div><b>${esc(x.a.clienteNome)} não chegou (marcou ${x.a.hora})</b><small>Passou ${x.min} min, a tolerância é ${TOLERANCIA}. A vez dele já foi pro próximo.</small></div>
       <div class="alerta-a"><button class="btn sm" data-act="chegouAg" data-id="${x.a.id}">Chegou agora</button><button class="btn sm ghost red" data-act="faltouBalcao" data-id="${x.a.id}">Faltou</button></div></div>`
    : `<div class="alerta"><div><b>${esc(x.f.nome)} foi chamado e não apareceu</b><small>Faz ${x.min} min. Passe a vez pro próximo.</small></div>
       <div class="alerta-a"><button class="btn sm" data-act="passarVez" data-id="${x.f.id}">Passar a vez</button><button class="btn sm ghost red" data-act="saiuFila" data-id="${x.f.id}">Foi embora</button></div></div>`).join('');

  const cortaram = S.ags.filter(a => a.data === H && a.status === 'concluido').map(a => ({ hora: a.pagamento?.em ? toHM(minDeISO(a.pagamento.em)) : a.hora, a })).sort((x, y) => y.hora.localeCompare(x.hora));
  const proxAg = P.ags.filter(x => !x.a.chegouEm).sort((x, y) => x.a.hora.localeCompare(y.a.hora))[0];

  return `${topo('Balcão', `${dataBonita(H)} · agora ${toHM(agora)}`, `${modOn('produtos') && S.produtos.some(p => catDe(p) === 'Bebidas') ? `<button class="btn" data-act="vendaBalcao" data-c="Bebidas">${ICO.cold}Freezer</button>` : ''}${modOn('produtos') && S.produtos.some(p => catDe(p) === 'Perfumes') ? `<button class="btn" data-act="vendaBalcao">${ICO.box}<span class="hide-m">Vender perfume</span><span class="so-m">Perfumes</span></button>` : `<button class="btn" data-act="vendaBalcao">${ICO.box}<span class="hide-m">Vender produto</span><span class="so-m">Vender</span></button>`}<button class="btn" data-act="jaCortou">${ICO.scissor}Já cortou</button><button class="btn primary hide-m" data-act="chegou">${ICO.plus}Chegou cliente sem marcar</button>`)}
  ${bannerLic()}${cardFalta()}${cardPassos()}
  ${faixaTempos()}
  ${convPendentes().map(c => `<button class="zap-aviso" data-act="irConv" data-id="${c.id}">${ICO.wa}<span><b>${esc(c.nome || 'Cliente')} mandou mensagem no WhatsApp</b><small>${esc((c.msgs || []).filter(m => m.de === 'cli').at(-1)?.t || '')}</small></span><i class="btn sm">Responder</i></button>`).join('')}
  <div class="bresumo">
    <div><small>Esperando sem hora marcada</small><b>${naFila}</b></div>
    <div><small>Próximo agendado a chegar</small><b>${proxAg ? `${proxAg.a.hora} · ${esc(proxAg.a.clienteNome.split(' ')[0])}` : '—'}</b></div>
    <div><small>Cortaram hoje</small><b>${cortaram.length}</b></div>
    ${podeCaixa() ? (() => { const ent = movCaixa(H).filter(m => m.valor > 0), tot = ent.reduce((t, m) => t + m.valor, 0), pf = f => ent.filter(m => m.forma === f).reduce((t, m) => t + m.valor, 0);
      return `<button class="bres-cx" data-act="ir" data-v="caixa"><small>No caixa hoje</small><b class="ok">${brl(tot)}</b><span>Pix ${brl(pf('pix'))} · Din. ${brl(pf('dinheiro'))} · Cartão ${brl(pf('debito') + pf('credito'))}</span></button>`; })() : ''}
  </div>
  ${alertas ? `<div class="alertas">${alertas}</div>` : ''}
  <div class="bcols">${colunas}</div>
  <div class="blegenda"><span class="tagc mar">Marcou</span> tem hora marcada e não perde a vez · <span class="tagc che">Chegou</span> chegou sem marcar e entra nos horários livres, por ordem de chegada · tolerância de ${TOLERANCIA} min pra quem não estiver no local</div>
  <details class="bfeitos"><summary>Já cortaram hoje (${cortaram.length})</summary>
    <div class="movs">${cortaram.map(({ hora, a }) => `<button class="mov" data-act="abrirAg" data-id="${a.id}"><span class="mov-h">${hora}</span><span class="mov-n"><b>${esc(a.clienteNome)}</b><small>${esc((a.servicos || []).map(s => s.nome).join(' + '))} · ${esc(curto(barb(a.barbeiroId).nome))}</small></span><b class="mov-v">${brl(a.pagamento?.total ?? a.valor)}</b></button>`).join('') || '<p class="muted pad">Ninguém ainda.</p>'}</div>
  </details>`;
}

// --- Chegou cliente sem marcar
let K = null;
ACT.chegou = () => {
  K = { nome: '', tel: '', clienteId: null, serv: [ativosS()[0]?.id].filter(Boolean), b: 'qualquer' };
  const livres = ativosB();
  sheet(`${sh('Chegou cliente', 'Entra na fila por ordem de chegada')}
    ${livres.length ? `<div class="ja-cad"><div><b>Já sentou na cadeira?</b><small>Comece agora. O nome, o serviço e o que ele consumiu você coloca na hora de pagar.</small></div><div class="ja-cad-b">${livres.map(b => `<button class="btn" data-act="cortandoAgora" data-b="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${ICO.scissor}${esc(curto(b.nome))} está cortando</button>`).join('')}</div></div>` : ''}
    <div class="frm">
      <label class="fld"><span>Nome</span><input id="kN" data-in="kNome" autocomplete="off" placeholder="Nome do cliente"></label>
      <div id="kSug" class="sug"></div>
      <label class="fld"><span>WhatsApp (pra avisar quando chegar a vez)</span><input id="kT" inputmode="tel" placeholder="(74) 9 9999-9999"></label>
      <div class="fld"><span>Serviço</span><div class="chips wrap" id="kServ"></div></div>
      <div class="fld"><span>Com quem?</span><div class="chips wrap" id="kBarb"></div></div>
      <div class="previsao" id="kPrev"></div>
    </div>
    <div class="sheet-foot escolha" id="kFoot"></div>`);
  pintaChegada();
};
function pintaChegada() {
  $('#kServ').innerHTML = ativosS().map(s => `<button class="chip ${K.serv.includes(s.id) ? 'on' : ''}" data-act="kServ" data-id="${s.id}">${esc(s.nome)} <em>${brl(s.preco)}</em></button>`).join('');
  $('#kBarb').innerHTML = [`<button class="chip ${K.b === 'qualquer' ? 'on' : ''}" data-act="kBarb" data-id="qualquer">Primeiro livre</button>`, ...ativosB().map(b => `<button class="chip ${K.b === b.id ? 'on' : ''}" data-act="kBarb" data-id="${b.id}"><i class="dot" style="--c:${b.cor}"></i>${esc(curto(b.nome))}</button>`)].join('');
  // simula a entrada na fila pra mostrar a previsão antes de salvar
  const sv = K.serv.map(id => S.servicos.find(s => s.id === id)).filter(Boolean);
  const dur = durServ(sv);
  const fake = { id: '__novo', data: hoje(), nome: 'novo', servicos: sv, duracao: dur, barbeiroId: K.b, status: 'esperando', ordem: Date.now() };
  S.fila.push(fake); const P = planoBalcao(); S.fila.pop();
  const x = P.fila.find(y => y.f.id === '__novo');
  K.prev = null;
  if (!x) { $('#kPrev').innerHTML = ''; $('#kFoot').innerHTML = ''; return; }
  const pb = P.barb[x.barbeiroId], frente = pb.blocos.filter(bl => bl.tipo !== 'aus' && bl.ini < x.inicio && !(bl.tipo === 'fila' && bl.ref.id === '__novo'));
  const nAg = frente.filter(bl => bl.tipo === 'ag').length + (pb.atual ? 1 : 0), nFi = frente.filter(bl => bl.tipo === 'fila').length;
  const pos = nAg + nFi + 1, ti = tempoInfo(x.barbeiroId, sv), volta = Math.max(P.agora, x.inicio - 5);
  K.prev = { inicio: x.inicio, bid: x.barbeiroId, volta, pos };
  $('#kPrev').innerHTML = `<small>Previsão</small><b>${x.espera <= 0 ? 'Pode cortar agora' : `${toHM(x.inicio)} com ${esc(curto(barb(x.barbeiroId).nome))}`}</b>
    <span>${x.espera <= 0 ? `com ${esc(curto(barb(x.barbeiroId).nome))}` : `É o <b>${pos}º</b> a cortar · na frente: ${[pb.atual ? '1 cortando' : '', frente.filter(bl => bl.tipo === 'ag').length ? `${frente.filter(bl => bl.tipo === 'ag').length} com hora marcada` : '', nFi ? `${nFi} que chegou antes` : ''].filter(Boolean).join(', ')} · espera de ~${x.espera} min`}${x.foraHora ? ' · <i class="neg">passa do horário de fechar</i>' : ''}</span>
    <span class="kt">${ICO.clock}${ti ? `${esc(sv.map(v => v.nome).join(' + '))} com ${esc(curto(barb(x.barbeiroId).nome))} leva <b>~${ti.min} min</b> (média real de ${ti.n} cortes)` : `Tempo base: ${dur} min (o sistema ainda está aprendendo o tempo real)`}</span>`;
  $('#kFoot').innerHTML = x.espera < 15
    ? `<span></span><button class="btn primary" data-act="salvarChegada" data-fica="1">${ICO.check}Colocar na fila</button>`
    : `<p class="k-perg">Vai esperar aqui ou prefere voltar na hora?</p><button class="btn" data-act="salvarChegada" data-fica="1">${ICO.clock}Vai esperar aqui</button><button class="btn primary" data-act="salvarChegada" data-fica="0">${ICO.r}Volta às ${toHM(volta)}</button>`;
}
ACT.kServ = el => { const id = el.dataset.id; K.serv = K.serv.includes(id) ? K.serv.filter(x => x !== id) : [...K.serv, id]; pintaChegada(); };
ACT.kBarb = el => { K.b = el.dataset.id; pintaChegada(); };
IN.kNome = el => {
  K.nome = el.value; K.clienteId = null;
  const q = el.value.trim().toLowerCase();
  const sug = q.length < 2 ? [] : S.clientes.filter(c => c.nome.toLowerCase().includes(q)).slice(0, 4);
  $('#kSug').innerHTML = sug.map(c => `<button class="sug-i" data-act="kCli" data-id="${c.id}"><b>${esc(c.nome)}</b><small>${telBonito(c.tel)} · ${c.visitas || 0} visitas</small></button>`).join('');
};
ACT.kCli = el => { const c = cli(el.dataset.id); K.clienteId = c.id; K.nome = c.nome; $('#kN').value = c.nome; $('#kT').value = telBonito(c.tel); $('#kSug').innerHTML = ''; };
ACT.salvarChegada = async el => {
  K.tel = telLimpo($('#kT').value);
  const nome = $('#kN').value.trim(); if (!nome) return toast('Informe o nome', 'erro');
  const sv = K.serv.map(id => S.servicos.find(s => s.id === id)).filter(Boolean); if (!sv.length) return toast('Escolha o serviço', 'erro');
  el.disabled = true;
  const d = new Date();
  await DB.add('fila', {
    data: hoje(), nome, tel: telLimpo($('#kT').value), clienteId: K.clienteId, barbeiroId: K.b,
    servicos: sv.map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 })),
    duracao: durServ(sv), valor: sv.reduce((a, s) => a + (+s.preco || 0), 0),
    status: 'esperando', ordem: Date.now(), chegada: toHM(d.getHours() * 60 + d.getMinutes()), chegadaEm: agoraISO(), por: DB.user.email,
    fica: el.dataset.fica !== '0', ...(el.dataset.fica === '0' && K.prev ? { voltaAs: toHM(K.prev.volta) } : {}),
  });
  fecharSheet(); toast(el.dataset.fica === '0' ? `${nome} volta às ${toHM(K.prev.volta)}` : `${nome} entrou na fila`, 'ok');
  if (el.dataset.fica === '0' && K.tel && K.prev) abrirLink(waLink(K.tel, `Oi, ${prim(nome)}! Aqui é da ${S.bar.nome} 💈 Você é o ${K.prev.pos}º a cortar com ${curto(barb(K.prev.bid).nome)}. Sua vez deve ser por volta das *${toHM(K.prev.inicio)}*: pode voltar às *${toHM(K.prev.volta)}*. Se atrasar mais de ${TOLERANCIA} minutos, passamos pro próximo, tá? Te aviso por aqui se mudar.`), 'Mandar o horário pro cliente', 'Enviar no WhatsApp');
};
const fechaSe = () => { if (sheetAberto()) fecharSheet(); };
// Está na barbearia? (quem está esperando aqui não precisa de WhatsApp: é só chamar pelo nome)
const naBarbearia = (ref, tipo) => tipo === 'ag' ? !!ref.chegouEm && !ref.saiuEm : ref.fica !== false;
// "Tá terminando": avisa o próximo daquele barbeiro pra vir logo (pelo WhatsApp da barbearia)
ACT.avisarProx = async el => {
  const P = planoBalcao(), pb = P.barb[el.dataset.b], pr = pb?.proximo; if (!pr || pr.tipo === 'aus') return toast('Ninguém na espera desse barbeiro');
  const x = pr.ref, ehAg = pr.tipo === 'ag', nome = ehAg ? x.clienteNome : x.nome, tel = telLimpo(ehAg ? (x.clienteTel || cli(x.clienteId)?.tel) : x.tel);
  if (naBarbearia(x, pr.tipo)) { // já está aqui: só chama
    const em = agoraISO();
    if (ehAg) await DB.set('agendamentos', x.id, { avisadoEm: em }); else await DB.set('fila', x.id, { status: 'chamado', chamadoEm: em });
    return toast(`${prim(nome)} está aqui: pode chamar pelo nome`, 'ok');
  }
  const min = Math.max(0, (pb.termina ?? P.agora) - P.agora), quando = min <= 3 ? 'agora' : `daqui a uns ${min} min`;
  const msg = `Oi, ${prim(nome)}! Aqui é da ${S.bar.nome} 💈 O corte aqui tá terminando: sua vez com ${curto(pb.b.nome)} é ${quando}. Já pode vir! Tolerância de ${TOLERANCIA} minutos, tá? 😉`;
  const em = new Date().toISOString();
  if (ehAg) await DB.set('agendamentos', x.id, { avisadoEm: em }); else await DB.set('fila', x.id, { status: 'chamado', chamadoEm: em, avisadoEm: em });
  if (!tel) return toast(`${prim(nome)} está sem WhatsApp: chame pessoalmente`, 'erro');
  if (zapGrava() || S.bar.zapConectado) { // abre a conversa com a mensagem pronta; o Breno confere e envia
    let c = (S.conversas || []).find(v => telLimpo(v.tel) === tel);
    if (!c) { await DB.set('conversas', 'av' + tel, { nome, tel, status: 'equipe', naoLidas: 0, ultimaEm: em, msgs: [] }, false); c = { id: 'av' + tel }; }
    S.view = 'zap'; S.convSel = c.id; S._rascunho = msg; render();
  } else abrirLink(waLink(tel, msg), `Avisar ${prim(nome)}`, 'Enviar no WhatsApp', msg);
  toast(`${prim(nome)} marcado como avisado`, 'ok');
};
// Só tem 1 na frente: avisa quem saiu pra ir voltando, com o tempo que o sistema aprendeu de cada corte
ACT.avisarUm = async el => {
  const f = S.fila.find(x => x.id === el.dataset.id); if (!f) return;
  const b = barb(el.dataset.b), min = el.dataset.min ? +el.dataset.min : Math.max(1, +el.dataset.ini - agoraMin()), ini = agoraMin() + min, tel = telLimpo(f.tel);
  const msg = `Oi, ${prim(f.nome)}! Aqui é da ${S.bar.nome} 💈 Só tem 1 pessoa na sua frente com ${curto(b.nome)}. Sua vez é em uns ${min} minutos (por volta das ${toHM(ini)}). Pode ir vindo! Tolerância de ${TOLERANCIA} minutos, tá? 😉`;
  await DB.set('fila', f.id, { avisadoEm: agoraISO() });
  abrirLink(waLink(tel, msg), `Avisar ${prim(f.nome)}`, 'Enviar no WhatsApp', msg);
};
ACT.chamarFila = async el => { fechaSe(); await DB.set('fila', el.dataset.id, { status: 'chamado', chamadoEm: agoraISO() }); toast('Chamado · tolerância de 5 min'); };
ACT.passarVez = async el => { fechaSe(); await DB.set('fila', el.dataset.id, { status: 'esperando', chamadoEm: null, ordem: Date.now(), passouVez: true }); toast('Foi pro fim da fila'); };
ACT.saiuFila = async el => { fechaSe(); await DB.set('fila', el.dataset.id, { status: 'saiu', saiuEm: agoraISO() }); toast('Saiu da fila'); };
ACT.menuFila = el => {
  const f = S.fila.find(x => x.id === el.dataset.id); if (!f) return;
  const P = planoBalcao(), i = P.fila.findIndex(x => x.f.id === f.id), x = P.fila[i];
  const quando = x ? `Vez prevista: <b>~${toHM(x.inicio)}</b> com ${esc(curto(barb(x.barbeiroId).nome))} · ${i + 1}º da fila` : '';
  const zap = f.tel && x && !naBarbearia(f, 'fila') ? `<a class="btn wa" target="_blank" rel="noopener" href="${waLink(f.tel, `Oi, ${prim(f.nome)}! Aqui é da ${S.bar.nome} 💈 Sua vez é por volta das *${toHM(x.inicio)}*. Se atrasar mais de ${TOLERANCIA} minutos, passamos pro próximo, tá?`)}">${ICO.wa}Avisar no WhatsApp</a>` : '';
  sheet(`${sh(esc(f.nome), `${f.origem === 'whatsapp' ? 'Entrou na fila pelo WhatsApp' : 'Chegou'} ${f.chegada || ''} · ${esc((f.servicos || []).map(s => s.nome).join(' + '))}`)}
    ${quando ? `<div class="previsao"><small>Previsão</small><span>${quando}</span></div>` : ''}
    <div class="acoes col">
      <button class="btn primary" data-act="iniciarFila" data-id="${f.id}" data-b="${x?.barbeiroId || f.barbeiroId}">${ICO.play}Começar o corte agora</button>
      ${f.status !== 'chamado' ? `<button class="btn" data-act="chamarFila" data-id="${f.id}">Chamar (tolerância ${TOLERANCIA} min)</button>` : ''}
      ${zap}
      ${f.fica === false ? `<button class="btn" data-act="chegouFila" data-id="${f.id}">${ICO.check}Chegou na barbearia</button>` : ''}
      <button class="btn ghost" data-act="passarVez" data-id="${f.id}">Passar a vez (vai pro fim da fila)</button>
      <button class="btn ghost red" data-act="saiuFila" data-id="${f.id}">Foi embora</button>
    </div>`);
};
// Começa o corte de quem estava na fila: vira um atendimento na agenda (pra cobrar e contar no caixa)
ACT.iniciarFila = async el => {
  const f = S.fila.find(x => x.id === el.dataset.id); if (!f) return;
  const b = el.dataset.b && el.dataset.b !== 'qualquer' ? el.dataset.b : (f.barbeiroId !== 'qualquer' ? f.barbeiroId : ativosB()[0]?.id);
  const ocupado = S.ags.find(a => a.data === hoje() && a.barbeiroId === b && a.status === 'atendendo' && !a.agindoEm);
  if (ocupado && !await pergunta(`${curto(barb(b).nome)} ainda está cortando ${ocupado.clienteNome}. Começar mesmo assim?`)) return;
  // não deixa a fila atrasar quem marcou horário sem avisar
  const agoraM = agoraMin(), fimCorte = agoraM + (f.duracao || 30);
  const prox = S.ags.filter(a => a.data === hoje() && a.barbeiroId === b && ['confirmado', 'pendente'].includes(a.status) && (a.chegouEm || agoraM <= toMin(a.hora) + TOLERANCIA))
    .sort((x, y) => x.hora.localeCompare(y.hora)).find(a => toMin(a.hora) + (a.duracao || 30) > agoraM);
  if (prox && fimCorte > toMin(prox.hora) && !await pergunta(`Atenção: ${prox.clienteNome} marcou às ${prox.hora} com ${curto(barb(b).nome)}. Cortar ${f.nome} agora atrasa ele uns ${fimCorte - Math.max(toMin(prox.hora), agoraM)} min. Começar mesmo assim?`, 'Começar', 'Esperar')) return;
  const d = new Date(), hora = toHM(d.getHours() * 60 + d.getMinutes());
  let clienteId = f.clienteId; const ops = [];
  if (!clienteId) {
    const ex = achaCli(f.nome, f.tel);
    if (ex) clienteId = ex.id; else { clienteId = novoId(); ops.push({ op: 'set', col: 'clientes', id: clienteId, data: { nome: f.nome, tel: f.tel || '', visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje() } }); }
  }
  const agId = novoId();
  ops.push({ op: 'set', col: 'agendamentos', id: agId, data: { data: hoje(), hora, duracao: f.duracao || 30, barbeiroId: b, clienteId, clienteNome: f.nome, clienteTel: f.tel || '', servicos: f.servicos, valor: f.valor, status: 'atendendo', origem: 'chegada', inicioReal: agoraISO(), criadoEm: agoraISO(), criadoPor: DB.user.email, slots: [] } });
  ops.push({ op: 'set', col: 'fila', id: f.id, data: { status: 'atendendo', agId, barbeiroId: b, inicioEm: agoraISO() }, merge: true });
  await DB.batch(ops); fecharSheet(); toast(`${f.nome} na cadeira com ${curto(barb(b).nome)}`, 'ok');
};
// cliente já na cadeira: começa o atendimento sem nome nem serviço; tudo é preenchido na hora de cobrar
ACT.cortandoAgora = async el => {
  const b = el.dataset.b, sv = ativosS()[0], d = new Date(), hora = toHM(d.getHours() * 60 + d.getMinutes());
  const ocupado = S.ags.find(a => a.data === hoje() && a.barbeiroId === b && a.status === 'atendendo' && !a.agindoEm);
  if (ocupado && !await pergunta(`${curto(barb(b).nome)} ainda está com ${ocupado.clienteNome} aberto no sistema. Começar o próximo mesmo assim? (Depois cobre o ${prim(ocupado.clienteNome)} também.)`, 'Começar', 'Voltar')) return;
  const prox = S.ags.filter(a => a.data === hoje() && a.barbeiroId === b && ['confirmado', 'pendente'].includes(a.status)).sort((x, y) => x.hora.localeCompare(y.hora)).find(a => toMin(a.hora) + (a.duracao || 30) > agoraMin());
  if (prox && agoraMin() + durServ(sv ? [sv] : []) > toMin(prox.hora) && !await pergunta(`Atenção: ${prox.clienteNome} marcou às ${prox.hora} com ${curto(barb(b).nome)}. Começar mesmo assim?`, 'Começar', 'Voltar')) return;
  await DB.set('agendamentos', null, { data: hoje(), hora, duracao: durServ(sv ? [sv] : []), barbeiroId: b, clienteId: null, clienteNome: 'Cliente', clienteTel: '', semNome: true, servicos: [], valor: 0,
    status: 'atendendo', origem: 'chegada', inicioReal: agoraISO(), chegouEm: agoraISO(), criadoEm: agoraISO(), criadoPor: DB.user.email, slots: [] }, false);
  fecharSheet(); toast(`${curto(barb(b).nome)} cortando. Na hora de pagar, toque em Finalizar e cobrar`, 'ok');
};
// Luzes, platinado, química: o produto está agindo no cliente → o barbeiro já começa o próximo da vez
ACT.agindoProx = async el => {
  const a = S.ags.find(x => x.id === el.dataset.id); if (!a) return; const b = el.dataset.b; fecharSheet();
  await DB.set('agendamentos', a.id, { agindoEm: agoraISO() });
  a.agindoEm = agoraISO();
  const pr = planoBalcao().barb[b]?.proximo;
  if (pr?.tipo === 'fila') { await ACT.iniciarFila({ dataset: { id: pr.ref.id, b } }); return; }
  if (pr?.tipo === 'ag' && naBarbearia(pr.ref, 'ag')) { await ACT.iniciar({ dataset: { id: pr.ref.id } }); toast(`${prim(a.clienteNome)} com produto agindo · ${pr.ref.clienteNome} na cadeira`, 'ok'); return; }
  toast(`${prim(a.clienteNome)} com produto agindo. ${curto(barb(b).nome)} está livre pra atender outro`, 'ok');
};
ACT.voltarAgindo = async el => { fecharSheet(); await DB.set('agendamentos', el.dataset.id, { agindoEm: null, voltouEm: agoraISO() }); toast('Voltou pro cliente: quando terminar, toque em Terminou · cobrar', 'ok'); };
ACT.chegouAg = async el => { await DB.set('agendamentos', el.dataset.id, { chegouEm: agoraISO() }); toast('Chegada registrada', 'ok'); };
ACT.faltouBalcao = async el => { if (!await pergunta('Marcar que o cliente faltou?')) return; await mudarStatus(el.dataset.id, 'faltou'); };

// ======================================================= PAUSAS / SAÍDAS DO BARBEIRO
const ausDe = (bid, data) => S.ausencias.filter(x => x.barbeiroId === bid && x.data === data && !x.cancelada && (!x.pedido || x.status === 'aprovado'));
function celulasAus(x) {
  const out = [];
  for (let m = Math.floor(toMin(x.ini) / TRAVA) * TRAVA; m < toMin(x.fim); m += TRAVA) out.push(toHM(m));
  return out;
}
// outro barbeiro livre no horário do agendamento (sem cliente e sem pausa)
function outroLivre(a) {
  const h = toMin(a.hora), dur = a.duracao || 30;
  return ativosB().find(b => b.id !== a.barbeiroId
    && !S.ags.some(o => o.data === a.data && o.barbeiroId === b.id && OCUPA.includes(o.status) && toMin(o.hora) < h + dur && toMin(o.hora) + (o.duracao || 30) > h)
    && !ausDe(b.id, a.data).some(x => toMin(x.ini) < h + dur && toMin(x.fim) > h));
}
let AU = null;
ACT.novaAus = el => {
  const b = barb(el.dataset.b), fimDia = toMin(horarioDoDia(S.bar, hoje()).fim);
  // se está cortando agora, a pausa começa quando terminar o corte
  const atual = S.ags.find(a => a.data === hoje() && a.barbeiroId === b.id && a.status === 'atendendo' && !a.agindoEm);
  const fimCorte = atual ? (atual.inicioReal ? minDeISO(atual.inicioReal) : toMin(atual.hora)) + (atual.duracao || 30) : 0;
  const ini = Math.ceil(Math.max(agoraMin(), fimCorte) / 5) * 5;
  AU = { b: b.id, motivo: 'Almoço', ini: toHM(ini), fim: toHM(Math.min(ini + 60, fimDia)), ped: el.dataset.ped === '1' };
  sheet(`${AU.ped ? sh('Pedir pra sair', `${esc(donoP())} recebe o pedido no celular e libera`) : sh(`Pausa de ${esc(curto(b.nome))}`, 'O sistema tira esse tempo da agenda, da fila e do link do Instagram')}
    <div class="frm">
      <div class="fld"><span>Motivo</span><div class="chips wrap" id="auM"></div></div>
      <div class="fld2"><label class="fld"><span>Sai às</span><input type="time" id="auI" data-in="auHora" value="${AU.ini}"></label>
      <label class="fld"><span>Volta às</span><input type="time" id="auF" data-in="auHora" value="${AU.fim}"></label></div>
      <div class="fld"><span>Atalhos</span><div class="chips wrap">${[['15 min', 15], ['30 min', 30], ['1 hora', 60], ['2 horas', 120], ['Até fechar', 0]].map(([n, m]) => `<button class="chip" data-act="auDur" data-m="${m}">${n}</button>`).join('')}</div></div>
      <div class="previsao" id="auPrev"></div>
    </div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarAus">${ICO.check}${AU.ped ? `Mandar pedido ${esc(proDono())}` : 'Salvar pausa'}</button></div>`);
  pintaAus();
};
// O barbeiro só sai depois de atender quem já está marcado: a pausa vai pro primeiro espaço livre do tamanho pedido
function ocupadoBarb(bid, H, semId) {
  const L = S.ags.filter(a => a.data === H && a.barbeiroId === bid && ['confirmado', 'pendente', 'atendendo'].includes(a.status)).map(a => {
    const i = a.status === 'atendendo' && a.inicioReal ? minDeISO(a.inicioReal) : toMin(a.hora); return { i, f: Math.max(i + (a.duracao || 30), a.status === 'atendendo' ? agoraMin() + 5 : 0), quem: a.clienteNome, hora: a.hora };
  });
  if (H === hoje()) { const pb = planoBalcao().barb[bid]; const fl = (pb?.blocos || []).filter(x => x.tipo === 'fila'); if (fl.length) L.push({ i: agoraMin(), f: Math.max(...fl.map(x => x.fim)), quem: fl.map(x => prim(x.ref.nome)).join(', '), hora: 'na fila', fila: true }); } // quem já está na fila dele é atendido antes de sair
  S.ausencias.filter(x => x.barbeiroId === bid && x.data === H && !x.cancelada && x.id !== semId && (!x.pedido || x.status === 'aprovado')).forEach(x => L.push({ i: toMin(x.ini), f: toMin(x.fim), quem: null }));
  return L;
}
function encaixarPausa(bid, H, ini, dur, semId) {
  const L = ocupadoBarb(bid, H, semId), antes = [];
  let i = ini;
  for (let t = 0; t < 60; t++) { const c = L.find(x => x.i < i + dur && x.f > i); if (!c) break; if (c.quem) antes.push(c); i = Math.ceil(c.f / 5) * 5; }
  return { ini: i, fim: i + dur, antes, mudou: i !== ini };
}
function pintaAus() {
  $('#auM').innerHTML = ['Almoço', 'Saiu rápido', 'Compromisso', 'Folga no resto do dia'].map(m => `<button class="chip ${AU.motivo === m ? 'on' : ''}" data-act="auMot" data-m="${m}">${m}</button>`).join('');
  const fimDia = toMin(horarioDoDia(S.bar, hoje()).fim);
  if (toMin(AU.fim) > toMin(AU.ini)) {
    const folga = AU.motivo === 'Folga no resto do dia';
    let e;
    if (folga) { // folga: só depois do último cliente marcado do dia
      const cl = ocupadoBarb(AU.b, hoje()).filter(c => c.quem && c.f > toMin(AU.ini)), ult = cl.reduce((m, c) => Math.max(m, c.f), toMin(AU.ini));
      e = { ini: Math.ceil(ult / 5) * 5, fim: fimDia, antes: cl, mudou: ult > toMin(AU.ini) };
    } else e = encaixarPausa(AU.b, hoje(), toMin(AU.ini), toMin(AU.fim) - toMin(AU.ini));
    if (e.mudou) AU.antes = e.antes; else if (AU._aj !== AU.ini) AU.antes = [];
    if (e.mudou) { AU._aj = toHM(e.ini); AU.ini = toHM(e.ini); AU.fim = folga ? toHM(fimDia) : toHM(Math.min(e.fim, fimDia)); $('#auI').value = AU.ini; $('#auF').value = AU.fim; }
  }
  const i = toMin(AU.ini), f = toMin(AU.fim), afet = [];
  if (i >= fimDia) { $('#auPrev').innerHTML = `<small>Não dá hoje</small><b class="neg">A agenda está cheia até fechar</b><span>${esc(prim(barb(AU.b).nome))} só sai depois de atender: ${(AU.antes || []).map(c => `${esc(c.quem)} ${c.hora}`).join(', ')}.</span>`; return; }
  const aviso = (AU.antes || []).length ? `<span class="pa-av">${ICO.clock}Tem cliente pra atender antes: ${AU.antes.map(c => `<b>${c.fila ? esc(c.quem) : esc(prim(c.quem))} ${c.hora}</b>`).join(', ')}. ${esc(prim(barb(AU.b).nome))} só sai depois de atender, então a saída ficou pras <b>${AU.ini}</b>. Quem marcar depois fica pra quando ele voltar.</span>` : '';
  if (aviso) { $('#auPrev').innerHTML = `<small>Fica fora ${f - i} min</small><b>${AU.ini} até ${AU.fim}</b>${aviso}`; return; }
  $('#auPrev').innerHTML = f <= i ? '<small>Atenção</small><b class="neg">A volta tem que ser depois da saída</b>'
    : `<small>Fica fora ${f - i} min</small><b>${AU.ini} até ${AU.fim}</b><span>${afet.length ? `<i class="neg">${afet.length} agendado${afet.length > 1 ? 's' : ''} nesse horário: ${afet.map(a => `${esc(a.clienteNome)} ${a.hora}`).join(', ')}</i>. O balcão vai avisar pra passar pro outro barbeiro ou remarcar.` : 'Nenhum agendado nesse horário.'}</span>`;
}
ACT.auMot = el => { AU.motivo = el.dataset.m; if (AU.motivo === 'Folga no resto do dia') { AU.fim = horarioDoDia(S.bar, hoje()).fim; $('#auF').value = AU.fim; } pintaAus(); };
ACT.auDur = el => { const m = +el.dataset.m, fimDia = toMin(horarioDoDia(S.bar, hoje()).fim); AU.fim = toHM(m ? Math.min(toMin(AU.ini) + m, fimDia) : fimDia); $('#auF').value = AU.fim; pintaAus(); };
IN.auHora = () => { AU.ini = $('#auI').value || AU.ini; AU.fim = $('#auF').value || AU.fim; pintaAus(); };
ACT.salvarAus = async el => {
  if (toMin(AU.fim) <= toMin(AU.ini)) return toast('A volta tem que ser depois da saída', 'erro');
  { const e = AU.motivo === 'Folga no resto do dia' ? { mudou: ocupadoBarb(AU.b, hoje()).some(c => c.quem && c.f > toMin(AU.ini)) } : encaixarPausa(AU.b, hoje(), toMin(AU.ini), toMin(AU.fim) - toMin(AU.ini)); if (e.mudou) { pintaAus(); return toast('Entrou cliente nesse horário: a saída foi ajustada. Confira e salve de novo.', 'erro'); } }
  if (toMin(AU.ini) >= toMin(horarioDoDia(S.bar, hoje()).fim)) return toast('Hoje não tem horário livre pra sair', 'erro');
  el.disabled = true;
  const id = novoId(), H = hoje(), x = { data: H, barbeiroId: AU.b, ini: AU.ini, fim: AU.fim, motivo: AU.motivo, por: DB.user.email, criadoEm: agoraISO() };
  if (AU.ped) {
    await DB.set('ausencias', id, { ...x, pedido: true, status: 'pendente', slots: [] }, false); fecharSheet();
    toast(`Pedido enviado ${proDono()}`, 'ok');
    if (DB.modo === 'firebase') avApi('/avisar', { para: 'donos', tag: 'ped-' + id, url: './?ir=balcao', titulo: `🚪 ${prim(barb(AU.b).nome)} pediu pra sair`, texto: `${AU.motivo} · ${AU.ini} às ${AU.fim}. Toque pra liberar.` }).catch(e => console.warn('aviso', e.message));
    return;
  }
  const ocupadas = new Set(); S.ags.filter(a => a.data === H && a.barbeiroId === AU.b && OCUPA.includes(a.status)).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(c => ocupadas.add(c)));
  const slots = celulasAus(x).filter(c => !ocupadas.has(c)); // bloqueia o link do Instagram nesse horário
  const ops = [{ op: 'set', col: 'ausencias', id, data: { ...x, slots: slots.map(c => slotId(AU.b, H, c)) } }];
  slots.forEach(c => ops.push({ op: 'set', col: 'slots', id: slotId(AU.b, H, c), data: { data: H, hora: c, barbeiroId: AU.b, agId: 'pausa-' + id } }));
  await DB.batch(ops); fecharSheet(); toast(`${curto(barb(AU.b).nome)}: ${AU.motivo.toLowerCase()} ${AU.ini}–${AU.fim}`, 'ok');
};
async function encerrarAus(x, novoFim) {
  const ops = [];
  const livres = (x.slots || []).filter(sid => !novoFim || sid.slice(-4) >= novoFim.replace(':', ''));
  livres.forEach(sid => ops.push({ op: 'del', col: 'slots', id: sid }));
  ops.push(novoFim ? { op: 'set', col: 'ausencias', id: x.id, data: { fim: novoFim, slots: (x.slots || []).filter(s => !livres.includes(s)) }, merge: true } : { op: 'set', col: 'ausencias', id: x.id, data: { cancelada: true, slots: [] }, merge: true });
  await DB.batch(ops);
}
ACT.voltou = async el => {
  const x = S.ausencias.find(a => a.id === el.dataset.id); if (!x) return;
  const iv = intervalo(S.bar), agora = agoraMin();
  await encerrarAus(x, toHM(Math.max(toMin(x.ini) + 1, Math.ceil(agora / 5) * 5))); fecharSheet(); toast(`${curto(barb(x.barbeiroId).nome)} voltou`, 'ok');
};
ACT.verAus = el => {
  const x = S.ausencias.find(a => a.id === el.dataset.id); if (!x) return;
  sheet(`${sh(`${esc(x.motivo || 'Pausa')} · ${esc(curto(barb(x.barbeiroId).nome))}`, `${dataBonita(x.data)} · ${x.ini} às ${x.fim}`)}
    <div class="acoes">${x.data === hoje() ? `<button class="btn" data-act="voltou" data-id="${x.id}">${ICO.check}Já voltou</button>` : ''}<button class="btn ghost red" data-act="cancelarAus" data-id="${x.id}">${ICO.trash}Cancelar pausa</button></div>`);
};
// Pedido de saída do barbeiro: só o dono libera
const donoNome = () => S.bar?.donoNome || 'o dono';
const donoP = () => S.bar?.donoNome ? prim(S.bar.donoNome) : 'o dono', proDono = () => S.bar?.donoNome ? 'pro ' + prim(S.bar.donoNome) : 'pro dono';
const pedidosPend = () => S.ausencias.filter(x => x.pedido && x.status === 'pendente' && !x.cancelada && x.data === hoje());
function bannerPedidos() {
  if (!dono()) return '';
  const vs = S.retiradas.filter(r => r.tipo === 'vale' && r.status === 'pedido').map(x => { const b = x.barbeiroId ? barb(x.barbeiroId) : { nome: x.nome || 'Atendente', cor: '#8a8f98' }, c = x.barbeiroId ? contaBarbeiro(x.barbeiroId) : null; return `<div class="ped-b"><i class="dot lg" style="--c:${b.cor}"></i><span><b>${esc(curto(b.nome))} pediu ${brl(x.valor)} de ${x.barbeiroId ? 'adiantamento' : 'vale'}</b><small>${x.forma === 'pix' ? 'Pix' : 'Dinheiro'}${c ? ` · comissão livre ${brl(c.livre)}` : ' · descontado do salário'} · pagamento combinado dia ${diaPagEquipe()}</small></span><div class="ped-a"><button class="btn sm ghost" data-act="negarVale" data-id="${x.id}">Não</button><button class="btn sm primary" data-act="liberarVale" data-id="${x.id}">${ICO.check}Liberar</button></div></div>`; }).join('');
  return vs + pedidosPend().map(x => { const b = barb(x.barbeiroId); return `<div class="ped-b"><i class="dot lg" style="--c:${b.cor}"></i><span><b>${esc(curto(b.nome))} pediu pra sair</b><small>${esc(x.motivo || 'Saída')} · ${x.ini} às ${x.fim}</small></span><div class="ped-a"><button class="btn sm ghost" data-act="negarPed" data-id="${x.id}">Não</button><button class="btn sm primary" data-act="liberarPed" data-id="${x.id}">${ICO.check}Liberar</button></div></div>`; }).join('');
}
function avisarPedidos(antes, arr) {
  if (!antes) return;
  const velho = new Map(antes.map(x => [x.id, x.status]));
  for (const x of arr) {
    if (!x.pedido || velho.get(x.id) === x.status) continue;
    if (x.status === 'pendente' && dono()) { toast(`${prim(barb(x.barbeiroId).nome)} pediu pra sair (${x.ini}–${x.fim})`, 'ok'); navigator.vibrate?.([120, 60, 120]); }
    if (x.barbeiroId === meuBarbeiro() && !dono() && velho.has(x.id)) { if (x.status === 'aprovado') toast(`Liberado: pode sair ${x.ini}–${x.fim}`, 'ok'); if (x.status === 'negado') toast(`${donoP()} não liberou agora`, 'erro'); }
  }
}
ACT.liberarPed = async el => {
  const x0 = S.ausencias.find(a => a.id === el.dataset.id); if (!x0) return; el.disabled = true;
  const e = encaixarPausa(x0.barbeiroId, x0.data, toMin(x0.ini), toMin(x0.fim) - toMin(x0.ini), x0.id);
  const x = e.mudou ? { ...x0, ini: toHM(e.ini), fim: toHM(e.fim) } : x0;
  if (e.mudou) toast(`Entrou cliente antes: a saída de ${prim(barb(x.barbeiroId).nome)} ficou ${x.ini}–${x.fim}`, 'ok');
  const H = x.data, ocupadas = new Set(); S.ags.filter(a => a.data === H && a.barbeiroId === x.barbeiroId && OCUPA.includes(a.status)).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(c => ocupadas.add(c)));
  const slots = celulasAus(x).filter(c => !ocupadas.has(c));
  const ops = [{ op: 'set', col: 'ausencias', id: x.id, data: { ini: x.ini, fim: x.fim, status: 'aprovado', aprovadoPor: DB.user.email, aprovadoEm: agoraISO(), slots: slots.map(c => slotId(x.barbeiroId, H, c)) }, merge: true }];
  slots.forEach(c => ops.push({ op: 'set', col: 'slots', id: slotId(x.barbeiroId, H, c), data: { data: H, hora: c, barbeiroId: x.barbeiroId, agId: 'pausa-' + x.id } }));
  await DB.batch(ops); toast(`${prim(barb(x.barbeiroId).nome)} liberado ${x.ini}–${x.fim}`, 'ok');
  if (DB.modo === 'firebase') avApi('/avisar', { para: x.barbeiroId, tag: 'ped-' + x.id, url: './?ir=meu', titulo: '✅ Pode sair', texto: `${prim(DB.user.nome || donoNome())} liberou: ${x.motivo.toLowerCase()} das ${x.ini} às ${x.fim}` }).catch(() => {});
};
ACT.negarPed = async el => {
  const x = S.ausencias.find(a => a.id === el.dataset.id); if (!x) return;
  await DB.set('ausencias', x.id, { status: 'negado', aprovadoPor: DB.user.email, aprovadoEm: agoraISO() }); toast('Pedido não liberado');
  if (DB.modo === 'firebase') avApi('/avisar', { para: x.barbeiroId, tag: 'ped-' + x.id, url: './?ir=meu', titulo: '❌ Agora não dá', texto: `${prim(DB.user.nome || donoNome())} não liberou a saída das ${x.ini}. Fala com ele no salão.` }).catch(() => {});
};
ACT.cancelarAus = async el => { const x = S.ausencias.find(a => a.id === el.dataset.id); if (!x) return; await encerrarAus(x, null); fecharSheet(); toast('Pausa cancelada'); };
ACT.passarAg = async el => {
  const a = S.ags.find(x => x.id === el.dataset.id), nb = el.dataset.b; if (!a) return;
  if (!await pergunta(`Passar ${a.clienteNome} (${a.hora}) pro ${curto(barb(nb).nome)}?`, 'Passar')) return;
  const cel = celulas(S.bar, a.hora, a.duracao), novos = cel.map(c => slotId(nb, a.data, c));
  const ops = [...(a.slots || []).map(sid => ({ op: 'del', col: 'slots', id: sid })), { op: 'set', col: 'agendamentos', id: a.id, data: { barbeiroId: nb, slots: novos }, merge: true }];
  cel.forEach((c, i) => ops.push({ op: 'set', col: 'slots', id: novos[i], data: { data: a.data, hora: c, barbeiroId: nb, agId: a.id } }));
  await DB.batch(ops); toast(`${a.clienteNome} agora é com ${curto(barb(nb).nome)}`, 'ok');
  const tel = a.clienteTel; if (tel) abrirLink(waLink(tel, `Oi, ${a.clienteNome.split(' ')[0]}! Seu horário das ${a.hora} na ${S.bar.nome} vai ser com o ${curto(barb(nb).nome)}, tudo certo? 💈`), 'Avisar o cliente', 'Avisar no WhatsApp');
};

// Janelinhas próprias (o navegador pode bloquear confirm/alert dentro de outros sites)
// apagar, excluir, cancelar, tirar, remover, desconectar: o "Sim" vira "segure para confirmar" (ref. 01 da biblioteca)
const ehPerigo = msg => /^(apagar|excluir|cancelar|tirar|remover|desconectar|zerar)\b/i.test(String(msg).trim());
function pergunta(msg, sim = 'Sim', nao = 'Voltar') {
  return new Promise(res => {
    const perigo = ehPerigo(msg) && !semAnim();
    const bg = document.createElement('div'); bg.className = 'dlg-bg';
    bg.innerHTML = `<div class="dlg" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><div class="dlg-b"><button class="btn ghost" data-r="0">${nao}</button>${perigo
      ? `<button class="btn cp-segure perigo" data-r="1" aria-label="${esc(sim)} (segure para confirmar)"><span>${sim}</span><small>segure para confirmar</small></button>`
      : `<button class="btn primary" data-r="1">${sim}</button>`}</div></div>`;
    document.body.appendChild(bg);
    const fim = v => { bg.remove(); res(v); };
    if (perigo) {
      const b = bg.querySelector('.cp-segure'); let tm = 0;
      const solta = () => { clearTimeout(tm); b.classList.remove('segurando'); };
      b.addEventListener('pointerdown', () => { b.classList.add('segurando'); try { navigator.vibrate?.(8); } catch {} tm = setTimeout(() => { try { navigator.vibrate?.([20, 40, 30]); } catch {} fim(true); }, 900); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, solta));
      b.addEventListener('contextmenu', e => e.preventDefault());
      setTimeout(() => b.focus({ preventScroll: true }), 60);
    }
    bg.addEventListener('click', e => {
      const b = e.target.closest('[data-r]'); if (!b && e.target !== bg) return; e.stopPropagation(); e.preventDefault();
      if (b?.classList.contains('cp-segure')) { if (e.detail === 0) fim(true); else { const d = b.querySelector('small'); if (d) d.textContent = 'segure até encher'; b.classList.remove('cp-sacode'); void b.offsetWidth; b.classList.add('cp-sacode'); } return; }
      fim(b?.dataset.r === '1');
    });
  });
}
function abrirLink(url, titulo, rotulo, texto = '') {
  sheet(`${sh(esc(titulo))}${texto ? `<textarea class="txt-copia" rows="6" readonly>${esc(texto)}</textarea>` : ''}
    <div class="acoes"><a class="btn wa" target="_blank" rel="noopener" href="${esc(url)}" data-act="fecharDepois">${ICO.wa}${esc(rotulo)}</a>${texto ? `<button class="btn" data-act="copiarTxt">${ICO.copy}Copiar texto</button>` : ''}</div>`);
}
ACT.copiarTxt = async () => { const t = $('.sheet-bg:last-child .txt-copia'); try { await navigator.clipboard.writeText(t.value); toast('Copiado', 'ok'); } catch { t.select(); toast('Texto selecionado: toque e copie'); } };

// ======================================================= SHEET (janela de baixo)
function sh(t, sub = '') { return `<div class="sh"><div><h2>${t}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="ib" data-act="fechar" aria-label="Fechar">${ICO.x}</button></div>`; }
function sheet(html, cls = '') {
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  bg.innerHTML = `<div class="sheet ${cls}" role="dialog" aria-modal="true"><div class="grip"></div>${html}</div>`;
  $('#sheets').appendChild(bg); requestAnimationFrame(() => bg.classList.add('on'));
  bg.addEventListener('mousedown', e => { if (e.target === bg) fecharSheet(); });
  try { if (!history.state?.sheet) history.pushState({ sheet: true }, ''); } catch {}
  const f = bg.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=date]):not([type=file]):not([disabled]):not(.nofoco)');
  if (f && largo() && !f.value) setTimeout(() => f.focus(), 250);
  return bg;
}
function fecharSheet() {
  const els = $$('#sheets .sheet-bg:not(.saindo)'), el = els[els.length - 1]; if (!el) return;
  el.classList.add('saindo'); el.classList.remove('on'); setTimeout(() => el.remove(), 220);
  if (VPend.size && !sheetAberto()) { const m = VPend; VPend = new Map(); setTimeout(() => !sheetAberto() && rolaValores(m), 200); }
}
const sheetAberto = () => !!$('#sheets .sheet-bg:not(.saindo)');
// Botão "voltar" do Android fecha a janela aberta em vez de sair do app
window.addEventListener('popstate', () => { if (sheetAberto()) { fecharSheet(); if (sheetAberto()) try { history.pushState({ sheet: true }, ''); } catch {} } });
ACT.fechar = () => fecharSheet();
document.addEventListener('keydown', e => { if (e.key === 'Escape') fecharSheet(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.formas .abre')) { e.preventDefault(); e.target.click(); } });

// ======================================================= EVENTOS
document.addEventListener('click', e => {
  if (e.target.matches?.('.hid-date')) { try { e.target.showPicker(); } catch {} return; }
  const t = e.target.closest('[data-act]'); if (!t) return;
  const f = ACT[t.dataset.act]; if (!f) return;
  if (t.tagName === 'A') { f(t, e); return; }   // links seguem abrindo normalmente
  if (t.tagName === 'LABEL') return;              // labels com input de data
  e.preventDefault();
  if (t._indo || t.classList.contains('cp-ocupado')) return;  // já está trabalhando: um toque = uma operação
  const r = f(t, e);
  // salvar e vender travam já no primeiro toque (dois toques rápidos lançavam a venda duas vezes)
  if (r && typeof r.then === 'function' && /^salvar/.test(t.dataset.act)) { t._indo = 1; const solta = () => { t._indo = 0; }; r.then(solta, solta); }
  if (r && typeof r.then === 'function' && (t.tagName === 'BUTTON')) esperaBotao(t, r);
});
// ref. 13 da biblioteca: o botão mostra que está trabalhando (só se demorar), não aceita o 2º toque e confirma no fim
function esperaBotao(b, r) {
  let ocupado = false;
  let perguntou = false; // abriu a confirmação ("Apagar…?"): o botão não gira por baixo e não mostra visto se a pessoa voltar
  const tm = setTimeout(() => { if (!b.isConnected) return; if (document.querySelector('.dlg-bg')) { perguntou = true; return; } ocupado = true; b.classList.add('cp-ocupado'); b.setAttribute('aria-busy', 'true'); }, 280);
  r.then(() => { clearTimeout(tm); if (!b.isConnected) return; b.classList.remove('cp-ocupado'); b.removeAttribute('aria-busy');
      if (ocupado && !perguntou && b.classList.contains('btn')) { b.classList.remove('cp-feito'); void b.offsetWidth; b.classList.add('cp-feito'); setTimeout(() => b.classList.remove('cp-feito'), 750); } },
    () => { clearTimeout(tm); if (!b.isConnected) return; b.classList.remove('cp-ocupado'); b.removeAttribute('aria-busy'); b.classList.remove('cp-sacode'); void b.offsetWidth; b.classList.add('cp-sacode'); });
}
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); if (t && IN[t.dataset.in] && t.type !== 'date') IN[t.dataset.in](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-in]'); if (t && IN[t.dataset.in] && (t.type === 'date' || t.type === 'checkbox' || t.type === 'time')) IN[t.dataset.in](t, e); });

// ======================================================= ASSISTENTE NO WHATSAPP (simulador)
// Mostra como a assistente atende no WhatsApp usando os dados reais da barbearia:
// preços, horários livres, fila do balcão e perfumes. No modo demonstração ela grava de verdade
// (o agendamento aparece na Agenda e a pessoa entra na fila do Balcão).
const W = { msgs: [], log: [], etapa: 'inicio', d: {}, digitando: false, txt: '', iniciado: false };
const zapGrava = () => DB.modo === 'demo';
const nomeZap = () => S.bar.assistente?.nome || 'Bia';
const hhmm = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const prim = n => (n || '').trim().split(/\s+/)[0];
const zLog = (t, tipo = '') => W.log.unshift({ t, tipo, h: hhmm() });

function vZap() {
  return `${topo('WhatsApp', `Todas as conversas da barbearia · ${esc(atendCurto())} responde tudo daqui`, (dono() || travado()) ? `<button class="btn ghost" data-act="ir" data-v="zapTeste">✦ Testar a assistente</button>` : '')}${zapCard()}${vInbox()}${HR_INTERNO ? `<div class="cols2" style="margin-top:14px">${cardPlanos()}<div class="card hr-int" id="hrInt">${cardLucro()}</div></div>` : ''}`;
}
function vZapTeste() {
  if (!W.iniciado) { W.iniciado = true; zCliente('Oi, boa tarde'); }
  const real = !zapGrava();
  return `${topo('WhatsApp', 'Teste: escreva como se fosse o cliente', `<button class="btn ghost" data-act="ir" data-v="zap">${ICO.l || '‹'} Voltar</button><button class="btn ${iaLigada() ? 'ghost' : 'primary'}" data-act="iaConfig">✦ ${iaLigada() ? 'IA ligada' : 'Ligar IA grátis'}</button><button class="btn ghost" data-act="zapReset">Recomeçar</button>`)}
  <div class="zap-wrap">
    <div class="zap-fone">
      <div class="zap-top"><div class="zap-av">${S.bar.logo ? `<img src="${esc(S.bar.logo)}" alt="">` : ''}</div><div><b>${esc(S.bar.nome)}</b><small id="zapSt">online</small></div></div>
      <div class="zap-msgs" id="zapMsgs"></div>
      <div class="zap-sug" id="zapSug"></div>
      <div class="zap-in"><input id="zapIn" data-in="zapTxt" placeholder="Mensagem" autocomplete="off" value="${esc(W.txt)}"><button class="zap-env" data-act="zapEnviar" aria-label="Enviar">${ICO.r}</button></div>
    </div>
    <div class="zap-lado">
      <div class="card zap-log"><h3>O que a assistente fez</h3><div id="zapLog"></div></div>
      <div class="card zap-info">
        <h3>Como fica de verdade</h3>
        <ul>
          <li>Ela atende no <b>número da barbearia</b>, 24 horas, com as informações deste sistema (preços, horários livres, fila, perfumes).</li>
          <li>Marca direto na agenda e coloca na fila do balcão. O <b>${esc(atendCurto())}</b> vê tudo no notebook na hora.</li>
          <li>Se o cliente pedir pessoa, reclamar ou for algo que ela não sabe, ela <b>chama um atendente</b> e para de responder.</li>
          <li>Quem marca com o <b>Hugo</b> faz ele receber o aviso no celular.</li>
        </ul>
        <small class="muted">${iaLigada() ? 'Com a IA ligada ela entende o cliente do jeito que ele escrever. Quem confere e grava o horário é sempre o sistema.' : 'Ligue a IA grátis (botão lá em cima) pra ela entender qualquer mensagem, não só os botões.'} Aqui é só teste: nada vai pro WhatsApp do cliente.</small>
      </div>

      ${HR_INTERNO ? `<div class="card hr-int" id="hrInt">${cardLucro()}</div>` : ''}
      ${real ? '<div class="alerta"><div><b>Modo real</b><small>Aqui é só simulação: nada do que você escrever é gravado na agenda.</small></div></div>' : ''}
    </div>
  </div>`;
}

// ---- CAIXA DE ENTRADA DO WHATSAPP: todas as conversas, resposta manual e chamado pro Breno
const convPendentes = () => (S.conversas || []).filter(c => ['novo', 'humano'].includes(c.status) && (c.naoLidas || 0) > 0);
const hmISO = iso => { const d = new Date(iso); return isNaN(d) ? '' : (ymd(d) === hoje() ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`); };
// A assistente para de mandar QUALQUER mensagem pra um cliente quando a equipe assume a conversa
// (escreveu pra ele ou tocou em "Assumir") ou quando ela mesma chamou o atendente. Só volta quando alguém liga de novo.
// Conversas antigas (sem o campo) seguem a regra de antes: pedido de pessoa, ou equipe respondeu nas últimas 3 h.
function biaPausada(c) {
  if (!c) return false; if (c.pausada !== undefined) return !!c.pausada;
  const ultEq = [...(c.msgs || [])].reverse().find(x => x.de === 'eq');
  return c.status === 'humano' || (c.status === 'equipe' && !!ultEq && Date.now() - new Date(ultEq.em) < 3 * 3600e3);
}
const ST_CONV = { novo: ['Sem resposta', 'red'], humano: ['Sem resposta', 'red'], equipe: ['Em atendimento', 'amber'], bot: ['Assistente respondeu', 'gray'], resolvido: ['Resolvido', 'gray'] };
function vInbox() {
  const lst = [...(S.conversas || [])].sort((a, b) => (convPendentes().includes(b) ? 1 : 0) - (convPendentes().includes(a) ? 1 : 0) || (b.ultimaEm || '').localeCompare(a.ultimaEm || ''));
  const filtro = S.zapFiltro || 'todas', vis = lst.filter(c => filtro === 'todas' || (filtro === 'novo' ? ['novo', 'humano'].includes(c.status) : filtro === 'resolvido' ? ['resolvido', 'bot'].includes(c.status) : c.status === filtro));
  const sel = S.convSel && lst.find(c => c.id === S.convSel);
  const item = c => { const u = (c.msgs || []).at(-1), st = ST_CONV[c.status] || ST_CONV.bot;
    return `<button class="cv-i ${sel?.id === c.id ? 'on' : ''} ${c.naoLidas ? 'nl' : ''}" data-act="abrirConv" data-id="${c.id}"><div class="avatar">${iniciais(c.nome || '?')}</div>
      <div class="cv-t"><div class="cv-l"><b>${esc(c.nome || telBonito(c.tel))}</b><small>${hmISO(c.ultimaEm)}</small></div>
      <div class="cv-l"><span>${u ? (u.de === 'cli' ? '' : u.de === 'eq' ? 'Você: ' : 'Automático: ') + esc(u.t) : ''}</span>${c.naoLidas ? `<i class="bdg">${c.naoLidas}</i>` : ''}</div>
      <span class="cv-tags"><span class="st ${st[1]}">${st[0]}</span>${assistenteLigada() ? biaTg(c) : ''}</span></div></button>`; };
  const lista = `<div class="cv-lista ${sel ? 'tem-sel' : ''}">
    <div class="chips">${[['todas', 'Todas'], ['novo', 'Sem resposta'], ['equipe', 'Em atendimento'], ['resolvido', 'Resolvidas']].map(([k, n]) => `<button class="chip ${filtro === k ? 'on' : ''}" data-act="zapFiltro" data-f="${k}">${n}</button>`).join('')}</div>
    ${vis.map(item).join('') || '<p class="muted pad">Nenhuma conversa aqui.</p>'}</div>`;
  const chat = sel ? `<div class="cv-chat" id="cvChat">${chatHtml(sel)}</div>` : `<div class="cv-chat vazio-c"><div class="vazio">${ICO.wa}<b>Escolha uma conversa</b><span>Quando um cliente manda mensagem, a conversa aparece em vermelho e a equipe recebe um aviso.</span></div></div>`;
  return `<div class="inbox ${sel ? 'aberta' : ''}">${lista}${chat}</div>
    ${zapGrava() ? '<p class="muted">Demonstração: as respostas não saem de verdade. Com o número ligado, o que for escrito aqui chega no WhatsApp do cliente.</p>' : ''}`;
}
function chatHtml(c) {
  const st = ST_CONV[c.status] || ST_CONV.bot, cl = clienteDaConv(c);
  const ms = (c.msgs || []).map(m => `<div class="zm ${m.de === 'cli' ? 'in' : 'out'} ${m.de}"><div class="zb">${m.de === 'eq' ? `<i class="zq">${esc(m.por || 'Equipe')}</i>` : m.de === 'bot' || m.de === 'auto' ? `<i class="zq">Automático${m.auto ? ' · ' + esc(m.auto) : ''}</i>` : m.audio ? `<i class="zq">Áudio${m.audio > 1 ? ` · ${m.audio}s` : ''} · transcrito</i>` : m.audioErro ? `<i class="zq">Áudio não transcrito · ${esc(m.audioErro)}</i>` : ''}${m.cita ? `<span class="zcita">${esc(m.cita.audio ? 'Áudio: ' + m.cita.t : m.cita.t)}</span>` : ''}${esc(m.t).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>')}${m.fig && m.t !== '[figurinha]' ? '<br><i class="zq">+ figurinha</i>' : ''}<span class="zh">${hmISO(m.em)}</span></div></div>`).join('');
  // cabeçalho limpo: nome + uma linha de informação; as ações ficam no botão ⋯
  const prox = cl && S.ags.filter(a => a.clienteId === cl.id && a.data >= hoje() && ['confirmado', 'pendente'].includes(a.status)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0];
  const info = cl ? [prox ? `marcado ${prox.data === hoje() ? 'hoje' : dataCurta(prox.data)} ${prox.hora}` : '', `${cl.visitas || 0} visitas`].filter(Boolean).join(' · ') : 'Contato novo';
  const sug = sugestoes(c)[0];
  const ass = assistenteLigada() ? biaPausada(c) : null;
  return `<div class="cv-h limpo"><button class="ib cv-voltar" data-act="fecharConv" aria-label="Voltar">${ICO.l}</button><div class="avatar">${iniciais(c.nome || '?')}</div>
      <div class="cv-ht"><b>${esc(cl?.nome || c.nome || telBonito(c.tel || ''))}</b><small><i class="cv-dot ${st[1]}"></i>${st[0]} · ${esc(info)}</small></div>
      <button class="ib cv-mais" data-act="convMenu" aria-label="Mais opções">⋯</button></div>
    <div class="zap-msgs cv-msgs" id="cvMsgs">${ms}</div>
    <div class="cv-pe">
      ${ass === null ? '' : `<div class="cv-quem ${ass ? 'eu' : ''}"><span>${ass ? `Você está atendendo · ${esc(nomeZap())} parada` : `✦ ${esc(nomeZap())} está atendendo`}</span><button class="btn sm ${ass ? 'ghost' : ''}" data-act="convAssumirTg" data-id="${esc(c.id)}">${ass ? `Devolver pra ${esc(nomeZap())}` : 'Assumir'}</button></div>`}
      <div class="cv-uma">${sug ? `<button class="zbt sug" data-act="convRapida" data-t="${esc(sug)}" title="${esc(sug)}">${esc(sug.replace(/\s*\n+\s*/g, ' '))}</button>` : ''}<button class="zbt mais" data-act="convRespostas">Respostas</button></div>
      <div class="zap-in"><textarea id="cvIn" rows="1" placeholder="Responder como ${esc(prim(travado() ? nomeAtend() : DB.user.nome))}…"></textarea><button class="zap-env" data-act="convEnviar" aria-label="Enviar">${ICO.r}</button></div>
    </div>`;
}
// ⋯ do cabeçalho: tudo que antes ficava espalhado na tela da conversa
ACT.convMenu = () => {
  const c = S.conversas.find(x => x.id === S.convSel); if (!c) return; const cl = clienteDaConv(c), meta = cfgFid().meta;
  const it = (act, ico, t, sub, extra = '') => `<button class="set-i" data-act="${act}" ${extra}>${ico}<span><b>${t}</b>${sub ? `<small>${sub}</small>` : ''}</span>${ICO.r}</button>`;
  sheet(`${sh(esc(cl?.nome || c.nome || 'Cliente'), `${telBonito(c.tel || '')}${cl ? ` · ${cl.visitas || 0} visitas · ${cl.selos || 0}/${meta} selos` : ' · contato novo'}`)}<div class="set">
    ${['resolvido', 'bot'].includes(c.status) ? it('convMenuIr', ICO.wa, 'Reabrir conversa', '', 'data-a="convStatus" data-s="equipe"') : it('convMenuIr', ICO.check, 'Marcar como resolvida', 'Sai da lista de sem resposta', 'data-a="convStatus" data-s="resolvido"')}
    ${it('convMenuIr', ICO.agenda, 'Marcar horário', '', 'data-a="convAgendar"')}
    ${it('convMenuIr', ICO.users, 'Pôr na fila', 'Pra quem vem sem marcar', 'data-a="convFila"')}
    ${cl ? '' : it('convMenuIr', ICO.plus, 'Salvar nos clientes', `Nome no WhatsApp: ${esc(c.nome || telBonito(c.tel))}`, 'data-a="convSalvarCli"')}
  </div>`);
};
ACT.convMenuIr = el => { const a = el.dataset.a, d = { ...el.dataset }; fecharSheet(); setTimeout(() => { const b = document.createElement('button'); Object.assign(b.dataset, d); ACT[a]?.(b); }, 220); };
// "Respostas": sugestões + respostas rápidas + as suas, numa janela só
ACT.convRespostas = () => {
  const c = S.conversas.find(x => x.id === S.convSel); if (!c) return;
  const bt = (t, r) => `<button class="cv-resp" data-act="convUsar" data-t="${esc(t)}"><b>${esc(r || t.split('\n')[0])}</b>${r ? `<small>${esc(t)}</small>` : t.includes('\n') ? `<small>${esc(t.split('\n').slice(1).join(' '))}</small>` : ''}</button>`;
  sheet(`${sh('Respostas', 'Toque pra colocar na mensagem. Dá pra mudar antes de enviar.')}
    <div class="cv-resps"><small class="cv-rt">Sugestões pra esta conversa</small>${sugestoes(c).map(t => bt(t)).join('')}
    <small class="cv-rt">Respostas rápidas</small>${rapidas(c).map(([r, t]) => bt(t, r)).join('')}</div>
    <div class="sheet-foot"><button class="btn ghost" data-act="minhasResp">${ICO.edit}Minhas respostas</button><button class="btn" data-act="fechar">Fechar</button></div>`);
};
ACT.convUsar = el => { const t = el.dataset.t; fecharSheet(); setTimeout(() => ACT.convRapida({ dataset: { t } }), 200); };
// ---- Sugestões de resposta: o sistema escreve, o Breno confere e envia. Nada sai sozinho.
function livresHoje(bid, dur = 30) {
  const d = hoje(), set = new Set();
  S.ags.filter(a => a.data === d && a.barbeiroId === bid && OCUPA.includes(a.status)).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(h => set.add(h)));
  ausDe(bid, d).forEach(x => celulasAus(x).forEach(h => set.add(h)));
  return horariosLivres(S.bar, d, dur, set, { antecedenciaMin: 20 });
}
function clienteDaConv(c) { const t = telLimpo(c.tel || ''); return S.clientes.find(x => t && telLimpo(x.tel) === t); }
function sugestoes(c) {
  const ult = [...(c.msgs || [])].reverse().find(m => m.de === 'cli'), t = norm(ult?.t || ''), cl = clienteDaConv(c), nome = prim(cl?.nome || c.nome || '');
  const oi = (() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; })() + (nome ? `, ${nome}` : '') + '!';
  const out = [];
  if (/preco|valor|quanto|tabela|custa/.test(t)) out.push(`${oi} Nossos valores:\n${ativosS().map(s => `✂️ ${s.nome}: ${brl(s.preco)}`).join('\n')}`);
  if (/horario|hoje|amanha|marcar|agendar|agenda|vaga|tem como|encaixe/.test(t)) {
    const hs = ativosB().map(b => { const l = livresHoje(b.id).slice(0, 3); return l.length ? `${curto(b.nome)}: ${l.join(', ')}` : `${curto(b.nome)}: lotado hoje`; });
    out.push(`${oi} Hoje ainda tenho:\n${hs.join('\n')}\nQual fica melhor pra você?`);
  }
  if (/fila|demora|espera|agora|tem gente|ta cheio|movimento/.test(t)) {
    const P = planoBalcao(); out.push(`${oi} Agora: ${Object.values(P.barb).map(pb => { const x = Math.max(pb.livre, P.agora); return `${curto(pb.b.nome)} ${x - P.agora <= 10 ? 'tá livre' : 'fica livre ~' + toHM(x)}`; }).join(' · ')}. Quer que eu te coloque na fila? Te aviso quando estiver perto da sua vez 💈`);
  }
  if (/perfume|lattafa|asad|khamrah|arabe|fragrancia|cheiro/.test(t)) {
    const ps = S.produtos.filter(p => catDe(p) === 'Perfumes' && (p.estoque ?? 0) > 0);
    out.push(ps.length ? `${oi} Temos estes perfumes árabes 🔥\n${ps.map(p => `• ${p.nome}: ${brl(p.preco)}`).join('\n')}\nQuer que eu separe algum?` : `${oi} Os perfumes acabaram, chegam em breve! Te aviso 😉`);
  }
  if (/endereco|onde fica|localiza|abre|fecha|domingo|feriado|funciona/.test(t)) { const h = horarioDoDia(S.bar, hoje()); out.push(`${oi} Funcionamos de segunda a sábado, das ${HORARIO_PADRAO?.ini || '09:00'} às ${HORARIO_PADRAO?.fim || '19:00'}${h.aberto ? ` (hoje até ${h.fim})` : ''}. 📍 ${S.bar.endereco || S.bar.cidade || ''}`); }
  if (/torto|ruim|reclam|errado|nao gostei|estragou|arrumar/.test(t)) { const l = livresHoje(ativosB()[0]?.id)[0]; out.push(`${oi} Poxa, me desculpa por isso 🙏 Pode passar aqui${l ? ` hoje às ${l}` : ' amanhã'} que a gente arruma pra você, sem custo nenhum.`); }
  if (/sobrancelha|luzes|desenho|pigment|platinad/.test(t) && !out.length) out.push(`${oi} Fazemos sim! ${ativosS().filter(s => /sobrancelha|pigment|platin/i.test(s.nome)).map(s => `${s.nome} ${brl(s.preco)}`).join(' · ')}. Quer marcar?`);
  if (/obrigad|valeu|vlw|tmj|beleza|blz|ok|show|tô indo|to indo/.test(t)) out.push(`Nós que agradecemos${nome ? `, ${nome}` : ''}! Até breve 💈`);
  if (!out.length) out.push(`${oi} Como posso te ajudar? 💈`);
  out.push('Já te respondo, só um minuto 🙏');
  if (/horario|marcar|agendar|vaga/.test(t)) out.push(`Se preferir, marca direto por aqui: ${linkOnline()}`);
  return out.slice(0, 4);
}
// liga/desliga a assistente só para esta conversa (o Breno escolhe quem ela atende)
const biaTg = c => { const on = !biaPausada(c); return `<span class="bia-tg ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="convBiaTg" data-id="${esc(c.id)}" title="${on ? 'Toque para a ' + esc(nomeZap()) + ' parar de responder este cliente' : 'Toque para a ' + esc(nomeZap()) + ' voltar a responder este cliente'}"><i></i>${esc(nomeZap())} ${on ? 'atende' : 'desligada'}</span>`; };
ACT.convBiaTg = async (el, e) => { e?.stopPropagation?.(); const c = S.conversas.find(x => x.id === el.dataset.id); if (!c) return;
  if (biaPausada(c)) return ACT.convBia(el);
  await DB.set('conversas', c.id, { pausada: true, pausadaPor: prim(travado() ? nomeAtend() : DB.user.nome) || 'A equipe', pausadaEm: new Date().toISOString(), status: ['bot', 'resolvido'].includes(c.status) ? c.status : 'equipe' });
  toast(`${nomeZap()} desligada para ${prim(c.nome || 'este cliente')}`, 'ok'); };
ACT.convAssumirTg = async el => { const c = S.conversas.find(x => x.id === el.dataset.id); if (!c) return; return biaPausada(c) ? ACT.convBia(el) : ACT.convAssumir(el); };
// faixa no topo da conversa: a assistente está respondendo este cliente, ou está pausada (a equipe assumiu)
function faixaBia(c) {
  if (!assistenteLigada()) return '';
  if (biaPausada(c)) {
    const quem = c.pausadaPor || (c.status === 'humano' ? nomeZap() : 'A equipe'), quando = c.pausadaEm ? ` às ${hmISO(c.pausadaEm)}` : '';
    const porque = quem === nomeZap() ? `${esc(nomeZap())} chamou ${esc(prim(atendCurto()))}${quando}${c.motivo ? ': ' + esc(c.motivo) : ''}` : `${esc(quem)} assumiu${quando}`;
    return `<div class="cv-bia off"><span class="cv-bia-i">✋</span><span><b>${esc(nomeZap())} pausada com este cliente</b><small>${porque}. Ela não manda nenhuma mensagem pra ele até desligar o Assumir conversa, lá embaixo.</small></span></div>`;
  }
  return `<div class="cv-bia"><span class="cv-bia-i">✦</span><span><b>${esc(nomeZap())} está atendendo este cliente</b><small>Se você responder ou ligar o Assumir conversa, lá embaixo, ela para de mandar mensagem pra ele.</small></span></div>`;
}
ACT.convAssumir = async el => {
  const c = S.conversas.find(x => x.id === (el?.dataset?.id || S.convSel)); if (!c) return;
  await DB.set('conversas', c.id, { pausada: true, pausadaPor: prim(travado() ? nomeAtend() : DB.user.nome) || 'A equipe', pausadaEm: new Date().toISOString(), status: 'equipe', naoLidas: 0 });
  toast(`Você assumiu. ${nomeZap()} não manda mais mensagem pra ${prim(c.nome || 'este cliente')}`, 'ok');
};
ACT.convBia = async el => {
  const c = S.conversas.find(x => x.id === (el?.dataset?.id || S.convSel)); if (!c) return;
  await DB.set('conversas', c.id, { pausada: false, pausadaPor: '', pausadaEm: '', motivo: '', naoLidas: 0, status: ['humano', 'novo', 'equipe'].includes(c.status) ? 'resolvido' : c.status, bot: { ...(c.bot || {}), etapa: 'inicio', d: {} } });
  toast(`${nomeZap()} ligada de novo: ela responde ${prim(c.nome || 'este cliente')} na próxima mensagem`, 'ok');
};
ACT.convFila = () => {
  const c = S.conversas.find(x => x.id === S.convSel); if (!c) return; ACT.chegou();
  const cl = clienteDaConv(c); K.nome = cl?.nome || c.nome || ''; K.tel = telLimpo(c.tel || ''); if (cl) K.clienteId = cl.id;
  if ($('#kN')) $('#kN').value = K.nome; if ($('#kT')) $('#kT').value = telBonito(K.tel);
};
// botões de resposta rápida: um toque e o texto vai pra caixa de mensagem (dá pra mudar antes de enviar)
function livresNoDia(bid, d, dur = 30) {
  const set = new Set();
  S.ags.filter(a => a.data === d && a.barbeiroId === bid && OCUPA.includes(a.status)).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(h => set.add(h)));
  ausDe(bid, d).forEach(x => celulasAus(x).forEach(h => set.add(h)));
  return horariosLivres(S.bar, d, dur, set, { antecedenciaMin: 20 });
}
function rapidas(c) {
  const cl = clienteDaConv(c), nome = prim(cl?.nome || (c.nome !== 'Cliente' ? c.nome : '') || '');
  const oi = (() => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; })() + (nome ? `, ${nome}` : '') + '!';
  const dia = d => { if (!horarioDoDia(S.bar, d).aberto) return `${oi} ${d === hoje() ? 'Hoje' : 'Amanhã'} a gente não abre 😕 Quer que eu veja outro dia pra você?`;
    const hs = ativosB().map(b => { const l = livresNoDia(b.id, d).slice(0, 4); return `💈 ${curto(b.nome)}: ${l.length ? l.join(', ') : 'lotado'}`; });
    return `${oi} ${d === hoje() ? 'Hoje' : 'Amanhã'} ainda tenho:\n${hs.join('\n')}\nQual fica melhor pra você?`; };
  const P = planoBalcao(), fila = Object.values(P.barb).map(pb => { const x = Math.max(pb.livre, P.agora); return `💈 ${curto(pb.b.nome)}: ${x - P.agora <= 10 ? 'livre agora' : 'livre por volta das ' + toHM(x)}`; });
  const prox = cl && S.ags.filter(a => a.clienteId === cl.id && a.data >= hoje() && ['confirmado', 'pendente'].includes(a.status)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0];
  const perf = S.produtos.filter(p => catDe(p) === 'Perfumes' && (p.estoque ?? 0) > 0), h = horarioDoDia(S.bar, hoje());
  const out = [
    ['👋 Oi', `${oi} Aqui é o ${prim(atendCurto())}, da *${S.bar.nome}* 💈 Como posso te ajudar?`],
    ['⏳ Um minuto', 'Já te respondo, só um minutinho 🙏'],
    ['📅 Vagas hoje', dia(hoje())],
    ['📆 Vagas amanhã', dia(addDays(hoje(), 1))],
    ['💈 Fila agora', `${oi} Agora tá assim:\n${fila.join('\n')}\nQuer que eu te coloque na fila? Te aviso quando estiver perto da sua vez 😉`],
    ['🪑 Pode vir', `Pode vir agora${nome ? `, ${nome}` : ''}! A cadeira tá livre 💈`],
    ['💰 Preços', `${oi} Nossos valores:\n${ativosS().map(s => `✂️ ${s.nome}: *${brl(s.preco)}*`).join('\n')}`],
    ['🔗 Link pra marcar', `Pra marcar sozinho, é só tocar aqui e escolher o horário 👇\n${linkOnline()}`],
    ...(prox ? [['✅ Confirmar horário', `Confirmadíssimo${nome ? `, ${nome}` : ''}! ✅ ${rotDia(prox.data)} às *${prox.hora}* com ${curto(barb(prox.barbeiroId).nome)}. Tolerância de ${TOLERANCIA} minutos, tá? 😉`]] : []),
    ['⏰ Atraso', `Tranquilo! A tolerância é de ${TOLERANCIA} minutos. Se passar disso, a gente chama o próximo e eu te encaixo no primeiro horário livre, beleza? 👍`],
    ['📍 Endereço', `📍 ${S.bar.endereco || S.bar.cidade || ''}\n🕘 Hoje: ${h.aberto ? `${h.ini} às ${h.fim}` : 'fechado'}`],
    ['💳 Pagamento', 'Aceitamos Pix, dinheiro e cartão (débito e crédito) 💳'],
    ...(perf.length ? [['🧴 Perfumes', `Temos estes perfumes árabes 🔥\n${perf.map(p => `• ${p.nome}: *${brl(p.preco)}*`).join('\n')}\nQuer que eu separe algum?`]] : []),
    ['👍 Te espero', `Combinado${nome ? `, ${nome}` : ''}! Te esperamos 💈`],
    ['🙌 Obrigado', `Nós que agradecemos${nome ? `, ${nome}` : ''}! Volte sempre 💈`],
  ];
  return [...(S.bar.respostas || []).map(r => [r.r, r.t]), ...out];
}
// respostas que a própria barbearia cria (ex.: chave Pix, promoção da semana)
ACT.minhasResp = () => {
  const rs = S.bar.respostas || [];
  sheet(`${sh('Minhas respostas rápidas', 'Aparecem primeiro nos botões das conversas')}<div class="frm">
    <div class="lst">${rs.map((r, i) => `<div class="lst-i"><span><b>${esc(r.r)}</b><small>${esc(r.t)}</small></span><button class="ib red" data-act="delResp" data-i="${i}" aria-label="Apagar">${ICO.trash}</button></div>`).join('') || '<p class="muted pad">Nenhuma ainda. Crie as que vocês mais mandam: chave Pix, promoção, aviso de feriado…</p>'}</div>
    <label class="fld"><span>Nome do botão</span><input id="rsR" maxlength="24" placeholder="Ex.: 🔑 Chave Pix"></label>
    <label class="fld"><span>Mensagem</span><textarea id="rsT" rows="3" placeholder="Ex.: Nossa chave Pix é o telefone (74) 9 9999-9999, em nome de Hugo Bittencourtt 💈"></textarea></label></div>
    <div class="sheet-foot"><span></span><button class="btn primary" data-act="salvarResp">${ICO.plus}Adicionar</button></div>`);
};
ACT.salvarResp = async () => {
  const r = ($('#rsR')?.value || '').trim(), t = ($('#rsT')?.value || '').trim(); if (!r || !t) return toast('Escreva o nome do botão e a mensagem', 'erro');
  try { await DB.saveBar({ respostas: [...(S.bar.respostas || []), { r, t }] }); toast('Resposta rápida criada', 'ok'); fecharSheet(); setTimeout(() => ACT.minhasResp(), 150); }
  catch (e) { toast('Só o administrador pode criar respostas: entre como administrador', 'erro'); }
};
ACT.delResp = async el => {
  if (!await pergunta('Apagar esta resposta rápida?')) return;
  try { await DB.saveBar({ respostas: (S.bar.respostas || []).filter((_, i) => i !== +el.dataset.i) }); fecharSheet(); setTimeout(() => ACT.minhasResp(), 150); }
  catch (e) { toast('Só o administrador pode apagar: entre como administrador', 'erro'); }
};
function fichaConv(c) {
  const cl = clienteDaConv(c), meta = cfgFid().meta;
  if (!cl) return `<div class="cv-ficha nova">${ICO.users}<span><b>Contato novo</b><small>Nome no WhatsApp: ${esc(c.nome || telBonito(c.tel))}</small></span><button class="btn sm" data-act="convSalvarCli">${ICO.plus}Salvar cliente</button></div>`;
  const prox = S.ags.filter(a => a.clienteId === cl.id && a.data >= hoje() && ['confirmado', 'pendente'].includes(a.status)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))[0];
  return `<div class="cv-ficha">${ICO.users}<span><b>${esc(cl.nome)}</b><small>${cl.visitas || 0} visitas · ${cl.selos || 0}/${meta} selos${prox ? ` · <b class="ok">marcado ${prox.data === hoje() ? 'hoje' : dataCurta(prox.data)} ${prox.hora} com ${esc(curto(barb(prox.barbeiroId).nome))}</b>` : ''}${cl.ultimaVisita ? ` · última vez ${dataCurta(cl.ultimaVisita)}` : ''}</small></span></div>`;
}
ACT.convSalvarCli = async () => { const c = S.conversas.find(x => x.id === S.convSel); if (!c) return; await DB.add('clientes', { nome: c.nome || 'Cliente', tel: telLimpo(c.tel), visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje(), origem: 'whatsapp' }); toast(`${c.nome || 'Cliente'} salvo nos clientes`, 'ok'); setTimeout(render, 300); };
function respRapidas() {
  const livres = []; const P = planoBalcao();
  for (const id in P.barb) { const pb = P.barb[id]; livres.push(`${curto(pb.b.nome)} ${Math.max(pb.livre, P.agora) - P.agora <= 10 ? 'tá livre agora' : 'fica livre ~' + toHM(Math.max(pb.livre, P.agora))}`); }
  return ['Bom dia! Como posso ajudar? 💈', 'Já te respondo, só um minuto 🙏', `Hoje: ${livres.join(' · ')}`, 'Pode vir agora, a cadeira tá livre 💈', `Valores: ${ativosS().slice(0, 3).map(s => `${s.nome} ${brl(s.preco)}`).join(' · ')}`, `📍 ${S.bar.endereco || S.bar.cidade || ''} · link pra marcar: ${linkOnline()}`, 'Obrigado pela preferência! 🙌'];
}
ACT.convAgendar = () => { const c = S.conversas.find(x => x.id === S.convSel); if (!c) return; formAg(null, {}); if (F) { F.nome = c.nome || ''; F.tel = c.tel || ''; if ($('#fNome')) $('#fNome').value = F.nome; if ($('#fTel')) $('#fTel').value = telBonito(F.tel); } };
function pintaChat() { const m = $('#cvMsgs'); if (m) m.scrollTop = m.scrollHeight; if (S._rascunho && $('#cvIn')) { const i = $('#cvIn'); i.value = S._rascunho; S._rascunho = null; i.style.height = Math.min(140, i.scrollHeight) + 'px'; i.focus(); } }
function atualizaZap() {
  if (S.view === 'zap' && (S.zapAba || 'conversas') === 'conversas' && !sheetAberto()) {
    const inp = $('#cvIn'), v = inp?.value, foc = document.activeElement === inp; render();
    if (v && $('#cvIn')) $('#cvIn').value = v; if (foc) $('#cvIn')?.focus();
  } else if (S.prontos.has('bar')) { const nz = convPendentes().length; $$('[data-act=ir][data-v=zap]').forEach(b => { b.querySelector('.bdg')?.remove(); if (nz) b.insertAdjacentHTML('beforeend', `<i class="bdg">${nz}</i>`); }); if (S.view === 'balcao' && !sheetAberto()) render(); }
}
// Toda mensagem nova de cliente aparece no sistema (cartão no canto da tela, em qualquer tela).
// Se a Bia está respondendo: cartão discreto que some sozinho. Se precisa da equipe: som, notificação do Windows e o cartão fica até alguém abrir.
function avisarZap(antes, arr) {
  if (!antes) return; // primeira carga: não toca
  for (const c of arr) {
    const a = antes.find(x => x.id === c.id), ult = [...(c.msgs || [])].reverse().find(m => m.de === 'cli');
    if (!ult) continue;
    const antesUlt = [...(a?.msgs || [])].reverse().find(m => m.de === 'cli');
    const nova = !antesUlt || (ult.em || '') > (antesUlt.em || '') || (ult.wid && ult.wid !== antesUlt.wid);
    const precisa = (c.naoLidas || 0) > (a?.naoLidas || 0) || (nova && (biaPausada(c) || !assistenteLigada()));
    if (!nova && !precisa) continue;
    if (Date.now() - new Date(ult.em || 0).getTime() > 10 * 60e3) continue; // mensagem velha (sincronização)
    const vendo = S.view === 'zap' && S.convSel === c.id && !document.hidden;
    if (vendo) continue;
    popZap(c, ult.t, precisa);
    if (precisa) {
      bip();
      try { if ('Notification' in window) { const mostra = () => { const n = new Notification(`💬 ${c.nome || 'Cliente'} · precisa de você`, { body: ult.t, icon: 'icons/hr-192.png', tag: 'zap-' + c.id, requireInteraction: true }); n.onclick = () => { window.focus(); ACT.irConv({ dataset: { id: c.id } }); n.close(); }; };
        if (Notification.permission === 'granted') mostra(); else if (Notification.permission !== 'denied') Notification.requestPermission().then(p => p === 'granted' && mostra()); } } catch {}
    }
  }
}
function avisarAgsZap(antes, arr) {
  if (!antes) return;
  for (const a of arr) {
    if (a.origem !== 'whatsapp') continue;
    const v = antes.find(x => x.id === a.id), recente = Date.now() - new Date(a.criadoEm || a.canceladoEm || 0).getTime() < 10 * 60e3;
    const quem = `${esc(curto(barb(a.barbeiroId).nome))} · ${quandoTxt(a.data)} às ${a.hora}`, serv = esc((a.servicos || []).map(x => x.nome).join(' + '));
    if (!v && recente && a.status !== 'cancelado') popAg(a, `📅 ${esc(nomeZap())} marcou`, `${serv} com ${quem}`, 'z-ok');
    else if (v && v.status !== 'cancelado' && a.status === 'cancelado' && a.origemCancel === 'whatsapp') popAg(a, '❌ Desmarcou pelo WhatsApp', `${serv} com ${quem} · o horário ficou livre`, 'z-cancel');
  }
}
function popAg(a, tit, sub, tipo) {
  const box = caixaPops(), el = document.createElement('div'); el.className = 'zpop zag ' + tipo;
  el.innerHTML = `<div class="avatar">${iniciais(a.clienteNome || '?')}</div><div class="zpop-t"><b>${esc(a.clienteNome || 'Cliente')}</b><span>${tit}</span><small>${sub}</small></div>
    <div class="zpop-a"><button class="btn sm" data-act="zpopAgenda" data-d="${a.data}">Ver na agenda</button><button class="ib" data-act="zpopFechar" aria-label="Fechar">✕</button></div>`;
  box.prepend(el); [...box.children].slice(5).forEach(x => x.remove()); setTimeout(() => el.remove(), 20000);
}
ACT.zpopAgenda = el => { el.closest('.zpop')?.remove(); S.view = 'agenda'; S.dia = el.dataset.d; garantirJanela(S.dia); render(); };
const caixaPops = () => { let b = document.getElementById('zapPops'); if (!b) { b = document.createElement('div'); b.id = 'zapPops'; document.body.appendChild(b); } return b; };
// título da janela pisca com quantas conversas esperam resposta (aparece na barra de tarefas do Windows)
const TIT0 = document.title; let titPisca = null;
function piscaTitulo() {
  const n = convPendentes().length; clearInterval(titPisca); titPisca = null;
  if (!n) { document.title = TIT0; return; }
  let on = false; titPisca = setInterval(() => { on = !on; document.title = on ? `(${n}) 💬 WhatsApp esperando resposta` : TIT0; }, 1200);
}
function popZap(c, txt, precisa) {
  const box = caixaPops();
  box.querySelector(`[data-conv="${c.id}"]`)?.remove();
  const el = document.createElement('div'); el.className = 'zpop ' + (precisa ? 'quer' : 'bia'); el.dataset.conv = c.id;
  el.innerHTML = `<div class="avatar">${iniciais(c.nome || '?')}</div><div class="zpop-t"><b>${esc(c.nome || telBonito(c.tel || ''))}</b><span>${esc(String(txt || '').slice(0, 90))}</span><small>${precisa ? (c.motivo ? '🔴 ' + esc(c.motivo) : '🔴 Precisa de você') : `✦ ${esc(nomeZap())} está respondendo`}</small></div>
    <div class="zpop-a"><button class="btn sm ${precisa ? 'primary' : ''}" data-act="zpopAbrir" data-id="${c.id}">Abrir</button><button class="ib" data-act="zpopFechar" aria-label="Fechar">✕</button></div>
    ${precisa ? `<div class="zpop-r"><button class="zbt" data-act="zpopRapida" data-id="${c.id}" data-t="Já te respondo, só um minutinho 🙏">⏳ Um minuto</button><input placeholder="Responder daqui…" data-id="${c.id}" class="zpop-in"><button class="zap-env sm" data-act="zpopEnviar" data-id="${c.id}" aria-label="Enviar">${ICO.r}</button></div>` : ''}`;
  box.prepend(el); [...box.children].slice(4).forEach(x => x.remove());
  if (!precisa) setTimeout(() => el.remove(), 12000);
}
ACT.zpopAbrir = el => { el.closest('.zpop')?.remove(); ACT.irConv({ dataset: { id: el.dataset.id } }); };
ACT.zpopFechar = el => el.closest('.zpop')?.remove();
// responder direto do cartão, sem sair da tela (conta como a equipe assumir)
async function respondeConv(id, t) {
  const c = S.conversas.find(x => x.id === id); t = String(t || '').trim(); if (!c || !t) return;
  const em = new Date().toISOString(), por = prim(travado() ? nomeAtend() : DB.user.nome);
  const real = ZAP.on || (!zapGrava() && (S.bar.zap?.st === 'conectado' || S.bar.zap?.st === 'reconectando'));
  await DB.set('conversas', c.id, { msgs: [...(c.msgs || []), { de: 'eq', t, em, por, ...(real ? { env: 'pend' } : {}) }], status: 'equipe', naoLidas: 0, ultimaEm: em, motivo: '', ...(biaPausada(c) && c.pausada !== undefined ? {} : { pausada: true, pausadaPor: por, pausadaEm: em }) });
  toast(`Enviado pra ${prim(c.nome || 'o cliente')}`, 'ok');
}
ACT.zpopRapida = async el => { await respondeConv(el.dataset.id, el.dataset.t); el.closest('.zpop')?.remove(); };
ACT.zpopEnviar = async el => { const i = el.closest('.zpop')?.querySelector('.zpop-in'); if (!i?.value.trim()) return i?.focus(); await respondeConv(el.dataset.id, i.value); el.closest('.zpop')?.remove(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList?.contains('zpop-in')) { e.preventDefault(); ACT.zpopEnviar({ dataset: { id: e.target.dataset.id }, closest: s => e.target.closest(s) }); } });
function bip() { try { const A = new (window.AudioContext || window.webkitAudioContext)(); [0, .18].forEach(t => { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.0001, A.currentTime + t); g.gain.exponentialRampToValueAtTime(.25, A.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + t + .15); o.connect(g).connect(A.destination); o.start(A.currentTime + t); o.stop(A.currentTime + t + .16); }); } catch {} }
ACT.zapAba = el => { S.zapAba = el.dataset.a; render(); };
ACT.zapFiltro = el => { S.zapFiltro = el.dataset.f; render(); };
ACT.abrirConv = async el => { S.convSel = el.dataset.id; const c = S.conversas.find(x => x.id === S.convSel); render(); if (c?.naoLidas) await DB.set('conversas', c.id, { naoLidas: 0 }); };
ACT.fecharConv = () => { S.convSel = null; render(); };
ACT.irConv = el => { S.view = 'zap'; S.zapAba = 'conversas'; ACT.abrirConv(el); };
ACT.convStatus = async el => { const c = S.conversas.find(x => x.id === S.convSel); if (!c) return; await DB.set('conversas', c.id, { status: el.dataset.s, naoLidas: 0, motivo: el.dataset.s === 'humano' ? c.motivo : '' }); toast(el.dataset.s === 'resolvido' ? 'Conversa resolvida' : 'Conversa reaberta', 'ok'); };
ACT.convRapida = el => { const i = $('#cvIn'); if (!i) return; i.value = el.dataset.t; i.style.height = 'auto'; i.style.height = Math.min(140, i.scrollHeight) + 'px'; i.focus(); };
ACT.convEnviar = async () => {
  const i = $('#cvIn'), t = i?.value.trim(); if (!t) return; const c = S.conversas.find(x => x.id === S.convSel); if (!c) return;
  i.value = ''; const em = new Date().toISOString(), por = prim(travado() ? nomeAtend() : DB.user.nome);
  const real = ZAP.on || (!zapGrava() && (S.bar.zap?.st === 'conectado' || S.bar.zap?.st === 'reconectando'));
  const assume = !biaPausada(c) || c.pausada === undefined ? { pausada: true, pausadaPor: por, pausadaEm: em } : {};
  await DB.set('conversas', c.id, { msgs: [...(c.msgs || []), { de: 'eq', t, em, por, ...(real ? { env: 'pend' } : {}) }], status: 'equipe', naoLidas: 0, ultimaEm: em, motivo: '', ...assume });
  if (assume.pausada && assistenteLigada() && !biaPausada(c)) toast(`Você assumiu: ${nomeZap()} não manda mais mensagem pra ${prim(c.nome || 'este cliente')}`, 'ok');
  // Com o WhatsApp ligado no programa do balcão, a mensagem sai de lá (de qualquer aparelho que a equipe escreva).
  if (real && !ZAP.on && S.bar.zap?.st !== 'conectado') toast('Vai sair assim que o programa do balcão conectar o WhatsApp', 'aviso');
  if (zapGrava() && !real) setTimeout(async () => { const c2 = S.conversas.find(x => x.id === c.id); if (!c2) return; const em2 = new Date().toISOString();
    await DB.set('conversas', c.id, { msgs: [...(c2.msgs || []), { de: 'cli', t: 'Beleza, obrigado! 👍', em: em2 }], ultimaEm: em2, ...(S.convSel === c.id ? {} : { status: 'novo', naoLidas: (c2.naoLidas || 0) + 1 }) }); }, 4000);
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && e.target.id === 'cvIn') { e.preventDefault(); ACT.convEnviar(); } });
document.addEventListener('input', e => { if (e.target.id === 'cvIn') { e.target.style.height = 'auto'; e.target.style.height = Math.min(140, e.target.scrollHeight) + 'px'; } });
// o teste da assistente também cai nas Conversas quando ela chama o Breno
async function zHandoff() {
  const em = new Date().toISOString(), id = 'teste';
  const msgs = W.msgs.filter(m => m.t).map(m => ({ de: m.de === 'cli' ? 'cli' : 'bot', t: m.t, em }));
  await DB.set('conversas', id, { nome: 'Cliente do teste', tel: '74999990000', status: 'humano', naoLidas: 1, ultimaEm: em, msgs, motivo: 'O cliente pediu pra falar com uma pessoa' }, false);
}

// ======================================================= WHATSAPP DE VERDADE (QR Code no programa do Windows)
// O programa do balcão conecta o número da barbearia como "aparelho conectado" (igual ao WhatsApp Web).
// Cada mensagem de cliente entra em Conversas; a assistente responde e marca; o que a equipe escreve
// (do notebook ou do celular) sai por esse número. Lembrete 1h antes do horário e aviso 15 min antes na fila.
const ZAP = { on: !!window.desktop?.zap, st: { st: 'desligado' }, ini: false, cadeia: Promise.resolve(), enviando: new Set(), publicado: '' };
// A assistente é ligada no começo de cada dia e se desliga sozinha à meia-noite (vale o dia em que foi ligada).
const diaLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const assistenteLigada = () => { const a = S.bar.assistente || {}; if (a.ligada === undefined && zapGrava()) return true; // demonstração: já vem ligada
  if (a.sempre === true) return a.ligada !== false; // ligada 24 horas, todo dia
  return a.ligada !== false && a.ligadaDia === diaLocal(); };
// programa rodando no servidor na nuvem (24 h): ele é quem atende; o notebook não conecta o WhatsApp pra não responder em dobro
const ehServidor = () => !!window.desktop?.servidor;
const servidorVivo = () => { const z = S.bar.zapServidor; return !!z?.em && Date.now() - new Date(z.em).getTime() < 5 * 60e3; };
const limpaJ = o => JSON.parse(JSON.stringify(o ?? null));
function iniciarZap() {
  if (!ZAP.on || ZAP.ini) return;
  if (!ehServidor() && servidorVivo()) { ZAP.on = false; return; } // o servidor na nuvem já atende
  ZAP.ini = true;
  const z = window.desktop.zap;
  if (ehServidor()) { // avisa os outros aparelhos que o servidor está no ar (a cada 2 min)
    const bate = () => DB.saveBar({ zapServidor: { em: new Date().toISOString(), st: ZAP.st.st || '' } }).catch(() => {});
    bate(); setInterval(bate, 2 * 60e3);
  }
  z.aoEstado(e => { ZAP.st = e || { st: 'desligado' }; publicaZap(); pintaZapCard(); });
  // cliente que escreve picado ("quero um corte" / "amanhã" / "com o Hugo"): espera um instante e responde tudo de uma vez
  const PIC = {};
  const junta = m => {
    if (m.id && ZAP_VISTAS.has(m.id)) return;
    const k = m.jid, p = PIC[k] ||= { l: [], t: 0 }; if (p.l.some(x => x.id === m.id)) return;
    p.l.push(m); clearTimeout(p.t);
    p.t = setTimeout(() => {
      delete PIC[k]; const ult = p.l.pop(), junto = p.l.every(x => !/^\[/.test(x.t || '')) && !/^\[/.test(ult.t || '') && !(BS.donoTel && ult.tel && mesmoTel(ult.tel, BS.donoTel));
      if (junto && p.l.length) recebe({ ...ult, antes: p.l }); else [...p.l, ult].forEach(recebe);
    }, 2500);
  };
  z.aoMsg(junta);
  const recebe = m => { ZAP.cadeia = ZAP.cadeia.then(() => trataZap(m)).catch(e => { console.error('zap', e); if (ZAP_RESP.has(m.id)) z.ok(m.id); else [m, ...(m.antes || [])].forEach(x => ZAP_VISTAS.delete(x.id)); }); }; // falhou antes de responder: tenta de novo; já respondeu: não repete
  if (z.aoEu) z.aoEu(m => { ZAP.cadeia = ZAP.cadeia.then(() => trataEu(m)).catch(e => console.error('zap eu', e)); });
  z.estado().then(e => { ZAP.st = e || ZAP.st; publicaZap(); pintaZapCard(); }).catch(() => {});
  z.pronto().catch(() => {});
  // uma rodada por vez: com a proteção do número as automáticas saem devagar e a rodada pode passar de 1 minuto (sem isso sairia mensagem repetida)
  let avisando = false;
  setInterval(() => { if (avisando) return; avisando = true; avisosZap().catch(e => console.error('avisos zap', e)).finally(() => { avisando = false; }); }, 60000);
}
// os outros aparelhos (celular do Hugo, do Breno) veem se o WhatsApp está ligado
function publicaZap() {
  const e = ZAP.st, st = e.st === 'qr' || e.st === 'abrindo' ? 'desligado' : e.st === 'erro' ? 'desligado' : e.st;
  const chave = st + '|' + (e.numero || '');
  if (chave === ZAP.publicado || (S.bar.zap?.st === st && (S.bar.zap?.numero || '') === (e.numero || '') && ZAP.publicado)) { ZAP.publicado = chave; return; }
  ZAP.publicado = chave;
  DB.saveBar({ zap: { st, numero: e.numero || S.bar.zap?.numero || '', em: new Date().toISOString() }, zapConectado: st === 'conectado', ...(window.desktop?.versao ? { programaVer: window.desktop.versao } : {}) }).catch(() => {});
}
// mesmo número com ou sem o 9 da frente (o WhatsApp manda muitos celulares do Nordeste sem o 9: 55 74 8xxx-xxxx)
function telChave(t) { const d = telLimpo(t); return /^55\d{2}9\d{8}$/.test(d) ? d.slice(0, 4) + d.slice(5) : d; }
const mesmoTel = (a, b) => !!a && !!b && telChave(a) === telChave(b);
const convDoTel = (tel, jid) => (S.conversas || []).find(v => (tel && v.tel && mesmoTel(v.tel, tel)) || (jid && v.jid === jid));

// A equipe escreveu pelo celular da barbearia. "#assumir" desliga a assistente neste cliente, "#bia" liga de novo
// (o comando é apagado da conversa). Qualquer outra mensagem fica no histórico e também desliga a assistente.
async function trataEu(m) {
  const z = window.desktop.zap, tel = m.tel ? telLimpo(m.tel) : '', c = convDoTel(tel, m.jid);
  const cmd = norm(String(m.t || '').trim()).replace(/\s+/g, '');
  const em = new Date(m.em || Date.now()).toISOString();
  if (/^#(assumir|assumi|a|parar|pausar|eu)$/.test(cmd) || /^#(bia|ligar|ia|robo|voltar)$/.test(cmd) || cmd === '#' + norm(nomeZap()).replace(/\s+/g, '')) {
    z.apagar?.({ jid: m.jid, id: m.id }).catch(() => {});
    if (!c) return;
    if (/^#(assumir|assumi|a|parar|pausar|eu)$/.test(cmd)) {
      await DB.set('conversas', c.id, { pausada: true, pausadaPor: 'Celular', pausadaEm: em, status: 'equipe', naoLidas: 0 });
      toast(`${nomeZap()} desligada para ${prim(c.nome || 'este cliente')} (pelo celular)`, 'ok');
    } else await ACT.convBia({ dataset: { id: c.id } });
    return;
  }
  if (!c || c.msgs?.some(x => x.wid === m.id)) return;
  await DB.set('conversas', c.id, { msgs: [...(c.msgs || []), { de: 'eq', t: m.t, em, por: 'Celular', wid: m.id }].slice(-300), ultimaEm: em, naoLidas: 0, status: 'equipe', ...(biaPausada(c) ? {} : { pausada: true, pausadaPor: 'Celular', pausadaEm: em }) });
}
// ---- O QUE ELA NÃO SABE, PERGUNTA AO DONO (Hangel, 23/12/2026)
// Cliente perguntou algo que não está no sistema → ela diz que vai confirmar, pergunta ao dono no WhatsApp dele,
// passa a resposta pro cliente e guarda pra próxima vez. Fica em conversas/bia_saber (só a equipe lê; o documento da barbearia é público).
const SABER = 'bia_saber', PERG_VALE = 24 * 3600e3;
let BS = { donoTel: '', sabe: [], duvidas: [], folga: null, rev: [] };
function tiraSaber(arr) { const d = arr.find(x => x.id === SABER); if (d) BS = { donoTel: d.donoTel || '', sabe: d.sabe || [], duvidas: d.duvidas || [], folga: d.folga || null, rev: d.rev || [] }; return arr.filter(x => x.id !== SABER); }
async function salvaSaber(o) {
  BS = { ...BS, ...o };
  await DB.set('conversas', SABER, { interno: true, nome: nomeZap(), tel: '', msgs: [], status: 'resolvido', naoLidas: 0, ultimaEm: '2020-01-01T00:00:00.000Z', ...o });
}
// assuntos que ela só responde se estiver escrito em algum lugar (a IA às vezes chuta)
const FATOS = [
  [/estacion|garagem|(deixar|parar|guardar) (o |a |meu |minha )?(carro|moto)/, /estacion|garagem|carro|moto/], [/wi ?-?fi|(tem|senha).*internet/, /wi ?-?fi|internet/],
  [/ar condicionado|climatiz/, /ar condicionado|climatiz/], [/banheiro/, /banheiro/], [/cadeirante|cadeira de rodas|acessibil/, /cadeira|acessib/],
  [/cachorro|\bpet\b/, /cachorro|\bpet\b/], [/domicilio|(atende|atendem|corta|cortam|vem|vao|vai|ir)\b.*(na minha casa|em casa)/, /domicilio|em casa/], [/nota fiscal/, /nota fiscal/], [/crianca|infantil|\bbebe\b/, /crianca|infantil|bebe/],
  [/progressiva|alisa|quimica|\bluzes\b|botox/, /progressiva|alisa|quimica|luzes|botox/], [/\bcurso\b|ensina/, /curso/], [/contratando|emprego|vaga de (barbeiro|trabalho)/, /contrat|emprego/],
  [/\b(aceita|passa|pago|pagar|pagamento)\b.*\b(pix|cartao|credito|debito|parcel)|\b(pix|cartao|parcela)\w*\b.*\?|forma.? de pagamento/, /pix|cartao|dinheiro|pagamento/]];
const oQueSabe = () => norm([S.bar.assistente?.info || '', ...BS.sabe.map(x => x.p + ' ' + x.r), ...ativosS().map(x => x.nome), ...S.produtos.map(x => x.nome)].join(' \n '));
const SERV_NOVO = /\b(voces|vcs|vc|voce|ai|la)?\s*(fazem|faz|trabalham com|mexem com)\b\s+\S{3,}/;
const naoSabe = t => { const x = norm(t).replace(/cartao (de )?fidelidade/g, 'fidelidade'), k = oQueSabe(); return FATOS.some(([q, tem]) => q.test(x) && !tem.test(k)) && (/\?/.test(t) || /\b(tem|teem|aceita|faz|fazem|pode|posso|passa|quanto|qual|como|onde|voces|vcs|estao|da pra)\b/.test(x)) || (/\?/.test(t) && SERV_NOVO.test(x) && !/horario|vaga|fila|desconto|promoc|combo|pacote|quanto|marc|agend|hoje|amanha|entrega|perfume/.test(x) && !svDaFrase(x) && !svDaFrase.opcoes && !chaves(t).filter(w => !/^(fazem|trabal|mexem)/.test(w)).every(w => k.includes(w))); };
const DIZ_QUE_VAI_VER = /\b(vou|irei|preciso|deixa eu) (confirmar|verificar|checar|perguntar|consultar|ver) (isso |essa informacao |aqui )?(com|ao|pro|para o|pra) (a |o )?(equipe|dono|atendente|barbeiro|hugo|pessoal)|nao tenho (essa|esta) informacao|nao sei (te )?(informar|dizer)/;
// já aprendeu? (usado quando a IA está desligada ou falhou)
const PALAVRA_FRACA = /^(tem|que|com|pra|para|voce|voces|vcs|vc|uma|uns|dos|das|por|aqui|ai|la|boa|bom|dia|tarde|noite|ola|oi|qual|quais|como|onde|quanto|tudo|bem|favor|esta|estao|sao|ser|faz|fazem)$/;
const chaves = t => [...new Set(norm(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !PALAVRA_FRACA.test(w)).map(w => w.slice(0, 6)))];
function jaAprendeu(t, min = .6) {
  const a = chaves(t); if (!a.length || a.length > 6) return null;
  return BS.sabe.map(x => { const b = chaves(x.p), n = a.filter(w => b.includes(w)).length; return { x, n: b.length ? n / Math.max(a.length, b.length) : 0 }; }).filter(y => y.n >= min).sort((p, q) => q.n - p.n)[0]?.x || null;
}
const VAI_VER = 'Vou confirmar essa informação com a equipe e te respondo aqui.';
function perguntaAoDono(txt, falta = '') {
  W.duvida = String(txt || '').replace(/\s+/g, ' ').trim().slice(0, 220);
  zLog('Não sabe responder: <b>vai perguntar ao dono</b> e guardar a resposta.', 'amb');
  return [{ t: VAI_VER + (falta ? `\n\n${falta}` : '') }];
}
async function guardaDuvida(conv, nome, p, cita = null) {
  const ds = BS.duvidas.slice(), igual = ds.find(d => (d.st === 'pend' || d.st === 'perg') && (norm(d.p) === norm(p) || (chaves(d.p).length && chaves(d.p).join() === chaves(p).join())));
  if (igual) { if (igual.cli.some(x => x.c === conv)) return; igual.cli = [...igual.cli, { c: conv, n: nome, ...(cita ? { cita } : {}) }]; }
  else ds.push({ id: novoId(), p, st: 'pend', em: new Date().toISOString(), cli: [{ c: conv, n: nome, ...(cita ? { cita } : {}) }] });
  await salvaSaber({ duvidas: ds.slice(-60) });
  avisaCelZap(conv + '-duvida', nome, p, `${nomeZap()} não soube responder`);
  enviaDuvida().catch(e => console.warn('duvida', e));
}
// uma pergunta de cada vez pro dono: assim a resposta dele nunca vai pro cliente errado
let ENV_DUV = false;
async function enviaDuvida() {
  if (ENV_DUV || !ZAP.on || ZAP.st.st !== 'conectado' || !BS.donoTel) return;
  ENV_DUV = true;
  try {
    const velha = d => d.st === 'perg' && Date.now() - new Date(d.pergEm).getTime() > PERG_VALE;
    if (BS.duvidas.some(velha)) await salvaSaber({ duvidas: BS.duvidas.map(d => velha(d) ? { ...d, st: 'semresp' } : d) });
    if (BS.duvidas.some(d => d.st === 'perg')) return;
    const d = BS.duvidas.find(x => x.st === 'pend'); if (!d) return;
    const t = `*Um cliente perguntou e eu não sei responder:*\n\n"${semEmoji(d.p)}"\n${d.cli[0]?.n && d.cli[0].n !== 'Cliente' ? `(${prim(d.cli[0].n)})\n` : ''}\nMe responda aqui que eu passo pro cliente e guardo pras próximas vezes. Se não quiser responder, escreva *pular*.`;
    const res = await window.desktop.zap.enviar({ tel: BS.donoTel, t, digitando: true });
    if (res?.ok) await salvaSaber({ duvidas: BS.duvidas.map(x => x.id === d.id ? { ...x, st: 'perg', pergEm: new Date().toISOString() } : x) });
  } finally { ENV_DUV = false; }
}
const limpaResp = t => { const x = String(t || '').trim().replace(/^(fala|fale|diz|diga|responde|responda|avisa|avise)( (pra|para|a|pro) (ele|ela|eles|cliente|o cliente))?( que)?\s*[:,]?\s+/i, ''); return semEmoji(x.charAt(0).toUpperCase() + x.slice(1)).slice(0, 600); };
// resposta (pelo WhatsApp do dono ou pela tela): passa pros clientes que perguntaram e guarda
async function respondeDuvida(d, resp) {
  const r = limpaResp(resp); if (!r) return 0;
  await salvaSaber({ duvidas: BS.duvidas.map(x => x.id === d.id ? { ...x, st: 'ok', r, okEm: new Date().toISOString() } : x), sabe: [...BS.sabe.filter(x => norm(x.p) !== norm(d.p)), { id: d.id, p: d.p, r, em: new Date().toISOString() }].slice(-150) });
  let n = 0;
  for (const k of d.cli || []) {
    const c = (S.conversas || []).find(x => x.id === k.c); if (!c || biaPausada(c)) continue; // a equipe assumiu: ela não se mete
    const cita = k.cita?.id ? k.cita : null, marca = cita && ZAP.on && verMaior(window.desktop?.versao, '1.7.0'); // marca a mensagem em que o cliente perguntou (programa 1.7+)
    const curta = !marca && r.split(/\s+/).length <= 3, t = curta ? `Confirmei aqui sobre "${semEmoji(d.p)}": ${r.charAt(0).toLowerCase() + r.slice(1)}${/[.!?]$/.test(r) ? '' : '.'}` : `Confirmei aqui: ${r}`;
    const em = new Date().toISOString();
    if (ZAP.on && ZAP.st.st === 'conectado') {
      const res = await window.desktop.zap.enviar({ jid: c.jid, tel: c.tel, t, digitando: true, ...(cita ? { cita } : {}) }); if (res?.ok) n++;
      const at = (S.conversas || []).find(x => x.id === c.id) || c;
      await DB.set('conversas', c.id, { msgs: [...(at.msgs || []), { de: 'bot', t, em, ...(marca ? { cita } : {}), ...(res?.ok ? {} : { erro: res?.erro || 'não saiu' }) }].slice(-300), ultimaEm: em });
    } else { await DB.set('conversas', c.id, { msgs: [...(c.msgs || []), { de: 'eq', t, em, por: nomeZap(), env: 'pend', ...(cita ? { cita } : {}) }].slice(-300), ultimaEm: em }); n++; } // outro aparelho: sai pelo programa do balcão
  }
  return n;
}
// mensagem que chegou do número do dono: é a resposta da pergunta que está aberta?
async function msgDoDono(m, tel) {
  if (!BS.donoTel || !tel || !mesmoTel(tel, BS.donoTel)) return false;
  const z = window.desktop.zap, t = String(m.t || '').trim(), x = norm(t).replace(/[^a-z ]/g, '').trim(), em = new Date(m.em || Date.now()).getTime();
  const diz = tx => { ZAP_RESP.add(m.id); return z.enviar({ jid: m.jid, tel, t: tx, digitando: true }); };
  if (await folgaDoDono(t, diz)) return true;
  const ult = BS.duvidas.filter(d => d.st === 'ok' && Date.now() - new Date(d.okEm).getTime() < 3600e3).at(-1);
  if (/^(apaga|apagar|apague)( isso)?$/.test(x) && ult) { await salvaSaber({ sabe: BS.sabe.filter(y => y.id !== ult.id), duvidas: BS.duvidas.map(d => d.id === ult.id ? { ...d, st: 'apagada' } : d) }); await diz('Apaguei. Não vou usar essa resposta nas próximas vezes.'); return true; }
  const d = BS.duvidas.find(y => y.st === 'perg' && Date.now() - new Date(y.pergEm).getTime() < PERG_VALE);
  if (!d || em < new Date(d.pergEm).getTime() - 5000 || soSaudacao(t) || soObrigado(t)) return false;
  if (/^\[/.test(t)) { await diz('Não consegui entender. Pode me responder por escrito, por favor?'); return true; }
  if (/^(pular|pula|depois|nao sei)$/.test(x)) {
    await salvaSaber({ duvidas: BS.duvidas.map(y => y.id === d.id ? { ...y, st: 'pulou' } : y) });
    for (const k of d.cli || []) { const c = (S.conversas || []).find(v => v.id === k.c); if (c) await DB.set('conversas', c.id, { status: 'humano', naoLidas: (c.naoLidas || 0) + 1, motivo: 'Perguntou: ' + d.p }); }
    await diz('Certo. Deixei essa pra equipe responder.');
  } else {
    const n = await respondeDuvida(d, t);
    await diz(`${n ? 'Obrigada! Já passei pro cliente e guardei' : 'Obrigada! Guardei'} pras próximas vezes. Se errou, escreva *apaga*.`);
  }
  await enviaDuvida(); return true;
}
// ---- O DONO AVISA PELO WHATSAPP QUE NÃO ABRE OU QUE ALGUÉM NÃO VAI TRABALHAR (Hangel, 26/12/2026)
// "amanhã não vamos abrir", "o Cassio não trabalha sábado": ela fecha a agenda e o link, põe o aviso no site e diz quem já estava marcado.
// Usa as pausas que já existem (ausencias + slots, com tipo 'folga'): vale em qualquer aparelho e dá pra desfazer.
const barRaw = () => ({ ...S.bar, folgasBia: [] });
const emFolga = d => (S.folgas || []).filter(x => x.data === d);
function diaCheio(d) { const h = horarioDoDia(barRaw(), d), av = avulsosDoDia(barRaw(), d); return { aberto: h.aberto, h, ini: Math.min(toMin(h.ini), ...av.map(toMin)), fim: Math.min(1435, Math.max(toMin(h.fim), ...av.map(x => toMin(x) + 60))) }; }
const cobreDia = (x, c) => toMin(x.ini) <= toMin(c.h.ini) && toMin(x.fim) >= toMin(c.h.fim);
const folgaDia = (bid, d) => !!bid && bid !== 'qualquer' && emFolga(d).some(x => x.barbeiroId === bid && cobreDia(x, diaCheio(d)));
const semVagaTxt = (d, bid) => folgaDia(bid, d) ? `${rotDia(d)} o ${curto(barb(bid).nome)} não atende` : `${rotDia(d)} já lotou`;
const naFolga = a => emFolga(a.data).some(x => x.barbeiroId === a.barbeiroId && toMin(x.ini) < toMin(a.hora) + (a.duracao || 30) && toMin(x.fim) > toMin(a.hora));
// dia em que ninguém atende = barbearia fechada (site, agenda e Bia já sabem lidar com isso)
function marcaFechados() {
  if (!S.bar) return; const bs = ativosB(), ds = [...new Set((S.folgas || []).filter(x => x.data >= hoje()).map(x => x.data))];
  S.bar.folgasBia = bs.length ? ds.filter(d => bs.every(b => folgaDia(b.id, d))) : [];
}
// o que o site mostra (documento público: só dia, hora e primeiro nome do barbeiro; sem motivo)
function avisosFolga() {
  const out = [], H = hoje(), bs = ativosB();
  for (const d of [...new Set((S.folgas || []).map(x => x.data))].filter(d => d >= H).sort().slice(0, 40)) {
    const c = diaCheio(d); if (!c.aberto) continue;
    if ((S.bar.folgasBia || []).includes(d)) { out.push({ d, todos: 1 }); continue; }
    const P = emFolga(d).filter(x => bs.some(b => b.id === x.barbeiroId)).map(x => ({ b: x.barbeiroId, ...(toMin(x.ini) > toMin(c.h.ini) ? { ini: x.ini } : {}), ...(toMin(x.fim) < toMin(c.h.fim) ? { fim: x.fim } : {}) }));
    for (const x of P) {
      const iguais = P.filter(y => y.ini === x.ini && y.fim === x.fim);
      if (bs.length && bs.every(b => iguais.some(y => y.b === b.id))) { if (iguais[0] === x) out.push({ d, todos: 1, ini: x.ini, fim: x.fim }); }
      else out.push({ d, ...x, nome: curto(barb(x.b).nome) });
    }
  }
  return limpaJ(out);
}
// na primeira mensagem do dia ela já conta o que mudou hoje e amanhã
const avisoBia = () => frasesAviso([...avisosFolga(), ...(S.bar.folgas || []).filter(d => d >= hoje()).map(d => ({ d, todos: 1 }))].filter((a, i, l) => a.d <= addDays(hoje(), 1) && l.findIndex(z => z.d === a.d && z.b === a.b && z.ini === a.ini && z.fim === a.fim) === i), hoje()).join('\n');

const donoBarb = () => { const bs = ativosB(), id = S.acesso?.papel === 'dono' ? S.acesso.barbeiroId : '', p = norm(prim(S.bar.donoNome || '')); return (bs.find(b => b.id === id) || bs.find(b => b.dono) || (p && bs.find(b => norm(prim(b.nome)) === p)))?.id || ''; };
const ctxFolga = () => ({ hoje: hoje(), barbeiros: ativosB().map(b => ({ id: b.id, nome: b.nome })), donoId: donoBarb(), equipe: [nomeAtend()].filter(n => n !== 'o atendente'), horario: d => horarioDoDia(barRaw(), d) });
const agsDe = async d => S.janela && d >= S.janela[0] && d <= S.janela[1] ? S.ags.filter(a => a.data === d) : DB.query('agendamentos', { campo: 'data', eq: d });
async function aplicaFolga(r) {
  const ids = r.quem === 'todos' ? ativosB().map(b => b.id) : r.quem, grupo = novoId(), feitas = [], jaFora = [], afet = [];
  for (const d of r.datas) {
    const c = diaCheio(d); if (!c.aberto) { jaFora.push(d); continue; }
    const partes = (r.partes?.length ? r.partes : [['', '']]).map(([a, b]) => [Math.max(c.ini, a ? toMin(a) : c.ini), Math.min(c.fim, b ? toMin(b) : c.fim)]).filter(([a, b]) => b > a);
    if (!partes.length) { jaFora.push(d); continue; }
    const doDia = await agsDe(d); let novo = false;
    for (const id of ids) for (const [i, f] of partes) {
      if (emFolga(d).some(x => x.barbeiroId === id && toMin(x.ini) <= i && toMin(x.fim) >= f)) continue;
      const ocup = new Set(ausDe(id, d).flatMap(celulasAus)); doDia.filter(a => a.barbeiroId === id && OCUPA.includes(a.status)).forEach(a => celulas(S.bar, a.hora, a.duracao).forEach(h => ocup.add(h)));
      const x = { data: d, barbeiroId: id, ini: toHM(i), fim: toHM(f), motivo: r.quem === 'todos' ? 'Barbearia fechada' : 'Folga', tipo: 'folga', grupo, por: 'WhatsApp do dono', criadoEm: agoraISO() };
      const aid = novoId(), cel = celulasAus(x).filter(h => !ocup.has(h)); // cada horário travado: quem está com o site aberto também não marca
      await DB.batch([{ op: 'set', col: 'ausencias', id: aid, data: { ...x, slots: cel.map(h => slotId(id, d, h)) } }, ...cel.map(h => ({ op: 'set', col: 'slots', id: slotId(id, d, h), data: { data: d, hora: h, barbeiroId: id, agId: 'pausa-' + aid } }))]);
      novo = true;
    }
    (novo ? feitas : jaFora).push(d);
    if (novo) for (const a of await agsDe(d)) if (ids.includes(a.barbeiroId) && ['confirmado', 'pendente'].includes(a.status) && (d > hoje() || toMin(a.hora) > agoraMin()) && partes.some(([i, f]) => toMin(a.hora) < f && toMin(a.hora) + (a.duracao || 30) > i)) afet.push(a);
  }
  return { grupo, feitas, jaFora, afet: afet.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)) };
}
async function tiraFolga(l) { for (const x of l) await encerrarAus(x, null); return l.length; }
const quemTxt = q => q === 'todos' ? 'a barbearia' : listaE(q.map(id => curto(barb(id).nome)));
const frasesDe = (r, ds) => frasesAviso(ds.flatMap(d => (r.partes?.length ? r.partes : [['', '']]).flatMap(([ini, fim]) => r.quem === 'todos' ? [{ d, todos: 1, ini, fim }] : r.quem.map(b => ({ d, b, nome: curto(barb(b).nome), ini, fim })))), hoje());
const telAg = a => a.clienteTel || cli(a.clienteId)?.tel || '';
async function avisaMarcados(ids, diz) { // roda à parte: com a proteção do número as mensagens saem espaçadas
  const foi = [], nao = [], vistos = new Set();
  for (const id of ids) {
    const a = S.ags.find(x => x.id === id) || await DB.get('agendamentos', id); if (!a || !['confirmado', 'pendente'].includes(a.status) || !naFolga(a)) continue;
    const tel = telAg(a), n = prim(a.clienteNome || ''), k = telChave(tel) + a.data; if (tel && vistos.has(k)) continue; vistos.add(k);
    const casa = (S.bar.folgasBia || []).includes(a.data), q = curto(barb(a.barbeiroId).nome);
    const t = `${n ? n + ', ' : ''}${casa ? `a barbearia não vai abrir ${diaZap(a.data)}` : `o ${q} não vai poder atender ${diaZap(a.data)} às *${a.hora}*`}${casa ? ` e você tem horário marcado às *${a.hora}*` : ''}. Desculpe o transtorno.\n\nMe diga outro dia e hora que eu mudo pra você.`;
    if (tel && await zapAuto(tel, a.clienteNome, t, 'folga').catch(() => false)) { foi.push(n || 'Cliente'); await DB.set('agendamentos', a.id, { avisoFolga: agoraISO() }); } else nao.push(`${n || 'Cliente'} (${a.hora}${tel ? '' : ', sem WhatsApp'})`);
  }
  await diz([foi.length ? `Avisei ${listaE(foi)}.` : '', nao.length ? `Não consegui avisar ${listaE(nao)}. Melhor a equipe falar com eles.` : ''].filter(Boolean).join('\n') || 'Ninguém mais precisava de aviso.');
}
// quem recebeu "não vamos abrir" e respondeu com outro dia ou hora: muda o horário dele, sem começar do zero
async function remarcaFolga(t) {
  const a = agsDoCliente().prox.find(x => x.avisoFolga && naFolga(x)); if (!a || /\b(desmarc|cancel|desist)/.test(norm(t))) return null;
  if (soCerto(t) || /^(ta|blz|beleza|tranquilo|tudo bem|sem problemas?)\W*$/.test(norm(t).trim())) return [{ t: 'Combinado. Quando souber o melhor dia, é só me dizer.' }];
  const q = slotsDaFrase(t), casa = (S.bar.folgasBia || []).includes(a.data), outro = /outro barbeiro|tanto faz|qualquer um/.test(norm(t)); if (!q.data && !q.hora && !q.per && !q.b && !outro) return null;
  const data = q.data || (casa ? '' : a.data);
  W.d = { linkOfer: true, remarcarId: a.id, s: svDe((a.servicos || []).map(x => x.id).join('+')), b: q.b || (outro || folgaDia(a.barbeiroId, data) ? 'qualquer' : a.barbeiroId), nome: a.clienteNome, data, hora: q.hora || '', per: q.per || '' };
  const r = await seguirMarcacao(W.d, ''); W.ia = rascDeD(W.d); return r;
}
const PERG_FOLGA = { dia: 'Que dia? Por exemplo: amanhã, sábado ou 31/12.', quem: 'Quem não vai trabalhar: a barbearia toda ou só um barbeiro? Me diga o nome.', hora: 'Que horas? Por exemplo: a partir das 16h, ou das 14h às 16h.' };
async function folgaDoDono(t, diz) {
  const x = norm(t).replace(/[^a-z ]/g, '').trim(), F = BS.folga, vale = ms => F && Date.now() - new Date(F.em).getTime() < ms, guarda = f => salvaSaber({ folga: f && { ...f, em: new Date().toISOString() } });
  if (/^\[/.test(t)) return false;
  let r = lerFolga(t, ctxFolga());
  if (F?.avisar?.length && vale(12 * 3600e3) && !r) {
    if (/^(sim|avisa|avise|avisar|pode|pode sim|pode avisar|avisa sim|sim avisa|sim pode avisar|quero|avisa eles|avisa todos)( por favor)?$/.test(x)) { const ids = F.avisar; await guarda(null); await diz('Certo, vou avisar agora. Te conto quando terminar.'); avisaMarcados(ids, diz).catch(e => { console.error('avisa folga', e); diz('Tive um problema pra avisar os clientes. Melhor a equipe falar com eles.'); }); return true; }
    if (/^(nao|nao precisa|nao avisa|nao avise|deixa|deixa quieto)$/.test(x)) { await guarda(null); await diz('Certo, não aviso. Eles continuam marcados na agenda.'); return true; }
  }
  if (F?.falta && vale(20 * 60e3) && (!r || r.falta)) { // completou o que faltava ("sábado", "o Cassio", "16h")
    if (/^(deixa|deixa pra la|esquece|cancela|nada|nao)$/.test(x)) { await guarda(null); await diz('Certo, não mudei nada.'); return true; }
    const junto = lerFolga(`${F.txt} ${/^\W*\d{1,2}\s*(h|:|hrs?|horas?)?\s*(\d{2})?\W*$/i.test(t) && F.falta === 'hora' ? 'às ' : ''}${t}`, ctxFolga());
    if (junto && !junto.falta) r = junto; else if (junto && junto.falta !== F.falta) { r = junto; t = `${F.txt} ${t}`; }
  }
  if (!r) return false;
  if (r.tipo === 'desfaz') {
    const ult = (S.folgas || []).filter(f => f.data >= hoje() && Date.now() - new Date(f.criadoEm).getTime() < 48 * 3600e3).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm)).at(-1); if (!ult) return false;
    const l = S.folgas.filter(f => f.grupo === ult.grupo), ds = [...new Set(l.map(f => f.data))].sort(); await tiraFolga(l); await guarda(null);
    await diz(`Desfeito. A agenda e o link voltaram ao normal: ${listaE(ds.map(d => diaTxt(d, hoje())))}.`); toast(`${nomeZap()} reabriu a agenda (pedido do dono)`, 'ok'); return true;
  }
  if (r.tipo === 'talvez') { await diz('Certo. Ainda não mudei nada na agenda. Quando tiver certeza, me avise que eu fecho.'); return true; }
  if (r.falta) { await guarda({ falta: r.falta, txt: t.slice(0, 300) }); await diz(PERG_FOLGA[r.falta]); return true; }
  if (r.datas.some(d => d > addDays(hoje(), 120)) || r.datas.length > 31) { await diz('Esse dia está muito longe. Consigo fechar até 4 meses pra frente.'); return true; }
  if (r.tipo === 'abre') {
    const l = (S.folgas || []).filter(f => r.datas.includes(f.data) && (r.quem === 'todos' || r.quem.includes(f.barbeiroId))), man = r.quem === 'todos' ? r.datas.filter(d => (S.bar.folgas || []).includes(d)) : [], fer = r.quem === 'todos' ? r.datas.filter(d => feriadoSemResposta(d) || (man.includes(d) && feriado(d))) : [];
    if (l.length) await tiraFolga(l);
    if (man.length || fer.length) await DB.saveBar({ folgas: (S.bar.folgas || []).filter(d => !man.includes(d)), feriadoAbre: [...new Set([...(S.bar.feriadoAbre || []), ...fer])] });
    const fech = r.datas.filter(d => !diaCheio(d).aberto && !man.includes(d));
    await diz(fech.length ? `${listaE(fech.map(d => diaTxt(d, hoje())))}: não é dia de abrir no horário da barbearia. Pra abrir, mude em Ajustes, Horários.` : `${l.length || man.length || fer.length ? 'Pronto' : 'Certo, já estava assim'}. ${quemTxt(r.quem).replace(/^./, c => c.toUpperCase())} ${r.quem === 'todos' ? 'abre' : r.quem.length > 1 ? 'atendem' : 'atende'} normalmente: ${listaE(r.datas.map(d => diaTxt(d, hoje())))}.`);
    return true;
  }
  const passou = r.datas.length === 1 && r.datas[0] === hoje() && agoraMin() >= diaCheio(hoje()).fim, res = passou ? { feitas: [], jaFora: r.datas, afet: [] } : await aplicaFolga(r);
  if (!res.feitas.length) { await diz(`${listaE(res.jaFora.map(d => diaTxt(d, hoje())))}: já estava fechado na agenda. Não precisei mudar nada.`); return true; }
  const av = res.afet, lin = av.slice(0, 12).map(a => `${res.feitas.length > 1 ? a.data.slice(8) + '/' + a.data.slice(5, 7) + ' ' : ''}${a.hora} ${prim(a.clienteNome || 'Cliente')}`).join('\n');
  await guarda(av.length ? { avisar: av.map(a => a.id) } : null);
  await diz(`Pronto, já está no link e na agenda.\n${frasesDe(r, res.feitas).join('\n')}${av.length ? `\n\n${av.length > 1 ? `${av.length} clientes já estavam marcados` : 'Um cliente já estava marcado'}:\n${lin}${av.length > 12 ? `\ne mais ${av.length - 12}` : ''}\n\nQuer que eu avise? Escreva *avisa* ou *não*.` : ''}\n\nSe entendi errado, escreva *desfaz*.`);
  toast(frasesDe(r, res.feitas)[0] + ' (recado do dono)', 'aviso'); return true;
}
// tela: como avisar e as folgas que estão valendo
function blocoFolgas() {
  const g = {}; for (const x of (S.folgas || []).filter(x => x.data >= hoje())) (g[x.grupo || x.id] ||= []).push(x);
  const l = Object.values(g).sort((a, b) => a[0].data.localeCompare(b[0].data)), pode = dono() || travado();
  return `<b class="bs-t">Fechar o dia pelo WhatsApp</b><small class="muted">O dono escreve ou manda áudio pra ${esc(nomeZap())}: "amanhã não vamos abrir" ou "${esc(curto(ativosB().at(-1)?.nome || 'Fulano'))} não vai trabalhar sábado". Ela fecha a agenda e põe o aviso no link.</small>${l.map(xs => {
    const ds = [...new Set(xs.map(x => x.data))].sort(), t = frasesAviso(avisosFolga().filter(a => ds.includes(a.d) && (a.todos || xs.some(x => x.barbeiroId === a.b))), hoje()).join(' ');
    return `<div class="bs-i"><b>${esc(t || xs.map(x => curto(barb(x.barbeiroId).nome)).join(', '))}</b>${pode ? `<div class="bs-b"><button class="btn sm" data-act="tiraFolga" data-g="${esc(xs[0].grupo || xs[0].id)}">Voltar ao normal</button></div>` : ''}</div>`; }).join('')}`;
}
ACT.tiraFolga = async el => { if (!await pergunta('Abrir a agenda de novo e tirar o aviso do link?', 'Abrir de novo', 'Voltar')) return; await tiraFolga((S.folgas || []).filter(x => (x.grupo || x.id) === el.dataset.g)); toast('Agenda aberta de novo', 'ok'); ACT.biaSaber(); };
// tela: número do dono, perguntas esperando e o que ela já aprendeu
const abertasBS = () => BS.duvidas.filter(d => ['pend', 'perg', 'semresp', 'pulou'].includes(d.st));
function blocoSaber() {
  const n = abertasBS().length, pode = dono() || travado();
  return `<button class="ia-chip ${BS.donoTel ? 'on' : ''}" data-act="biaSaber" ${pode ? '' : 'disabled'}>${!BS.donoTel ? `Falta o número do dono: a ${esc(nomeZap())} pergunta a ele o que não sabe` : n ? `${n} ${n > 1 ? 'perguntas esperando' : 'pergunta esperando'} resposta` : `O que a ${esc(nomeZap())} aprendeu${BS.sabe.length ? ` (${BS.sabe.length})` : ''}`}</button>`;
}
// ---- REVISÃO DA BIA (Hangel, 29/12/2026): a equipe diz se ela acertou; o que estava errado vira lista pra HR Smart corrigir
const ficouMarcado = (c, desde) => { const t = telLimpo(c.tel || ''); return !!t && (S.ags.some(a => a.clienteTel && mesmoTel(telLimpo(a.clienteTel), t) && a.status !== 'cancelado' && (a.criadoEm || '') >= desde) || S.fila.some(f => f.tel && mesmoTel(telLimpo(f.tel), t) && (f.chegadaEm || '') >= desde)); };
const paraRever = () => suspeitas(S.conversas || [], { feitas: new Set(BS.rev.map(x => x.k)), marcou: ficouMarcado });
const errosRev = () => BS.rev.filter(x => x.r === 'errado');
function blocoRev() { if (!(dono() || travado())) return ''; const n = paraRever().length; return `<button class="ia-chip ${n ? 'on' : ''}" data-act="biaRev">${n ? `${n} ${n > 1 ? 'conversas' : 'conversa'} pra revisar` : `Revisão da ${esc(nomeZap())} em dia`}</button>`; }
ACT.biaRev = () => {
  document.querySelector('.sheet .rev')?.closest('.sheet-bg')?.remove(); const l = paraRever(), nz = esc(nomeZap()), er = errosRev(), ok = BS.rev.filter(x => x.r === 'certo').length;
  sheet(`${sh(`Revisar a ${nz}`, l.length ? `${l.length} pra olhar nos últimos 2 dias` : 'Tudo olhado nos últimos 2 dias')}<div class="frm rev">
    ${l.length ? l.slice(0, 15).map(x => `<div class="bs-i"><b>${esc(MOTIVO[x.m] || x.m)}</b><small>${esc(prim(x.nome))} · ${hmISO(x.em)}</small>
      <div class="rev-t">${x.trecho.map(y => `<p class="${y.de === 'cli' ? 'c' : 'b'}"><span>${y.de === 'cli' ? esc(prim(x.nome)) : y.de === 'eq' ? 'Equipe' : nz}</span>${esc(semEmoji(y.t).replace(/\s*Marque seu horário aqui:[\s\S]*$/, '\n(mandou o link de agendamento)')).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n+/g, '<br>')}</p>`).join('')}</div>
      <div class="bs-b"><button class="btn sm ghost" data-act="revAbrir" data-id="${esc(x.conv)}">Abrir conversa</button><button class="btn sm" data-act="revErrado" data-k="${esc(x.k)}">Ela errou</button><button class="btn sm primary" data-act="revCerto" data-k="${esc(x.k)}">Está certo</button></div></div>`).join('') : `<div class="vazio">${ICO.check}<b>Nada pra revisar</b><span>Quando ela não entender, repetir ou deixar alguém sem horário, a conversa aparece aqui.</span></div>`}
    ${er.length || ok ? `<b class="bs-t">Já revisadas</b><small class="muted">${ok} ${ok === 1 ? 'certa' : 'certas'} · ${er.length} com erro</small>` : ''}
    ${er.length ? `<button class="btn full" data-act="revCopia">${ICO.copy}Copiar os erros pra HR Smart</button><small class="muted">Vai sem o nome e sem o telefone do cliente.</small>` : ''}
  </div>`);
};
async function guardaRev(k, r, nota = '') {
  const x = paraRever().find(y => y.k === k); if (!x) return;
  const g = { k, m: x.m, r, em: x.em, revEm: new Date().toISOString(), ...(r === 'errado' ? { nota: semNome(nota, x.nome).slice(0, 400), trecho: x.trecho.map(y => ({ de: y.de, t: semNome(y.t, x.nome) })) } : {}) };
  const fim = Date.now() - 30 * 864e5; await salvaSaber({ rev: [...BS.rev, g].filter(y => Date.parse(y.em) > fim).slice(-200) }); // some em 30 dias
}
ACT.revCerto = async el => { el.disabled = true; await guardaRev(el.dataset.k, 'certo'); pintaZapCard(); ACT.biaRev(); };
ACT.revErrado = el => { const b = el.closest('.bs-i'); if (b.querySelector('.rev-n')) return; el.closest('.bs-b').remove(); b.insertAdjacentHTML('beforeend', `<div class="rev-n"><label class="fld"><span>O que ela devia ter feito? (se quiser)</span><textarea rows="2" placeholder="Ex.: era pra marcar com o outro barbeiro"></textarea></label><div class="bs-b"><button class="btn sm primary" data-act="revSalva" data-k="${esc(el.dataset.k)}">Guardar erro</button></div></div>`); b.querySelector('textarea').focus(); };
ACT.revSalva = async el => { el.disabled = true; await guardaRev(el.dataset.k, 'errado', el.closest('.rev-n').querySelector('textarea').value.trim()); toast('Erro guardado', 'ok'); pintaZapCard(); ACT.biaRev(); };
ACT.revAbrir = el => { fecharSheet(); ACT.irConv(el); };
ACT.revCopia = async () => {
  const t = errosRev().map((x, i) => `ERRO ${i + 1} · ${MOTIVO[x.m] || x.m}\n${(x.trecho || []).map(y => `${y.de === 'cli' ? 'Cliente' : y.de === 'eq' ? 'Equipe' : 'Bia'}: ${y.t.replace(/\n+/g, ' / ')}`).join('\n')}${x.nota ? `\nO certo: ${x.nota}` : ''}`).join('\n\n');
  try { await navigator.clipboard.writeText(t); toast('Copiado: é só colar na mensagem', 'ok'); } catch { abrirLink('https://wa.me/?text=' + encodeURIComponent(t), 'Erros da ' + nomeZap(), 'Abrir no WhatsApp', t); }
};
ACT.biaSaber = () => {
  const ab = abertasBS(), nz = esc(nomeZap()), ST = { pend: 'na fila pra perguntar', perg: 'já perguntou ao dono', semresp: 'o dono não respondeu', pulou: 'o dono pulou' };
  sheet(`${sh(`O que a ${nz} não sabe, ela pergunta`, 'E guarda a resposta pras próximas vezes')}<div class="frm">
    <label class="fld"><span>WhatsApp do dono</span><div class="ia-k"><input id="bsTel" type="tel" inputmode="tel" autocomplete="off" placeholder="(74) 9 0000-0000" value="${esc(BS.donoTel ? telBonito(BS.donoTel) : '')}"><button class="btn primary" data-act="bsTel">Salvar</button></div></label>
    <small class="muted">A ${nz} manda a pergunta do cliente pra esse número. O dono responde por lá e ela passa pro cliente. Só a equipe vê este número.</small>
    ${blocoFolgas()}
    ${ab.length ? `<b class="bs-t">Esperando resposta</b>${ab.map(d => `<div class="bs-i"><b>${esc(d.p)}</b><small>${esc((d.cli || []).map(x => prim(x.n)).join(', '))} · ${ST[d.st]}</small><textarea rows="2" id="bsr-${d.id}" placeholder="Escreva a resposta"></textarea><div class="bs-b"><button class="btn sm ghost" data-act="bsLixo" data-id="${d.id}">Descartar</button><button class="btn sm primary" data-act="bsResp" data-id="${d.id}">Responder e guardar</button></div></div>`).join('')}` : ''}
    <b class="bs-t">Já aprendeu</b>${BS.sabe.length ? BS.sabe.slice().reverse().map(x => `<div class="bs-i"><b>${esc(x.p)}</b><textarea rows="2" id="bsk-${x.id}" aria-label="Resposta">${esc(x.r)}</textarea><div class="bs-b"><button class="btn sm ghost" data-act="bsApaga" data-id="${x.id}">Apagar</button><button class="btn sm" data-act="bsMuda" data-id="${x.id}">Salvar mudança</button></div></div>`).join('') : `<small class="muted">Nada ainda. As respostas do dono aparecem aqui.</small>`}
  </div>`);
};
ACT.bsTel = async () => { const v = ($('#bsTel')?.value || '').replace(/\D/g, ''), t = v ? telLimpo(v) : ''; if (v && !/^(55)?\d{10,11}$/.test(v)) return toast('Confira o número: DDD + número', 'erro'); await salvaSaber({ donoTel: t }); toast(t ? 'Número do dono salvo' : 'Número tirado', 'ok'); pintaZapCard(); ACT.biaSaber(); enviaDuvida().catch(() => {}); };
ACT.bsResp = async el => { const d = BS.duvidas.find(x => x.id === el.dataset.id), v = $('#bsr-' + el.dataset.id)?.value.trim(); if (!d || !v) return toast('Escreva a resposta', 'erro'); el.disabled = true; const n = await respondeDuvida(d, v); toast(n ? 'Resposta enviada e guardada' : 'Resposta guardada', 'ok'); pintaZapCard(); ACT.biaSaber(); enviaDuvida().catch(() => {}); };
ACT.bsLixo = async el => { await salvaSaber({ duvidas: BS.duvidas.map(x => x.id === el.dataset.id ? { ...x, st: 'apagada' } : x) }); pintaZapCard(); ACT.biaSaber(); };
ACT.bsMuda = async el => { const v = $('#bsk-' + el.dataset.id)?.value.trim(); if (!v) return toast('Escreva a resposta', 'erro'); await salvaSaber({ sabe: BS.sabe.map(x => x.id === el.dataset.id ? { ...x, r: v.slice(0, 600) } : x) }); toast('Resposta atualizada', 'ok'); };
ACT.bsApaga = async el => { if (!await pergunta('Apagar esta resposta? Se perguntarem de novo, ela pergunta ao dono outra vez.', 'Apagar', 'Voltar')) return; await salvaSaber({ sabe: BS.sabe.filter(x => x.id !== el.dataset.id) }); pintaZapCard(); ACT.biaSaber(); };

// a mesma mensagem pode ser entregue de novo pelo programa enquanto a primeira ainda está sendo respondida: só a primeira vale
const ZAP_VISTAS = new Set(), ZAP_RESP = new Set();
async function trataZap(m) {
  if (m.id) { if (ZAP_VISTAS.has(m.id)) return; ZAP_VISTAS.add(m.id); for (const x of m.antes || []) ZAP_VISTAS.add(x.id); if (ZAP_VISTAS.size > 800) ZAP_VISTAS.delete(ZAP_VISTAS.values().next().value); }
  if (convDoTel(m.tel ? telLimpo(m.tel) : '', m.jid)?.msgs?.some(x => x.wid === m.id)) return window.desktop.zap.ok(m.id); // já tratada: não transcreve de novo
  let ouvido = 0, naoOuviu = '';
  if (m.t === '[áudio]') { const o = await ouvirAudio(m.audio); if (o.t) { ouvido = Math.max(1, +m.audio.seg || 1); m = { ...m, t: o.t }; } else naoOuviu = o.erro; }
  delete m.audio; // o áudio não fica guardado em lugar nenhum: só o texto (LGPD)
  const z = window.desktop.zap, tel = m.tel ? telLimpo(m.tel) : '';
  for (const x of m.antes || []) z.ok(x.id);
  const c = convDoTel(tel, m.jid);
  if (c?.msgs?.some(x => x.wid === m.id)) return z.ok(m.id);
  if (assistenteLigada() && await msgDoDono(m, tel)) { z.lido({ jid: m.jid, id: m.id }).catch(() => {}); return z.ok(m.id); }
  const id = c?.id || ('wa' + (tel || String(m.jid).split('@')[0].replace(/\D/g, '')));
  const cli = tel ? S.clientes.find(x => x.tel && mesmoTel(x.tel, tel)) : null;
  const nome = cli?.nome || (c?.nome && c.nome !== 'Cliente' ? c.nome : '') || m.nome || 'Cliente';
  const em = new Date(m.em || Date.now()).toISOString();
  const msgs = [...(c?.msgs || []), ...(m.antes || []).map(x => ({ de: 'cli', t: x.t, em: new Date(x.em || Date.now()).toISOString(), wid: x.id })), { de: 'cli', t: m.t, em, wid: m.id, ...(ouvido ? { audio: ouvido } : {}), ...(naoOuviu ? { audioErro: naoOuviu } : {}) }];
  const pausa = biaPausada(c), equipe = pausa || (c?.status === 'novo' && (c?.naoLidas || 0) > 0);
  const base = { nome, tel: tel || c?.tel || '', jid: m.jid, ...(cli ? { clienteId: cli.id } : {}) };
  // "parar": o cliente não quer mais recados automáticos (LGPD: sair é tão fácil quanto entrar)
  if (cli && /^\s*(parar|pare|sair|stop|nao quero mais|não quero mais)[\s.!]*$/i.test(m.t || '') && (c?.msgs || []).slice(-6).some(x => x.auto === 'fidelidade' || x.auto === 'obrigada')) {
    await DB.set('clientes', cli.id, { semRecado: true, recadoPend: null });
    const t = `Pronto, ${prim(cli.nome)}! Você não recebe mais recados automáticos da ${S.bar.nome}. Seu cartão fidelidade continua valendo 👍`;
    const res = await z.enviar({ jid: m.jid, tel, t });
    await DB.set('conversas', id, { ...base, msgs: [...msgs, { de: 'bot', t, em: new Date().toISOString(), auto: 'fidelidade' }].slice(-300), status: c?.status || 'bot', naoLidas: c?.naoLidas || 0, ultimaEm: em });
    return z.ok(m.id);
  }
  const rf = assistenteLigada() && !equipe ? respFila(tel, m.t, c) : null;
  if (rf) {
    await DB.set('fila', rf.f.id, rf.d);
    const res = await z.enviar({ jid: m.jid, tel, t: rf.t, digitando: true });
    msgs.push({ de: 'bot', t: rf.t, em: new Date().toISOString(), auto: 'fila', ...(res?.ok ? {} : { erro: res?.erro || 'não saiu' }) });
    await DB.set('conversas', id, { ...base, msgs: msgs.slice(-300), status: 'bot', naoLidas: 0, ultimaEm: new Date().toISOString() });
    if (rf.d.status === 'saiu') toast(`${prim(rf.f.nome)} saiu da fila (respondeu no WhatsApp)`, 'aviso');
    if (rf.d.fica) toast(`${prim(rf.f.nome)} chegou (avisou no WhatsApp)`, 'ok');
    z.lido({ jid: m.jid, id: m.id }).catch(() => {});
    return z.ok(m.id);
  }
  if (!assistenteLigada() || equipe) {
    await DB.set('conversas', id, { ...base, msgs: msgs.slice(-300), status: c?.status === 'equipe' || c?.status === 'humano' ? 'humano' : 'novo', naoLidas: (c?.naoLidas || 0) + 1, ultimaEm: em, ...(pausa && c.pausada === undefined ? { pausada: true } : {}) });
    avisaCelZap(id, nome, m.t);
    return z.ok(m.id);
  }
  const tudo = [...(m.antes || []).map(x => String(x.t || '').trim()), String(m.t || '').trim()], comTexto = tudo.some(x => x && !/^\[figurinha\]$/.test(x)), texto = tudo.filter((x, i) => x && tudo.indexOf(x) === i && !(comTexto && x === '[figurinha]')).join(tudo.length > 1 ? ', ' : '').replace(/([?!.]), /g, '$1 ');
  const r = await rodaAssistente(c, texto, { tel, nome: m.nome || nome, cliNome: cli?.nome || '', jid: m.jid });
  for (const x of r.resp) {
    const bt = x.bt?.map(o => ({ t: opT(o), d: opD(o) })) || null, comBt = !!bt && botoesZap(); ZAP_RESP.add(m.id);
    const fig = /^\*?(horário )?confirmado\b/i.test(x.t) ? await figPara('marcado', { msgs }) : '';
    const res = await z.enviar({ jid: m.jid, tel, t: semEmoji(comBt ? x.t : textoOpcoes(x.t, bt)), digitando: true, ...(comBt ? { bt, titulo: x.titulo || 'Ver opções' } : {}), ...(fig ? { fig } : {}) });
    msgs.push({ de: 'bot', t: semEmoji(textoOpcoes(x.t, bt)), em: new Date().toISOString(), ...(r.conf && x === r.resp.at(-1) ? { conf: r.conf } : {}), ...(res?.fig ? { fig: 'marcado' } : {}), ...(res?.botoes ? { botoes: 1 } : {}), ...(res?.ok ? {} : { erro: res?.erro || 'não saiu' }) });
  }
  if (r.fig) { const fig = await figPara(r.fig, { msgs }), res = fig ? await z.enviar({ jid: m.jid, tel, t: '', fig }) : null; if (res?.fig) msgs.push({ de: 'bot', t: '[figurinha]', em: new Date().toISOString(), fig: r.fig }); }
  await DB.set('conversas', id, { ...base, msgs: msgs.slice(-300), status: r.handoff ? 'humano' : 'bot', naoLidas: r.handoff ? (c?.naoLidas || 0) + 1 : 0, motivo: r.handoff || '', bot: r.bot, ultimaEm: new Date().toISOString(), ...(r.handoff ? { pausada: true, pausadaPor: nomeZap(), pausadaEm: new Date().toISOString() } : {}) });
  if (r.duvida && !r.handoff) await guardaDuvida(id, nome, r.duvida, m.id ? { id: m.id, t: String(m.t || '').slice(0, 500), ...(ouvido ? { audio: ouvido } : {}) } : null);
  if (r.handoff) avisaCelZap(id, nome, m.t, r.handoff);
  else if (r.aviso) { ZAP_CEL[id] = 0; avisaCelZap(id, nome, m.t, r.aviso); }
  z.lido({ jid: m.jid, id: m.id }).catch(() => {});
  z.ok(m.id);
}
// aviso no celular do dono quando um cliente precisa de alguém da equipe (no máximo 1 a cada 3 min por conversa)
const ZAP_CEL = {};
function avisaCelZap(id, nome, t, motivo = '') {
  if (DB.modo !== 'firebase' || Date.now() - (ZAP_CEL[id] || 0) < 3 * 60e3) return; ZAP_CEL[id] = Date.now();
  avApi('/avisar', { para: 'donos', tag: 'zap-' + id, url: './?ir=zap', titulo: `💬 ${prim(nome) || 'Cliente'} no WhatsApp`, texto: (motivo ? motivo + ' · ' : '') + String(t || '').slice(0, 120) }).catch(() => {});
}
// opção de escolha: texto ("Hoje") ou { t: 'Hoje', d: '5 horários livres' } (a descrição aparece embaixo, na lista do WhatsApp)
const opT = o => typeof o === 'string' ? o : String(o?.t || '');
const opD = o => typeof o === 'string' ? '' : String(o?.d || '');
const textoOpcoes = (t, bt) => {
  if (!bt?.length) return t || '';
  const so = bt.filter(o => !/^(confirmar|cancelar|mudar hor|outros hor|outros servi)/i.test(opT(o))); // "Confirmar/Cancelar" já estão na pergunta
  return (t || '') + (so.length ? '\n\n' + so.map(o => `${opT(o)}${opD(o) ? ` — ${opD(o)}` : ''}`).join('\n') : '');
};
// mensagem profissional: sem emojis (o dono pediu), sem espaços sobrando
const semEmoji = t => String(t || '').replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu, '').replace(/^[ \t]+/gm, '').replace(/[ \t]{2,}/g, ' ').replace(/ +([!?.,:])/g, '$1').replace(/\n{3,}/g, '\n\n').trim();
// botões de verdade no WhatsApp: o programa do balcão precisa ser o novo (1.3+) e a opção ligada
const botoesZap = () => !!window.desktop?.zap?.botoes && S.bar.assistente?.botoes === true; // desligado por padrão: não é oficial da Meta
// roda a mesma assistente do teste, com o estado guardado em cada conversa; opções viram números (1, 2, 3…)
async function rodaAssistente(c, txt, real) {
  const salvo = { etapa: W.etapa, d: W.d, msgs: W.msgs, log: W.log, fila: W.fila, real: W.real, handoff: W.handoff, aviso: W.aviso, ia: W.ia, duvida: W.duvida, duas: W.duas, frase: W.frase, jaListou: W.jaListou, ultBot: W.ultBot, fala: W.fala };
  // vale só a conversa de agora: mensagens de mais de 4 h atrás (outro dia, outro horário) não entram
  const ATUAL = 4 * 3600e3, recente = x => !x.em || Date.now() - new Date(x.em).getTime() < ATUAL;
  const antigas = (c?.msgs || []).filter(x => x.de !== 'cli' && x.em).every(x => !recente(x));
  const b = antigas ? {} : (c?.bot || {});
  let t = String(txt || '').trim();
  const n = t.match(/^\*?(\d{1,2})\*?\s*[.)-]?$/), nOpc = !!(n && b.opts?.[+n[1] - 1]); let nHora = false;
  if (nOpc) t = b.opts[+n[1] - 1];
  else if (n) { // "9" respondendo a uma lista de horários ("09:00, 10:30…"): vira o horário
    const ult = [...(c?.msgs || [])].reverse().find(x => x.de !== 'cli')?.t || '', hs = ult.match(/\b\d{1,2}:\d{2}\b/g) || [];
    const cheia = [n[1].padStart(2, '0') + ':00', horaLoja(n[1].padStart(2, '0') + ':00')].find(v => b.d?.ls?.some(x => x.h === v)), h = cheia || hs.find(v => +v.split(':')[0] === +n[1]); if (h) { t = h; nHora = true; }
  }
  const d = limpaJ(b.d) || {}; if (d.s) d.s = S.servicos.find(x => x.id === d.s.id) || d.s;
  const fila = b.fila ? { b: barb(b.fila.bid), x: b.fila.x } : null;
  Object.assign(W, { etapa: !b.etapa || b.etapa === 'humano' ? 'inicio' : b.etapa, d, msgs: (c?.msgs || []).filter(x => x.de === 'bot').map(() => ({ de: 'bot' })), log: [], fila, real, handoff: '', aviso: '', duvida: '', duas: !!b.duas || DUAS.test(norm(t)), ia: b.ia || null });
  { const ub0 = [...(c?.msgs || [])].reverse().find(x => x.de !== 'cli' && !x.auto), ub = norm([...(c?.msgs || [])].reverse().find(x => x.de !== 'cli')?.t || '');
    W.ultBot = ub0?.de === 'bot' && recente(ub0) ? ub0.t : ''; W.fala = t; // a oferta da fila só vale pra resposta seguinte
    if (!/coloque na fila\?/.test(ub)) delete d.ofFila;
    if (/^fila/.test(W.etapa) && !/qual (servico|deles|seu nome)/.test(ub)) W.etapa = 'inicio'; }
  try {
    const hist = (c?.msgs || []).filter(recente).slice(-14).map(x => ({ de: x.de === 'cli' ? 'cli' : 'bot', t: x.t }));
    let r = null; W.frase = norm(t); W.jaListou = (c?.msgs || []).filter(x => x.de !== 'cli' && recente(x)).slice(-12).some(x => (String(x.t || '').match(/R\$/g) || []).length >= 5);
    const ha12h = Date.now() - 12 * 3600e3, primeira = !(c?.msgs || []).some(x => x.de !== 'cli' && (!x.em || new Date(x.em).getTime() > ha12h));
    const link = primeira ? await linkAgendaZap() : ''; W.jaSaudou = primeira;
    if (ehAvisoLink(t)) r = await respAvisoLink(t);
    if (!r) r = respProdutoLink(t);
    // assunto encerrado: "certo" e "ok" ficam sem resposta (Hugo, 23/12: "só confirmar uma vez"); "obrigado" recebe só o agradecimento
    const ultFala = [...(c?.msgs || [])].reverse().find(x => x.de !== 'cli' && recente(x))?.t || '';
    if (!r && !nOpc && jaFechou(ultFala)) {
      if (soCerto(t)) { W.ia = null; W.etapa = 'inicio'; W.d = { linkOfer: true }; return { resp: [], handoff: '', aviso: '', bot: limpaJ({ etapa: 'inicio', d: W.d, opts: null, fila: null, ia: null }) }; }
      if (soObrigado(t)) r = /^eu que agradeco/.test(norm(ultFala)) ? [] : [{ t: 'Eu que agradeço! Qualquer coisa, é só me chamar.' }];
    }
    // figurinha não é pedido: não chama o atendente nem repete pergunta (Hangel, 29/12/2026)
    if (!r && /^\[figurinha\]$/i.test(t)) {
      // só reage à primeira: figurinha é jeito de encerrar a conversa, na segunda ela não responde mais nada (Hangel, 29/12/2026)
      if ((c?.msgs || []).some(x => x.de === 'cli' && x.t === '[figurinha]' && Date.now() - Date.parse(x.em) < 12 * 3600e3)) return { resp: [], handoff: '', aviso: '', bot: c?.bot || null };
      const espera = !primeira && (/\?/.test(ultFala) || PASSOS.includes(W.etapa)); // ela tinha perguntado algo
      if (!primeira) return { resp: espera ? [{ t: 'Não consigo entender figurinha. Pode me responder por escrito, por favor?' }] : [], fig: espera ? '' : 'regua', handoff: '', aviso: '', bot: c?.bot || null };
      r = [];
    }
    const midia = /^\[(áudio|audio|foto|vídeo|video|figurinha|arquivo|contato|localização|localizacao)\]$/i.test(t);
    if (!r && !midia && !nOpc && !PASSOS.includes(W.etapa)) r = await remarcaFolga(t);
    if (!r && !midia) r = respMeuHorario(t);
    if (!r && !midia && !nOpc) { const k = jaAprendeu(t, .8); if (k) r = [{ t: k.r }]; }
    if (!r && !midia && /^e (no |na |o |a |aos? |de )?/.test(norm(t)) && t.length < 25 && dataIA(t) && /abrimos das|nao abre|barbearia abre|vou confirmar essa/.test(norm(ultFala))) { try { r = await zResponde('abre ' + t + '?'); } catch (e) { console.warn(e); } }
    if (!r && !midia && soObrigado(t) && W.etapa !== 'confirma') r = [{ t: 'Eu que agradeço! Qualquer coisa, é só me chamar.' }];
    if (!r && !midia && !nOpc) { try { r = await variasPerguntas(t); } catch (e) { console.warn('várias', e); } }
    if (!r && !midia && iaLigada() && sistemaSabe(t)) { try { r = await zResponde(t); } catch (e) { console.warn('sistema', e); r = null; } if (r && !PASSOS.includes(W.etapa) && W.etapa !== 'humano') W.ia = W.ia || null; }
    if (!r && !midia && iaLigada() && (!nOpc || b.ia)) { try { r = await zIA(t, hist, b.ia || {}); } catch (e) { console.warn('IA', e); r = null; } }
    if (!r && !midia && !nOpc) { const k = jaAprendeu(t); if (k) r = [{ t: k.r }]; else if (naoSabe(t)) r = perguntaAoDono(t); }
    if (!r && soObrigado(t)) r = [{ t: 'Eu que agradeço! Qualquer coisa, é só me chamar.' }];
    const passoAPasso = W.etapa && W.etapa !== 'inicio' && W.etapa !== 'humano'; // marcando pelas perguntas (serviço → barbeiro → dia → hora): segue nelas
    if (!r && !passoAPasso && ((b.ia && (b.ia.servicoId || b.ia.data || b.ia.hora) && !OUTRO_ASSUNTO.test(norm(t))) || nHora)) { r = await zSemIA(t, hist, b.ia || {}); if (!r && !nOpc) W.etapa = 'inicio'; }
    if (!r) { try { r = await zResponde(t); } catch (e) { console.error(e); r = [{ t: `Opa, tive um probleminha aqui. Vou chamar um atendente pra te ajudar 🙏` }]; W.handoff = 'Erro na assistente'; } }
    const cf = midia || W.etapa === 'humano' ? null : await confereBia(t, r); if (cf) r = cf.r;
    if (primeira) { r = [{ t: saudacaoZap(link) }, ...(soSaudacao(t) ? [] : r.filter(x => x.t || x.bt))]; W.d = { ...(W.d || {}), linkOfer: true }; }
    else if (!midia) r = comEducacao(t, r, real?.cliNome || W.ia?.nome || '');
    const opts = ([...r].reverse().find(x => x.bt?.length)?.bt || null)?.map(opT) || null;
    const resp = r.filter(x => x.t || x.bt?.length).map(x => ({ t: x.t || 'Escolha uma opção:', bt: x.bt?.length ? x.bt : null, titulo: x.titulo || '' }));
    return { resp, handoff: W.handoff || '', aviso: W.aviso || '', duvida: W.duvida || '', conf: cf ? cf.m : '', bot: limpaJ({ etapa: W.etapa, d: W.d, opts, fila: W.fila?.b ? { bid: W.fila.b.id, x: W.fila.x } : null, ia: W.ia || null, duas: W.duas && PASSOS.includes(W.etapa) }) };
  } finally { Object.assign(W, salvo); }
}
// ---- CONFERIR ANTES DE MANDAR (Hangel, 29/12/2026): a resposta tem que combinar com o que o cliente disse
function oQueSaiu(t, r) {
  const sl = slotsDaFrase(t); return confere({ ult: W.ultBot || '', txt: t, resp: (r || []).map(x => x.t || '').join('\n'), barb: sl.b && sl.b !== 'qualquer' ? curto(barb(sl.b).nome) : '', hora: sl.hora || '', barbs: ativosB().map(b => curto(b.nome)), agora: agoraMin() });
}
async function confereBia(t, r) {
  const m = oQueSaiu(t, r); if (!m) return null;
  console.warn('conferência da Bia segurou:', m);
  const jaMarcou = /\bConfirmado\b|Horário confirmado|Mudei seu/i.test((r || []).map(x => x.t || '').join(' ')); // já está na agenda: não desfaz sozinha, chama a equipe
  if (jaMarcou) { W.aviso = 'Confira o horário que acabou de marcar'; return { m, r }; }
  let n = null;
  try {
    const base = rascDoResumo({}, m === 'sim' ? W.ultBot : (r || []).map(x => x.t || '').join('\n')), sl = slotsDaFrase(t);
    if (rascOk(base)) {
      base.nome = W.d?.nome || W.ia?.nome || nomeCli() || '';
      if (m === 'sim') { W.etapa = 'confirma'; base.visto = chaveR(base); W.d = { linkOfer: true }; n = await zIA(t, [{ de: 'bot', t: W.ultBot }], base, true); }
      else { if (sl.b) base.barbeiroId = sl.b; if (sl.hora) base.hora = sl.hora; if (m === 'passou') base.hora = ''; n = await passo(base, t); }
    }
  } catch (e) { console.warn('conferência', e); }
  if (n && n.length && !oQueSaiu(t, n)) return { m, r: n };
  W.etapa = 'inicio'; W.ia = null; W.d = { linkOfer: true }; W.aviso = W.aviso || 'Confira esta conversa: ' + MOTIVO[m];
  return { m, r: [{ t: 'Quero ter certeza pra não errar. Me diz de novo o serviço, o dia, a hora e com quem você quer?' }] };
}
// o que vai ser gravado é o mesmo que o cliente leu no resumo?
function foraDoResumo(D) {
  if (!ehResumo(W.ultBot || '')) return false;
  const u = norm(W.ultBot).replace(/\*/g, ''), q = u.match(/\bcom ([a-z]+)/)?.[1], nomes = ativosB().map(b => norm(curto(b.nome)));
  return !u.includes(D.hora) || (nomes.includes(q) && q !== norm(curto(barb(D.bReal).nome))) || !u.includes(norm(diaZap(D.data)));
}
// o que a equipe escreveu (de qualquer aparelho) sai pelo programa do balcão
async function enviaPendentesZap() {
  if (!ZAP.on || ZAP.st.st !== 'conectado') return;
  for (const c of S.conversas || []) for (const msg of c.msgs || []) {
    if (msg.de !== 'eq' || msg.env !== 'pend') continue;
    const k = c.id + '|' + msg.em; if (ZAP.enviando.has(k)) continue; ZAP.enviando.add(k);
    const res = await window.desktop.zap.enviar({ jid: c.jid, tel: c.tel, t: msg.t, tipo: 'equipe', ...(msg.cita ? { cita: msg.cita } : {}) });
    const atual = (S.conversas || []).find(x => x.id === c.id) || c;
    await DB.set('conversas', c.id, { msgs: (atual.msgs || []).map(x => x.de === 'eq' && x.em === msg.em ? { ...x, env: res?.ok ? 'ok' : 'erro', ...(res?.ok ? {} : { erro: res?.erro || '' }) } : x) });
  }
}
// ---- FIGURINHAS (Hangel, 29/12/2026): horário marcado, muito obrigada e tá na régua. Desligadas até o dono ligar.
// Só no programa que sabe mandar (1.8+), junto do texto, e cada uma no máximo 1 vez em 12 h por cliente.
const figLigada = () => S.bar.assistente?.figurinhas === true && !!window.desktop?.zap?.figurinhas;
// a letra da demonstração não é logo: sem logo de verdade, a figurinha leva o nome da barbearia
const marcaFig = () => { const l = S.bar.logo || '', d = window.DemoMarca; return { logo: d && !d.bitt && l === d.logo && l.startsWith('data:image/svg+xml,') ? '' : l, nome: S.bar.nome }; };
async function figPara(tipo, c) {
  if (!figLigada()) return '';
  if ((c?.msgs || []).some(x => x.fig === tipo && Date.now() - Date.parse(x.em) < 12 * 3600e3)) return '';
  return figurinha(tipo, marcaFig());
}
const FIG_AUTO = { confirmaSite: 'marcado', obrigada: 'obrigada' };
// o cliente acabou de receber a confirmação com essa hora (menos de 70 min antes do corte): o lembrete seria repetido
function jaAvisadoAgora(a) {
  const ini = new Date(`${a.data}T${a.hora}:00`).getTime(), perto = em => { const e = Date.parse(em || ''); return e > ini - 70 * 60e3 && e <= Date.now(); };
  if (perto(a.criadoEm) || perto(a.zapConfirmou)) return true;
  return (convDoTel(telLimpo(a.clienteTel))?.msgs || []).some(x => x.de === 'bot' && x.auto !== 'lembrete' && perto(x.em) && /confirmado|marcado|mudei/i.test(x.t || '') && String(x.t).includes(a.hora));
}
// mensagem automática (lembrete/aviso) que também fica na conversa
async function zapAuto(tel, nome, t0, auto, bt = null) {
  const z = window.desktop.zap, tl = telLimpo(tel); if (!tl) return false;
  if (biaPausada(convDoTel(tl))) return false; // a equipe assumiu este cliente: nada automático
  const comBt = !!bt?.length && botoesZap(), t = semEmoji(textoOpcoes(t0, bt));
  const nomeFig = FIG_AUTO[auto], fig = nomeFig ? await figPara(nomeFig, convDoTel(tl)) : '';
  const res = await z.enviar({ ...(fig ? { fig } : {}), tel: tl, tipo: auto === 'fidelidade' ? 'recado' : 'aviso', t: comBt ? semEmoji(t0) : t, ...(comBt ? { bt, titulo: 'Responder' } : {}) }); if (!res?.ok) return false;
  const c = convDoTel(tl), em = new Date().toISOString();
  await DB.set('conversas', c?.id || 'wa' + tl, { nome: c?.nome || nome || 'Cliente', tel: tl, msgs: [...(c?.msgs || []), { de: 'bot', t, em, auto, ...(res.fig ? { fig: nomeFig } : {}) }].slice(-300), status: c?.status || 'bot', naoLidas: c?.naoLidas || 0, ultimaEm: em });
  return true;
}
// Terminou e pagou (Receber): a Bia agradece uma vez. Liga e desliga em WhatsApp › Agradecer depois do corte.
const agradeceOn = () => S.bar.assistente?.agradece !== false;
// 22/12/2026, Hugo: só o obrigada, sem serviço, valor nem cartão fidelidade.
function msgObrigada(a, c) {
  const n = prim(a.clienteNome || c?.nome || '');
  return `${n ? n + ', muito' : 'Muito'} obrigada pela sua visita!`;
}
async function agradecimentosZap() {
  if (!agradeceOn() || !assistenteLigada()) return;
  const ag = Date.now(), H = hoje();
  for (const a of S.ags) {
    if (a.data !== H || a.status !== 'concluido' || !a.pagamento || a.agradeceuZap || a.importado) continue;
    const em = Date.parse(a.pagamento.em || ''), min = (ag - em) / 6e4; if (!(min >= 1 && min <= 45)) continue; // dá 1 min pra corrigir a comanda; passou de 45, não manda mais
    const c = cli(a.clienteId), tel = a.clienteTel || c?.tel || ''; if (!tel || c?.semRecado) continue;
    if (S.ags.some(o => o.id !== a.id && o.data === H && o.agradeceuZap && mesmoTel(telLimpo(o.clienteTel || cli(o.clienteId)?.tel || ''), telLimpo(tel)))) continue; // uma por dia pra cada cliente
    if (await zapAuto(tel, a.clienteNome, msgObrigada(a, c), 'obrigada')) await DB.set('agendamentos', a.id, { agradeceuZap: new Date().toISOString() });
  }
}
async function avisosZap() {
  if (!ZAP.on || ZAP.st.st !== 'conectado') return;
  await confirmaSiteZap(); // confirmação de quem marcou pelo link sai mesmo com a atendente desligada
  await agradecimentosZap().catch(e => console.warn('agradecimento', e));
  await recadosFidelidade().catch(e => console.warn('recados fidelidade', e)); // cartão, quem sumiu, cadeira livre
  await cartoesPerto().catch(e => console.warn('cartões perto', e)); // aviso de 'passou perto' na Google Carteira só pra quem sumiu
  if (!assistenteLigada()) return;
  await enviaDuvida().catch(e => console.warn('duvida', e)); // pergunta que ficou esperando (fora do horário, sem internet)
  const agora = agoraMin(), H = hoje();
  for (const a of S.ags) {
    if (naFolga(a)) continue; // o dono avisou que não atende nessa hora: não manda "te esperamos"
    if (a.data !== H || a.status !== 'confirmado' || a.lembreteZap || !a.clienteTel || (a.origem !== 'whatsapp' && a.origem !== 'online')) continue;
    const falta = toMin(a.hora) - agora; if (falta > 60 || falta < 10 || jaAvisadoAgora(a)) continue;
    if (await zapAuto(a.clienteTel, a.clienteNome, `Oi, ${prim(a.clienteNome)}! Lembrete: hoje às *${a.hora}* com ${curto(barb(a.barbeiroId).nome)}. Te esperamos.`, 'lembrete')) await DB.set('agendamentos', a.id, { lembreteZap: new Date().toISOString() });
  }
  await avisosFila(agora);
}
// quem marcou pelo link recebe no WhatsApp: "horário marcado" (ou "recebemos, já confirmamos") com serviço, barbeiro, dia, hora e valor
async function confirmaSiteZap() {
  const limite = Math.max(Date.now() - 7 * 24 * 3600e3, Date.parse('2026-12-16T18:50:00Z')); // não manda pros marcados antes desta função existir
  for (const a of S.ags) {
    if (a.origem !== 'online' || !a.clienteTel || a.status === 'cancelado' || a.data < hoje()) continue;
    if (!a.criadoEm || new Date(a.criadoEm).getTime() < limite) continue;
    const s = { nome: (a.servicos || []).map(x => x.nome).join(' + ') || 'Atendimento', preco: +a.valor || 0 };
    const nome = prim(a.clienteNome || ''), end = S.bar.endereco || '';
    if (a.status === 'confirmado' && !a.zapConfirmou) {
      if (await zapAuto(a.clienteTel, a.clienteNome, `${nome ? nome + ', seu' : 'Seu'} horário foi marcado pelo site.\n\n${linhasAg(s, a.barbeiroId, a.data, a.hora)}\n\nJá está na nossa agenda. ${fimMarcado(a.data, a.hora)}`, 'confirmaSite')) await DB.set('agendamentos', a.id, { zapConfirmou: new Date().toISOString() });
    } else if (a.status === 'pendente' && !a.zapRecebeu) {
      if (await zapAuto(a.clienteTel, a.clienteNome, `Recebi seu pedido${nome ? ', ' + nome : ''}.\n\n${linhasAg(s, a.barbeiroId, a.data, a.hora)}\n\nTe aviso aqui quando confirmarem.`, 'recebeuSite')) await DB.set('agendamentos', a.id, { zapRecebeu: new Date().toISOString() });
    }
  }
}
// ---- FILA PELO WHATSAPP (automático, com o programa do balcão ligado e a assistente ligada no dia)
// 1) O barbeiro começa o corte de quem está logo na frente → avisa a previsão da vez.
// 2) Faltando 10 min pro corte acabar e o cliente ainda não chegou → pede pra vir, com a hora limite.
// 3) Passou a tolerância e não chegou → a vez vai pra quem já está na barbearia (o primeiro que chegou),
//    e ele fica logo atrás dessa pessoa. Na 2ª vez sai da fila. No máximo 3 mensagens por vez na fila (6 no dia).
const FILA_BT = ['Estou indo', 'Cheguei', 'Desisti'];
const FILA_MAX = 6;
async function avisosFila(agora) {
  const P = planoBalcao(), lista = P.fila;
  for (let i = 0; i < lista.length; i++) {
    const x = lista[i], f = x.f, pb = P.barb[x.barbeiroId];
    if (!f.tel || !pb || naBarbearia(f, 'fila') || (f.msgsAuto || 0) >= FILA_MAX) continue;
    const prox = pb.proximo?.tipo === 'fila' && pb.proximo.ref.id === f.id, quem = curto(pb.b.nome);
    const fimCadeira = pb.atual && pb.termina != null ? Math.max(pb.termina, agora) : agora, falta = fimCadeira - agora;
    const manda = async (t, bt, extra) => { if (await zapAuto(f.tel, f.nome, t, 'fila', bt)) await DB.set('fila', f.id, { msgsAuto: (f.msgsAuto || 0) + 1, ultAvisoFila: agoraISO(), ...extra }); };
    // 3) tolerância estourou: passa a vez pra quem está aqui
    if (f.limiteVez != null && agora > f.limiteVez) {
      const sub = lista.slice(i + 1).map(y => y.f).find(g => naBarbearia(g, 'fila') && (g.barbeiroId === 'qualquer' || !g.barbeiroId || g.barbeiroId === x.barbeiroId || f.barbeiroId === 'qualquer'));
      if (!sub) continue; // ninguém esperando aqui: segura a vez (o balcão vê o alerta e decide)
      if (f.passouAuto) {
        await DB.set('fila', f.id, { status: 'saiu', saiuEm: agoraISO(), motivoSaida: 'Não compareceu (2ª vez)' });
        await manda(`${prim(f.nome)}, como não deu pra você vir, tirei seu nome da fila de hoje na *${S.bar.nome}*. Quando quiser, é só mandar mensagem que eu te coloco de novo 👍`, null, {});
      } else {
        await DB.set('fila', f.id, { ordem: (sub.ordem || 0) + 1, status: 'esperando', chamadoEm: null, av1: null, av2: null, limiteVez: null, indo: false, passouAuto: true, passouVez: true });
        await manda(`${prim(f.nome)}, passou a tolerância de ${TOLERANCIA} min e a vez foi pra quem já estava aqui na barbearia. Você continua na fila, logo depois dele, e eu te aviso de novo quando estiver perto 👍`, FILA_BT, {});
      }
      toast(`Vez de ${prim(f.nome)} passou pra ${prim(sub.nome)} (não chegou a tempo)`, 'aviso');
      continue;
    }
    if (!prox) continue;
    // 2) faltando 10 min (ou a cadeira já livre) e ainda não chegou
    if (!f.av2 && falta <= 10) {
      const limite = fimCadeira + TOLERANCIA;
      await DB.set('fila', f.id, { av2: agoraISO(), limiteVez: limite });
      await manda(`${prim(f.nome)}, o corte aqui na *${S.bar.nome}* tá acabando! ✂️ Sua vez com ${quem} é ${falta <= 2 ? '*agora*' : `às *${toHM(fimCadeira)}*`}. Se não der pra chegar até *${toHM(limite)}*, a vez passa pro próximo e eu te encaixo logo depois 😉`, FILA_BT, {});
      continue;
    }
    // 1) o barbeiro começou o corte de quem está logo na frente
    if (!f.av1 && !f.av2 && pb.atual?.inicioReal && falta > 10) {
      await manda(`${prim(f.nome)}, o ${quem} começou agora o corte de quem está na sua frente 💈 Sua vez deve ser por volta das *${toHM(fimCadeira)}* (uns ${falta} min). Te aviso de novo 10 minutos antes.`, FILA_BT, { av1: agoraISO() });
    }
  }
}
// respostas do cliente aos avisos da fila: Estou indo / Cheguei / Desisti (só logo depois de um aviso da fila)
function respFila(tel, t, c) {
  const ult = [...(c?.msgs || [])].reverse().find(x => x.de !== 'cli'); if (!ult || ult.auto !== 'fila') return null;
  const f = filaHoje().find(x => x.tel && telLimpo(x.tel) === tel && ['esperando', 'chamado'].includes(x.status)); if (!f) return null;
  const n = norm(String(t || '').trim()).replace(/[!.?,]/g, '').trim();
  if (/^(2|cheguei|ja cheguei|to aqui|estou aqui|ja to aqui|ja estou aqui|to na porta|cheguei ai)\b/.test(n)) return { f, t: `Anotado, ${prim(f.nome)}! Você já está aqui na fila 👍`, d: { fica: true, chegouEm: agoraISO(), limiteVez: null } };
  if (/^(3|desisti|nao vou|nao vou mais|nao da|nao vai dar|cancela|cancelar|sai da fila)\b/.test(n)) return { f, t: `Tudo bem, ${prim(f.nome)}! Tirei você da fila. Quando quiser, é só chamar 👍`, d: { status: 'saiu', saiuEm: agoraISO(), motivoSaida: 'Desistiu pelo WhatsApp' } };
  if (/^(1|estou indo|to indo|indo|ja to indo|ja vou|to chegando|estou chegando|a caminho|estou a caminho|vou sim|ok|beleza|blz)\b/.test(n)) return { f, t: `Beleza, ${prim(f.nome)}! Te esperamos 💈 Quando chegar, é só avisar aqui que chegou.`, d: { indo: agoraISO() } };
  return null;
}
ACT.chegouFila = async el => { await DB.set('fila', el.dataset.id, { fica: true, chegouEm: agoraISO(), limiteVez: null }); toast('Chegada registrada', 'ok'); };
// cartão de conexão no topo da tela WhatsApp
// proteção do número (anti-ban) que o programa do balcão aplica em tudo que sai
function protecaoZap(ab) {
  if (!ab) return '';
  const seg = ab.seguraAte && ab.seguraAte > Date.now();
  return `<div class="zc-prot ${seg ? 'pausa' : ''}">${seg ? '<span class="zc-ex">!</span>' : ICO.check}<div><b>${seg ? 'Proteção do número: mensagens automáticas pausadas' : 'Proteção do número ligada'}</b><small>${seg ? `O WhatsApp limitou o número. Os avisos voltam sozinhos às ${new Date(ab.seguraAte).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}. As respostas continuam.` : `Mensagens com ritmo de pessoa. Hoje: ${ab.avisosHoje} de ${ab.limAvisos} avisos · ${ab.recadosHoje} de ${ab.limRecados} recados.`}</small></div></div>`;
}
function zapCard() {
  if (zapGrava() && !ZAP.on) return '';
  const e = ZAP.on ? ZAP.st : null, b = S.bar.zap || {}, num = (e?.numero || b.numero) ? telBonito(e?.numero || b.numero) : '';
  const assist = `<label class="zc-sw"><input type="checkbox" data-act="zapAssist" ${assistenteLigada() ? 'checked' : ''} ${dono() || travado() ? '' : 'disabled'}><span><b>${assistenteLigada() ? esc(nomeZap()) + (S.bar.assistente?.sempre ? ' ligada 24 horas' : ' ligada hoje') : 'Ligar ' + esc(nomeZap()) + ' hoje'}</b> · responde, marca horário e coloca na fila. ${S.bar.assistente?.sempre ? 'Fica ligada todo dia, inclusive domingo.' : 'Desliga sozinha no fim do dia.'} Em cada conversa dá pra desligar só para aquele cliente.</span></label><label class="zc-sw"><input type="checkbox" data-act="zapSempre" ${S.bar.assistente?.sempre ? 'checked' : ''} ${dono() || travado() ? '' : 'disabled'}><span><b>Atender 24 horas, todo dia</b> · ${esc(nomeZap())} não desliga no fim do dia${servidorVivo() ? ' (servidor na nuvem ligado ✅)' : ''}</span></label><label class="zc-sw"><input type="checkbox" data-act="zapAgradece" ${agradeceOn() ? 'checked' : ''} ${dono() || travado() ? '' : 'disabled'}><span><b>Agradecer depois do corte</b> · quando o corte é finalizado e recebido, ${esc(nomeZap())} manda "muito obrigada pela sua visita"</span></label>${ZAP.on && !window.desktop?.zap?.figurinhas ? '' : `<label class="zc-sw"><input type="checkbox" data-act="zapFig" ${S.bar.assistente?.figurinhas === true ? 'checked' : ''} ${dono() || travado() ? '' : 'disabled'}><span><b>Mandar figurinhas</b> · com a logo da barbearia, junto da confirmação do horário e do agradecimento, e quando o cliente manda uma figurinha. <button type="button" class="lk" data-act="zapVerFig">Ver as figurinhas</button></span></label>`}${ZAP.on && window.desktop?.zap?.botoes ? `<label class="zc-sw"><input type="checkbox" data-act="zapBotoes" ${S.bar.assistente?.botoes === true ? 'checked' : ''} ${dono() || travado() ? '' : 'disabled'}><span>Opções em botões e listas no WhatsApp (teste: não é recurso oficial da Meta, pode arriscar o número)</span></label>` : ''}<div class="zc-chips">${ZAP.on ? blocoIA() : ''}${blocoSaber()}${blocoRev()}</div>`;
  let corpo;
  if (ZAP.on) {
    if (e.st === 'conectado') corpo = `<div class="zc-l"><span class="zc-ok">${ICO.check}</span><div><b>WhatsApp conectado${num ? ' · ' + num : ''}</b><small>Deixe este programa aberto pra assistente responder na hora</small></div><button class="btn sm ghost" data-act="zapDesligar">Desconectar</button></div>${protecaoZap(e.ab)}<div class="zc-ops">${assist}</div>`;
    else if (e.st === 'qr') corpo = `<div class="zc-qr"><img src="${e.qr}" alt="QR Code do WhatsApp"><div><b>Leia este código com o celular da barbearia</b><ol><li>Abra o <b>WhatsApp</b> no celular da barbearia</li><li>Toque nos <b>3 pontinhos</b> (ou Configurações no iPhone) → <b>Aparelhos conectados</b></li><li>Toque em <b>Conectar um aparelho</b> e aponte a câmera pra este código</li></ol><small>O número continua funcionando no celular normalmente.</small></div></div>`;
    else if (e.st === 'abrindo' || e.st === 'reconectando') corpo = `<div class="zc-l"><span class="zc-gira"></span><div><b>${e.st === 'abrindo' ? 'Abrindo o WhatsApp…' : 'Reconectando o WhatsApp…'}</b><small>${esc(e.motivo || 'Só um instante.')}</small></div></div>`;
    else corpo = `<div class="zc-l"><span class="zc-off">${ICO.wa}</span><div><b>Conectar o WhatsApp da barbearia</b><small>${esc(e.motivo || 'As conversas dos clientes chegam no sistema e a assistente responde. Você só precisa ler um QR Code com o celular da barbearia.')}</small></div><button class="btn primary" data-act="zapLigar">Conectar</button></div>`;
  } else if (b.st === 'conectado' || b.st === 'reconectando') {
    corpo = `<div class="zc-l"><span class="zc-ok">${ICO.check}</span><div><b>WhatsApp conectado pelo programa do balcão${num ? ' · ' + num : ''}</b><small>O que você responder aqui sai pelo número da barbearia</small></div></div><div class="zc-ops">${assist}</div>`;
  } else {
    corpo = `<div class="zc-l"><span class="zc-off">${ICO.wa}</span><div><b>WhatsApp ainda não conectado</b><small>${window.desktop ? 'Este programa é de uma versão antiga. Baixe o instalador novo pra conectar o WhatsApp.' : 'Pra conectar, abra o <b>programa da barbearia no notebook do balcão</b> → WhatsApp → Conectar, e leia o QR Code com o celular da barbearia.'}</small></div>${window.desktop || dono() ? `<a class="btn sm" href="${exeUrl()}" target="_blank" rel="noopener">${ICO.down}Baixar programa</a>` : ''}</div>`;
  }
  return `<div class="card zap-con" id="zapCard">${corpo}</div>`;
}
function pintaZapCard() { const el = $('#zapCard'); if (el) { const t = document.createElement('div'); t.innerHTML = zapCard(); const n = t.firstElementChild; n ? el.replaceWith(n) : el.remove(); } else if (S.view === 'zap' && !sheetAberto()) render(); }
ACT.zapLigar = async el => { el.disabled = true; ZAP.st = { st: 'abrindo' }; pintaZapCard(); try { ZAP.st = await window.desktop.zap.ligar(); } catch (e) { ZAP.st = { st: 'erro', motivo: e.message }; } pintaZapCard(); };
ACT.zapDesligar = async () => { if (!await pergunta('Desconectar o WhatsApp deste programa? As mensagens param de chegar no sistema até conectar de novo.', 'Desconectar', 'Voltar')) return; ZAP.st = await window.desktop.zap.desligar(); publicaZap(); pintaZapCard(); };
ACT.zapBotoes = async el => { await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), botoes: el.checked } }); toast(el.checked ? 'Opções em botões ligadas' : 'Opções com números (1, 2, 3…)', 'ok'); };
ACT.zapFig = async el => { await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), figurinhas: el.checked } }); toast(el.checked ? `${nomeZap()} vai mandar figurinhas` : 'Figurinhas desligadas', 'ok'); };
ACT.zapVerFig = async () => {
  const L = [['marcado', 'Quando confirma o horário'], ['obrigada', 'Depois do corte'], ['regua', 'Quando o cliente manda figurinha']];
  const us = await Promise.all(L.map(([k]) => figurinha(k, marcaFig())));
  sheet(`${sh('Figurinhas', 'O cliente recebe assim no WhatsApp')}<div class="fig-ver">${L.map(([, t], i) => `<figure>${us[i] ? `<img src="${us[i]}" alt="">` : '<span class="muted">Não abriu. Confira a internet.</span>'}<figcaption>${t}</figcaption></figure>`).join('')}</div><p class="muted">${marcaFig().logo ? 'No meio vai a logo que está em Ajustes.' : 'Sem logo em Ajustes, vai o nome da barbearia.'} Cada uma vai no máximo uma vez em 12 horas para o mesmo cliente.</p>`);
};
ACT.zapAgradece = async el => { await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), agradece: el.checked } }); toast(el.checked ? `${nomeZap()} vai agradecer depois de cada corte` : 'Agradecimento desligado', 'ok'); };
ACT.zapSempre = async el => { await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), sempre: el.checked, ligada: el.checked ? true : (S.bar.assistente?.ligada ?? true), ligadaDia: diaLocal() } }); toast(el.checked ? `${nomeZap()} vai atender 24 horas, todo dia` : `${nomeZap()} volta a desligar no fim do dia`, 'ok'); };
ACT.zapAssist = async el => { await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), ligada: el.checked, ligadaDia: el.checked ? diaLocal() : '' } }); toast(el.checked ? `${nomeZap()} ligada até o fim do dia` : `${nomeZap()} desligada: a equipe responde tudo`, 'ok'); };

// ---- preços (o que a barbearia paga) e, só pra HR Smart, custos e lucro
const HR_INTERNO = (() => { try { if (/[?&]hr\b/.test(location.search)) sessionStorage.setItem('bb_hr', '1'); return sessionStorage.getItem('bb_hr') === '1'; } catch { return false; } })();
const PLANOS = { sistema: 99, completo: 149, implantacao: 397 };
const CUSTOS = [
  ['Sistema na internet (GitHub Pages)', 0],
  ['Banco de dados e login Gmail (Firebase, plano grátis)', 0],
  ['Servidor do WhatsApp (Cloudflare Workers)', 0],
  ['Respostas do Breno aos clientes (API oficial)', 0],
  ['Mensagens que o Breno começa (ex.: "tá terminando"), ~R$ 0,04 cada', 11],
  ['Chip/número do WhatsApp (recarga, se for número novo)', 15],
];
function cardPlanos() {
  return `<div class="card planos"><h3>Quanto custa pra barbearia</h3>
    <div class="plano"><div><b>Sistema</b><small>Balcão com fila, agenda, caixa, clientes, fidelidade, catálogo de perfumes e freezer, equipe e comissões, relatórios, agendamento online, login pelo Gmail</small></div><span>${brl(PLANOS.sistema)}<i>/mês</i></span></div>
    <div class="plano dest"><div><b>Sistema + WhatsApp integrado</b><small>Tudo do Sistema + todas as conversas do WhatsApp dentro do sistema, aviso a cada mensagem nova, ficha do cliente na conversa e respostas prontas pra enviar</small></div><span>${brl(PLANOS.completo)}<i>/mês</i></span></div>
    <div class="plano imp"><div><b>Implantação</b><small>Uma vez só: passar as planilhas pro sistema, cadastrar serviços, produtos e equipe, ligar o WhatsApp e treinar o Breno e o Hugo</small></div><span>${brl(PLANOS.implantacao)}</span></div>
    <small class="muted">Suporte técnico pessoal com a HR Smart (WhatsApp e visita quando precisar), atualizações inclusas. Sem fidelidade.</small></div>`;
}
function cardLucro() {
  const custo = CUSTOS.reduce((a, c) => a + c[1], 0), preco = +(W.preco ?? PLANOS.completo) || 0, lucro = preco - custo, n = +(W.nClientes ?? 10) || 0;
  return `<h3>Só pra você · custos e lucro HR Smart</h3>
    <div class="zap-custo">${CUSTOS.map(([t, v]) => `<div><span>${t}</span><b class="${v ? '' : 'ok'}">${v ? '~' + brl(v) : 'grátis'}</b></div>`).join('')}
      <div class="tot"><span>Seu custo por barbearia</span><b>~${brl(custo)}/mês</b></div></div>
    <div class="lucro-in"><label>Mensalidade cobrada<input type="number" inputmode="numeric" data-in="hrPreco" value="${preco}"></label><label>Barbearias clientes<input type="number" inputmode="numeric" data-in="hrN" value="${n}"></label></div>
    <div class="lucro-res">
      <div><small>Lucro por barbearia</small><b class="${lucro >= 0 ? 'ok' : 'neg'}">${brl(lucro)}/mês</b><small>${preco ? Math.round(lucro / preco * 100) : 0}% de margem</small></div>
      <div><small>Com ${n} barbearia${n === 1 ? '' : 's'}</small><b class="ok">${brl(lucro * n)}/mês</b><small>${brl(lucro * n * 12)} por ano + implantações</small></div>
    </div>
    <small class="muted">Esse quadro só aparece pra você (link com <b>&amp;hr</b>). O Hugo não vê. Custos estimados; o plano grátis do Firebase aguenta várias barbearias desse porte.</small>`;
}
IN.hrPreco = el => { W.preco = el.value; pintaLucro(); };
IN.hrN = el => { W.nClientes = el.value; pintaLucro(); };
function pintaLucro() { const r = $('#hrInt .lucro-res'); if (!r) return; const t = document.createElement('div'); t.innerHTML = cardLucro(); r.replaceWith(t.querySelector('.lucro-res')); }

function pintaZap() {
  const box = $('#zapMsgs'); if (!box) return;
  box.innerHTML = W.msgs.map(m => `<div class="zm ${m.de}"><div class="zb">${m.html}<span class="zh">${m.h}${m.de === 'cli' ? ' <i class="zv">✓✓</i>' : ''}</span></div></div>`).join('')
    + (W.digitando ? '<div class="zm bot"><div class="zb zdig"><i></i><i></i><i></i></div></div>' : '');
  box.scrollTop = box.scrollHeight;
  const ult = [...W.msgs].reverse().find(m => m.de === 'bot');
  $('#zapSug').innerHTML = !W.digitando && ult?.bt ? ult.bt.map(b => `<button class="zbt" data-act="zapBt" data-v="${esc(opT(b))}" title="${esc(opD(b))}">${esc(opT(b))}${opD(b) ? `<small class="zbt-d">${esc(opD(b))}</small>` : ''}</button>`).join('') : '';
  $('#zapSt').textContent = W.digitando ? 'digitando…' : 'online';
  $('#zapLog').innerHTML = W.log.length ? W.log.map(l => `<div class="zl ${l.tipo}"><small>${l.h}</small><span>${l.t}</span></div>`).join('') : '<p class="muted">Converse com ela ao lado. Tudo o que ela fizer aparece aqui.</p>';
}

function zCliente(txt) {
  W.msgs.push({ de: 'cli', t: txt, html: esc(txt), h: hhmm() });
  W.digitando = true; pintaZap();
  setTimeout(async () => {
    let r = null; W.frase = norm(txt); W.jaListou = W.msgs.slice(-12).some(m => m.de === 'bot' && (String(m.t || '').match(/R\$/g) || []).length >= 5);
    const primeira = !W.msgs.some(m => m.de === 'bot'), link = primeira ? await linkAgendaZap() : ''; W.jaSaudou = primeira;
    if (ehAvisoLink(txt)) r = await respAvisoLink(txt);
    if (!r && iaLigada() && !/^\[[^\]]+\]$/.test(txt.trim())) { try { r = await zIA(txt, W.msgs.slice(0, -1).slice(-14).map(m => ({ de: m.de, t: m.t })), W.ia || {}); } catch (e) { console.warn('IA', e); } }
    if (!r) { try { r = await zResponde(txt); } catch (e) { console.error(e); r = [{ t: 'Opa, tive um probleminha aqui. Vou chamar um atendente pra te ajudar 🙏' }]; } }
    W.digitando = false; W.jaSaudou = false;
    if (primeira) { r = [{ t: saudacaoZap(link) }, ...(soSaudacao(txt) ? [] : r)]; W.d = { ...(W.d || {}), linkOfer: true }; }
    else r = comEducacao(txt, r, W.ia?.nome || '');
    for (const m of r) { m.t = semEmoji(textoOpcoes(m.t, m.bt)); m.bt = null; } // igual ao que sai no WhatsApp
    for (const m of r) W.msgs.push({ de: 'bot', t: m.t || '', html: m.html || esc(m.t).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/\n/g, '<br>'), bt: m.bt, h: hhmm() });
    if (S.view === 'zapTeste') pintaZap();
  }, 650 + Math.min(txt.length * 15, 600));
}
ACT.zapBt = el => zCliente(el.dataset.v);
IN.zapTxt = el => { W.txt = el.value; };
ACT.zapEnviar = () => { const t = ($('#zapIn')?.value || '').trim(); if (!t || W.digitando) return; W.txt = ''; $('#zapIn').value = ''; zCliente(t); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'zapIn') { e.preventDefault(); ACT.zapEnviar(); } });
ACT.zapReset = () => { Object.assign(W, { msgs: [], log: [], etapa: 'inicio', d: {}, digitando: false, txt: '', iniciado: false, ia: null }); render(); };

const MENU = ['Marcar horário', 'Tem fila agora?', 'Preços', 'Perfumes árabes', 'Falar com atendente'];
const norm = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
// feriado que ninguém confirmou se abre: a Bia não oferece nem marca até responderem no aviso da tela
function feriado(d) {
  const [a, m, x] = d.split('-').map(Number), f = { '01-01': 'Ano-Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' }[d.slice(5)]; if (f) return f;
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, pm = 3 + Math.floor((l + 40) / 44), pascoa = `${a}-${String(pm).padStart(2, '0')}-${String(l + 28 - 31 * Math.floor(pm / 4)).padStart(2, '0')}`;
  return { [addDays(pascoa, -48)]: 'Segunda de Carnaval', [addDays(pascoa, -47)]: 'Carnaval', [addDays(pascoa, -2)]: 'Sexta-feira Santa', [addDays(pascoa, 60)]: 'Corpus Christi' }[d] || '';
}
const feriadoSemResposta = d => !!feriado(d) && !(S.bar.folgas || []).includes(d) && !(S.bar.feriadoAbre || []).includes(d) && horarioDoDia(S.bar, d).aberto;
function feriadoPergunta() {
  if (!(dono() || travado())) return ''; let d = ''; for (let i = 0; i < 12 && !d; i++) { const x = addDays(hoje(), i); if (feriadoSemResposta(x)) d = x; } if (!d) return '';
  const n = S.ags.filter(a => a.data === d && a.status !== 'cancelado').length;
  return `<div class="card fer-p"><div><b>${feriado(d)}, ${DOW[parseYmd(d).getDay()].toLowerCase()} ${pad(parseYmd(d).getDate())}/${pad(parseYmd(d).getMonth() + 1)}: a barbearia abre?</b><small>${n ? `Já tem ${n} ${n > 1 ? 'horários marcados' : 'horário marcado'} nesse dia. ` : ''}Até responder, a ${esc(nomeZap())} não marca nesse dia.</small></div><div class="fer-b"><button class="btn" data-act="ferNao" data-d="${d}">Não abre</button><button class="btn primary" data-act="ferSim" data-d="${d}">Abre</button></div></div>`;
}
ACT.ferSim = async el => { el.disabled = true; await DB.saveBar({ feriadoAbre: [...new Set([...(S.bar.feriadoAbre || []), el.dataset.d])] }); toast('Anotado: abre nesse dia', 'ok'); render(); };
ACT.ferNao = async el => { const n = S.ags.filter(a => a.data === el.dataset.d && a.status !== 'cancelado').length; el.disabled = true; await DB.saveBar({ folgas: [...new Set([...(S.bar.folgas || []), el.dataset.d])] }); toast(n ? `Dia fechado. Avise quem já marcou (${n})` : 'Dia fechado: ninguém marca mais', n ? 'aviso' : 'ok'); render(); };
const diasZap = () => { const out = []; for (let i = 0; out.length < 4 && i < 10; i++) { const d = addDays(hoje(), i); if (horarioDoDia(S.bar, d).aberto && !feriadoSemResposta(d)) out.push(d); } return out; };
// "semana que vem": os dias da próxima semana, de segunda a sábado
function diasSemanaQueVem() { let d = addDays(hoje(), 1); while (parseYmd(d).getDay() !== 1) d = addDays(d, 1); return Array.from({ length: 7 }, (_, i) => addDays(d, i)).filter(x => horarioDoDia(S.bar, x).aberto && !feriadoSemResposta(x)); }
const rotDia = d => d === hoje() ? 'Hoje' : d === addDays(hoje(), 1) ? 'Amanhã' : `${DOW[parseYmd(d).getDay()]} ${parseYmd(d).getDate()}`;

async function livresZap(data, dur, bid) {
  if (feriadoSemResposta(data)) return [];
  const bs = bid && bid !== 'qualquer' ? [bid] : ativosB().map(b => b.id);
  const mapa = {};
  for (const b of bs) for (const h of horariosLivres(S.bar, data, dur, await ocupadasDe(data, b), { antecedenciaMin: 20 })) if (!mapa[h]) mapa[h] = b;
  return Object.keys(mapa).sort().map(h => ({ h, b: mapa[h] }));
}

// ---- opções que ajudam o cliente a escolher (viram botões/lista no WhatsApp)
function servOpcoes(resto = false) {
  const n = {}; S.ags.forEach(a => (a.servicos || []).forEach(x => { n[x.id] = (n[x.id] || 0) + 1; }));
  const ss = [...ativosS()].sort((a, b) => (n[b.id] || 0) - (n[a.id] || 0) || (+a.preco || 0) - (+b.preco || 0));
  const op = x => ({ t: x.nome, d: brl(x.preco) });
  if (ss.length <= 10) return ss.map(op);
  return resto ? ss.slice(9).slice(0, 10).map(op) : [...ss.slice(0, 9).map(op), { t: 'Outros serviços', d: `Mais ${ss.length - 9} opções` }];
}
async function barbOpcoes(dur, dia = '', per = '') {
  const out = [];
  for (const b of ativosB()) { let prox = ''; for (const d of dia ? [dia] : diasZap()) { const l = (await livresZap(d, dur, b.id)).filter(x => noPeriodo(x.h, per)); if (l.length) { prox = `${rotDia(d) === 'Hoje' ? 'hoje' : rotDia(d).toLowerCase()} às ${l[0].h}`; break; } } out.push({ t: curto(b.nome), d: prox ? `livre ${prox}` : 'sem horário livre' }); }
  out.push({ t: 'Tanto faz', d: '' });
  return out;
}
async function diaOpcoes() {
  const D = W.d, dur = +D.s?.duracao || 30, out = [];
  for (const d of D.semana ? diasSemanaQueVem() : diasZap()) { const n = (await livresZap(d, dur, D.b)).length; out.push({ t: rotDia(d), d: n ? `${n} livre${n > 1 ? 's' : ''}` : 'lotado' }); }
  return out;
}
function horaOpcoes(ls) {
  const passo = Math.max(1, Math.ceil(ls.length / 9)), mostra = ls.filter((_, i) => i % passo === 0).slice(0, 9);
  if (W.d) W.d.ultH = mostra.at(-1)?.h || '';
  const op = mostra.map(x => ({ t: x.h, d: W.d?.b === 'qualquer' ? `com ${curto(barb(x.b).nome)}` : '' }));
  if (ls.length > mostra.length) op.push({ t: 'Outros horários', d: `Tem ${ls.length} livres no dia` });
  return op;
}
// acha o serviço escrito do jeito do cliente ("corta o cabelo", "quero barba", "corte e barba")
function svNaFrase(t) {
  const pal = t.split(/[^a-z0-9]+/).filter(x => x.length >= 4);
  return [...ativosS()].sort((a, b) => b.nome.length - a.nome.length).find(s => {
    const ws = norm(s.nome).split(/[^a-z0-9]+/).filter(w => w.length >= 4);
    return ws.length && ws.every(w => pal.some(x => x.slice(0, 4) === w.slice(0, 4)));
  }) || null;
}
// ===================== Entender o cliente sem IA (vale sempre que a IA grátis está desligada, falhou ou chegou no limite) =====================
// Lê de cada mensagem: serviço, barbeiro, dia, período e hora — e guarda o que o cliente já disse (W.d), pra nunca perguntar de novo.
const PALAVRAS_VAZIAS = new Set('o a os as um uma de da do das dos e com pra para por em no na nos nas que eu meu minha me voce vc vcs tem ter quero queria gostaria fazer marcar agendar hoje amanha hj ai la aqui pode posso da dar mais so tambem ja'.split(' '));
const raiz = w => w.replace(/(ando|endo|ado|ada|ados|adas|ar|er|ir|es|s)$/, '').replace(/[aeo]$/, '');
function svDaFrase(x) {
  svDaFrase.opcoes = null;
  x = norm(x).replace(/\b(cabelo|corte) e (a |fazer a )?barba\b|\bbarba e (o |a )?(cabelo|corte)\b/g, 'corte e barba');
  const ws = new Set(norm(x).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !PALAVRAS_VAZIAS.has(w)).map(raiz));
  if (!ws.size) return null;
  let melhor = null, nota = 0;
  for (const s of ativosS()) {
    const ts = norm(s.nome).split(/[^a-z0-9]+/).filter(w => w.length >= 3 && w !== 'com').map(raiz); if (!ts.length) continue;
    const ok = ts.filter(t => ws.has(t)).length; if (ok < ts.length) continue; // todas as palavras do serviço precisam aparecer ("corte e barba" → Corte + Barba)
    const n = ok * 10 - ts.length; if (n > nota) { nota = n; melhor = s; }
  }
  if (!melhor) { const parc = ativosS().filter(s => norm(s.nome).split(/[^a-z0-9]+/).filter(w => w.length >= 3).map(raiz).some(t => ws.has(t))); if (parc.length === 1) melhor = parc[0]; else if (parc.length > 1 && parc.length <= 4) svDaFrase.opcoes = parc; }
  if (!melhor && !svDaFrase.opcoes) { // uma letra errada ("corti", "platinadu")
    const d1 = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1); };
    const pal = norm(x).split(/[^a-z]+/).filter(w => w.length >= 5), ac = ativosS().filter(s => { const t = norm(s.nome).split(/[^a-z]+/).filter(w => w.length >= 5); return t.length && t.length === norm(s.nome).split(/[^a-z]+/).filter(w => w.length >= 3).length && t.every(w => pal.some(q => d1(q, w))); }); if (ac.length === 1) melhor = ac[0];
  }
  if (!melhor && /\b(corte|cortar|corta|cortando|cabelo|degrade|disfarcado|maquina)\b/.test(norm(x))) melhor = ativosS().find(s => /^corte$/i.test(s.nome.trim())) || null;
  return melhor;
}
// "coloca barba também": junta com o serviço que já está escolhido
function somaServ(s, txt) {
  const x = norm(txt); if (!s || !/\b(tambem|junto|acrescent\w*|coloca|bota|inclui|adiciona|mais (a |uma? )?\w+)\b/.test(x)) return null;
  const c = svDaFrase(`${norm(s.nome)} ${x}`); if (c && c.id !== s.id && norm(c.nome).includes(norm(s.nome).split(' ')[0])) return c;
  const o = svDaFrase(x); return o && o.id !== s.id && !String(s.id).split('+').includes(o.id) ? svDe(`${s.id}+${o.id}`) : null;
}
// cliente com nome de barbeiro ("aqui é o Hugo, quero cortar com o Cássio"): o nome dele não é escolha. Vale primeiro quem vem depois de "com o", "pelo", "barbeiro"
const SOU = /(?:\b(?:aqui (?:quem fala )?(?:e|eh)|quem fala (?:e|eh|aqui e)|sou|me chamo|(?:meu )?nome:?(?: (?:e|eh|d[eoa]))?|n[oa] nome d[eoa]|(?:meu|minha|pro meu|pra minha) (?:filho|filha|irmao|irma|pai|sobrinho|neto|marido|esposo|amigo|primo))\s+(?:[oa] )?)$/;
const SEM = /\b(?:nao (?:quero|gosto|gostei|e|eh|seja)(?: (?:com|d[eo]|ser com|mais com))?|sem ser(?: com)?|menos(?: com)?|exceto|em vez d[eo]|no lugar d[eo])\s+(?:[oa] )?$/;
const COM = /\b(?:com|pel[oa]|barbeir[oa]:?|horarios? d[oe]|vagas? d[oe]|agenda d[oe]|cadeira d[oe]|prefiro|escolho|quero)\s+(?:[oa] )?[*_]*$/;
function barbNaFrase(x, soNome = false) {
  const achou = []; x = norm(x).replace(/[ \t]+/g, ' ');
  for (const v of ativosB()) for (const m of x.matchAll(new RegExp(`\\b${norm(curto(v.nome))}\\b`, 'g'))) {
    const a = x.slice(0, m.index), d = x.slice(m.index + m[0].length);
    if (SOU.test(a) || /^ (?:aqui|falando)\b/.test(d) && !COM.test(a) || SEM.test(a)) continue;
    achou.push({ id: v.id, com: COM.test(a), nao: /\bnao (?:com )?(?:[oa] )?$/.test(a) });
  }
  const pode = achou.some(a => !a.nao) ? achou.filter(a => !a.nao) : achou, certo = pode.find(a => a.com);
  return (certo || (soNome ? null : pode[0]))?.id || '';
}
// perguntou o nome e ele respondeu "Hugo": é o nome dele, a não ser que diga "com o Hugo"
const esperaNome = () => /(?:qual|so falta) (?:o |e o )?(?:seu |o )?(?:nome|sobrenome)|nome da outra pessoa|se chama\b|seu sobrenome|com quem (?:eu )?falo/.test(norm(W.ultBot || ''));
const barbDaFrase = x => { x = norm(x); if (/\b(tanto faz|qualquer|o primeiro|primeiro que|quem tiver|quem estiver|qualquer um)\b/.test(x)) return 'qualquer'; return barbNaFrase(x, esperaNome()); };
// "antes das 11", "depois das 16h", "entre 14 e 16": vira um período próprio (fx:ini-fim, em minutos)
function faixaDaFrase(x) {
  const H = '(\\d{1,2})(?:[:h](\\d{2})?)?(?:hrs?|horas?)?', v = (h, m) => toMin(horaLoja(`${pad(+h)}:${m || '00'}`));
  let m = x.match(new RegExp(`\\b(?:entre|das?)\\s+(?:as\\s+)?${H}\\s+(?:e|as|ate(?: as)?)\\s+(?:as\\s+)?${H}`)); if (m && +m[1] < 24 && +m[3] < 24) { const a = v(m[1], m[2]), b = v(m[3], m[4]); if (b > a) return `fx:${a}-${b}`; }
  m = x.match(new RegExp(`\\b(?:antes d[ae]s?|ate(?: as)?)\\s+${H}`)); if (m && +m[1] < 24) return `fx:0-${v(m[1], m[2]) - (/antes/.test(m[0]) ? 1 : 0)}`;
  m = x.match(new RegExp(`\\b(?:depois d[ae]s?|apos(?: as)?|a partir d[ae]s?)\\s+${H}`)); if (m && +m[1] < 24) return `fx:${v(m[1], m[2])}-1439`;
  return '';
}
const periodoDe = x => /\b(manha|cedo|cedinho)\b/.test(x) ? 'manha' : /\b(tarde|depois do almoco)\b/.test(x) ? 'tarde' : /\b(noite|final do dia|fim do dia)\b/.test(x) ? 'noite' : '';
const noPeriodo = (h, p) => { const m = toMin(h); if (String(p).startsWith('fx:')) { const [a, b] = p.slice(3).split('-').map(Number); return m >= a && m <= b; } return !p || (p === 'manha' ? m < 720 : p === 'tarde' ? m >= 720 && m < 1080 : m >= 1080); };
const nomePer = p => String(p || '').startsWith('fx:') ? (([a, b]) => a <= 0 ? (b % 5 ? `antes das ${toHM(b + 1)}` : `até ${toHM(b)}`) : b >= 1439 ? `a partir das ${toHM(a)}` : `entre ${toHM(a)} e ${toHM(b)}`)(p.slice(3).split('-').map(Number)) : ({ manha: 'de manhã', tarde: 'à tarde', noite: 'à noite' }[p] || '');
// "às 3" numa barbearia que abre às 8 é 15:00
function horaLoja(h) {
  if (!h) return ''; const m = toMin(h), hd = horarioDoDia(S.bar, hoje()), ini = toMin(hd.ini || '08:00') || 480;
  return m < ini && m >= 60 && m + 720 <= 1380 ? toHM(m + 720) : h;
}
const AGORA_PER = /\bagora (a|de|da|na|pela|pra|para a) (manha|tarde|noite)\b/; // "agora à tarde" = hoje à tarde
function slotsDaFrase(txt) {
  let x = norm(horaFalada(String(txt || ''))).replace(/\bhj\b/g, 'hoje').replace(/\b(amnh|amanh|amanhaa+|amaha|amnha)\b/g, 'amanha').replace(/\btard[ei]+\b/g, 'tarde').replace(/\bmanhan\b/g, 'manha').replace(/^\s*(\d{2})(\d{2})\s*$/, '$1:$2');
  const o = {}; const s = svDaFrase(x); if (s) o.s = s; const b = barbDaFrase(x); if (b) o.b = b;
  const d = dataIA(x) || (AGORA_PER.test(x) ? hoje() : ''); if (d) o.data = d; const p = periodoDe(x.replace(/\b(bom dia|boa tarde|boa noite)\b/g, ' ')); if (p) o.per = p;
  const fxa = faixaDaFrase(x); if (fxa) { o.per = fxa; return o; }
  if (/mais (cedo|tarde)/.test(x) && (o.per === 'manha' && !/\bmanha\b/.test(x) || o.per === 'tarde' && !/(a|de|da) tarde/.test(x))) delete o.per;
  const semData = x.replace(/\bdia\s+\d{1,2}\b|\d{1,2}\s*\/\s*\d{1,2}(\s*\/\s*\d{2,4})?|\d{1,2}\s*de\s*[a-z]+/g, ' ');
  if (/\d/.test(semData) && !/\d+\s*(min|minutos|reais|r\$|pessoas|anos|kg)\b/.test(semData)) { const h = horaLoja(horaIA(semData)); if (h && toMin(h) >= 360 && toMin(h) <= 1380) o.hora = h; }
  else if (/\bmeio[ -]?dia\b/.test(x)) o.hora = '12:00';
  return o;
}
// horários seguidos viram faixa ("das 09:00 às 12:30"); hora solta fica sozinha (Hangel, 23/12)
function faixasHoras(ls) {
  const iv = intervalo(S.bar), g = []; for (const { h } of ls) { const u = g.at(-1); if (u && toMin(h) - toMin(u.at(-1)) <= iv) u.push(h); else g.push([h]); }
  return g.flatMap(x => x.length > 2 ? [`das *${x[0]}* às *${x.at(-1)}*`] : x.map(h => `*${h}*`));
}
function textoHoras(ls, D) {
  const com = D.b && D.b !== 'qualquer' ? ` com o ${curto(barb(D.b).nome)}` : '', f = faixasHoras(ls), fx = f.filter(x => x.startsWith('das')), so = f.filter(x => !x.startsWith('das'));
  const linhas = [...fx.map(x => x[0].toUpperCase() + x.slice(1)), ...(so.length ? [`${fx.length ? 'E também às ' : 'Às '}${listaE(so)}`] : [])];
  return `${rotDia(D.data)}${D.per ? ' ' + nomePer(D.per) : ''}${com} está livre:\n\n${linhas.join('\n')}\n\nQue horas fica melhor pra você?`;
}
// sobrou pouco horário: diz por quê e já oferece o outro barbeiro no mesmo dia e o próximo dia com vaga
const POUCO = 3, tempoTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hora${m >= 120 ? 's' : ''}${m % 60 ? ` e ${m % 60} min` : ''}`;
async function listaHoras(ls, D) {
  D.alt = null; if (ls.length > POUCO) return textoHoras(ls, D);
  const dur = +D.s?.duracao || 30, hs = l => listaE(l.map(x => `*${x.h}*`)), fx = l => listaE(faixasHoras(l)), um = D.b && D.b !== 'qualquer', com = um ? ` com o ${curto(barb(D.b).nome)}` : '', per = D.per ? ` ${nomePer(D.per)}` : '';
  const tudo = D.per ? (await livresZap(D.data, dur, D.b)).filter(x => !noPeriodo(x.h, D.per)) : [], out = [];
  if (tudo.length) out.push(`Nos outros períodos: ${fx(tudo)}`);
  if (um) for (const b of ativosB().filter(x => x.id !== D.b)) { const l = (await livresZap(D.data, dur, b.id)).filter(x => noPeriodo(x.h, D.per)); if (l.length) { D.alt ||= { data: D.data, b: b.id, hs: l.map(x => x.h) }; out.push(`${rotDia(D.data)} com o ${curto(b.nome)}: ${fx(l)}`); } }
  let n = 0; for (const d of diasZap().filter(x => x > D.data)) { const l = (await livresZap(d, dur, D.b)).filter(x => noPeriodo(x.h, D.per)); if (l.length > 1) { out.push(`${rotDia(d)}${com}: ${fx(l)}`); if (++n >= 1) break; } }
  const pq = dur >= 60 ? `${D.s.nome} leva ${tempoTxt(dur)}, então ` : '', so = ls.length === 1 ? `só tenho *${ls[0].h}*` : `só tenho ${hs(ls)}`;
  const ini = `${pq}${pq ? rotDia(D.data).toLowerCase() : rotDia(D.data)}${per}${com} ${so}.`;
  return `${ini}${out.length ? `\n\nTambém tem:\n${out.join('\n')}` : ''}\n\n${out.length ? 'Qual fica melhor pra você?' : 'Pode ser?'}`;
}
// ---- HORÁRIO PRIMEIRO (Hugo, 23/12): pediu horário, recebe horário na hora, por barbeiro; serviço e barbeiro se perguntam junto
const PEDE_HORA = /\bhorarios?\b|\bvagas?\b|disponive|\blivres?\b|encaix|que horas (tem|voce|vc|da)|\btem (pra |para )?(hoje|amanha|segunda|terca|quarta|quinta|sexta|sabado)/;
async function vagas(D) {
  const base = +ativosS().find(x => /^corte$/i.test(x.nome.trim()))?.duracao || 30, dur = +D.s?.duracao || base, bs = D.b && D.b !== 'qualquer' ? [barb(D.b)] : ativosB();
  const doDia = async (d, per) => { const o = []; for (const b of bs) o.push({ b, l: (await livresZap(d, dur, b.id)).filter(x => noPeriodo(x.h, per)) }); return o; };
  const pedido = D.data; let dia = pedido || diasZap()[0], per = D.per, g = dia ? await doDia(dia, per) : [], antes = '';
  if (!g.some(x => x.l.length)) { // sem vaga: vai pro próximo dia que tem
    const d0 = dia, p0 = per; let achou = false;
    if (per) { const g2 = await doDia(dia, ''); if (g2.some(x => x.l.length)) { antes = `${rotDia(d0)} ${nomePer(p0)} já lotou. `; g = g2; per = ''; achou = true; } }
    for (const d of achou ? [] : diasZap().filter(x => !dia || x > dia)) { const g2 = await doDia(d, ''); if (g2.some(x => x.l.length)) { if (d0) antes = `${semVagaTxt(d0, D.b)}. `; dia = d; g = g2; per = ''; achou = true; break; } }
    if (!achou) return null;
  }
  D.data = dia; D.per = per; D.viu = { data: dia, dur, b: D.b || '', per: per || '' };
  const linhas = g.map(x => `*${curto(x.b.nome)}*: ${x.l.length ? listaE(faixasHoras(x.l)) : folgaDia(x.b.id, dia) ? 'não atende' : 'lotado'}`);
  return `${antes}${antes ? rotDia(dia) + ' tem' : `${rotDia(dia)}${per ? ' ' + nomePer(per) : ''} tem horário`}${D.s ? ` pra ${D.s.nome} (${brl(D.s.preco)})` : ''}:\n\n${linhas.join('\n')}`;
}
// tabela de serviços só uma vez por conversa; depois, a pergunta curta
const perguntaServ = (ini = 'Qual serviço você quer?') => W.jaListou ? { t: `${ini} Ex.: ${servOpcoes().slice(0, 3).map(x => x.t).join(', ')}.` } : { t: ini, bt: servOpcoes(), titulo: 'Ver serviços' };
// próximo passo da marcação com o que já se sabe (serviço → barbeiro → dia → horário → nome → confirmar)
async function seguirMarcacao(D, frase = '') {
  if (!D.s) { W.etapa = 'servico'; const op = svDaFrase.opcoes; if (op) return [{ t: `${frase}Temos ${listaE(op.map(s => `*${s.nome}* (${brl(s.preco)})`))}. Qual deles?`, bt: op.map(s => ({ t: s.nome, d: brl(s.preco) })), titulo: 'Ver serviços' }];
    const ja = [D.data ? rotDia(D.data).toLowerCase() : '', D.hora ? `às ${D.hora}` : nomePer(D.per), D.b && D.b !== 'qualquer' ? `com o ${curto(barb(D.b).nome)}` : ''].filter(Boolean).join(' ');
    // pediu horário (ou disse o dia): mostra os horários agora e pergunta o serviço junto
    if (!D.hora && !D.semana && (D.data || D.per || D.b || PEDE_HORA.test(W.frase || '')) && !feriadoSemResposta(D.data || hoje()) && (!D.data || horarioDoDia(S.bar, D.data).aberto)) {
      const v = D.viu && D.viu.data === D.data && D.viu.b === (D.b || '') && D.viu.per === (D.per || '') && !PEDE_HORA.test(W.frase || '') ? '' : await vagas(D);
      if (v) return [{ t: `${frase}${v}\n\nQual serviço e que horas você quer?` }];
      if (v === '') return [perguntaServ(`${frase}Certo. Qual serviço você quer?`)];
    }
    return [perguntaServ(`${frase}${ja && D.hora ? `Certo, ${ja}. Qual serviço você quer?` : 'Qual serviço você quer?'}`)]; }
  if (!D.b && D.hora) D.b = 'qualquer'; // "encaixa 16h?": procura com quem estiver livre nessa hora
  if (!D.b && D.cedo) D.b = 'qualquer';
  if (!D.b && ativosB().length > 1 && !D.pedeB && !D.semana && !D.pedeDia && !feriadoSemResposta(D.data || hoje()) && (!D.data || horarioDoDia(S.bar, D.data).aberto)) {
    W.etapa = 'barbeiro';
    if (D.viu && D.viu.data === D.data && D.viu.dur >= (+D.s.duracao || 30) && D.viu.per === (D.per || '') && !PEDE_HORA.test(W.frase || '')) return [{ t: `${frase}*${D.s.nome}* (${brl(D.s.preco)}). Que horas e com quem: ${ativosB().map(b => curto(b.nome)).join(' ou ')}?` }];
    const v = await vagas(D); if (v) return [{ t: `${frase}${v}\n\nQue horas e com quem você prefere?${D.dito ? '' : ' Se quiser outro dia, é só dizer.'}` }];
  }
  if (!D.b) { D.pedeB = false; if (ativosB().length === 1) D.b = ativosB()[0].id; else { W.etapa = 'barbeiro'; return [{ t: `${frase}*${D.s.nome}* (${brl(D.s.preco)}). Com quem você prefere?`, bt: await barbOpcoes(+D.s.duracao || 30, D.data, D.per), titulo: 'Escolher barbeiro' }]; } }
  const dur = +D.s.duracao || 30, com = D.b !== 'qualquer' ? ` com o ${curto(barb(D.b).nome)}` : '';
  if (D.cedo) { D.cedo = false; D.hora = ''; for (const d of D.data ? [D.data] : diasZap()) { const l = (await livresZap(d, dur, D.b)).filter(x => noPeriodo(x.h, D.per)); if (l.length) { D.data = d; D.hora = l[0].h; break; } } }
  if (!D.data) { if (D.hora || D.per) D.data = horarioDoDia(S.bar, hoje()).aberto && (!D.hora || toMin(D.hora) > agoraMin()) ? hoje() : addDays(hoje(), 1); else if (!D.semana && !D.pedeDia && !D.remarcarId && D.b !== 'qualquer') { W.etapa = 'hora'; const v = await vagas(D); if (v) { D.ls = await livresZap(D.data, dur, D.b); return [{ t: `${frase}${v}\n\nQue horas fica melhor pra você? Se quiser outro dia, é só dizer.` }]; } D.data = ''; W.etapa = 'dia'; return [{ t: `${frase}Não achei horário livre${com} nos próximos dias. Quer tentar com outro barbeiro?` }]; } else { D.pedeDia = false; W.etapa = 'dia'; return [{ t: `${frase}Pra qual dia?`, bt: await diaOpcoes(), titulo: 'Escolher dia' }]; } }
  if (feriadoSemResposta(D.data)) { const d0 = D.data; D.data = ''; D.hora = ''; W.etapa = 'dia'; if (W.real) W.aviso = `Quer marcar ${rotDia(d0)} (${feriado(d0)}): responda se abre no aviso da Agenda`; return [{ t: `${rotDia(d0)} é ${feriado(d0)} e ainda não sei se vamos abrir. Quer outro dia?`, bt: await diaOpcoes(), titulo: 'Escolher dia' }]; }
  if (!horarioDoDia(S.bar, D.data).aberto) { const d0 = D.data; D.data = ''; W.etapa = 'dia'; return [{ t: `${rotDia(d0)} a barbearia não abre. Quer outro dia?`, bt: await diaOpcoes(), titulo: 'Escolher dia' }]; }
  let ls = (await livresZap(D.data, dur, D.b)).filter(x => noPeriodo(x.h, D.per));
  if (D.hora) {
    if (D.alt && D.alt.data === D.data && D.alt.b !== D.b && D.alt.hs.includes(D.hora) && !(await livresZap(D.data, dur, D.b)).some(x => x.h === D.hora)) { D.b = D.alt.b; ls = await livresZap(D.data, dur, D.b); } // escolheu a hora do outro barbeiro que ela ofereceu
    const ok = ls.find(x => x.h === D.hora) || (await livresZap(D.data, dur, D.b)).find(x => x.h === D.hora);
    if (ok) { D.hora = ok.h; D.bReal = ok.b; return pedeNomeOuConfirma(D); }
    D.ultPed = D.hora; const r = { servicoId: D.s.id, barbeiroId: D.b, data: D.data, hora: D.hora, nome: D.nome, ...(D.remarcarId ? { remarcarId: D.remarcarId } : {}) }, msg = await semVagaZap(r, D.s, D.data, D.hora, D.b);
    if (r.barbeiroId !== D.b) { D.b = r.barbeiroId; D.oferta = D.hora; } // ofereceu outro barbeiro na mesma hora: "pode ser" confirma
    if (r.remarcarId && !D.remarcarId) D.jaTem = r.remarcarId;
    D.hora = ''; D.ls = (await livresZap(D.data, dur, D.b)); W.etapa = 'hora'; return [{ t: frase + msg }];
  }
  if (!ls.length) { const dPed = D.data; // lotou no dia (ou no período): procura o próximo dia com horário
    for (const d of diasZap().filter(x => x > D.data)) { const l2 = (await livresZap(d, dur, D.b)).filter(x => noPeriodo(x.h, D.per)); if (l2.length) {
      const v = l2.slice(0, 5).map(x => `*${x.h}*`); D.data = d; D.ls = l2; W.etapa = 'hora';
      return [{ t: `${frase}${folgaDia(D.b, dPed) ? semVagaTxt(dPed, D.b) : `${D.per ? 'Nesse período' : 'Esse dia'} já lotou${com}`}. ${rotDia(d)} ${nomePer(D.per)} tenho ${listaE(v)}. Qual prefere?` }]; } }
    W.etapa = 'dia'; return [{ t: `${frase}Não achei horário livre${com} nos próximos dias. Quer tentar com outro barbeiro?`, bt: await barbOpcoes(dur), titulo: 'Escolher barbeiro' }];
  }
  D.ls = ls; W.etapa = 'hora';
  zLog(`Consultou a agenda: <b>${ls.length} horários livres</b> ${rotDia(D.data).toLowerCase()}${esc(com)}.`);
  const kL = `${D.s.id}|${D.data}|${D.b}|${D.per || ''}`; if (D.viuL === kL && !frase && !PEDE_HORA.test(W.frase || '')) return [{ t: `Certo, ${rotDia(D.data).toLowerCase()}${com}. Que horas fica melhor pra você?` }]; // esse dia ela acabou de mostrar
  D.viuL = kL; return [{ t: frase + await listaHoras(ls, D) }];
}
// nome do perfil do WhatsApp, só quando é nome de gente ("Breno", "João Silva"); empresa, apelido e emoji não valem
function nomePerfil() {
  const n = String(W.real?.nome || '').replace(/[^\p{L}\s'.]/gu, ' ').replace(/\s+/g, ' ').trim(), ws = n.split(' ');
  if (!n || n === 'Cliente' || ws.length > 5 || ws[0].length < 3 || !/[aeiou]/.test(norm(ws[0])) || /\b(barbearia|loja|store|cell|vendas|oficial|ltda|delivery|bar|lanches|pizza\w*|moto\w*|auto|som|gas|deus|jesus|amor|vida|familia|princesa|rei|mae|pai|grupo|dono|cliente|studio|salao|moda|construc\w*|marmor\w*)\b/.test(norm(n))) return '';
  return ws.slice(0, 3).map(w => w.length > 2 ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join(' ');
}
const nomeCli = () => (W.real?.cliNome || nomePerfil() || '').trim();
// "é pro meu filho Pedro", "no nome de Ana", "meu nome é João"
function nomeDaFrase(t) {
  const m = String(t || '').match(/(?:meu nome (?:é|e)|me chamo|(?:no|em) nome d[eoa]|,?\s*nome:?(?: é| e| de)?|(?:meu|minha) (?:filho|filha|irmão|irmao|irmã|irma|pai|sobrinho|neto|marido|esposo|amigo|primo))\s+([\p{L}']{3,}(?:\s+(?!amanh|hoje|às|as|com|de|do|da|no|na|para|pra|dia)[\p{L}']{2,}){0,2})/iu);
  if (!m || /^(esse|este|isso|amanh|hoje|tamb|quer|pode|aqui|dele|dela|que|vai|cort)/i.test(m[1])) return '';
  return m[1].replace(/(^|\s)(\S)/g, (x, a, b) => a + b.toUpperCase());
}
const NAO_CONFIRMOU = 'Sem problema, não marquei. Quer outro horário, outro dia ou outro barbeiro?';
const MAIS_CEDO = /(o|qual|horario|vaga) (e o )?mais cedo|primeir[oa] (horario|vaga)|(o )?quanto antes|mais rapido possivel/;
const PEDE_OUTRA = /mais tarde|mais cedo|outr[oa]s? hor|tem outro|tem mais|mais hor|depois (das|disso)|antes (das|disso)|(quais|que|ver|mostra|manda|me diz|cade) .{0,14}horario|^horarios?\W*$/;
async function outrasHoras(D, t) {
  const ls = (await livresZap(D.data, +D.s?.duracao || 30, D.b)), ref = D.ultPed && toMin(D.ultPed);
  let l = ls.filter(x => noPeriodo(x.h, D.per));
  if (String(D.per).startsWith('fx:')) ; else if (/mais tarde|depois/.test(t)) l = ls.filter(x => ref ? toMin(x.h) > ref : toMin(x.h) >= 900); else if (/mais cedo|antes/.test(t)) l = ls.filter(x => ref ? toMin(x.h) < ref : toMin(x.h) < 720);
  else if (/outr|mais/.test(t)) { D.per = ''; l = ls; }
  if (!l.length) { l = ls; if (!l.length) return seguirMarcacao({ ...D, hora: '' }); D.ls = l; return [{ t: `${/cedo|antes/.test(t) ? 'Mais cedo' : 'Mais tarde'} não tenho nesse dia. ${await listaHoras(l, D)}` }]; }
  D.ls = l; W.etapa = 'hora'; return [{ t: await listaHoras(l, D) }];
}
function pedeNomeOuConfirma(D) {
  if (!D.nome && !D.outra) D.nome = nomeCli();
  const quem = curto(barb(D.bReal).nome), dia = rotDia(D.data);
  const livre = D.b === 'qualquer' ? `${dia} às *${D.hora}* quem está livre é o ${quem}.` : `${dia} às *${D.hora}* com o ${quem} está livre.`;
  if (!D.nome) { W.etapa = 'nome'; return [{ t: `${livre} ${D.outra ? 'Qual o nome da outra pessoa?' : 'Qual seu nome?'}` }]; }
  const velho = D.remarcarId && S.ags.find(x => x.id === D.remarcarId);
  W.etapa = 'confirma'; return [{ t: `${prim(D.nome)}, confirma${velho ? ' a mudança' : ''}?\n\n${linhasAg(D.s, D.bReal, D.data, D.hora)}${velho ? `\n\nNo lugar de ${rotDia(velho.data).toLowerCase()} às ${velho.hora}.` : ''}` }];
}
// "o Hugo tá aí?": cortando, livre, saiu ou não trabalha hoje
function presencaBarb(bid) {
  const b = barb(bid), P = planoBalcao(), pb = P.barb[bid], hj = horarioDoDia(S.bar, hoje());
  if (!hj.aberto) return `Hoje a barbearia não abre. Quer marcar com o ${curto(b.nome)} pra outro dia?`;
  const ag = agoraMin(); if (ag < toMin(hj.ini)) return `A barbearia abre hoje às *${hj.ini}*. Quer marcar com o ${curto(b.nome)}?`;
  if (ag >= toMin(hj.fim)) return `Hoje a barbearia já fechou (funciona até *${hj.fim}*). Quer marcar com o ${curto(b.nome)} pra outro dia?`;
  if (!pb) return `O ${curto(b.nome)} não está atendendo hoje. Quer marcar com outro barbeiro?`;
  if (folgaDia(bid, hoje())) return `Hoje o ${curto(b.nome)} não atende. Quer marcar com ele pra outro dia, ou hoje com outro barbeiro?`;
  if (pb.fora) return `O ${curto(b.nome)} saiu agora e volta por volta das *${pb.fora.fim}*. Quer marcar um horário com ele?`;
  if (pb.atual) return `O ${curto(b.nome)} está atendendo agora e fica livre por volta das *${toHM(Math.max(pb.livre, pb.ultimaFila || 0))}*. Quer marcar ou entrar na fila?`;
  return `O ${curto(b.nome)} não está com cliente agora. Quer marcar um horário ou entrar na fila?`;
}
// quando cada barbeiro pega quem entrar na fila agora (nunca antes de agora)
function livresFila() {
  const P = planoBalcao(), res = [];
  for (const b of ativosB()) { const pb = P.barb[b.id]; if (!pb) continue; let x = Math.max(P.agora, pb.livre || 0, pb.ultimaFila || 0);
    for (const bl of pb.blocos.slice().sort((p, q) => p.ini - q.ini)) { if (bl.fim <= x) continue; if (x + 30 <= bl.ini) break; x = Math.max(x, bl.fim); } res.push({ b, x }); }
  return res.sort((p, q) => p.x - q.x);
}
const naFilaDoTel = () => { const tl = W.real?.tel ? telLimpo(W.real.tel) : ''; return tl ? filaHoje().find(f => f.tel && mesmoTel(telLimpo(f.tel), tl) && ['esperando', 'chamado'].includes(f.status)) : null; };
async function poeNaFila(nome) {
  if (ehResumo(W.ultBot || '') && !/\bfila\b/.test(norm(W.fala || ''))) return [{ t: 'Só pra eu não errar: quer esse horário marcado ou entrar na fila de agora?' }]; // disse sim pro horário: nunca vira fila
  const ja = naFilaDoTel(), quer = W.d?.filaB; W.etapa = 'inicio';
  if (ja) { // já está: diz a posição, não entra de novo
    const P = planoBalcao(), l = P.fila.filter(f => f.barbeiroId === ja.barbeiroId), n = l.findIndex(x => x.f.id === ja.id) + 1, bl = (P.barb[ja.barbeiroId]?.blocos || []).find(x => x.tipo === 'fila' && x.ref.id === ja.id);
    W.ia = null; W.d = { linkOfer: true };
    return [{ t: `Você já está na fila${n ? `: é o *${n}º* com ${curto(barb(ja.barbeiroId).nome)}` : ''}.${bl ? ` Sua vez deve ser por volta das *${toHM(Math.max(bl.ini, P.agora))}*.` : ''} Te aviso aqui quando estiver chegando.` }];
  }
  const L = livresFila(); W.fila = (quer && quer !== 'qualquer' && L.find(x => x.b.id === quer)) || L[0];
  if (!W.fila) { W.ia = null; W.d = { linkOfer: true }; return [{ t: 'Agora a barbearia está fechada. Quer marcar pra outro dia?' }]; }
  const pos = await zFila(nome); W.ia = null; W.d = { linkOfer: true };
  return [{ t: `Pronto, ${prim(nome)}! Você é o *${pos.n}º da fila* com ${curto(barb(pos.bid).nome)}. Sua vez deve ser por volta das *${toHM(pos.t)}*. Te aviso aqui quando sua vez estiver chegando.` }];
}
function filaAgora() {
    if (!horarioDoDia(S.bar, hoje()).aberto) return [{ t: 'Hoje a barbearia não abre. Quer marcar pra outro dia?' }];
    const P = planoBalcao(), res = livresFila();
    if (!res.length) return [{ t: 'Agora a barbearia está fechada. Quer marcar pra outro dia?' }];
    W.fila = res[0];
    zLog(`Olhou o Balcão: <b>${P.fila.length} na fila</b>. ${res.map(r => `${esc(curto(r.b.nome))} livre ~${toHM(r.x)}`).join(' · ')}.`);
    const pronto = res[0].x - P.agora <= 10; if (W.d) W.d.ofFila = true;
    return [{ t: `${pronto ? `Agora está tranquilo. Com o ${curto(res[0].b.nome)} dá pra cortar já.` : `Agora tem ${P.fila.length ? `${P.fila.length} ${P.fila.length > 1 ? 'pessoas' : 'pessoa'} na fila` : 'movimento'}.`}\n${res.map(r => `${curto(r.b.nome)}: livre por volta das *${toHM(r.x)}*`).join('\n')}\n\nQuer que eu te coloque na fila?` }];
}
// o que a Bia promete depois de marcar: só diz "te aviso 1 hora antes" quando esse lembrete vai mesmo sair
// (assistente ligada, horário a partir das 9h por causa do horário de avisos do anti-ban, e marcado com mais de 1 hora de antecedência)
function fimMarcado(data, hora) {
  const falta = (new Date(`${data}T${hora}:00`).getTime() - Date.now()) / 60e3;
  const lembra = assistenteLigada() && falta >= 70 && toMin(hora) >= 540;
  return `${lembra ? 'Te aviso 1 hora antes. ' : ''}Tolerância de ${TOLERANCIA} min.`;
}
// cliente com mais de um horário: só escolhe sozinho se a mensagem diz qual (dia ou hora); senão pergunta
const rotAgCli = a => `${rotDia(a.data)} ${a.hora}`;
function qualDosMeus(meus, txt, forte = false) {
  if (meus.length === 1 && !forte) return meus[0];
  const sl = slotsDaFrase(txt), c = meus.filter(a => (!sl.data || a.data === sl.data) && (!sl.hora || a.hora === sl.hora));
  return (sl.data || sl.hora) && c.length === 1 ? c[0] : null;
}
async function zResponde(txt) {
  const t = norm(txt).replace(/(.)\1{2,}/g, '$1').trim(), D = W.d;
  // ---- vale em qualquer momento
  if (new RegExp(`\\b(atendente|humano|pessoa de verdade|falar com alguem|reclama|reclamacao|${norm(prim(atendCurto ? atendCurto() : 'breno'))})\\b`).test(t)) {
    W.etapa = 'humano';
    zLog(`<b>Chamou um atendente</b>: apareceu a notificação no app e a conversa está em "Conversas". A assistente parou de responder este cliente.`, 'amb');
    if (W.real) W.handoff = 'O cliente pediu pra falar com uma pessoa'; else setTimeout(zHandoff, 900);
    return [{ t: 'Claro! Já chamei o atendente, ele te responde aqui em instantes.' }];
  }
  if (W.etapa === 'humano') return [{ t: '(A assistente está pausada nesta conversa: um atendente assumiu. Toque em Recomeçar para testar de novo.)' }];
  if (/^\[(audio|video)\]$/.test(t)) { if (W.real) W.aviso = `Mandou um ${t.slice(1, -1) === 'audio' ? 'áudio' : 'vídeo'}: ouça e responda`; return [{ t: t === '[audio]' ? 'Não consegui ouvir seu áudio. Pode escrever, por favor? Já avisei a equipe também.' : 'Recebi seu vídeo. Já avisei a equipe. Se for pra marcar horário, me diz o dia e a hora.' }]; }
  if (/^\[(foto|figurinha|arquivo|contato|localizacao)\]$/.test(t)) { if (W.real) W.aviso = 'Mandou ' + t.slice(1, -1) + ' no WhatsApp'; return [{ t: 'Recebi. O atendente vai ver e te responde. Se for pra marcar horário, me diz o dia e a hora.' }]; }
  if (/^(cancela|cancelar|desisto|deixa pra la|esquece|nao quero mais|depois eu vejo)\b/.test(t) && W.etapa !== 'inicio' && !D.cancelarId) { W.etapa = 'inicio'; W.d = { linkOfer: true }; return [{ t: 'Sem problema. Se precisar, é só chamar.' }]; }

  if (D.jaTem) {
    const a = S.ags.find(x => x.id === D.jaTem), ped = D.ultPed; D.jaTem = '';
    if (a && /\b(mante\w*|deixa|esse mesmo|fica|nao)\b/.test(t) && !/\btroc/.test(t)) { W.etapa = 'inicio'; W.d = { linkOfer: true }; return [{ t: `Certo, seu horário continua marcado: ${diaZap(a.data)} às *${a.hora}*.` }]; }
    if (a && /\b(troc\w*|muda\w*)\b/.test(t)) { D.remarcarId = a.id; D.hora = D.b === a.barbeiroId ? '' : ped || ''; return seguirMarcacao(D, D.hora ? '' : `Certo, vamos mudar o das ${a.hora}. `); }
  }
  if (/\b(horrivel|pessim\w*|torto|nao gostei|ficou (ruim|feio|mal|errado)|decepcion\w*|insatisfeit\w*|quero (reclamar|meu dinheiro))\b/.test(t)) { W.etapa = 'humano'; if (W.real) W.handoff = 'Reclamação: ' + txt.slice(0, 120); return [{ t: 'Sinto muito por isso. Já chamei a equipe, alguém te responde aqui em instantes.' }]; }
  if (/\bfalar (com|c) (o |a |vc|voces)?\w+/.test(t)) { W.etapa = 'humano'; if (W.real) W.handoff = 'Quer falar com alguém: ' + txt.slice(0, 100); return [{ t: 'Claro! Já avisei a equipe, respondem aqui em instantes.' }]; }
  if (/\bdesconto|mais barato pra mim|faz por menos/.test(t)) { if (W.real) W.aviso = 'Pediu desconto: ' + txt.slice(0, 100); return [{ t: 'Isso é com a equipe. Já avisei e te respondem aqui.' }]; }
  if (/^(alguem|tem alguem|oi|ola)( por)? ?(ai)?\W*\?+$|^\?+$/.test(t) && !PASSOS.includes(W.etapa)) return [{ t: 'Estou aqui. Como posso ajudar?' }];
  if (/\blink\b/.test(t) && !/nao (abr|consegui|funcion|deu)/.test(t)) return [{ t: `Marque por aqui, leva 1 minuto:\n${await linkAgendaZap()}\n\nSe preferir, me diz o serviço, o dia e a hora que eu marco.` }];
  if (/\bo de sempre\b|\bmesmo de sempre\b/.test(t)) {
    const u = agsDoCliente().ult, k = u.map(a => `${(a.servicos || []).map(x => x.id).join('+')}|${a.barbeiroId}`), m = k.slice().sort((a, b) => k.filter(x => x === b).length - k.filter(x => x === a).length)[0];
    if (m) { const [sv, b] = m.split('|'), q = slotsDaFrase(txt); W.d = { linkOfer: true, s: svDe(sv), b: barb(b)?.ativo === false ? '' : b, data: q.data || '', hora: q.hora || '', per: q.per || '' }; if (W.d.s) return seguirMarcacao(W.d, `Certo, ${W.d.s.nome}${W.d.b ? ` com o ${curto(barb(b).nome)}` : ''}. `); }
    W.d = { linkOfer: true }; W.etapa = 'servico'; return [{ t: 'Ainda não tenho uma visita sua guardada aqui. Qual serviço?', bt: servOpcoes(), titulo: 'Ver serviços' }];
  }
  // ---- desmarcar / remarcar o horário que já tem
  const meus = agsDoCliente().prox;
  const naoVem = /\bnao (vou|vai|consigo|consegui|posso|poderei|da)\b.{0,14}\b(ir|comparecer|poder|dar|mais)\b|\bnao (posso|vou) (mais )?(hoje|amanha)|\bimprevisto\b/.test(t) && meus.length && !PASSOS.includes(W.etapa);
  if (D.cancelarId) {
    const a = meus.find(x => x.id === D.cancelarId); delete D.cancelarId;
    if (a && /\b(mud\w*|troc\w*|remarc\w*|outro dia|adia\w*)\b/.test(t)) { const q = slotsDaFrase(txt); W.d = { linkOfer: true, remarcarId: a.id, s: svDe((a.servicos || []).map(x => x.id).join('+')), b: a.barbeiroId, nome: a.clienteNome, data: q.data || '', hora: q.hora || '', per: q.per || '' }; return seguirMarcacao(W.d, 'Certo, vamos mudar. '); }
    if (a && /\b(desmarc\w*|cancel\w*)\b/.test(t) && !/\bnao\b/.test(t)) { await cancelaZap(a); W.etapa = 'inicio'; return [{ t: `Pronto, desmarquei seu horário de ${rotDia(a.data).toLowerCase()} às *${a.hora}*. Quando quiser marcar de novo, é só chamar.` }]; }
    if (a && ehConfirma(txt) && !/^(nao|não)\b/.test(t)) { await cancelaZap(a); W.etapa = 'inicio'; return [{ t: `Pronto, desmarquei seu horário de ${rotDia(a.data).toLowerCase()} às *${a.hora}*. Quando quiser marcar de novo, é só chamar.` }]; }
    if (a && /^(nao|não)\b/.test(t)) return [{ t: 'Certo, seu horário continua marcado.' }];
  }
  if (D.escolherPara && meus.length) {
    const a = meus.find(x => norm(rotAgCli(x)) === t) || qualDosMeus(meus, txt, true), para = D.escolherPara; delete D.escolherPara;
    if (a && para === 'desmarcar') { D.cancelarId = a.id; return [{ t: `Quer desmarcar ${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}, ${rotDia(a.data).toLowerCase()} às *${a.hora}*? Responda sim ou não.` }]; }
    if (a) { W.d = { linkOfer: true, remarcarId: a.id, s: svDe((a.servicos || []).map(x => x.id).join('+')), b: a.barbeiroId, nome: a.clienteNome }; return seguirMarcacao(W.d, `Certo, vamos mudar o de ${rotDia(a.data).toLowerCase()} às ${a.hora}. `); }
  }
  if (naoVem || /\b(desmarc|cancel)/.test(t) && !/\bnao\b/.test(t)) {
    if (!meus.length) return [{ t: 'Não achei horário marcado no seu número. Quer marcar um?' }];
    const a = qualDosMeus(meus, txt); if (!a) { D.escolherPara = 'desmarcar'; return [{ t: `Você tem ${meus.length} horários marcados. Qual quer desmarcar?`, bt: meus.slice(0, 10).map(rotAgCli), titulo: 'Ver horários' }]; }
    D.cancelarId = a.id; W.etapa = 'inicio';
    if (naoVem) return [{ t: `Sem problema. Quer desmarcar o de ${rotDia(a.data).toLowerCase()} às *${a.hora}* ou mudar pra outro dia?` }];
    return [{ t: `Quer desmarcar ${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}, ${rotDia(a.data).toLowerCase()} às *${a.hora}*? Responda sim ou não.` }];
  }
  if (/\b(remarc|muda (pra|para|o|meu)|mudar (o |meu )?horario|trocar (o |meu )?horario|mudar pra|passar pra outro|adiantar|adiar)/.test(t) && meus.length) {
    const a = qualDosMeus(meus, txt); if (!a) { D.escolherPara = 'remarcar'; return [{ t: `Você tem ${meus.length} horários marcados. Qual quer mudar?`, bt: meus.slice(0, 10).map(rotAgCli), titulo: 'Ver horários' }]; }
    const sl = slotsDaFrase(txt);
    W.d = { linkOfer: true, remarcarId: a.id, s: svDe((a.servicos || []).map(x => x.id).join('+')), b: a.barbeiroId, nome: a.clienteNome, ...('data' in sl ? { data: sl.data } : {}), ...(sl.hora ? { hora: sl.hora } : {}), ...(sl.per ? { per: sl.per } : {}) };
    return seguirMarcacao(W.d, `Claro, vamos mudar o de ${rotDia(a.data).toLowerCase()} às ${a.hora}. `);
  }
  // ---- atraso: avisa a equipe sem parar a assistente
  if (/\b(atras|to chegando|tou chegando|estou chegando|chego em|vou chegar|ja to indo|to indo|estou indo|a caminho)/.test(t)) {
    const a = meus.find(x => x.data === hoje()), min = (t.match(/(\d{1,2})\s*(min|minutos)/) || [])[1];
    if (W.real) W.aviso = `${min ? 'Vai atrasar ' + min + ' min' : 'Está a caminho'}${a ? ` (horário das ${a.hora})` : ''}`;
    return [{ t: `Tudo bem, já avisei a equipe.${a ? ` Seu horário é às *${a.hora}*.` : ''} ${a ? ` A tolerância é de ${TOLERANCIA} min${min && +min > TOLERANCIA ? ', então se passar disso pode ser que outro cliente entre antes' : ''}.` : ''}` }];
  }
  // ---- perguntas diretas
  if (/\b(onde fica|endereco|localizacao|localiza|como chego|como chegar|qual o lugar|fica onde)\b/.test(t)) {
    const end = S.bar.endereco || S.bar.cidade || '';
    if (!S.bar.endereco && W.real) W.aviso = 'Pediu a localização (endereço não está cadastrado nos Ajustes)';
    const mapa = mapaLink(S.bar, DB.bid);
    return [{ t: end || mapa ? `${end ? `Ficamos em ${end}.` : 'Ficamos aqui:'}${mapa ? '\n' + mapa : ''}` : 'Já peço pro atendente te mandar a localização.' }];
  }
  if (/fidelidade|\bselos?\b|cartaozinho/.test(t) && !/\b(marcar|agendar)/.test(t)) { const f = S.bar.fidelidade || {}, c = agsDoCliente().c; const mt = f.meta || 10; return f.ativo ? [{ t: `Completando ${mt} ${fidUnid(mt)}, você ganha: ${premioNome()}.${c ? ` Você já tem ${c.selos || 0} de ${mt}.` : ''}` }] : perguntaAoDono(txt); }
  if (/\b(abre|abrem|fecha|fecham|aberto|aberta|funciona|funcionam|horario de funcionamento|ate que horas|que horas voces)\b/.test(t) && !/\b(marcar|agendar|vaga|encaix)/.test(t)) {
    const d = dataIA(t.replace(/\bhj\b/, 'hoje')) || hoje(), h = horarioDoDia(S.bar, d); if (feriadoSemResposta(d)) return perguntaAoDono(`A barbearia abre ${rotDia(d).toLowerCase()}/${d.slice(5, 7)} (${feriado(d)})?`);
    return [{ t: h.aberto ? `${rotDia(d)} abrimos das *${h.ini}* às *${h.fim}*.` : `${rotDia(d)} a barbearia não abre.` }];
  }
  if (/\b(pix|cartao|credito|debito|dinheiro|forma de pagamento|formas de pagamento|parcel)/.test(t) && !/\b(marcar|agendar)/.test(t)) {
    const info = String(S.bar.assistente?.info || ''), linha = info.split(/[\n.]/).find(l => /pix|cart|dinheiro|pagamento/i.test(l));
    if (linha) return [{ t: linha.trim().replace(/[.!]*$/, '.') }];
    return perguntaAoDono(txt);
  }
  const sl = slotsDaFrase(txt); { const j2 = PASSOS.includes(W.etapa) && somaServ(D.s, txt); if (j2) sl.s = j2; }
  if (D.ofFila && (sl.hora || sl.data && sl.data !== hoje() || /\b(marc|agend)\w*/.test(t) && !/\bfila\b/.test(t))) delete D.ofFila; // respondeu pedindo horário, não a fila
  if (D.ofFila) { delete D.ofFila; if (sl.b) D.filaB = sl.b; if (ehConfirma(txt) && !/^nao\b/.test(t) || /coloca|entrar|quero/.test(t)) { if (sl.s) D.s = sl.s; W.etapa = 'filaServ'; return D.s ? zResponde(D.s.nome) : [{ t: 'Certo. Qual serviço?', bt: servOpcoes(), titulo: 'Ver serviços' }]; } if (/^nao\b/.test(t)) return [{ t: 'Sem problema. Se quiser marcar um horário, é só me dizer.' }]; }
  if (/\b(quanto tempo|demora|leva quanto|duracao)\b/.test(t) && sl.s) return [{ t: `${sl.s.nome} leva ${tempoTxt(+sl.s.duracao || 30)}.${PASSOS.includes(W.etapa) ? '' : ' Quer marcar?'}` }];
  if (/\bmais (barat|em conta)/.test(t)) { const l = ativosS().slice().sort((a, b) => a.preco - b.preco).slice(0, 3); return [{ t: `Os mais em conta:\n${l.map(x => `${x.nome}: *${brl(x.preco)}*`).join('\n')}` }]; }
  if (/\b(espera|fila|demora|tem gente|ta cheio|esta cheio|movimento)\b/.test(t) && !/\b(marc|agend)|coloca|entrar na fila|me poe/.test(t)) return filaAgora();
  if (/\b(preco|precos|valor|valores|tabela|custa|cobra|quanto (e|ta|fica|sai|custa))\b/.test(t) || /^quanto\b/.test(t) && !/tempo|demora/.test(t)) {
    const s = sl.s;
    if (s) { const jaMarcando = PASSOS.includes(W.etapa); if (!jaMarcando) { W.d = { ...D, s, linkOfer: true }; W.etapa = 'barbeiro'; } return [{ t: `*${s.nome}*: ${brl(s.preco)} (uns ${s.duracao} min).${jaMarcando ? '' : ' Quer marcar?'}` }]; }
    if (PASSOS.includes(W.etapa) && D.s) return [{ t: `*${D.s.nome}*: ${brl(D.s.preco)}.${W.etapa === 'confirma' ? ' Posso confirmar?' : ''}` }];
    if (svDaFrase.opcoes?.length) return [{ t: svDaFrase.opcoes.map(x => `${x.nome}: *${brl(x.preco)}*`).join('\n') }];
    return [{ t: `Nossos valores:\n${ativosS().map(s => `${s.nome}: *${brl(s.preco)}*`).join('\n')}` }];
  }
  if (sl.b && sl.b !== 'qualquer' && /\b(ta ai|esta ai|ta la|esta la|veio hoje|trabalha hoje|ta trabalhando|esta trabalhando|chegou|ta na barbearia|ta livre|esta livre)\b/.test(t)) return [{ t: presencaBarb(sl.b) }];
  if (/\b(faz|fazem|tem|trabalham com|voces sao)\b/.test(t) && sl.s && W.etapa === 'inicio' && !/horario|vaga/.test(t)) { W.d = { ...D, s: sl.s, linkOfer: true }; return seguirMarcacao(W.d, 'Fazemos sim. '); }
  if (/\b(perfume|arabe|lattafa|asad|khamrah|fragrancia)/.test(t)) {
    const ps = S.produtos.filter(p => p.vitrine && /perfume/i.test(p.categoria || '') && (p.estoque ?? 1) > 0);
    if (/quero|reserva|separa/.test(t)) { zLog('<b>Pedido de perfume</b> avisado pro atendente separar no balcão.', 'ok'); if (W.real) W.handoff = 'Pediu pra separar perfume: ' + txt; return [{ t: 'Pedi pro atendente separar pra você. Ele confirma aqui em instantes.' }]; }
    return [{ t: ps.length ? `Temos estes perfumes árabes:\n${ps.map(p => `${p.nome}: *${brl(p.preco)}*`).join('\n')}\n\nQuer que eu separe algum?` : 'No momento os perfumes estão em falta.' }];
  }

  // ---- etapas da marcação: o que o cliente respondeu vale pra pergunta feita, mas tudo que ele disser a mais também entra
  if (W.etapa === 'filaServ') {
    const s = sl.s || ativosS().find(x => norm(x.nome) === t);
    if (!s) return [{ t: svDaFrase.opcoes ? `Qual deles? ${listaE(svDaFrase.opcoes.map(x => `*${x.nome}*`))}` : 'Qual serviço?', bt: servOpcoes(), titulo: 'Ver serviços' }];
    D.s = s; if (nomeCli()) return poeNaFila(nomeCli());
    W.etapa = 'filaNome'; return [{ t: `*${s.nome}*. Qual seu nome?` }];
  }
  if (W.etapa === 'filaNome') {
    const nome = txt.trim().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
    return poeNaFila(nome);
  }
  if (W.etapa === 'nome' && !sl.s && !sl.hora && !sl.data) {
    { const nm = nomeDaFrase(txt); if (nm) { D.nome = nm; return pedeNomeOuConfirma(D); } }
    if (soObrigado(txt) || soSaudacao(txt) || ehConfirma(txt) || /^(nao|não|ok|blz|beleza|certo|isso|pode|show|top|\?)\b/.test(t) || t.split(' ').length > 5 || /\d/.test(t)) return [{ t: W.d?.outra ? 'Só falta o nome da outra pessoa.' : 'Só falta seu nome pra eu marcar. Como você se chama?' }];
    D.nome = txt.trim().replace(/^(meu nome e|meu nome é|sou o|sou a|e o|é o|aqui e o|aqui é o)\s+/i, '').replace(/[.!]+$/, '').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
    return pedeNomeOuConfirma(D);
  }
  if (W.etapa === 'confirma') {
    { const nm = nomeDaFrase(txt); if (nm) { D.nome = nm; return pedeNomeOuConfirma(D); } }
    const igual = ehConfirma(txt) && !/^nao\b|\?|\b(mudar|outro|outra|trocar)\b/.test(norm(txt)) && (!sl.hora || sl.hora === D.hora) && (!sl.data || sl.data === D.data) && (!sl.b || sl.b === D.bReal) && (!sl.s || sl.s.id === D.s.id) && (!sl.per || noPeriodo(D.hora, sl.per)); // repetiu o mesmo do resumo: é um sim
    if (!igual && (/\b(mudar|outro|outra|trocar)\b/.test(t) || sl.hora || sl.data)) { Object.assign(D, sl.data ? { data: sl.data } : {}, sl.hora ? { hora: sl.hora } : { hora: sl.b || (sl.data && !/\bhora/.test(t)) ? D.hora : '' }, sl.per ? { per: sl.per } : {}, sl.b ? { b: sl.b } : {}, sl.s ? { s: sl.s } : {}); return seguirMarcacao(D); }
    if (!igual && (sl.b || sl.s)) { Object.assign(D, sl.s ? { s: sl.s } : {}, sl.b ? { b: sl.b } : {}); return seguirMarcacao(D); }
    if (/^nao\b/.test(t)) { D.hora = ''; W.etapa = 'hora'; return [{ t: NAO_CONFIRMOU }]; }
    if (!ehConfirma(txt)) return [{ t: 'Posso confirmar esse horário? Responda sim ou não.' }];
    if (foraDoResumo(D)) return pedeNomeOuConfirma(D); // mudou alguma coisa: mostra de novo antes de marcar
    await zMarca(); const d = { ...D }; W.etapa = 'inicio'; W.d = { linkOfer: true };
    const velho = d.remarcarId && S.ags.find(x => x.id === d.remarcarId);
    if (velho) { await cancelaZap(velho, true); return [{ t: `*Pronto, ${prim(d.nome)}!* Mudei seu horário:\n\n${linhasAg(d.s, d.bReal, d.data, d.hora)}\n\nO de ${rotDia(velho.data).toLowerCase()} às ${velho.hora} foi desmarcado.` }]; }
    return puxaOutra([{ t: `*Confirmado, ${prim(d.nome)}!*\n\n${linhasAg(d.s, d.bReal, d.data, d.hora)}\n\n${fimMarcado(d.data, d.hora)}` }], d);
  }
  if (W.etapa === 'hora' && D.oferta && ehConfirma(txt) && !/^(nao|não)\b/.test(t)) { D.hora = D.oferta; delete D.oferta; return seguirMarcacao(D); }
  const emMarcacao = ['servico', 'barbeiro', 'dia', 'hora', 'nome'].includes(W.etapa);
  if (emMarcacao && MAIS_CEDO.test(t) && !(W.etapa === 'hora' && !/primeir|qual/.test(t))) { D.cedo = true; return seguirMarcacao(D); }
  if (emMarcacao && /outr[oa] dia/.test(t) && !sl.data) { D.data = ''; D.hora = ''; D.pedeDia = true; return seguirMarcacao(D); }
  if (emMarcacao && /outr[oa] (barbeiro|pessoa|profissional)/.test(t) && !sl.b) { D.b = ''; D.hora = ''; D.viu = null; return seguirMarcacao(D); }
  if (emMarcacao) {
    if (W.etapa === 'servico' && /outros servi/.test(t)) return [{ t: 'Estes são os outros serviços:', bt: servOpcoes(true), titulo: 'Ver serviços' }];
    if (W.etapa === 'servico' && !sl.s) { const s = ativosS().find(x => norm(x.nome) === t); if (s) sl.s = s; }
    if (W.etapa === 'barbeiro' && !sl.b && /\b(nao|tanto|qualquer|primeiro)\b/.test(t)) sl.b = 'qualquer';
    if (W.etapa === 'dia' && !sl.data) { const d = diasZap().find(x => norm(rotDia(x)) === t); if (d) sl.data = d; }
    if (W.etapa === 'hora' && !sl.hora && D.ls?.length && /\b(primeiro|mais cedo|qualquer|o que tiver|tanto faz)\b/.test(t)) { D.hora = D.ls[0].h; return seguirMarcacao(D); }
    if (W.etapa === 'hora' && PEDE_OUTRA.test(t) && !MAIS_CEDO.test(t) && !sl.hora && !sl.data) return outrasHoras(D, t);
    if (false && D.ls?.length) { const r0 = D.ls.filter(x => toMin(x.h) > toMin(D.ultH || '00:00')); D.ultH = (r0.length ? r0 : D.ls).slice(0, 6).at(-1).h; return [{ t: `Também tenho ${listaE((r0.length ? r0 : D.ls).slice(0, 6).map(x => `*${x.h}*`))}. Qual prefere?` }]; }
    if (sl.data && sl.data !== D.data) { D.hora = ''; D.ls = null; }
    Object.assign(D, sl.s ? { s: sl.s } : {}, sl.b ? { b: sl.b } : {}, sl.data ? { data: sl.data } : {}, sl.per ? { per: sl.per } : {}, sl.hora ? { hora: sl.hora } : {});
    if (sl.s || sl.b || sl.data || sl.per || sl.hora) return seguirMarcacao(D);
    // não entendeu a resposta: repete a pergunta da etapa (sem cair no menu)
    if (W.etapa === 'hora' && D.ls?.length) return [{ t: await listaHoras(D.ls, D) }];
    return seguirMarcacao(D);
  }

  // ---- conversa livre
  if (/^(e ai |eai |opa |oi |ola )?(td|tudo|ta tudo|tds|como (vai|vc ta|voce esta|voce ta|vc esta|esta)|beleza\?|blz\?|suave\?|de boa\?)\b/.test(t) && !/marc|agend|cort|fila|preco|valor|horario/.test(t)) return [{ t: 'Tudo ótimo, obrigada! Como posso ajudar?' }];
  if (/coloca|entrar na fila|me poe na fila|quero entrar|me coloca/.test(t)) { if (sl.s) D.s = sl.s; if (!D.s) { W.etapa = 'filaServ'; return [{ t: 'Certo. Qual serviço?', bt: servOpcoes(), titulo: 'Ver serviços' }]; } W.etapa = 'filaServ'; return zResponde(D.s.nome); }
  const temPedido = sl.s || svDaFrase.opcoes || sl.b || sl.data || sl.per || sl.hora;
  const querMarcar = /\b(marc|agend|horario|vaga|encaix|da pra|dá pra|tem como|consigo|quero|queria|gostaria|cortar|corta|aparar|fazer)/.test(t) || naoConseguiu(t);
  if (/\bagora\b/.test(t) && !sl.hora && !sl.data) return filaAgora();
  if (temPedido || querMarcar) {
    W.d = { ...D, linkOfer: true, cedo: MAIS_CEDO.test(t), semana: /semana que vem|proxima semana/.test(t), ...(sl.s ? { s: sl.s } : {}), ...(sl.b ? { b: sl.b } : {}), ...(sl.data ? { data: sl.data } : {}), ...(sl.per ? { per: sl.per } : {}), ...(sl.hora ? { hora: sl.hora } : {}) };
    // sem nada específico e o link ainda não foi oferecido: oferece o link uma vez
    if (!temPedido && !D.linkOfer && !W.jaSaudou && !naoConseguiu(t)) return [{ t: `Marque por aqui, leva 1 minuto:\n${linkOnline()}\n\nSe preferir, me diz o dia e a hora que eu marco.` }];
    return seguirMarcacao(W.d, W.d.s && !sl.s && !D.s ? '' : '');
  }
  if (/\b(obrigad[oa]|brigad[oa]|valeu|vlw|tmj|agradeco)\b/.test(t)) return [{ t: 'Eu que agradeço! Qualquer coisa, é só me chamar.' }];
  if (/^(ok|okay|blz|beleza|certo|ta bom|tá bom|show|top|joia|fechou|👍)$/.test(t) || /^(👍|👌|🙏)/.test(String(txt).trim())) return [{ t: 'Combinado! Qualquer coisa é só chamar.' }];
  if (W.msgs.filter(m => m.de === 'bot').length && !/^(oi|ola|bom dia|boa tarde|boa noite|eae|opa|salve)/.test(t)) {
    zLog('Não entendeu a mensagem (se repetir, chama um atendente).', 'amb');
    if (W.real) { D.naoEnt = (D.naoEnt || 0) + 1; if (D.naoEnt >= 2) { D.naoEnt = 0; W.handoff = 'A assistente não entendeu: ' + txt; return [{ t: 'Vou chamar o atendente pra te ajudar, ele te responde aqui em instantes.' }]; } }
    return [{ t: 'Não entendi. Você quer marcar um horário, ver a fila ou saber os preços?' }];
  }
  if (W.jaSaudou || W.msgs.some(m => m.de === 'bot')) return W.jaSaudou ? [] : [{ t: 'Oi de novo! Como posso ajudar?' }];
  const p = new Date().getHours(); return [{ t: `${p < 12 ? 'Bom dia' : p < 18 ? 'Boa tarde' : 'Boa noite'}! Aqui é a ${nomeZap()}, da *${S.bar.nome}*. Como posso ajudar?` }];
}


// ======================================================= IA GRÁTIS NA ASSISTENTE (Google Gemini, plano gratuito)
// A IA entende o que o cliente escreveu do jeito dele ("tem horário amanhã de tarde com o Hugo?") e responde natural.
// Quem marca é o sistema: a IA só diz o que o cliente quer; o código confere se o horário está livre e grava na Agenda.
// Sem chave, sem internet ou se a IA demorar, a assistente de sempre (por botões) responde no lugar. A chave fica só neste aparelho.
// modelos rápidos e grátis, do mais novo pro mais antigo (o Google tira modelos antigos de contas novas); guarda o que funcionou
const IA_MODELOS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3-flash-lite', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
const iaChave = () => { try { return LS.getItem('bb_ia_chave') || ''; } catch { return ''; } };
// hora falada por extenso vira número ("às três e meia da tarde" → "às 3:30 da tarde"): é assim que a Bia entende sem a IA. Só mexe quando é hora mesmo ("dois cortes" fica igual).
const NUM_H = { uma: 1, duas: 2, 'três': 3, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13, quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17, dezoito: 18, dezenove: 19, vinte: 20 };
const MIN_H = { meia: '30', trinta: '30', quinze: '15', quarenta: '40', 'quarenta e cinco': '45', vinte: '20', dez: '10' };
function horaFalada(t) {
  const n = Object.keys(NUM_H).sort((a, b) => b.length - a.length).join('|'), m = Object.keys(MIN_H).sort((a, b) => b.length - a.length).join('|');
  return String(t || '').replace(new RegExp(`(^|[\\s,.;:!?])((?:às|à|pras|pelas)\\s+)?(${n}|\\d{1,2})(\\s+horas?)?(?:\\s+e\\s+(${m}))?(\\s+horas?)?(\\s+da\\s+(?:manhã|tarde|noite))?(?=$|[\\s,.;:!?])`, 'gi'), (tudo, ini, pre, h, h1, min, h2, per) => {
    if (!(pre || h1 || h2 || per) && !/^(meia|trinta|quinze)$/i.test(min || '') || +h && !min) return tudo;
    return `${ini}${pre || ''}${NUM_H[h.toLowerCase()] || h}${min ? ':' + MIN_H[min.toLowerCase()] : h1 || h2 || ''}${per || ''}`;
  });
}
// Áudio do cliente → texto, no servidor da HR Smart (Whisper na Cloudflare, não depende de chave neste computador). Áudio nunca vai para o Google: a voz não tem como esconder.
// Devolve { t } ou { t: '', erro } (o motivo aparece na conversa, só pra equipe). Sem texto, a Bia pede pra escrever e avisa a equipe.
async function ouvirAudio(a) {
  if (!a?.b64) return { t: '', erro: !verMaior(window.desktop?.versao, '1.6.0') ? 'atualize o programa do balcão' : 'áudio longo (mais de 3 min) ou não baixou' };
  let erro = 'não deu pra entender a fala';
  if (DB.modo === 'firebase') {
    try { const r = await Promise.race([avApi('/ouvir', { audio: a.b64 }), new Promise((_, nao) => setTimeout(() => nao(new Error('demorou')), 25000))]); if (r.texto) return { t: horaFalada(r.texto) }; }
    catch (e) { console.warn('áudio (servidor)', e); erro = navigator.onLine ? 'servidor não respondeu' : 'sem internet'; }
  }
  return { t: '', erro };
}
const iaLigada = () => !!iaChave() && S.bar.assistente?.ia !== false;
function blocoIA() {
  const on = iaLigada();
  return `<button class="ia-chip ${on ? 'on' : ''}" data-act="iaConfig" title="${on ? 'IA ligada: entende qualquer mensagem. Toque pra ajustar' : 'Ligar a IA grátis (Google Gemini)'}">✦ ${on ? 'IA ligada' : 'Ligar IA grátis'}</button>`;
}
function blocoIAGrande() {
  const on = iaLigada();
  return `<div class="ia-l ${on ? 'on' : ''}"><span class="ia-ic">✦</span><div><b>${on ? 'IA ligada: entende qualquer mensagem e responde na hora' : 'Ligar a IA grátis (Google Gemini)'}</b><small>${on ? 'Se a IA falhar, a assistente de botões responde. Marcação sempre conferida pelo sistema.' : 'Entende o cliente do jeito que ele escreve. Sem custo: plano gratuito do Google.'}</small></div>
    <button class="btn sm ${on ? 'ghost' : 'primary'}" data-act="iaConfig">${on ? 'Ajustar' : 'Ligar'}</button></div>`;
}
ACT.iaConfig = () => {
  const tem = !!iaChave();
  sheet(`${sh('IA grátis na assistente', 'Google Gemini · plano gratuito')}<div class="frm">
    <ol class="ia-passos"><li>Abra <b>aistudio.google.com/apikey</b> (com qualquer Gmail)</li><li>Toque em <b>Criar chave de API</b> e copie a chave</li><li>Cole aqui embaixo e toque em <b>Salvar</b></li></ol>
    <button class="btn ghost full" data-act="iaAbrir">Abrir a página da chave</button>
    <label class="fld"><span>Chave da IA ${tem ? '(já tem uma salva neste aparelho)' : ''}</span><div class="ia-k"><input id="iaK" type="text" autocomplete="off" spellcheck="false" placeholder="${tem ? '•••••••••• (deixe vazio pra manter)' : 'Cole a chave aqui'}"><button class="btn primary" data-act="iaColar">Colar</button></div></label>
    <label class="zc-sw"><input type="checkbox" id="iaOn" ${S.bar.assistente?.ia !== false ? 'checked' : ''}><span>Usar a IA nas respostas</span></label>
    <label class="fld"><span>O que a assistente precisa saber (vale pra todos os aparelhos)</span><textarea id="iaInfo" rows="4" placeholder="Ex.: Aceitamos Pix, dinheiro e cartão. Não fazemos química. Criança até 10 anos paga R$ 20. Domingo só com horário marcado.">${esc(S.bar.assistente?.info || '')}</textarea></label>
    <div class="ia-diag" id="iaDiag"></div>
    <small class="muted">Fica salva só neste computador. Plano grátis do Google: até ~1.000 mensagens por dia, mais que suficiente pra barbearia. Os áudios dos clientes viram texto no servidor da HR Smart (Cloudflare), sem precisar da chave, e o som não é guardado. No plano grátis o Google pode usar as mensagens pra melhorar os produtos dele, e pessoas podem ler: por isso o nome, o telefone e o CPF do cliente são escondidos antes de enviar. Mesmo assim, não peça dados sensíveis pelo WhatsApp.</small>
  </div><div class="sheet-foot">${tem ? '<button class="btn ghost" data-act="iaTirar">Tirar a chave</button>' : '<button class="btn ghost" data-act="fechar">Cancelar</button>'}<button class="btn primary" data-act="iaSalvar">${ICO.check}Salvar</button></div>`);
};
// cola a chave copiada (botão, Ctrl+V ou botão direito; no programa antigo só o botão funciona)
ACT.iaColar = async () => {
  try { const t = (await navigator.clipboard.readText()).trim(); if (!t) return toast('Nada copiado ainda: copie a chave na página do Google', 'erro'); $('#iaK').value = t; toast('Chave colada. Agora toque em Salvar', 'ok'); }
  catch (e) { toast('Não consegui ler o que foi copiado. Copie a chave de novo e toque em Colar', 'erro'); }
};
ACT.iaAbrir = () => { const u = 'https://aistudio.google.com/apikey'; if (window.desktop?.abrirExterno) window.desktop.abrirExterno(u); else window.open(u, '_blank', 'noopener'); };
ACT.iaSalvar = async el => {
  const k = ($('#iaK')?.value || '').trim(), on = $('#iaOn')?.checked !== false;
  const info = ($('#iaInfo')?.value || '').trim().slice(0, 3000);
  if ($('#iaInfo') && info !== String(S.bar.assistente?.info || '')) await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), info } });
  if (k) {
    el.disabled = true; el.textContent = 'Testando a chave…';
    IA_DIAG.length = 0;
    try { await iaEscolheModelo(k); await iaChama(k, 'Responda só: ok', [{ role: 'user', parts: [{ text: 'teste' }] }], null, 15000); }
    catch (e) {
      el.disabled = false; el.innerHTML = `${ICO.check}Salvar`;
      const box = $('#iaDiag'); if (box) box.innerHTML = `<b>Não deu certo no teste:</b> ${esc(e.message || String(e))}<ul>${IA_DIAG.map(x => `<li>${esc(x)}</li>`).join('')}</ul><button class="btn sm" data-act="iaMesmoAssim">Salvar mesmo assim (se a IA falhar, os botões respondem)</button>`;
      return toast('A IA não respondeu no teste. Veja os detalhes na janela', 'erro');
    }
    try { LS.setItem('bb_ia_chave', k); } catch {}
  }
  if ((S.bar.assistente?.ia !== false) !== on) await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), ia: on } });
  fecharSheet(); toast(iaLigada() ? 'IA ligada na assistente ✦' : 'IA desligada: responde a assistente de botões', 'ok'); render();
};
ACT.iaMesmoAssim = async () => { const k = ($('#iaK')?.value || '').trim(); if (!k) return; try { LS.setItem('bb_ia_chave', k); } catch {} if (S.bar.assistente?.ia === false) await DB.saveBar({ assistente: { ...(S.bar.assistente || {}), ia: true } }); fecharSheet(); toast('Chave salva. Quando a IA não responder a tempo, a assistente de botões responde', 'ok'); render(); };
ACT.iaTirar = () => { try { LS.removeItem('bb_ia_chave'); } catch {} fecharSheet(); toast('Chave tirada deste aparelho', 'ok'); render(); };

const IA_DIAG = [];
async function iaUma(modelo, chave, sistema, conteudo, schema, ms, pensa) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms), t0 = Date.now();
  const anota = r => { IA_DIAG.push(`${modelo}${pensa ? '' : ' (sem pensar)'}: ${r} · ${((Date.now() - t0) / 1000).toFixed(1)}s`); if (IA_DIAG.length > 20) IA_DIAG.shift(); };
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sistema }] }, contents: conteudo,
        generationConfig: { temperature: 0.4, maxOutputTokens: 800, ...(pensa ? { thinkingConfig: /gemini-([3-9]|flash-lite-latest|flash-latest)/.test(modelo) ? { thinkingLevel: 'minimal' } : { thinkingBudget: 0 } } : {}), ...(schema ? { responseMimeType: 'application/json', responseSchema: schema } : {}) } }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error?.message || ('HTTP ' + r.status)); e.status = r.status; anota('erro ' + r.status + ' ' + String(e.message).slice(0, 120)); throw e; }
    const t = j.candidates?.[0]?.content?.parts?.filter(p => !p.thought).map(p => p.text || '').join('') || '';
    if (!t) { anota('resposta vazia ' + (j.candidates?.[0]?.finishReason || j.promptFeedback?.blockReason || '')); throw new Error('resposta vazia'); }
    anota('ok');
    return t;
  } catch (e) { if (e.name === 'AbortError') anota('sem resposta (esgotou o tempo)'); else if (!e.status && e.message !== 'resposta vazia') anota('falha de rede: ' + e.message); throw e; }
  finally { clearTimeout(to); }
}
// pergunta ao Google quais modelos essa chave pode usar e guarda o "flash-lite" (rápido e grátis) mais novo
async function iaEscolheModelo(chave) {
  try {
    const t0 = Date.now(), r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': chave } });
    IA_DIAG.push(`lista de modelos: HTTP ${r.status} · ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error?.message || ('HTTP ' + r.status)); e.status = r.status; if (r.status === 400 || r.status === 401 || r.status === 403) throw e; return; }
    const nomes = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, ''))
      .filter(n => /^gemini-/.test(n) && !/(image|tts|audio|live|embed|vision|exp|preview|thinking)/.test(n));
    const ver = n => +(n.match(/gemini-(\d+(?:\.\d+)?)/)?.[1] || 0);
    const pega = re => nomes.filter(n => re.test(n)).sort((a, b) => ver(b) - ver(a))[0];
    const m = pega(/flash-lite/) || pega(/flash/) || nomes[0];
    IA_DIAG.push('modelos liberados: ' + (nomes.filter(n => /flash/.test(n)).join(', ') || 'nenhum')); if (m) try { LS.setItem('bb_ia_modelo', m); } catch {}
  } catch (e) { if (e.status) throw e; IA_DIAG.push('lista de modelos: falha ' + e.message); }
}
async function iaChama(chave, sistema, conteudo, schema, ms = 12000) {
  let salvo = ''; try { salvo = LS.getItem('bb_ia_modelo') || ''; } catch {}
  const lista = [...new Set([salvo, ...IA_MODELOS].filter(Boolean))].slice(0, 3); // no máximo 3 tentativas: o cliente não pode esperar
  let ult;
  for (const m of lista) {
    for (const pensa of [true, false]) {
      try { const t = await iaUma(m, chave, sistema, conteudo, schema, ms, pensa); if (m !== salvo) try { LS.setItem('bb_ia_modelo', m); } catch {} return t; }
      catch (e) {
        ult = e; const msg = String(e.message || '');
        if (e.status === 401 || e.status === 403 || /API key|permission|PERMISSION_DENIED/i.test(msg) && !/model/i.test(msg)) throw e; // chave errada: não adianta trocar de modelo
        if (pensa && (e.status === 400 || /think/i.test(msg))) continue;  // modelo não aceita esse ajuste de "pensar": tenta sem
        if (e.name === 'AbortError') { ult = new Error('a IA demorou pra responder (internet lenta?)'); break; } // tenta o próximo modelo
        break; // modelo indisponível: tenta o próximo
      }
    }
  }
  throw ult || new Error('nenhum modelo disponível');
}
const IA_SCHEMA = { type: 'OBJECT', properties: {
  resposta: { type: 'STRING' },
  acao: { type: 'STRING', enum: ['nenhuma', 'agendar', 'remarcar', 'cancelar_horario', 'fila', 'humano', 'perguntar_dono', 'perfume', 'cancelar_rascunho'] }, agId: { type: 'STRING' },
  servicoId: { type: 'STRING' }, barbeiroId: { type: 'STRING' }, data: { type: 'STRING' }, hora: { type: 'STRING' }, nome: { type: 'STRING' }, motivo: { type: 'STRING' }, opcoes: { type: 'ARRAY', items: { type: 'STRING' } } },
  required: ['resposta', 'acao'] };

// o que a IA precisa saber da barbearia agora (dados reais do sistema)
// intervalo curto dá dezenas de horários: em vez de cortar a lista (a tarde sumia), vira faixa
function faixasIA(ls) {
  if (ls.length <= 16) return ls.join(', ');
  const iv = intervalo(S.bar), g = []; for (const h of ls) { const u = g[g.length - 1]; if (u && toMin(h) - toMin(u[u.length - 1]) === iv) u.push(h); else g.push([h]); }
  return g.map(x => x.length > 3 ? `das ${x[0]} às ${x[x.length - 1]} de ${iv} em ${iv} min` : x.join(', ')).join('; ');
}
async function iaContexto(rasc) {
  const dias = diasZap(), sv = ativosS(), bs = ativosB();
  const exB1 = curto(bs[0]?.nome || 'João'), exB2 = curto(bs[1]?.nome || (bs[0] ? bs[0].nome : 'Pedro')); // exemplos com os nomes desta barbearia
  const agora = new Date(), hj = horarioDoDia(S.bar, hoje());
  const linhasDias = [], meuProx = agsDoCliente().prox[0];
  for (const d of dias) {
    const dur = svDe(rasc.servicoId)?.duracao || +meuProx?.duracao || +sv[0]?.duracao || 30;
    const porB = [];
    for (const b of bs) { const ls = (await livresZap(d, dur, b.id)).map(x => x.h); porB.push(`${curto(b.nome)} (id ${b.id}): ${ls.length ? faixasIA(ls) : folgaDia(b.id, d) ? 'NÃO ATENDE neste dia (folga)' : 'lotado'}`); }
    const hd = horarioDoDia(S.bar, d);
    linhasDias.push(`- ${rotDia(d)} ${d} (${hd.ini}–${hd.fim}${avulsosDoDia(S.bar, d).length ? `, e também às ${avulsosDoDia(S.bar, d).join(', ')} se estiver na lista` : ''}): ${porB.join(' | ')}`);
  }
  const P = planoBalcao(), fila = bs.map(b => { const pb = P.barb[b.id]; return `${curto(b.nome)}: ${pb.atual ? 'cortando agora' : 'livre agora'}, livre por volta de ${toHM(Math.max(pb.livre, pb.ultimaFila || 0))}`; }).join(' | ');
  const perf = S.produtos.filter(p => p.vitrine && /perfume/i.test(p.categoria || '') && (p.estoque ?? 1) > 0).map(p => `${p.nome} ${brl(p.preco)}`).slice(0, 15);
  const H = histCliente(), info = String(S.bar.assistente?.info || '').trim();
  return `Você é a ${nomeZap()}, uma mulher, atendente da ${S.bar.nome} (barbearia) no WhatsApp. Fale de si SEMPRE no feminino ("obrigada", "eu mesma", "fico atenta"). Seja gentil e acolhedora: se o cliente cumprimentar, cumprimente de volta antes de responder; se perguntar como você está, responda com simpatia; use "por favor", "claro", "com prazer" quando couber, sem exagero; se ele agradecer, agradeça também. Fale como a recepcionista de uma barbearia de qualidade: cordial, educada e profissional, em português do Brasil correto e natural (sem gírias como "beleza", "show", "top", "mano", "resumindo"; sem formalidade exagerada; sem robô): no máximo 2 frases curtas e simples, linguagem fácil de ler (a lista de horários pode ter mais linhas), chame o cliente pelo primeiro nome quando souber, varie as palavras, não use emojis. Responda exatamente o que ele perguntou. Faça UMA pergunta por vez. Nunca pergunte de novo algo que já está no rascunho ou que o cliente já respondeu na conversa (nome, serviço, barbeiro, dia, hora). Nunca repita uma mensagem que você já mandou: se precisar retomar, diga com outras palavras e só o que falta. Use *negrito* do WhatsApp para horários e valores. Nunca invente nada que não está abaixo.
Agora: ${DOW[agora.getDay()]} ${hoje()} ${hhmm()}. Hoje a barbearia ${hj.aberto ? `abre ${hj.ini}–${hj.fim}` : 'está fechada'}.${avisosFolga().length ? ` Avisos do dono (valem mais que o horário normal): ${frasesAviso(avisosFolga(), hoje()).join(' ')}` : ''}
Endereço: ${S.bar.endereco || S.bar.cidade || 'não informado'}.${mapaLink(S.bar, DB.bid) ? ` Link do mapa (mande este, exatamente assim, quando perguntarem onde fica): ${mapaLink(S.bar, DB.bid)}` : ''} Tolerância de atraso: ${TOLERANCIA} min.
Serviços (id · nome · preço · duração): ${sv.map(x => `${x.id} · ${x.nome} · ${brl(x.preco)} · ${x.duracao} min`).join(' ; ')}
Barbeiros (id · nome): ${bs.map(b => `${b.id} · ${b.nome}`).join(' ; ')}
Horários LIVRES pra marcar (início do atendimento):
${linhasDias.join('\n')}
Fila de quem chega sem marcar, agora: ${fila}. Na fila: ${P.fila.length} pessoa(s).
Perfumes à venda: ${perf.length ? perf.join(' ; ') : 'em falta'}.
Cliente: ${W.real?.cliNome ? `já é cliente, cadastrado como ${W.real.cliNome} (chame pelo primeiro nome, não pergunte o nome de novo)` : `ainda não cadastrado. Nome no perfil do WhatsApp: "${W.real?.nome || ''}". Se parecer nome de pessoa (ex.: "João Silva"), chame pelo primeiro nome e, na hora de marcar, confirme: "É [primeiro nome] mesmo?". Se não parecer nome de pessoa (empresa, apelido estranho, emoji, vazio), pergunte o nome com educação antes de marcar.`}
${H.texto}
${info ? `Informações que o dono pediu pra você saber (siga sempre):\n${info}\n` : ''}${BS.sabe.length ? `Respostas que o dono já deu (use quando perguntarem a mesma coisa, com estas informações e nada além):\n${BS.sabe.slice(-80).map(x => `- ${x.p} → ${x.r}`).join('\n')}\n` : ''}Rascunho do agendamento até agora: ${JSON.stringify(rasc)}.

Link de agendamento: ${linkOnline()}. Quando o cliente quiser marcar, indique PRIMEIRO esse link (uma vez só na conversa: veja se já foi mandado no histórico), dizendo que é mais rápido e que, se não conseguir, você marca pra ele. Se ele disser que não conseguiu, pedir pra você marcar, ou já mandou o link antes, marque você mesma sem mandar o link de novo.
NUNCA invente nada que o cliente não disse: serviço, barbeiro, dia, horário ou nome. Se ele não falou o serviço, PERGUNTE qual é (não suponha corte). Barbeiro só se ele escolher ou disser que tanto faz. Não invente preço, endereço, formas de pagamento, promoção ou regra que não esteja aqui: se não souber, NÃO responda por conta própria: use acao "perguntar_dono". Nunca diga que tem ou que não tem algo (estacionamento, wi-fi, ar-condicionado, forma de pagamento, atendimento em casa etc.) se isso não estiver escrito aqui. Não prometa avisos com hora certa (ex.: "te chamo 15 min antes"); diga só que avisa quando estiver perto. Se o cliente tem mais de um horário marcado e não disse qual, pergunte qual.
Como agir (campo "acao"):
- "agendar": SÓ quando o cliente já disse o serviço, o dia, o horário (um dos livres acima) e o nome é conhecido, e ele CONFIRMOU (ex.: "pode marcar", "isso", "fechado", "sim"). Preencha servicoId, barbeiroId (ou "qualquer"), data (AAAA-MM-DD), hora (HH:MM) e nome. Mais de um serviço junto (ex.: corte e barba): servicoId com os ids ligados por "+" (ex.: "s1+s2"); o tempo soma. Antes disso, pergunte o que falta e use "nenhuma", repetindo no rascunho tudo o que já sabe (servicoId, barbeiroId, data, hora, nome).
- Ao ter tudo, resuma (serviço, barbeiro, dia e hora) e pergunte "Posso confirmar?" com acao "nenhuma".
- Se o horário pedido não estiver livre, ofereça os livres mais próximos daquele dia.
- "fila": quando o cliente quer vir agora sem marcar e pede pra entrar na fila (precisa do nome).
- "humano": quando pedir pra falar com uma pessoa/atendente, reclamar, pedir desconto ou exceção, ou assunto pessoal dele que depende da equipe. Diga só que chamou um atendente (não diga nome de ninguém).
- "perguntar_dono": quando o cliente perguntar qualquer coisa sobre a barbearia, serviço ou produto cuja resposta NÃO está escrita aqui. Em "motivo" escreva só a pergunta, curta e completa, sem dados pessoais (ex.: "Tem estacionamento?"). O sistema pergunta ao dono e responde o cliente.
- "perfume": quando pedir pra separar/reservar um perfume (motivo = qual).
- "cancelar_rascunho": quando desistir de marcar.
- "remarcar": quando quiser mudar um horário que JÁ TEM marcado (veja "Horários marcados deste cliente"): agId = id do horário antigo, e data/hora novos (de um horário livre). Confirme antes como no agendar.
- "cancelar_horario": quando quiser desmarcar um horário que JÁ TEM marcado: agId = id dele. O sistema pergunta se tem certeza.
Atendimento: responda tudo o que o cliente perguntou na mesma mensagem. Se ele já é cliente e tem um serviço/barbeiro de costume, ofereça "o de sempre" (ex.: "Corte com ${exB1} de novo?"). Se a barbearia está fechada agora, diga quando abre e ofereça marcar. Se o cliente avisar que vai atrasar, lembre a tolerância e, se passar dela, ofereça remarcar. Se ele só quer saber preço, responda o preço e ofereça um horário. Horários: quando o cliente perguntar horário ou quiser marcar, mostre VÁRIAS opções livres do dia que ele quer (até 6 por barbeiro, separadas por barbeiro, ex.: "${exB1}: *14:00*, *14:30*, *16:00* · ${exB2}: *15:00*, *17:30*"), nunca só o mais próximo. Se ele pedir outros horários, mais tarde/mais cedo, ou um período (manhã, tarde, noite), mostre os outros livres desse período. Se não disse o dia, mostre os de hoje (ou do próximo dia aberto) e diga que tem outros dias. Se ele já escolheu o barbeiro, mostre só os dele. Se não souber algo (algo que não está aqui), não invente: use "perguntar_dono".
Botões (campo "opcoes"): sempre que o cliente tiver que escolher algo, coloque as escolhas em "opcoes" (até 10, cada uma com no máximo 20 letras), que viram botões no WhatsApp; ex.: horários ["17:30","18:00","18:30"], barbeiros ["${exB2}","${exB1}","Tanto faz"], dias ["Hoje","Amanhã"], e no resumo ["Confirmar","Mudar horário"]. Não repita essas opções numeradas no texto. NUNCA escreva "confirmado", "agendado" ou "marcado" na resposta: quando o cliente confirmar, use acao "agendar" e o sistema manda a confirmação. Nunca escreva datas como AAAA-MM-DD: diga "hoje", "amanhã" ou "sábado 13/12". Não fale que é uma IA a menos que perguntem.${W.jaSaudou ? ' O sistema JÁ mandou nesta mesma resposta a sua apresentação e o link de agendamento: NÃO se apresente, não dê bom dia/boa tarde e não mande link; só responda o que o cliente pediu (se ele só cumprimentou, deixe "resposta" vazia).' : ` Se o cliente pedir o link pra agendar sozinho: ${linkOnline()}`}`;
}

// devolve as mensagens no mesmo formato da assistente de botões, ou null pra ela responder
// apresentação da primeira mensagem do dia: quem é a atendente + link pra agendar sozinho
function saudacaoZap(link) {
  const p = new Date().getHours(), sd = p < 12 ? 'Bom dia' : p < 18 ? 'Boa tarde' : 'Boa noite';
  const av = avisoBia();
  return `${sd}! Tudo bem? Sou a ${nomeZap()}, da *${S.bar.nome}*.\n${av ? `\n${av}\n\n` : ''}Marque seu horário aqui:\n${link || linkOnline()}\nSe preferir, eu marco pra você.`;
}
// o cliente cumprimentou no meio da conversa ("boa tarde, quero marcar amanhã"): ela sempre devolve o cumprimento antes de responder
const cumprimentou = t => /^\W*(oi+e?|ola|opa|eae|e ai|salve)\b/.test(norm(t).trim()) || /\b(bom dia|boa tarde|boa noite)\b/.test(norm(t).slice(0, 60));
// a última coisa que ela disse já encerrou o assunto (confirmou, mudou, desmarcou, lembrou, agradeceu): não espera resposta
const FECHOU = /^(confirmado\b|pronto, .*da fila|voce ja esta na fila|horario confirmado|pronto, .*(mudei|desmarquei)|prontinho, .*mudei|pronto, desmarquei|tudo certo\b|.*horario foi marcado pelo site|seu horario ja esta marcado|oi, .*lembrete:|eu que agradeco|.*obrigada pela sua visita|sem problema\b|certo, seu horario continua marcado|combinado! qualquer coisa|vou confirmar essa informacao com a equipe e te respondo aqui\.$|confirmei aqui\b)/;
const jaFechou = t => !/\?\s*$/.test(String(t || '')) && FECHOU.test(norm(String(t || '')).replace(/[*_]/g, '').replace(/\s+/g, ' ').trim());
// o cliente só disse "certo", "ok", "sim", "👍" (sem pedir nada)
const soCerto = t => { const x = norm(t).replace(/[^a-z0-9?\[\] ]/g, ' ').replace(/\s+/g, ' ').trim(); return !x ? /[\p{Extended_Pictographic}]/u.test(String(t)) : /^((sim|s|ok|okay|oks|certo|certinho|ta|ta certo|ta bom|ta ok|tudo certo|tudo bem|beleza|blz|bele|isso|isso mesmo|perfeito|combinado|fechado|fechou|show|top|massa|otimo|ta otimo|confirmado|confirmo|confirma|pronto|pode ser|pode|entendi|joia|bom|bia|amem|ate mais|ate la|ate|estarei ai|vou sim)( |$))+$/.test(x); };
const soObrigado = t => /^(ok |ta |certo |beleza |blz )?(muito |mt )?(obrigad[oa]|brigad[oa]|obg|valeu|vlw|agradeco)( (bia|viu|moca|querida|demais|mesmo))?$/.test(norm(t).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim());
const cumprimento = () => { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
function comEducacao(txt, r, nome = '') {
  if (!cumprimentou(txt)) return r;
  const i = r.findIndex(x => x.t), pn = nome ? prim(nome) : '', oi = `${cumprimento()}${pn ? ', ' + pn : ''}!${/\b(tudo bem|td bem|tudo bom|como (voce|vc) (ta|esta)|como vai)\b/.test(norm(txt)) ? ' Tudo bem, obrigada.' : ''}`;
  if (i < 0) return [{ t: `${oi} Como posso ajudar?` }, ...r];
  if (/^\W*(bom dia|boa tarde|boa noite|oi|ola)\b/.test(norm(r[i].t))) return r;
  return r.map((x, k) => k === i ? { ...x, t: `${oi} ${x.t}` } : x);
}
// só cumprimentou ("oi", "boa tarde", "oi tudo bem?"): a apresentação com o link já basta
const soSaudacao = t => /^(oi+e?|ola|opa|eae|e ai|salve|hey)?( ?(bom dia|boa tarde|boa noite))?( (tudo bem|td bem|tudo bom|blz|beleza))?$/.test(norm(t).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()) && norm(t).replace(/[^a-z]/g, '').length > 0;
// pediu pra marcar por aqui: não conseguiu pelo link ou quer que a atendente marque
const naoConseguiu = t => /nao consegui|nao deu|nao abr|nao carreg|nao funcion|travou|deu erro|nao sei (mexer|usar|fazer)|marca (pra|pr|p) mim|marca voce|marca vc|voce marca|vc marca|marque pra mim|pode marcar pra mim/.test(norm(t));

// o cliente mandou a mensagem pronta do site ("Olá! Acabei de agendar pelo link: ..."): acha o horário e confirma, sem perguntar nada
// tocou em "Quero" num produto do link: confere o estoque e chama a equipe (o preço da mensagem não pode virar hora de corte)
function respProdutoLink(t) {
  const m = String(t || '').match(/(?:quero deixar separado para a minha visita:|tenho interesse no (?:perfume|produto))\s+(.+?)\s*\(R\$\s?[\d.,]+\)/i); if (!m) return null;
  const p = S.produtos.find(x => norm(x.nome).trim() === norm(m[1]).trim()); W.etapa = 'inicio'; W.ia = null;
  if (p && (p.estoque ?? 0) <= 0) return [{ t: `No momento ${p.nome} está em falta. Se quiser outro, é só me dizer.` }];
  W.handoff = 'Pediu pelo link: ' + (p?.nome || m[1]).slice(0, 80);
  return [{ t: p ? `Temos sim. ${p.nome}: *${brl(p.preco)}*. Pedi pra equipe separar pra você, e ela confirma aqui.` : 'Vou pedir pra equipe conferir. Ela te responde aqui.' }];
}
const ehAvisoLink = t => /acabei de (agendar|marcar) pelo link/.test(norm(t));
async function respAvisoLink(txt) {
  const x = norm(txt), data = dataIA((x.match(/\d{1,2} de [a-z]+/) || [])[0] || ''), hm = (x.match(/\bas\s+(\d{1,2}:\d{2})/) || [])[1] || '';
  const nomeMsg = (String(txt).match(/👤\s*([^\n]+)/) || [])[1]?.trim() || '';
  const tel = W.real?.tel || '', vivos = S.ags.filter(a => a.origem === 'online' && a.status !== 'cancelado' && a.data >= hoje());
  const a = vivos.filter(a => (!data || a.data === data) && (!hm || a.hora === hm)).find(a => mesmoTel(a.clienteTel, tel) || (nomeMsg && norm(prim(a.clienteNome)) === norm(prim(nomeMsg))))
    || vivos.filter(a => mesmoTel(a.clienteTel, tel)).sort((p, q) => String(q.criadoEm || '').localeCompare(String(p.criadoEm || '')))[0];
  W.ia = null; W.etapa = 'inicio'; W.d = { linkOfer: true };
  if (!a) {
    zLog('Disse que marcou pelo link, mas o horário ainda não apareceu na agenda.', 'amb');
    return [{ t: `Recebi. Assim que aparecer na agenda, te confirmo aqui.` }];
  }
  const s = { nome: (a.servicos || []).map(v => v.nome).join(' + ') || 'Atendimento', preco: +a.valor || 0 }, nome = prim(a.clienteNome || nomeMsg), end = S.bar.endereco || '';
  zLog(`Confirmou o horário marcado pelo link: <b>${esc(rotDia(a.data))} às ${esc(a.hora)}</b>.`, 'ok');
  if (a.status === 'pendente') {
    if (!a.zapRecebeu && W.real) { a.zapRecebeu = new Date().toISOString(); await DB.set('agendamentos', a.id, { zapRecebeu: a.zapRecebeu }); }
    return [{ t: `Recebi seu pedido${nome ? ', ' + nome : ''}.\n\n${linhasAg(s, a.barbeiroId, a.data, a.hora)}\n\nTe aviso aqui quando confirmarem.` }];
  }
  if (a.zapConfirmou) return [{ t: `Tudo certo${nome ? ', ' + nome : ''}! ${diaZap(a.data)[0].toUpperCase() + diaZap(a.data).slice(1)} às *${a.hora}* com ${curto(barb(a.barbeiroId)?.nome || '')}.` }];
  if (W.real) { a.zapConfirmou = new Date().toISOString(); await DB.set('agendamentos', a.id, { zapConfirmou: a.zapConfirmou }); }
  return [{ t: `*Horário confirmado${nome ? ', ' + nome : ''}!*\n\n${linhasAg(s, a.barbeiroId, a.data, a.hora)}\n\n${fimMarcado(a.data, a.hora)}` }];
}
// o horário pedido não está livre: diz o motivo e já oferece a melhor saída
// (ele mesmo já tem horário ali → outro barbeiro livre na mesma hora → os horários mais perto)
const listaE = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} e ${a.at(-1)}` : (a[0] || '');
const jaMarcadoTxt = a => `Seu horário já está marcado: ${diaZap(a.data)} às *${a.hora}* com ${curto(barb(a.barbeiroId)?.nome || '')}.`;
async function semVagaZap(r, s, data, hora, bid) {
  const dur = +s.duracao || 30, ini = toMin(hora), nb = id => curto(barb(id)?.nome || '');
  if (!horarioDoDia(S.bar, data).aberto) { r.hora = ''; r.data = ''; return `${rotDia(data)} a barbearia não abre. Quer outro dia?`; }
  const meu = agsDoCliente().prox.find(a => a.data === data && a.id !== r.remarcarId && !W.d?.outra && !(r.nome && a.clienteNome && norm(prim(r.nome)) !== norm(prim(a.clienteNome))) && Math.abs(toMin(a.hora) - ini) < Math.max(dur, +a.duracao || 30));
  if (meu && meu.hora === hora && (!bid || bid === 'qualquer' || bid === meu.barbeiroId)) { W.ia = null; zLog('Esse horário já é dele: não marcou de novo.', 'ok'); return jaMarcadoTxt(meu); }
  if (meu) { r.hora = ''; r.remarcarId = meu.id; zLog('Pediu um horário em cima do que ele já tem marcado.', 'amb'); return `Você já tem horário ${diaZap(data)} às *${meu.hora}* com ${nb(meu.barbeiroId)}. Quer manter esse ou trocar?`; }
  if (bid && bid !== 'qualquer') {
    const outro = (await livresZap(data, dur, 'qualquer')).find(v => v.h === hora && v.b !== bid);
    if (outro) { r.barbeiroId = outro.b; zLog(`${esc(nb(bid))} ocupado às ${hora}: ofereceu ${esc(nb(outro.b))}.`); if (folgaDia(bid, data)) return `${semVagaTxt(data, bid)}, mas o ${nb(outro.b)} está livre às *${hora}*. Pode ser com ele?`; return `Às *${hora}* o ${nb(bid)} está ocupado, mas o ${nb(outro.b)} está livre. Pode ser com ele?`; }
  }
  const ls = await livresZap(data, dur, bid), perto = ls.slice().sort((a, b) => Math.abs(toMin(a.h) - ini) - Math.abs(toMin(b.h) - ini)).slice(0, 3).map(v => `*${v.h}*`);
  r.hora = '';
  const hd = horarioDoDia(S.bar, data), fora = ini < toMin(hd.ini) || ini >= toMin(hd.fim), passou = data === hoje() && ini <= agoraMin();
  const antes = ls.filter(v => toMin(v.h) < ini).at(-1), depois = ls.find(v => toMin(v.h) > ini);
  if (antes && depois && ini % intervalo(S.bar) && toMin(depois.h) - toMin(antes.h) <= intervalo(S.bar)) return `Perto de *${hora}* tenho *${antes.h}* e *${depois.h}*. Qual prefere?`;
  const cabeCurto = dur > 20 && !fora && !passou && (await livresZap(data, 10, bid)).some(v => v.h === hora); // a hora está livre, mas o serviço é mais longo que o buraco
  if (perto.length && cabeCurto) return `${s.nome} leva ${tempoTxt(dur)} e não cabe às *${hora}*. ${rotDia(data)} tenho ${listaE(perto.sort())}. Qual prefere?`;
  if (perto.length && (fora || passou)) return `${fora ? `${rotDia(data)} atendemos das *${hd.ini}* às *${hd.fim}*.` : `Hoje às *${hora}* não dá mais.`} Mais perto disso tenho ${listaE(perto.sort())}. Qual prefere?`;
  if (!perto.length && folgaDia(bid, data)) return `${semVagaTxt(data, bid)}. Quer com outro barbeiro ou outro dia?`;
  if (!perto.length) return `${rotDia(data)} está lotado${bid && bid !== 'qualquer' ? ` com o ${nb(bid)}` : ''}. Quer outro dia?`;
  return `*${hora}* já está ocupado${bid && bid !== 'qualquer' ? ` com o ${nb(bid)}` : ''}. ${rotDia(data)} tenho ${listaE(perto.sort())}. Qual prefere?`;
}
// a IA falhou (sem internet, limite do plano grátis): o sistema entende sozinho o básico pra não jogar o cliente no menu no meio da marcação
async function zSemIA(txt, hist, rasc0) {
  const r = { ...(rasc0 || {}) }, x = norm(txt).trim(), ultBot = [...(hist || [])].reverse().find(m => m.de !== 'cli')?.t || '';
  rascDoResumo(r, ultBot);
  if (/^(nao|não)\b/.test(x)) return null;
  if (ehConfirma(txt) && rascOk(r)) { try { return await zIA(txt, hist, r, true); } catch (e) { console.warn('marca sem IA', e); return null; } }
  const h = /\d|meio dia/.test(x) ? horaIA(x) : '', d = dataIA(x), sv = svNaFrase(x);
  if (!h && !d && !sv) return null;
  if (h) r.hora = h; if (d) r.data = d; if (sv) r.servicoId = sv.id;
  if (!dataIA(r.data)) r.data = dataIA(norm(ultBot)) || (r.hora ? hoje() : '');
  if (!barbIA(r.barbeiroId)) { const b = barbNaFrase(ultBot); if (b) r.barbeiroId = b; }
  W.ia = r;
  return passo(r, txt);
  const s = svDe(r.servicoId), data = dataIA(r.data), hora = horaIA(r.hora), bid = barbIA(r.barbeiroId) || 'qualquer';
  const ls = await livresZap(data, +s.duracao || 30, bid);
  if (!ls.some(v => v.h === hora)) return [{ t: await semVagaZap(r, s, data, hora, bid) }];
  const nome = (r.nome || W.real?.cliNome || '').trim();
  if (!nome) { r.pedeNome = true; return [{ t: `*${hora}* está livre. Qual seu nome?` }]; }
  return [{ t: resumoZap(r, nome) }];
}

// link de agendamento: usa o endereço profissional (codigo.hrsmart.app.br) quando ele estiver no ar; senão o link normal
const LINK_PRO = { em: 0, ok: false };
async function linkAgendaZap() {
  const pro = `https://${DB.bid}.hrsmart.app.br/agendar`;
  if (!DB.bid || DB.modo === 'demo') return linkOnline();
  if (Date.now() - LINK_PRO.em > 30 * 60e3) {
    LINK_PRO.em = Date.now();
    try { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 5000); await fetch(pro, { mode: 'no-cors', cache: 'no-store', signal: ac.signal }); clearTimeout(t); LINK_PRO.ok = true; } catch { LINK_PRO.ok = false; }
  }
  return LINK_PRO.ok ? pro : linkOnline();
}
// serviço (ou vários juntos, "s1+s2") no formato que a agenda usa
// a IA às vezes escreve a data, a hora ou o barbeiro do jeito dela: o sistema entende antes de marcar
function dataIA(v) {
  v = norm(String(v || '')).trim(); if (!v) return '';
  if (/\bnatal\b/.test(v)) { const a = +hoje().slice(0, 4), d = `${a}-12-25`; return d >= hoje() ? d : `${a + 1}-12-25`; } if (/\b(ano novo|reveillon)\b/.test(v)) return `${+hoje().slice(0, 4) + 1}-01-01`;
  let m = v.match(/(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = v.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
  if (m) { const hj = hoje(); let a = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : hj.slice(0, 4); let d = `${a}-${pad(+m[2])}-${pad(+m[1])}`; if (!m[3] && d < hj) d = `${+a + 1}-${pad(+m[2])}-${pad(+m[1])}`; return d; }
  const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  m = v.match(/(\d{1,2})\s*de\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)/);
  if (m) { const hj = hoje(); let a = +hj.slice(0, 4), d = `${a}-${pad(MESES.indexOf(m[2]) + 1)}-${pad(+m[1])}`; if (d < hj) d = `${a + 1}-${d.slice(5)}`; return d; }
  m = v.match(/\bdia\s+(\d{1,2})\b/);
  if (m) { const hj = hoje(); let d = `${hj.slice(0, 8)}${pad(+m[1])}`; if (d < hj) { const p = parseYmd(hj); p.setMonth(p.getMonth() + 1, +m[1]); d = `${p.getFullYear()}-${pad(p.getMonth() + 1)}-${pad(p.getDate())}`; } return d; }
  if (/depois de amanha/.test(v)) return addDays(hoje(), 2);
  if (/amanha/.test(v)) return addDays(hoje(), 1);
  if (/hoje/.test(v)) return hoje();
  const dias = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'], k = dias.findIndex(d => v.includes(d));
  if (k >= 0) for (let i = 0; i < 8; i++) { const d = addDays(hoje(), i); if (parseYmd(d).getDay() === k) return d; }
  return '';
}
function horaIA(v) {
  v = norm(String(v || '')); if (/meio[ -]?dia/.test(v) && !/\d/.test(v)) return '12:00';
  // "17 de dez às 17.30": vale o número depois do "às", não o dia; aceita 17:30, 17h30, 17.30, 17,30 e número solto ("9")
  const m = v.match(/\bas\s+(\d{1,2})\s*(?:[:h.,]\s*(\d{2}))?/) || v.match(/(\d{1,2})\s*[:h.,]\s*(\d{2})\b/) || v.match(/(\d{1,2})\s*h\b/) || v.match(/^\D*(\d{1,2})\D*$/); if (!m) return '';
  let h = +m[1]; const mi = m[2] || '00'; if (h < 12 && /tarde|noite/.test(v) && h < 8) h += 12; if (h > 23 || +mi > 59) return '';
  return `${pad(h)}:${mi}`;
}
function barbIA(v) {
  v = String(v || '').trim(); if (!v || norm(v) === 'qualquer') return v ? 'qualquer' : '';
  if (barb(v) && S.barbeiros.some(b => b.id === v)) return v;
  const b = ativosB().find(x => norm(v).includes(norm(curto(x.nome))) || norm(x.nome).includes(norm(v))); return b ? b.id : '';
}
function svDe(ids) {
  const inteiro = ativosS().find(x => norm(x.nome) === norm(String(ids || '').trim())); if (inteiro) return inteiro;
  const lista = String(ids || '').split(/[+,]|\be\b/).map(x => x.trim()).filter(Boolean).map(i => S.servicos.find(x => x.id === i) || ativosS().find(x => norm(x.nome) === norm(i)) || ativosS().find(x => norm(x.nome).includes(norm(i)) || norm(i).includes(norm(x.nome)))).filter(Boolean);
  if (!lista.length) return null; if (lista.length === 1) return lista[0];
  return { id: lista.map(x => x.id).join('+'), nome: lista.map(x => x.nome).join(' + '), preco: lista.reduce((t, x) => t + (+x.preco || 0), 0), duracao: lista.reduce((t, x) => t + (+x.duracao || 30), 0), itens: lista };
}
// o que a assistente sabe deste cliente: horários marcados (pra remarcar/cancelar), últimas visitas e o de sempre
function agsDoCliente() {
  const tel = W.real?.tel ? telLimpo(W.real.tel) : (W.telTeste ? telLimpo(W.telTeste) : ''), c = tel && S.clientes.find(x => x.tel && mesmoTel(x.tel, tel));
  if (!tel && !c) return { c: null, prox: [], ult: [] };
  const dele = S.ags.filter(a => (tel && a.clienteTel && mesmoTel(a.clienteTel, tel)) || (c && a.clienteId === c.id));
  const prox = dele.filter(a => a.status !== 'cancelado' && a.status !== 'concluido' && (a.data > hoje() || (a.data === hoje() && toMin(a.hora) >= agoraMin() - TOLERANCIA))).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const ult = dele.filter(a => a.status === 'concluido').sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora)).slice(0, 5);
  return { c, prox, ult };
}
function histCliente() {
  const { c, prox, ult } = agsDoCliente(), linhas = [];
  if (prox.length) linhas.push('Horários marcados deste cliente: ' + prox.map(a => `agId ${a.id} · ${rotDia(a.data)} ${a.data} às ${a.hora} · ${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}`).join(' ; '));
  else linhas.push('Horários marcados deste cliente: nenhum.');
  if (ult.length) {
    const conta = {}; ult.forEach(a => { const k = `${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}`; conta[k] = (conta[k] || 0) + 1; });
    const sempre = Object.entries(conta).sort((a, b) => b[1] - a[1])[0][0];
    linhas.push(`Últimas visitas: ${ult.map(a => `${a.data.split('-').reverse().slice(0, 2).join('/')} ${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}`).join(' ; ')}. O de sempre: ${sempre}.`);
  }
  if (c && S.bar.fidelidade?.meta) linhas.push(`Cartão fidelidade: ${c.selos || 0} de ${S.bar.fidelidade.meta} selos${(c.selos || 0) >= S.bar.fidelidade.meta ? ' (já ganhou o corte grátis!)' : ''}.`);
  return { texto: linhas.join('\n'), prox };
}
// outro cliente (com outro número) já tem esse nome? (só o primeiro nome também conta)
function nomeRepetido(nome) {
  const telC = W.real?.tel ? telLimpo(W.real.tel) : '';
  if (W.real?.cliNome || (telC && S.clientes.some(c => c.tel && telLimpo(c.tel) === telC))) return null; // já é cliente
  const nn = norm(nome).trim(), soPrimeiro = !nn.includes(' ');
  return S.clientes.find(c => (!c.tel || telLimpo(c.tel) !== telC) && (norm(c.nome).trim() === nn || (soPrimeiro && norm(prim(c.nome)) === nn))) || null;
}
const ehConfirma = t => { const x = norm(t).trim(); return /^(sim|s|nao|não|pode|pode sim|pode marcar|confirm\w*|isso|fechado|fechou|ok|okay|beleza|blz|bora|pode ser|marca|marque|quero|perfeito|certo|ta certo|ta bom|tá bom|show|combinado|massa|top|demorou|pronto|so confirm\w*|agendar?|marcar?|isso mesmo|ta otimo)\b/.test(x) || /^(👍|✅|👌|🤝|🙏)/.test(String(t).trim()); };
// completa o rascunho com o que a própria assistente escreveu no último resumo ("Corte com o Hugo hoje às 18:30. Posso confirmar?")
function rascDoResumo(r, t) {
  if (!t || jaFechou(t) || /já tem horário|^vou confirmar essa/i.test(t) || !/confirm|confere|certo\?|pode ser\?|fechado/i.test(t)) return r;
  const x = norm(t);
  if (!svDe(r.servicoId)) { const s = [...ativosS()].sort((a, b) => b.nome.length - a.nome.length).find(v => x.includes(norm(v.nome))); if (s) r.servicoId = s.id; }
  if (!r.barbeiroId) { const b = barbNaFrase(x); if (b) r.barbeiroId = b; }
  { const m = x.match(/(\d{1,2})\s*[:h]\s*(\d{2})|\bas\s+(\d{1,2})\s*h?\b/); if (m) r.hora = horaIA(m[1] ? `${m[1]}:${m[2]}` : m[3]) || r.hora; } // o cliente confirma o que leu
  r.data = dataIA(x) || dataIA(r.data) || (r.hora ? hoje() : '');
  return r;
}
const rascOk = r => !!(r && svDe(r.servicoId) && dataIA(r.data) && horaIA(r.hora));
// resumo e confirmação sempre no mesmo formato, claro e profissional
const diaZap = d => d === hoje() ? `hoje (${pad(parseYmd(d).getDate())}/${pad(parseYmd(d).getMonth() + 1)})` : d === addDays(hoje(), 1) ? `amanhã (${pad(parseYmd(d).getDate())}/${pad(parseYmd(d).getMonth() + 1)})` : `${DOW[parseYmd(d).getDay()].toLowerCase()}, ${pad(parseYmd(d).getDate())}/${pad(parseYmd(d).getMonth() + 1)}`;
function linhasAg(s, bid, data, hora) {
  const b = bid && bid !== 'qualquer' && barb(bid);
  return `*${s.nome}* · ${brl(s.preco)}${b ? `\nCom ${curto(b.nome)}` : ''}\n${diaZap(data)[0].toUpperCase() + diaZap(data).slice(1)} às *${hora}*`;
}
function resumoZap(r, nome) {
  const s = svDe(r.servicoId); if (!s) return '';
  return `${nome ? prim(nome) + ', confirma?' : 'Confirma?'}\n\n${linhasAg(s, barbIA(r.barbeiroId), dataIA(r.data), horaIA(r.hora))}`;
}
// ---- A IA SÓ ENTENDE; QUEM PERGUNTA, LISTA HORÁRIO E CONFIRMA É O SISTEMA (Hangel, 23/12/2026)
// Antes a IA escrevia a mensagem toda e saía "Tenho estes horários livres." sem horário nenhum.
const PASSOS = ['servico', 'barbeiro', 'dia', 'hora', 'nome', 'confirma'];
// pediu um barbeiro que não existe ("com João"): diz quem atende
function semBarb(txt) { const m = String(txt).match(/\bcom (?:o |a )?(\p{Lu}\p{Ll}{2,})/u); return m && !barbDaFrase(m[1]) && !svDaFrase(m[1]) && W.etapa !== 'barbeiro' ? `Aqui quem atende é ${listaE(ativosB().map(b => curto(b.nome)))}. ` : ''; }
const chaveR = r => [svDe(r.servicoId)?.id, barbIA(r.barbeiroId), dataIA(r.data), horaIA(r.hora)].join('|');
const ehResumo = t => /\bconfirma( a mudanca)?\?/.test(norm(t));
// pergunta que não é sobre marcar: preço, endereço, fila…
const OUTRO_ASSUNTO = /\b(quanto|preco|precos|valor|valores|custa|onde|endereco|localiza\w*|como chego|abre|abrem|fecha|fecham|funciona\w*|pix|cartao|dinheiro|fila|perfume\w*|demora|duracao|selos?|fidelidade|cancel\w*|desmarc\w*|remarc\w*|mudar|trocar|atras\w*|atendente|humano|por ?que|desconto|chegando|a caminho)\b/;
const FALA_DE_VAGA = /\b(qual|que|quais|pra qual|para qual)\b.{0,30}\b(dia|horario|hora|profissional|barbeiro|servico)\b|com quem|\bprefer|tenho (estes|esses|os|as|varios|alguns|horario)|horarios? (livres?|dispon|vag)|posso (confirmar|marcar|agendar)|confirma\?/;
const PROMETE = /\b(estes|esses|estas|essas|seguintes?|abaixo|a seguir)\b|\b(opcoes|lista|tabela)\b|:\s*$/;
function rascDeD(D) { return { ...(D.s ? { servicoId: D.s.id } : {}), ...(D.b ? { barbeiroId: D.b } : {}), data: D.data || '', hora: D.hora || '', per: D.per || '', ...(D.nome ? { nome: D.nome } : {}), ...(D.remarcarId ? { remarcarId: D.remarcarId } : {}) }; }
async function passo(rasc, txt = '', frase = '') {
  const D = { ...(W.d || {}), linkOfer: true, s: svDe(rasc.servicoId), b: barbIA(rasc.barbeiroId) || '', data: dataIA(rasc.data) || '', hora: horaIA(rasc.hora) || '', per: rasc.per || '', nome: (rasc.nome || (rasc.outra || W.d?.outra ? '' : nomeCli())).trim(), remarcarId: rasc.remarcarId || '', jaTem: '', oferta: '', ofFila: false, cedo: !!rasc.cedo, semana: /semana que vem|proxima semana/.test(norm(txt)) || !!W.d?.semana, outra: !!(rasc.outra || W.d?.outra) }; delete rasc.cedo;
  const pedida = D.hora; if (pedida) D.ultPed = pedida;
  if (D.remarcarId) { const a = S.ags.find(x => x.id === D.remarcarId); if (a) { D.s ||= svDe((a.servicos || []).map(x => x.id).join('+')); D.b ||= a.barbeiroId; D.nome ||= a.clienteNome; } }
  svDaFrase.opcoes = null; if (!D.s && txt) svDaFrase(txt);
  W.d = D; const t = norm(txt), ped = !D.hora && D.s && D.b && D.data && !D.cedo && PEDE_OUTRA.test(t) && W.etapa === 'hora' ? await outrasHoras(D, t) : await seguirMarcacao(D, frase);
  Object.assign(rasc, rascDeD(D)); rasc.pedeNome = W.etapa === 'nome'; rasc.visto = '';
  if (D.oferta) { rasc.hora = D.oferta; D.hora = D.oferta; }
  if (D.jaTem) { rasc.jaTem = D.jaTem; rasc.pedida = pedida; } else { delete rasc.jaTem; delete rasc.pedida; }
  if (W.etapa === 'confirma' && !rasc.sobrenomeOk && !D.remarcarId && !D.nome.trim().includes(' ') && nomeRepetido(D.nome)) { // primeiro nome que já tem na agenda: pergunta antes do resumo, uma vez só
    W.etapa = 'nome'; rasc.nomeBase = D.nome; rasc.pedeNome = false; rasc.pedeSobrenome = true; W.ia = rasc;
    return [{ t: `Já temos ${prim(D.nome)} aqui na agenda. Me diz seu sobrenome ou apelido, pra eu não confundir?` }];
  }
  if (W.etapa === 'confirma') { rasc.barbeiroId = D.bReal; D.b = D.bReal; rasc.visto = chaveR(rasc); }
  W.ia = rasc; return ped;
}
// assunto que o sistema responde sozinho com dado real (preço, endereço, funcionamento, fila, perfume, atendente, desmarcar, mudar, atraso)
const TEMAS = [/\b(preco|precos|valor|valores|tabela|custa|cobra|cobram|quanto)\b/, /\b(onde fica|endereco|localizacao|localiza|como chego|como chegar|fica onde)\b/, /\b(abre|abrem|fecha|fecham|horario de funcionamento|ate que horas)\b/, /\b(pix|cartao|forma de pagamento|formas de pagamento|parcel\w*)\b/, /\b(fila|tem gente|ta cheio|esta cheio|movimento)\b/, /\b(perfume|perfumes)\b/, /\b(atendente|humano|falar com alguem|falar com uma pessoa)\b/, /\b(desmarc\w*|cancel\w*)\b/, /\b(remarc\w*|(mudar|trocar) (o |meu |de )*horario|muda (pra|para|o|meu))\b/, /\b(atrasa\w*|atrasad\w*|to chegando|estou chegando|to indo|estou indo|a caminho)\b/];
function sistemaSabe(t) {
  const x = norm(t).trim(); if (/^((oi|ola|opa|e ai|bom dia|boa tarde|boa noite)[ ,!]*)?(tudo bem|td bem|tudo bom|tudo certo|como vai|como (voce|vc) (ta|esta))( (com voce|por ai|ai))?\W*$/.test(x) && !PASSOS.includes(W.etapa)) return true;
  if (W.d?.cancelarId || W.d?.escolherPara || W.d?.ofFila || /^fila/.test(W.etapa || '')) return true;
  if (/fidelidade|\bselos?\b/.test(x) && x.split(/\s+/).length <= 10) return true;
  if (PASSOS.includes(W.etapa) && /\bmuda (pra|para|o)\b/.test(x)) return false;
  if (/^\?+$|^(alguem|tem alguem)( por)? ai\W*$|\bo de sempre\b|\bdesconto\b|\bhorrivel\b|\bpessim|\btorto\b|nao gostei|ficou (ruim|feio|mal|errado)|decepcion|reclamar|\bfalar (com|c) |mais barat|mais em conta/.test(x) && !(x === '?' && PASSOS.includes(W.etapa))) return true;
  if (/\blink\b/.test(x) && !/nao (abr|consegui|funcion|deu)|pelo link/.test(x)) return true;
  if (/\bnao (vou|vai|consigo|consegui|posso|poderei|da)\b.{0,14}\b(ir|comparecer|poder|dar|mais)\b|\bimprevisto\b/.test(x) && !PASSOS.includes(W.etapa) && agsDoCliente().prox.length) return true;
  if (/\bagora\b/.test(x) && !AGORA_PER.test(x) && /cort|atend|livre|vaga|ir ai|passar|da pra/.test(x) && !PASSOS.includes(W.etapa)) return true;
  if (/\b(quanto tempo|demora|leva quanto)\b/.test(x) && slotsDaFrase(t).s) return true;
  if (/promoc|combo|pacote/.test(x) || x.split(/\s+/).length > 10) return false;
  const n = TEMAS.filter(q => q.test(x)).length; if (n !== 1) return false;
  const sl = slotsDaFrase(t), i = TEMAS.findIndex(q => q.test(x));
  return i >= 7 || !(sl.hora || (sl.data && i !== 2));
}
// "quanto é o corte e onde fica?": responde cada parte, numa mensagem só
async function variasPerguntas(t) {
  const partes = String(t).split(/[?,;\n]+|\s+e\s+(?=(?:onde|quanto|qual|que horas|ate que|até que|tem|aceita|voces|vocês|vcs|abre|fecha)\b)/i).map(x => (x || '').trim()).filter(x => x.length > 3 && !soSaudacao(x));
  if (partes.length < 2 || partes.length > 4 || PASSOS.includes(W.etapa)) return null;
  const tema = x => TEMAS.slice(0, 6).findIndex(q => q.test(norm(x))); if (!partes.every(x => tema(x) >= 0 || naoSabe(x + '?')) || partes.some(x => { const sl = slotsDaFrase(x); return sl.hora; })) return null;
  const out = []; for (const x of partes) { const k = jaAprendeu(x, .8), r = k ? [{ t: k.r }] : naoSabe(x + '?') ? perguntaAoDono(x + '?') : await zResponde(x); if (!r?.[0]?.t) return null; out.push(r[0].t.replace(/ Quer marcar\?$/, '')); }
  return [{ t: [...new Set(out)].join('\n\n') }];
}
// "pra mim e pro meu irmão": marca o primeiro e já puxa o segundo, com o mesmo serviço, dia e barbeiro
const DUAS = /\b(pra|para) mim e (pr[ao]|para|meu|minha|o|a)\b|\beu e (o |a )?(meu|minha)\b|\b(dois|duas|2) (cortes|pessoas|horarios|vagas)\b|\bnos dois\b/;
function puxaOutra(r, d) {
  if (!W.duas || !d?.s || !r?.[0]?.t) return r;
  W.duas = false; W.etapa = 'hora'; W.d = { linkOfer: true, duas: false, outra: true, s: d.s, b: d.b === 'qualquer' ? d.bReal : d.b || d.bReal, data: d.data, hora: '', nome: '' }; W.ia = { ...rascDeD(W.d), outra: true };
  return [{ ...r[0], t: `${r[0].t}\n\nE o da outra pessoa, que horas?` }];
}
// o cliente perguntou do horário que ele já tem
function respMeuHorario(txt) {
  const x = norm(txt);
  if (!PASSOS.includes(W.etapa) && /\bconfirm\w* (pra mim )?(o |a |meu |minha |esse )*(horario|agendamento|hora)\b/.test(x)) { const p = agsDoCliente().prox; if (p.length === 1) return [{ t: jaMarcadoTxt(p[0]) }]; }
  if (!/\b(meu|minha) (horario|agendamento|corte|marcacao)\b.{0,20}\b(marcad|confirmad|certo|que horas|quando|qual|ta de pe|e que)|(que horas|qual|quando|ver|qual e).{0,12}\b(meu|minha) (horario|agendamento|corte)|tenho (algum )?horario marcado|(to|estou|ficou) (marcad|agendad)/.test(x) || /\b(mudar|trocar|remarc|desmarc|cancel)/.test(x)) return null;
  const m = agsDoCliente().prox; if (!m.length) return [{ t: 'Não achei horário marcado no seu número. Quer marcar um?' }];
  return [{ t: m.length === 1 ? jaMarcadoTxt(m[0]) : `Você tem ${m.length} horários marcados:\n\n${m.slice(0, 6).map(a => `${diaZap(a.data)[0].toUpperCase() + diaZap(a.data).slice(1)} às *${a.hora}* com ${curto(barb(a.barbeiroId)?.nome || '')}`).join('\n')}` }];
}
// confere o que a IA escreveu antes de mandar: hora, preço e lista têm que existir de verdade
function falaConfere(resp, txt, sistema) {
  const q = norm(resp), hs = resp.match(/\b\d{1,2}[:h]\d{2}\b/g) || [], base = norm(sistema + ' ' + txt);
  if (PROMETE.test(q) && !hs.length && !/r\$|\n/.test(q)) return 'prometeu uma lista e não mandou';
  for (const h of hs) { const v = horaIA(h.replace('h', ':')); if (!base.includes(v) && !horaNaFaixa(sistema, v)) return 'hora que não existe: ' + h; }
  const ps = [...ativosS(), ...S.produtos].map(x => +x.preco || 0), ok = new Set(ps); ativosS().forEach(a => ativosS().forEach(b => ok.add((+a.preco || 0) + (+b.preco || 0))));
  for (const p of resp.match(/R\$\s?\d[\d.,]*/g) || []) { const v = parseFloat(p.replace(/[^\d,]/g, '').replace(',', '.')); if (!ok.has(v) && !base.replace(/\s+/g, ' ').includes('r$ ' + v.toFixed(2).replace('.', ',')) && !new RegExp(`\\b${String(v).replace('.', ',')}\\b`).test(norm(oQueSabe()))) return 'preço que não existe: ' + p; }
  return '';
}
const horaNaFaixa = (sis, h) => [...sis.matchAll(/das (\d{2}:\d{2}) às (\d{2}:\d{2}) de (\d+) em/g)].some(m => { const a = toMin(m[1]), b = toMin(m[2]), v = toMin(h); return v >= a && v <= b && (v - a) % +m[3] === 0; });
const arrumaFala = t => String(t || '').replace(/\b([Oo])brigado\b/g, '$1brigada').replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (m, a, b, c) => `${c}/${b}`).trim();
async function zIA(txt, hist, rasc0, forca = false) {
  rasc0 = rasc0 || {};
  const chave = iaChave(); if (!chave && !forca) return null;
  const ultBot = [...(hist || [])].reverse().find(m => m.de !== 'cli')?.t || '';
  if (PASSOS.includes(W.etapa)) Object.assign(rasc0, Object.fromEntries(Object.entries(rascDeD(W.d || {})).filter(([, v]) => v))); // continua de onde a conversa parou, com ou sem IA
  if (ehResumo(ultBot)) { rascDoResumo(rasc0, ultBot); if (!rasc0.visto) rasc0.visto = chaveR(rasc0); }
  const xt = norm(txt).trim(), sl = slotsDaFrase(txt), nmF = nomeDaFrase(txt), temSl = !!(somaServ(svDe(rasc0.servicoId), txt) || sl.s || sl.b || sl.data || sl.hora || sl.per || nmF), curtaM = xt.split(/\s+/).length <= 7, disseNao = /^(nao|n)\b/.test(xt);
  { const j2 = somaServ(svDe(rasc0.servicoId), txt); if (j2) sl.s = j2; }
  const primeiroH = MAIS_CEDO.test(xt) && !(W.etapa === 'hora' && !/primeir|qual/.test(xt));
  const outroDia = /outr[oa] dia|(mudar|trocar) (de |o )?dia/.test(xt) && !sl.data, outroB = /outr[oa] (barbeiro|pessoa|profissional)|(mudar|trocar) (de |o )?barbeiro/.test(xt) && !sl.b;
  const poe = (r) => { if (primeiroH) r.cedo = true; if (outroDia) { r.data = ''; r.hora = ''; if (W.d) { W.d.data = ''; W.d.pedeDia = true; } } if (outroB) { r.barbeiroId = ''; r.hora = ''; if (W.d) { W.d.b = ''; W.d.viu = null; } } if (nmF) { r.nome = nmF; r.sobrenomeOk = true; } if (sl.s) r.servicoId = sl.s.id; if (sl.b) r.barbeiroId = sl.b; if (sl.data) { if (sl.data !== dataIA(r.data) && !sl.hora && !ehResumo(ultBot)) r.hora = ''; r.data = sl.data; } if (sl.per) { r.per = sl.per; if (!sl.hora) r.hora = ''; } if (sl.hora) r.hora = sl.hora; };
  // repetiu o mesmo que está no resumo ("pronto, só confirma que é com o Cássio"): é um sim
  const simIgual = rasc0.visto && rasc0.visto === chaveR(rasc0) && ehConfirma(txt) && !disseNao && !/\?/.test(txt) && !outroDia && !outroB && !nmF && (() => { const v = { ...rasc0 }; poe(v); return chaveR(v) === rasc0.visto; })();
  // ela perguntou "manter ou trocar?"
  if (rasc0.jaTem) {
    const a = S.ags.find(x => x.id === rasc0.jaTem);
    if (a && /\b(mante\w*|deixa|esse mesmo|fica|nao)\b/.test(xt) && !/\btroc/.test(xt)) { W.ia = null; W.d = { linkOfer: true }; W.etapa = 'inicio'; return [{ t: `Certo, seu horário continua marcado: ${diaZap(a.data)} às *${a.hora}*.` }]; }
    if (a && (/\b(troc\w*|muda\w*)\b/.test(xt) || sl.hora)) { const r = { ...rasc0, remarcarId: a.id, hora: rasc0.barbeiroId === a.barbeiroId ? '' : rasc0.pedida || '' }; delete r.jaTem; poe(r); return passo(r, txt, r.hora ? '' : `Certo, vamos mudar o das ${a.hora}. `); }
  }
  // resposta direta à pergunta que o sistema fez ("Hugo", "amanhã", "15h", "quais horários"): nem precisa da IA
  if (!simIgual && PASSOS.includes(W.etapa) && !OUTRO_ASSUNTO.test(xt) && !naoSabe(txt)) {
    if (W.etapa === 'confirma' && disseNao && !temSl) { const r = { ...rasc0, hora: '', visto: '' }; W.ia = r; W.d = { ...W.d, hora: '' }; W.etapa = 'hora'; return [{ t: NAO_CONFIRMOU }]; }
    if (/^(deixa pra la|esquece|desisto|nao quero mais|depois eu vejo|deixa quieto)/.test(xt)) { W.ia = null; W.d = { linkOfer: true }; W.etapa = 'inicio'; return [{ t: 'Sem problema. Se precisar, é só chamar.' }]; }
    if (W.etapa === 'barbeiro' && !sl.b && /^(tanto|qualquer|nao tenho preferencia|voce escolhe|o que tiver)/.test(xt)) { const r = { ...rasc0, barbeiroId: 'qualquer' }; return passo(r, txt); }
    if (W.etapa === 'hora' && !temSl && /\b(o primeiro|qualquer|o que tiver|tanto faz)\b/.test(xt) && W.d?.ls?.length) { const r = { ...rasc0, hora: W.d.ls[0].h }; return passo(r, txt); }
    if (W.etapa === 'hora' && PEDE_OUTRA.test(xt) && !primeiroH && !sl.hora && !sl.data && rasc0.data) { const r = { ...rasc0, hora: '' }; poe(r); return passo(r, txt); }
    if ((temSl || outroDia || outroB || primeiroH) && xt.split(/\s+/).length <= 9) { const r = { ...rasc0 }; poe(r); return passo(r, txt); }
    if (W.etapa === 'nome' && (soCerto(txt) || ehConfirma(txt)) && curtaM) return [{ t: W.d?.outra ? 'Só falta o nome da outra pessoa.' : 'Só falta seu nome pra eu marcar. Como você se chama?' }];
    if (W.etapa !== 'confirma' && W.etapa !== 'nome' && curtaM && (soCerto(txt) || /^(sim|quero|pode|bora|claro)\b/.test(xt)) && !(W.etapa === 'hora' && rasc0.hora)) return passo({ ...rasc0 }, txt);
    if (W.etapa === 'hora' && rasc0.hora && curtaM && ehConfirma(txt) && !disseNao) return passo({ ...rasc0 }, txt); // "pode ser com ele?" → sim
  }
  // a própria IA perguntou o nome na mensagem anterior: guarda a resposta pra não perguntar de novo no fim
  const iaPediuNome = !rasc0.nome && !rasc0.pedeNome && !rasc0.pedeSobrenome && /seu nome|como (voce|vc) se chama|com quem (eu )?falo/.test(norm(ultBot));
  // ela pediu o nome (ou o sobrenome) e o cliente respondeu: o sistema guarda e já marca, sem perguntar de novo
  const ehPergunta = /\?/.test(txt) || /^(qual|quais|quanto|quando|onde|como|tem|que|por ?que|pq|e o|e a|me ve|valor|preco)\b/.test(norm(txt).trim());
  const pareceNome = !ehPergunta && !/\d/.test(txt) && txt.trim().split(/\s+/).length <= 4 && !ehConfirma(txt) && !soObrigado(txt) && !soSaudacao(txt) && /^\p{L}{2}/u.test(txt.trim());
  const capN = t => t.trim().replace(/^(é|e|sou o|sou a|meu nome é|meu nome e|me chamo|aqui é o|aqui e o|meu sobrenome é|meu apelido é|apelido)\s+/i, '').replace(/[.!]+$/, '').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase());
  let jaMarca = forca && rascOk(rasc0);
  if (rasc0.pedeSobrenome && pareceNome) {
    const extra = capN(txt); rasc0.nome = norm(extra).includes(norm(rasc0.nomeBase || '')) ? extra : `${rasc0.nomeBase} ${extra}`;
    rasc0.pedeSobrenome = false; rasc0.sobrenomeOk = true; jaMarca = rascOk(rasc0);
  } else if (rasc0.pedeNome && pareceNome) {
    rasc0.nome = capN(txt); rasc0.pedeNome = false; jaMarca = rascOk(rasc0);
  } else if (iaPediuNome && pareceNome) {
    rasc0.nome = capN(txt); // só guarda: o cliente ainda vai ver o resumo e confirmar
  }
  const rasc = { ...(rasc0 || {}) };
  const sistema = await iaContexto(rasc);
  const conteudo = [...hist.filter(m => m.t).map(m => ({ role: m.de === 'cli' ? 'user' : 'model', parts: [{ text: m.t }] })), { role: 'user', parts: [{ text: txt }] }];
  // a conversa precisa começar com o cliente
  while (conteudo.length && conteudo[0].role !== 'user') conteudo.shift();
  let bruto;
  if (simIgual) jaMarca = true;
  if (rasc0.visto && rasc0.visto === chaveR(rasc0) && !temSl && !disseNao && ehConfirma(txt) && curtaM && !OUTRO_ASSUNTO.test(xt)) jaMarca = true; // disse sim pro resumo
  if (jaMarca) bruto = JSON.stringify({ resposta: '', acao: 'agendar' });
  else try { // o Google recebe a conversa sem saber de quem é: nome trocado na ida e desfeito na volta
    const V = sigilo({ nomes: [W.real?.cliNome, nomePerfil(), rasc.nome, rasc0.nomeBase, nmF, W.d?.nome], livres: [...S.barbeiros, ...S.servicos, ...S.produtos].map(x => x.nome).concat(S.bar.nome, nomeZap()), textos: [sistema, ...conteudo.map(m => m.parts[0].text)] });
    bruto = V.volta(await iaChama(chave, V.regras(sistema), conteudo.map(m => ({ ...m, parts: [{ text: m.role === 'user' ? V.cliente(m.parts[0].text) : V.nome(m.parts[0].text) }] })), IA_SCHEMA)); }
  catch (e) { // a IA não respondeu, mas o cliente só confirmou o resumo: o sistema marca sozinho
    if (rascOk(rasc0) && ehConfirma(txt) && !/^(nao|não)\b/.test(norm(txt).trim())) bruto = JSON.stringify({ resposta: '', acao: 'agendar' }); else throw e; }
  let j; try { j = JSON.parse(bruto); } catch { throw new Error('IA respondeu fora do formato'); }
  let resposta = arrumaFala(j.resposta);
  // guarda o que já se sabe
  // o cliente disse "sim" pro resumo que viu: vale o resumo (a IA às vezes troca o dia lendo mensagens antigas)
  const disseSimResumo = rascOk(rasc0) && ehConfirma(txt) && !/^(nao|não)\b/.test(norm(txt).trim());
  if (j.servicoId && !rasc0?.servicoId) { const falou = [txt, ...hist.filter(h => h.de === 'cli').map(h => h.t)].join(' '); if (!svDaFrase(falou) && !(svDaFrase.opcoes || []).some(x => x.id === svDe(j.servicoId)?.id)) delete j.servicoId; }
  if (disseNao) { rasc.visto = ''; if (j.acao === 'agendar') j.acao = 'nenhuma'; }
  if (!disseSimResumo) for (const k of ['servicoId', 'barbeiroId', 'data', 'hora', 'nome']) if (j[k] && !(k === 'nome' && rasc.sobrenomeOk)) {
    let v = String(j[k]).trim();
    if (k === 'data') v = dataIA(v) || ''; else if (k === 'hora') v = horaIA(v) || ''; else if (k === 'barbeiroId') v = barbIA(v) || ''; else if (k === 'servicoId') v = svDe(v)?.id || '';
    if (v) rasc[k] = v;
  }
  if (!disseSimResumo && !OUTRO_ASSUNTO.test(xt.replace(/\b(mudar|trocar|remarc\w*)\b/g, ''))) { const h0 = rasc.hora; poe(rasc); if (!sl.hora && h0 && j.hora && !String(sl.per || '').startsWith('fx:')) rasc.hora = h0; } // o que o cliente escreveu com todas as letras vale mais que o palpite da IA
  if (rasc.hora) rasc.hora = horaLoja(horaIA(rasc.hora));
  if (j.acao === 'remarcar' && j.agId) rasc.remarcarId = String(j.agId).trim();
  W.ia = rasc;
  zLog(`<b>IA</b> entendeu: ${esc(j.acao)}${rasc.servicoId ? ' · ' + esc(S.servicos.find(x => x.id === rasc.servicoId)?.nome || rasc.servicoId) : ''}${rasc.data ? ' · ' + esc(rasc.data) : ''}${rasc.hora ? ' ' + esc(rasc.hora) : ''}`);
  if (j.acao === 'humano' && !naoSabe(txt) && !jaAprendeu(txt, .8)) {
    W.etapa = 'humano'; if (W.real) W.handoff = j.motivo || 'O cliente pediu pra falar com uma pessoa'; else setTimeout(zHandoff, 900);
    zLog(`<b>Passou a conversa pro ${esc(prim(atendCurto()))}</b>.`, 'amb');
    return [{ t: resposta || `Claro! Já chamei um atendente, ele te responde aqui em instantes 👍` }];
  }
  // já aprendeu com o dono: vale a resposta dele, palavra por palavra
  if (['nenhuma', 'perguntar_dono', 'humano'].includes(j.acao)) { const k = jaAprendeu(txt, .8); if (k) { W.handoff = ''; return [{ t: k.r }]; } }
  // não está escrito no sistema: pergunta ao dono em vez de chutar
  if (j.acao === 'perguntar_dono' || (['nenhuma', 'humano'].includes(j.acao) && (naoSabe(txt) || (j.acao === 'nenhuma' && DIZ_QUE_VAI_VER.test(norm(resposta)))))) {
    const falta = (rasc.servicoId || rasc.hora) && !rascOk(rasc) ? [!svDe(rasc.servicoId) && 'o serviço', !dataIA(rasc.data) && 'o dia', !horaIA(rasc.hora) && 'a hora'].filter(Boolean) : [];
    const pg = j.acao === 'perguntar_dono' && String(j.motivo || '').trim().length > 5 ? j.motivo : txt;
    return perguntaAoDono(pg, falta.length ? `Pra marcar, me diz ${listaE(falta)}.` : '');
  }
  if (j.acao === 'cancelar_rascunho') { W.ia = null; W.d = { linkOfer: true }; W.etapa = 'inicio'; return [{ t: resposta || 'Sem problema! Se precisar, é só chamar 💈' }]; }
  if (j.acao === 'perfume') { if (W.real) W.handoff = 'Pediu pra separar perfume: ' + (j.motivo || txt); zLog('<b>Pedido de perfume</b> avisado pro balcão.', 'ok'); return [{ t: resposta || 'Separei pra você! O pessoal deixa no balcão 🙌' }]; }
  // pediu horário marcado (dia, hora, período, "marcar"): não é fila, mesmo que a IA ache que é
  if (j.acao === 'fila' && !/\bfila\b|sem marcar|ordem de chegada/.test(xt) && (sl.hora || sl.data || sl.per || /\b(marc|agend|horario)/.test(xt))) j.acao = 'nenhuma';
  if (j.acao === 'fila') {
    const nome = (rasc.nome || W.real?.cliNome || '').trim();
    const sv = svDe(rasc.servicoId); if (!sv) return [{ t: 'Certo. Qual serviço?', bt: servOpcoes(), titulo: 'Ver serviços' }];
    W.d = { ...(W.d || {}), s: sv };
    if (!nome) return [{ t: resposta || 'Certo. Qual seu nome pra eu te colocar na fila?' }];
    if (sl.b) W.d.filaB = sl.b; return poeNaFila(nome);
  }
  // desmarcar um horário que o cliente já tem: pergunta antes e só cancela depois do "sim"
  const meus = agsDoCliente().prox;
  if (j.acao === 'cancelar_horario' || (rasc0.cancelarId && ehConfirma(txt))) {
    const a = meus.find(x => x.id === (j.agId || rasc0.cancelarId)) || (meus.length === 1 ? meus[0] : null);
    if (!a) return [{ t: meus.length ? `Qual horário você quer desmarcar? ${meus.map(x => `*${rotDia(x.data)} às ${x.hora}*`).join(' ou ')}` : 'Não achei nenhum horário marcado no seu número 🤔 Quer marcar um?' }];
    if (rasc0.cancelarId === a.id && ehConfirma(txt) && !/^(nao|não)\b/.test(norm(txt).trim())) {
      await cancelaZap(a); W.ia = null;
      return [{ t: `Pronto, desmarquei seu horário de ${rotDia(a.data).toLowerCase()} às *${a.hora}* 👍 Quando quiser marcar de novo é só chamar!` }];
    }
    rasc.cancelarId = a.id; W.ia = rasc;
    return [{ t: `Quer mesmo desmarcar ${(a.servicos || []).map(x => x.nome).join(' + ')} com ${curto(barb(a.barbeiroId)?.nome || '')}, ${rotDia(a.data).toLowerCase()} às *${a.hora}*? Se preferir, posso só mudar o horário 😉` }];
  }
  if (rasc.cancelarId && j.acao !== 'cancelar_horario') delete rasc.cancelarId;
  if (j.acao === 'remarcar') {
    const a = meus.find(x => x.id === rasc.remarcarId) || (meus.length === 1 ? meus[0] : null);
    if (!a) { delete rasc.remarcarId; return [{ t: meus.length ? `Qual horário você quer mudar? ${meus.map(x => `*${rotDia(x.data)} às ${x.hora}*`).join(' ou ')}` : 'Não achei horário marcado no seu número 🤔 Quer marcar um novo?' }]; }
    rasc.remarcarId = a.id; if (!rasc.servicoId) rasc.servicoId = (a.servicos || []).map(x => x.id).join('+'); if (!rasc.barbeiroId) rasc.barbeiroId = a.barbeiroId;
    if (!rasc.nome) rasc.nome = a.clienteNome; rasc.sobrenomeOk = true; W.ia = rasc;
    return passo(rasc, txt, sl.data || sl.hora ? '' : `Certo, vamos mudar o de ${rotDia(a.data).toLowerCase()} às ${a.hora}. `);
  }
  // o cliente confirmou o resumo (ou a IA disse que confirmou sem marcar): o sistema marca do mesmo jeito
  const confirmou = ehConfirma(txt) && !/^(nao|não)\b/.test(norm(txt).trim());
  const rascCompleto = rascOk(rasc0), D0 = rasc0.visto && rasc0.visto === chaveR(rasc);
  const dizMarcou = /confirmad|agendad|marcad|te espero|te esperamos|prontinho|ta na agenda|tá na agenda|reservad|garantid|anotad/i;
  if (j.acao !== 'agendar' && D0 && confirmou) j.acao = 'agendar';
  // marcação: quem escreve é o sistema (pergunta certa, com a lista de verdade)
  const mexeu = ['servicoId', 'barbeiroId', 'data', 'hora', 'per'].some(k => String(rasc[k] || '') !== String(rasc0[k] || '')), emAndamento = !!(rasc.servicoId || rasc.data || rasc.hora || rasc.barbeiroId);
  if (primeiroH) rasc.cedo = true; const querM = primeiroH || /semana que vem|proxima semana/.test(xt) || /\b(marc|agend|horario|vaga|encaix|cortar|corte|quero (um|uma|fazer))/.test(xt) || naoConseguiu(txt), q = norm(resposta);
  if (sl.b && sl.b !== 'qualquer' && /\b(ta ai|esta ai|ta la|esta la|veio hoje|trabalha hoje|(ta|esta) trabalhando|chegou|ta na barbearia|(ta|esta) livre)\b/.test(xt)) { W.ia = rasc0; return [{ t: presencaBarb(sl.b) }]; }
  if (j.acao === 'agendar' && !D0) { if (rascOk(rasc) && !OUTRO_ASSUNTO.test(xt) || emAndamento) return passo(rasc, txt); }
  if (j.acao === 'nenhuma' && !mexeu && !querM && !emAndamento && FALA_DE_VAGA.test(q) && !sl.s && !svDaFrase.opcoes && !/servico|barbeiro|dia\b|hora/.test(xt)) return [{ t: 'Como posso ajudar? Se for pra marcar, me diz o serviço, o dia e a hora.' }];
  if (j.acao === 'nenhuma' && !OUTRO_ASSUNTO.test(xt) && (mexeu && (querM || FALA_DE_VAGA.test(q) || dizMarcou.test(q) || PASSOS.includes(W.etapa) || !/\?/.test(txt) || sl.s) || querM || FALA_DE_VAGA.test(q) || (emAndamento && (!resposta || PROMETE.test(q) || dizMarcou.test(q)))))
    if (!soSaudacao(txt) && !/^(td|tudo) (bem|bom|certo)/.test(xt) || emAndamento) return passo(rasc, txt, sl.s && /\b(faz|fazem|trabalham com)\b/.test(xt) ? 'Fazemos sim. ' : naoConseguiu(txt) && !PASSOS.includes(W.etapa) ? 'Sem problema, eu marco pra você. ' : semBarb(txt));
  if (j.acao !== 'agendar' && dizMarcou.test(resposta) && (!meus.length || emAndamento)) return null; // nunca diz que marcou sem ter marcado: o sistema responde no lugar
  if (j.acao === 'agendar' && !rasc.remarcarId) { // a IA quis marcar de novo o que acabou de marcar
    const dt = dataIA(rasc.data), hr = horaIA(rasc.hora), bi = barbIA(rasc.barbeiroId), mesmo = !(W.d?.outra) && meus.find(a => !(rasc.nome && norm(prim(rasc.nome)) !== norm(prim(a.clienteNome || rasc.nome))) && a.data === dt && a.hora === hr && (!bi || bi === 'qualquer' || bi === a.barbeiroId));
    if (mesmo) { W.ia = null; return [{ t: jaMarcadoTxt(mesmo) }]; }
  }
  if (j.acao === 'agendar') {
    // o sistema confere tudo antes de gravar
    const s = svDe(rasc.servicoId);
    const nome = (rasc.nome || nomeCli()).trim();
    const data = dataIA(rasc.data), hora = horaIA(rasc.hora);
    if (!s || !data || !hora) return passo(rasc, txt);
    if (!nome) { rasc.pedeNome = true; W.ia = rasc; return [{ t: 'Pra finalizar, qual seu nome? 😊' }]; }
    // segurança: só grava se na mensagem anterior já estava tudo combinado (o cliente viu o resumo e confirmou)
    if (!rasc.visto || rasc.visto !== chaveR(rasc)) return passo(rasc, txt);
    const bid = barbIA(rasc.barbeiroId) || 'qualquer';
    const ls = await livresZap(data, +s.duracao || 30, bid), ok = ls.find(x => x.h === hora);
    if (!ok) return passo(rasc, txt);
    Object.assign(W.d, { s, data, hora: ok.h, bReal: ok.b, nome, b: bid });
    const velho = rasc.remarcarId && S.ags.find(x => x.id === rasc.remarcarId);
    if (foraDoResumo(W.d)) { rasc.visto = ''; return passo(rasc, ''); } // mudou alguma coisa: mostra de novo antes de marcar
    await zMarca(); const d9 = { ...W.d }; W.ia = null; W.etapa = 'inicio'; W.d = {};
    if (velho) { await cancelaZap(velho, true); return [{ t: `Prontinho, ${prim(nome)}! ✅ Mudei seu horário pra ${rotDia(data).toLowerCase()} às *${ok.h}* com ${curto(barb(ok.b).nome)} (${s.nome}). O de ${rotDia(velho.data).toLowerCase()} às ${velho.hora} foi desmarcado.` }]; }
    const end = S.bar.endereco || '';
    return puxaOutra([{ t: `*Confirmado, ${prim(nome)}!*\n\n${linhasAg(s, ok.b, data, ok.h)}\n\n${fimMarcado(data, ok.h)}` }], d9);
  }
  const nomeJa = (rasc.nome || W.real?.cliNome || '').trim();
  if (rascOk(rasc) && nomeJa && /confirm|confere/i.test(resposta) && /\?/.test(resposta)) return passo(rasc, txt);
  { const erro = resposta && falaConfere(resposta, txt, sistema); if (erro) { zLog(`Segurou uma resposta da IA (${esc(erro)}).`, 'amb'); W.ia = rasc0; return null; } } // o sistema responde no lugar
  // nunca manda de novo a mesma mensagem que acabou de mandar
  const ultimaBot = norm([...(hist || [])].reverse().find(m => m.de !== 'cli')?.t || '').replace(/\s+/g, ' ').trim();
  if (resposta && ultimaBot && norm(resposta).replace(/\s+/g, ' ').trim() === ultimaBot && !/\?/.test(txt)) return emAndamento ? passo(rasc, txt) : [{ t: 'Como posso ajudar?' }];
  if (!resposta && emAndamento) return passo(rasc, txt);
  if (!resposta && W.jaSaudou) return [];
  const opc = Array.isArray(j.opcoes) ? j.opcoes.map(x => String(x).trim()).filter(Boolean).slice(0, 10) : [];
  if (resposta) return [{ t: resposta, ...(opc.length ? { bt: opc, titulo: 'Ver opções' } : {}) }];
  return [{ t: 'Como posso ajudar? Se for pra marcar, me diz o serviço, o dia e a hora.' }];
}

// aviso quando a assistente marca pelo WhatsApp: notificação no computador (com som), aviso na tela e no celular do barbeiro e do dono
function avisoMarcouZap(D) {
  const titulo = `📅 Novo horário pelo WhatsApp`, texto = `${prim(D.nome)} · ${D.s.nome} com ${curto(barb(D.bReal).nome)}, ${rotDia(D.data).toLowerCase()} às ${D.hora}`;
  try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.setValueAtTime(.15, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .6); o.start(); o.stop(a.currentTime + .6); } catch {}
  try {
    const mostra = () => { const n = new Notification(titulo, { body: texto, icon: 'img/logo.png', tag: 'zapag-' + Date.now() }); n.onclick = () => { window.focus(); S.view = 'agenda'; S.dia = D.data; render(); }; };
    if ('Notification' in window) { if (Notification.permission === 'granted') mostra(); else if (Notification.permission !== 'denied') Notification.requestPermission().then(p => p === 'granted' && mostra()); }
  } catch {}
  if (DB.modo === 'firebase') {
    avApi('/avisar', { para: D.bReal, tag: 'zapag-' + Date.now(), url: './?ir=meu', titulo: '📅 Novo horário com você', texto }).catch(() => {});
    avApi('/avisar', { para: 'donos', tag: 'zapagd-' + Date.now(), url: './?ir=agenda', titulo, texto }).catch(() => {});
  }
}
async function zMarca() {
  const D = W.d, dur = +D.s.duracao || 30, id = novoId(), tel = W.real ? W.real.tel : (W.telTeste ||= '74999' + String(Math.floor(100000 + Math.random() * 899999)));
  let cliId = W.real ? (S.clientes.find(c => c.tel && telLimpo(c.tel) === telLimpo(tel))?.id || null) : null;
  const novoCli = W.real && !cliId && D.nome ? (cliId = novoId()) : null; // cliente novo pelo WhatsApp: já entra no cadastro
  const cel = celulas(S.bar, D.hora, dur), slots = cel.map(h => slotId(D.bReal, D.data, h));
  if (zapGrava() || W.real) {
    const ops = [{ op: 'set', col: 'agendamentos', id, data: { data: D.data, hora: D.hora, duracao: dur, barbeiroId: D.bReal, clienteId: cliId, clienteNome: D.nome, clienteTel: tel,
      servicos: (D.s.itens || [D.s]).map(x => ({ id: x.id, nome: x.nome, preco: +x.preco || 0, duracao: +x.duracao || dur })), valor: +D.s.preco || 0, slots, status: 'confirmado', origem: 'whatsapp', criadoEm: new Date().toISOString(), criadoPor: 'assistente' } }];
    if (novoCli) ops.push({ op: 'set', col: 'clientes', id: novoCli, data: { nome: D.nome, tel: telLimpo(tel), visitas: 0, totalGasto: 0, selos: 0, criadoEm: hoje(), origem: 'whatsapp' } });
    cel.forEach((h, i) => ops.push({ op: 'set', col: 'slots', id: slots[i], data: { data: D.data, hora: h, barbeiroId: D.bReal, agId: id } }));
    { const f = D.data === hoje() && !D.outra && naFilaDoTel(); if (f && f.por === 'assistente' && !f.fica) ops.push({ op: 'set', col: 'fila', id: f.id, merge: true, data: { status: 'saiu', saiuEm: agoraISO(), motivoSaida: 'Marcou horário pelo WhatsApp' } }); }
    await DB.batch(ops);
  }
  if (W.real) avisoMarcouZap(D);
  zLog(`<b>Marcou ${esc(D.nome)}</b>: ${esc(D.s.nome)} com ${esc(curto(barb(D.bReal).nome))}, ${rotDia(D.data).toLowerCase()} ${D.hora}. ${zapGrava() ? 'Já aparece na Agenda e no Balcão.' : '(simulação)'}`, 'ok');
  if (D.bReal === 'hugo') zLog('<b>' + DemoMarca.troca('Hugo') + ' foi avisado</b> no celular: "Novo corte com você às ' + D.hora + '".', 'ok');
  zLog('Vai mandar o <b>lembrete automático</b> no WhatsApp 1h antes.');
}

// horários que a assistente marcou com o NOME do barbeiro no lugar do código (não apareciam na Agenda): passa pro barbeiro certo
async function consertaAgsZap() {
  if (!S.barbeiros?.length || DB.modo === 'demo' || !podeCaixaPapel()) return;
  for (const a of S.ags || []) {
    if (a.origem !== 'whatsapp' || S.barbeiros.some(b => b.id === a.barbeiroId) || a._fixTentou) continue;
    a._fixTentou = 1; const bid = barbIA(a.barbeiroId); if (!bid || bid === 'qualquer') continue;
    const cel = celulas(S.bar, a.hora, a.duracao), slots = cel.map(h => slotId(bid, a.data, h));
    const ops = [{ op: 'set', col: 'agendamentos', id: a.id, merge: true, data: { barbeiroId: bid, slots } }];
    (a.slots || []).forEach(sid => ops.push({ op: 'del', col: 'slots', id: sid }));
    cel.forEach((h, i) => ops.push({ op: 'set', col: 'slots', id: slots[i], data: { data: a.data, hora: h, barbeiroId: bid, agId: a.id } }));
    await DB.batch(ops); console.info('Horário do WhatsApp corrigido pro barbeiro', bid, a.id);
  }
}
// desmarca um horário pedido pelo cliente no WhatsApp (libera a agenda e avisa o balcão e o barbeiro)
async function cancelaZap(a, remarcou = false) {
  if (zapGrava() || W.real) {
    const ops = [{ op: 'set', col: 'agendamentos', id: a.id, merge: true, data: { status: 'cancelado', canceladoPor: 'cliente', canceladoEm: new Date().toISOString(), origemCancel: 'whatsapp' } }];
    (a.slots || celulas(S.bar, a.hora, a.duracao).map(h => slotId(a.barbeiroId, a.data, h))).forEach(sid => ops.push({ op: 'del', col: 'slots', id: sid }));
    await DB.batch(ops);
  }
  zLog(`<b>${remarcou ? 'Desmarcou o horário antigo' : 'Desmarcou'}</b> de ${esc(a.clienteNome || '')}: ${rotDia(a.data).toLowerCase()} ${a.hora}. O horário ficou livre.`, 'amb');
  if (W.real && !remarcou) {
    const texto = `${prim(a.clienteNome || 'Cliente')} desmarcou ${rotDia(a.data).toLowerCase()} às ${a.hora} com ${curto(barb(a.barbeiroId)?.nome || '')}`;
    try { toast('❌ ' + texto, 'ok'); if ('Notification' in window && Notification.permission === 'granted') new Notification('❌ Horário desmarcado pelo WhatsApp', { body: texto, icon: 'img/logo.png' }); } catch {}
    if (DB.modo === 'firebase') { avApi('/avisar', { para: a.barbeiroId, tag: 'zapcan-' + a.id, url: './?ir=meu', titulo: '❌ Horário desmarcado', texto }).catch(() => {}); avApi('/avisar', { para: 'donos', tag: 'zapcand-' + a.id, url: './?ir=agenda', titulo: '❌ Horário desmarcado pelo WhatsApp', texto }).catch(() => {}); }
  }
}
async function zFila(nome) {
  const x = W.fila || { b: ativosB()[0], x: agoraMin() };
  const s = W.d?.s || null, n = planoBalcao().fila.filter(f => f.barbeiroId === x.b.id).length + 1;
  if (zapGrava() || W.real) await DB.add('fila', { data: hoje(), nome, tel: W.real?.tel || '', barbeiroId: x.b.id, servicos: s ? [{ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 }] : [], duracao: s ? +s.duracao || 30 : 30, valor: s ? +s.preco || 0 : 0,
    status: 'esperando', ordem: Date.now(), chegada: hhmm(), chegadaEm: agoraISO(), por: 'assistente', origem: 'whatsapp', fica: false }); // ainda não está aqui: sem isso o balcão mostrava "Chegou" e a Bia não avisava a vez dele
  zLog(`<b>Colocou ${esc(nome)} na fila</b> do Balcão (${n}º com ${esc(curto(x.b.nome))}, ~${toHM(x.x)}). Avisa no WhatsApp quando a vez estiver chegando.`, 'ok');
  return { n, bid: x.b.id, t: x.x };
}

// (22/12/2026, Hangel: saiu do menu do cliente. Continua aqui só para o que a HR Smart manda pronto pelo painel, em checaImplantacao)
// ======================================================= IMPORTAR PLANILHAS (Excel, Google Planilhas, CSV ou colar)
const CAMPOS_IMP = {
  clientes: { nome: ['nome', 'cliente'], tel: ['tel', 'fone', 'whats', 'celular', 'contato', 'numero'], nasc: ['nasc', 'aniver'], visitas: ['visita', 'cortes', 'vezes', 'qtd'], obs: ['obs', 'anota'] },
  produtos: { nome: ['produto', 'nome', 'item', 'descri'], categoria: ['categ', 'tipo', 'grupo'], preco: ['preco', 'venda', 'valor'], custo: ['custo', 'compra', 'pago'], estoque: ['estoque', 'qtd', 'quant', 'saldo'] },
  servicos: { nome: ['servi', 'nome', 'corte'], preco: ['preco', 'valor'], duracao: ['tempo', 'durac', 'min'] },
  historico: { tipo: ['tipo'], data: ['data'], hora: ['hora'], barbeiro: ['barbeiro'], cliente: ['cliente'], valor: ['valor'], forma: ['forma', 'pagamento'], descricao: ['descri'] },
};
const ROT_IMP = { nome: 'Nome', tel: 'WhatsApp', nasc: 'Aniversário', visitas: 'Visitas', obs: 'Observação', categoria: 'Categoria', preco: 'Preço', custo: 'Custo', estoque: 'Estoque', duracao: 'Tempo (min)' };
let IM = null;
// ---------- Histórico do caixa (planilhas antigas de cada dia, preparadas pela HR Smart) ----------
// Arquivo .csv com: tipo (atendimento | venda | saida); data; hora; barbeiro; cliente; valor; forma; descricao
// Entra como atendimentos concluídos, vendas e despesas. Em dia que já tem atendimento lançado no sistema, só entra o corte que ainda não está lá (mesmo barbeiro + mesmo cliente ou horário = repetido).
// Pode importar de novo sem duplicar (cada linha vira sempre o mesmo registro).
const HIST_FORMAS = ['pix', 'dinheiro', 'debito', 'credito', 'cartao', 'nao_informado'];
function lerHistorico() {
  const col = c => IM.map.indexOf(c), pega = (l, c) => col(c) < 0 ? '' : String(l[col(c)] ?? '').trim();
  const dataISO = v => { v = String(v).trim(); let m = v.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[0]; m = v.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/); return m ? `${m[3].length === 2 ? '20' + m[3] : m[3]}-${pad(+m[2])}-${pad(+m[1])}` : ''; };
  const donoB = S.acesso?.barbeiroId || ativosB()[0]?.id;
  const acha = n => { const p = norm(n).split(' ')[0]; return p ? S.barbeiros.find(b => norm(b.nome).split(' ')[0] === p) : null; };
  const semB = new Set(), out = [];
  for (const l of IM.linhas) {
    const tipo = norm(pega(l, 'tipo')) || 'atendimento', data = dataISO(pega(l, 'data')), vtxt = String(pega(l, 'valor')).replace(/[^\d,.-]/g, ''), valor = /,/.test(vtxt) ? num(vtxt) : parseFloat(vtxt);
    if (!data || !(valor > 0) || !['atendimento', 'venda', 'saida'].includes(tipo)) continue;
    let barbeiroId = '';
    if (tipo === 'atendimento') { const b = acha(pega(l, 'barbeiro')); if (!b) semB.add(pega(l, 'barbeiro') || '(sem nome)'); barbeiroId = b?.id || donoB; }
    const f = norm(pega(l, 'forma'));
    out.push({ tipo, data, hora: /^\d{1,2}:\d{2}$/.test(pega(l, 'hora')) ? pega(l, 'hora').padStart(5, '0') : '', barbeiroId, cliente: pega(l, 'cliente'), valor: Math.round(valor * 100) / 100, forma: HIST_FORMAS.includes(f) ? f : 'nao_informado', desc: pega(l, 'descricao') });
  }
  return { linhas: out, semB: [...semB] };
}
function pintaHist() {
  if (!IM.linhas.length) { $('#imPrev').innerHTML = '<p class="muted">Escolha o arquivo <b>historico-caixa</b> (.csv) que a HR Smart preparou com as planilhas antigas do caixa. Entram os atendimentos de cada barbeiro, as vendas de bebidas e produtos e as saídas do caixa.</p>'; $('#imInfo').textContent = 'Nada carregado ainda'; $('#imBt').disabled = true; return; }
  const H = IM.hist = lerHistorico(), meses = {};
  for (const x of H.linhas) { const m = meses[x.data.slice(0, 7)] = meses[x.data.slice(0, 7)] || { n: 0, at: 0, vd: 0, sd: 0 }; if (x.tipo === 'atendimento') { m.n++; m.at += x.valor; } else if (x.tipo === 'venda') m.vd += x.valor; else m.sd += x.valor; }
  const porB = {}; H.linhas.filter(x => x.tipo === 'atendimento').forEach(x => porB[x.barbeiroId] = (porB[x.barbeiroId] || 0) + x.valor);
  $('#imPrev').innerHTML = `<div class="tb-wrap"><table class="tb imp-tb"><tr><th>Mês</th><th>Atendimentos</th><th>Serviços</th><th>Vendas</th><th>Saídas</th></tr>
    ${Object.entries(meses).sort().map(([m, x]) => `<tr><td>${mesNome(m)}</td><td>${x.n}</td><td>${brl(x.at)}</td><td>${brl(x.vd)}</td><td>${brl(x.sd)}</td></tr>`).join('')}</table></div>
    <p class="muted">${Object.entries(porB).map(([b, v]) => `<b>${esc(barb(b).nome)}</b>: ${brl(v)}`).join(' · ')}</p>
    ${H.semB.length ? `<p class="muted">Sem cadastro no sistema (entram no nome do dono): ${esc(H.semB.join(', '))}</p>` : ''}
    <p class="muted">Dias que já têm atendimento lançado no sistema ficam de fora, pra não contar duas vezes. A comissão dos meses antigos entra como já paga.</p>`;
  $('#imInfo').innerHTML = `<b>${H.linhas.length}</b> lançamentos prontos pra entrar`;
  $('#imBt').disabled = !H.linhas.length;
}
// Desfaz a importação do histórico: apaga só o que veio das planilhas (importado: true) e tira dos clientes as visitas que vieram delas
async function tirarHistoricoPlanilhas(info) {
  const diz = t => { if (info) info.textContent = t; };
  diz('Procurando o que veio das planilhas…');
  const cols = ['agendamentos', 'vendas', 'despesas', 'retiradas'], ops = [], meses = new Set();
  let nAg = 0;
  for (const col of cols) {
    const docs = await DB.query(col, { campo: 'importado', eq: true });
    for (const d of docs) { ops.push({ op: 'del', col, id: d.id }); if (d.data) meses.add(String(d.data).slice(0, 7)); if (col === 'agendamentos') nAg++; }
  }
  let nCli = 0, nCliDel = 0;
  for (const c of S.clientes) {
    const hd = c.histDias; if (!hd || !Object.keys(hd).length) continue;
    const [v, g] = Object.values(hd).reduce((t, [a, b]) => [t[0] + a, t[1] + b], [0, 0]);
    const vis = Math.max(0, (c.visitas || 0) - v), gasto = Math.max(0, Math.round(((c.totalGasto || 0) - g) * 100) / 100);
    if ((String(c.id).startsWith('hist_c_') || c.origem === 'planilha') && vis <= 0) { ops.push({ op: 'del', col: 'clientes', id: c.id }); nCliDel++; continue; }
    const { id, histDias, ...resto } = c; const novo = { ...resto, visitas: vis, totalGasto: gasto };
    if (hd[novo.ultimaVisita]) delete novo.ultimaVisita;
    ops.push({ op: 'set', col: 'clientes', id, data: novo, merge: false }); nCli++;
  }
  for (const m of meses) if (S.folha.some(x => x.id === 'r_' + m)) ops.push({ op: 'del', col: 'folha', id: 'r_' + m });
  for (let i = 0; i < ops.length; i += 400) { diz(`Tirando… ${Math.min(100, Math.round(i / ops.length * 100))}%`); await DB.batch(ops.slice(i, i + 400)); }
  return { nAg, nCli, nCliDel, total: ops.length };
}
ACT.tirarPlanilhas = async () => {
  if (!dono()) return toast('Só o dono pode fazer isso', 'erro');
  if (!await pergunta('Tirar do sistema tudo o que veio das planilhas do caixa (cortes, vendas, saídas, pagamentos antigos e as visitas dos clientes)? O que foi lançado no próprio sistema continua. Depois dá pra importar as planilhas de novo.', 'Tirar', 'Voltar')) return;
  sheet(`${sh('Tirando o histórico das planilhas', 'Não feche o sistema')}<p class="muted" id="tpInfo">Começando…</p>`);
  try {
    const r = await tirarHistoricoPlanilhas($('#tpInfo'));
    fecharSheet(); toast(r.total ? `Pronto: saíram ${r.nAg} cortes das planilhas e ${r.nCliDel} clientes que só existiam nelas` : 'Não tinha nada das planilhas no sistema', 'ok');
  } catch (e) { console.error(e); fecharSheet(); toast('Não deu pra tirar: ' + (e.code || e.message), 'erro'); }
};
async function importarHistorico(el) {
  const H = IM.hist; if (!H?.linhas.length) return;
  if (!dono() && !IM.hr) return toast('Só o dono importa o histórico', 'erro');
  el.disabled = true; const info = $('#imInfo');
  if (IM.hr?.substituir) { // a HR Smart mandou de novo: primeiro sai o que veio das planilhas antes
    try { await tirarHistoricoPlanilhas(info); } catch (e) { console.error(e); el.disabled = false; return toast('Não deu pra tirar o histórico antigo: ' + (e.code || e.message), 'erro'); }
    for (let i = 0; i < 40 && S.clientes.some(c => c.histDias && Object.keys(c.histDias).length); i++) await new Promise(ok => setTimeout(ok, 250)); // espera a lista de clientes atualizar
  }
  const datas = H.linhas.map(x => x.data).sort(), de = datas[0], ate = datas[datas.length - 1];
  info.textContent = 'Conferindo o que já está no sistema…';
  let ja;
  try { ja = await DB.query('agendamentos', { campo: 'data', de, ate }); } catch (e) { el.disabled = false; return toast('Sem internet pra conferir agora: ' + (e.code || e.message), 'erro'); }
  const doSistema = ja.filter(a => !a.importado && a.status === 'concluido'), diasSistema = new Set(doSistema.map(a => a.data));
  // Dia em que o sistema já estava em uso (ex.: hoje): entra só o corte da planilha que ainda não está no sistema
  // (mesmo barbeiro, mesmo dia e mesmo cliente ou mesmo horário = já lançado, não repete)
  const nrm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, ' ').trim();
  const mesmoCli = (a, b) => { a = nrm(a); b = nrm(b); if (!a || !b) return false; if (a === b) return true; const pa = a.split(/\s+/)[0], pb = b.split(/\s+/)[0]; return pa.length > 2 && pa === pb; };
  const jaLancado = x => doSistema.some(a => a.data === x.data && a.barbeiroId === x.barbeiroId && (mesmoCli(a.clienteNome, x.cliente) || (x.hora && a.hora === x.hora)));
  const pct = b => { const f = S.folha.find(x => x.id === 'b_' + b); return f ? (f.modo === 'fixo' ? 0 : +f.pct || 0) : (S.acessos.find(a => a.barbeiroId === b)?.papel === 'dono' ? 0 : +barb(b).comissao || 0); };
  const ops = [], seq = {}, meses = new Set(), comMes = {}, mesAtual = hoje().slice(0, 7), agora = new Date().toISOString();
  let pulados = 0, n = 0;
  // Clientes das planilhas: cada nome vira (ou soma num) cliente cadastrado, com visitas, quanto gastou e última visita.
  // Guarda o que veio de cada dia (histDias): importar de novo não conta em dobro.
  const cliAcc = new Map(), bonito = t => String(t).trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, w => w.toLowerCase());
  const cliDe = x => {
    const k = nrm(x.cliente); if (k.replace(/\s/g, '').length < 2) return null;
    let c = cliAcc.get(k);
    if (!c) { const ex = S.clientes.find(y => nrm(y.nome) === k); c = { id: ex?.id || 'hist_c_' + slug(k), ex, nome: bonito(x.cliente), dias: {} }; cliAcc.set(k, c); }
    const d = c.dias[x.data] = c.dias[x.data] || [0, 0]; d[0]++; d[1] = Math.round((d[1] + x.valor) * 100) / 100;
    return c.id;
  };
  for (const x of H.linhas) {
    if (diasSistema.has(x.data) && (x.tipo !== 'atendimento' || jaLancado(x))) { pulados++; continue; }
    const k = `${x.data}_${x.tipo}_${x.barbeiroId}`, i = seq[k] = (seq[k] || 0) + 1, dia = x.data.replace(/-/g, '');
    meses.add(x.data.slice(0, 7)); n++;
    if (x.tipo === 'atendimento') {
      const hora = x.hora || toHM(8 * 60 + 30 * (i - 1)), com = Math.round(x.valor * pct(x.barbeiroId)) / 100, clienteId = cliDe(x);
      ops.push({ op: 'set', col: 'agendamentos', id: `hist_${dia}_${x.barbeiroId}_${i}`, data: {
        data: x.data, hora, duracao: 30, barbeiroId: x.barbeiroId, ...(clienteId ? { clienteId } : {}), clienteNome: clienteId ? cliAcc.get(nrm(x.cliente)).nome : (x.cliente || 'Cliente'), servicos: [{ nome: 'Atendimento', preco: x.valor, duracao: 30 }], valor: x.valor,
        status: 'concluido', origem: 'planilha', importado: true, criadoEm: agora,
        pagamento: { forma: x.forma, total: x.valor, servicosTotal: x.valor, produtos: [], desconto: 0, comissao: com, recebidoPor: 'planilha', em: `${x.data}T${hora}:00` } } });
      if (com > 0 && x.data.slice(0, 7) < mesAtual) { const c = comMes[x.data.slice(0, 7) + '|' + x.barbeiroId] = (comMes[x.data.slice(0, 7) + '|' + x.barbeiroId] || 0) + com; }
    } else if (x.tipo === 'venda') {
      ops.push({ op: 'set', col: 'vendas', id: `hist_v_${dia}_${i}`, data: { data: x.data, hora: x.hora, itens: [{ id: '', nome: x.desc || 'Produto', preco: x.valor, custo: 0, qtd: 1 }], total: x.valor, forma: x.forma, por: 'planilha', vendedor: 'Planilha antiga', importado: true } });
    } else {
      ops.push({ op: 'set', col: 'despesas', id: `hist_s_${dia}_${i}`, data: { desc: 'Saída do caixa' + (x.desc ? ': ' + x.desc : ''), valor: x.valor, categoria: 'Outros', data: x.data, por: 'planilha', importado: true } });
    }
  }
  // Pagamento da equipe nos meses antigos: registrado como já feito (foi pago antes do sistema).
  // Mês que era só planilha: todo mundo da equipe (comissão e salário). Mês em que o sistema já estava em uso: só a comissão do que veio da planilha.
  const pag = (mes, pessoa, nome, b, valor) => { const ult = new Date(+mes.slice(0, 4), +mes.slice(5), 0).getDate(); if (valor > 0.004) ops.push({ op: 'set', col: 'retiradas', id: `hist_pag_${mes}_${pessoa}`, data: { tipo: 'pag', pessoa, nome, ...(b ? { barbeiroId: b } : {}), mes, valor: Math.round(valor * 100) / 100, forma: 'importado', data: `${mes}-${pad(ult)}`, hora: '18:00', por: 'planilha', porNome: 'Pago antes do sistema', obs: 'Pago antes do sistema (importação das planilhas)', criadoEm: agora, importado: true } }); };
  const mesesSistema = new Set([...diasSistema].map(d => d.slice(0, 7)));
  for (const mes of [...meses].filter(m => m < mesAtual)) {
    if (!mesesSistema.has(mes)) {
      const conc = ops.filter(o => o.col === 'agendamentos' && o.data.data.startsWith(mes)).map(o => o.data);
      const servFat = conc.reduce((t, a) => t + a.pagamento.total, 0), prodFat = ops.filter(o => o.col === 'vendas' && o.data.data.startsWith(mes)).reduce((t, o) => t + o.data.total, 0);
      // mesmo identificador que a tela Pagamentos usa (carregarPag)
      for (const r of calcFolha(conc, servFat, prodFat)) pag(mes, r.tipo === 'barbeiro' ? 'b_' + r.ref : 'a_' + slug(r.nome), r.nome, r.tipo === 'barbeiro' ? r.ref : '', r.total);
    } else for (const [k, v] of Object.entries(comMes)) { const [m, b] = k.split('|'); if (m === mes) pag(mes, 'b_' + b, barb(b).nome, b, v); }
  }
  let nCli = 0, nCliNovo = 0;
  for (const c of cliAcc.values()) {
    const ant = c.ex || S.clientes.find(y => y.id === c.id), velho = ant?.histDias || {}, novo = { ...velho, ...c.dias };
    const soma = o => Object.values(o).reduce((t, [v, g]) => [t[0] + v, t[1] + g], [0, 0]), [vo, go] = soma(velho), [vn, gn] = soma(novo);
    const ult = Object.keys(novo).sort().pop(), pri = Object.keys(novo).sort()[0];
    ops.push({ op: 'set', col: 'clientes', id: c.id, merge: true, data: {
      ...(ant ? {} : { nome: c.nome, tel: '', selos: 0, criadoEm: pri, origem: 'planilha' }),
      histDias: novo, visitas: Math.max(0, (ant?.visitas || 0) - vo) + vn, totalGasto: Math.round((Math.max(0, (ant?.totalGasto || 0) - go) + gn) * 100) / 100,
      ultimaVisita: (ant?.ultimaVisita || '') > ult ? ant.ultimaVisita : ult } });
    nCli++; if (!ant) nCliNovo++;
  }
  // resumos guardados desses meses são refeitos com o histórico
  for (const m of meses) if (S.folha.some(x => x.id === 'r_' + m)) ops.push({ op: 'del', col: 'folha', id: 'r_' + m });
  try {
    for (let i = 0; i < ops.length; i += 400) { info.textContent = `Importando… ${Math.min(100, Math.round(i / ops.length * 100))}%`; await DB.batch(ops.slice(i, i + 400)); }
  } catch (e) { console.error(e); el.disabled = false; return toast('Erro ao importar: ' + (e.code || e.message), 'erro'); }
  implFeita(`${n} lançamentos, ${nCli} clientes`);
  fecharSheet();
  sheet(`<div class="recibo"><div class="rc-ok">${ICO.check}</div><h2>Histórico importado</h2><p class="rc-v">${n}</p><p class="muted">lançamentos de ${mesNome([...meses].sort()[0], 1).toLowerCase()} a ${mesNome([...meses].sort().pop(), 1).toLowerCase()}${pulados ? ` · ${pulados} ficaram de fora porque já estavam no sistema` : ''}</p>${nCli ? `<p class="rc-prox"><b>${nCli} clientes</b> na lista de Clientes${nCliNovo ? ` (${nCliNovo} novos)` : ''}, com visitas e quanto já gastaram. O WhatsApp de cada um vai sendo completado quando voltarem.</p>` : ''}<div class="acoes col"><button class="btn primary" data-act="fecharRecibo">Ok</button></div></div>`);
}

ACT.importar = () => {
  IM = { tipo: 'clientes', linhas: [], cab: [], map: [] };
  sheet(`${sh('Importar planilha', 'Traga o que vocês já tinham nas planilhas pro sistema')}
    <div class="frm">
      <div class="fld"><span>O que tem nessa planilha?</span><div class="seg" id="imTipo"></div></div>
      <div class="imp-op">
        <label class="imp-arq">${ICO.down}<b>Escolher arquivo</b><small>Excel (.xlsx) ou .csv</small><input type="file" id="imArq" accept=".xlsx,.xls,.csv,.txt" hidden></label>
        <label class="fld imp-col"><span>…ou copie as células na planilha e cole aqui</span><textarea id="imCola" rows="4" placeholder="Nome	WhatsApp	Aniversário&#10;João Silva	(74) 99999-0000	12/03"></textarea></label>
      </div>
      <div id="imPrev"></div>
    </div>
    <div class="sheet-foot"><small class="muted" id="imInfo">Nada carregado ainda</small><button class="btn primary" data-act="imSalvar" id="imBt" disabled>${ICO.check}Importar</button></div>`, 'larga');
  pintaImp();
};
function pintaImp() {
  $('#imTipo').innerHTML = [['clientes', 'Clientes'], ['produtos', 'Produtos'], ['servicos', 'Serviços'], ...(dono() || IM.hr ? [['historico', 'Histórico do caixa']] : [])].map(([k, n]) => `<button class="${IM.tipo === k ? 'on' : ''}" data-act="imTipo" data-t="${k}">${n}</button>`).join('');
  if (IM.tipo === 'historico') return pintaHist();
  if (!IM.linhas.length) { $('#imPrev').innerHTML = ''; return; }
  const campos = Object.keys(CAMPOS_IMP[IM.tipo]), vis = IM.linhas.slice(0, 6);
  $('#imPrev').innerHTML = `<p class="muted">Confira qual coluna é o quê (o sistema já tentou adivinhar):</p><div class="tb-wrap"><table class="tb imp-tb"><tr>${IM.cab.map((h, i) => `<th><select data-in="imMap" data-i="${i}"><option value="">— ignorar —</option>${campos.map(c => `<option value="${c}" ${IM.map[i] === c ? 'selected' : ''}>${ROT_IMP[c]}</option>`).join('')}</select><small>${esc(h || 'coluna ' + (i + 1))}</small></th>`).join('')}</tr>
    ${vis.map(l => `<tr>${IM.cab.map((_, i) => `<td>${esc(l[i] || '')}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const ok = IM.map.includes('nome'), n = IM.linhas.filter(l => (l[IM.map.indexOf('nome')] || '').trim()).length;
  $('#imInfo').innerHTML = ok ? `<b>${n}</b> ${IM.tipo === 'clientes' ? 'clientes' : IM.tipo === 'produtos' ? 'produtos' : 'serviços'} prontos pra entrar` : '<span class="neg">Escolha qual coluna é o Nome</span>';
  $('#imBt').disabled = !ok || !n;
}
function lerTabela(txt) {
  const linhas = txt.replace(/\r/g, '').split('\n').filter(l => l.trim());
  if (!linhas.length) return [];
  const sep = ['\t', ';', ','].map(d => [d, linhas[0].split(d).length]).sort((a, b) => b[1] - a[1])[0][0];
  const parse = l => { if (sep !== ',') return l.split(sep).map(x => x.trim()); const out = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; };
  return linhas.map(parse);
}
function carregarImp(tab) {
  tab = tab.filter(l => l.some(x => String(x ?? '').trim())).map(l => l.map(x => String(x ?? '').trim()));
  if (!tab.length) return toast('Não achei dados nessa planilha', 'erro');
  const regras = CAMPOS_IMP[IM.tipo], achou = h => { const n = norm(h); return Object.keys(regras).find(c => regras[c].some(r => n.includes(r))) || ''; };
  const temCab = tab[0].some(h => achou(h)) && !tab[0].some(h => /\d{4,}/.test(h.replace(/\D/g, '')));
  IM.cab = temCab ? tab[0] : tab[0].map((_, i) => `coluna ${i + 1}`);
  IM.linhas = temCab ? tab.slice(1) : tab;
  const usados = new Set(); IM.map = IM.cab.map(h => { const c = temCab ? achou(h) : ''; if (!c || usados.has(c)) return ''; usados.add(c); return c; });
  if (!temCab) { // sem cabeçalho: adivinha pelo conteúdo
    const amostra = IM.linhas[0]; IM.map = amostra.map((v, i) => { const d = v.replace(/\D/g, ''); const c = !usados.has('nome') && /[a-zà-ú]{3}/i.test(v) ? 'nome' : IM.tipo === 'clientes' && d.length >= 10 && !usados.has('tel') ? 'tel' : ''; if (c) usados.add(c); return c; });
  }
  pintaImp();
}
ACT.imTipo = el => { IM.tipo = el.dataset.t; if (IM.raw) carregarImp(IM.raw); else pintaImp(); };
IN.imMap = el => { IM.map[+el.dataset.i] = el.value; pintaImp(); };
document.addEventListener('input', e => { if (e.target.id === 'imCola' && IM) { IM.raw = lerTabela(e.target.value); carregarImp(IM.raw); } });
document.addEventListener('change', async e => {
  if (e.target.id !== 'imArq' || !e.target.files?.[0] || !IM) return;
  const f = e.target.files[0];
  try {
    if (/\.(xlsx|xls)$/i.test(f.name)) {
      if (!window.XLSX) await new Promise((ok, err) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'; sc.onload = ok; sc.onerror = err; document.head.appendChild(sc); });
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: true });
      IM.raw = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
    } else IM.raw = lerTabela(await f.text());
    carregarImp(IM.raw); toast(`${f.name} carregado`, 'ok');
  } catch (err) { console.error(err); toast('Não consegui ler esse arquivo', 'erro'); }
});
// ---- IMPLANTAÇÃO mandada pela HR Smart (painel): a planilha já vem pronta, é só tocar em Importar
// Programa do Windows reinstalado (ou computador novo): volta sozinho como balcão, com a mesma senha do administrador.
// Nunca abre como administrador sem senha num computador que já era balcão.
function garanteBalcao() {
  if (DB.modo !== 'firebase' || S.acesso?.papel !== 'dono' || ehCelular()) return;
  const cfg = (S.folha || []).find(x => x.id === 'balcao') || {};
  if (cfg.pin && !LS.getItem('bb_pin')) LS.setItem('bb_pin', cfg.pin);
  const dec = LS.getItem('bb_balcao');
  // computador (programa do Windows ou navegador) de uma barbearia que já tem senha do balcão: abre travado
  if ((dec === null || (dec === '0' && window.desktop && cfg.programa)) && (cfg.programa || cfg.pin)) { LS.setItem('bb_balcao', '1'); SS.set('bb_admin', null); document.getElementById('updB')?.remove(); render(); toast(`Modo balcão ligado: tela do ${prim(nomeAtend())}`, 'ok'); }
  else if (dec === null && !document.getElementById('updB')) {
    document.body.insertAdjacentHTML('beforeend', `<div id="updB" class="upd"><span>${ICO.lock}<b>Este computador está como administrador. É o notebook do balcão?</b></span><button class="btn primary sm" id="updBBt">Travar como balcão</button><button class="ib" id="updBX" aria-label="Não">${ICO.x}</button></div>`);
    document.getElementById('updBBt').onclick = async () => { document.getElementById('updB')?.remove(); await ACT.balcaoToggle(); };
    document.getElementById('updBX').onclick = () => { LS.setItem('bb_balcao', '0'); document.getElementById('updB')?.remove(); };
  }
}
async function checaImplantacao() {
  garanteBalcao(); setTimeout(garanteBalcao, 5000); // a configuração do balcão pode chegar uns segundos depois
  if (S._implOk || S.acesso?.papel !== 'dono') return; S._implOk = true;
  let l = []; try { l = (await DB.query('/implantacoes', { campo: 'bid', eq: DB.bid })).filter(x => x.status === 'pendente'); } catch { return; }
  if (!l.length) return;
  const x = l.sort((a, b) => (a.criadoEm || '').localeCompare(b.criadoEm || ''))[0];
  const NOME = { historico: 'o histórico das planilhas (cortes, caixa e clientes)', clientes: 'a lista de clientes', produtos: 'os produtos', servicos: 'os serviços e preços' };
  document.getElementById('updI')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="updI" class="upd impl"><span>${ICO.down}<b>A HR Smart mandou ${esc(NOME[x.tipo] || 'uma planilha')}${l.length > 1 ? ` (+${l.length - 1})` : ''}</b></span><button class="btn primary sm" id="updIBt">Ver e importar</button><button class="ib" id="updIX" aria-label="Depois">${ICO.x}</button></div>`);
  document.getElementById('updIX').onclick = () => document.getElementById('updI')?.remove();
  document.getElementById('updIBt').onclick = async ev => {
    ev.target.disabled = true; ev.target.textContent = 'Abrindo…';
    try {
      const ps = (await DB.query(`/implantacoes/${x.id}/partes`)).sort((a, b) => +a.id - +b.id), txt = ps.map(p => p.d || '').join('');
      document.getElementById('updI')?.remove();
      ACT.importar(); IM.tipo = x.tipo; IM.hr = x; IM.raw = lerTabela(txt); carregarImp(IM.raw);
      toast('Confira e toque em Importar', 'ok');
    } catch (e) { console.error(e); ev.target.disabled = false; ev.target.textContent = 'Ver e importar'; toast('Não consegui abrir: ' + (e.code || e.message), 'erro'); }
  };
}
function implFeita(resultado) {
  const x = IM?.hr; if (!x) return;
  DB.set('/implantacoes', x.id, { status: 'importado', importadoEm: new Date().toISOString(), resultado }).catch(() => {});
  S._implOk = false; setTimeout(checaImplantacao, 3000); // se tiver outra planilha mandada, oferece a próxima
}
ACT.imSalvar = async el => {
  if (IM.tipo === 'historico') return importarHistorico(el);
  const pega = (l, c) => { const i = IM.map.indexOf(c); return i < 0 ? '' : String(l[i] || '').trim(); };
  const dinheiro = v => num(String(v).replace(/[^\d,.-]/g, ''));
  const nascISO = v => { const m = String(v).match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/); if (!m) return ''; const a = m[3] ? (m[3].length === 2 ? '19' + m[3] : m[3]) : '2000'; return `${a}-${pad(+m[2])}-${pad(+m[1])}`; };
  const ops = []; let novos = 0, atual = 0;
  for (const l of IM.linhas) {
    const nome = pega(l, 'nome').replace(/\s+/g, ' '); if (!nome) continue;
    if (IM.tipo === 'clientes') {
      const tel = telLimpo(pega(l, 'tel')), ex = S.clientes.find(c => (tel && telLimpo(c.tel) === tel) || norm(c.nome) === norm(nome));
      const d = { nome, ...(tel ? { tel } : {}), ...(pega(l, 'nasc') ? { nasc: nascISO(pega(l, 'nasc')) } : {}), ...(pega(l, 'obs') ? { obs: pega(l, 'obs') } : {}) };
      const vis = parseInt(pega(l, 'visitas')) || 0;
      if (ex) { ops.push({ op: 'set', col: 'clientes', id: ex.id, data: { ...d, ...(vis > (ex.visitas || 0) ? { visitas: vis } : {}) }, merge: true }); atual++; }
      else { ops.push({ op: 'set', col: 'clientes', id: novoId(), data: { ...d, visitas: vis, totalGasto: 0, selos: Math.min(vis % (cfgFid().meta || 10), 99), criadoEm: hoje(), origem: 'planilha' } }); novos++; }
    } else if (IM.tipo === 'produtos') {
      const ex = S.produtos.find(p => norm(p.nome) === norm(nome)), cat = pega(l, 'categoria'), catOk = CATS_PROD.find(c => norm(cat).includes(norm(c).slice(0, 5))) || (/perfum/i.test(nome + cat) ? 'Perfumes' : /cerveja|refri|agua|água|energ|suco|lata/i.test(nome + cat) ? 'Bebidas' : 'Barba e cabelo');
      const d = { nome, ...(cat || !ex ? { categoria: catOk } : {}), ...(pega(l, 'preco') ? { preco: dinheiro(pega(l, 'preco')) } : {}), ...(pega(l, 'custo') ? { custo: dinheiro(pega(l, 'custo')) } : {}), ...(pega(l, 'estoque') ? { estoque: parseInt(pega(l, 'estoque')) || 0 } : {}) };
      if (ex) { ops.push({ op: 'set', col: 'produtos', id: ex.id, data: d, merge: true }); atual++; } else { ops.push({ op: 'set', col: 'produtos', id: novoId(), data: { estoque: 0, minimo: 2, vitrine: catOk === 'Perfumes', ...d } }); novos++; }
    } else {
      const ex = S.servicos.find(x => norm(x.nome) === norm(nome));
      const d = { nome, ...(pega(l, 'preco') ? { preco: dinheiro(pega(l, 'preco')) } : {}), ...(pega(l, 'duracao') ? { duracao: parseInt(pega(l, 'duracao')) || 30 } : {}) };
      if (ex) { ops.push({ op: 'set', col: 'servicos', id: ex.id, data: d, merge: true }); atual++; } else { ops.push({ op: 'set', col: 'servicos', id: novoId(), data: { duracao: 30, preco: 0, ativo: true, ordem: S.servicos.length + novos + 1, ...d } }); novos++; }
    }
  }
  el.disabled = true;
  try { for (let i = 0; i < ops.length; i += 400) await DB.batch(ops.slice(i, i + 400)); }
  catch (e) { console.error(e); el.disabled = false; return toast('Erro ao importar: ' + (e.code || e.message), 'erro'); }
  implFeita(`${novos} novos, ${atual} atualizados`);
  fecharSheet(); if (IM.tipo === 'produtos') vitrineDepois();
  sheet(`<div class="recibo"><div class="rc-ok">${ICO.check}</div><h2>Planilha importada</h2><p class="rc-v">${novos + atual}</p><p class="muted">${novos} novos · ${atual} atualizados (não duplica quem já existia)</p><div class="acoes col"><button class="btn primary" data-act="fecharRecibo">Ok</button></div></div>`);
};

// ======================================================= MENSALIDADE DO SISTEMA (lembrete da HR Smart, só o administrador vê)
async function carregarLicenca() {
  if (!S.acesso) return;
  try {
    if (DB.modo === 'demo' && !DemoMarca.bitt) S.lic = null;   // quem está conhecendo não vê a mensalidade de outra barbearia
    else if (DB.modo === 'demo') { const h = hoje(); S.lic = { empresa: 'HR Smart', mes: h.slice(0, 7), venc: h.slice(0, 8) + '10', valor: 20, permuta: '2 cortes', status: h.slice(8) > '10' ? 'atrasada' : h.slice(8) >= '05' ? 'vence' : 'aberta', lembrete: true, pix: '', contato: '', parceiro: { nome: 'Giliard Hangel', tel: '5574999990000', credito: 80, valorUso: 40, desc: 'Corte, barba e sobrancelha' } }; }
    else S.lic = await DB.get('/licencas', DB.bid);
  } catch { S.lic = S.lic || null; } // não leu agora: vale a última resposta
  const te = window.HRPedido?.teste(S.lic, S.bar?.criadoEm); if (te && te.falta < 1 && !S.lic.bloqueado) Object.assign(S.lic, { bloqueado: true, motivo: 'Para continuar usando, fale com a HR Smart.' }); // acabou o teste grátis
  if (S.lic?.bloqueado) return telaSuspensa(); if (te && dono() && !travado() && DB.modo === 'firebase') HRPedido.avisaTeste(te, cfgPedido());
  if (S.prontos?.has?.('bar')) render();
}
function bannerLic() {
  const l = S.lic; if (!l || !dono() || !l.lembrete || !['vence', 'hoje', 'atrasada'].includes(l.status) || l.informado) return '';
  const d = diasEntre(hoje(), l.venc), quando = d < 0 ? `venceu dia ${dataCurta(l.venc)}` : d === 0 ? 'vence hoje' : `vence dia ${dataCurta(l.venc)}`;
  return `<button class="lic-b ${d < 0 ? 'atr' : ''}" data-act="verLic"><span class="lic-i">${ICO.cash}</span><span><b>Mensalidade do sistema · ${quando}</b><small>${l.valor ? brl(l.valor) : ''}${l.valor && l.permuta ? ' + ' : ''}${esc(l.permuta || '')} · HR Smart</small></span><i class="btn sm">Pagar com Pix</i></button>`;
}
// Liberou no painel: a tela volta sozinha, sem fechar e abrir
let vigiaSusp = 0;
function esperaLiberar() { if (vigiaSusp || DB.modo === 'demo') return; vigiaSusp = setInterval(async () => { if (document.visibilityState !== 'visible') return; const l = await DB.get('/licencas', DB.bid).catch(() => undefined); if (l === undefined || l?.bloqueado) return; const t = window.HRPedido?.teste(l, S.bar?.criadoEm); if (!t || t.falta > 0) location.reload(); }, 60e3); }
function telaSuspensa() {
  esperaLiberar(); $('#bv')?.remove();
  Object.values(unsubs).forEach(u => { try { u?.(); } catch {} });
  $('#app').hidden = true; $('#boot').hidden = true; const l = $('#login'); l.hidden = false;
  l.innerHTML = `<div class="login-card">${S.bar?.logo ? `<img class="login-logo" src="${esc(S.bar.logo)}" alt="">` : ''}<h2>${S.lic.plano === 'teste' ? 'Seu teste grátis terminou' : 'Sistema suspenso'}</h2>
    <p class="muted">${esc(S.lic.motivo || 'O acesso a este sistema está suspenso no momento.')}</p><p class="muted">Seus dados estão guardados e voltam assim que for liberado.</p>
    ${S.lic.contato ? `<a class="btn primary full" target="_blank" rel="noopener" href="${waLink(S.lic.contato, 'Oi! O sistema da ' + (S.bar?.nome || 'barbearia') + ' ' + (S.lic.plano === 'teste' ? 'terminou o teste grátis e quero continuar.' : 'está suspenso. Pode me ajudar?'))}">${ICO.wa}Falar com a HR Smart</a>` : ''}
    <button class="btn ghost full" data-act="logout">Sair</button></div>`;
}
ACT.verLic = async () => {
  const l = S.lic; if (!l) return;
  let qr = ''; if (l.pix) { try { qr = qrSvg(l.pix); } catch {} }
  const [y, m] = (l.mes || hoje().slice(0, 7)).split('-').map(Number);
  sheet(`${sh('Mensalidade do sistema', `HR Smart · ${MES_LONGO[m - 1]} de ${y}`)}
    <div class="lic-f">
      <div class="lf-l"><span>Vencimento</span><b>${l.venc ? parseYmd(l.venc).toLocaleDateString('pt-BR') : '—'}</b></div>
      ${l.permuta ? `<div class="lf-l"><span>Permuta</span><b>${esc(l.permuta)}</b></div>` : ''}
      <div class="lf-v"><span>Valor</span><b>${brl(l.valor || 0)}</b></div>
      ${l.pix ? `<div class="lf-pix"><div class="lf-qr">${qr}</div><p>Abra o app do banco → Pix → Ler QR Code, ou copie o código:</p><button class="btn" data-act="copiarLicPix">${ICO.copy}Copiar Pix copia e cola</button></div>` : DB.modo === 'demo' ? '<p class="muted">No sistema real aparece aqui o QR Code do Pix com o valor certo.</p>' : ''}
    </div>
    <div class="acoes col"><button class="btn primary" data-act="licPaguei">${ICO.check}Já paguei</button>${l.contato ? `<a class="btn ghost" target="_blank" rel="noopener" href="${waLink(l.contato, 'Oi, Hangel! Sobre a mensalidade do sistema da barbearia:')}">${ICO.wa}Falar com a HR Smart</a>` : ''}</div>`);
};
ACT.copiarLicPix = async () => { try { await navigator.clipboard.writeText(S.lic.pix); toast('Pix copiado', 'ok'); } catch { abrirLink('https://wa.me/?text=' + encodeURIComponent(S.lic.pix), 'Pix copia e cola', 'Mandar pra mim no WhatsApp', S.lic.pix); } };
ACT.licPaguei = async () => {
  try { if (DB.modo !== 'demo') await DB.set('/licencas', DB.bid, { informado: true, informadoEm: new Date().toISOString(), informadoPor: DB.user.email }, true); S.lic = { ...S.lic, informado: true }; fecharSheet(); render(); toast('Obrigado! A HR Smart vai confirmar o pagamento', 'ok'); }
  catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); }
};

// ======================================================= AVISOS NO CELULAR (notificação mesmo com o app fechado)
const AVISOS_URL = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev';
const VAPID_PUB = 'BMe7y2BL1XpR_90kEGlB3dOTKc0cN7s3youwt2qOxoxjkXcKhLn_44sHU3-HADHaUeWeXQLn-aI3-m1dPkNhGQE';
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64uBytes = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
async function avApi(rota, corpo = {}) {
  const idToken = await DB.token(); if (!idToken) throw new Error('sem login');
  const r = await fetch(AVISOS_URL + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken, ...corpo }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'erro ' + r.status); return j;
}
async function minhaInscricao() { if (!pushOk()) return null; try { const reg = await navigator.serviceWorker.ready; return await reg.pushManager.getSubscription(); } catch { return null; } }
const nomeAparelho = () => { const u = navigator.userAgent; return /iphone/i.test(u) ? 'iPhone' : /android/i.test(u) ? 'Celular Android' : /windows/i.test(u) ? 'Computador Windows' : /mac/i.test(u) ? 'Mac' : 'Aparelho'; };
const ios = () => /iphone|ipad/i.test(navigator.userAgent);
function exemploAviso() {
  const b = S.barbeiros.find(x => x.id === meuBarbeiro()) || ativosB()[0], pn = (b?.nome || DB.user?.nome || '').split(' ')[0];
  return { t: `✂️ ${pn}, cliente novo pra você`, c: `João Pedro · Corte + Barba · hoje às ${toHM(Math.min(18 * 60, Math.ceil((agoraMin() + 40) / 30) * 30))}` };
}
ACT.cfgAvisos = async () => {
  const sub = await minhaInscricao(), on = !!sub && Notification.permission === 'granted' && (DB.modo === 'demo' || LS.getItem('bb_av') === '1'), ex = exemploAviso();
  const bloq = 'Notification' in window && Notification.permission === 'denied';
  sheet(`${sh('Avisos no celular', 'Quando entrar cliente novo pra você, o celular apita na hora, mesmo com o app fechado')}
    <div class="av-prev"><div class="hv-n"><img src="${esc(S.bar?.logo || 'icons/hr-192.png')}" alt=""><div><small>${esc(S.bar?.nome || 'Barbearia')} · agora</small><b>${esc(ex.t)}</b><span>${esc(ex.c)}</span></div></div><p class="muted">É assim que o aviso chega no celular</p></div>
    <div class="set">
      <div class="set-i st"><i class="av-dot ${on ? 'on' : ''}"></i><span><b>${on ? 'Ligado neste aparelho' : 'Desligado neste aparelho'}</b><small>${on ? nomeAparelho() + ' recebe os avisos de cliente novo e da fila' : 'Ligue em cada celular que deve receber (o seu e o do outro barbeiro)'}</small></span></div>
    </div>
    <ul class="av-lista"><li>${ICO.agenda}<span><b>Cliente marcou com você</b><small>Pelo balcão, pelo WhatsApp ou pelo link do Instagram</small></span></li><li>${ICO.users}<span><b>Chegou cliente na fila pra você</b><small>Diz se ele vai esperar no salão ou que horas volta</small></span></li></ul>
    ${!pushOk() ? `<p class="aviso-demo">${ios() ? 'No iPhone os avisos só funcionam com o sistema instalado: Safari → Compartilhar → Adicionar à Tela de Início. Depois abra pelo ícone e ligue aqui.' : 'Este navegador não aceita avisos. Use o Chrome.'}</p>` : bloq ? '<p class="aviso-demo">Os avisos estão bloqueados neste navegador. Toque no cadeado ao lado do endereço → Notificações → Permitir, e volte aqui.</p>' : ''}
    <div class="acoes col">${on ? `<button class="btn primary" data-act="avTeste">${ICO.bell}Mandar um aviso de teste</button><button class="btn ghost" data-act="avDesligar">Desligar neste aparelho</button>` : `<button class="btn primary" data-act="avAtivar" ${!pushOk() || bloq ? 'disabled' : ''}>${ICO.bell}Ligar os avisos neste celular</button>`}</div>`);
};
ACT.avAtivar = async el => {
  if (el) el.disabled = true;
  try {
    const p = await Notification.requestPermission(); if (p !== 'granted') { toast('Permita as notificações pra receber os avisos', 'erro'); return ACT.cfgAvisos(); }
    const reg = await navigator.serviceWorker.ready;
    if (DB.modo === 'demo') { reg.showNotification(exemploAviso().t, { body: exemploAviso().c, icon: S.bar?.logo || 'icons/hr-192.png', badge: 'icons/badge-96.png', tag: 'teste', vibrate: [200, 100, 200] }); toast('Na demonstração o aviso aparece assim. No sistema real chega mesmo com o app fechado', 'ok'); return ACT.cfgAvisos(); }
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(VAPID_PUB) });
    await avApi('/inscrever', { sub: sub.toJSON(), aparelho: nomeAparelho() });
    LS.setItem('bb_av', '1'); toast('Avisos ligados neste aparelho', 'ok'); ACT.cfgAvisos();
    avApi('/teste').catch(() => {});
  } catch (e) { console.error(e); toast('Não consegui ligar os avisos: ' + e.message, 'erro'); if (el) el.disabled = false; }
};
ACT.avTeste = async el => {
  if (DB.modo === 'demo') { const reg = await navigator.serviceWorker.ready; const ex = exemploAviso(); reg.showNotification(ex.t, { body: ex.c, icon: S.bar?.logo || 'icons/hr-192.png', badge: 'icons/badge-96.png', tag: 'teste' }); return; }
  if (el) el.disabled = true;
  try { const r = await avApi('/teste'); toast(r.enviados ? `Aviso enviado pra ${r.enviados} aparelho${r.enviados > 1 ? 's' : ''}` : 'Nenhum aparelho recebeu. Desligue e ligue de novo', r.enviados ? 'ok' : 'erro'); }
  catch (e) { toast('Erro: ' + e.message, 'erro'); } finally { if (el) el.disabled = false; }
};
ACT.avDesligar = async () => {
  const sub = await minhaInscricao(); if (sub) { avApi('/sair', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe().catch(() => {}); }
  LS.removeItem('bb_av'); toast('Avisos desligados neste aparelho'); ACT.cfgAvisos();
};
// Quem lança o cliente (o Breno no balcão, o próprio barbeiro ou o link) dispara o aviso; o servidor não repete
const AVISADOS = new Set((() => { try { return JSON.parse(LS.getItem('bb_avisados') || '[]'); } catch { return []; } })());
function quandoTxt(d) { const h = hoje(); return d === h ? 'hoje' : d === addDays(h, 1) ? 'amanhã' : `${DOW[parseYmd(d).getDay()].toLowerCase()} ${dataCurta(d)}`; }
function msgAviso(tipo, x) {
  const b = S.barbeiros.find(y => y.id === x.barbeiroId), pn = b ? curto(b.nome).split(' ')[0] : '', serv = (x.servicos || []).map(s => s.nome).join(' + ') || 'Corte';
  if (tipo === 'ag') return { para: x.barbeiroId || 'barbeiros', tag: 'ag-' + x.id, url: './?ir=agenda', titulo: `✂️ ${pn ? pn + ', cliente' : 'Cliente'} novo pra você`, texto: `${x.clienteNome} · ${serv} · ${quandoTxt(x.data)} às ${x.hora}${x.origem === 'online' ? ' · marcou pelo link' : ''}${x.status === 'pendente' ? ' (falta confirmar)' : ''}` };
  return { para: x.barbeiroId || 'barbeiros', tag: 'fl-' + x.id, url: './?ir=balcao', titulo: x.origem === 'whatsapp' && x.fica === false ? `💈 ${pn ? pn + ', cliente' : 'Cliente'} na sua fila pelo WhatsApp` : `💈 ${pn ? pn + ', chegou' : 'Chegou'} cliente pra você`, texto: `${x.nome} · ${serv} · ${x.fica === false && x.voltaAs ? 'volta às ' + x.voltaAs : x.fica === false ? 'ainda não chegou' : 'esperando no salão'}` };
}
function dispararAvisos(tipo, arr) {
  if (DB.modo !== 'firebase' || !S.acesso) return;
  const agora = Date.now(), novos = [];
  for (const x of arr) {
    const k = tipo + '-' + x.id; if (AVISADOS.has(k)) continue;
    const em = Date.parse(tipo === 'ag' ? x.criadoEm : x.chegadaEm); if (!em || agora - em > 15 * 60e3) continue;
    AVISADOS.add(k);
    if (tipo === 'ag' && (x.origem === 'chegada' || ['cancelado', 'faltou', 'concluido', 'atendendo'].includes(x.status))) continue;
    if (tipo === 'fl' && x.status !== 'esperando' && x.status !== 'chamado' && x.status) continue;
    novos.push(x);
  }
  if (!novos.length) return;
  try { LS.setItem('bb_avisados', JSON.stringify([...AVISADOS].slice(-300))); } catch {}
  novos.forEach(x => avApi('/avisar', msgAviso(tipo, x)).catch(e => console.warn('aviso', e.message)));
}

// ======================================================= INSTALAR NO COMPUTADOR
// Programa de Windows: um geral (HR Smart Barbearia) e os com a marca de cada cliente
const INSTALADORES = { bittencourtt: 'Bittencourtt-Instalador.exe' }; // marcas em desktop-barbearia/marcas
const nomeExe = () => INSTALADORES[Object.keys(INSTALADORES).find(k => String(DB.bid || '').startsWith(k) || String(S.bar?.nome || '').toLowerCase().includes(k)) || ''] || 'Barbearia-HR-Smart-Instalador.exe';
const exeUrl = () => 'https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/latest/download/' + nomeExe();
// Nome e logo da barbearia na aba do navegador e no ícone do celular (iPhone)
function marcaDaBarbearia() {
  try {
    if (S.bar?.nome) document.title = S.bar.nome;
    const mk = { nome: S.bar.nome, cidade: (S.bar.cidade || '').replace(/ - /, ' · '), logo: S.bar.logo || '', cor: S.bar.cor || '', som: S.bar.somAb || '', anim: S.bar.animAb || '' };
    try { if (DB.modo !== 'demo') LS.setItem('bb_marca', JSON.stringify(mk)); } catch {}
    window.introMarca?.(mk);
    const ic = S.bar?.logo; if (!ic) return; // sem logo do cliente: fica a da HR Smart
    const abs = new URL(ic, location.href).href;
    document.querySelectorAll('link[rel="apple-touch-icon"], link[rel="icon"]').forEach(l => l.href = abs);
    // ícone do app instalado: manifesto com a logo do cliente (vale ao instalar; quem já instalou com a da HR Smart reinstala uma vez)
    if (S._mfLogo !== abs) {
      S._mfLogo = abs;
      const base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, ''), tipo = /^data:image\/jpe?g/.test(abs) || /\.jpe?g($|\?)/i.test(abs) ? 'image/jpeg' : 'image/png';
      const mf = { id: base + 'index.html', name: S.bar.nome, short_name: String(S.bar.nome || 'Barbearia').slice(0, 24), start_url: base + 'index.html', scope: base, display: 'standalone', background_color: '#0e0f11', theme_color: '#0e0f11', lang: 'pt-BR',
        icons: [{ src: abs, sizes: '256x256', type: tipo, purpose: 'any' }] };
      const l = document.querySelector('link[rel="manifest"]'); if (l) l.href = URL.createObjectURL(new Blob([JSON.stringify(mf)], { type: 'application/manifest+json' }));
    }
  } catch {}
}
const instalado = () => { if (window.desktop) return true; try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch { return false; } };
// Botões na tela (notebook antigo: F5/F11 fazem outra coisa sem a tecla Fn)
const blocoTela = () => `<div class="tela-bt"><button class="btn" data-act="telaAtualizar">${ICO.refresh || '⟳'}Atualizar</button><button class="btn" data-act="telaCheia">⛶ Tela cheia</button><button class="btn" data-act="telaZoom" data-d="-1">A−</button><span class="tela-z">${Math.round(zoomTela() * 100)}%</span><button class="btn" data-act="telaZoom" data-d="1">A+</button></div>`;
const blocoInstalar = () => window.desktop ? `<div class="set-i st">${ICO.check}<span><b>Programa para Windows</b><small>Versão ${esc(window.desktop.versao || '')} · use os botões abaixo pra atualizar, tela cheia e tamanho da letra</small></span></div>${blocoTela()}` : !ehCelular() ? blocoTela() + (instalado() ? '' : `<button class="set-i destaque" data-act="instalar">${ICO.down}<span><b>Instalar no computador</b><small>Vira um programa: ícone na área de trabalho</small></span></button>`) : instalado() ? '' : `<button class="set-i destaque" data-act="instalar">${ICO.down}<span><b>Instalar no computador</b><small>Vira um programa: ícone na área de trabalho e janela própria. Também serve pro celular</small></span>${ICO.r}</button>`;
ACT.instalar = async () => {
  if (window.HRInstalar?.celular) return HRInstalar.abre({ nome: S.bar?.nome || 'Barbearia', sub: 'Aplicativo da equipe', depois: HRInstalar.iphone ? 'Depois, abra pelo ícone novo e entre de novo. É só na primeira vez.' : 'Depois, é só abrir pelo ícone.' });
  const e = window._installEvt;
  if (e && !/windows/i.test(navigator.userAgent)) { e.prompt(); const r = await e.userChoice.catch(() => ({})); window._installEvt = null; if (r.outcome === 'accepted') { toast('Instalado! O ícone fica na área de trabalho e no menu Iniciar', 'ok'); marcaPasso('instalar'); } render(); return; }
  const ua = navigator.userAgent, ios = /iphone|ipad/i.test(ua), and = /android/i.test(ua), win = /windows/i.test(ua);
  if (win) return sheet(`${sh('Instalar no computador', `Programa da ${esc(S.bar?.nome || 'barbearia')} para Windows: ícone na área de trabalho, abre sozinho quando liga o notebook`)}
    <a class="btn primary full exe" href="${exeUrl()}" data-act="exeBaixou">${ICO.down}Baixar o programa para Windows</a>
    <ol class="passos-inst"><li>Abra o arquivo <b>${esc(nomeExe())}</b> que baixou</li><li>Como o programa não tem certificado pago, o Windows avisa <b>"O Windows protegeu o computador"</b>: clique em <b>Mais informações → Executar assim mesmo</b></li><li>Pronto: o sistema abre sozinho e o atalho fica na área de trabalho. Entre com o Gmail normalmente</li></ol>
    <p class="muted">Tudo fica salvo na nuvem: o que é lançado no notebook do balcão aparece na hora no celular dos barbeiros. Quando o sistema melhora, o programa já abre atualizado.</p>
    <div class="acoes"><button class="btn ghost" data-act="fecharRecibo">Fechar</button></div>`);
  sheet(`${sh('Instalar o sistema', 'Fica igual a um programa: ícone próprio e abre em janela separada')}
    <ol class="passos-inst">${ios ? '<li>Abra este endereço no <b>Safari</b></li><li>Toque em <b>Compartilhar</b> (quadrado com seta pra cima)</li><li>Escolha <b>Adicionar à Tela de Início</b></li>'
      : and ? '<li>Abra este endereço no <b>Chrome</b></li><li>Toque nos <b>3 pontinhos ⋮</b></li><li>Escolha <b>Instalar app</b> (ou "Adicionar à tela inicial")</li>'
      : '<li>Abra este endereço no <b>Google Chrome</b> ou no <b>Microsoft Edge</b></li><li>Na ponta direita da barra de endereço clique no ícone <b>Instalar</b> (um monitor com setinha). Se não aparecer: <b>3 pontinhos ⋮ → Transmitir, salvar e compartilhar → Instalar página como app</b></li><li>Clique em <b>Instalar</b>. O ícone aparece na área de trabalho e no menu Iniciar</li><li>Dica: com o sistema aberto, clique com o botão direito no ícone da barra de tarefas → <b>Fixar na barra de tarefas</b></li>'}</ol>
    <p class="muted">Tudo fica salvo na nuvem: o que é lançado no notebook do balcão aparece na hora no celular dos barbeiros, e nada se perde se o computador der problema.</p>
    <div class="acoes"><button class="btn primary" data-act="fecharRecibo">Entendi</button></div>`);
};
window.addEventListener('appinstalled', () => { window._installEvt = null; marcaPasso('instalar'); toast('Sistema instalado neste aparelho', 'ok'); });

// ======================================================= FALTA AJUSTAR (cards pequenos: cada um some sozinho quando fica pronto)
// Coisas que a Bia e o cartão precisam pra funcionar direito. Toque no card: abre o passo a passo e o botão que leva ao lugar certo.
const verMaior = (a, b) => { const x = String(a || '0').split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return true; };
function listaFalta() {
  const b = S.bar || {}, info = String(b.assistente?.info || ''), usaBalcao = !!(b.zap?.em || b.zapConectado);
  return [
    { k: 'pag', ico: ICO.cash, t: 'Formas de pagamento', s: 'Pra Bia responder "aceita Pix?"', ok: /pix|cart[aã]o|dinheiro|d[eé]bito|cr[eé]dito/i.test(info), act: 'iaConfig', bt: 'Escrever agora',
      p: ['Toque em <b>Escrever agora</b>.', 'No campo <b>O que a assistente precisa saber</b>, escreva por exemplo: <i>Aceitamos Pix, dinheiro e cartão de débito e crédito.</i>', 'Se quiser, coloque outras regras da casa (preço de criança, o que não fazemos).', 'Toque em <b>Salvar</b>. Não precisa da chave da IA pra isso.'] },
    { k: 'end', ico: ICO.store, t: 'Endereço completo', s: 'Pra Bia responder "onde fica?"', ok: !!b.endereco && /\d/.test(b.endereco), act: 'cfgBar', bt: 'Colocar endereço',
      p: ['Toque em <b>Colocar endereço</b>.', 'No campo <b>Endereço</b>, coloque rua, número e bairro.', 'Toque em <b>Salvar</b>.'] },
    { k: 'local', ico: ICO.gift, t: 'Localização da barbearia', s: 'Aviso do cartão quando passa na frente', ok: !!b.local, act: 'faltaLocal', bt: 'Abrir o passo 4',
      p: ['Faça isso <b>dentro da barbearia</b>, com o celular.', 'Toque em <b>Abrir o passo 4</b>.', 'No passo 4, toque em <b>Marcar agora</b> e aceite a localização.', 'Ligue o botão do <b>Google Carteira</b> e toque em <b>Salvar</b>.'] },
    ...(usaBalcao ? [{ k: 'prog', ico: ICO.down, t: 'Atualizar o programa', s: 'Bia ouvir áudios e proteção do WhatsApp', ok: verMaior(b.programaVer, '1.6.0'), act: '', bt: '',
      p: verMaior(b.programaVer, '1.2.2') ? ['Vá no <b>computador do balcão</b>, onde o WhatsApp da barbearia está conectado.', 'Feche o programa da barbearia por completo (se ficar no cantinho do relógio: botão direito → <b>Sair</b>).', 'Abra de novo: ele baixa a versão nova sozinho.', 'Se pedir o QR Code, leia com o celular da barbearia.'] : ['Vá no <b>computador do balcão</b>. O programa de lá é antigo e não se atualiza sozinho.', `Abra no navegador: <b>${exeUrl()}</b>`, 'Feche o programa da barbearia por completo e abra o arquivo baixado.', 'Se pedir o QR Code, leia com o celular da barbearia.'] }] : []),
  ];
}
function cardFalta() {
  if (DB.modo === 'demo' || !dono()) return '';
  const l = listaFalta(), falta = l.filter(x => !x.ok);
  if (!falta.length) return '';
  return `<section class="falta"><div class="falta-h"><b>Falta ajustar</b><button class="btn sm primary" data-act="terminarCad">Me ensina</button></div>
    <div class="falta-g">${falta.map(x => `<button class="falta-c" data-act="terminarCad" data-k="${x.k}">${x.ico}<b>${x.t}</b><small>${x.s}</small></button>`).join('')}</div></section>`;
}
ACT.faltaVer = el => {
  const x = listaFalta().find(y => y.k === el.dataset.k); if (!x) return;
  sheet(`${sh(x.t, x.s)}<ol class="falta-p">${x.p.map(t => `<li>${t}</li>`).join('')}</ol>
    <div class="sheet-foot"><button class="btn ghost" data-act="fechar">Depois</button>${x.act ? `<button class="btn primary" data-act="faltaIr" data-a="${x.act}">${ICO.r}${x.bt}</button>` : '<span></span>'}</div>`);
};
ACT.faltaIr = el => { const a = el.dataset.a; fecharSheet(); setTimeout(() => ACT[a]?.(el), 250); };
ACT.faltaLocal = () => { ACT.cfgFid(); setTimeout(() => { const p = [...document.querySelectorAll('.fd-passo')][3]; if (p) { p.scrollIntoView({ behavior: 'smooth', block: 'center' }); p.classList.add('cp-sacode'); } }, 350); };

// ======================================================= PRIMEIROS PASSOS (sistema real, só o administrador)
function listaPassos() {
  const f = S.bar?.passos || {};
  return [
    ['equipe', 'Cadastrar o Gmail de cada um', 'Barbeiros e atendente entram com o próprio Gmail', 'cfgBarb', S.acessos.filter(a => a.papel !== 'dono' || a.id !== DB.user?.email).length >= 2 || f.equipe],
    ['precos', 'Conferir os cortes e os preços', 'Corte, barba, platinado… e quanto tempo leva', 'cfgServ', f.precos],
    ['pag', 'Dizer como cada um recebe', 'Porcentagem dos cortes, salário fixo ou os dois', 'cfgPag', f.pag],
    ['balcao', 'Ligar o notebook do balcão e criar a senha', 'Faça isso no notebook do balcão', 'cfgBalcao', f.balcao || LS.getItem('bb_balcao') === '1'],
    ['instalar', 'Instalar no computador', 'Ícone na área de trabalho, abre como programa', 'instalar', f.instalar || instalado()],
    ['link', 'Link de agendamento no Instagram', 'Copie e cole na bio do Instagram', 'copiarLink', f.link],
  ];
}
function cardPassos() {
  if (DB.modo === 'demo' || !dono() || S.bar?.passos?.oculto) return '';
  const l = listaPassos(), feitos = l.filter(x => x[4]).length;
  if (feitos === l.length) return '';
  return `<div class="card passos"><div class="ps-top"><div><h3>${ICO.check} Primeiros passos</h3><small class="muted">Deixe o sistema pronto pra usar. ${feitos} de ${l.length} feitos</small></div><button class="btn sm ghost" data-act="passoOcultar">Esconder</button></div>
    <div class="ps-bar"><i style="width:${feitos / l.length * 100}%"></i></div>
    ${l.map(([k, t, s, act, ok], i) => `<div class="ps-i ${ok ? 'ok' : ''}"><button class="ps-ck" data-act="passoOk" data-k="${k}" aria-label="Marcar como feito">${ok ? ICO.check : i + 1}</button><button class="ps-t" data-act="passoIr" data-k="${k}" data-a="${act}"><b>${t}</b><small>${s}</small></button></div>`).join('')}
  </div>`;
}
function marcaPasso(k, v = true) { if (DB.modo === 'demo' || S.acesso?.papel !== 'dono' || !S.bar || !!S.bar.passos?.[k] === v) return; DB.saveBar({ passos: { ...(S.bar.passos || {}), [k]: v } }).catch(() => {}); }
ACT.passoOk = el => { const k = el.dataset.k, cur = !!S.bar.passos?.[k]; marcaPasso(k, !cur); };
ACT.passoIr = el => { const k = el.dataset.k, a = el.dataset.a; if (['precos', 'pag', 'link'].includes(k)) marcaPasso(k); ACT[a]?.(el); };
ACT.exeBaixou = () => { marcaPasso('instalar'); return 'nav'; };
ACT.passoOcultar = async () => { if (!await pergunta('Esconder os primeiros passos? Dá pra ver de novo em Ajustes.')) return; marcaPasso('oculto'); };
ACT.passoMostrar = () => { marcaPasso('oculto', false); };

// ======================================================= ADMINISTRADOR COM SENHA (modo balcão)
async function hashPin(pin) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hrsmart:' + pin)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch { return 'p:' + pin; } }
const pinSalvo = () => LS.getItem('bb_pin') || (DB.modo === 'demo' ? 'demo' : '');
async function pinConfere(pin) { const sv = pinSalvo(); return sv === 'demo' ? pin === '1234' : sv && sv === await hashPin(pin); }
function pedirPin(titulo, sub) {
  return new Promise(res => {
    const bg = document.createElement('div'); bg.className = 'dlg-bg';
    bg.innerHTML = `<form class="dlg pin" autocomplete="off"><b class="pin-t">${ICO.lock}${titulo}</b><p>${sub}</p><input type="password" inputmode="numeric" maxlength="8" placeholder="••••" autofocus><small class="pin-e"></small>
      <div class="dlg-b"><button type="button" class="btn ghost" data-r="0">Cancelar</button><button class="btn primary">Entrar</button></div></form>`;
    document.body.appendChild(bg);
    const f = bg.querySelector('form'), inp = f.querySelector('input'); setTimeout(() => inp.focus(), 50);
    const fim = v => { bg.remove(); res(v); };
    bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-r="0"]')) { e.preventDefault(); e.stopPropagation(); fim(null); } });
    f.addEventListener('submit', e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; fim({ v, erro: m => {} }); });
  });
}
ACT.entrarAdmin = async () => {
  if (!pinSalvo()) { toast('Nenhuma senha criada neste aparelho. Entre com o Gmail do dono em outro aparelho e crie em Ajustes.', 'erro'); return; }
  for (let i = 0; i < 3; i++) {
    const r = await pedirPin('Entrar como administrador', i ? '<span class="neg">Senha errada.</span> Tente de novo.' : `Configurações, despesas, lucros e relatórios.${DB.modo === 'demo' ? ' <b>Senha do teste: 1234</b>' : ''}`);
    if (!r) return;
    if (await pinConfere(r.v)) { SS.set('bb_admin', '1'); marcaUso(); if (sheetAberto()) fecharSheet(); render(); toast('Modo administrador · volta pro atendente ao fechar', 'ok'); setTimeout(pedeTermos, 2500); return; }
  }
  toast('Senha errada 3 vezes', 'erro');
};
ACT.sairAdmin = () => { SS.set('bb_admin', null); if (['relatorios'].includes(S.view)) S.view = 'balcao'; if (sheetAberto()) fecharSheet(); render(); toast(`Voltou pra tela do ${prim(nomeAtend())}`); };
// 10 minutos sem mexer no modo administrador: volta sozinho pro atendente
let _usoAdm = Date.now(); const marcaUso = () => { _usoAdm = Date.now(); };
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, marcaUso, { passive: true }));
setInterval(() => { if (ehBalcao() && !travado() && Date.now() - _usoAdm > 10 * 60e3) ACT.sairAdmin(); }, 30e3);

ACT.telaAtualizar = () => location.reload();
ACT.telaCheia = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch { toast('Não deu pra mudar a tela', 'erro'); } };
ACT.telaZoom = el => { const z = Math.min(1.6, Math.max(.7, Math.round((zoomTela() + (+el.dataset.d) * .1) * 10) / 10)); LS.setItem('bb_zoom', String(z)); aplicaZoom(); render(); };
aplicaZoom();
ACT.cfgBalcao = () => {
  const on = LS.getItem('bb_balcao') === '1' || DB.modo === 'demo', tem = !!LS.getItem('bb_pin') || DB.modo === 'demo';
  sheet(`${sh('Notebook do balcão', 'Este aparelho sempre abre na tela do atendente. Pra configurações e lucros, entra com senha.')}
    <div class="set">
      <button class="set-i" data-act="balcaoToggle" ${DB.modo === 'demo' ? 'disabled data-porque="Só funciona no sistema de verdade"' : ''}>${ICO.store}<span><b>${on ? 'Ligado neste aparelho' : 'Desligado neste aparelho'}</b><small>${DB.modo === 'demo' ? 'Na demonstração fica sempre ligado' : on ? 'Toque pra desligar (ex.: no celular do dono)' : 'Ligue no notebook do balcão'}</small></span><i class="tg ${on ? 'on' : ''}"></i></button>
      <button class="set-i" data-act="trocarPin" ${DB.modo === 'demo' ? 'disabled data-porque="Só funciona no sistema de verdade"' : ''}>${ICO.lock}<span><b>${tem ? 'Trocar a senha' : 'Criar a senha do administrador'}</b><small>${DB.modo === 'demo' ? 'Senha do teste: 1234' : 'De 4 a 8 números. Fica salva só neste aparelho.'}</small></span>${ICO.r}</button>
    </div>
    <p class="muted">Ao fechar o sistema, ou depois de 10 minutos parado, volta sozinho pra tela do atendente.</p>`);
};
// computador aberto como administrador: trava na tela do atendente (cria a senha na primeira vez)
ACT.travarBalcao = async () => {
  if (!LS.getItem('bb_pin')) { toast('Crie uma senha: é com ela que você volta a ser administrador neste computador', 'ok'); await ACT.trocarPin(); if (!LS.getItem('bb_pin')) return; }
  LS.setItem('bb_balcao', '1'); SS.set('bb_admin', null); marcaPasso('balcao');
  DB.set('folha', 'balcao', { tipo: 'balcao', programa: true, pin: LS.getItem('bb_pin') }).catch(() => {});
  if (['relatorios', 'ajustes'].includes(S.view)) S.view = 'balcao';
  render(); toast(`Pronto: este computador abre na tela do ${prim(nomeAtend())}. Pra voltar, "Entrar como administrador" com a senha.`, 'ok');
};
ACT.balcaoToggle = async () => {
  const on = LS.getItem('bb_balcao') === '1';
  if (!on && !LS.getItem('bb_pin')) { await ACT.trocarPin(); if (!LS.getItem('bb_pin')) return; }
  if (on) LS.setItem('bb_balcao', '0'); else { LS.setItem('bb_balcao', '1'); SS.set('bb_admin', '1'); marcaPasso('balcao'); }
  if (window.desktop) DB.set('folha', 'balcao', { tipo: 'balcao', programa: !on }).catch(() => {}); // programa do Windows reinstalado já volta como balcão (só o dono lê)
  fecharSheet(); render(); toast(on ? 'Modo balcão desligado' : 'Modo balcão ligado neste aparelho', 'ok');
};
ACT.trocarPin = async () => {
  const a = await pedirPin('Nova senha', 'De 4 a 8 números.'); if (!a) return;
  if (!/^\d{4,8}$/.test(a.v)) return toast('Use de 4 a 8 números', 'erro');
  const b = await pedirPin('Repita a senha', 'Digite de novo pra confirmar.'); if (!b) return;
  if (a.v !== b.v) return toast('As senhas não batem', 'erro');
  const h = await hashPin(a.v); LS.setItem('bb_pin', h); toast('Senha salva', 'ok');
  DB.set('folha', 'balcao', { tipo: 'balcao', pin: h }).catch(() => {}); // guardada também na nuvem (só o dono lê): programa reinstalado já vem travado
};

window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); window._installEvt = e; if (S.view === 'mais') render(); });
try { if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
// Atualização: confere a cada 20 segundos com a tela aberta (e ao voltar pro app) se saiu versão nova.
// Aparece o botão "Atualizar agora": atualiza na hora, sem sair do sistema (continua logado e na mesma tela).
// Se ninguém estiver mexendo (tela parada sem nada aberto), atualiza sozinho.
const VER_ATUAL = (import.meta.url.match(/[?&]v=(\d+)/) || [])[1];
let _verChecado = 0, _verNova = null, _mexeu = Date.now();
['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { _mexeu = Date.now(); }, { passive: true }));
async function checaVersao(forcar) {   // true = conseguiu conferir
  if (!VER_ATUAL || location.protocol === 'file:' || (!forcar && Date.now() - _verChecado < 15e3)) return; _verChecado = Date.now();
  try {
    const t = await (await fetch('index.html?nc=' + Date.now(), { cache: 'no-store' })).text();
    const v = (t.match(/app\.js\?v=(\d+)/) || [])[1];
    if (v && +v > +VER_ATUAL) {
      _verNova = v; window.HRLoja?.situacao?.({ nova: +v }); mostraAtualizacao();
      const parado = Date.now() - _mexeu > 5 * 60e3 && !sheetAberto() && !document.querySelector('input:focus, textarea:focus');
      const livre = !sheetAberto() && ![...document.querySelectorAll('input:focus, textarea:focus')].some(x => x.value) && !document.querySelector('.dlg-bg');
      if (parado || (livre && document.visibilityState !== 'visible')) atualizarAgora(); // trocou de aplicativo no meio de um cadastro: espera terminar
    }
    if (v) { window.HRLoja?.situacao?.({ conferiu: 1 }); return true; }
  } catch {}
}
function mostraAtualizacao() {
  if (document.getElementById('upd')) return;
  document.body.insertAdjacentHTML('beforeend', `<div id="upd" class="upd" role="status"><span>${ICO.down}<b>Saiu uma atualização do sistema</b></span><button class="btn primary sm" id="updBt">Atualizar agora</button><button class="ib" id="updX" aria-label="Depois">${ICO.x}</button></div>`);
  document.getElementById('updBt').onclick = atualizarAgora;
  document.getElementById('updX').onclick = () => { document.getElementById('upd')?.remove(); setTimeout(() => _verNova && mostraAtualizacao(), 10 * 60e3); };
}
async function atualizarAgora() {
  const b = document.getElementById('updBt'); if (b) { b.disabled = true; b.textContent = 'Atualizando…'; }
  try { sessionStorage.setItem('bb_upd', JSON.stringify({ em: Date.now(), view: S.view })); } catch {}
  try { const reg = await navigator.serviceWorker?.getRegistration(); await reg?.update(); } catch {}
  try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith('barbearia-')).map(k => caches.delete(k))); } catch {}
  location.reload();
}
ACT.atualizarSistema = () => checaVersao(true).then(() => { if (!_verNova) toast('O sistema já está na versão mais nova', 'ok'); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checaVersao(); });
setTimeout(checaVersao, 4000);
window.HRLoja?.situacao?.({ ver: VER_ATUAL || '', procura: async () => { if (!await checaVersao(true)) throw Error('sem resposta'); if (!_verNova) return false; atualizarAgora(); return true; } });   // selo da HR com a versão (kit/loja)
// mostra quando o sistema acabou de atualizar (sozinho ou pelo botão), pra todo mundo saber que está na versão nova
setTimeout(() => { try { const vv = LS.getItem('bb_ver_vista'); if (VER_ATUAL && vv && +VER_ATUAL > +vv) toast(`Sistema atualizado ✓ versão ${VER_ATUAL}`, 'ok'); if (VER_ATUAL) LS.setItem('bb_ver_vista', VER_ATUAL); } catch {} }, 2500);
setInterval(() => { if (document.visibilityState === 'visible' || Date.now() - _verChecado > 2 * 60e3) checaVersao(); }, 20e3); // na tela: 20 s; escondido: 2 min
// programa do Windows: quando sai versão nova do próprio programa, ele mesmo baixa e instala por cima (sem perder o login)
if (window.desktop?.programa) {
  const avisa = d => {
    if (!d?.versao || document.getElementById('updP')) return;
    document.body.insertAdjacentHTML('beforeend', `<div id="updP" class="upd"><span>${ICO.down}<b>Programa novo (versão ${esc(d.versao)})</b></span><button class="btn primary sm" id="updPBt">Atualizar programa</button><button class="ib" id="updPX" aria-label="Depois">${ICO.x}</button></div>`);
    document.getElementById('updPX').onclick = () => document.getElementById('updP')?.remove();
    document.getElementById('updPBt').onclick = async ev => {
      ev.target.disabled = true; ev.target.textContent = 'Baixando…';
      const r = await window.desktop.programa.atualizar().catch(e => ({ ok: false, erro: e.message }));
      if (r?.ok) toast('Instalando: o programa fecha e abre sozinho em alguns segundos, já logado', 'ok', 8000);
      else { ev.target.disabled = false; ev.target.textContent = 'Atualizar programa'; toast('Não deu pra atualizar agora: ' + (r?.erro || ''), 'erro'); }
    };
  };
  window.desktop.programa.aoNovo(avisa);
  window.desktop.programa.novo().then(avisa).catch(() => {});
} else if (window.desktop) { // programa anterior à 1.2.2 não sabe se atualizar: mostra o botão de baixar (uma vez só; dali em diante ele avisa sozinho)
  const velho = () => { if (!S.bar || document.getElementById('updP') || S._updDepois) return;
    document.body.insertAdjacentHTML('beforeend', `<div id="updP" class="upd"><span>${ICO.down}<b>Atualize o programa para ${esc(nomeZap())} ouvir áudios</b></span><button class="btn primary sm" id="updPBt">Baixar atualização</button><button class="ib" id="updPX" aria-label="Depois">${ICO.x}</button></div>`);
    document.getElementById('updPX').onclick = () => { S._updDepois = 1; document.getElementById('updP')?.remove(); };
    document.getElementById('updPBt').onclick = () => { window.open(exeUrl(), '_blank'); toast('Baixando no navegador. Quando terminar, feche este programa e abra o instalador', 'ok', 9000); }; };
  setTimeout(velho, 8000); setInterval(velho, 30 * 60e3);
}

boot();

// confere de vez em quando se o endereço profissional já está no ar (o link de agendamento passa a usar ele sozinho)
setTimeout(() => linkAgendaZap().catch(() => {}), 6000); setInterval(() => linkAgendaZap().catch(() => {}), 31 * 60e3);

// ======================================================= FUNÇÕES, PEDIDO À HR SMART E "TÁ RESOLVIDO" (Padrão HR 50 e 51)
// ======================================================= NATAL E ANO NOVO (kit/natal): o dono liga ou desliga no fim dos Ajustes; agendamento e cartão acompanham
const NT = window.hrNatalChave && hrNatalChave({ le: () => S.bar?.natal, leAno: () => S.bar?.anonovo, dono: () => !!S.bar && dono() && !$('#app').hidden, demo: DB.modo === 'demo',
  opc: () => ({ logo: S.bar.logo || 'icons/icon-192.png', nome: S.bar.nome, cor: S.bar.cor || COR_PADRAO }), salva: async (v, q) => { await DB.saveBar({ [q]: v }); S.bar = { ...S.bar, [q]: v }; }, avisa: toast,
  texto: 'Luzinhas e a logo desejando "Feliz aniversário, Jesus!" no sistema, no agendamento e no cartão' });
IN.fnMod = async el => {
  const id = el.dataset.m, liga = el.checked, m = MODULOS_B.find(x => x.id === id), lab = el.closest('.fn');
  lab.classList.toggle('on', liga); lab.classList.remove('liga'); void lab.offsetWidth; if (liga) lab.classList.add('liga');
  try {
    if (m.campo === 'fidelidade') { await DB.saveBar({ fidelidade: { ...(S.bar.fidelidade || {}), ...cfgFid(), ativo: liga } }); republicaCartoes().catch(() => { }); }
    else if (m.campo === 'online') await DB.saveBar({ online: { ...(S.bar.online || {}), ativo: liga } });
    else { const atual = Object.fromEntries(MODULOS_B.filter(x => !x.campo).map(x => [x.id, modOn(x.id)])); atual[id] = liga; await DB.saveBar({ modulos: atual }); }
  } catch (e) { el.checked = !liga; lab.classList.toggle('on', !liga); return toast('Não salvou: ' + (e.message || e), 'erro'); }
  toast(liga ? `${m.ic} ${m.nome}: ligado` : `${m.nome}: desligado`, 'ok');
  if (liga && m.campo === 'fidelidade' && !S.bar.fidelidade?.premio) setTimeout(() => ACT.cfgFid(), 700);   // primeira vez: escolhe o prêmio
  clearTimeout(S._fnT); S._fnT = setTimeout(() => { const y = $('#view')?.scrollTop || 0; render(); requestAnimationFrame(() => { const v = $('#view'); if (v) v.scrollTop = y; }); }, 900);
};
// Pedido com fotos e legendas: kit/pedido (igual em todos os sistemas da HR Smart)
const cfgPedido = () => ({ bid: DB.bid, loja: S.bar?.nome || '', sistema: 'barbearia', nome: DB.user?.nome || '', email: DB.user?.email || '', whatsapp: S.bar?.whatsapp || '', demo: DB.modo !== 'firebase', escuro: true,
  grava: (col, id, d, junta) => DB.set(col, id, d, junta), token: () => DB.token(),
  enviado: (ped, id) => { if (DB.modo !== 'firebase') setTimeout(() => { FILA_RES.push({ ...ped, id, status: 'resolvido', resposta: ped.tipo === 'desligar' ? 'Pronto! Agora você liga e desliga isso em Ajustes › Funções do sistema.' : 'Pronto! Ajustamos do jeito que você pediu.', ir: ped.tipo === 'desligar' ? 'mais' : '' }); proxRes(); }, 9000); } });
ACT.pedirHR = () => { fecharSheet(); window.HRPedido ? HRPedido.abrir(cfgPedido()) : toast('Confira a internet e abra de novo', 'erro'); };
document.documentElement.classList.add('hr-escuro');   // avisos e janelas do kit no escuro, como o sistema
if (window.HRAviso) HRAviso.espera = () => sheetAberto() || !!$('#bv') || window.HRPedido?.aberto() || !!document.querySelector('.nov-fundo');
function cardNovidade({ titulo, sub, pedido, texto, itens, ir, aoFechar }) {
  document.querySelector('.nov-fundo')?.remove();
  const el = document.createElement('div'); el.className = 'nov-fundo';
  el.innerHTML = `<div class="nov" role="dialog" aria-modal="true" aria-labelledby="novT">
    <div class="nov-selo"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>${'<i></i>'.repeat(10)}</div>
    <small class="nov-marca">HR Smart · suporte</small><h2 id="novT">${titulo}</h2><p class="nov-sub">${sub}</p>
    ${pedido ? `<blockquote>Você pediu: “${esc(pedido)}”</blockquote>` : ''}${texto ? `<p class="nov-x">${esc(texto)}</p>` : ''}
    ${itens ? `<ul class="nov-l">${itens.map(([e, t, x], i) => `<li style="--i:${i}"><span>${e}</span><div><b>${t}</b><small>${x}</small></div></li>`).join('')}</ul>` : ''}
    <div class="nov-bts">${ir ? '<button class="btn" data-nv="ir">Ver agora</button>' : ''}<button class="btn primary" data-nv="ok">Entendi</button></div></div>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('on'));
  const fecha = destino => { el.classList.remove('on'); setTimeout(() => el.remove(), 260); aoFechar?.(); if (destino && VIEWS().some(v => v.id === destino)) { S.view = destino; render(); } };
  el.querySelector('[data-nv=ok]').onclick = () => fecha(); el.querySelector('[data-nv=ir]')?.addEventListener('click', () => fecha(ir));
}
let FILA_RES = [], MOSTRA_RES = false;
function proxRes() {
  if (MOSTRA_RES || !FILA_RES.length || sheetAberto()) return;
  const x = FILA_RES.shift(); MOSTRA_RES = true;
  const visto = () => { MOSTRA_RES = false; const v = new Set(JSON.parse(localStorage.getItem('bb_res_vistos') || '[]')); v.add(x.id); localStorage.setItem('bb_res_vistos', JSON.stringify([...v].slice(-50)));
      if (DB.modo === 'firebase') DB.set('/hrsm_pedidos', x.id, { visto: true, vistoEm: agoraISO() }, true).catch(() => { }); setTimeout(proxRes, 600); }, tela = x.ir === 'ajustes' ? 'mais' : (x.ir || ''), ver = tela && VIEWS().some(v => v.id === tela) ? () => { S.view = tela; render(); } : null;
  window.HRPedido && window.HRAviso ? HRPedido.atendeu(x, ver, visto) : cardNovidade({ titulo: esc(x.respostaTitulo || 'Atendemos seu pedido'), sub: 'A HR Smart nunca te deixa na mão.', pedido: x.texto, texto: x.resposta, ir: tela, aoFechar: visto });
}
const NOVIDADES_B = [{ id: 'b-fn1', t: 'Novidades no seu sistema', itens: [['🎛️', 'Funções do sistema', 'Em Ajustes você liga só o que usa: WhatsApp, produtos, fidelidade, agendamento online.'], ['💬', 'Pedir à HR Smart', 'Não gostou de algo? Mande pelo sistema que a gente resolve.']], ir: 'mais' }];
function ouvirResolvidos() {
  if (S._ouvRes || !dono() || !DB.bid) return; S._ouvRes = true;
  if (DB.modo === 'firebase') try { DB.listen('/hrsm_pedidos', arr => { const vistos = new Set(JSON.parse(localStorage.getItem('bb_res_vistos') || '[]')); FILA_RES = arr.filter(x => x.status === 'resolvido' && !x.visto && !vistos.has(x.id)); proxRes(); window.HRPedido?.fazendo(arr, DB.bid); }, { campo: 'bid', eq: DB.bid }); } catch (e) { console.warn(e); }
  const n = NOVIDADES_B[0], k = 'bb_novidade_' + DB.bid, visto = localStorage.getItem(k);
  if (DB.modo !== 'firebase' || visto === n.id) return;
  if (!visto) return localStorage.setItem(k, n.id);
  setTimeout(() => { if (sheetAberto()) return; cardNovidade({ titulo: n.t, sub: 'O sistema atualizou sozinho. Veja o que tem de novo:', itens: n.itens, ir: n.ir, aoFechar: () => localStorage.setItem(k, n.id) }); }, 2500);
}
