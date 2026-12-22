// Página pública: o cliente agenda sozinho pelo link (bio do Instagram / WhatsApp)
import { DB } from './db.js?v=144';
import { durServ, $, $$, esc, brl, parseYmd, addDays, hoje, toMin, toHM, DOW, MES, dataBonita, telLimpo, telBonito, waLink, novoId, horarioDoDia, horariosLivres, celulas, slotId, toast, LS, aplicaCor } from './core.js?v=175';

const P = { bar: null, servicos: [], barbeiros: [], sel: [], b: 'qualquer', data: null, hora: null, ocupadas: {}, carregando: false };
// endereço profissional: bittencourtt.hrsmart.app.br (a barbearia vem do nome antes do domínio)
const bidDominio = () => { const m = location.hostname.match(/^([a-z0-9-]+)\.hrsmart\.app\.br$/); return m && m[1] !== 'www' ? m[1] : ''; };
const bid = new URLSearchParams(location.search).get('b') || bidDominio() || (DB.modo === 'demo' ? 'bittencourtt' : '');

async function iniciar() {
  try { await DB.init({publico:true}); } catch (e) { return erro('Sistema em manutenção. Tente novamente mais tarde.'); }
  if (!bid) return erro('Link incompleto. Peça o link de agendamento para a barbearia.');
  DB.bid = bid;
  if (DB.modo === 'demo' && !(await DB.getBar())) {
    // demonstração: cria os dados de exemplo se ainda não existirem neste aparelho
    DB.user = { uid: 'demo', email: 'demo@barbearia.app', nome: 'Hugo Bittencourtt' };
    const { seedDemo } = await import('./seed.js?v=115'); await seedDemo();
  }
  [P.bar,P.servicos,P.barbeiros] = await Promise.all([
    DB.getBar(), DB.query('servicos'), DB.query('barbeiros')
  ]);
  if (P.bar && !P.bar.logo && /^bittencourt/.test(bid)) P.bar.logo = 'img/logo.png';
  if (!P.bar) return erro('Barbearia não encontrada.');
  aplicaCor(P.bar.cor);
  try { window.hrNatal && hrNatal.aplica(P.bar.natal === true, { logo: P.bar.logo || 'icons/icon-192.png', nome: P.bar.nome || '', cor: P.bar.cor || '', onde: 'site' }); } catch { }
  document.title = 'Agendar · ' + P.bar.nome;
  { const mk = { nome: P.bar.nome, cidade: (P.bar.cidade || '').replace(/ - /, ' · '), logo: P.bar.logo || '' }; window.introMarca?.(mk); try { localStorage.setItem('bb_marca_' + bid, JSON.stringify(mk)); } catch {} }
  if (!P.bar.online?.ativo) return erro(`A ${esc(P.bar.nome)} não está recebendo agendamentos online agora.`, true);

  P.servicos = P.servicos.filter(s => s.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  P.barbeiros = P.barbeiros.filter(b => b.ativo !== false && !b.removido).sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  if (P.barbeiros.length === 1) P.b = P.barbeiros[0].id;
  const salvo = JSON.parse(LS.getItem('bb_cliente') || '{}');
  P.nome = salvo.nome || ''; P.tel = salvo.tel || '';
  P.data = proximosDias().find(d => horarioDoDia(P.bar, d).aberto) || hoje();
  render();
}

function erro(msg, comZap) {
  $('#pg').innerHTML = `<div class="erro"><div class="mono">✂</div><p>${msg}</p>${comZap && P.bar?.whatsapp ? `<a class="btn primary" href="${waLink(P.bar.whatsapp, 'Olá! Quero agendar um horário.')}">Chamar no WhatsApp</a>` : ''}</div>`;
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
  lista.forEach(b => horariosLivres(P.bar, data, dur, m[b.id] || new Set(), { antecedenciaMin: ant }).forEach(h => (porHora[h] = porHora[h] || []).push(b.id)));
  return porHora;
}

function render() {
  const b = P.bar, h = horarioDoDia(b, hoje());
  const horarioTxt = (() => {
    const hs = b.horarios || {}, abertos = [1, 2, 3, 4, 5, 6, 0].filter(d => hs[d]?.aberto);
    if (!abertos.length) return '';
    const f = hs[abertos[0]], iguais = abertos.every(d => hs[d].ini === f.ini && hs[d].fim === f.fim);
    return iguais ? `${DOW[abertos[0]]} a ${DOW[abertos[abertos.length - 1]]} · ${f.ini.replace(':00', 'h')} às ${f.fim.replace(':00', 'h')}` : '';
  })();
  $('#pg').innerHTML = `
  <header class="hero">
    ${b.logo ? `<img class="logo" src="${esc(b.logo)}" alt="${esc(b.nome)}">` : `<div class="mono">${esc(b.nome.trim()[0] || 'B')}</div>`}
    <h1>${esc(b.nome)}</h1>
    <p>${[b.cidade, horarioTxt].filter(Boolean).map(esc).join(' · ')}</p>
    <div class="hero-l">${bidDominio() === bid ? '<a href="/entrada.html#cartao">Cartão fidelidade</a>' : ''}${b.whatsapp ? `<a href="${waLink(b.whatsapp, 'Olá!')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${b.instagram ? `<a href="https://instagram.com/${esc(b.instagram)}" target="_blank" rel="noopener">@${esc(b.instagram)}</a>` : ''}${b.endereco ? `<a href="https://maps.google.com/?q=${encodeURIComponent(b.endereco + ' ' + (b.cidade || ''))}" target="_blank" rel="noopener">Como chegar</a>` : ''}</div>
    ${b.online?.recado ? `<div class="recado">${esc(b.online.recado)}</div>` : ''}
  </header>

  <section class="passo"><h2><i>1</i>Escolha o serviço</h2>
    <div class="servs">${P.servicos.map(s => `<button class="serv ${P.sel.includes(s.id) ? 'on' : ''}" data-s="${s.id}"><span><b>${esc(s.nome)}</b><small>${s.duracao} min</small></span><b>${brl(s.preco)}</b><i class="ck"></i></button>`).join('')}</div>
  </section>

  ${P.barbeiros.length > 1 ? `<section class="passo ${P.sel.length ? '' : 'off'}"><h2><i>2</i>Com quem?</h2>
    <div class="barbs"><button class="barb ${P.b === 'qualquer' ? 'on' : ''}" data-b="qualquer"><span class="av">★</span><b>Qualquer um</b><small>primeiro livre</small></button>
    ${P.barbeiros.map(x => `<button class="barb ${P.b === x.id ? 'on' : ''}" data-b="${x.id}"><span class="av" style="--c:${x.cor}">${esc(x.nome.split(' ').map(p => p[0]).slice(0, 2).join(''))}</span><b>${esc(x.nome.split(' ')[0])}</b><small>${esc(x.nome.split(' ').slice(1).join(' ') || 'barbeiro')}</small></button>`).join('')}</div></section>` : ''}

  <section class="passo ${P.sel.length ? '' : 'off'}"><h2><i>${P.barbeiros.length > 1 ? 3 : 2}</i>Qual dia?</h2>
    <div class="dias">${proximosDias().map(d => { const dt = parseYmd(d), ab = horarioDoDia(b, d).aberto; return `<button class="dia ${d === P.data ? 'on' : ''}" data-d="${d}" ${ab ? '' : 'disabled'}><small>${d === hoje() ? 'Hoje' : DOW[dt.getDay()]}</small><b>${dt.getDate()}</b><small>${MES[dt.getMonth()]}</small></button>`; }).join('')}</div>
    <h2 class="sub">Horários vagos · ${dataBonita(P.data)}</h2>
    <div class="horas" id="horas"><p class="muted">Carregando…</p></div>
  </section>

  <section class="passo ${P.hora ? '' : 'off'}" id="pDados"><h2><i>${P.barbeiros.length > 1 ? 4 : 3}</i>Seus dados</h2>
    <label class="fld"><span>Seu nome</span><input id="nome" autocomplete="name" value="${esc(P.nome)}" placeholder="Nome e sobrenome"></label>
    <label class="fld"><span>Seu WhatsApp</span><input id="tel" inputmode="tel" autocomplete="tel" value="${esc(telBonito(P.tel))}" placeholder="(74) 9 9999-9999"></label>
  </section>
  ${(b.vitrine || []).length ? `<section class="passo vit"><h2><i>✦</i>Perfumes à venda na barbearia</h2>
    <div class="vits">${b.vitrine.map(p => `<div class="vi ${p.tem ? '' : 'off'}">${p.foto ? `<img class="vi-f" src="${esc(p.foto)}" alt="" loading="lazy">` : ''}<div><b>${esc(p.nome)}</b>${p.marca ? `<small class="vi-m">${esc(p.marca)}</small>` : ''}${p.desc ? `<small>${esc(p.desc)}</small>` : ''}</div><div class="vi-r"><b>${brl(p.preco)}</b>${p.tem ? (b.whatsapp ? `<a class="btn sm" href="${waLink(b.whatsapp, `Olá! Tenho interesse no perfume ${p.nome} (${brl(p.preco)}). Ainda tem?`)}" target="_blank" rel="noopener">Quero</a>` : '') : '<span class="esg">esgotado</span>'}</div></div>`).join('')}</div>
    <p class="muted mini">Dá pra comprar no dia do corte ou reservar pelo WhatsApp.</p></section>` : ''}
  ${DB.modo === 'demo' ? '<p class="volta"><a href="index.html">← Voltar ao sistema da barbearia (teste)</a></p>' : ''}
  <div class="espaco"></div>
  <footer class="rodape" id="rodape"></footer>`;
  pintaHoras(); pintaRodape();
  const ativo = $('.dia.on'), dias = $('.dias'); if (ativo && dias) dias.scrollLeft = ativo.offsetLeft - dias.clientWidth / 2 + ativo.clientWidth / 2; // só rola a faixa de dias, não a página
}

// Resumo de hoje que o sistema da barbearia publica (quem corta, quem espera, quando fica livre)
async function carregarAgora() {
  if (P.agoraEm && Date.now() - P.agoraEm < 60e3) return P.agora;
  try { const d = await DB.get('publico', 'hoje'); P.agora = d && d.data === hoje() && Date.now() - (d.em || 0) < 3 * 3600e3 ? d : null; } catch { P.agora = null; }
  P.agoraEm = Date.now(); return P.agora;
}
const dentroDe = (h, dur, faixas) => { const m = toMin(h); return faixas.some(([a, b]) => m >= toMin(a) && m + dur <= toMin(b)); };
function faixasDe(lista, dur) { // junta horários seguidos: "08:00 às 12:00"
  if (!lista.length) return [];
  const ms = lista.map(toMin), passo = Math.min(...ms.slice(1).map((m, i) => m - ms[i]).filter(x => x > 0), 30), out = [];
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
      else if (ag.pausa) status += `<p class="hg-l"><span class="pt"></span>Em pausa · volta ${ag.pausa}</p>`;
      else status += `<p class="hg-l"><span class="pt livre"></span>Livre agora</p>`;
      if (ag.espera?.length) status += `<p class="hg-l"><span class="pt"></span>Na vez: <b>${ag.espera.map(esc).join(' → ')}</b></p>`;
    }
    const fx = faixasDe(lh, dur), fimDia = horarioDoDia(P.bar, P.data).fim;
    const resumo = !lh.length ? '<p class="hg-d neg">Sem horário vago neste dia</p>'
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
    <button class="btn primary" id="ok" ${n && P.hora ? '' : 'disabled'}>Confirmar</button>`;
}

document.addEventListener('click', async e => {
  const s = e.target.closest('[data-s]'), bb = e.target.closest('[data-b]'), d = e.target.closest('[data-d]'), h = e.target.closest('[data-h]');
  if (s) { const id = s.dataset.s; P.sel = P.sel.includes(id) ? P.sel.filter(x => x !== id) : [...P.sel, id]; P.hora = null; P.hb = null; render(); }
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
  btn.disabled = true; btn.textContent = 'Agendando…';
  const opcoes = P.porHora?.[P.hora] || [];
  const barbeiroId = P.b !== 'qualquer' ? P.b : (P.hb && opcoes.includes(P.hb) ? P.hb : opcoes[0]);
  if (!barbeiroId) return falhou(btn);
  const servs = P.sel.map(id => P.servicos.find(s => s.id === id)).filter(Boolean);
  const dur = durTotal(), id = novoId(), cel = celulas(P.bar, P.hora, dur), slots = cel.map(c => slotId(barbeiroId, P.data, c));
  const ag = {
    data: P.data, hora: P.hora, duracao: dur, barbeiroId, clienteNome: nome.slice(0, 79), clienteTel: tel,
    servicos: servs.map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, duracao: +s.duracao || 30 })), valor: valorTotal(),
    status: P.bar.online?.autoConfirmar ? 'confirmado' : 'pendente', origem: 'online', criadoEm: new Date().toISOString(), slots,
  };
  try {
    // os "slots" garantem que dois clientes não peguem o mesmo horário ao mesmo tempo
    await DB.batch([
      ...slots.map((sid, i) => ({ op: 'set', col: 'slots', id: sid, data: { data: P.data, hora: cel[i], barbeiroId, agId: id }, publico: true })),
      { op: 'set', col: 'agendamentos', id, data: ag },
    ]);
    LS.setItem('bb_cliente', JSON.stringify({ nome, tel }));
    sucesso(ag);
  } catch (e) {
    console.error(e); falhou(btn);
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
