// Página da cliente: escolhe, marca, paga o sinal e acompanha. Endereço: agendar.html?b=<código>  ·  acompanhar: &p=<código do pedido>
import { DB } from './db.js?v=36';
import { esc, brl, hoje, soma, deYmd, DS, MES, dLonga, dCurta, dur, hm, min, telOk, telBr, telLimpo, wa, livres, diaCfg, slotsDe, calcula, doCatalogo, escolhe, sinalDe, pix, novoId, aplicaVisual, toast, plural, I } from './core.js?v=36';
import { RM, usaRamo, paginaDe } from './ramos.js?v=36';
import { qrSvg } from './qr.js?v=36';
const AVISOS = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev';
const le = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } }, poe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
let R, L, SV = [], MD = [], G = [], P, soltar = [];

export async function abrir(raiz, { pedido = '', servico = '' } = {}) {
  R = raiz; fechar(); P = { passo: pedido ? 'ver' : 'servicos', ids: [], arte: 0, data: '', hora: '', nome: '', tel: '', obs: '', id: pedido }; const g = le('unhas_eu', {}); P.nome = g.nome || ''; P.tel = g.tel || '';
  R.className = 'cl'; R.innerHTML = '<div class="cl-carga" role="status"><i></i><i></i><i></i><span>Abrindo a agenda…</span></div>';
  if (!R._liga) { R._liga = 1; R.addEventListener('click', clique); R.addEventListener('input', digita); R.addEventListener('submit', envia); }
  try {
    [L, SV, G] = await Promise.all([DB.get('publico', 'loja'), DB.lista('servicos'), DB.lista('galeria')]);
  } catch (e) { console.error(e); if (e.code === 'permission-denied') return aviso('Agenda abrindo em breve', 'O agendamento pela internet ainda está sendo preparado. Volte daqui a pouco.'); return aviso('Sem conexão', 'Não consegui abrir a agenda. Confira a internet e tente de novo.', '<button class="b pri" data-c="recarrega">Tentar de novo</button>'); }
  if (!L) return aviso('Agenda abrindo em breve', 'O agendamento pela internet ainda está sendo preparado. Volte daqui a pouco.');
  usaRamo(L.ramo); aplicaVisual(L); if (!document.getElementById('app')) document.title = 'Agendar · ' + L.nome;
  MD = doCatalogo(G, SV).filter(m => m.online); SV = SV.filter(s => s.online && s.preco > 0).sort((a, b) => a.ordem - b.ordem); G.sort((a, b) => a.ordem - b.ordem);
  if (pedido) return acompanha();
  if (!L.online?.ativo || !SV.length && !MD.length) return aviso('Agenda online fechada', `${L.nome} não está marcando pela internet agora.`, zapBt('Chamar no WhatsApp', 'Oi! Queria marcar um horário.'));
  if (servico && todos().some(s => s.id === servico)) P.ids = [servico]; else if (SV.length === 1) P.ids = [SV[0].id];   // um serviço só já vem marcado; link da manutenção já vem com o serviço marcado
  tela();
}
export function fechar() { soltar.forEach(f => f()); soltar = []; }
const aviso = (t, x, b = '') => { R.innerHTML = `<div class="cl-aviso">${L?.logo ? `<img src="${esc(L.logo)}" alt="">` : ''}<h1>${esc(t)}</h1><p>${esc(x)}</p>${b}</div>`; };
const zapBt = (t, msg, cl = 'b') => telOk(L?.whatsapp) ? DB.demo ? `<button class="${cl}" data-c="zapdemo">${I.zap}${t}</button>` : `<a class="${cl}" target="_blank" rel="noopener" href="${esc(wa(L.whatsapp, msg))}">${I.zap}${t}</a>` : '';
const conta = () => calcula(P.ids, L.modulos.arte && L.arte?.preco > 0 ? P.arte : 0, todos(), L), todos = () => [...SV, ...MD];

let olhoJa = false; // abre uma vez por visita; voltando de uma etapa, já aparece aberto
function ligaOlho() { const c = R.querySelector('#clOlho'); if (c) import('./olho.js?v=36').then(m => { if (c.isConnected) { const e = R.querySelector('.cl-fase'); m.capaOlho(c, { aberto: olhoJa, fase: t => { e.classList.toggle('ver', !!t); if (t && t !== e.textContent) e.textContent = t; } }); olhoJa = true; } }).catch(console.error); }
function tela(topo) {
  const q = conta();
  R.innerHTML = { servicos: vServicos, hora: vHora, dados: vDados }[P.passo]() + barra(q);
  if (P.passo === 'hora') pintaHoras(); else ligaOlho();
  if (topo) scrollTo(0, 0), R.scrollTo?.(0, 0), R.parentElement?.scrollTo?.(0, 0);
}
function barra(q) {
  const n = P.ids.length, ok = P.passo === 'servicos' ? n : P.passo === 'hora' ? P.hora : true;
  return `<div class="cl-barra ${n ? 'ver' : ''}"><div><b>${brl(q.valor)}</b><span>${dur(q.min)}${P.hora && P.passo !== 'servicos' ? ` · ${dCurta(P.data)} às ${P.hora}` : ''}</span></div>${P.passo === 'dados' ? '<button class="b pri" form="clDados" type="submit" id="clOk">Marcar horário</button>' : `<button class="b pri" data-c="segue" ${ok ? '' : 'disabled'}>${P.passo === 'servicos' ? 'Escolher horário' : 'Continuar'}</button>`}</div>`;
}
function cab(t, volta) { return `<header class="cl-cab"><button class="ic" data-c="volta" data-p="${volta}" aria-label="Voltar">${I.esq}</button><h1>${t}</h1><span>${{ hora: 'Passo 2 de 3', dados: 'Passo 3 de 3' }[P.passo] || ''}</span></header>`; }

function vServicos() {
  const grupos = [...new Set(SV.map(s => s.grupo || 'Serviços'))], olho = L.capaOlho && L.ramo === 'olhar', capa = !olho && G[0], resto = G.slice(olho ? 0 : 1).filter(g => !MD.some(m => m.id === 'cat_' + g.id));
  return `<header class="cl-hero ${capa || olho ? '' : 'sem'}">${olho ? '<canvas class="capa" id="clOlho" role="img" aria-label="Sobrancelha sendo preenchida, cílios sendo alongados e o olho se abrindo"></canvas>' : capa ? `<img class="capa" src="${esc(capa.img)}" alt="${esc(capa.legenda || 'Trabalho de ' + L.nome)}">` : ''}
    <div class="cl-placa">${olho ? '<span class="cl-fase" aria-hidden="true"></span>' : ''}<div class="cl-marca">${L.logo ? `<img src="${esc(L.logo)}" alt="Logo ${esc(L.nome)}">` : `<i>${esc(L.nome[0] || 'U')}</i>`}<div><h1>${esc(L.nome)}</h1><p>${esc([L.sub, L.cidade].filter(Boolean).join(' · '))}</p></div></div>
    <p class="cl-frase">${esc(L.frase || 'Escolha o serviço, veja o preço e marque seu horário em menos de um minuto.')}</p></div></header>
  ${L.online.recado ? `<p class="cl-recado">${esc(L.online.recado)}</p>` : ''}
  ${(meus => meus.length ? `<button class="cl-meu" data-c="meu" data-id="${meus[0].id}">${I.agenda}<span><b>Você já tem horário marcado</b><small>${esc(dCurta(meus[0].data))} às ${meus[0].hora}</small></span>${I.dir}</button>` : '')(le('unhas_meus_' + DB.bid, []).filter(m => m.data >= hoje()))}
  <main class="cl-corpo"><section>${MD.length ? `<h2>Catálogo</h2><p class="cl-dica">Gostou de uma? Toque e marque igual.</p><div class="cl-cat">${MD.map(m => { const on = P.ids.includes(m.id); return `<button class="cl-md ${on ? 'on' : ''}" data-c="sv" data-id="${m.id}" aria-pressed="${on}"><span><img loading="lazy" src="${esc(m.img)}" alt=""><i>${I.ok}</i></span><b>${esc(m.nome)}</b><small>${dur(m.min)}</small><strong>${brl(m.preco)}</strong></button>`; }).join('')}</div>${MD.length > 6 ? `<button class="b" data-c="maisCat">Ver as ${MD.length} fotos</button>` : ''}` : ''}${grupos.map(g => `<h2>${esc(g)}</h2><div class="cl-svs">${SV.filter(s => (s.grupo || 'Serviços') === g).map(s => { const on = P.ids.includes(s.id); return `<button class="cl-sv ${on ? 'on' : ''}" data-c="sv" data-id="${s.id}" aria-pressed="${on}"><i>${I.ok}</i><span><b>${esc(s.nome)}</b>${s.desc ? `<small>${esc(s.desc)}</small>` : ''}<em>${dur(s.min)}</em></span><strong>${brl(s.preco)}</strong></button>`; }).join('')}</div>`).join('')}
  ${L.modulos.arte && L.arte?.preco > 0 ? `<h2>Nail art</h2><div class="cl-arte"><span><b>Em quantas unhas?</b><small>${brl(L.arte.preco)} por unha${L.arte.min ? `, mais ${L.arte.min} min cada` : ''}</small></span><div class="passo"><button data-c="arte" data-n="-1" aria-label="Menos uma" ${P.arte ? '' : 'disabled'}>−</button><output>${P.arte}</output><button data-c="arte" data-n="1" aria-label="Mais uma" ${P.arte < 10 ? '' : 'disabled'}>+</button></div></div>` : ''}</section>
  ${resto.length ? `<aside><h2>${MD.length ? 'Mais trabalhos' : 'Trabalhos'}</h2><div class="cl-gal">${resto.map(f => `<figure><img loading="lazy" src="${esc(f.img)}" alt="${esc(f.legenda || RM.foto + ' ' + L.nome)}">${f.legenda ? `<figcaption>${esc(f.legenda)}</figcaption>` : ''}</figure>`).join('')}</div></aside>` : ''}</main>
  ${horarios() ? `<section class="cl-info"><h2>Quando atendo</h2><dl>${horarios()}</dl>${L.endereco ? `<a class="b" target="_blank" rel="noopener" href="${esc(mapa(L.endereco))}">${I.dir}${esc(L.endereco)}</a>` : L.enderecoDepois ? '<p>O endereço aparece quando o horário é confirmado.</p>' : ''}</section>` : ''}
  <footer class="cl-pe">${L.instagram ? `<a href="https://instagram.com/${esc(L.instagram)}" target="_blank" rel="noopener">@${esc(L.instagram)}</a>` : ''}${zapBt('WhatsApp', 'Oi! Tenho uma dúvida.', 'lk')}<button class="lk" data-c="priv">Privacidade</button></footer>`;
}
function vHora() {
  const ds = Array.from({ length: Math.min(90, L.online.diasMax || 60) + 1 }, (_, i) => soma(hoje(), i));
  if (!P.data) { P.data = ds.find(d => diaCfg(L, d).aberto) || hoje(); P.auto = 1; }
  return cab('Quando fica bom?', 'servicos') + `<main class="cl-corpo um"><div class="cl-dias" id="clDias">${ds.map(d => { const x = deYmd(d), ab = diaCfg(L, d).aberto; return `<button data-c="dia" data-d="${d}" class="${d === P.data ? 'on' : ''}" ${ab ? '' : 'disabled'} aria-label="${dLonga(d)}"><small>${d === hoje() ? 'Hoje' : DS[x.getDay()]}</small><b>${x.getDate()}</b><small>${MES[x.getMonth()]}</small></button>`; }).join('')}</div><h2 id="clDiaT">${esc(dLonga(P.data))}</h2><div id="clHoras" class="cl-horas" aria-live="polite"></div></main>`;
}
async function proximo() { // primeiro dia, depois do escolhido, em que o serviço cabe
  const q = conta(); let d = P.data;
  for (;;) { d = soma(d, 1); if (d > soma(hoje(), L.online.diasMax || 60)) return false; if (!diaCfg(L, d).aberto) continue; const oc = new Set((await DB.lista('slots', ['data', '==', d])).map(s => s.hora)); if (livres(L, d, q.min, oc, { antecedenciaH: L.online.antecedenciaH }).length) { P.data = d; return true; } }
}
async function pintaHoras() {
  const cx = R.querySelector('#clHoras'), d = P.data; if (!cx) return; R.querySelector('#clDias .on')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  cx.innerHTML = '<span class="osso"></span>'.repeat(8); const q = conta(); let oc;
  try { oc = new Set((await DB.lista('slots', ['data', '==', d])).map(s => s.hora)); } catch { cx.innerHTML = '<p>Não consegui ver os horários. Confira a internet e toque no dia de novo.</p>'; return; }
  if (d !== P.data || P.passo !== 'hora') return; const l = livres(L, d, q.min, oc, { antecedenciaH: L.online.antecedenciaH });
  if (P.hora && !l.includes(P.hora)) P.hora = '';
  if (P.auto && !l.length) { P.auto = 0; try { if (await proximo() && P.passo === 'hora') return tela(); } catch { } if (P.passo !== 'hora' || d !== P.data) return; } P.auto = 0; // abre no primeiro dia com vaga
  const bloco = (t, a) => a.length ? `<h3>${t}</h3><div>${a.map(h => `<button data-c="hora" data-h="${h}" class="${h === P.hora ? 'on' : ''}">${h}</button>`).join('')}</div>` : '';
  cx.innerHTML = l.length ? bloco('Manhã', l.filter(h => h < '12:00')) + bloco('Tarde', l.filter(h => h >= '12:00' && h < '18:00')) + bloco('Noite', l.filter(h => h >= '18:00')) : `<p>Nenhum horário livre de ${dur(q.min)} neste dia.</p><button class="b" data-c="prox">Procurar o próximo dia livre</button>${zapBt('Me avise se abrir uma vaga', `Oi! Queria ${q.itens.map(i => i.nome).join(' + ')} em ${dCurta(d)}, mas não tem horário. Pode me avisar se abrir uma vaga?`)}`;
}
function vDados() {
  const q = conta(), s = sinalDe(L, q.valor);
  return cab('Seus dados', 'hora') + `<main class="cl-corpo um"><div class="cl-resumo">${MD.filter(m => P.ids.includes(m.id)).map(m => `<img class="mdl" src="${esc(m.img)}" alt="Modelo escolhido">`).join('')}<b>${esc(q.itens.map(i => i.nome).join(' + '))}</b>${q.arte ? `<span>Nail art em ${plural(q.arte, 'unha', 'unhas')}</span>` : ''}<span>${esc(dLonga(P.data))}, às ${P.hora} (até ${hm(min(P.hora) + q.min)})</span><dl><dt>Total</dt><dd>${brl(q.valor)}</dd>${s ? `<dt>Sinal no Pix para garantir</dt><dd>${brl(s)}</dd><dt>No dia</dt><dd>${brl(q.valor - s)}</dd>` : ''}</dl></div>
  <form id="clDados" novalidate><label>Seu nome<input name="nome" autocomplete="name" maxlength="70" required value="${esc(P.nome)}"></label><label>Seu WhatsApp, com DDD<input name="tel" inputmode="tel" autocomplete="tel" maxlength="20" required value="${esc(telBr(P.tel))}" placeholder="(74) 9 0000-0000"></label><label>Quer contar alguma coisa? <small>opcional</small><textarea name="obs" rows="2" maxlength="300" placeholder="${RM.dica.obs}">${esc(P.obs)}</textarea></label>
  ${L.politica ? `<div class="cl-pol"><b>Combinados</b><p>${esc(L.politica)}</p></div>` : ''}<label class="cl-ace"><input type="checkbox" name="aceite"><span>Li os combinados e aceito a <button type="button" class="lk" data-c="priv">política de privacidade</button></span></label></form></main>`;
}

function digita(e) { const n = e.target.name; if (n in P) P[n] = e.target.value; }
async function clique(e) {
  const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c;
  if (a === 'sv') { const id = b.dataset.id; P.ids = escolhe(P.ids, id, todos()); if (!P.ids.length && SV.length === 1) P.ids = [SV[0].id]; P.hora = ''; R.querySelectorAll('[data-c=sv]').forEach(x => { const on = P.ids.includes(x.dataset.id); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); trocaBarra(); }
  if (a === 'maisCat') { b.previousElementSibling.classList.add('tudo'); b.remove(); }
  if (a === 'arte') { P.arte = Math.max(0, Math.min(10, P.arte + +b.dataset.n)); P.hora = ''; const c = b.parentElement; c.children[1].textContent = P.arte; c.children[0].disabled = !P.arte; c.children[2].disabled = P.arte > 9; trocaBarra(); }
  if (a === 'segue') { P.passo = P.passo === 'servicos' ? 'hora' : 'dados'; tela(1); }
  if (a === 'volta') { P.passo = b.dataset.p; tela(1); }
  if (a === 'dia') { P.auto = 0; P.data = b.dataset.d; P.hora = ''; R.querySelectorAll('#clDias button').forEach(x => x.classList.toggle('on', x === b)); R.querySelector('#clDiaT').textContent = dLonga(P.data); trocaBarra(); pintaHoras(); }
  if (a === 'hora') { P.hora = b.dataset.h; R.querySelectorAll('#clHoras button').forEach(x => x.classList.toggle('on', x === b)); trocaBarra(); }
  if (a === 'prox') { b.disabled = true; b.textContent = 'Procurando…'; if (await proximo()) return tela(); b.textContent = 'Agenda cheia por enquanto'; }
  if (a === 'recarrega') location.reload();
  if (a === 'zapdemo') toast('Na demonstração o WhatsApp não abre');
  if (a === 'meu') { P.id = b.dataset.id; P.passo = 'ver'; acompanha(); scrollTo(0, 0); R.parentElement?.scrollTo?.(0, 0); }
  if (a === 'novo') abrir(R);
  if (a === 'denovo') abrir(R, { servico: todos().find(s => ultimo?.itens?.includes(s.nome))?.id || '' });   // já vem com o que ela fez da última vez
  if (a === 'copia') { try { await navigator.clipboard.writeText(b.dataset.t); const v = b.innerHTML; b.classList.add('feito'); b.innerHTML = I.ok + 'Copiado'; setTimeout(() => { b.classList.remove('feito'); b.innerHTML = v; }, 1800); } catch { toast('Segure o dedo no código para copiar'); } }
  if (a === 'paguei' || a === 'cancelar' || a === 'remarcar') {
    if (a === 'cancelar' && !b.dataset.certo) { b.dataset.certo = 1; b.textContent = 'Toque de novo para pedir o cancelamento'; return; }
    b.disabled = true; try { await DB.grava([['junta', 'acompanhar', P.id, { pedido: a, pedidoEm: new Date().toISOString() }]]); avisa(P.id, a); toast(a === 'paguei' ? 'Avisado. Assim que o Pix for conferido, seu horário aparece confirmado.' : 'Pedido enviado. A resposta chega pelo WhatsApp.', 'ok'); } catch { b.disabled = false; toast('Não consegui enviar. Tente de novo.', 'erro'); }
  }
  if (a === 'ficha') { P.passo = 'ficha'; vFicha(); }
  if (a === 'ver') acompanha();
  if (a === 'priv') priv();
  if (a === 'fechaPriv') b.closest('.cl-folha').remove();
}
function trocaBarra() { const v = R.querySelector('.cl-barra'); if (!v) return; const t = document.createElement('div'); t.innerHTML = barra(conta()); v.className = t.firstChild.className; v.innerHTML = t.firstChild.innerHTML; }
const erra = (c, t) => { toast(t, 'erro'); c.classList.remove('treme'); c.offsetWidth; c.classList.add('treme'); c.focus(); };
function avisa(id, tipo) { if (!DB.demo) fetch(AVISOS + '/unhas/novo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bid: DB.bid, id, tipo }) }).catch(() => { }); }

async function envia(e) {
  e.preventDefault(); const f = e.target; if (f.id === 'clFicha') return enviaFicha(f);
  const nome = f.nome.value.trim(), tel = telLimpo(f.tel.value), bt = R.querySelector('#clOk');
  if (nome.length < 3) return erra(f.nome, 'Escreva seu nome'); if (!telOk(tel)) return erra(f.tel, 'Confira o WhatsApp, com DDD'); if (!f.aceite.checked) return erra(f.aceite, 'Marque que leu os combinados');
  if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Marcando…';
  const q = conta(), id = novoId(), slots = slotsDe(P.data, P.hora, q.min), agora = new Date().toISOString(), sinal = sinalDe(L, q.valor);
  try {
    await DB.reserva(id, slots, [], [
      ['set', 'agendamentos', id, { data: P.data, hora: P.hora, servicos: P.ids, arte: q.arte, min: q.min, clienteNome: nome, clienteTel: tel, obs: P.obs.trim().slice(0, 300), status: 'pendente', origem: 'online', slots, criadoEm: agora, aceiteEm: agora }],
      ['set', 'acompanhar', id, { nome: nome.split(' ')[0].slice(0, 30), data: P.data, hora: P.hora, min: q.min, itens: q.itens.map(i => i.nome), arte: q.arte, valor: q.valor, sinal, sinalPago: false, status: 'pendente' }],
    ]);
  } catch (x) {
    console.error(x); bt.disabled = false; bt.textContent = 'Marcar horário';
    if (x.code === 'ocupado' || x.code === 'permission-denied') { P.hora = ''; P.passo = 'hora'; tela(1); return toast('Esse horário acabou de ser ocupado. Escolha outro.', 'erro'); }
    return toast('Sem conexão. Seu horário ainda não foi marcado, tente de novo.', 'erro');
  }
  poe('unhas_eu', { nome, tel }); poe('unhas_meus_' + DB.bid, [{ id, data: P.data, hora: P.hora }, ...le('unhas_meus_' + DB.bid, []).filter(m => m.data >= hoje())].slice(0, 5)); avisa(id, 'novo');
  P.id = id; P.passo = 'ver'; P.novo = 1; if (!DB.demo) history.replaceState(null, '', linkPedido(id)); acompanha(); scrollTo(0, 0); R.parentElement?.scrollTo?.(0, 0);
}
// ---------- informações úteis ----------
const h12 = h => h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h'), DN = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function horarios() { // junta dias seguidos com o mesmo horário: "Segunda a sexta, das 8h às 12h e das 14h às 18h"
  const g = []; for (const d of [1, 2, 3, 4, 5, 6, 0]) { const x = L.horarios?.[d]; if (!x?.aberto) continue; const t = x.pausa && x.pIni ? `das ${h12(x.ini)} às ${h12(x.pIni)} e das ${h12(x.pFim)} às ${h12(x.fim)}` : `das ${h12(x.ini)} às ${h12(x.fim)}`, u = g.at(-1); if (u && u.t === t && u.f + 1 === (d || 7)) u.f = d || 7; else g.push({ i: d || 7, f: d || 7, t }); }
  return g.map(x => `<div><dt>${DN[x.i % 7]}${x.f > x.i ? (x.f === x.i + 1 ? ' e ' : ' a ') + DN[x.f % 7].toLowerCase() : ''}</dt><dd>${x.t}</dd></div>`).join('');
}
const linhas = (v, padrao) => (v == null ? padrao : String(v).split('\n')).map(x => x.trim()).filter(Boolean);
const orienta = (t, l) => l.length ? `<section class="cl-ori"><h2>${t}</h2><ul>${l.map(x => `<li>${I.ok}<span>${esc(x)}</span></li>`).join('')}</ul></section>` : '';
const mapa = e => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([e, L.cidade].filter(Boolean).join(', '))}`;
const quanto = d => { const n = Math.round((deYmd(d) - deYmd(hoje())) / 864e5); return n < 0 ? '' : n === 0 ? 'É hoje' : n === 1 ? 'É amanhã' : `Faltam ${n} dias`; };
function agendaIphone(a, lugar) { const z = s => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, ' '), t = (h) => a.data.replace(/-/g, '') + 'T' + h.replace(':', '') + '00', f = hm(min(a.hora) + a.min), c = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HR Smart//Agenda//PT', 'BEGIN:VEVENT', 'UID:' + P.id + '@hrsmart.app.br', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), `DTSTART;TZID=America/Bahia:${t(a.hora)}`, `DTEND;TZID=America/Bahia:${t(f)}`, 'SUMMARY:' + z(RM.evento + ' · ' + L.nome), ...(lugar ? ['LOCATION:' + z([lugar, L.cidade].filter(Boolean).join(', '))] : []), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + z('Seu horário com ' + L.nome), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); return URL.createObjectURL(new Blob([c], { type: 'text/calendar;charset=utf-8' })); }
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent); let ultimo = null;
export const linkPedido = (id, sv) => { const u = new URL(paginaDe(DB.bid), location.href.split('?')[0]); u.searchParams.set('b', DB.bid); if (id) u.searchParams.set('p', id); if (sv) u.searchParams.set('s', sv); return u.href; };

function acompanha() { fechar(); soltar.push(DB.ouveDoc('acompanhar', P.id, a => { if (P.passo === 'ficha') return; a ? vAcomp(a) : aviso('Horário não encontrado', 'Confira o link ou marque um novo horário.', '<button class="b pri" data-c="novo">Marcar horário</button>'); }, () => aviso('Sem conexão', 'Confira a internet e abra de novo.'))); }
function vAcomp(a) {
  const o = L.online, falta = a.status === 'pendente' && a.sinal > 0 && !a.sinalPago, venc = a.data < hoje();
  const cod = falta && o.pixChave ? pix({ chave: o.pixChave, tipo: o.pixTipo, nome: o.pixNome || L.nome, cidade: L.cidade, valor: a.sinal, txid: 'U' + P.id.slice(0, 20) }) : '';
  const [t, x, cl] = { pendente: falta ? ['Falta o sinal', 'O horário está separado para você. Ele fica garantido depois do Pix conferido.', 'esp'] : ['Pedido enviado', 'Agora é só aguardar a confirmação.', 'esp'], confirmado: ['Horário confirmado', 'Está tudo certo. Te espero!', 'ok'], atendido: ['Atendimento feito', 'Obrigada pela visita.', 'ok'], cancelado: ['Horário cancelado', 'Se quiser, marque outro dia.', 'nao'], faltou: ['Horário não aproveitado', 'Marque outro dia quando quiser.', 'nao'] }[a.status] || ['Seu horário', '', 'esp'];
  ultimo = a; const lugar = a.endereco || L.endereco, vem = a.status === 'confirmado' && !venc, ini = a.data.replace(/-/g, '') + 'T' + a.hora.replace(':', '') + '00', fim = a.data.replace(/-/g, '') + 'T' + hm(min(a.hora) + a.min).replace(':', '') + '00';
  R.innerHTML = `<header class="cl-st ${cl}"><i>${cl === 'ok' ? I.ok : cl === 'nao' ? I.x : I.receber}</i><h1>${t}</h1><p>${esc(a.nome)}, ${x.charAt(0).toLowerCase() + x.slice(1)}</p>${vem ? `<b class="cl-qto">${quanto(a.data)}, às ${a.hora}</b>` : ''}</header><main class="cl-corpo um">
  <div class="cl-resumo"><b>${esc(a.itens.join(' + '))}</b>${a.arte ? `<span>Nail art em ${plural(a.arte, 'unha', 'unhas')}</span>` : ''}<span>${esc(dLonga(a.data))}, às ${a.hora}</span>${lugar && a.status === 'confirmado' ? `<span>${esc(lugar)}${L.cidade ? ', ' + esc(L.cidade) : ''}</span>` : L.enderecoDepois && a.status === 'pendente' ? '<span>O endereço aparece aqui depois da confirmação.</span>' : ''}<dl><dt>Total</dt><dd>${brl(a.valor)}</dd>${a.sinal && a.status !== 'atendido' ? `<dt>Sinal${a.sinalPago ? ' pago' : ''}</dt><dd>${brl(a.sinal)}</dd>` : ''}</dl></div>
  ${cod ? `<section class="cl-pix"><h2>Pague ${brl(a.sinal)} no Pix</h2><div class="qr">${qrSvg(cod, { margem: 3, cor: '#111', fundo: '#fff' })}</div><code>${esc(cod)}</code><button class="b pri" data-c="copia" data-t="${esc(cod)}">${I.copia}Copiar código do Pix</button>${a.pedido === 'paguei' ? '<p class="cl-ok">Você avisou que pagou. Falta conferir.</p>' : '<button class="b" data-c="paguei">Já paguei</button>'}${DB.demo ? '<p class="cl-peq">Demonstração: este código não recebe pagamento.</p>' : ''}</section>` : ''}
  ${a.pedido === 'cancelar' || a.pedido === 'remarcar' ? `<p class="cl-ok">Seu pedido para ${a.pedido} foi enviado. A resposta chega pelo WhatsApp.</p>` : ''}
  ${vem ? orienta('Antes de vir', linhas(L.antes, RM.antes)) : a.status === 'atendido' ? orienta('Para durar mais', linhas(L.depois, RM.depois)) : ''}
  <div class="cl-acoes">${vem && lugar ? `<a class="b pri" target="_blank" rel="noopener" href="${esc(mapa(lugar))}">${I.dir}Como chegar</a>` : ''}${vem && IOS && !DB.demo ? `<a class="b" href="${agendaIphone(a, lugar)}" download="meu-horario.ics">${I.agenda}Pôr na minha agenda</a>` : a.status === 'confirmado' && !venc && !DB.demo ? `<a class="b" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(RM.evento + ' · ' + L.nome)}&dates=${ini}/${fim}&ctz=America/Bahia">${I.agenda}Pôr na minha agenda</a>` : ''}
  ${L.modulos.ficha && ['pendente', 'confirmado'].includes(a.status) ? `<button class="b" data-c="ficha">${I.clientes}Ficha de saúde <small>opcional, 1 minuto</small></button>` : ''}
  ${zapBt('Falar no WhatsApp', `Oi! Sobre meu horário de ${dCurta(a.data)} às ${a.hora}.`)}
  ${['pendente', 'confirmado'].includes(a.status) && !venc && !['cancelar', 'remarcar'].includes(a.pedido) ? '<button class="b" data-c="remarcar">Pedir para remarcar</button><button class="lk" data-c="cancelar">Cancelar horário</button>' : ''}
  ${['atendido', 'cancelado', 'faltou'].includes(a.status) || venc ? `<button class="b pri" data-c="${a.status === 'atendido' || venc ? 'denovo' : 'novo'}">${a.status === 'atendido' || venc ? 'Marcar de novo' : 'Marcar outro horário'}</button>` : ''}</div>
  ${!DB.demo && P.novo ? '<p class="cl-peq">Guarde este link: é por ele que você acompanha seu horário.</p>' : ''}</main>`;
}
export const camposFicha = (f = {}) => RM.ficha.map(([k, t]) => `<fieldset class="sn"><legend>${t}</legend><div>${['nao', 'sim'].map(v => `<label><input type="radio" name="${k}" value="${v}" ${f[k] === v ? 'checked' : ''}><span>${v === 'sim' ? 'Sim' : 'Não'}</span></label>`).join('')}</div></fieldset>`).join('') + `<label>Se respondeu sim, conte um pouco<textarea name="alergiaQual" rows="2" maxlength="300">${esc(f.alergiaQual || '')}</textarea></label>`;
export const lerFicha = fd => ({ ...Object.fromEntries(RM.ficha.map(([k]) => [k, fd.get(k) || ''])), alergiaQual: String(fd.get('alergiaQual') || '').trim().slice(0, 300) });
function vFicha() {
  R.innerHTML = `<header class="cl-cab"><button class="ic" data-c="ver" aria-label="Voltar">${I.esq}</button><h1>Ficha de saúde</h1></header><main class="cl-corpo um"><p>Serve para escolher os produtos certos e cuidar de você com segurança. Responda só o que quiser. Só ${esc(L.nome)} lê.</p><form id="clFicha">${camposFicha()}<label class="cl-ace"><input type="checkbox" name="aceite"><span>Autorizo ${esc(L.nome)} a guardar estes dados de saúde só para o meu atendimento. Posso pedir para apagar quando quiser.</span></label><button class="b pri">Enviar ficha</button></form></main>`; R.parentElement?.scrollTo?.(0, 0); scrollTo(0, 0);
}
async function enviaFicha(f) {
  if (!f.aceite.checked) return erra(f.aceite, 'Para enviar, marque a autorização'); const bt = f.querySelector('.pri'); if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Enviando…';
  try { await DB.grava([['set', 'fichas', P.id, { ...lerFicha(new FormData(f)), aceite: true, aceiteEm: new Date().toISOString() }]]); toast('Ficha enviada', 'ok'); }
  catch (e) { bt.disabled = false; bt.textContent = 'Enviar ficha'; return toast(e.code === 'permission-denied' ? 'Você já enviou a ficha deste horário.' : 'Não consegui enviar. Tente de novo.', 'erro'); }
  P.passo = 'ver'; acompanha();
}
function priv() {
  const d = document.createElement('div'); d.className = 'cl-folha'; d.innerHTML = `<div role="dialog" aria-label="Privacidade"><h2>Privacidade</h2><p><b>O que guardamos:</b> seu nome, WhatsApp, os horários marcados e o que você escrever no pedido. A ficha de saúde é opcional e só é guardada se você autorizar.</p><p><b>Para quê:</b> marcar, confirmar e lembrar seu horário, receber o pagamento e atender com segurança.</p><p><b>Quem vê:</b> ${esc(L.nome)}, responsável pelos dados. O sistema é da HR Smart, que cuida da parte técnica e não usa seus dados. Eles ficam em servidores do Google. Um assistente de escrita por inteligência artificial pode ajudar a redigir mensagens, sem receber seu nome, telefone ou ficha de saúde.</p><p><b>Por quanto tempo:</b> enquanto você for cliente, ou até pedir para apagar. Registros de pagamento podem ficar sem o seu nome.</p><p><b>Seus direitos:</b> ver, corrigir ou apagar seus dados. Peça pelo WhatsApp${L.whatsapp && !DB.demo ? ' ' + esc(telBr(L.whatsapp)) : ''} ou no atendimento.</p><p><b>Neste aparelho:</b> guardamos seu nome, telefone e o link do horário para não digitar de novo. Não usamos anúncios nem rastreadores.</p><button class="b pri" data-c="fechaPriv">Fechar</button></div>`; R.append(d);
}
