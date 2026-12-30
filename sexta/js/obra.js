// Mudança nos sistemas pedida pelo Sexta-feira: ele pede, o andamento aparece na conversa, o print volta e só publica com o toque dele.
// Servidor: mudancas-worker. Regras e caminho completo: docs/MUDANCAS-PELO-SEXTA.md
import { esc } from '../../barbearia/js/core.js?v=72';
const API = 'https://hrsmart-mudancas.giliardhangel18.workers.dev', KS = 'hr_obra', KA = 'hr_obra_ap';
export const SIS = { padaria: 'Padaria', mercadinho: 'Mercadinho', barbearia: 'Barbearia', unhas: 'Estúdio de unhas', olhar: 'Sobrancelhas e cílios', celulares: 'Loja de celulares', marmoraria: 'Marmoraria', atelie: 'Ateliê', fotos: 'Fotos na nuvem' };
const ACHA = [['padaria', /padari|panific/], ['mercadinho', /mercad|mercear/], ['barbearia', /barbe|salao/], ['olhar', /sobrancelh|cilio/], ['unhas', /unha|estudio|manicure/], ['celulares', /celular|iphone/], ['marmoraria', /marmor/], ['atelie', /ateli|costur/], ['fotos', /foto/]];
const TELA = { padaria: 'padaria', mercadinho: 'mercadinho', barbearia: 'barbearia', unhas: 'estudio', olhar: 'estudio', celulares: 'celulares', marmoraria: 'marmoraria', atelie: 'atelie', fotos: 'fotos' };
const VIVO = ['enviado', 'fazendo', 'publicando'], le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const manda = async (r, d) => { let x; try { x = await fetch(API + r, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }); } catch { throw Object.assign(Error(navigator.onLine ? 'O servidor das mudanças não respondeu. Tente de novo' : 'Sem internet agora'), { rede: 1 }); } const j = await x.json().catch(() => ({})); if (!x.ok) throw Object.assign(Error(j.erro || 'Não deu certo agora'), { s: x.status }); return j; };
// sessão de 12 h, aberta com o login do painel: é ela que deixa pedir de dentro do modo apresentação, onde nenhum dado real é lido
export async function abreSessao(DB) { const s = le(KS); if (s?.ate > Date.now() + 36e5) return s; const n = await manda('/entrar', { idToken: await DB.token() }); poe(KS, n); return n; }
export const comecaApresentacao = () => poe(KA, []);

export function obras({ S, DB, demo, apresenta, sem, addMsg, pedir, responder, toast, render, I }) {
  let L = [], ligado = true, laco = 0, lendo = 0, ajuste = null; const fotos = {}, ex = () => demo() && !apresenta, nome = k => SIS[k] || k, doSis = k => `${({ padaria: 'da ', barbearia: 'da ', celulares: 'da ', marmoraria: 'da ', olhar: 'de ', fotos: 'de ' })[k] || 'do '}${nome(k).toLowerCase()}`;
  const ach = t => { const n = sem(t); return Object.hasOwn(SIS, n) ? n : ACHA.find(([, re]) => re.test(n))?.[0] || ''; }, idN = () => 'm' + Array.from(crypto.getRandomValues(new Uint8Array(14)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
  const meus = () => { const a = apresenta ? le(KA) || [] : null; return a ? L.filter(m => a.includes(m.id)) : L; };   // na frente do cliente só aparece o que foi pedido ali
  async function api(r, d = {}) {
    if (ex()) return finge(r, d); let s = le(KS); if (!(s?.ate > Date.now())) { if (demo()) throw Error('Saia da apresentação, entre no painel e apresente de novo'); s = await abreSessao(DB); }
    try { return await manda(r, { ...d, sessao: s.sessao }); } catch (e) { if (e.s !== 401) throw e; poe(KS, null); if (demo()) throw Error('Saia da apresentação, entre no painel e apresente de novo'); return manda(r, { ...d, sessao: (await abreSessao(DB)).sessao }); }
  }
  // demonstração: nada sai do aparelho
  function finge(r, d) {
    const m = L.find(x => x.id === d.id), passa = (ms, o) => setTimeout(() => { const y = L.find(x => x.id === (m?.id || d.id)); if (y && y.est !== 'desistiu') { troca({ ...y, ...o }); } }, ms), anda = () => { passa(2200, { est: 'fazendo', passo: 'Montando na cópia de teste' }); passa(5200, { est: 'pronto', passo: '', arvore: 'x', resumo: 'Exemplo de como a mudança pronta aparece aqui.', onde: 'Ajustes › Funções. Vem desligada.', conferido: 'Celular e notebook na demonstração.', prints: ['Tela no celular', 'Tela no notebook'] }); };
    if (r === '/novo') { anda(); return { id: d.id, sis: d.sis, est: 'enviado', em: Date.now(), rod: 1, falas: [d.texto], prints: [] }; } if (r === '/ajustar') { anda(); return { ...m, est: 'enviado', rod: m.rod + 1, falas: [...m.falas, d.texto], prints: [] }; }
    if (r === '/publicar') { passa(2500, { est: 'publicado' }); return { ...m, est: 'publicando' }; } if (r === '/desistir') return { ...m, est: 'desistiu' }; return { l: L, ligado: true };
  }
  function troca(m) {   // chegou novidade de uma mudança: atualiza o cartão e conta em voz alta só o que importa
    const i = L.findIndex(x => x.id === m.id), a = L[i]; if (i < 0) L.unshift(m); else L[i] = m; pinta(); agenda(); if (!a || a.est === m.est && a.rod === m.rod) return;
    if (!meus().some(x => x.id === m.id)) return; if (m.est === 'pronto') { cartao(m.id); responder(`A mudança no sistema ${doSis(m.sis)} ficou pronta. Veja o print na tela.`); } if (m.est === 'falhou') { cartao(m.id); responder('Não consegui fazer essa mudança. O motivo está na tela.'); } if (m.est === 'publicado') responder('Publicado. Aparece no sistema em uns 2 minutos.');
  }
  async function ler() {
    if (lendo || ex() || !navigator.onLine) return; if (demo() && !(le(KS)?.ate > Date.now())) return; lendo = 1;
    try { const r = await api('/lista'); ligado = r.ligado; const v = new Set(r.l.map(m => m.id)); L = L.filter(m => v.has(m.id)); r.l.slice().reverse().forEach(m => { const a = L.find(x => x.id === m.id); if (JSON.stringify(a) !== JSON.stringify(m)) troca(m); }); L.sort((a, b) => b.em - a.em); } catch (e) { console.warn('mudanças', e.message); } finally { lendo = 0; agenda(); }
  }
  function agenda() { clearTimeout(laco); if (ex() || document.hidden) return; if (L.some(m => VIVO.includes(m.est))) laco = setTimeout(ler, 6000); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && L.length) ler(); });

  // ---- tela ----
  const EST = { enviado: ['Pedido enviado', 'Começando…'], fazendo: ['Trabalhando no pedido', ''], pronto: ['Pronto para ver', ''], publicando: ['Publicando…', 'Leva uns 2 minutos'], publicado: ['Publicado', 'Já vale no sistema'], falhou: ['Não deu certo', ''], desistiu: ['Cancelado', 'Nada mudou no sistema'] };
  function miolo(m) {
    if (!m) return '<p class="mut">Essa mudança não está mais na lista.</p>'; const [t, s] = EST[m.est] || EST.enviado, roda = VIVO.includes(m.est) && !m.atrasou, li = (a, b) => b ? `<div class="ob-l"><small>${a}</small><span>${esc(b)}</span></div>` : '';
    return `<header><i class="ob-i ${m.est}${roda ? ' vai' : ''}"></i><div><b>${m.atrasou ? 'Está demorando mais que o normal' : t}</b><small>${esc(nome(m.sis))}${m.rod > 1 ? ` · ajuste ${m.rod - 1}` : ''}</small></div></header>
      <p class="ob-p">${esc(m.falas[m.falas.length - 1])}</p>${roda ? `<p class="ob-s" role="status">${esc(m.passo || s)}</p>` : ['publicado', 'desistiu'].includes(m.est) ? `<p class="ob-s">${s}</p>` : ''}${m.est === 'falhou' ? `<p class="ob-e">${esc(m.erro)}</p>` : ''}
      ${m.est === 'pronto' ? `<div class="ob-f">${m.prints.map((l, i) => `<button data-act="obVer" data-id="${m.id}" data-i="${i}" aria-label="Abrir o print: ${esc(l)}"><img data-ob="${m.id}:${i}" alt="${esc(l)}"><small>${esc(l)}</small></button>`).join('')}</div>${li('O que mudou', m.resumo)}${li('Onde fica', m.onde)}${li('Conferido', m.conferido)}${li('Falta', m.falta)}<div class="ob-b"><button class="btn pri" data-act="obPub" data-id="${m.id}">${I.check}Publicar</button><button class="btn" data-act="obAju" data-id="${m.id}">Ajustar</button><button class="btn ghost" data-act="obSai" data-id="${m.id}">Desistir</button></div>` : ''}
      ${m.est === 'falhou' || m.atrasou ? `<div class="ob-b">${m.est === 'publicando' ? `<button class="btn pri" data-act="obPub" data-id="${m.id}">Tentar publicar de novo</button>` : `<button class="btn pri" data-act="obAju" data-id="${m.id}">Pedir de outro jeito</button><button class="btn ghost" data-act="obSai" data-id="${m.id}">Desistir</button>`}${m.tarefa && !demo() ? `<a class="btn ghost" href="${esc(m.tarefa)}" target="_blank" rel="noopener">Ver por dentro</a>` : ''}</div>` : ''}`;
  }
  const visto = {}; function pinta() { document.querySelectorAll('[data-obra]').forEach(e => { const h = miolo(L.find(m => m.id === e.dataset.obra)); if (e._h !== h) { e._h = h; e.innerHTML = h; } }); document.querySelectorAll('img[data-ob]:not([src])').forEach(async i => { const k = i.dataset.ob, [id, n] = k.split(':'), m = L.find(x => x.id === id); if (!m) return; try { const c = `${k}:${m.rod}`; fotos[c] = fotos[c] || (ex() ? Promise.resolve(`../kit/telas/${TELA[m.sis]}-${+n ? 'n1' : 'c1'}.jpg`) : api('/print', { id, i: +n }).then(r => 'data:image/jpeg;base64,' + r.d)); i.src = await fotos[c]; } catch { delete fotos[`${k}:${m.rod}`]; i.alt = 'O print não abriu'; } }); }
  function cartao(id) { S.msgs = S.msgs.filter(m => m.obra !== id); addMsg({ quem: 'sx', obra: id, html: `<div class="obra" data-obra="${id}"></div>` }); render(); pinta(); }
  const secao = () => { const l = meus().filter(m => m.est !== 'desistiu').slice(0, 6); setTimeout(pinta, 0); return `<section class="card"><h2>Mudanças nos sistemas</h2>${!ligado ? '<p class="mut">Falta ligar a chave das mudanças.</p>' : ''}${l.length ? l.map(m => `<div class="obra" data-obra="${m.id}"></div>`).join('') : '<p class="vz">Diga “coloca um botão de entrega no sistema da padaria”.</p>'}</section>`; };

  async function novo(sis, texto) { const id = idN(); L.unshift({ id, sis, est: 'enviado', em: Date.now(), rod: 1, falas: [texto], prints: [] }); cartao(id); try { const m = await api('/novo', { id, sis, texto }); if (apresenta) poe(KA, [...(le(KA) || []), id]); troca(m); return 'Pedido enviado. Acompanhe na tela, eu aviso quando ficar pronto.'; } catch (e) { if (!e.rede) { L = L.filter(m => m.id !== id); S.msgs = S.msgs.filter(m => m.obra !== id); render(); } else setTimeout(ler, 4000); throw e; } }
  const quer = (sis, texto) => { const k = ach(sis || texto), t = String(texto || '').trim(); if (!k) return { fala: `Em qual sistema? Por aqui eu mudo ${Object.values(SIS).slice(0, -1).join(', ').toLowerCase()} e ${Object.values(SIS).at(-1).toLowerCase()}.` }; if (t.length < 8) return { fala: 'O que você quer mudar?' };
    return pedir(`Mudar o sistema: ${nome(k)}`, `${t}\n\nEu faço numa cópia de teste e te mostro o print. Nada muda no sistema antes de você publicar.`, () => novo(k, t), { curto: `Mudo isso no sistema ${doSis(k)}?` }); };
  async function age(r, id, d = {}) { const m = L.find(x => x.id === id); try { troca(await api(r, { id, rod: m.rod, arvore: m.arvore, ...d })); return true; } catch (e) { toast(e.message, 'erro'); ler(); return false; } }
  const ACT = {
    obPub: el => { const m = L.find(x => x.id === el.dataset.id); if (!m) return; S.view = 'sexta'; render(); const r = pedir(`Publicar no sistema: ${nome(m.sis)}`, `${m.resumo || m.falas.at(-1)}\n\nVale para todas as lojas que usam esse sistema.`, async () => await age('/publicar', m.id) ? 'Publicando agora.' : '', { curto: 'Publico para todas as lojas desse sistema?' }); responder(r.fala); },
    obAju: el => { ajuste = { id: el.dataset.id, ate: Date.now() + 18e4 }; S.view = 'sexta'; render(); responder('O que eu ajusto?'); document.querySelector('#txt')?.focus(); },
    obSai: el => { const m = L.find(x => x.id === el.dataset.id); if (!m) return; S.view = 'sexta'; render(); responder(pedir('Desistir desta mudança', m.falas.at(-1) + '\n\nO que foi feito na cópia de teste é apagado.', async () => await age('/desistir', m.id) ? 'Cancelei. Nada mudou no sistema.' : '', { curto: 'Desisto dessa mudança?' }).fala); },
    obVer: el => { const i = el.querySelector('img'); if (!i?.src) return; const d = document.createElement('dialog'); d.className = 'vis-ver'; d.innerHTML = `<img src="${i.src}" alt="${esc(i.alt)}"><button class="btn">Fechar</button>`; d.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); },
  };
  const FERR = {
    pedir_mudanca: { d: 'Pede uma mudança num sistema da HR Smart: pôr, tirar ou alterar botão, função, texto, cor ou tela. Use quando o Hangel disser para mudar, colocar, criar, tirar ou arrumar algo dentro de um sistema. A mudança é feita numa cópia, volta com print e só vale quando ele publicar.', p: { sistema: Object.keys(SIS).join(', '), mudanca: 'o que mudar, completo, com as palavras dele e sem nome de cliente' }, req: ['mudanca'], f: ({ sistema = '', mudanca }) => quer(sistema, mudanca) },
    andamento_mudancas: { d: 'Mostra as mudanças pedidas nos sistemas: em andamento, prontas para ver ou publicadas.', p: {}, f: async () => { await ler(); const l = meus().filter(m => !['desistiu', 'publicado'].includes(m.est)); if (!l.length) return { fala: 'Nenhuma mudança em andamento.' }; l.slice(0, 3).forEach(m => cartao(m.id)); const p = l.filter(m => m.est === 'pronto').length; return { fala: p ? `${p === 1 ? 'Uma mudança pronta' : p + ' mudanças prontas'} para você ver. Olhe o print e toque em Publicar se gostou.` : `${l.length === 1 ? 'Uma mudança' : l.length + ' mudanças'} em andamento.` }; } },
  };
  // sem IA também funciona; e a resposta de “O que eu ajusto?” vai direto para a mudança certa
  async function frase(t) {
    const n = sem(t); if (ajuste) { const a = ajuste; ajuste = null; if (a.ate > Date.now() && !/^(cancela|nada|nao|esquece|para|deixa)( (isso|nao|pra la|para la|assim|como (esta|ta)|quieto))*[\s.!]*$/.test(n.trim())) return { fala: await age('/ajustar', a.id, { texto: t }) ? 'Certo, estou ajustando.' : 'Não consegui mandar o ajuste.' }; if (a.ate > Date.now()) return { fala: 'Tudo bem, deixei como está.' }; }
    if (/\b(andamento|como (esta|ta|anda|vai)|ficou pronta?)\b.*\bmudanca|\bmudancas? (dos|nos) sistemas?\b/.test(n)) return FERR.andamento_mudancas.f();
    if (/\b(muda|mude|mudar|coloca|coloque|colocar|poe|ponha|por|cria|crie|criar|tira|tire|tirar|arruma|arrume|troca|troque|aumenta|aumente|acrescenta|adiciona)\b/.test(n) && /\b(sistema|aplicativo|app) (d[aeo]s? |para )/.test(n) && ach(n.split(/\b(?:sistema|aplicativo|app) (?:d[aeo]s? |para )/).at(-1))) return quer(n.split(/\b(?:sistema|aplicativo|app) (?:d[aeo]s? |para )/).at(-1), t.replace(/^\s*sexta[\s-]*feira[\s,.!]*/i, ''));
    return null;
  }
  return { ACT, FERR, frase, secao, pinta, comeca: ler, lista: () => L };
}
