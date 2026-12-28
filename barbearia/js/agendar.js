// Página pública: o cliente agenda sozinho pelo link (bio do Instagram / WhatsApp)
import { DB } from './db.js?v=200';
import { mapaLink, intervalo, durServ, $, $$, esc, brl, parseYmd, addDays, hoje, toMin, toHM, DOW, MES, dataBonita, telLimpo, telBonito, waLink, novoId, horarioDoDia, horariosLivres, celulas, slotId, toast, LS, aplicaCor } from './core.js?v=178';

import { frasesAviso, parteTxt } from './folga.js?v=1';

const P = { avisos: [], bar: null, servicos: [], barbeiros: [], sel: [], b: 'qualquer', data: null, hora: null, ocupadas: {}, carregando: false };
// endereço profissional: bittencourtt.hrsmart.app.br (a barbearia vem do nome antes do domínio)
const bidDominio = () => { const m = location.hostname.match(/^([a-z0-9-]+)\.hrsmart\.app\.br$/); return m && m[1] !== 'www' ? m[1] : ''; };
const bid = new URLSearchParams(location.search).get('b') || bidDominio() || (DB.modo === 'demo' ? window.DemoMarca.bid : '');
// Visual da página: ?estilo=antigo ou ?estilo=novo só para comparar. A Bittencourtt de verdade fica no antigo até o Hugo escolher
// (25/12/2026: o novo tinha ido ao ar sem ele aprovar). Quando ele aprovar o novo, é só tirar o nome dela desta lista.
const SEM_RESPOSTA = /^bittencourt/;
const PEDIDO = new URLSearchParams(location.search).get('estilo');
const ANTIGO = PEDIDO === 'antigo' || (PEDIDO !== 'novo' && !new URLSearchParams(location.search).has('demo') && SEM_RESPOSTA.test(bid));

async function iniciar() {
  try { await DB.init({publico:true}); } catch (e) { return erro('Sistema em manutenção. Tente novamente mais tarde.'); }
  if (!bid) return erro('Link incompleto. Peça o link de agendamento para a barbearia.');
  DB.bid = bid;
  if (DB.modo === 'demo' && !(await DB.getBar())) {
    // demonstração: cria os dados de exemplo se ainda não existirem neste aparelho
    DB.user = { uid: 'demo', email: 'demo@barbearia.app', nome: window.DemoMarca.dono };
    const { seedDemo } = await import('./seed.js?v=199'); await seedDemo();
  }
  [P.bar,P.servicos,P.barbeiros] = await Promise.all([
    DB.getBar(), DB.query('servicos'), DB.query('barbeiros'), carregarAgora()
  ]);
  if (P.bar && !P.bar.logo && /^bittencourt/.test(bid)) P.bar.logo = 'img/logo.png';
  if (!P.bar) return erro('Barbearia não encontrada.');
  aplicaCor(P.bar.cor); poeAvisos();
  try { window.hrNatal && hrNatal.aplica(P.bar.natal === true, { logo: P.bar.logo || 'icons/icon-192.png', nome: P.bar.nome || '', cor: P.bar.cor || '', onde: 'site' }); } catch { }
  document.title = 'Agendar · ' + P.bar.nome;
  { const mk = { nome: P.bar.nome, cidade: (P.bar.cidade || '').replace(/ - /, ' · '), logo: P.bar.logo || '' }; window.introMarca?.(mk); try { localStorage.setItem('bb_marca_' + bid, JSON.stringify(mk)); } catch {} }
  if (!P.bar.online?.ativo) return erro(`A ${esc(P.bar.nome)} não está recebendo agendamentos online agora.`, true);

  P.servicos = P.servicos.filter(s => s.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  P.barbeiros = P.barbeiros.filter(b => b.ativo !== false && !b.removido).sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  if (P.barbeiros.length === 1) P.b = P.barbeiros[0].id;
  if (window.HRCliente) HRCliente.demo = DB.modo === 'demo'; const salvo = window.HRCliente?.le() || {};
  P.nome = salvo.nome || ''; P.tel = salvo.tel || '';
  P.data = proximosDias().find(d => horarioDoDia(P.bar, d).aberto) || hoje();
  // Cena de abertura (Padrão HR 54): só na primeira visita, em tela alta e com movimento ligado. Quem já veio cai direto nos serviços
  try { P.cena = !ANTIGO && !LS.getItem('bb_cena_' + bid) && !P.nome && innerHeight >= 560 && !matchMedia('(prefers-reduced-motion:reduce)').matches; LS.setItem('bb_cena_' + bid, '1'); } catch { P.cena = false; }
  render();
}

function erro(msg, comZap) {
  $('#pg').innerHTML = `<div class="erro"><div class="mono">✂</div><p>${msg}</p>${comZap && P.bar?.whatsapp ? `<a class="btn primary" href="${waLink(P.bar.whatsapp, 'Olá! Quero agendar um horário.')}">Chamar no WhatsApp</a>` : ''}</div>`;
}

// ---- Dias que a barbearia não abre e folga de barbeiro (o dono avisa a Bia pelo WhatsApp e aparece aqui)
function poeAvisos() { P.bar.folgasBia = P.avisos.filter(a => a.todos && !a.ini && !a.fim).map(a => a.d); }
const avisoDe = (b, d) => P.avisos.find(a => a.d === d && !a.todos && a.b === b);
// não depende só das travas: horário desmarcado num dia de folga não pode voltar a aparecer
const foraDe = (b, d, h, dur) => P.avisos.some(a => a.d === d && (a.todos || a.b === b) && (!a.ini || toMin(h) + dur > toMin(a.ini)) && (!a.fim || toMin(h) < toMin(a.fim)));
function avisosPerto() { // barbearia: a semana toda; barbeiro: hoje e os próximos 2 dias
  const m = [...(P.bar.folgas || []).filter(d => d >= hoje() && !P.avisos.some(a => a.d === d && a.todos)).map(d => ({ d, todos: 1 })), ...P.avisos];
  return m.filter(a => a.d <= addDays(hoje(), a.todos ? 7 : 2) && (a.todos || P.barbeiros.some(b => b.id === a.b)));
}
function avisoHTML() {
  const l = avisosPerto(); if (!l.length) return '';
  const casa = l.some(a => a.todos && !a.ini && !a.fim), prox = casa && !horarioDoDia(P.bar, hoje()).aberto && proximosDias().find(d => horarioDoDia(P.bar, d).aberto);
  return `<div class="fecha-av${casa ? ' casa' : ''}" role="status">${SVG('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.800v4.700M12 16h.01"/>')}<div>${frasesAviso(l, hoje()).map(t => `<b>${esc(t)}</b>`).join('')}${prox ? `<span>Primeiro dia para marcar: ${dataBonita(prox).toLowerCase()}.</span>` : ''}</div></div>`;
}
// ---- Produtos à venda, um bloco por categoria do cadastro (antes tudo aparecia como perfume)
const VIT = {
  Perfumes: ['Perfumes à venda', 'Dá pra comprar no dia do corte ou reservar pelo WhatsApp.', p => `Olá! Tenho interesse no perfume ${p}. Ainda tem?`],
  Bebidas: ['Bebidas e lanches', 'Peça na barbearia, ou deixe separado pelo WhatsApp.', p => `Olá! Quero deixar separado para a minha visita: ${p}. Tem?`],
  'Barba e cabelo': ['Produtos para barba e cabelo', 'Dá pra comprar no dia do corte ou reservar pelo WhatsApp.', p => `Olá! Tenho interesse no produto ${p}. Ainda tem?`],
  Outros: ['Outros produtos', 'Dá pra comprar no dia do corte ou reservar pelo WhatsApp.', p => `Olá! Tenho interesse no produto ${p}. Ainda tem?`],
};
function vitrineHTML(b) {
  const cat = p => p.categoria === 'Lanches' ? 'Bebidas' : VIT[p.categoria] ? p.categoria : 'Outros';
  return Object.entries(VIT).map(([c, [titulo, rodape, msg]]) => {
    const l = (b.vitrine || []).filter(p => cat(p) === c); if (!l.length) return '';
    return `<section class="passo vit" data-cat="${c}"><h2><i>✦</i>${titulo}</h2>
    <div class="vits">${l.map(p => `<div class="vi ${p.tem ? '' : 'off'}">${p.foto ? `<img class="vi-f" src="${esc(p.foto)}" alt="" loading="lazy">` : ''}<div><b>${esc(p.nome)}</b>${p.marca ? `<small class="vi-m">${esc(p.marca)}</small>` : ''}${p.desc ? `<small>${esc(p.desc)}</small>` : ''}</div><div class="vi-r"><b>${brl(p.preco)}</b>${p.tem ? (b.whatsapp ? `<a class="btn sm" href="${waLink(b.whatsapp, msg(`${p.nome} (${brl(p.preco)})`))}" target="_blank" rel="noopener">Quero</a>` : '') : '<span class="esg">esgotado</span>'}</div></div>`).join('')}</div>
    <p class="muted mini">${rodape}</p></section>`; }).join('');
}
const proximosDias = () => Array.from({ length: Math.max(1, P.bar.online?.diasMax || 15) }, (_, i) => addDays(hoje(), i));
const durTotal = () => durServ(P.sel.map(id => P.servicos.find(s => s.id === id)).filter(Boolean));
const valorTotal = () => P.sel.reduce((a, id) => a + (+P.servicos.find(s => s.id === id)?.preco || 0), 0);

async function carregarOcupadas(data) {
  if (P.ocupadas[data]) return P.ocupadas[data];
  const slots = await DB.query('slots', { campo: 'data', eq: data });
  const m = {}; slots.forEach(s => { (m[s.barbeiroId] = m[s.barbeiroId] || new Set()).add(s.hora); });
  return (P.ocupadas[data] = m);
}
async function livresDoDia(data) {
  const m = await carregarOcupadas(data), dur = durTotal() || 30, ant = P.bar.online?.antecedenciaMin ?? 30;
  const lista = P.b === 'qualquer' ? P.barbeiros : P.barbeiros.filter(b => b.id === P.b);
  const porHora = {};
  lista.forEach(b => horariosLivres(P.bar, data, dur, m[b.id] || new Set(), { antecedenciaMin: ant }).filter(h => !foraDe(b.id, data, h, dur)).forEach(h => (porHora[h] = porHora[h] || []).push(b.id)));
  return porHora;
}

// ---- Site da barbearia em volta do agendamento: situação de hoje, números reais, ícone por serviço, horários e contato ----
const letras = t => { let i = 0; return String(t).trim().split(/\s+/).map(p => `<span class="pl" aria-hidden="true">${[...p].map(c => `<span class="lt" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' '); };
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const SVG = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const hCurta = h => h.replace(':00', 'h').replace(/^0/, '');
function situacao(b) {   // pelo horário cadastrado: aberto agora, ou quando abre
  const ag = new Date(), m = ag.getHours() * 60 + ag.getMinutes(), h = { ...horarioDoDia(b, hoje()) };
  for (const a of P.avisos) if (a.d === hoje() && a.todos && h.aberto) { if (a.ini && !a.fim) h.fim = a.ini; else if (a.fim && !a.ini) h.ini = a.fim; } // hoje fecha mais cedo ou abre mais tarde
  if (h.aberto && m >= toMin(h.ini) && m < toMin(h.fim)) return ['on', `Aberto agora · até ${hCurta(h.fim)}`];
  if (h.aberto && m < toMin(h.ini)) return ['', `Abre hoje às ${hCurta(h.ini)}`];
  for (let i = 1; i <= 7; i++) { const d = addDays(hoje(), i), x = horarioDoDia(b, d); if (x.aberto) return ['', `Fechado agora · abre ${i === 1 ? 'amanhã' : DIAS[parseYmd(d).getDay()].toLowerCase()} às ${hCurta(x.ini)}`]; }
  return null;
}
function numeros(b) {
  const ps = P.servicos.map(s => +s.preco).filter(v => v > 0), dias = [0, 1, 2, 3, 4, 5, 6].filter(d => b.horarios?.[d]?.aberto).length, l = [[P.servicos.length, P.servicos.length === 1 ? 'serviço' : 'serviços']];
  if (ps.length) l.push([Math.min(...ps), 'a partir de', 'R$ ']);
  if (P.barbeiros.length > 1) l.push([P.barbeiros.length, 'barbeiros']);
  if (dias) l.push([dias, dias === 1 ? 'dia por semana' : 'dias por semana']);
  return l.slice(0, 4);
}
const IC_S = { tesoura: '<path d="M8.300 8.600l11.200 7.400M8.300 15.400l11.200-7.400"/><circle cx="6" cy="7.200" r="2.600"/><circle cx="6" cy="16.800" r="2.600"/>', barba: '<path d="M5 5.500v4.500a7 7 0 0 0 14 0V5.500"/><path d="M9.500 12.500c1.600 1 3.400 1 5 0"/>', maquina: '<rect x="8" y="8" width="8" height="12.500" rx="2.500"/><path d="M8 11h8M9.500 8V4.500M12 8V4.500M14.500 8V4.500"/>', gota: '<path d="M12 3.500c3 4 5.500 6.800 5.500 10a5.500 5.500 0 0 1-11 0c0-3.200 2.500-6 5.500-10z"/>', arco: '<path d="M4 13c3-4.500 13-4.500 16 0"/><path d="M7 16.500c2.500-1.800 7.500-1.800 10 0"/>' };
const icServ = n => { n = n.toLowerCase(); return SVG(IC_S[/corte|cabelo/.test(n) ? 'tesoura' : /barba|bigode/.test(n) ? 'barba' : /sobrancelha/.test(n) ? 'arco' : /luz|platin|pigment|matiz|tint|color|relax|progress/.test(n) ? 'gota' : /grad|pezinho|m[aá]quina|degrad|navalh/.test(n) ? 'maquina' : 'tesoura']); };
let siteOuve = null;
function siteLiga() {
  $$('[data-ir]').forEach(x => x.onclick = () => $('.passo')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const topo = $('#topo'), hero = $('.hero'); if (siteOuve) removeEventListener('scroll', siteOuve);
  siteOuve = () => topo.classList.toggle('on', !document.body.classList.contains('na-cena') && hero.getBoundingClientRect().bottom < 0);
  addEventListener('scroll', siteOuve, { passive: true }); siteOuve();
  if (P.contou || matchMedia('(prefers-reduced-motion:reduce)').matches) return;   // os números contam uma vez, ao aparecer
  const ns = $$('.nums [data-n]'); if (!ns.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting) || P.contou) return; P.contou = true; io.disconnect(); const t0 = performance.now();
    (function passo(t) { const p = Math.min(1, (t - t0) / 900), k = 1 - Math.pow(1 - p, 3); $$('.nums [data-n]').forEach(e => e.textContent = Math.round(+e.dataset.n * k)); if (p < 1) requestAnimationFrame(passo); })(t0); }, { threshold: .6 });
  ns.forEach(e => { e.textContent = 0; }); io.observe(ns[0].closest('.nums'));
}
// ---- Detalhes de época (estilo clássico): cidade de fábricas com fumaça, brasas, boina, navalha e relógio de bolso. Só objetos e cenário; nenhum personagem ----
const TR = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const BOINA = `<svg class="e-boina" viewBox="0 0 84 36" aria-hidden="true" ${TR}><path d="M9 27C6 17 15 9 29 8.500c16-.5 30 6 39 15.500"/><path d="M9 27c14-3.200 34-3.600 50-1.500 4 .5 7 .2 9-1.500"/><path d="M59 25.500c6 .4 13 2 18.500 5-6 1.300-13.500.6-19.500-1.800" fill="currentColor" fill-opacity=".18"/><path d="M29 8.500c9 4 17 9.500 22 16.800" stroke-width="1.300" opacity=".7"/><circle cx="29" cy="8.500" r="1.700" fill="currentColor"/></svg>`;
const NAVALHA = `<svg class="e-nav" viewBox="0 0 92 40" aria-hidden="true" ${TR}><path d="M44 8h38a5 5 0 0 1 5 5v7H46z"/><path d="M52 20v-12M46 20l-7 2.500"/><path d="M40 21L8 31a3.600 3.600 0 0 0 2.200 6.800L43 27.500a3.400 3.400 0 0 0-3-6.500z"/><circle cx="40.500" cy="24.300" r="1.500" fill="currentColor"/></svg>`;
const ORN = `<div class="orn" aria-hidden="true"><i></i>${NAVALHA}${BOINA}${NAVALHA}</div>`;
const CARTAS = `<svg class="e-ic e-carta" viewBox="0 0 60 44" aria-hidden="true" ${TR}><rect x="10" y="6" width="22" height="32" rx="3" transform="rotate(-14 21 22)"/><g transform="rotate(10 39 22)"><rect x="28" y="6" width="22" height="32" rx="3" fill="#12110e"/><path d="M39 15.500c-3.600 3.600-5.600 5.600-5.600 8a2.800 2.800 0 0 0 4.700 2c-.3 1.400-.9 2.400-1.900 3.100h5.600c-1-.7-1.600-1.700-1.900-3.100a2.800 2.800 0 0 0 4.700-2c0-2.400-2-4.400-5.600-8z" fill="currentColor" stroke="none"/></g></svg>`;
const COPO = `<svg class="e-ic e-copo" viewBox="0 0 40 44" aria-hidden="true" ${TR}><path d="M8 7h24l-3 31H11z"/><path d="M9.700 24h20.600l-1.300 14H11z" fill="currentColor" fill-opacity=".22"/><rect x="14" y="21" width="7.500" height="7.500" rx="1.200" transform="rotate(-16 17.700 24.700)"/><rect x="21" y="26" width="6.500" height="6.500" rx="1.200" transform="rotate(12 24.200 29.200)"/></svg>`;
const FERRADURA = `<svg class="e-ic e-ferr" viewBox="0 0 40 44" aria-hidden="true" ${TR}><path d="M9 38V20a11 11 0 0 1 22 0v18h-6.500V20a4.500 4.500 0 0 0-9 0v18z"/><path d="M12.200 33h.01M12.200 26h.01M14 16h.01M20 12.400h.01M26 16h.01M27.800 26h.01M27.800 33h.01" stroke-width="2.600"/></svg>`;
const ORN2 = `<div class="orn o2" aria-hidden="true"><i></i>${CARTAS}${COPO}${FERRADURA}</div>`;
const CORRENTE = `<svg class="e-cor" viewBox="0 0 390 150" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path pathLength="1" d="M195 30C150 96 70 104 -12 22"/><path pathLength="1" d="M195 30C240 96 320 104 402 22"/><rect x="187" y="14" width="16" height="13" rx="3"/><circle cx="195" cy="8" r="7"/></svg>`;
const RELOGIO = `<svg class="e-rel" viewBox="0 0 80 96" aria-hidden="true"><circle cx="40" cy="9" r="6" class="a"/><rect x="34" y="14" width="12" height="9" rx="2.500" class="a"/><circle cx="40" cy="56" r="36" class="cx"/><circle cx="40" cy="56" r="30" class="a"/>${[...Array(12)].map((_, i) => `<path class="tk" d="M40 ${i % 3 ? 30 : 29}v${i % 3 ? 3 : 6}" transform="rotate(${i * 30} 40 56)"/>`).join('')}<path class="ph" d="M40 56V40"/><path class="pm" d="M40 56V31"/><circle cx="40" cy="56" r="2.400" class="pi"/></svg>`;
const CIDADE = (() => {
  const jan = [[18, 106], [26, 106], [34, 112], [78, 104], [86, 104], [132, 110], [140, 110], [148, 116], [196, 108], [204, 108], [252, 112], [300, 104], [308, 110], [352, 108], [360, 108], [368, 114]];
  const fum = [[66, 24], [226, 14], [334, 34]];
  return `<div class="e-cid" aria-hidden="true"><svg viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice">
    <path class="c1" d="M0 150V96h22V70h9v26h34V84l16-12v24h30V58h8v38h36V88l14-10v18h40V64h10v32h30V86l16-12v22h34V72h9v24h36V90l15-10v16h14v54z"/>
    <path class="c2" d="M0 150v-40l24-16v16l24-16v16l12-8V24h12v72l14-9v23l24-16v16l24-16v16l26-17v17l18-12V14h13v82l11-8v22l24-16v16l24-16v16l18-12V34h12v66l10-6v16l24-16v16l20-13v53z"/>
    ${jan.map(([x, y], i) => `<rect class="jn" style="--i:${i}" x="${x}" y="${y}" width="4" height="6"/>`).join('')}
    <path class="lp" d="M388 150V96M382 96h12l-2-9h-8z"/><circle class="lz" cx="388" cy="91" r="16"/></svg>
    ${fum.map(([x, y], i) => `<i class="fm" style="left:${x / 4}%;bottom:${(150 - y) / 150 * 100}%;--i:${i}"><b></b><b></b><b></b></i>`).join('')}</div>`;
})();
let epocaT = 0;
function epoca() {
  const cl = document.body.dataset.estilo === 'classico', pm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hora = () => { const d = new Date(), m = d.getMinutes(), e = $('.e-rel'); if (e) { e.style.setProperty('--h', ((d.getHours() % 12) + m / 60) * 30 + 'deg'); e.style.setProperty('--m', m * 6 + 'deg'); } };
  hora(); clearInterval(epocaT); epocaT = setInterval(hora, 20e3);   // o relógio de bolso marca a hora de verdade
  let br = $('#brasas'); if (!cl || pm) return br?.remove();
  if (br) return; br = document.createElement('div'); br.id = 'brasas'; br.setAttribute('aria-hidden', 'true');
  let r = 7; const al = () => (r = (r * 16807) % 2147483647) / 2147483647;   // sempre o mesmo desenho, sem sorteio a cada visita
  br.innerHTML = [...Array(18)].map(() => `<i style="left:${(al() * 100).toFixed(1)}%;--t:${(7 + al() * 9).toFixed(1)}s;--a:${(-al() * 16).toFixed(1)}s;--x:${(al() * 80 - 40).toFixed(0)}px;--s:${(1.5 + al() * 2.2).toFixed(1)}px"></i>`).join('');
  document.body.append(br);
}
// ---- Cena de abertura: três poses desenhadas em traço (sem foto que não seja da barbearia). Agendar fica sempre à vista ----
const POSES = [['Sua cadeira', 'já tem hora.', 'Chegue no horário marcado e sente.'], ['Corte, barba', 'ou os dois.', 'Escolha o serviço e veja o preço antes.'], ['Marque em', 'poucos toques.', 'Sem ligar e sem esperar resposta.']];
const cenaHTML = b => `<section class="cena" id="cena" aria-label="Apresentação"><div class="palco">
  <div class="cn-m">${b.logo ? `<img src="${esc(b.logo)}" alt="">` : ''}<b>${esc(b.nome)}</b></div>
  <svg class="cn-d" viewBox="0 0 240 240" aria-hidden="true"><circle class="cn-aro0" cx="120" cy="120" r="110"/><circle class="cn-aro" id="cnAro" cx="120" cy="120" r="110" pathLength="1" transform="rotate(-90 120 120)"/>
    <g class="cn-g" pathLength="1"><rect x="100" y="40" width="42" height="19" rx="8" pathLength="1"/><path pathLength="1" d="M95 68h52a9 9 0 0 1 9 9v56H86V77a9 9 0 0 1 9-9z"/><rect x="76" y="134" width="90" height="19" rx="9" pathLength="1"/><path pathLength="1" d="M70 114h26M146 114h26M76 114v20M166 114v20"/><path pathLength="1" d="M121 153v32"/><path pathLength="1" d="M88 198q33-15 66 0M80 200h82"/><path pathLength="1" d="M76 148l-20 30H42"/></g>
    <g class="cn-g"><g class="cn-la"><path pathLength="1" d="M92 142L190 82"/><circle pathLength="1" cx="80" cy="150" r="14"/></g><g class="cn-lb"><path pathLength="1" d="M92 98l98 60"/><circle pathLength="1" cx="80" cy="90" r="14"/></g><circle class="cn-p" cx="124" cy="120" r="3"/><path pathLength="1" d="M58 188h124v12H58zM68 200v12M80 200v12M92 200v12M104 200v12M116 200v12M128 200v12M140 200v12M152 200v12M164 200v12M176 200v12"/></g>
    <g class="cn-g"><rect x="66" y="62" width="108" height="108" rx="16" pathLength="1"/><path pathLength="1" d="M66 94h108M94 50v22M146 50v22"/><path class="cn-ok" pathLength="1" d="M96 132l17 17 32-36"/></g></svg>
  <div class="cn-t" id="cnT"><small id="cnK">1 / 3</small><h1><span id="cnA">${POSES[0][0]}</span> <em id="cnB">${POSES[0][1]}</em></h1><p id="cnC">${POSES[0][2]}</p></div>
  <div class="cn-b"><button class="btn cn-ir" id="cnIr">Agendar agora</button><button class="cn-play" id="cnPlay" aria-label="Assistir a apresentação"><i></i><span>Assistir</span></button></div>
  <i class="cn-l"><i id="cnL"></i></i></div></section>`;
let cenaPara = null;
// A abertura ocupa uma tela só e anda pelo relógio, não pela rolagem (Hangel, 25/12: presa à rolagem ela travava, voltava e pedia vários arrastos).
// Ninguém mexe na rolagem da pessoa. Fora da tela, para de desenhar.
function cenaLiga() {
  const c = $('#cena'); if (!c) return; cenaPara?.();
  const gs = [...c.querySelectorAll('.cn-g')], N = POSES.length - 1, gr = x => Math.max(0, Math.min(1, x)), sv = x => { x = gr(x); return x * x * (3 - 2 * x); };
  const PARADA = 1500, TROCA = 900, TOTAL = N * (PARADA + TROCA);   // cada pose fica um pouco e troca
  let atual = -1, quadro = 0, antes = 0, visto = true, toca = !P.cenaFim && !matchMedia('(prefers-reduced-motion:reduce)').matches; P.cenaT ||= 0;
  const pDe = t => { const i = Math.min(N, Math.floor(t / (PARADA + TROCA))); return Math.min(N, i + sv((t - i * (PARADA + TROCA) - PARADA) / TROCA)); };
  const rotulo = () => { $('#cnPlay span').textContent = toca ? 'Pausar' : P.cenaFim ? 'Rever' : 'Assistir'; $('#cnPlay').classList.toggle('on', toca); };
  function desenha() {
    const p = pDe(P.cenaT), k = Math.round(p);
    if (k !== atual) { atual = k; $('#cnA').textContent = POSES[k][0]; $('#cnB').textContent = POSES[k][1]; $('#cnC').textContent = POSES[k][2]; $('#cnK').textContent = `${k + 1} / ${N + 1}`; }
    $('#cnT').style.transform = `translateY(${(k - p) * 24}px)`; $('#cnT').style.opacity = 1 - sv((Math.abs(k - p) - .25) / .25) * .6;
    $('#cnAro').style.strokeDashoffset = 1 - (.06 + .94 * p / N); $('#cnL').style.transform = `scaleX(${.04 + .96 * p / N})`;
    gs.forEach((g, i) => { const t = p - i, v = sv(1 - Math.abs(t) * 1.3); g.style.opacity = v; g.style.setProperty('--d', 1 - sv(t * 2 + 1.15)); g.style.transform = `translateY(${-t * 14}px) scale(${.94 + .06 * v})`; });
    c.style.setProperty('--corte', Math.sin(Math.max(0, p - .55) * Math.PI * 4) * gr(1.5 - Math.abs(p - 1) * 2));
  }
  const solta = () => { cancelAnimationFrame(quadro); quadro = 0; antes = 0; };
  function passo(t) {
    if (!c.isConnected) return cenaPara?.();
    P.cenaT = Math.min(TOTAL, P.cenaT + (antes ? Math.min(50, t - antes) : 0)); antes = t; desenha();
    if (P.cenaT >= TOTAL) { P.cenaFim = true; toca = false; solta(); return rotulo(); }
    quadro = requestAnimationFrame(passo);
  }
  const anda = () => { if (toca && visto && !quadro) quadro = requestAnimationFrame(passo); else if (!toca || !visto) solta(); };
  $('#cnPlay').onclick = () => { if (toca) toca = false; else { if (P.cenaFim) { P.cenaT = 0; P.cenaFim = false; } toca = true; } rotulo(); anda(); };
  $('#cnIr').onclick = () => $('.passo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const olho = 'IntersectionObserver' in window ? new IntersectionObserver(es => { const r = es.at(-1).intersectionRatio; visto = r > .15; document.body.classList.toggle('na-cena', r > .45); siteOuve?.(); anda(); }, { threshold: [0, .15, .16, .45, .46, 1] }) : null; olho?.observe(c);
  cenaPara = () => { solta(); olho?.disconnect(); document.body.classList.remove('na-cena'); cenaPara = null; };
  document.body.classList.toggle('na-cena', !!olho && scrollY < c.offsetHeight * .55);
  desenha(); rotulo(); anda();
}
function render() {
  poeAvisos(); const b = P.bar, h = horarioDoDia(b, hoje());
  const horarioTxt = (() => {
    const hs = b.horarios || {}, abertos = [1, 2, 3, 4, 5, 6, 0].filter(d => hs[d]?.aberto);
    if (!abertos.length) return '';
    const f = hs[abertos[0]], iguais = abertos.every(d => hs[d].ini === f.ini && hs[d].fim === f.fim);
    return iguais ? `${DOW[abertos[0]]} a ${DOW[abertos[abertos.length - 1]]} · ${f.ini.replace(':00', 'h')} às ${f.fim.replace(':00', 'h')}` : '';
  })();
  $('#pg').innerHTML = `${P.cena ? cenaHTML(b) : ''}
  <div class="topo" id="topo">${b.logo ? `<img src="${esc(b.logo)}" alt="">` : ''}<b>${esc(b.nome)}</b><button class="btn" data-ir>Agendar</button></div>
  <header class="hero rico${P.cena ? ' pos' : ''}">
    ${CORRENTE}<div class="h-aro"><i></i>${b.logo ? `<img class="logo" src="${esc(b.logo)}" alt="${esc(b.nome)}">` : `<div class="mono">${esc(b.nome.trim()[0] || 'B')}</div>`}</div>
    ${(s => s ? `<span class="st ${s[0]}"><i></i>${s[1]}</span>` : '')(situacao(b))}
    <h1 aria-label="${esc(b.nome)}">${letras(b.nome)}</h1>
    <p class="h-tag">Seu horário marcado em <em>poucos toques.</em></p>
    <p>${[b.cidade, horarioTxt].filter(Boolean).map(esc).join(' · ')}</p>
    <div class="h-cta"><button class="btn cn-ir" data-ir>Agendar agora</button></div>
    <div class="hero-l">${bidDominio() === bid ? '<a href="/entrada.html#cartao">Cartão fidelidade</a>' : ''}${b.whatsapp ? `<a href="${waLink(b.whatsapp, 'Olá!')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${b.instagram ? `<a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">@${esc(b.instagram)}</a>` : ''}${mapaLink(b, bid) ? `<a href="${mapaLink(b, bid)}" target="_blank" rel="noopener">Como chegar</a>` : ''}</div>
    ${avisoHTML()}
    ${b.online?.recado ? `<div class="recado">${esc(b.online.recado)}</div>` : ''}
    ${CIDADE}
  </header>
  <div class="nums sobe">${numeros(b).map(([n, t, pre]) => `<div><b>${pre || ''}<span data-n="${n}">${n}</span></b><small>${t}</small></div>`).join('')}</div>
  ${ORN}

  <section class="passo"><h2><i>1</i>Escolha o serviço</h2>
    <div class="servs">${P.servicos.map(s => `<button class="serv ${P.sel.includes(s.id) ? 'on' : ''}${P.novo === s.id ? ' novo' : ''}" data-s="${s.id}" aria-pressed="${P.sel.includes(s.id)}"><i class="s-ic">${icServ(s.nome)}</i><span><b>${esc(s.nome)}</b><small>${s.duracao} min</small></span><i class="s-l" aria-hidden="true"></i><b>${brl(s.preco)}</b><i class="ck"></i></button>`).join('')}</div>
  </section>

  ${P.barbeiros.length > 1 ? `<section class="passo ${P.sel.length ? '' : 'off'}"><h2><i>2</i>Com quem?</h2>
    <div class="barbs"><button class="barb ${P.b === 'qualquer' ? 'on' : ''}" data-b="qualquer" data-n="★"><span class="av">★</span><b>Qualquer um</b><small>primeiro livre</small></button>
    ${P.barbeiros.map(x => `<button class="barb ${P.b === x.id ? 'on' : ''}" data-b="${x.id}" data-n="${esc((x.nome.trim()[0] || '').toUpperCase())}"><span class="av" style="--c:${x.cor}">${esc(x.nome.split(' ').map(p => p[0]).slice(0, 2).join(''))}</span><b>${esc(x.nome.split(' ')[0])}</b><small${avisoDe(x.id, P.data) ? ' class="fora"' : ''}>${(a => a ? esc(`${P.data === hoje() ? 'hoje' : `dia ${parseYmd(P.data).getDate()}`} ${parteTxt(a, false)}`) : esc(x.nome.split(' ').slice(1).join(' ') || 'barbeiro'))(avisoDe(x.id, P.data))}</small></button>`).join('')}</div></section>` : ''}

  <section class="passo ${P.sel.length ? '' : 'off'}"><h2><i>${P.barbeiros.length > 1 ? 3 : 2}</i>Qual dia?</h2>
    <div class="dias">${proximosDias().map(d => { const dt = parseYmd(d), ab = horarioDoDia(b, d).aberto; return `<button class="dia ${d === P.data ? 'on' : ''}" data-d="${d}" ${ab ? '' : 'disabled'}><small>${d === hoje() ? 'Hoje' : DOW[dt.getDay()]}</small><b>${dt.getDate()}</b><small>${!ab && [...(b.folgas || []), ...b.folgasBia].includes(d) ? 'Fechado' : MES[dt.getMonth()]}</small></button>`; }).join('')}</div>
    <h2 class="sub">Horários vagos · ${dataBonita(P.data)}</h2>
    <div class="horas" id="horas"><p class="muted">Carregando…</p></div>
  </section>

  <section class="passo ${P.hora ? '' : 'off'}" id="pDados"><h2><i>${P.barbeiros.length > 1 ? 4 : 3}</i>Seus dados</h2>
    <label class="fld"><span>Seu nome</span><input id="nome" autocomplete="name" value="${esc(P.nome)}" placeholder="Nome e sobrenome"></label>
    <label class="fld"><span>Seu WhatsApp</span><input id="tel" inputmode="tel" autocomplete="tel" value="${esc(telBonito(P.tel))}" placeholder="(74) 9 9999-9999"></label>
    <p class="muted mini">Seu nome e WhatsApp ficam com a barbearia, para marcar, confirmar e falar com você sobre seus horários. Também ficam salvos neste aparelho, para você não escrever de novo. Ao confirmar, você aceita a <a class="priv" href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>.</p>
  </section>
  ${vitrineHTML(b)}
  ${ORN2}
  <section class="sobre"><div class="jornal" aria-hidden="true"><b>Diário da Barbearia</b><span>${esc((b.cidade || '').replace(/ - /, ' · '))}</span><span>${esc(new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</span></div><p class="over">A barbearia</p><h2>Onde e quando</h2>
    <div class="sb-g">
      <div class="sb-c sobe"><h3>Horário de funcionamento</h3>${RELOGIO}${[1, 2, 3, 4, 5, 6, 0].map(d => { const x = (b.horarios || {})[d]; return `<div class="sb-h ${d === new Date().getDay() ? 'hoje' : ''}"><span>${DIAS[d]}${d === new Date().getDay() ? ' <small>hoje</small>' : ''}</span><b>${x?.aberto ? `${x.ini} às ${x.fim}` : 'Fechado'}</b></div>`; }).join('')}</div>
      <div class="sb-c sobe"><h3>Fale com a gente</h3>${b.endereco || b.cidade ? `<p class="sb-e">${[b.endereco, b.cidade].filter(Boolean).map(esc).join('<br>')}</p>` : ''}
        <div class="sb-b">${mapaLink(b, bid) ? `<a class="btn" href="${mapaLink(b, bid)}" target="_blank" rel="noopener">${SVG('<path d="M12 21s-6.500-5.600-6.500-11a6.500 6.500 0 0 1 13 0c0 5.400-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.400"/>')}Como chegar</a>` : ''}${b.whatsapp ? `<a class="btn" href="${waLink(b.whatsapp, 'Olá!')}" target="_blank" rel="noopener">${SVG('<path d="M4 20l1.300-4.200A8 8 0 1 1 8.400 19z"/>')}WhatsApp</a>` : ''}${b.instagram ? `<a class="btn" href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">${SVG('<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><path d="M16.800 7.200h.01"/>')}Instagram</a>` : ''}</div></div>
    </div></section>
  <section class="fim sobe"><p class="tg" aria-hidden="true">Telegrama</p>${BOINA}<svg class="f-t" viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="110"/><path d="M92 142L190 82M92 98l98 60"/><circle cx="80" cy="150" r="14"/><circle cx="80" cy="90" r="14"/></svg>
    <h2>Seu próximo corte <em>começa aqui.</em></h2><button class="btn cn-ir" data-ir>Agendar agora</button>
    <p class="muted mini">${esc(b.nome)} · agendamento online por HR Smart</p></section>
  ${DB.modo === 'demo' ? `<p class="volta"><a href="index.html?demo${window.DemoMarca.qs}">Voltar ao sistema da barbearia (teste)</a></p>` : ''}
  <div class="espaco"></div>
  <footer class="rodape" id="rodape"></footer>`;
  // estilo da casa: a Bittencourtt usa o clássico inglês dos anos 1920 (letreiro, tabela de preços, risca de giz)
  document.body.dataset.estilo = ANTIGO ? 'antigo' : b.estilo || (/^bittencourt/.test(bid) ? 'classico' : '');
  if (!P.entrou && !ANTIGO && !matchMedia('(prefers-reduced-motion:reduce)').matches) {   // abertura: um risco dourado corta a tela e as duas metades se afastam; tocar pula
    const a = document.createElement('div'); a.className = 'abre'; a.setAttribute('aria-hidden', 'true'); a.innerHTML = '<i></i><i></i><b></b>';
    document.body.append(a); a.onclick = () => a.remove(); setTimeout(() => a.remove(), 1500);
  }
  if (!P.entrou) setTimeout(() => $('#pg')?.classList.remove('entra'), 3600);   // depois da entrada, o topo passa a acompanhar a rolagem
  $('#pg').classList.toggle('entra', !P.entrou); P.entrou = true; P.novo = null;   // a entrada toca uma vez, não a cada toque
  window.HRCliente?.liga({ nome: $('#nome'), tel: $('#tel'), texto: 'Agendando como' });   // já escreveu uma vez: não escreve de novo
  pintaHoras(); pintaRodape(); if (P.cena) cenaLiga(); siteLiga(); epoca();
  const ativo = $('.dia.on'), dias = $('.dias'); if (ativo && dias) dias.scrollLeft = ativo.offsetLeft - dias.clientWidth / 2 + ativo.clientWidth / 2; // só rola a faixa de dias, não a página
}

// Resumo de hoje que o sistema da barbearia publica (quem corta, quem espera, quando fica livre)
async function carregarAgora() {
  if (P.agoraEm && Date.now() - P.agoraEm < 60e3) return P.agora;
  try { const d = await DB.get('publico', 'hoje'); P.avisos = Array.isArray(d?.avisos) ? d.avisos.filter(a => a && /^\d{4}-\d{2}-\d{2}$/.test(a.d) && a.d >= hoje()) : []; P.agora = d && d.data === hoje() && Date.now() - (d.em || 0) < 3 * 3600e3 ? d : null; } catch { P.agora = null; }
  P.agoraEm = Date.now(); return P.agora;
}
const dentroDe = (h, dur, faixas) => { const m = toMin(h); return faixas.some(([a, b]) => m >= toMin(a) && m + dur <= toMin(b)); };
function faixasDe(lista, dur) { // junta horários seguidos: "08:00 às 12:00"
  if (!lista.length) return [];
  const ms = lista.map(toMin), passo = intervalo(P.bar), out = [];
  let ini = ms[0], ult = ms[0];
  for (const m of ms.slice(1)) { if (m - ult > passo) { out.push([ini, ult + Math.max(passo, 15)]); ini = m; } ult = m; }
  out.push([ini, ult + Math.max(passo, 15)]); return out.map(([a, b]) => `${toHM(a)} às ${toHM(b)}`);
}
async function pintaHoras() {
  const box = $('#horas'); if (!box) return;
  if (!P.sel.length) { box.className = 'horas'; box.innerHTML = '<p class="muted">Escolha um serviço primeiro.</p>'; return; }
  const tk = (P._tk = Math.random());
  const ehHoje = P.data === hoje();
  const [porHora0, agora] = await Promise.all([livresDoDia(P.data), ehHoje ? carregarAgora() : null]);
  if (tk !== P._tk) return;
  const dur = durTotal() || 30;
  // hoje: tira também quem está na fila da barbearia (o site não via a fila de chegada)
  const porHora = {};
  for (const h in porHora0) { const ok = porHora0[h].filter(id => !agora?.barbs?.[id] || dentroDe(h, dur, agora.barbs[id].livres || [])); if (ok.length) porHora[h] = ok; }
  const hs = Object.keys(porHora).sort();
  if (P.hora && (!porHora[P.hora] || (P.hb && !porHora[P.hora].includes(P.hb)))) { P.hora = null; P.hb = null; }
  const lista = P.b === 'qualquer' ? P.barbeiros : P.barbeiros.filter(b => b.id === P.b);
  const ini = n => esc(n.split(' ').map(p => p[0]).slice(0, 2).join(''));
  box.className = 'horas-g';
  box.innerHTML = lista.map(b => {
    const lh = hs.filter(h => porHora[h].includes(b.id)), ag = agora?.barbs?.[b.id];
    let status = '';
    if (ehHoje && ag) {
      if (ag.atual) status += `<p class="hg-l"><span class="pt on"></span>Cortando agora: <b>${esc(ag.atual)}</b>${ag.ate ? ` · até ~${ag.ate}` : ''}</p>`;
      else if (avisoDe(b.id, P.data) && !lh.length) status = '';
      else if (ag.pausa) status += `<p class="hg-l"><span class="pt"></span>Em pausa · volta ${ag.pausa}</p>`;
      else status += `<p class="hg-l"><span class="pt livre"></span>Livre agora</p>`;
      if (ag.espera?.length) status += `<p class="hg-l"><span class="pt"></span>Na vez: <b>${ag.espera.map(esc).join(' → ')}</b></p>`;
    }
    const fx = faixasDe(lh, dur), fimDia = horarioDoDia(P.bar, P.data).fim;
    const resumo = !lh.length ? `<p class="hg-d neg">${(a => a && !a.ini && !a.fim ? 'Não atende neste dia' : 'Sem horário vago neste dia')(avisoDe(b.id, P.data))}</p>`
      : fx.length === 1 && fx[0].endsWith(fimDia) ? `<p class="hg-d">Livre a partir de <b>${lh[0]}</b> até o fechamento (${fimDia.replace(':00', 'h')})</p>`
      : `<p class="hg-d">Livre: <b>${fx.join(' · ')}</b></p>`;
    return `<div class="hg"><div class="hg-t"><span class="av" style="--c:${b.cor}">${ini(b.nome)}</span><b>${esc(b.nome.split(' ')[0])}</b></div>${status}${resumo}
      ${lh.length ? `<div class="hg-hs">${lh.map(h => `<button class="hr ${P.hora === h && (P.b !== 'qualquer' || P.hb === b.id) ? 'on' : ''}" data-h="${h}" data-hb="${b.id}">${h}</button>`).join('')}</div>` : ''}</div>`;
  }).join('') || '<p class="muted">Sem horários livres neste dia.</p>';
  P.porHora = porHora; pintaRodape();
}
const nomeBarbSel = () => { const id = P.b !== 'qualquer' ? P.b : P.hb; return id && P.barbeiros.length > 1 ? (P.barbeiros.find(b => b.id === id)?.nome || '').split(' ')[0] : ''; };
function pintaRodape() {
  const r = $('#rodape'); if (!r) return;
  const n = P.sel.length;
  r.innerHTML = `<div><b>${n ? brl(valorTotal()) : 'Escolha um serviço'}</b><small>${n ? `${durTotal()} min${P.hora ? ` · ${dataBonita(P.data).split(',')[0]} ${parseYmd(P.data).getDate()}/${parseYmd(P.data).getMonth() + 1} às ${P.hora}${nomeBarbSel() ? ` · com ${esc(nomeBarbSel())}` : ''}` : ''}` : ''}</small></div>
    <button class="btn primary" id="ok" ${n && P.hora ? '' : `disabled data-porque="${n ? 'Escolha o horário primeiro' : 'Escolha um serviço primeiro'}"`}>Confirmar</button>`;
  const de = P.totAntes || 0, ate = n ? valorTotal() : 0, e = r.querySelector('b'); P.totAntes = ate;
  if (n && de !== ate && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const t0 = performance.now(); (function passo(t) { if (!e.isConnected) return; const p = Math.min(1, (t - t0) / 380), k = 1 - Math.pow(1 - p, 3); e.textContent = brl(de + (ate - de) * k); if (p < 1) requestAnimationFrame(passo); })(t0); }
}

document.addEventListener('click', async e => {
  const s = e.target.closest('[data-s]'), bb = e.target.closest('[data-b]'), d = e.target.closest('[data-d]'), h = e.target.closest('[data-h]');
  if (s) { const id = s.dataset.s; P.sel = P.sel.includes(id) ? P.sel.filter(x => x !== id) : [...P.sel, id]; P.novo = P.sel.includes(id) ? id : null; P.hora = null; P.hb = null; render(); }
  else if (bb) { P.b = bb.dataset.b; P.hora = null; P.hb = null; render(); }
  else if (d) { P.data = d.dataset.d; P.hora = null; P.hb = null; render(); }
  else if (h) { P.hora = h.dataset.h; P.hb = h.dataset.hb || null; $$('#horas .hr').forEach(x => x.classList.toggle('on', x === h)); $('#pDados').classList.remove('off'); pintaRodape(); setTimeout(() => $('#pDados').scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); if (!$('#nome').value) setTimeout(() => $('#nome').focus(), 400); }
  else if (e.target.id === 'ok') confirmar(e.target);
});
document.addEventListener('input', e => { if (e.target.id === 'nome') P.nome = e.target.value; if (e.target.id === 'tel') P.tel = e.target.value; });

async function confirmar(btn) {
  const nome = ($('#nome').value || '').trim(), tel = telLimpo($('#tel').value);
  if (nome.length < 3) { toast('Digite seu nome', 'erro'); $('#nome').focus(); return; }
  if (tel.length < 12) { toast('Digite seu WhatsApp com DDD', 'erro'); $('#tel').focus(); return; }
  if (!navigator.onLine) return toast('Você está sem internet. Conecte e toque em Confirmar de novo.', 'erro');
  btn.disabled = true; btn.textContent = 'Agendando…';
  const opcoes = P.porHora?.[P.hora] || [];
  const barbeiroId = P.b !== 'qualquer' ? P.b : (P.hb && opcoes.includes(P.hb) ? P.hb : opcoes[0]);
  if (!barbeiroId) return falhou(btn);
  const servs = P.sel.map(id => P.servicos.find(s => s.id === id)).filter(Boolean);
  const dur = durTotal(), id = novoId(), cel = celulas(P.bar, P.hora, dur), slots = cel.map(c => slotId(barbeiroId, P.data, c));
  const ag = {
    data: P.data, hora: P.hora, duracao: dur, barbeiroId, clienteNome: nome.slice(0, 79), clienteTel: tel,
    servicos: servs.map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 })), valor: valorTotal(),
    status: P.bar.online?.autoConfirmar ? 'confirmado' : 'pendente', origem: 'online', criadoEm: new Date().toISOString(), aceiteEm: new Date().toISOString(), slots,
  };
  try {
    // os "slots" garantem que dois clientes não peguem o mesmo horário ao mesmo tempo
    await DB.batch([
      ...slots.map((sid, i) => ({ op: 'set', col: 'slots', id: sid, data: { data: P.data, hora: cel[i], barbeiroId, agId: id }, publico: true })),
      { op: 'set', col: 'agendamentos', id, data: ag },
    ]);
    window.HRCliente?.guarda({ nome, tel });
    sucesso(ag);
  } catch (e) {
    console.error(e);
    // só 'permission-denied' quer dizer horário ocupado; o resto é conexão, e o horário escolhido continua marcado na tela
    if (e.code === 'permission-denied') return falhou(btn);
    toast('Não consegui confirmar. Confira a internet e toque de novo.', 'erro'); btn.disabled = false; btn.textContent = 'Confirmar';
  }
}
function falhou(btn) {
  toast('Esse horário acabou de ser ocupado. Escolha outro 🙏', 'erro');
  P.ocupadas = {}; P.hora = null; btn.disabled = false; btn.textContent = 'Confirmar'; pintaHoras();
}

function sucesso(ag) {
  const b = P.barbeiros.find(x => x.id === ag.barbeiroId);
  const fim = toHM(toMin(ag.hora) + ag.duracao), d = ag.data.replace(/-/g, '');
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ag.servicos.map(s => s.nome).join(' + ') + ' — ' + P.bar.nome)}&dates=${d}T${ag.hora.replace(':', '')}00/${d}T${fim.replace(':', '')}00&ctz=America/Bahia&details=${encodeURIComponent('Com ' + (b?.nome || ''))}&location=${encodeURIComponent([P.bar.endereco, P.bar.cidade].filter(Boolean).join(', '))}`;
  const msg0 = `Olá! Acabei de agendar pelo link:\n\n👤 ${ag.clienteNome}\n💈 ${ag.servicos.map(s => s.nome).join(' + ')}\n📅 ${dataBonita(ag.data)} às ${ag.hora}\n✂️ ${b?.nome || ''}`;
  $('#pg').innerHTML = `<div class="ok-pg">
    <div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <h1>${ag.status === 'confirmado' ? 'Horário confirmado!' : 'Pedido enviado!'}</h1>
    <p class="muted">${ag.status === 'confirmado' ? 'Te esperamos lá.' : 'A barbearia vai confirmar pelo WhatsApp em instantes.'}</p>
    <div class="resumo-ok">
      <div><small>Quando</small><b>${dataBonita(ag.data)} · ${ag.hora}</b></div>
      <div><small>Serviço</small><b>${esc(ag.servicos.map(s => s.nome).join(' + '))}</b></div>
      <div><small>Barbeiro</small><b>${esc(b?.nome || '')}</b></div>
      <div><small>Valor</small><b>${brl(ag.valor)}</b></div>
    </div>
    <a class="btn" href="${gcal}" target="_blank" rel="noopener">Salvar na minha agenda</a>
    <a class="btn ghost" href="${esc(location.href)}">Agendar outro horário</a>
  </div>`;
  scrollTo(0, 0);
}

iniciar().catch(()=>erro('Não foi possível abrir a agenda. <a href="">Tentar novamente</a>'));
