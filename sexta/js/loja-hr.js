// Ajustes da loja do cliente e ensaio da equipe pelo app da HR Smart (pedido do Hangel, 29/12/2026).
// Fala só com /<loja>/api/hr (pedidocerto-worker/hr.js), que não entrega vendas, clientes, Pix, contas nem salários. Sem internet ou com a loja fechada, o ajuste fica guardado e entra depois.
import { esc } from '../../barbearia/js/core.js?v=72';
const PASSO = ['Atender', 'Lançar', 'Preparar', 'Levar', 'Pedir a conta', 'Receber'], QUEM = ['garçom', 'garçom', 'cozinha', 'garçom', 'garçom', 'caixa'];
const seg = s => { s = Math.max(0, Math.round(s)); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + s % 60 + ' s' : ''); }, plu = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const CH = [['cozcaixa', 'O caixa comanda a cozinha', 'Ligado: a cozinha só vê a TV ou a comanda impressa. Desligado: ela toca em Iniciar e Pronto.'], ['qrmesa', 'Cliente pede pelo QR da mesa', ''], ['garrecebe', 'Garçom recebe na mesa', 'Desligado: só o caixa recebe.']];
const NOME = { mesas: 'Mesas', garcons: 'Garçons', taxa: 'Taxa de serviço', abre: 'Abre', fecha: 'Fecha', cozcaixa: 'O caixa comanda a cozinha', qrmesa: 'Pedido pelo QR da mesa', garrecebe: 'Garçom recebe na mesa', latas: 'Sabores das latas' };
const mostra = (k, v) => Array.isArray(v) ? v.join(', ') || 'nenhum' : v === true ? 'ligado' : v === false ? 'desligado' : k === 'taxa' ? (v ? v + '%' : 'não cobra') : String(v);

export function lojaHR({ DB, demo, toast, I }) {
  const le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const L = {}, da = l => L[l] || (L[l] = { v: null, est: '', msg: {}, em: 0, t: {} }), KP = l => (demo() ? 'hr_ajx_' : 'hr_aj_') + l, KF = l => (demo() ? 'hr_ajfx_' : 'hr_ajf_') + l, pend = l => le(KP(l)) || {}, feitos = l => le(KF(l)) || {};
  /* modo de exemplo: uma loja de mentira, só na memória */
  const EX = { aberta: true, gmail: true, nome: 'Barão Chopp Bar', aj: { mesas: 12, garcons: [{ nome: 'Ana', pin: true }, { nome: 'João', pin: true }], taxa: 10, abre: '17:00', fecha: '02:00', cozcaixa: true, qrmesa: true, garrecebe: true, latas: [] }, ult: null, ens: null };
  function finge(d) {
    if (d.acao === 'ajusta') EX.aj[d.k] = d.k === 'garcons' ? d.v.map(n => EX.aj.garcons.find(g => g.nome === n) || { nome: n, pin: false }) : d.v;
    if (d.acao === 'comecar') EX.ens = { em: Date.now(), agora: Date.now(), quem: EX.aj.garcons.map(g => ({ nome: g.nome, on: true })), caixa: true, cozinha: true, l: [], coz: { n: 0, fila: 0, velho: 0, media: 0 } };
    if (d.acao === 'chama') { const q = EX.ens.quem.filter(g => (!d.nome || g.nome === d.nome) && !EX.ens.l.some(r => r.nome === g.nome)); EX.ens.l.push(...q.map((g, i) => ({ nome: g.nome, mesa: i + 1, t: [] }))); return { n: q.length, v: EX }; }
    if (d.acao === 'pedidos') { EX.ens.coz.n += d.n; EX.ens.coz.fila += d.n; return { n: d.n, v: EX }; }
    if (d.acao === 'acabar') { EX.ult = { em: EX.ens.em, fim: Date.now(), pres: ['Ana', 'João', 'Caixa', 'Cozinha'], falta: [], l: EX.ens.l.map(r => ({ nome: r.nome, t: r.t })), coz: { n: EX.ens.coz.n, media: 0 } }; EX.ens = null; }
    return { v: EX };
  }
  async function pede(loja, d = {}) {
    if (demo()) return structuredClone(finge(d)); if (!navigator.onLine) throw Object.assign(Error('Sem internet agora'), { rede: 1 });
    const vai = async x => { let r; try { r = await fetch(`/${loja}/api/hr`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(x) }); } catch { throw Object.assign(Error('Sem ligação com a loja. Tente de novo'), { rede: 1 }); } return [r.status, await r.json().catch(() => null)]; };
    let [s, j] = await vai(d); if (s === 401) [s, j] = await vai({ ...d, token: await DB.token() }); if (s === 404 && !j) return { v: { aberta: false } }; if (s !== 200 || !j) throw Object.assign(Error(j?.erro || 'A loja não respondeu. Tente de novo'), { rede: s >= 500 || s === 429 || !j ? 1 : 0 }); return j;
  }
  /* ---- ajustes ---- */
  async function carrega(loja, ja) {
    const x = da(loja); if (x.indo || !ja && x.v && Date.now() - x.em < 2e4) return; x.indo = 1;
    try { x.v = (await pede(loja)).v; x.em = Date.now(); x.est = ''; if (x.v.aberta) for (const [k, v] of Object.entries(pend(loja))) await envia(loja, k, v, 1); } catch (e) { x.est = e.message; } finally { x.indo = 0; pinta(loja); }
  }
  async function envia(loja, k, v, quieto) {
    const x = da(loja); poe(KP(loja), { ...pend(loja), [k]: v }); if (!x.v?.aberta) { x.msg[k] = ['', 'Guardado. Entra quando a loja abrir']; return pinta(loja); }
    x.msg[k] = ['', 'Salvando…']; if (!quieto) pinta(loja); const sai = () => { const p = pend(loja); if (JSON.stringify(p[k]) === JSON.stringify(v)) { delete p[k]; poe(KP(loja), Object.keys(p).length ? p : null); } };
    try { x.v = (await pede(loja, { acao: 'ajusta', k, v })).v; x.em = Date.now(); sai(); poe(KF(loja), { ...feitos(loja), [k]: mostra(k, v) }); x.msg[k] = ['ok', 'Pronto no sistema dele']; }
    catch (e) { if (e.rede) x.msg[k] = ['', 'Guardado. Entra quando a internet voltar']; else { sai(); x.msg[k] = ['no', e.message]; } } pinta(loja);
  }
  const vale = (loja, k) => { const p = pend(loja), a = da(loja).v?.aj; if (k in p) return p[k]; const v = a?.[k]; return k === 'garcons' ? (v || []).map(g => g.nome) : v; };
  function depois(loja, k, v, ms) { const x = da(loja); poe(KP(loja), { ...pend(loja), [k]: v }); clearTimeout(x.t[k]); x.t[k] = setTimeout(() => envia(loja, k, v), ms); }
  const linha = (x, k, dentro, dica = '') => `<div class="aj-l" data-k="${k}"><b>${NOME[k]}</b>${dica ? `<small>${dica}</small>` : ''}${dentro}${x.msg[k] ? `<span class="aj-m ${x.msg[k][0]}" role="status">${esc(x.msg[k][1])}</span>` : ''}</div>`;
  const chips = (loja, k, l, ph, extra = () => '') => `<div class="aj-c">${l.map(n => `<span class="aj-t">${esc(n)}${extra(n)}<button data-aj="tira" data-k="${k}" data-n="${esc(n)}" aria-label="Tirar ${esc(n)}">${I.x}</button></span>`).join('')}</div><form class="linha aj-f" data-k="${k}"><input maxlength="30" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="btn">Pôr</button></form>`;
  function corpo(loja, k) {
    const x = da(loja), A = x.v?.aj, ab = x.v?.aberta, g = n => vale(loja, n), m = g('mesas'), tx = g('taxa'), sem = n => { const y = (A?.garcons || []).find(z => z.nome === n); return ab && y && !y.pin ? ' <i>falta o PIN</i>' : ''; }, dono = k.dono;
    if (!x.v && !x.est) return `<h2>Ajustar o sistema dele</h2><p class="vz">Abrindo a loja…</p>`;
    const sug = k.sug && k.sug !== m && !(feitos(loja).mesas) ? `<button class="btn sm" data-aj="mesas" data-v="${k.sug}">Usar as ${k.sug} mesas que você anotou</button>` : '', nov = (g('garcons') || []).some(n => sem(n));
    return `<h2>Ajustar o sistema dele</h2><p class="mut">${x.est ? `${esc(x.est.replace(/\.$/, ''))}. O que você marcar fica guardado.` : ab ? 'Mudou aqui, muda na hora no sistema dele. Ele vê o que você mudou.' : `A loja ainda não foi aberta. O que você marcar fica guardado e entra sozinho depois que ${dono} criar o PIN.`}</p>
      ${ab && !x.v.gmail && !x.v.exemplo ? `<div class="aj-l"><b>Gmail d${dono}</b><small>Para ele entrar no celular dele. Depois de ligado, só ele entra.</small><form class="linha aj-f" data-k="gmail"><input type="email" maxlength="100" placeholder="nome@gmail.com" aria-label="Gmail do dono" autocomplete="off"><button class="btn">Ligar</button></form>${x.msg.gmail ? `<span class="aj-m no" role="status">${esc(x.msg.gmail[1])}</span>` : ''}</div>` : ''}
      ${linha(x, 'mesas', `<div class="aj-n"><button class="btn" data-aj="menos" aria-label="Menos uma mesa">−</button><input id="ajM" type="number" inputmode="numeric" min="1" max="200" value="${m ?? ''}" placeholder="0" aria-label="Quantas mesas"><button class="btn" data-aj="mais" aria-label="Mais uma mesa">+</button></div>${sug}`, 'O QR de cada mesa nova nasce junto.')}
      ${linha(x, 'garcons', chips(loja, 'garcons', g('garcons') || [], 'Nome do garçom', sem), nov ? `O PIN de cada um é ${dono} quem cria, em Configurações › Funcionários.` : '')}
      ${linha(x, 'taxa', `<div class="aj-c">${[0, 8, 10, 12].map(v => `<button class="aj-o" data-aj="taxa" data-v="${v}" aria-pressed="${tx === v}">${v ? v + '%' : 'Não cobra'}</button>`).join('')}</div>`)}
      <div class="aj-2">${['abre', 'fecha'].map(h => linha(x, h, `<input type="time" data-hora="${h}" value="${esc(g(h) || '')}" aria-label="${NOME[h]}">`)).join('')}</div>
      ${CH.map(([id, t, d]) => `<div class="aj-l"><label class="hr-chave-l"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><input type="checkbox" class="hr-chave" data-chave="${id}" ${(g(id) ?? true) ? 'checked' : ''}></label>${x.msg[id] ? `<span class="aj-m ${x.msg[id][0]}" role="status">${esc(x.msg[id][1])}</span>` : ''}</div>`).join('')}
      ${!A || 'latas' in A ? linha(x, 'latas', chips(loja, 'latas', g('latas') || [], 'Ex.: Guaraná'), 'O cliente escolhe o sabor ao pedir.') : ''}
      <p class="aj-p">Só ${dono} vê e preenche: vendas, clientes, Pix, maquininha, contas e salários. Aqui não aparece nada disso.</p>`;
  }
  let K = null; const caixa = () => document.querySelector('#vsAj');
  function pinta(loja) { const c = caixa(); if (!c || c.dataset.loja !== loja || !K) return; const f = document.activeElement, i = c.contains(f) && f.tagName === 'INPUT' && f.type !== 'checkbox' ? [f.id === 'ajM' ? '#ajM' : f.dataset.hora ? `[data-hora=${f.dataset.hora}]` : `.aj-f[data-k=${f.closest('form')?.dataset.k}] input`, f.value] : null; const h = corpo(loja, K); if (c._h === h) return; c._h = h; c.innerHTML = h; if (i) { const n = c.querySelector(i[0]); if (n) { n.value = i[1]; n.focus({ preventScroll: true }); } } }
  function secao(loja, o) { K = o; setTimeout(() => { pinta(loja); carrega(loja); }, 0); return `<section class="card aj" id="vsAj" data-loja="${loja}"></section>`; }
  const lojaDe = e => e.target.closest?.('#vsAj')?.dataset.loja;
  document.addEventListener('click', e => {
    const l = lojaDe(e), b = e.target.closest?.('[data-aj]'); if (!l || !b) return; const a = b.dataset.aj, m = document.querySelector('#ajM');
    if (a === 'mais' || a === 'menos') { const n = Math.min(200, Math.max(1, (parseInt(m.value) || 0) + (a === 'mais' ? 1 : -1))); m.value = n; depois(l, 'mesas', n, 900); }
    if (a === 'mesas') envia(l, 'mesas', +b.dataset.v); if (a === 'taxa') envia(l, 'taxa', +b.dataset.v);
    if (a === 'tira') { if (b.dataset.certo !== '1') { b.dataset.certo = '1'; b.classList.add('certo'); b.textContent = 'Tirar?'; setTimeout(() => { if (b.isConnected) { b.dataset.certo = ''; b.classList.remove('certo'); b.innerHTML = I.x; } }, 3000); return; } envia(l, b.dataset.k, vale(l, b.dataset.k).filter(n => n !== b.dataset.n)); }
  });
  document.addEventListener('change', e => { const l = lojaDe(e), t = e.target; if (!l) return; if (t.id === 'ajM') { const n = parseInt(t.value); if (n >= 1 && n <= 200) { clearTimeout(da(l).t.mesas); envia(l, 'mesas', n); } else toast('De 1 a 200 mesas', 'erro'); } else if (t.dataset.hora && t.value) envia(l, t.dataset.hora, t.value); else if (t.dataset.chave) envia(l, t.dataset.chave, t.checked); });
  document.addEventListener('submit', async e => {
    const l = lojaDe(e); if (!l) return; e.preventDefault(); const f = e.target, i = f.querySelector('input'), v = i.value.trim(), k = f.dataset.k; if (!v) return toast('Escreva o nome', 'erro');
    if (k === 'gmail') { try { da(l).v = (await pede(l, { acao: 'gmail', v })).v; toast('Gmail ligado', 'ok'); da(l).msg.gmail = null; } catch (x) { da(l).msg.gmail = ['no', x.message]; } return pinta(l); }
    const at = vale(l, k) || [], nov = v.split(/\s*[,;]\s*|\s+e\s+/).map(n => n.trim()).filter(Boolean).filter(n => !at.some(a => a.toLowerCase() === n.toLowerCase())); if (!nov.length) return toast('Esse já está na lista', 'erro'); i.value = ''; envia(l, k, [...at, ...nov]);
  });
  addEventListener('online', () => { const l = caixa()?.dataset.loja; if (l) carrega(l, 1); });

  /* ---- ensaio da equipe ---- */
  const texto = (R, nome) => [`Ensaio da equipe · ${nome} · ${new Date(R.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`, `Durou ${seg((R.fim - R.em) / 1000)}. Pedidos: ${R.coz.n}.${R.coz.media ? ` Preparo em média: ${seg(R.coz.media)}.` : ''}`, '', ...R.l.map(r => `${r.nome}: ${r.t.length >= 6 ? 'fez tudo' : `parou em "${PASSO[r.t.length]}" (${QUEM[r.t.length]})`}${r.t.length ? ' · ' + r.t.map((s, k) => `${PASSO[k]} ${seg(s)}`).join(', ') : ''}`), ...['Caixa', 'Cozinha'].map(k => `${k}: ${R.pres.includes(k) ? 'aparelho ligado' : 'ninguém abriu'}`), ...(R.falta.length ? [`Não entraram: ${R.falta.join(', ')}`] : [])].join('\n');
  function ensaio(loja, exemplo, anota) {
    const d = document.createElement('dialog'); d.className = 'vis-ens'; d.setAttribute('aria-label', 'Ensaio com a equipe'); let v = null, tela = '', erro = '', indo = 0, h0 = '', no = loja;
    d.innerHTML = `<header><b>Ensaio com a equipe</b><button class="ib" data-e="fecha" aria-label="Fechar">${I.x}</button></header><div class="ens"></div>`; const c = d.querySelector('.ens');
    const bt = (e, t, cls = '', mais = '') => `<button class="btn ${cls}" data-e="${e}" ${mais} ${indo ? 'disabled' : ''}>${t}</button>`;
    function html() {
      if (!v) return erro ? `<h2>Não abriu</h2><p>${esc(erro)}</p>${bt('de-novo', 'Tentar de novo', 'pri full')}` : '<p class="vz">Abrindo a loja…</p>';
      if (!v.aberta) return `<h2>A loja ainda não foi aberta</h2><p>${no === exemplo ? 'Toque em “Apresentar com a noite de exemplo” uma vez e volte aqui.' : 'Toque em “Abrir o sistema dele” e crie o PIN com o dono. Depois volte aqui.'}</p>${no === exemplo || !exemplo ? '' : bt('exemplo', 'Ver com a loja de exemplo', 'pri full')}`;
      const E = v.ens, topo = `<h1>${esc(v.nome)}</h1>${no === exemplo ? '<p class="mut">Loja de exemplo</p>' : ''}${erro ? `<p class="ens-al" role="alert">${esc(erro)}</p>` : ''}`;
      if (tela === 'res' && v.ult) return `${topo}<section class="card"><h2>Resultado do ensaio</h2><pre class="ens-r">${esc(texto(v.ult, v.nome))}</pre>${bt('guarda', 'Guardar nas anotações da visita', 'pri full')}${bt('copia', 'Copiar', 'full')}${bt('volta', 'Voltar', 'ghost full')}</section>`;
      if (!E) { const f = [...(v.aj.garcons.length ? [] : ['pôr os garçons']), ...(v.aj.garcons.some(g => !g.pin) ? ['o dono criar o PIN de cada garçom'] : [])];
        return tela === 'certeza' ? `${topo}<section class="card"><h2>Começar o ensaio?</h2><p>Faça com o bar fechado. Enquanto durar, nada conta como venda, e o cliente que abrir o cardápio vê que é treino.</p>${bt('comecar', 'Começar agora', 'pri full')}${bt('volta', 'Voltar', 'ghost full')}</section>`
          : `${topo}<section class="card"><p>Cada garçom recebe uma mesa, a cozinha recebe os pedidos e o caixa fecha a conta, todos no aparelho deles. No fim, vendas, estoque e mesas voltam como estavam.</p>${f.length ? `<p class="ens-al">Antes falta ${f.join(' e ')}.</p>` : ''}${bt('certeza', 'Começar o ensaio', 'pri full')}${v.ult ? bt('res', 'Ver o último resultado', 'full') : ''}</section>`; }
      const fim = r => r.t.length >= 6, pron = E.quem.filter(g => g.on && !E.l.some(r => r.nome === g.nome && !fim(r))), ab = E.l.filter(r => !fim(r)), ap = (n, on, t) => `<li class="${on ? 'ok' : ''}"><i aria-hidden="true"></i><b>${esc(n)}</b><small>${on ? 'ligado' : t}</small></li>`;
      if (tela === 'acaba') return `${topo}<section class="card"><h2>Terminar o ensaio?</h2>${ab.length ? `<p>Ainda não ${ab.length > 1 ? 'terminaram' : 'terminou'}: <b>${ab.map(r => esc(r.nome)).join(', ')}</b>.</p>` : ''}<p>Tudo o que foi pedido e recebido desde ${new Date(E.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} sai do sistema. <b>Se atenderam cliente de verdade nesse tempo, anotem antes.</b></p>${bt('acabar', 'Terminar e ver o resultado', 'pri full')}${bt('volta', 'Continuar o ensaio', 'ghost full')}</section>`;
      return `${topo}${E.agora - E.em > 108e5 ? '<p class="ens-al">O ensaio está aberto há mais de 3 horas. Termine antes de atender cliente de verdade.</p>' : ''}
        <section class="card"><h2>Quem está pronto</h2><p class="mut">Cada garçom entra com o PIN dele. O caixa abre o Caixa e a TV abre a Cozinha. Falta ligar um aparelho? O código está no sistema dele, em Celulares e QR.</p><ul class="ens-a">${E.quem.map(g => ap(g.nome, g.on, 'falta entrar')).join('')}${ap('Caixa', E.caixa, 'falta abrir')}${ap('Cozinha', E.cozinha, 'falta abrir')}</ul></section>
        <section class="card"><h2>Disparar</h2><button class="btn pri full" data-e="chama" ${pron.length && !indo ? '' : 'disabled'}>${pron.length ? `Chamar ${plu(pron.length, 'garçom', 'garçons')}` : 'Nenhum garçom livre agora'}</button>${pron.length > 1 ? `<div class="aj-c">${pron.map(g => bt('um', 'Só ' + esc(g.nome), 'sm', `data-n="${esc(g.nome)}"`)).join('')}</div>` : ''}<div class="ens-d">${bt('ped', 'Mandar 3 pedidos', '', 'data-n="3"')}${bt('ped', 'Casa cheia: 8 pedidos', '', 'data-n="8"')}</div></section>
        <section class="card"><h2>Como está indo</h2>${E.l.length ? E.l.map(r => `<div class="ens-l"><b>${esc(r.nome)}</b> <small class="mut">Mesa ${r.mesa}${fim(r) ? ' · fez tudo' : ''}</small><ol class="ens-p">${PASSO.map((t, k) => `<li class="${k < r.t.length ? 'ok' : k === r.t.length ? 'ja' : ''}"><span>${t}</span><small>${k < r.t.length ? seg(r.t[k]) : k === r.t.length ? QUEM[k] : ''}</small></li>`).join('')}</ol></div>`).join('') : '<p class="mut">Ainda não disparou.</p>'}
        <div class="ens-k"><span>Na cozinha agora<b>${E.coz.fila}</b></span><span>Mais antigo<b>${E.coz.fila ? seg(E.coz.velho / 1000) : 'nenhum'}</b></span><span>Preparo médio<b>${E.coz.media ? seg(E.coz.media / 1000) : 'sem dado'}</b></span></div></section>${bt('acaba', 'Terminar o ensaio', 'full')}`;
    }
    const pintaE = () => { const h = html(); if (h !== h0) { h0 = h; c.innerHTML = h; } };
    async function vai(x, ok) { if (indo) return; indo = 1; pintaE(); try { const j = await pede(no, x); v = j.v; erro = ''; tela = ''; ok?.(j); } catch (e) { erro = e.message; tela = ''; } indo = 0; pintaE(); }
    let nIndo = 0; const olha = async () => { if (indo || nIndo || document.hidden) return; nIndo = 1; const era = no; try { const j = await pede(no); if (!indo && era === no) { v = j.v; erro = ''; } } catch (e) { if (!indo) erro = e.message; } nIndo = 0; if (!indo) pintaE(); };
    d.onclick = async e => { const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const a = b.dataset.e, n = b.dataset.n;
      if (a === 'fecha') return d.close(); if (['certeza', 'res', 'acaba'].includes(a)) tela = a; if (a === 'volta') tela = ''; if (a === 'exemplo') { no = exemplo; v = null; erro = ''; olha(); } if (a === 'de-novo') { erro = ''; olha(); }
      if (a === 'comecar') return vai({ acao: 'comecar' }, () => toast('Começou. Peça para todos abrirem o aparelho', 'ok')); if (a === 'chama') return vai({ acao: 'chama' }, j => toast(`Chamado enviado para ${plu(j.n, 'garçom', 'garçons')}`, 'ok')); if (a === 'um') return vai({ acao: 'chama', nome: n }, () => toast('Chamado enviado para ' + n, 'ok')); if (a === 'ped') return vai({ acao: 'pedidos', n: +n }, j => toast(`${plu(j.n, 'pedido caiu', 'pedidos caíram')} de uma vez`, 'ok'));
      if (a === 'acabar') return vai({ acao: 'acabar' }, () => { tela = 'res'; }); if (a === 'copia') { try { await navigator.clipboard.writeText(texto(v.ult, v.nome)); toast('Copiado', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } } if (a === 'guarda') { await anota(texto(v.ult, v.nome)); toast('Guardado na visita', 'ok'); tela = ''; } pintaE(); };
    const rel = setInterval(olha, 1800); d.onclose = () => { clearInterval(rel); d.remove(); }; document.body.append(d); d.showModal(); pintaE(); olha();
  }
  return { secao, ensaio, jaFeitos: l => Object.entries(feitos(l)).map(([k, t]) => `${NOME[k]}: ${t}`), limpa: l => poe(KF(l), null) };
}
