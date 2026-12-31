// HR Smart · Mercadinho — App do dono (celular): vendas, lucro, gastos, estoque e fiado, de qualquer lugar.
// Mesmo Firebase e mesmos dados do sistema do caixa (/mercadinhos/{bid}). Só entra quem é dono.
import { DB, LS } from '../../js/db.js?v=7';
import { registraAcesso } from '../../../kit/acesso/acesso.js?v=1';
import { ligarTermos } from '../../../kit/termos/pede.js?v=1';
// v2: demonstração abre direto no celular

const DEMO = DB.modo === 'demo';
/* ---------------- utilidades ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brlK = v => Math.abs(v) >= 10000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : brl(v);
const num = s => { s = String(s ?? '').trim().replace(/\s|R\$/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? 0 : n; };
const r2 = v => Math.round((Number(v) + Number.EPSILON) * 100) / 100;
const fmtN = (v, d = 2) => (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtEst = (q, u) => u === 'kg' ? fmtN(q, 3) + ' kg' : (Number.isInteger(+q) ? String(+q) : fmtN(q, 2));
const soma = (a, f) => a.reduce((t, x) => t + (Number(f(x)) || 0), 0);
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hojeStr = () => ymd(new Date());
const diasAte = s => s ? Math.round((new Date(s + 'T00:00:00') - new Date(hojeStr() + 'T00:00:00')) / 864e5) : null;
const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const dataBr = s => new Date(s + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const prim = n => String(n || '').trim().split(/\s+/)[0] || '';
const telLimpo = t => { let d = String(t || '').replace(/\D/g, ''); if (d && d.length <= 11) d = '55' + d; return d; };
const waLink = (tel, msg) => `https://wa.me/${telLimpo(tel)}?text=${encodeURIComponent(msg)}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const NOME_FORMA = { dinheiro: 'Dinheiro', pix: 'Pix', debito: 'Débito', credito: 'Crédito', fiado: 'Fiado' };
const CATS = ['Compra de mercadoria', 'Aluguel', 'Energia', 'Água', 'Internet e telefone', 'Salários', 'Impostos e taxas', 'Maquininha e banco', 'Manutenção', 'Embalagens e limpeza', 'Retirada do dono', 'Outros'];

const I = (p) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICO = {
  resumo: I('<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>'),
  gastos: I('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>'),
  estoque: I('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
  fiado: I('<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>'),
  mais: I('<path d="M12 5v14M5 12h14"/>'),
  x: I('<path d="M6 6l12 12M18 6 6 18"/>'),
  whats: I('<path d="M4 20l1.4-4A8 8 0 1 1 8.3 19z"/>'),
  alerta: I('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>'),
  caixa: I('<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>'),
  sair: I('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'),
  lixo: I('<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>'),
};
const GOOGLE = '<svg viewBox="0 0 48 48" class="ic"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

/* ---------------- estado ---------------- */
const S = { merc: null, aba: 'resumo', per: 'hoje', produtos: [], clientes: [], caixas: [], contas: [], dados: null, busca: '' };
const PERIODOS = [['hoje', 'Hoje'], ['ontem', 'Ontem'], ['7', '7 dias'], ['mes', 'Este mês'], ['mesant', 'Mês passado']];
function intervalo(p = S.per) {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const add = (x, n) => { const y = new Date(x); y.setDate(y.getDate() + n); return y; };
  if (p === 'hoje') return [d, add(d, 1)];
  if (p === 'ontem') return [add(d, -1), d];
  if (p === '7') return [add(d, -6), add(d, 1)];
  if (p === 'mes') return [new Date(d.getFullYear(), d.getMonth(), 1), add(d, 1)];
  return [new Date(d.getFullYear(), d.getMonth() - 1, 1), new Date(d.getFullYear(), d.getMonth(), 1)];
}
function anterior(p = S.per) { // período de comparação
  const [ini, fim] = intervalo(p), dur = fim - ini;
  if (p === 'mes') { const a = new Date(ini.getFullYear(), ini.getMonth() - 1, 1), f = new Date(a); f.setDate(f.getDate() + (fim - ini) / 864e5); return [a, f]; }
  if (p === 'mesant') return [new Date(ini.getFullYear(), ini.getMonth() - 1, 1), ini];
  if (p === 'hoje') return [new Date(ini - 864e5), new Date(Date.now() - 864e5)];   // hoje até agora × ontem até esta mesma hora (comparação justa)
  return [new Date(ini - dur), ini];
}
const NOME_ANT = { hoje: 'ontem até esta hora', ontem: 'anteontem', '7': 'os 7 dias antes', mes: 'o mesmo período do mês passado', mesant: 'o mês anterior' };

/* ---------------- interface básica ---------------- */
function toast(msg, tipo = 'ok', ms = 2800) {
  const el = document.createElement('div'); el.className = 'toast ' + tipo; el.textContent = msg; $('#toasts').append(el);
  setTimeout(() => el.classList.add('sai'), ms); setTimeout(() => el.remove(), ms + 400);
}
function janela(titulo, corpo, rodape = '') {
  const f = document.createElement('div'); f.className = 'fundo';
  f.innerHTML = `<div class="modal"><header><h2>${titulo}</h2><button class="bt-ic" data-fx data-fechar>${ICO.x}</button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}</div>`;
  $('#modais').append(f);
  const fechar = () => f.remove();
  f.addEventListener('mousedown', e => { if (e.target === f) fechar(); });
  $('[data-fx]', f).onclick = fechar;
  return { el: f, fechar };
}
// mesmo vidro jateado escolhido no sistema da loja (princípio 59)
const aplicarVidro = m => { const c = m?.config || {}; window.HRVidroJateado?.aplicar({ cor: c.corFundo || '#7d8796', transp: c.transp || 50, modo: c.fundo || 'vidro', logo: m?.logo }); };
function aplicarCor(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) hex = '#2fbf71';
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)), mix = (c, t) => Math.round(c + (255 - c) * t), st = document.documentElement.style;
  st.setProperty('--verde', hex); st.setProperty('--verde-cl', `rgba(${r},${g},${b},.14)`);
  st.setProperty('--verde-tx', `rgb(${mix(r, .3)},${mix(g, .3)},${mix(b, .3)})`);
  st.setProperty('--sobre-verde', (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#0b0d0c' : '#ffffff');
}
const tela = html => { $('#app').innerHTML = `<div class="tela-cheia"><div class="caixa-login">${html}</div></div>`; $$('[data-sair]').forEach(b => b.onclick = () => DB.logout()); };

/* ---------------- entrada ---------------- */
function telaLogin() {
  const pad = PADARIA();
  tela(`<div class="marca"><img src="../icons/${pad ? 'padaria' : 'icon'}-192.png" alt=""><div><b>App do dono</b><small>${pad ? 'Padaria' : 'Mercadinho'} · HR Smart</small></div></div>
    <h2>${pad ? 'Sua padaria no bolso' : 'Seu mercadinho no bolso'}</h2><p class="suave">Quanto vendeu, quanto lucrou, os gastos, o estoque e quem está devendo. Entre com o mesmo Gmail de dono do sistema.</p>
    <button class="bt grande bloco btn-google" id="btG">${GOOGLE}${DEMO ? 'Ver com dados de exemplo' : 'Entrar com Google'}</button>
    ${DEMO ? '' : `<a class="bt bloco" href="index.html?demo${pad ? '&tipo=padaria' : ''}" style="margin-top:10px">Ver a demonstração</a>`}`);
  $('#btG').onclick = async () => { try { await DB.login(); } catch (e) { toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } };
}
const PADARIA = () => /[?&](tipo|app)=padaria\b/.test(location.search) || LS.getItem('mc_segmento') === 'padaria';
// Demonstração direto no celular: monta o mercadinho de exemplo (o mesmo do sistema do caixa) e entra
function prepararDemo() {
  tela(`<h2>Preparando o exemplo…</h2><p class="suave">Montando ${PADARIA() ? 'uma padaria' : 'um mercadinho'} de exemplo neste aparelho.</p><i class="sp-barra"></i>`);
  const f = document.createElement('iframe'); f.src = '../index.html' + (location.search.includes('demo') ? location.search : '?demo' + (PADARIA() ? '&tipo=padaria' : '')); f.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;border:0;left:-9px'; document.body.append(f);
  const ini = Date.now(), t = setInterval(() => {
    if (LS.getItem('mc_root_acessos')?.includes(DB.user.email)) { clearInterval(t); location.reload(); }
    else if (Date.now() - ini > 15000) { clearInterval(t); tela(`<h2>Demonstração</h2><p class="suave">Não deu pra montar o exemplo. Abra o sistema de exemplo e volte aqui.</p><a class="bt pri bloco" href="../index.html?demo${PADARIA() ? '&tipo=padaria' : ''}">Abrir o sistema de exemplo</a>`); }
  }, 400);
}
// link de exemplo de outra loja ou de outro ramo (padaria x mercadinho): monta o exemplo certo, não mostra o que já estava no aparelho
function exemploTrocou() {
  const q = new URLSearchParams(location.search); if (!DEMO || !q.has('demo')) return false;
  const tipo = q.get('tipo') || (q.get('app') === 'padaria' ? 'padaria' : '');
  return tipo !== (LS.getItem('mc_demo_tipo') || '') || (q.get('loja') || '').trim() !== (LS.getItem('mc_demo_loja') || '');
}
let jTm = null;
const TM = ligarTermos({ demo: DEMO, dados: () => ({ loja: DB.bid, sistema: S.merc?.config?.segmento === 'padaria' ? 'padaria' : 'mercadinho', user: DB.user }), dono: () => S.acesso?.papel === 'dono' && !!$('.dono'), deQuem: () => S.merc?.config?.segmento === 'padaria' ? 'da sua padaria' : 'do seu mercadinho', folha: (t, c, r) => { jTm = janela(t, c, r); }, fecha: () => jTm?.fechar(), toast, ocupado: () => !!$('.fundo'), bt: ['bt pri', 'bt'], onde: 'Os termos ficam no fim da tela' });
async function boot() {
  if (exemploTrocou()) LS.removeItem('mc_root_acessos');
  try { await DB.init(); } catch { return tela('<h2>Ops</h2><p class="suave">Não foi possível abrir. Confira a internet.</p><button class="bt pri bloco" onclick="location.reload()">Tentar de novo</button>'); }
  DB.onAuth(async u => {
    if (!u) return telaLogin();
    let ac; try { ac = DEMO ? await DB.get('/acessos', u.email) : await DB.le('/acessos', u.email); } catch (e) { console.error(e); return tela('<h2>Sem conexão</h2><p class="suave">Não consegui conferir o seu acesso. Confira a internet.</p><button class="bt pri bloco" onclick="location.reload()">Tentar de novo</button>'); } // falha de internet nunca vira "não tem conta"
    if (!ac && DEMO) return prepararDemo();
    // Instalou o aplicativo do dono antes do sistema: pede o teste grátis aqui mesmo e, liberado, cria a loja no sistema do caixa
    if (!ac && window.HRTeste) {
      const pad = PADARIA(); tela('');
      return HRTeste.abre({ alvo: $('.caixa-login'), sistema: pad ? 'padaria' : 'mercadinho', user: u, banco: { get: (c, i) => DB.get(c, i), cria: (c, i, d) => DB.set(c, i, d, false, { esperar: true }), token: () => DB.token() }, classes: { pri: 'bt pri grande bloco', sec: 'bt bloco' }, privacidade: '../../kit/teste/privacidade.html',
        extra: `<p class="hrt-m">Já usa o sistema? Entre com o mesmo Gmail do dono.</p><button class="bt bloco" data-sair>Usar outro Gmail</button>`, depois: () => $$('[data-sair]').forEach(b => b.onclick = () => DB.logout()),
        liberado: c => { location.href = '../index.html?' + (pad ? 'app=padaria&' : '') + 'convite=' + encodeURIComponent(c); } });
    }
    if (!ac) return tela(`<h2>Gmail sem ${PADARIA() ? 'padaria' : 'mercadinho'}</h2><p class="suave">O Gmail <b>${esc(u.email)}</b> não é dono de ${PADARIA() ? 'nenhuma padaria' : 'nenhum mercadinho'} da HR Smart.</p><button class="bt pri bloco" data-sair>Usar outro Gmail</button>`);
    if (ac.papel !== 'dono') return tela(`<h2>Só para o dono</h2><p class="suave">Este app mostra lucro e gastos, por isso só o dono entra. Para vender, use o sistema do caixa.</p><a class="bt pri bloco" href="../">Abrir o caixa</a><button class="bt bloco" data-sair style="margin-top:10px">Usar outro Gmail</button>`);
    DB.bid = ac.bid; S.acesso = ac;
    try { S.merc = await DB.getMerc(ac.bid); } catch { S.merc = JSON.parse(LS.getItem('mc_merc_' + ac.bid) || 'null'); }
    try { const sg = S.merc?.config?.segmento === 'padaria' ? 'padaria' : 'mercadinho'; if (LS.getItem('mc_segmento') !== sg) { LS.setItem('mc_segmento', sg); if (sg === 'padaria') { const m = document.querySelector('link[rel="manifest"]'); if (m) m.setAttribute('href', 'manifest-padaria.json'); } } } catch { }
    if (!S.merc) return tela(`<h2>Gmail de outro sistema</h2><p class="suave">Este Gmail está ligado a outro sistema da HR Smart.</p><button class="bt pri bloco" data-sair>Usar outro Gmail</button>`);
    let lic = null; try { lic = DEMO ? null : await DB.get('/licencas', ac.bid); } catch { }
    const te = window.HRPedido?.teste(lic, S.merc.criadoEm), fimT = te && te.falta < 1; // o teste acaba sozinho aqui também, igual ao sistema do caixa
    if (fimT) lic = { ...lic, bloqueado: true, motivo: 'Seus dados estão guardados. Para continuar usando, fale com a HR Smart.' };
    if (lic?.bloqueado) return tela(`<h2>${lic.plano === 'teste' ? 'Seu teste grátis terminou' : 'Sistema suspenso'}</h2><p class="suave">${esc(lic.motivo || 'O acesso está suspenso no momento.')}</p>${lic.contato ? `<a class="bt pri bloco" target="_blank" rel="noopener" href="${waLink(lic.contato, `Oi! O sistema do ${S.merc.nome} ${lic.plano === 'teste' ? 'terminou o teste grátis e quero continuar.' : 'está suspenso.'}`)}">Falar com a HR Smart</a>` : ''}`);
    aplicarCor(S.merc.config?.cor); aplicarVidro(S.merc); document.title = 'Dono · ' + S.merc.nome;
    try { const c = S.merc.config || {}; let ja = {}; try { ja = JSON.parse(LS.getItem('mc_marca') || '{}') || {}; } catch { } LS.setItem('mc_marca', JSON.stringify({ ...(ja.nome === S.merc.nome ? ja : {}), som: c.somAb || '', anim: c.animAb || '', nome: S.merc.nome, logo: S.merc.logo || '', cor: S.merc.config?.cor || '' })); } catch { }
    montar();
    const ativos = a => a.filter(x => x.ativo !== false && !x.desativado);
    DB.listen('produtos', a => { S.produtos = ativos(a); if (['estoque', 'resumo'].includes(S.aba)) pintar(); });
    DB.listen('clientes', a => { S.clientes = ativos(a); if (['fiado', 'resumo'].includes(S.aba)) pintar(); });
    DB.listen('caixas', a => { S.caixas = a; if (S.aba === 'resumo') carregar(); }, { campo: 'status', eq: 'aberto' });
    DB.listen('despesas', a => { S.contas = a.filter(x => !x.apagado).sort((x, y) => x.venc.localeCompare(y.venc)); if (['gastos', 'resumo'].includes(S.aba) && $('#dMain')) pintar(); }, { campo: 'aberta', eq: true });
    DB.listenMerc(m => { if (m) { S.merc = m; aplicarCor(m.config?.cor); aplicarVidro(m); } });
    carregar(); setTimeout(() => TM.pede(), 10000);
    if (!DEMO) registraAcesso({ sistema: S.merc.config?.segmento === 'padaria' ? 'padaria' : 'mercadinho', token: () => DB.token() }); // Marco Civil, art. 15
    setInterval(() => { if (document.visibilityState === 'visible' && !$('.fundo')) carregar(); }, 5 * 60e3);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - (S._em || 0) > 60e3) carregar(); });
  });
}

/* ---------------- estrutura ---------------- */
// ---- Gestos (kit/gestos, Padrão HR 62) ----
const GS = window.HRGestos, GI = { resumo: 'numeros', gastos: 'caixa', estoque: 'produtos', fiado: 'fiado' };
const nic = k => GS?.icones[GI[k]]?.replace('class="gi ', 'class="ic gi ') || ICO[k];
const puxa = (d, e) => GS && (d || e) ? ` data-puxa="${esc(JSON.stringify({ ...(d ? { d } : {}), ...(e ? { e } : {}) }))}"` : '';
const GA = {
  pxCobrar: d => { const c = S.clientes.find(x => x.id === d.id); if (c) window.open(waLink(c.telefone, `Olá, ${prim(c.nome)}! Aqui é do ${S.merc.nome}. Passando pra lembrar que o seu saldo na caderneta está em ${brl(c.saldo)}. Quando puder, passe aqui pra acertar. Obrigado!`), '_blank'); },
  pxPagar: d => { const c = S.contas.find(x => x.id === d.id); if (c) pagarConta(c); },
  pxEditar: d => { const c = S.contas.find(x => x.id === d.id); if (c) editarConta(c); },
  atGasto: () => { S.aba = 'gastos'; pintar(); lancarGasto(); },
  atConta: () => { S.aba = 'gastos'; pintar(); editarConta(); },
  atLista: () => { S.aba = 'estoque'; pintar(); $('#eLista')?.click(); },
};
addEventListener('click', e => { const b = e.target.closest?.('[data-act]'), f = b && GA[b.dataset.act]; if (f) f(b.dataset); });
addEventListener('hr-segurou', e => { if (!GS || $('#modais .fundo')) return; const I = GS.icones, k = e.target.dataset.aba, l = [];
  if (k === 'gastos') { l.push([I.caixa, 'Lançar gasto', 'atGasto']); if (S.contas) l.push([I.agenda, 'Nova conta a pagar', 'atConta']); }
  if (k === 'estoque' && S.produtos.some(p => (+p.estoque || 0) <= 0 || (+p.estoque_min > 0 && +p.estoque <= +p.estoque_min))) l.push([I.atendente, 'Lista de compras no WhatsApp', 'atLista']);
  if (l.length) GS.atalhos(e.target, l); });
const ABAS = [['resumo', 'Resumo'], ['gastos', 'Gastos'], ['estoque', 'Estoque'], ['fiado', 'Fiado']];
function montar() {
  const m = S.merc;
  $('#app').innerHTML = `<div class="dono">
    <header class="d-topo"><div class="d-logo">${m.logo ? `<img src="${esc(m.logo)}" alt="">` : esc(iniciais(m.nome))}</div>
      <div class="d-tit"><b>${esc(m.nome)}</b><small>Olá, ${esc(prim(DB.user.nome))}${DEMO ? ' · demonstração' : ''}</small></div>
      <button class="bt-ic" id="dSair" title="Sair">${ICO.sair}</button></header>
    <main id="dMain"></main><div class="d-selo">${window.HRLoja?.selo?.() || ''}<button class="d-tm" id="dTermos">Termos de uso</button></div>
    <nav class="d-nav">${ABAS.map(([k, t]) => `<a data-aba="${k}"${k === 'gastos' || k === 'estoque' ? ' data-segura' : ''}>${nic(k)}<span>${t}</span></a>`).join('')}</nav></div>`;
  $$('[data-aba]').forEach(a => a.onclick = () => { S.aba = a.dataset.aba; window.scrollTo(0, 0); pintar(); GS?.toca(a); });
  $('#dTermos').onclick = () => TM.abre();
  $('#dSair').onclick = () => { if (confirm('Sair do app neste celular?')) DB.logout(); };
  pintar();
}
async function carregar() {
  S._em = Date.now();
  const [ini, fim] = intervalo(), [ai, af] = anterior();
  const vq = (a, b) => DB.query('vendas', { campo: 'criado_em', de: a.toISOString(), ate: b.toISOString() });
  try {
    const [vendas, ant, gastos, cx] = await Promise.all([
      vq(ini, fim), vq(ai, af),
      DB.query('despesas', { campo: 'data', de: ymd(ini), ate: ymd(fim) }),
      Promise.all(S.caixas.map(c => DB.query('vendas', { campo: 'caixa_id', eq: c.id }).then(v => [c.id, v]))),
    ]);
    S.dados = { ini, fim, vendas: vendas.filter(v => v.status !== 'cancelada'), canceladas: vendas.filter(v => v.status === 'cancelada').length, ant: ant.filter(v => v.status !== 'cancelada'), gastos: gastos.filter(g => !g.apagado), cx: Object.fromEntries(cx) };
  } catch (e) { console.error(e); toast('Não foi possível carregar agora' + (navigator.onLine ? '' : ': sem internet'), 'erro'); }
  pintar();
}
function pintar() {
  const main = $('#dMain'); if (!main) return;
  $$('[data-aba]').forEach(a => a.classList.toggle('ativo', a.dataset.aba === S.aba));
  const per = ['resumo', 'gastos'].includes(S.aba) ? `<div class="chips d-per">${PERIODOS.map(([k, t]) => `<button class="chip ${S.per === k ? 'ativo' : ''}" data-per="${k}">${t}</button>`).join('')}</div>` : '';
  main.innerHTML = per + ({ resumo: vResumo, gastos: vGastos, estoque: vEstoque, fiado: vFiado })[S.aba]();
  $$('[data-per]').forEach(b => b.onclick = () => { S.per = b.dataset.per; S.dados = null; pintar(); carregar(); });
  ligar[S.aba]?.();
}
const carregando = () => '<div class="card d-load"><i class="sp-barra"></i><span class="suave">Buscando os números…</span></div>';

/* ---------------- RESUMO ---------------- */
function contas(d) {
  const fat = r2(soma(d.vendas, v => v.total)), custo = r2(soma(d.vendas, v => soma(v.itens, i => (+i.custo || 0) * i.qtd)));
  const gastos = r2(soma(d.gastos.filter(g => g.categoria !== 'Compra de mercadoria'), g => g.valor));
  const compras = r2(soma(d.gastos.filter(g => g.categoria === 'Compra de mercadoria'), g => g.valor));
  return { fat, custo, bruto: r2(fat - custo), gastos, compras, liquido: r2(fat - custo - gastos), n: d.vendas.length, ticket: d.vendas.length ? fat / d.vendas.length : 0, semCusto: d.vendas.some(v => v.itens.some(i => !+i.custo)) };
}
function vResumo() {
  const d = S.dados; if (!d) return carregando();
  const c = contas(d), antFat = r2(soma(d.ant, v => v.total));
  const varp = antFat ? (c.fat - antFat) / antFat * 100 : null;
  const receber = soma(S.clientes, x => Math.max(0, +x.saldo || 0));
  const repor = S.produtos.filter(p => (+p.estoque || 0) <= 0 || (+p.estoque_min > 0 && +p.estoque <= +p.estoque_min)).length;
  const vence = S.produtos.filter(p => { const dv = diasAte(p.validade); return dv != null && dv <= 15; }).length;
  const por = { dinheiro: 0, pix: 0, debito: 0, credito: 0, fiado: 0 };
  for (const v of d.vendas) { for (const p of v.pagamentos) por[p.forma] = (por[p.forma] || 0) + +p.valor; por.dinheiro -= +v.troco || 0; }
  const maxF = Math.max(1, ...Object.values(por));
  const dias = Math.round((d.fim - d.ini) / 864e5);
  let col;
  if (dias <= 1) { const h = Array(24).fill(0); for (const v of d.vendas) h[new Date(v.criado_em).getHours()] += +v.total; const a = 6, b = 21; col = h.slice(a, b + 1).map((x, i) => [String(a + i) + 'h', x]); }
  else { col = []; for (let i = 0; i < dias; i++) { const x = new Date(d.ini); x.setDate(x.getDate() + i); col.push([x, 0]); } for (const v of d.vendas) { const i = Math.floor((new Date(v.criado_em) - d.ini) / 864e5); if (col[i]) col[i][1] += +v.total; } col = col.map(([x, t]) => [dias > 10 ? String(x.getDate()) : x.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3), t]); }
  const maxC = Math.max(1, ...col.map(x => x[1]));
  const top = new Map(); for (const v of d.vendas) for (const i of v.itens) { const k = (i.produto_id || i.nome) + '|' + (i.unidade || 'un'), t = top.get(k) || { nome: i.nome, un: i.unidade, q: 0, v: 0 }; t.q += i.qtd; t.v += i.total; top.set(k, t); }
  const tops = [...top.values()].sort((a, b) => b.v - a.v).slice(0, 6);
  return `
  <section class="d-hero"><small>Vendido ${PERIODOS.find(p => p[0] === S.per)[1].toLowerCase()}</small><b class="num">${brl(c.fat)}</b>
    <span>${c.n} vendas · ticket médio ${brl(c.ticket)}${d.canceladas ? ` · ${d.canceladas} cancelada${d.canceladas > 1 ? 's' : ''}` : ''}</span>
    ${varp != null ? `<em class="${varp >= 0 ? 'up' : 'down'}">${varp >= 0 ? '▲' : '▼'} ${fmtN(Math.abs(varp), Math.abs(varp) < 10 ? 1 : 0)}% em relação a ${NOME_ANT[S.per]}</em>` : antFat === 0 && c.fat ? '' : ''}</section>
  <div class="d-grade">
    <div class="kpi"><small>Lucro das vendas</small><b class="num bom">${brlK(c.bruto)}</b><span>venda menos o custo${c.semCusto ? ' · há produto sem custo' : ''}</span></div>
    <div class="kpi"><small>Gastos</small><b class="num">${brlK(c.gastos)}</b><span>${c.compras ? `+ ${brlK(c.compras)} em mercadoria` : 'contas e despesas'}</span></div>
    <div class="kpi destaque"><small>Sobrou (lucro líquido)</small><b class="num">${brlK(c.liquido)}</b><span>lucro das vendas menos gastos</span></div>
    <div class="kpi" data-ir="fiado"><small>Fiado pra receber</small><b class="num verm">${brlK(receber)}</b><span>${S.clientes.filter(x => +x.saldo > 0.004).length} clientes devendo</span></div>
  </div>
  ${urgentes().length ? `<button class="d-alerta" data-ir="gastos">${ICO.alerta}<span><b>${urgentes().length} conta${urgentes().length > 1 ? 's' : ''} pra pagar</b> · ${brl(soma(urgentes(), c => c.valor))} vencida${urgentes().length > 1 ? 's' : ''} ou até 3 dias</span><i>ver</i></button>` : ''}
  ${repor || vence ? `<button class="d-alerta" data-ir="estoque">${ICO.alerta}<span>${repor ? `<b>${repor} produto${repor > 1 ? 's' : ''} pra repor</b>` : ''}${repor && vence ? ' · ' : ''}${vence ? `<b>${vence} vencendo</b> em até 15 dias` : ''}</span><i>ver</i></button>` : ''}
  <section class="card"><h3>${ICO.caixa} Agora ${S.merc?.config?.segmento === 'padaria' ? 'na padaria' : 'no mercadinho'}</h3>${S.caixas.length ? S.caixas.map(cx => { const vs = (d.cx[cx.id] || []).filter(v => v.status !== 'cancelada');
    return `<div class="d-cx"><span class="av">${esc(iniciais(cx.operador_nome))}</span><div><b>Caixa aberto · ${esc(cx.operador_nome)}</b><small>desde ${hora(cx.aberto_em)} · ${vs.length} vendas</small></div><b class="num">${brl(soma(vs, v => v.total))}</b></div>`; }).join('') : '<p class="suave" style="margin:0">Nenhum caixa aberto agora.</p>'}</section>
  <section class="card"><h3>${dias <= 1 ? 'Vendas por hora' : 'Vendas por dia'}</h3><div class="colunas">${col.map(([l, x]) => `<div class="cl" title="${l}: ${brl(x)}"><i style="height:${x / maxC * 100}%"></i><span>${l}</span></div>`).join('')}</div></section>
  <section class="card barras"><h3>Como pagaram</h3>${Object.entries(por).filter(([, x]) => x > 0.004).map(([f, x]) => `<div class="br"><span>${NOME_FORMA[f]}</span><div class="trilho"><i style="width:${x / maxF * 100}%"></i></div><b class="dir num">${brl(x)}</b></div>`).join('') || '<p class="suave" style="margin:0">Sem vendas no período.</p>'}</section>
  <section class="card"><h3>Mais vendidos</h3>${tops.map((t, i) => `<div class="d-l"><span class="suave">${i + 1}</span><span class="d-n">${esc(t.nome)}<small>${fmtEst(t.q, t.un)}${t.un === 'kg' ? '' : t.un === 'dz' ? ' dz' : ' un'}</small></span><b class="num">${brl(t.v)}</b></div>`).join('') || '<p class="suave" style="margin:0">Sem vendas no período.</p>'}</section>
  <p class="d-rod suave">Atualizado às ${hora(new Date(S._em || Date.now()).toISOString())} · <button class="link" id="dAtu">atualizar</button></p>`;
}

/* ---------------- GASTOS ---------------- */
/* ---------------- CONTAS A PAGAR ----------------
   Ficam na coleção despesas com aberta: true e venc, SEM o campo data: por isso não entram nos gastos nem no lucro até pagar.
   Ao pagar, o mesmo registro ganha data e forma (não duplica) e, se repete, nasce a próxima com código fixo série_vencimento. */
const contasOn = () => { const md = S.merc?.config?.modulos; return !md || !!md.contas; };
const REPETE = [['', 'Não repete'], ['sem', 'Toda semana'], ['mes', 'Todo mês']];
const prazo = c => { const n = diasAte(c.venc); return n < 0 ? ['verm', n === -1 ? 'venceu ontem' : `venceu há ${-n} dias`] : n === 0 ? ['verm', 'vence hoje'] : n === 1 ? ['amb', 'vence amanhã'] : n <= 7 ? ['amb', `em ${n} dias`] : ['', dataBr(c.venc)]; };
const urgentes = () => contasOn() ? S.contas.filter(c => diasAte(c.venc) <= 3) : [];
function proximoVenc(c) {
  const [a, m, d] = c.venc.split('-').map(Number);
  if (c.repete === 'sem') return ymd(new Date(a, m - 1, d + 7));
  const ult = new Date(a, m + 1, 0).getDate(); return ymd(new Date(a, m, Math.min(c.dia || d, ult)));   // dia 31 em mês curto vira o último dia, e volta pro 31 depois
}
function vContas() {
  const cs = S.contas, atr = cs.filter(c => diasAte(c.venc) < 0), sem = cs.filter(c => { const n = diasAte(c.venc); return n >= 0 && n <= 7; });
  return `<section class="card ct"><h3>Contas a pagar</h3>
    ${cs.length ? `<div class="ct-r"><div class="${atr.length ? 'verm' : ''}"><small>Atrasadas</small><b class="num">${brl(soma(atr, c => c.valor))}</b></div><div><small>Até 7 dias</small><b class="num">${brl(soma(sem, c => c.valor))}</b></div><div><small>Total</small><b class="num">${brl(soma(cs, c => c.valor))}</b></div></div>
    ${cs.map(c => { const [k, t] = prazo(c); return `<div class="d-l"${puxa(['Pagar', 'pxPagar', { id: c.id }], ['Editar', 'pxEditar', { id: c.id }])}><button class="d-n ct-n" data-ced="${esc(c.id)}">${esc(c.descricao || c.categoria)}<small><b class="ct-${k || 'ok'}">${t}</b>${c.repete ? ' · ' + (c.repete === 'mes' ? 'todo mês' : 'toda semana') : ''}</small></button><b class="num">${brl(c.valor)}</b><button class="bt ct-pg" data-cpg="${esc(c.id)}">Paguei</button></div>`; }).join('')}`
      : '<p class="suave" style="margin:0 0 4px">Nenhuma conta em aberto. Anote luz, gás, farinha e aluguel: o aviso aparece aqui antes de vencer.</p>'}
    <button class="bt pri grande bloco" id="cNova" style="margin-top:12px">${ICO.mais} Nova conta a pagar</button></section>`;
}
const umaVez = b => { if (b.disabled) return false; b.disabled = true; b.textContent = 'Salvando…'; return true; };
function editarConta(c) {
  const j = janela(c ? 'Conta a pagar' : 'Nova conta a pagar', `<form id="cF">
    <div class="campo"><label>O que é</label><input id="cD" class="inp" placeholder="Ex.: conta de luz, farinha" value="${esc(c?.descricao || '')}" autocomplete="off"></div>
    <div class="grade"><div class="campo"><label>Valor (R$)</label><input id="cV" class="inp num" inputmode="decimal" placeholder="0,00" value="${c ? fmtN(c.valor) : ''}"></div>
      <div class="campo"><label>Vence em</label><input id="cVe" class="inp" type="date" value="${c?.venc || hojeStr()}"></div></div>
    <div class="grade"><div class="campo"><label>Tipo</label><select id="cC" class="inp">${CATS.map(x => `<option ${x === (c?.categoria || 'Energia') ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="campo"><label>Repete?</label><select id="cR" class="inp">${REPETE.map(([k, t]) => `<option value="${k}" ${k === (c?.repete || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    <button hidden></button></form>`, `${c ? '<button class="bt perigo" data-ap>Apagar</button>' : '<button class="bt" data-c>Cancelar</button>'}<button class="bt pri" data-ok>Salvar conta</button>`);
  if (!c) setTimeout(() => $('#cD', j.el)?.focus(), 50);
  const salvar = async () => {
    const valor = r2(num($('#cV', j.el).value)), venc = $('#cVe', j.el).value, descricao = $('#cD', j.el).value.trim();
    if (!descricao) return toast('Diga o que é a conta', 'erro'); if (valor <= 0) return toast('Informe o valor', 'erro'); if (!venc) return toast('Informe o vencimento', 'erro');
    if (!umaVez($('[data-ok]', j.el))) return;
    const serie = c?.serie || uid(), n = { ...(c || { criado_em: new Date().toISOString(), lancado_por: DB.user.email }), id: c?.id || serie + '_' + venc, serie, valor, venc, descricao, categoria: $('#cC', j.el).value, repete: $('#cR', j.el).value, aberta: true };
    n.dia = c && c.venc === venc ? c.dia || +venc.slice(8) : +venc.slice(8);
    await DB.set('despesas', n.id, n, false); j.fechar(); toast('Conta salva');
  };
  $('#cF', j.el).onsubmit = e => { e.preventDefault(); salvar(); }; $('[data-ok]', j.el).onclick = salvar;
  $('[data-c]', j.el)?.addEventListener('click', j.fechar);
  $('[data-ap]', j.el)?.addEventListener('click', async () => { if (!confirm(c.repete ? 'Apagar esta conta? Ela também para de repetir.' : 'Apagar esta conta?')) return; await DB.del('despesas', c.id); j.fechar(); toast('Conta apagada'); });
}
function pagarConta(c) {
  const px = c.repete && proximoVenc(c);
  const j = janela('Paguei esta conta', `<form id="pF"><p style="margin:0 0 12px"><b>${esc(c.descricao || c.categoria)}</b><br><span class="suave">vencimento ${dataBr(c.venc)}</span></p>
    <div class="campo"><label>Quanto pagou (R$)</label><input id="pV" class="inp inp-grande num" inputmode="decimal" value="${fmtN(c.valor)}"></div>
    <div class="grade"><div class="campo"><label>Pagou com</label><select id="pFo" class="inp">${['Pix', 'Boleto', 'Dinheiro do caixa', 'Cartão', 'Transferência'].map(x => `<option>${x}</option>`).join('')}</select></div>
      <div class="campo"><label>Data</label><input id="pD" class="inp" type="date" value="${hojeStr()}" max="${hojeStr()}"></div></div>
    ${px ? `<p class="suave" style="margin:0">A próxima já fica anotada para ${dataBr(px)}.</p>` : ''}<button hidden></button></form>`, `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Confirmar pagamento</button>`);
  const pagar = async () => {
    const valor = r2(num($('#pV', j.el).value)); if (valor <= 0) return toast('Informe o valor', 'erro');
    if (!umaVez($('[data-ok]', j.el))) return;
    const { aberta, ...resto } = c, g = { ...resto, valor, data: $('#pD', j.el).value || hojeStr(), forma: $('#pFo', j.el).value, pago_em: new Date().toISOString() };
    const ops = [{ op: 'set', col: 'despesas', id: c.id, data: g }];
    if (px) ops.push({ op: 'set', col: 'despesas', id: c.serie + '_' + px, data: { id: c.serie + '_' + px, serie: c.serie, categoria: c.categoria, descricao: c.descricao, valor: c.valor, venc: px, dia: c.dia || +c.venc.slice(8), repete: c.repete, aberta: true, lancado_por: DB.user.email, criado_em: new Date().toISOString() } });
    await DB.batch(ops);
    if (S.dados && g.data >= ymd(S.dados.ini) && g.data < ymd(S.dados.fim)) S.dados.gastos.push(g);
    j.fechar(); toast(px ? `Pago. A próxima vence ${dataBr(px)}` : 'Pago e lançado nos gastos'); pintar();
  };
  $('#pF', j.el).onsubmit = e => { e.preventDefault(); pagar(); }; $('[data-ok]', j.el).onclick = pagar; $('[data-c]', j.el).onclick = j.fechar;
}
function vGastos() {
  const d = S.dados; if (!d) return carregando();
  const gs = [...d.gastos].sort((a, b) => (b.data + (b.criado_em || '')).localeCompare(a.data + (a.criado_em || '')));
  const porCat = {}; for (const g of gs) porCat[g.categoria] = (porCat[g.categoria] || 0) + +g.valor;
  const max = Math.max(1, ...Object.values(porCat)), tot = soma(gs, g => g.valor);
  return `${contasOn() ? vContas() : ''}<button class="bt ${contasOn() ? '' : 'pri '}grande bloco" id="gNovo">${ICO.mais} Lançar um gasto</button>
  <div class="d-grade" style="margin-top:12px"><div class="kpi destaque"><small>Total de gastos</small><b class="num">${brlK(tot)}</b><span>${gs.length} lançamento${gs.length === 1 ? '' : 's'}</span></div>
    <div class="kpi"><small>Sem as compras de mercadoria</small><b class="num">${brlK(soma(gs.filter(g => g.categoria !== 'Compra de mercadoria'), g => g.valor))}</b><span>é o que entra no lucro líquido</span></div></div>
  ${Object.keys(porCat).length ? `<section class="card barras"><h3>Por tipo</h3>${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, x]) => `<div class="br"><span>${esc(k)}</span><div class="trilho"><i style="width:${x / max * 100}%"></i></div><b class="dir num">${brl(x)}</b></div>`).join('')}</section>` : ''}
  <section class="card"><h3>Lançamentos</h3>${gs.map(g => `<div class="d-l"><span class="d-n">${esc(g.descricao || g.categoria)}<small>${dataBr(g.data)} · ${esc(g.categoria)}${g.forma ? ' · ' + esc(g.forma) : ''}</small></span><b class="num">${brl(g.valor)}</b><button class="bt-ic" data-apaga="${g.id}" title="Apagar">${ICO.lixo}</button></div>`).join('') || '<p class="suave" style="margin:0">Nenhum gasto lançado neste período. Lance aluguel, energia, salários, compras de mercadoria…</p>'}</section>`;
}
function lancarGasto() {
  const j = janela('Lançar gasto', `<form id="gF">
    <div class="campo"><label>Valor (R$)</label><input id="gV" class="inp inp-grande num" inputmode="decimal" placeholder="0,00" autofocus></div>
    <div class="campo"><label>Tipo</label><select id="gC" class="inp">${CATS.map(c => `<option>${c}</option>`).join('')}</select></div>
    <div class="campo"><label>Descrição (opcional)</label><input id="gD" class="inp" placeholder="Ex.: conta de luz de novembro, fornecedor X"></div>
    <div class="grade"><div class="campo"><label>Data</label><input id="gDt" class="inp" type="date" value="${hojeStr()}"></div>
      <div class="campo"><label>Pagou com</label><select id="gFo" class="inp">${['Dinheiro do caixa', 'Pix', 'Cartão', 'Boleto', 'Transferência'].map(x => `<option>${x}</option>`).join('')}</select></div></div>
    <button hidden></button></form>`, `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Salvar gasto</button>`);
  setTimeout(() => $('#gV', j.el)?.focus(), 50);
  const salvar = async () => {
    const valor = r2(num($('#gV', j.el).value)); if (valor <= 0) return toast('Informe o valor', 'erro');
    const g = { id: uid(), valor, categoria: $('#gC', j.el).value, descricao: $('#gD', j.el).value.trim(), data: $('#gDt', j.el).value || hojeStr(), forma: $('#gFo', j.el).value, lancado_por: DB.user.email, criado_em: new Date().toISOString() };
    await DB.set('despesas', g.id, g, false);
    j.fechar(); toast('Gasto lançado'); if (S.dados && g.data >= ymd(S.dados.ini) && g.data < ymd(S.dados.fim)) S.dados.gastos.push(g); pintar();
  };
  $('#gF', j.el).onsubmit = e => { e.preventDefault(); salvar(); };
  $('[data-ok]', j.el).onclick = salvar; $('[data-c]', j.el).onclick = j.fechar;
}

/* ---------------- ESTOQUE ---------------- */
function vEstoque() {
  const ps = S.produtos, comEst = ps.filter(p => +p.estoque > 0);
  const vCusto = soma(comEst, p => p.estoque * (+p.preco_custo || 0)), vVenda = soma(comEst, p => p.estoque * (+p.preco_venda || 0));
  const repor = ps.filter(p => (+p.estoque || 0) <= 0 || (+p.estoque_min > 0 && +p.estoque <= +p.estoque_min)).sort((a, b) => a.estoque - b.estoque);
  const vence = ps.filter(p => { const dv = diasAte(p.validade); return dv != null && dv <= 15; }).sort((a, b) => a.validade.localeCompare(b.validade));
  const t = semAcento(S.busca), lista = t ? ps.filter(p => semAcento(p.nome + ' ' + (p.codigo || '')).includes(t)).slice(0, 60) : [];
  return `<div class="d-grade">
    <div class="kpi destaque"><small>Dinheiro parado no estoque</small><b class="num">${brlK(vCusto)}</b><span>pelo preço de custo</span></div>
    <div class="kpi"><small>Se vender tudo</small><b class="num bom">${brlK(vVenda)}</b><span>lucro de ${brlK(vVenda - vCusto)}</span></div></div>
  <section class="card"><h3>${ICO.alerta} Pra repor (${repor.length})</h3>${repor.slice(0, 40).map(p => `<div class="d-l"><span class="d-n">${esc(p.nome)}<small>${+p.estoque_min ? 'mínimo ' + fmtEst(p.estoque_min, p.unidade) : 'sem estoque mínimo'}</small></span><span class="tag ${+p.estoque <= 0 ? 'verm' : 'amb'}">${+p.estoque <= 0 ? 'acabou' : fmtEst(p.estoque, p.unidade)}</span></div>`).join('') || '<p class="suave" style="margin:0">Tudo abastecido.</p>'}
    ${repor.length ? `<button class="bt bloco" id="eLista" style="margin-top:10px">${ICO.whats} Mandar lista de compras no WhatsApp</button>` : ''}</section>
  <section class="card"><h3>Vencendo em até 15 dias (${vence.length})</h3>${vence.map(p => { const dv = diasAte(p.validade); return `<div class="d-l"><span class="d-n">${esc(p.nome)}<small>validade ${dataBr(p.validade)} · ${fmtEst(p.estoque, p.unidade)} no estoque</small></span><span class="tag ${dv < 0 ? 'verm' : 'amb'}">${dv < 0 ? 'vencido' : dv === 0 ? 'hoje' : dv + ' dia' + (dv > 1 ? 's' : '')}</span></div>`; }).join('') || '<p class="suave" style="margin:0">Nada vencendo.</p>'}</section>
  <section class="card"><h3>Consultar produto</h3><input id="eBusca" class="inp" placeholder="Nome ou código (${ps.length} produtos)" value="${esc(S.busca)}">
    <div id="eRes">${lista.map(p => `<div class="d-l"><span class="d-n">${esc(p.nome)}<small>custo ${brl(p.preco_custo)} · venda ${brl(p.preco_venda)}${p.unidade === 'kg' ? '/kg' : ''}${p.dois_modos && +p.preco_alt > 0 ? ` ou ${brl(p.preco_alt)}${p.unidade === 'kg' ? ' un' : '/kg'}` : ''}</small></span><b class="num">${fmtEst(p.estoque, p.unidade)}</b></div>`).join('')}</div></section>`;
}

/* ---------------- FIADO ---------------- */
function vFiado() {
  const dev = S.clientes.filter(c => +c.saldo > 0.004).sort((a, b) => b.saldo - a.saldo);
  const acima = dev.filter(c => +c.limite > 0 && +c.saldo > +c.limite).length;
  return `<div class="d-grade"><div class="kpi destaque"><small>Total pra receber</small><b class="num">${brlK(soma(dev, c => c.saldo))}</b><span>${dev.length} clientes devendo</span></div>
    <div class="kpi"><small>Acima do limite</small><b class="num ${acima ? 'verm' : ''}">${acima}</b><span>clientes</span></div></div>
  <section class="card"><h3>Quem está devendo</h3>${dev.map(c => `<div class="d-l"${puxa(null, c.telefone ? ['Cobrar', 'pxCobrar', { id: c.id }] : null)}><span class="d-n">${esc(c.nome)}<small>${+c.limite > 0 ? 'limite ' + brl(c.limite) : 'sem limite'}${c.telefone ? ' · ' + esc(c.telefone) : ''}</small></span><b class="num verm">${brl(c.saldo)}</b>${c.telefone ? `<a class="bt-ic" target="_blank" rel="noopener" title="Cobrar no WhatsApp" href="${waLink(c.telefone, `Olá, ${prim(c.nome)}! Aqui é do ${S.merc.nome}. Passando pra lembrar que o seu saldo na caderneta está em ${brl(c.saldo)}. Quando puder, passe aqui pra acertar. Obrigado!`)}">${ICO.whats}</a>` : ''}</div>`).join('') || '<p class="suave" style="margin:0">Ninguém devendo.</p>'}</section>`;
}

/* ---------------- ações de cada aba ---------------- */
const ligar = {
  resumo() { $$('[data-ir]').forEach(b => b.onclick = () => { S.aba = b.dataset.ir; window.scrollTo(0, 0); pintar(); }); $('#dAtu')?.addEventListener('click', carregar); },
  gastos() {
    if (!$('#gNovo')) return;
    $('#gNovo').onclick = lancarGasto;
    if ($('#cNova')) $('#cNova').onclick = () => editarConta();
    const conta = id => S.contas.find(c => c.id === id);
    $$('[data-ced]').forEach(b => b.onclick = () => editarConta(conta(b.dataset.ced))); $$('[data-cpg]').forEach(b => b.onclick = () => pagarConta(conta(b.dataset.cpg)));
    $$('[data-apaga]').forEach(b => b.onclick = async () => {
      if (!confirm('Apagar este gasto?')) return;
      await DB.del('despesas', b.dataset.apaga); await GS?.some(b.closest('.d-l')); S.dados.gastos = S.dados.gastos.filter(g => g.id !== b.dataset.apaga); pintar(); toast('Gasto apagado');
    });
  },
  estoque() {
    const i = $('#eBusca'); i.oninput = () => { S.busca = i.value; const p = i.selectionStart; pintar(); const n = $('#eBusca'); n.focus(); n.setSelectionRange(p, p); };
    $('#eLista')?.addEventListener('click', () => {
      const rp = S.produtos.filter(p => (+p.estoque || 0) <= 0 || (+p.estoque_min > 0 && +p.estoque <= +p.estoque_min));
      const msg = `Lista de compras · ${S.merc.nome}\n\n` + rp.map(p => `• ${p.nome} (tem ${fmtEst(p.estoque, p.unidade)})`).join('\n');
      window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
    });
  },
};

if (DEMO) window.__D = S;
if (window.top === window) window.HRLoja?.atualiza({ ver: (import.meta.url.match(/[?&]v=(\d+)/) || [])[1], re: /js\/dono\.js\?v=(\d+)/, cache: 'mercadinho-dono-', ocupado: () => !!(document.querySelector('.fundo') || document.getElementById('hrt')) });
try { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch { }
boot();
