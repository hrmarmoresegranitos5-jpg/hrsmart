// Página da cliente: escolhe, marca, paga o sinal e acompanha. Endereço: agendar.html?b=<código>  ·  acompanhar: &p=<código do pedido>
import { DB } from './db.js?v=73';
import { esc, brl, hoje, soma, dias, deYmd, DS, MES, MESL, dLonga, dCurta, dur, hm, min, telOk, telBr, telLimpo, wa, livres, diaCfg, feriado, slotsDe, calcula, doCatalogo, escolhe, sinalDe, pix, novoId, aplicaVisual, toast, plural, I } from './core.js?v=73';
import { semPrecos } from './loja.js?v=73';
import { RM, usaRamo, paginaDe, CURTO, areasDe, ladosDe, doLado } from './ramos.js?v=73';
import { TIPOS, ideiasDe, fotoIdeia, escreveRef } from './ideias.js?v=72';
import { reduzFoto } from './core.js?v=73';
import { qrSvg } from './qr.js?v=72';
const AVISOS = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev';
const le = (k, p) => { try { return JSON.parse(localStorage.getItem(k)) ?? p; } catch { return p; } }, poe = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
const FX = new Map(); // outras fotos de cada trabalho, já baixadas
let R, L, TODOS = [], SV = [], MD = [], G = [], IDE = [], BS = null, P, soltar = [];

export async function abrir(raiz, { pedido = '', servico = '', modelo = '' } = {}) {
  R = raiz; fechar(); P = { passo: pedido ? 'ver' : 'servicos', ids: [], ref: null, aba: '', tipo: '', ar: '', tudo: 0, fora: 0, arte: 0, data: '', hora: '', nome: '', tel: '', obs: '', id: pedido }; if (HC) HC.demo = !!DB.demo; const g = HC?.le() || {}; P.nome = g.nome || ''; P.tel = g.tel || '';
  R.className = 'cl'; R.innerHTML = '<div class="cl-carga" role="status"><i></i><i></i><i></i><span>Abrindo a agenda…</span></div>';
  if (!R._liga) { R._liga = 1; R.addEventListener('click', e => window.HRBotao ? HRBotao.espera(e.target.closest('button'), clique(e)) : clique(e)); R.addEventListener('input', digita); R.addEventListener('submit', envia); R.addEventListener('change', trocaFoto); R.addEventListener('error', e => e.target.closest?.('.cl-md')?.remove(), true); }
  try {
    [L, SV, G] = await Promise.all([DB.get('publico', 'loja'), DB.lista('servicos'), DB.lista('galeria', ['ordem', '>=', -1e9])]); FX.clear(); // só a foto principal de cada trabalho; as outras baixam ao abrir
  } catch (e) { console.error(e); if (e.code === 'permission-denied') return aviso('Agenda abrindo em breve', 'O agendamento pela internet ainda está sendo preparado. Volte daqui a pouco.'); return aviso('Sem conexão', 'Não consegui abrir a agenda. Confira a internet e tente de novo.', '<button class="b pri" data-c="recarrega">Tentar de novo</button>'); }
  if (!L) return aviso('Agenda abrindo em breve', 'O agendamento pela internet ainda está sendo preparado. Volte daqui a pouco.');
  usaRamo(L.ramo); aplicaVisual(L); if (!document.getElementById('app')) window.hrNatalChave && hrNatalChave({ le: () => L.natal, leAno: () => L.anonovo, opc: () => ({ nome: L.nome, logo: L.logo, cor: L.cor }), onde: () => 'site' }).aplica(); if (!document.getElementById('app')) document.title = [L.nome, L.sub, L.cidade].filter(Boolean).join(' · ');
  TODOS = SV; BS = SV.filter(s => s.ativo !== false).sort((a, b) => a.ordem - b.ordem)[0]; MD = doCatalogo(G, SV).filter(m => m.online); SV = SV.filter(s => s.online && s.preco > 0).sort((a, b) => a.ordem - b.ordem); G.sort((a, b) => a.ordem - b.ordem);
  if (pedido) return acompanha();
  IDE = ideiasDe(L); P.aba = G.length ? 'dela' : IDE.length ? 'ideias' : 'foto'; P.fora = !L.online?.ativo || !SV.length && !MD.length; // agenda fechada: o site continua no ar, só não marca
  if (P.fora && !G.length && !IDE.length) return aviso('Agenda online fechada', `${L.nome} não está marcando pela internet agora.`, zapBt('Chamar no WhatsApp', 'Oi! Queria marcar um horário.'));
  if (P.fora) P.ids = []; else if (servico && todos().some(s => s.id === servico)) P.ids = [servico]; else if (SV.length === 1) P.ids = [SV[0].id];   // um serviço só já vem marcado; link da manutenção já vem com o serviço marcado
  if (modelo) { const [t, ...r] = modelo.split('-'), id = r.join('-'); if (t === 'web' && IDE.some(i => i.id === id)) { P.aba = 'ideias'; P.tudo = 1; } else if (G.some(g => g.id === id)) { P.aba = 'dela'; P.tudo = 1; } }
  tela();
  if (modelo) { const id = modelo.replace(/^(web|gal|cat)-/, ''), i = LZ.findIndex(x => x.id.replace(/^cat_/, '') === id); if (i >= 0) zoom(i); } // link de um modelo só: já abre na foto
}
export function fechar() { soltar.forEach(f => f()); soltar = []; }
const aviso = (t, x, b = '') => { R.innerHTML = `<div class="cl-aviso">${L?.logo ? `<img src="${esc(L.logo)}" alt="">` : ''}<h1>${esc(t)}</h1><p>${esc(x)}</p>${b}</div>`; };
const zapBt = (t, msg, cl = 'b') => telOk(L?.whatsapp) ? DB.demo ? `<button class="${cl}" data-c="zapdemo">${I.zap}${t}</button>` : `<a class="${cl}" target="_blank" rel="noopener" href="${esc(wa(L.whatsapp, msg))}">${I.zap}${t}</a>` : '';
const arteVale = () => { if (!RM.areas) return true; const s = P.ids.map(k => todos().find(x => x.id === k)), l = ladosDe(s); return !!s.length && (!l.length || l.includes('unhas')); }; // nail art só entra na conta quando há serviço de unha
const conta = () => calcula(P.ids, L.modulos.arte && L.arte?.preco > 0 && arteVale() ? P.arte : 0, todos(), L), todos = () => [...SV, ...MD, ...(BS && !SV.length ? [{ ...BS, preco: 0 }] : [])]; // sem preço no serviço, a ideia pode ser marcada e o valor fica a combinar
// site sem preços: a cliente escolhe e marca igual, e a dona continua vendo o valor no painel
const semPr = () => semPrecos(L, DB.bid);
const valTx = v => v > 0 && !semPr() ? brl(v) : 'A combinar', aPartir = () => { if (semPr()) return 0; const l = (SV.length ? SV : MD).map(s => s.preco); return l.length ? Math.min(...l) : 0; };
const instaBt = (t, cl = 'b') => L?.instagram ? `<button class="${cl}" data-c="insta">${t}</button>` : '', noInsta = msg => { navigator.clipboard?.writeText(msg).catch(() => { }); open('https://ig.me/m/' + encodeURIComponent(L.instagram), '_blank', 'noopener'); toast('Mensagem copiada. É só colar na conversa.', 'ok'); };
const linkMod = x => { const u = new URL(linkPedido()); u.searchParams.set('m', `${x.t}-${x.id.replace(/^cat_/, '')}`); return u.href; };

let olhoJa = false; // abre uma vez por visita; voltando de uma etapa, já aparece aberto
function ligaOlho() { const c = R.querySelector('#clOlho'); if (c) import('./olho.js?v=72').then(m => { if (c.isConnected) { const e = R.querySelector('.cl-fase'); m.capaOlho(c, { aberto: olhoJa, fase: t => { e.classList.toggle('ver', !!t); if (t && t !== e.textContent) e.textContent = t; } }); olhoJa = true; } }).catch(console.error); }
const HC = window.HRCliente; // kit/cliente: ela escreve nome e WhatsApp uma vez só
function tela(topo) {
  const q = conta();
  R.innerHTML = { servicos: vServicos, hora: vHora, dados: vDados }[P.passo]() + barra(q);
  if (P.passo === 'dados') { const f = R.querySelector('#clDados'); HC?.liga({ nome: f.nome, tel: f.tel }); }
  if (P.passo === 'hora') { pintaSem(); pintaHoras(); } else { ligaOlho(); if (P.passo === 'servicos') buscaVagas(); }
  if (topo) scrollTo(0, 0), R.scrollTo?.(0, 0), R.parentElement?.scrollTo?.(0, 0);
}
function barra(q) {
  const n = P.ids.length, ok = P.passo === 'servicos' ? n : P.passo === 'hora' ? P.hora : true;
  return `<div class="cl-barra ${n && !P.fora ? 'ver' : ''}">${(f => f ? `<img src="${esc(f)}" alt="Modelo escolhido">` : '')(fotoRef())}<div>${semPr() ? `<b class="nm">${esc(q.itens.map(i => i.nome).join(' + '))}</b>` : `<b>${valTx(q.valor)}</b>`}<span>${dur(q.min)}${P.hora && P.passo !== 'servicos' ? ` · ${dCurta(P.data)} às ${P.hora}` : P.passo === 'servicos' && P.quer ? ` · ${dCurta(P.quer.d)} às ${P.quer.h}` : ''}</span></div>${P.passo === 'dados' ? '<button class="b pri" form="clDados" type="submit" id="clOk">Marcar horário</button>' : `<button class="b pri" data-c="segue" ${ok ? '' : `disabled data-porque="${P.passo === 'servicos' ? 'Escolha um serviço primeiro' : 'Escolha o horário primeiro'}"`}>${P.passo === 'servicos' && !P.quer ? 'Escolher horário' : 'Continuar'}</button>`}</div>`;
}
function cab(t, volta) { return `<header class="cl-cab"><button class="ic" data-c="volta" data-p="${volta}" aria-label="Voltar">${I.esq}</button><h1>${t}</h1><span>${{ hora: 'Passo 2 de 3', dados: 'Passo 3 de 3' }[P.passo] || ''}</span></header>`; }

// ---------- o site: modelos dela, ideias da internet ou uma foto da cliente ----------
const unicoSv = () => SV.length === 1 ? SV[0].id : !SV.length && BS ? BS.id : '';
let LZ = []; // o que está na tela agora, na ordem, para passar de uma foto para outra
const fotoRef = (w = 420) => P.ref ? P.ref.t === 'web' ? fotoIdeia(P.ref.id, w) : P.ref.img : MD.find(m => P.ids.includes(m.id))?.img || '';
const escolhida = x => x.t === 'cat' ? P.ids.includes(x.id) : P.ref?.t === x.t && P.ref.id === x.id;
function marca() { R.querySelectorAll('[data-c=sv]').forEach(x => { const on = P.ids.includes(x.dataset.id); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); R.querySelectorAll('[data-c=zoom]').forEach(x => x.classList.toggle('on', escolhida(LZ[+x.dataset.i]))); trocaBarra(); }
const cartao = (x, i) => `<button class="cl-md ${escolhida(x) ? 'on' : ''}" data-c="zoom" data-i="${i}"><span><img loading="lazy" src="${esc(x.t === 'web' ? fotoIdeia(x.id) : x.img)}" alt="${esc(x.nome || 'Trabalho de ' + L.nome)}">${x.de && !semPr() ? '<u>Promoção</u>' : ''}${x.nf ? `<em>${x.nf + 1} fotos</em>` : ''}<i>${I.ok}</i></span>${x.nome ? `<b>${esc(x.nome)}</b>` : ''}${x.preco && !semPr() ? `<strong>${x.de ? `<s>${brl(x.de)}</s> ` : ''}${brl(x.preco)}</strong>` : aPartir() ? `<small>A partir de ${brl(aPartir())}</small>` : ''}</button>`;
function vModelos() {
  const abas = [G.length && ['dela', 'Feitas aqui'], IDE.length && ['ideias', 'Ideias'], !P.fora && ['foto', 'Minha foto']].filter(Boolean); LZ = [];
  const topo = abas.length > 1 ? `<div class="cl-abas" role="group" aria-label="De onde vem o modelo">${abas.map(([k, t]) => `<button data-c="aba" data-k="${k}" aria-pressed="${k === P.aba}" class="${k === P.aba ? 'on' : ''}">${t}</button>`).join('')}</div>` : '';
  if (P.aba === 'foto') return topo + (P.ref?.t === 'foto' ? `<div class="cl-minha"><img src="${esc(P.ref.img)}" alt="Sua foto"><div><b>Esse é o modelo que você quer</b><p>Quando você marcar, ela vai para ${esc(L.nome)}.</p><label class="b">Trocar a foto<input type="file" accept="image/*" data-foto hidden></label><button class="lk" data-c="semFoto">Tirar</button></div></div>` : `<label class="cl-solta">${I.galeria}<b>Escolher foto do celular</b><span>${RM.k === 'unhas' ? 'Viu uma unha bonita' : 'Viu um trabalho bonito'} no Instagram ou salvou uma foto? Mande aqui.</span><input type="file" accept="image/*" data-foto hidden></label>`);
  const gs = P.aba === 'dela' ? G.filter(g => !RM.areas || naArea(areaG(g))).map(g => { const m = MD.find(x => x.id === 'cat_' + g.id); return m ? { t: 'cat', id: m.id, nome: m.nome, preco: m.preco, de: m.de, ate: m.ate, img: m.img, desc: m.desc, nf: m.nf } : { t: 'gal', id: g.id, nome: g.legenda || '', img: g.img, desc: g.desc || '', nf: +g.nf || 0 }; }) : IDE.filter(i => !P.tipo || i.t.includes(P.tipo)).map(i => ({ t: 'web', id: i.id, nome: i.nome, autor: i.autor }));
  LZ = gs; const max = P.tudo ? 999 : 8, tp = P.aba === 'ideias' ? `<div class="cl-tipos">${[['', 'Todas'], ...TIPOS.filter(([k]) => IDE.some(i => i.t.includes(k)))].map(([k, t]) => `<button data-c="tipo" data-k="${k}" aria-pressed="${k === P.tipo}" class="${k === P.tipo ? 'on' : ''}">${t}</button>`).join('')}</div>` : '';
  return topo + (P.aba === 'dela' ? filtroAr(G.map(areaG)) : tp) + `<div class="cl-cat">${gs.slice(0, max).map(cartao).join('')}</div>${gs.length > max ? `<button class="b cl-mais" data-c="maisCat">Ver mais ${gs.length - max}</button>` : ''}${P.aba === 'ideias' ? `<p class="cl-cred">Fotos do banco gratuito Pexels, para servir de ideia. Não são trabalhos de ${esc(L.nome)}.</p>` : ''}`;
}
function pintaMod() { const c = R.querySelector('#clMod'); if (c) c.innerHTML = vModelos(); }
function zoom(i, k = 0) {
  const x = LZ[i]; if (!x) return; let v = R.querySelector('.cl-zoom'); const novo = !v, foco = document.activeElement;
  if (novo) { v = document.createElement('div'); v.className = 'cl-zoom'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Foto do modelo'); R.append(v); document.body.classList.contains('pub') && document.body.classList.add('com-folha'); }
  const base = !semPr() && P.ids.length && !P.ids.some(k => k.startsWith('cat_')) && conta().valor || aPartir(), on = escolhida(x);
  const preco = semPr() ? '' : x.preco ? `<strong>${x.de ? `<s>${brl(x.de)}</s> ` : ''}${brl(x.preco)}</strong>${x.ate ? `<span>Promoção até ${x.ate.slice(8)}/${x.ate.slice(5, 7)}</span>` : ''}` : base ? `<strong>A partir de ${brl(base)}</strong><span>${esc(L.nome)} confirma o valor pelo desenho.</span>` : `<span>Valor a combinar com ${esc(L.nome)}.</span>`;
  const msg = `Oi! Vi no seu site e gostei deste modelo: ${x.nome || 'uma foto do catálogo'}. ${linkMod(x)} Queria marcar um horário.`;
  v.innerHTML = `<div class="z-t"><span>${i + 1} de ${LZ.length}</span><button class="z-s" data-z="env">${I.copia}Compartilhar</button><button class="ic" data-z="x" aria-label="Fechar">${I.x}</button></div><div class="z-f"><img src="${esc(x.t === 'web' ? fotoIdeia(x.id, 1000) : x.img)}" alt="${esc(x.nome || 'Trabalho de ' + L.nome)}"><button class="z-a hrb-vidro" data-z="-1" aria-label="Anterior">${I.esq}</button><button class="z-p hrb-vidro" data-z="1" aria-label="Próxima">${I.dir}</button></div>${x.nf ? '<div class="z-m" role="group" aria-label="Fotos deste trabalho"></div>' : '<i hidden></i>'}<div class="z-b"><div><b>${esc(x.nome || 'Feita por ' + L.nome)}</b>${preco}${x.desc ? `<p class="z-d">${esc(x.desc)}</p>` : ''}${x.t === 'web' ? `<a href="https://www.pexels.com/photo/${x.id}/" target="_blank" rel="noopener">Foto: ${esc(x.autor)}, Pexels</a>` : ''}</div>${P.fora ? telOk(L.whatsapp) ? zapBt('Quero esta', msg, 'b pri') : L.instagram ? '<button class="b pri" data-z="insta">Quero esta</button><p>Abre a conversa no Instagram com a mensagem já copiada.</p>' : '<button class="b pri" data-z="env">Quero esta</button>' : `<button class="b pri" data-z="ok">${on ? `${I.ok}Escolhida` : 'Quero esta'}</button>`}</div>`;
  const fecha = volta => { v.remove(); if (pub) document.body.classList.remove('com-folha'); removeEventListener('keydown', tec); removeEventListener('popstate', pop); foco?.isConnected && foco.focus({ preventScroll: true }); if (!volta && pub && history.state?.z) history.back(); }, pub = document.body.classList.contains('pub');
  const pop = () => fecha(1), anda = n => { if (fs[k + n]) { k += n; return mostra(); } if (LZ[i + n]) { removeEventListener('keydown', tec); removeEventListener('popstate', pop); zoom(i + n, n < 0 ? 99 : 0); } }, tec = e => { if (e.key === 'Escape') { e.stopPropagation(); fecha(); } if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1); };
  // fotos deste trabalho: a principal na hora, as outras chegam em seguida
  const gid = x.id.replace(/^cat_/, ''), img = v.querySelector('.z-f img'), zm = v.querySelector('.z-m'); let fs = [x.img, ...(FX.get(gid) || [])];
  const mostra = () => { k = Math.min(k, fs.length - 1); if (x.t !== 'web') img.src = fs[k]; v.querySelector('.z-a').hidden = !i && !k; v.querySelector('.z-p').hidden = i >= LZ.length - 1 && k >= fs.length - 1; if (zm) { zm.innerHTML = fs.map((f, n) => `<button data-k="${n}" class="${n === k ? 'on' : ''}" aria-pressed="${n === k}" aria-label="Foto ${n + 1} de ${fs.length}"><img src="${esc(f)}" alt=""></button>`).join('') + (fs.length > x.nf ? '' : '<span class="osso"></span>'.repeat(x.nf + 1 - fs.length)); zm.children[k]?.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  mostra(); if (x.nf && !FX.has(gid)) DB.lista('galeria', ['pai', '==', gid]).then(l => { const o = l.sort((a, b) => a.pos - b.pos).map(f => f.img); FX.set(gid, o); if (img.isConnected) { fs = [x.img, ...o]; x.nf = o.length; mostra(); } }).catch(() => { x.nf = 0; if (zm?.isConnected) mostra(); });
  addEventListener('keydown', tec); if (pub) { if (novo) history.pushState({ z: 1 }, ''); addEventListener('popstate', pop); }
  v.onclick = e => { const m = e.target.closest('[data-k]'); if (m) { k = +m.dataset.k; return mostra(); } const b = e.target.closest('[data-z]'); if (!b) return; const z = b.dataset.z; if (z === 'x') return fecha(); if (z === 'insta') return noInsta(msg); if (z === 'env') { const u = linkMod(x), d = { title: x.nome || L.nome, text: P.fora && b.classList.contains('pri') ? msg : `${x.nome || (RM.k === 'unhas' ? 'Olha esta unha' : 'Olha este trabalho')}, ${L.nome}`, url: u }; return navigator.share ? navigator.share(d).catch(() => { }) : navigator.clipboard.writeText(u).then(() => toast('Link copiado', 'ok')).catch(() => { }); } if (z !== 'ok') return anda(+z);
    if (x.t === 'cat') { P.ref = null; if (!P.ids.includes(x.id)) P.ids = escolhe(P.ids, x.id, todos()); } else { P.ref = { t: x.t, id: x.id, nome: x.nome || 'Foto do catálogo', img: x.img }; P.ids = P.ids.filter(k => !k.startsWith('cat_')); if (!P.ids.length && unicoSv()) P.ids = [unicoSv()]; }
    guardaHora(); fecha(); marca(); if (!P.ids.length) { toast('Modelo escolhido. Agora toque no serviço.', 'ok'); setTimeout(() => R.querySelector('#clSv')?.scrollIntoView({ behavior: 'smooth' }), 60); } else toast('Modelo escolhido', 'ok'); };
  let x0 = null; v.ontouchstart = e => x0 = e.touches.length === 1 ? e.touches[0].clientX : null; v.ontouchend = e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 55) anda(d < 0 ? 1 : -1); };
  [LZ[i + 1], LZ[i - 1]].forEach(y => { if (y?.t === 'web') new Image().src = fotoIdeia(y.id, 1000); }); v.querySelector('[data-z=x]').focus({ preventScroll: true });
}
async function trocaFoto(e) {
  const t = e.target, a = t.matches?.('[data-foto]') && t.files?.[0]; if (!a) return; toast('Preparando a foto…');
  try { P.ref = { t: 'foto', id: '', nome: 'Sua foto', img: await reduzFoto(a, 1000, .8) }; P.ids = P.ids.filter(k => !k.startsWith('cat_')); if (!P.ids.length && unicoSv()) P.ids = [unicoSv()]; pintaMod(); marca(); toast(P.ids.length ? 'Foto escolhida' : 'Foto escolhida. Agora toque no serviço.', 'ok'); } catch { toast('Não consegui abrir essa foto. Tente outra.', 'erro'); }
}
async function mandaFoto(b) { // sem lugar no banco (ou sem permissão), a foto vai pelo WhatsApp da cliente
  const tx = `Oi! Este é o modelo que eu quero no meu horário (${dCurta(P.data)} às ${P.hora}).`;
  try { const f = new File([await (await fetch(P.falta)).blob()], 'modelo.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: tx }); P.falta = ''; b.closest('.cl-falta').innerHTML = '<p class="cl-ok">Foto enviada pelo WhatsApp.</p>'; return; } } catch (e) { if (e.name === 'AbortError') return; }
  if (telOk(L.whatsapp) && !DB.demo) open(wa(L.whatsapp, tx + ' Vou mandar a foto aqui.'), '_blank'); else toast('Mande a foto pelo WhatsApp dela', 'erro');
}

// estúdio completo: a cliente escolhe a área e vê só o que interessa (serviços e catálogo juntos)
const AR = [['unhas', 'Unhas'], ['sob', 'Sobrancelhas'], ['cil', 'Cílios']], naArea = l => !P.ar || l.some(k => k === P.ar || k === 'geral' || !k || k === 'olhar' && P.ar !== 'unhas');
const areaG = g => { const s = TODOS.find(x => x.id === g.sv) || BS; return areasDe(s); };
const filtroAr = l => { if (!RM.areas) return ''; const t = AR.filter(([k]) => l.some(x => x.includes(k))); return t.length > 1 ? `<div class="cl-tipos" role="group" aria-label="Mostrar">${[['', 'Tudo'], ...t].map(([k, n]) => `<button data-c="area" data-k="${k}" aria-pressed="${k === P.ar}" class="${k === P.ar ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''; };
// quanto o combo economiza, com o preço de hoje de cada serviço
const economia = s => { if (!s.de) return 0; const p = s.de.map(k => TODOS.find(x => x.id === k)); return p.every(x => x?.preco > 0) ? Math.round((p.reduce((t, x) => t + x.preco, 0) - s.preco) * 100) / 100 : 0; };
function vServicos() {
  const grupos = [...new Set(SV.map(s => s.grupo || 'Serviços'))], olho = L.capaOlho && L.ramo === 'olhar', capa = !olho && G[0], temMod = G.length || IDE.length;
  return `<nav class="cl-nav"><b>${esc(L.nome)}</b>${temMod ? '<button data-c="vai" data-k="#clModelos">Modelos</button>' : ''}${SV.length ? `<button data-c="vai" data-k="#clSv">${semPr() ? 'Serviços' : 'Serviços e preços'}</button>` : ''}${horarios() ? '<button data-c="vai" data-k="#clInfo">Horários</button>' : ''}${L.instagram ? `<a href="https://instagram.com/${esc(L.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ''}</nav>
  <header class="cl-hero ${capa || olho ? '' : 'sem'}">${olho ? '<canvas class="capa" id="clOlho" role="img" aria-label="Sobrancelha sendo preenchida, cílios sendo alongados e o olho se abrindo"></canvas>' : capa ? `<img class="capa" src="${esc(capa.img)}" alt="${esc(capa.legenda || 'Trabalho de ' + L.nome)}">` : ''}
    <div class="cl-placa">${olho ? '<span class="cl-fase" aria-hidden="true"></span>' : ''}<div class="cl-marca">${L.logo ? `<img src="${esc(L.logo)}" alt="Logo ${esc(L.nome)}">` : `<i>${esc(L.nome[0] || 'U')}</i>`}<div><h1>${esc(L.nome)}</h1><p>${esc([L.sub, L.cidade].filter(Boolean).join(' · '))}</p></div></div>
    <p class="cl-frase">${esc(L.frase || (semPr() ? temMod ? 'Escolha o modelo e marque seu horário por aqui.' : 'Escolha o serviço e marque seu horário em menos de um minuto.' : temMod ? 'Escolha o modelo, veja o preço e marque seu horário por aqui.' : 'Escolha o serviço, veja o preço e marque seu horário em menos de um minuto.'))}</p>
    <div class="cl-ctas"><button class="b pri" data-c="vai" data-k="${temMod ? '#clModelos' : '#clSv'}">${temMod ? 'Ver modelos' : 'Ver serviços'}</button>${zapBt('WhatsApp', 'Oi! Vim pelo seu site.') || instaBt('Instagram')}</div></div></header>
  ${P.fora ? '<p class="cl-recado">Toque no modelo e em “Quero esta” para combinar o dia e o horário.</p>' : ''}${L.online?.recado ? `<p class="cl-recado">${esc(L.online.recado)}</p>` : ''}
  ${(meus => meus.length ? `<button class="cl-meu" data-c="meu" data-id="${meus[0].id}">${I.agenda}<span><b>Você já tem horário marcado</b><small>${esc(dCurta(meus[0].data))} às ${meus[0].hora}</small></span>${I.dir}</button>` : '')(le('unhas_meus_' + DB.bid, []).filter(m => m.data >= hoje()))}
  ${P.fora ? '' : `<section class="cl-vg" id="clVg">${vVagas()}</section>`}
  <main class="cl-corpo site">${temMod ? `<section id="clModelos"><h2>Escolha seu modelo</h2><div id="clMod">${vModelos()}</div></section>` : ''}
  ${SV.length ? `<section id="clSv">${filtroAr(SV.map(areasDe))}${grupos.map(g => { const ks = [...new Set(SV.filter(s => (s.grupo || 'Serviços') === g).flatMap(areasDe))]; return `<div data-g="${ks.join(' ')}" ${naArea(ks) ? '' : 'hidden'}><h2>${esc(grupos.length === 1 ? semPr() ? 'Serviços' : 'Serviços e preços' : g)}</h2><div class="cl-svs">${SV.filter(s => (s.grupo || 'Serviços') === g).map(s => { const on = P.ids.includes(s.id), d = `<span><b>${esc(s.nome)}</b>${s.desc ? `<small>${esc(s.desc)}</small>` : ''}<em>${dur(s.min)}${economia(s) > 0 && !semPr() ? `, economiza ${brl(economia(s))}` : ''}</em></span>${semPr() ? '' : `<strong>${brl(s.preco)}</strong>`}`; const da = RM.areas ? `data-g="${areasDe(s).join(' ')}" ${naArea(areasDe(s)) ? '' : 'hidden'}` : ''; return P.fora ? `<div class="cl-sv" ${da}>${d}</div>` : `<button ${da} class="cl-sv ${on ? 'on' : ''}" data-c="sv" data-id="${s.id}" aria-pressed="${on}"><i>${I.ok}</i>${d}</button>`; }).join('')}</div></div>`; }).join('')}
  ${!P.fora && L.modulos.arte && L.arte?.preco > 0 ? `<h2 data-arte ${arteVale() ? '' : 'hidden'}>Nail art</h2><div class="cl-arte" data-arte ${arteVale() ? '' : 'hidden'}><span><b>Em quantas unhas?</b><small>${semPr() ? 'Desenho ou pedraria' : `${brl(L.arte.preco)} por unha`}${L.arte.min ? `, mais ${L.arte.min} min cada` : ''}</small></span><div class="passo"><button data-c="arte" data-n="-1" aria-label="Menos uma" ${P.arte ? '' : 'disabled'}>−</button><output>${P.arte}</output><button data-c="arte" data-n="1" aria-label="Mais uma" ${P.arte < 10 ? '' : 'disabled'}>+</button></div></div>` : ''}</section>` : ''}</main>
  ${horarios() ? `<section class="cl-info" id="clInfo"><h2>Quando atendo</h2><dl>${horarios()}</dl>${L.endereco ? `<a class="b" target="_blank" rel="noopener" href="${esc(mapa(L.endereco))}">${I.dir}${esc(L.endereco)}</a>` : L.enderecoDepois ? '<p>O endereço aparece quando o horário é confirmado.</p>' : ''}</section>` : ''}
  <footer class="cl-pe">${L.instagram ? `<a href="https://instagram.com/${esc(L.instagram)}" target="_blank" rel="noopener">@${esc(L.instagram)}</a>` : ''}${zapBt('WhatsApp', 'Oi! Tenho uma dúvida.', 'lk')}<button class="lk" data-c="priv">Privacidade</button></footer>`;
}
// ---------- próximas vagas: a cliente vê na entrada e já começa pelo horário ----------
const menorMin = () => conta().min || Math.min(...[...SV, ...MD, ...(BS ? [BS] : [])].map(s => +s.min || 30)), diaN = d => d === hoje() ? 'Hoje' : d === soma(hoje(), 1) ? 'Amanhã' : dCurta(d);
function vVagas() { if (!P.vg) return '<h2>Próximas vagas</h2><div class="vg-l"><span class="osso"></span><span class="osso"></span></div>'; return P.vg.length ? `<h2>Próximas vagas</h2><div class="vg-l">${P.vg.map(v => `<div><b>${esc(diaN(v.d))}</b><span>${v.h.map(h => `<button data-c="vaga" data-d="${v.d}" data-h="${h}" aria-pressed="${P.quer?.d === v.d && P.quer.h === h}" class="${P.quer?.d === v.d && P.quer.h === h ? 'on' : ''}">${h}</button>`).join('')}</span></div>`).join('')}</div>` : ''; }
async function buscaVagas() {
  const cx = () => R.querySelector('#clVg'), p = P; if (P.vg || !cx()) return;
  try {
    const m = menorMin(), ds = Array.from({ length: Math.min(21, L.online.diasMax || 60) + 1 }, (_, i) => soma(hoje(), i)).filter(d => diaCfg(L, d).aberto && !feriado(d)).slice(0, 7);
    const l = await Promise.all(ds.map(async d => { const oc = new Set((await DB.lista('slots', ['data', '==', d])).map(s => s.hora)), h = []; let fim = -1; for (const x of livres(L, d, m, oc, { antecedenciaH: L.online.antecedenciaH })) if (min(x) >= fim) { h.push(x); fim = min(x) + m; } return { d, h: h.length > 4 ? [0, 1, 2, 3].map(i => h[Math.round(i * (h.length - 1) / 3)]) : h }; }));
    if (p !== P) return; P.vg = l.filter(v => v.h.length).slice(0, 3);
  } catch (e) { console.error(e); if (p !== P) return; P.vg = []; }
  const c = cx(); if (c) P.vg.length ? c.innerHTML = vVagas() : c.remove();
}
// ---------- escolher o horário: a semana com as vagas de cada dia, a vaga mais cedo e as horas com começo e fim ----------
const ultDia = () => soma(hoje(), Math.min(90, L.online.diasMax || 60)), semDe = d => Math.floor(dias(hoje(), d) / 7), semana = () => Array.from({ length: 7 }, (_, i) => soma(hoje(), P.sem * 7 + i)).filter(d => d <= ultDia());
const slotsDia = d => DB.lista('slots', ['data', '==', d]).then(l => new Set(l.map(s => s.hora)));
const cabem = (l, m) => { let n = 0, fim = -1; for (const x of l) if (min(x) >= fim) { n++; fim = min(x) + m; } return n; }; // quantas clientes ainda cabem no dia, sem uma em cima da outra
const IP = { m: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 5v4M5.500 9.500l2 2M18.500 9.500l-2 2M9 21h6"/></svg>', t: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M5.600 18.400l1.500-1.500M16.900 7.100l1.500-1.500"/></svg>', n: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/></svg>' };
function vHora() {
  if (!P.data) { P.data = Array.from({ length: Math.min(90, L.online.diasMax || 60) + 1 }, (_, i) => soma(hoje(), i)).find(d => diaCfg(L, d).aberto) || hoje(); P.auto = 1; }
  P.sem = semDe(P.data); const q = conta(), f = fotoRef();
  return cab('Quando fica bom?', 'servicos') + `<main class="cl-corpo um"><div class="cl-esc">${f ? `<img src="${esc(f)}" alt="Modelo escolhido">` : `<i>${I.agenda}</i>`}<div><b>${esc(q.itens.map(i => i.nome).join(' + '))}</b><span>${dur(q.min)}${semPr() ? '' : ` · ${valTx(q.valor)}`}</span></div><button class="lk" data-c="volta" data-p="servicos">Trocar</button></div>
  <section class="cl-cal"><header><button class="ic" data-c="sem" data-n="-1" aria-label="Semana anterior">${I.esq}</button><b id="clSemT"></b><button class="ic" data-c="sem" data-n="1" aria-label="Próxima semana">${I.dir}</button></header><div class="cl-dias" id="clDias"></div><p class="cl-leg"><span><i class="tem"></i>Vagas no dia</span><span><i class="ult"></i>Última vaga</span></p></section>
  <div id="clCedo"></div><h2 id="clDiaT">${esc(dLonga(P.data))}</h2><div id="clHoras" class="cl-horas" aria-live="polite"></div></main>`;
}
async function pintaSem() {
  const cx = R.querySelector('#clDias'); if (!cx) return; const ds = semana(), a = deYmd(ds[0]), z = deYmd(ds.at(-1)), p = P, sm = P.sem, m = conta().min, V = P.vd = P.vm === m ? P.vd : {}; P.vm = m;
  R.querySelector('#clSemT').textContent = `${a.getDate()}${a.getMonth() !== z.getMonth() ? ' de ' + MES[a.getMonth()] : ''} a ${z.getDate()} de ${(a.getMonth() !== z.getMonth() ? MES : MESL)[z.getMonth()]}`;
  R.querySelector('[data-c=sem][data-n="-1"]').disabled = !P.sem; R.querySelector('[data-c=sem][data-n="1"]').disabled = soma(hoje(), (P.sem + 1) * 7) > ultDia();
  const pinta = () => { cx.innerHTML = ds.map(d => { const x = deYmd(d), ab = diaCfg(L, d).aberto, n = V[d]?.n, on = d === P.data; return `<button data-c="dia" data-d="${d}" class="${on ? 'on' : ''} ${n === 0 ? 'cheio' : n === 1 ? 'ult' : ''}" aria-pressed="${on}" ${ab ? '' : 'disabled'} aria-label="${dLonga(d)}, ${!ab ? 'fechado' : n == null ? 'vendo as vagas' : n ? plural(n, 'vaga', 'vagas') : 'sem vaga'}"><small>${d === hoje() ? 'Hoje' : DS[x.getDay()]}</small><b>${x.getDate()}</b><em>${!ab ? '–' : n == null ? '·' : n || 'cheio'}</em></button>`; }).join(''); };
  pinta();
  try { await Promise.all(ds.filter(d => diaCfg(L, d).aberto && !V[d]).map(async d => { const l = livres(L, d, m, await slotsDia(d), { antecedenciaH: L.online.antecedenciaH }); V[d] = { n: cabem(l, m), h: l[0] }; })); } catch { return; } // sem internet: o dia continua tocável, só não mostra a conta
  if (p !== P || P.passo !== 'hora' || sm !== P.sem || V !== P.vd || !cx.isConnected) return; pinta(); pintaCedo();
}
function pintaCedo() {
  const cx = R.querySelector('#clCedo'), d = Object.keys(P.vd || {}).sort().find(x => P.vd[x].h), h = d && P.vd[d].h; if (!cx) return;
  cx.innerHTML = !h || P.hora || d > soma(hoje(), 13) ? '' : `<div class="cl-cedo"><span><small>Vaga mais cedo</small><b>${esc(diaN(d))} às ${h}</b></span><button class="b pri" data-c="cedo" data-d="${d}" data-h="${h}">Quero essa</button></div>`;
}
// o horário que ela já tocou vale até o fim: trocar de modelo não apaga, e se o serviço couber vai direto para os dados
function guardaHora() { if (P.hora) P.quer = { d: P.data, h: P.hora }; P.hora = ''; }
async function usaHora(b) {
  const { d, h } = P.quer, q = conta(); let cabe = false; if (b) b.disabled = true;
  try { const oc = new Set((await DB.lista('slots', ['data', '==', d])).map(s => s.hora)); cabe = livres(L, d, q.min, oc, { antecedenciaH: L.online.antecedenciaH }).includes(h); } catch { /* sem internet: a tela de horários explica */ }
  if (P.passo !== 'servicos' || P.quer?.d !== d || P.quer.h !== h) return; P.auto = 0; P.data = d;
  if (cabe) { P.hora = h; P.quer = null; P.passo = 'dados'; } else P.passo = 'hora'; // não coube: a tela de horários avisa e mostra os outros
  tela(1);
}
async function proximo() { // primeiro dia, depois do escolhido, em que o serviço cabe
  const q = conta(); let d = P.data;
  for (;;) { d = soma(d, 1); if (d > soma(hoje(), L.online.diasMax || 60)) return false; if (!diaCfg(L, d).aberto) continue; const oc = new Set((await DB.lista('slots', ['data', '==', d])).map(s => s.hora)); if (livres(L, d, q.min, oc, { antecedenciaH: L.online.antecedenciaH }).length) { P.data = d; return true; } }
}
async function pintaHoras() {
  const cx = R.querySelector('#clHoras'), d = P.data; if (!cx) return;
  cx.innerHTML = '<span class="osso"></span>'.repeat(8); const q = conta(); let oc;
  try { oc = await slotsDia(d); } catch { cx.innerHTML = '<p>Não consegui ver os horários. Confira a internet e toque no dia de novo.</p>'; return; }
  if (d !== P.data || P.passo !== 'hora') return; const l = livres(L, d, q.min, oc, { antecedenciaH: L.online.antecedenciaH });
  if (P.quer) { const h = P.quer.h, era = P.quer.d === d; P.quer = null; if (era) { P.hora = l.includes(h) ? h : ''; if (!P.hora) toast(`Às ${h} não cabe ${dur(q.min)}. Escolha outro horário.`); } trocaBarra(); }
  if (P.hora && !l.includes(P.hora)) { P.hora = ''; trocaBarra(); }
  if (P.auto && !l.length) { P.auto = 0; try { if (await proximo() && P.passo === 'hora') return tela(); } catch { } if (P.passo !== 'hora' || d !== P.data) return; } P.auto = 0; // abre no primeiro dia com vaga
  const nv = cabem(l, q.min); if (P.vd && P.vd[d]?.n !== nv) { P.vd[d] = { n: nv, h: l[0] }; pintaSem(); }
  const bloco = (t, a, i) => a.length ? `<h3>${IP[i]}${t}<small>${plural(a.length, 'horário', 'horários')}</small></h3><div>${a.map(h => `<button data-c="hora" data-h="${h}" data-ate="até ${hm(min(h) + q.min)}" aria-label="Das ${h} às ${hm(min(h) + q.min)}" aria-pressed="${h === P.hora}" class="${h === P.hora ? 'on' : ''}">${h}</button>`).join('')}</div>` : '';
  cx.innerHTML = l.length ? bloco('Manhã', l.filter(h => h < '12:00'), 'm') + bloco('Tarde', l.filter(h => h >= '12:00' && h < '18:00'), 't') + bloco('Noite', l.filter(h => h >= '18:00'), 'n') : `<p>Nenhum horário livre de ${dur(q.min)} neste dia.</p><button class="b" data-c="prox">Procurar o próximo dia livre</button>${zapBt('Me avise se abrir uma vaga', `Oi! Queria ${q.itens.map(i => i.nome).join(' + ')} em ${dCurta(d)}, mas não tem horário. Pode me avisar se abrir uma vaga?`)}`;
}
// sem sinal, a frase sobre sinal sai dos combinados
const politica = () => { const p = L.politica || ''; return L.online?.sinal === 'nao' ? p.replace(/[^.]*\bsinal\b[^.]*\.?/gi, '').trim() : p; };
function vDados() {
  const q = conta(), s = sinalDe(L, q.valor);
  return cab('Seus dados', 'hora') + `<main class="cl-corpo um"><div class="cl-resumo">${(f => f ? `<img class="mdl" src="${esc(f)}" alt="Modelo escolhido">` : '')(fotoRef(900))}<b>${esc(q.itens.map(i => i.nome).join(' + '))}</b>${q.arte ? `<span>Nail art em ${plural(q.arte, 'unha', 'unhas')}</span>` : ''}<span>${esc(dLonga(P.data))}, às ${P.hora} (até ${hm(min(P.hora) + q.min)})</span><button type="button" class="lk cl-tr" data-c="volta" data-p="hora">Trocar horário</button>${P.ref ? `<span>Modelo: ${esc(P.ref.nome)}</span>` : ''}<dl>${semPr() ? '' : `<dt>${P.ref && q.valor ? 'A partir de' : 'Total'}</dt><dd>${valTx(q.valor)}</dd>`}${s ? `<dt>Sinal no Pix para garantir</dt><dd>${brl(s)}</dd>${semPr() ? '' : `<dt>No dia</dt><dd>${brl(q.valor - s)}</dd>`}` : ''}</dl>${P.ref && !semPr() ? `<p class="cl-nota">O valor pode mudar conforme o desenho. ${esc(L.nome)} confirma com você.</p>` : ''}</div>
  <form id="clDados" novalidate><label>Seu nome<input name="nome" autocomplete="name" maxlength="70" required value="${esc(P.nome)}"></label><label>Seu WhatsApp, com DDD<input name="tel" inputmode="tel" autocomplete="tel" maxlength="20" required value="${esc(telBr(P.tel))}" placeholder="(74) 9 0000-0000"></label><label>Quer contar alguma coisa? <small>opcional</small><textarea name="obs" rows="2" maxlength="300" placeholder="${RM.dica.obs}">${esc(P.obs)}</textarea></label>
  ${(p => p ? `<div class="cl-pol"><b>Combinados</b><p>${esc(p)}</p></div>` : '')(politica())}<label class="cl-ace"><input type="checkbox" name="aceite"><span>Li os combinados e aceito a <button type="button" class="lk" data-c="priv">política de privacidade</button></span></label></form></main>`;
}

function digita(e) { const n = e.target.name; if (n in P) P[n] = e.target.value; }
async function clique(e) {
  const b = e.target.closest('[data-c]'); if (!b) return; const a = b.dataset.c;
  if (a === 'sv') { const id = b.dataset.id; if (id.startsWith('cat_')) P.ref = null; P.ids = escolhe(P.ids, id, todos()); if (!P.ids.length && SV.length === 1) P.ids = [SV[0].id]; guardaHora(); marca(); }
  if (a === 'aba') { P.aba = b.dataset.k; P.tudo = 0; pintaMod(); } if (a === 'tipo') { P.tipo = b.dataset.k; P.tudo = 0; pintaMod(); } if (a === 'area') { P.ar = b.dataset.k; P.tudo = 0; R.querySelectorAll('[data-c=area]').forEach(x => { const on = x.dataset.k === P.ar; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); R.querySelectorAll('[data-g]').forEach(x => x.hidden = !naArea(x.dataset.g.split(' '))); const y = b.closest('.cl-tipos')?.getBoundingClientRect().top; if (R.querySelector('#clMod') && P.aba === 'dela') pintaMod(); if (y != null && b.isConnected) scrollBy(0, b.closest('.cl-tipos').getBoundingClientRect().top - y); } if (a === 'maisCat') { P.tudo = 1; pintaMod(); }
  if (a === 'vai') R.querySelector(b.dataset.k)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  if (a === 'insta') noInsta('Oi! Vim pelo seu site e queria marcar um horário.'); if (a === 'zoom') zoom(+b.dataset.i); if (a === 'semFoto') { P.ref = null; pintaMod(); marca(); } if (a === 'mandaFoto') mandaFoto(b);
  if (a === 'arte') { P.arte = Math.max(0, Math.min(10, P.arte + +b.dataset.n)); guardaHora(); const c = b.parentElement; c.children[1].textContent = P.arte; c.children[0].disabled = !P.arte; c.children[2].disabled = P.arte > 9; trocaBarra(); }
  if (a === 'vaga') { P.quer = { d: b.dataset.d, h: b.dataset.h }; P.hora = ''; if (P.ids.length) return usaHora(b); R.querySelector('#clVg').innerHTML = vVagas(); toast(`${diaN(P.quer.d)} às ${P.quer.h}. Agora escolha ${SV.length ? 'o serviço' : 'o modelo'}.`, 'ok'); R.querySelector(SV.length ? '#clSv' : '#clModelos')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
  if (a === 'segue') { if (P.passo === 'servicos' && P.quer) return usaHora(b); P.passo = P.passo === 'servicos' ? 'hora' : 'dados'; tela(1); }
  if (a === 'volta') { P.quer = null; if (b.dataset.p === 'servicos') guardaHora(); P.passo = b.dataset.p; tela(1); }
  if (a === 'dia') vaiDia(b.dataset.d);
  if (a === 'sem') { P.auto = 0; P.sem = Math.max(0, P.sem + +b.dataset.n); pintaSem(); }
  if (a === 'cedo') { P.hora = b.dataset.h; vaiDia(b.dataset.d, 1); }
  if (a === 'hora') { P.hora = b.dataset.h; R.querySelectorAll('#clHoras button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); trocaBarra(); pintaCedo(); }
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
function vaiDia(d, fica) { P.auto = 0; P.data = d; if (!fica) P.hora = ''; P.sem = semDe(d); R.querySelector('#clDiaT').textContent = dLonga(d); trocaBarra(); pintaSem(); pintaHoras(); pintaCedo(); }
function trocaBarra() { const av = arteVale(); R.querySelectorAll('[data-arte]').forEach(e => e.hidden = !av); const v = R.querySelector('.cl-barra'); if (!v) return; const t = document.createElement('div'); t.innerHTML = barra(conta()); v.className = t.firstChild.className; v.innerHTML = t.firstChild.innerHTML; }
const erra = (c, t) => { toast(t, 'erro'); c.classList.remove('treme'); c.offsetWidth; c.classList.add('treme'); c.focus(); };
function avisa(id, tipo, vez = 0) { if (!DB.demo) fetch(AVISOS + '/unhas/novo', { method: 'POST', keepalive: true, /* sai mesmo se ela fechar a página */ headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bid: DB.bid, id, tipo }) }).then(r => { if (!r.ok && r.status !== 409) throw r.status; }).catch(() => { if (vez < 2) setTimeout(() => avisa(id, tipo, vez + 1), 2500 * (vez + 1)); }); }

async function envia(e) {
  e.preventDefault(); const f = e.target; if (f.id === 'clFicha') return enviaFicha(f);
  const nome = f.nome.value.trim(), tel = telLimpo(f.tel.value), bt = R.querySelector('#clOk');
  if (nome.length < 3) return erra(f.nome, 'Escreva seu nome'); if (!telOk(tel)) return erra(f.tel, 'Confira o WhatsApp, com DDD'); if (!f.aceite.checked) return erra(f.aceite, 'Marque que leu os combinados');
  if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Marcando…';
  const q = conta(), id = novoId(), slots = slotsDe(P.data, P.hora, q.min), agora = new Date().toISOString(), sinal = sinalDe(L, q.valor);
  try {
    await DB.reserva(id, slots, [], [
      ['set', 'agendamentos', id, { data: P.data, hora: P.hora, servicos: P.ids, arte: q.arte, min: q.min, clienteNome: nome, clienteTel: tel, obs: [escreveRef(P.ref), P.obs.trim()].filter(Boolean).join(' ').slice(0, 300), status: 'pendente', origem: 'online', slots, criadoEm: agora, aceiteEm: agora }],
      ['set', 'acompanhar', id, { nome: nome.split(' ')[0].slice(0, 30), data: P.data, hora: P.hora, min: q.min, itens: q.itens.map(i => i.nome), arte: q.arte, valor: q.valor, sinal, sinalPago: false, status: 'pendente' }],
    ]);
  } catch (x) {
    console.error(x); bt.disabled = false; bt.textContent = 'Marcar horário';
    if (x.code === 'ocupado' || x.code === 'permission-denied') { P.hora = ''; P.passo = 'hora'; tela(1); return toast('Esse horário acabou de ser ocupado. Escolha outro.', 'erro'); }
    return toast('Sem conexão. Seu horário ainda não foi marcado, tente de novo.', 'erro');
  }
  HC?.guarda({ nome, tel }); poe('unhas_meus_' + DB.bid, [{ id, data: P.data, hora: P.hora }, ...le('unhas_meus_' + DB.bid, []).filter(m => m.data >= hoje())].slice(0, 5)); avisa(id, 'novo');
  if (P.ref?.t === 'foto') { try { await DB.grava([['set', 'referencias', id, { img: P.ref.img, em: agora }]]); } catch (x) { console.warn('foto fica para o WhatsApp', x.code); P.falta = P.ref.img; } }
  P.id = id; P.passo = 'ver'; P.novo = 1; if (!DB.demo) history.replaceState(null, '', linkPedido(id)); acompanha(); scrollTo(0, 0); R.parentElement?.scrollTo?.(0, 0);
}
// ---------- informações úteis ----------
const h12 = h => h.replace(/^0/, '').replace(':00', 'h').replace(':', 'h'), DN = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
function horarios() { // junta dias seguidos com o mesmo horário: "Segunda a sexta, das 8h às 12h e das 14h às 18h"
  const g = []; for (const d of [1, 2, 3, 4, 5, 6, 0]) { const x = L.horarios?.[d]; if (!x?.aberto) continue; const t = x.pausa && x.pIni ? `das ${h12(x.ini)} às ${h12(x.pIni)} e das ${h12(x.pFim)} às ${h12(x.fim)}` : `das ${h12(x.ini)} às ${h12(x.fim)}`, u = g.at(-1); if (u && u.t === t && u.f + 1 === (d || 7)) u.f = d || 7; else g.push({ i: d || 7, f: d || 7, t }); }
  return g.map(x => `<div><dt>${DN[x.i % 7]}${x.f > x.i ? (x.f === x.i + 1 ? ' e ' : ' a ') + DN[x.f % 7].toLowerCase() : ''}</dt><dd>${x.t}</dd></div>`).join('');
}
// serviços do horário (o link público só tem os nomes): escolhe perguntas e cuidados do que foi marcado
const ladosDoPedido = a => { if (!RM.areas || !a) return []; const t = [...TODOS, ...doCatalogo(G, TODOS)], l = (a.itens || []).map(n => t.find(s => s.nome === n)); return l.every(Boolean) ? ladosDe(l) : []; };
const padraoL = (v, k) => v == null || v === RM[k].join('\n') ? null : v; // texto que ela não mudou acompanha o serviço
const linhas = (v, padrao) => (v == null ? padrao : String(v).split('\n')).map(x => x.trim()).filter(Boolean);
const orienta = (t, l) => l.length ? `<section class="cl-ori"><h2>${t}</h2><ul>${l.map(x => `<li>${I.ok}<span>${esc(x)}</span></li>`).join('')}</ul></section>` : '';
const mapa = e => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([e, L.cidade].filter(Boolean).join(', '))}`;
const quanto = d => { const n = Math.round((deYmd(d) - deYmd(hoje())) / 864e5); return n < 0 ? '' : n === 0 ? 'É hoje' : n === 1 ? 'É amanhã' : `Faltam ${n} dias`; };
function agendaIphone(a, lugar) { const z = s => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, ' '), t = (h) => a.data.replace(/-/g, '') + 'T' + h.replace(':', '') + '00', f = hm(min(a.hora) + a.min), c = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HR Smart//Agenda//PT', 'BEGIN:VEVENT', 'UID:' + P.id + '@hrsmart.app.br', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), `DTSTART;TZID=America/Bahia:${t(a.hora)}`, `DTEND;TZID=America/Bahia:${t(f)}`, 'SUMMARY:' + z(RM.evento + ' · ' + L.nome), ...(lugar ? ['LOCATION:' + z([lugar, L.cidade].filter(Boolean).join(', '))] : []), 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + z('Seu horário com ' + L.nome), 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); return URL.createObjectURL(new Blob([c], { type: 'text/calendar;charset=utf-8' })); }
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent); let ultimo = null;
export const linkSite = () => !DB.demo && CURTO[DB.bid] || linkPedido();
export const linkPedido = (id, sv) => { const u = new URL(paginaDe(DB.bid), location.href.split('?')[0]); u.searchParams.set('b', DB.bid); if (id) u.searchParams.set('p', id); if (sv) u.searchParams.set('s', sv); return u.href; };

function acompanha() { fechar(); soltar.push(DB.ouveDoc('acompanhar', P.id, a => { if (P.passo === 'ficha') return; a ? vAcomp(a) : aviso('Horário não encontrado', 'Confira o link ou marque um novo horário.', '<button class="b pri" data-c="novo">Marcar horário</button>'); }, () => aviso('Sem conexão', 'Confira a internet e abra de novo.'))); }
let vistoSt = ''; // a entrada animada toca uma vez por situação, não a cada atualização da nuvem
const AROS = '<svg class="ou-aro" viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="ouG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#b98b43"/><stop offset=".35" stop-color="#f6e6bd"/><stop offset=".6" stop-color="#c79a50"/><stop offset="1" stop-color="#f0d9a3"/></linearGradient></defs><circle cx="48" cy="48" r="42" pathLength="1"/><circle class="f" cx="48" cy="48" r="46.5" pathLength="1"/></svg><span class="ou-po" aria-hidden="true">' + Array.from({ length: 18 }, (_, i) => { const g = i / 18 * 6.283 + (i % 3) * .13, r = 78 + (i * 37 % 60); return `<u style="--x:${Math.round(Math.cos(g) * r)}px;--y:${Math.round(Math.sin(g) * r)}px;--t:${3 + i % 4}px;--d:${(.5 + (i % 5) * .06).toFixed(2)}s"></u>`; }).join('') + '</span>';
function vAcomp(a) { P.ag = a; const kSt = P.id + a.status + !!a.sinalPago, nova = kSt !== vistoSt; vistoSt = kSt;
  const o = L.online, falta = a.status === 'pendente' && a.sinal > 0 && !a.sinalPago, venc = a.data < hoje();
  const cod = falta && o.pixChave ? pix({ chave: o.pixChave, tipo: o.pixTipo, nome: o.pixNome || L.nome, cidade: L.cidade, valor: a.sinal, txid: 'U' + P.id.slice(0, 20) }) : '';
  const [t, x, cl] = { pendente: falta ? ['Falta o sinal', 'O horário está separado para você. Ele fica garantido depois do Pix conferido.', 'esp'] : ['Pedido enviado', 'Agora é só aguardar a confirmação.', 'esp'], confirmado: ['Horário confirmado', 'Está tudo certo. Te espero!', 'ok'], atendido: ['Atendimento feito', 'Obrigada pela visita.', 'ok'], cancelado: ['Horário cancelado', 'Se quiser, marque outro dia.', 'nao'], faltou: ['Horário não aproveitado', 'Marque outro dia quando quiser.', 'nao'] }[a.status] || ['Seu horário', '', 'esp'];
  ultimo = a; const lugar = a.endereco || L.endereco, vem = a.status === 'confirmado' && !venc, ini = a.data.replace(/-/g, '') + 'T' + a.hora.replace(':', '') + '00', fim = a.data.replace(/-/g, '') + 'T' + hm(min(a.hora) + a.min).replace(':', '') + '00';
  R.innerHTML = `<header class="cl-st ${cl}${nova ? ' nova' : ''}"><i>${cl === 'ok' ? I.ok : cl === 'nao' ? I.x : I.receber}${cl === 'nao' ? '' : AROS}</i><h1>${t}</h1><p>${esc(a.nome)}, ${x.charAt(0).toLowerCase() + x.slice(1)}</p>${vem ? `<b class="cl-qto">${quanto(a.data)}, às ${a.hora}</b>` : ''}</header><main class="cl-corpo um">
  <div class="cl-resumo"><b>${esc(a.itens.join(' + '))}</b>${a.arte ? `<span>Nail art em ${plural(a.arte, 'unha', 'unhas')}</span>` : ''}<span>${esc(dLonga(a.data))}, às ${a.hora}</span>${lugar && a.status === 'confirmado' ? `<span>${esc(lugar)}${L.cidade ? ', ' + esc(L.cidade) : ''}</span>` : L.enderecoDepois && a.status === 'pendente' ? '<span>O endereço aparece aqui depois da confirmação.</span>' : ''}<dl>${semPr() ? '' : `<dt>Total</dt><dd>${valTx(a.valor)}</dd>`}${a.sinal && a.status !== 'atendido' ? `<dt>Sinal${a.sinalPago ? ' pago' : ''}</dt><dd>${brl(a.sinal)}</dd>` : ''}</dl></div>
  ${cod ? `<section class="cl-pix"><h2>Pague ${brl(a.sinal)} no Pix</h2><div class="qr">${qrSvg(cod, { margem: 3, cor: '#111', fundo: '#fff' })}</div><code>${esc(cod)}</code><button class="b pri" data-c="copia" data-t="${esc(cod)}">${I.copia}Copiar código do Pix</button>${a.pedido === 'paguei' ? '<p class="cl-ok">Você avisou que pagou. Falta conferir.</p>' : '<button class="b" data-c="paguei">Já paguei</button>'}${DB.demo ? '<p class="cl-peq">Demonstração: este código não recebe pagamento.</p>' : ''}</section>` : ''}
  ${P.falta && a.status !== 'cancelado' ? `<section class="cl-falta"><img src="${esc(P.falta)}" alt=""><div><b>Falta mandar a foto do modelo</b><p>Escolha a conversa com ${esc(L.nome)} no WhatsApp.</p><button class="b pri" data-c="mandaFoto">${I.zap}Mandar a foto</button></div></section>` : ''}
  ${a.selos?.m && a.status !== 'cancelado' ? `<section class="cl-fid"><h2>Seu cartão fidelidade</h2><div style="--n:${Math.min(5, a.selos.m)}">${Array.from({ length: Math.min(20, a.selos.m) }, (_, i) => `<i class="${i < a.selos.n ? 'on' : ''}">${I.selo}</i>`).join('')}</div><p>${a.selos.n >= a.selos.m ? 'Completou! ' : `Faltam ${a.selos.m - a.selos.n} para ganhar: `}<b>${esc(a.selos.premio)}</b></p></section>` : ''}
  ${a.pedido === 'cancelar' || a.pedido === 'remarcar' ? `<p class="cl-ok">Seu pedido para ${a.pedido} foi enviado. A resposta chega pelo WhatsApp.</p>` : ''}
  ${vem ? orienta('Antes de vir', linhas(padraoL(L.antes, 'antes'), doLado('antes', ladosDoPedido(a)))) : a.status === 'atendido' ? orienta('Para durar mais', linhas(padraoL(L.depois, 'depois'), doLado('depois', ladosDoPedido(a)))) : ''}
  <div class="cl-acoes">${vem && lugar ? `<a class="b pri" target="_blank" rel="noopener" href="${esc(mapa(lugar))}">${I.dir}Como chegar</a>` : ''}${vem && IOS && !DB.demo ? `<a class="b" href="${agendaIphone(a, lugar)}" download="meu-horario.ics">${I.agenda}Pôr na minha agenda</a>` : a.status === 'confirmado' && !venc && !DB.demo ? `<a class="b" target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(RM.evento + ' · ' + L.nome)}&dates=${ini}/${fim}&ctz=America/Bahia">${I.agenda}Pôr na minha agenda</a>` : ''}
  ${L.modulos.ficha && ['pendente', 'confirmado'].includes(a.status) ? `<button class="b" data-c="ficha">${I.clientes}Ficha de saúde <small>opcional, 1 minuto</small></button>` : ''}
  ${zapBt('Falar no WhatsApp', `Oi! Sobre meu horário de ${dCurta(a.data)} às ${a.hora}.`)}
  ${['pendente', 'confirmado'].includes(a.status) && !venc && !['cancelar', 'remarcar'].includes(a.pedido) ? '<button class="b" data-c="remarcar">Pedir para remarcar</button><button class="lk" data-c="cancelar">Cancelar horário</button>' : ''}
  ${['atendido', 'cancelado', 'faltou'].includes(a.status) || venc ? `<button class="b pri" data-c="${a.status === 'atendido' || venc ? 'denovo' : 'novo'}">${a.status === 'atendido' || venc ? 'Marcar de novo' : 'Marcar outro horário'}</button>` : ''}</div>
  ${!DB.demo && P.novo ? '<p class="cl-peq">Guarde este link: é por ele que você acompanha seu horário.</p>' : ''}</main>`;
}
export const camposFicha = (f = {}, lados = []) => RM.ficha.filter(x => !x[3] || !lados.length || lados.includes(x[3])).map(([k, t]) => `<fieldset class="sn"><legend>${t}</legend><div>${['nao', 'sim'].map(v => `<label><input type="radio" name="${k}" value="${v}" ${f[k] === v ? 'checked' : ''}><span>${v === 'sim' ? 'Sim' : 'Não'}</span></label>`).join('')}</div></fieldset>`).join('') + `<label>Se respondeu sim, conte um pouco<textarea name="alergiaQual" rows="2" maxlength="300">${esc(f.alergiaQual || '')}</textarea></label>`;
export const lerFicha = fd => ({ ...Object.fromEntries(RM.ficha.map(([k]) => [k, fd.get(k) || ''])), alergiaQual: String(fd.get('alergiaQual') || '').trim().slice(0, 300) });
function vFicha() {
  R.innerHTML = `<header class="cl-cab"><button class="ic" data-c="ver" aria-label="Voltar">${I.esq}</button><h1>Ficha de saúde</h1></header><main class="cl-corpo um"><p>Serve para escolher os produtos certos e cuidar de você com segurança. Responda só o que quiser. Só ${esc(L.nome)} lê.</p><form id="clFicha">${camposFicha({}, ladosDoPedido(P.ag))}<label class="cl-ace"><input type="checkbox" name="aceite"><span>Autorizo ${esc(L.nome)} a guardar estes dados de saúde só para o meu atendimento. Posso pedir para apagar quando quiser.</span></label><button class="b pri">Enviar ficha</button></form></main>`; R.parentElement?.scrollTo?.(0, 0); scrollTo(0, 0);
}
async function enviaFicha(f) {
  if (!f.aceite.checked) return erra(f.aceite, 'Para enviar, marque a autorização'); const bt = f.querySelector('.pri'); if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Enviando…';
  try { await DB.grava([['set', 'fichas', P.id, { ...lerFicha(new FormData(f)), aceite: true, aceiteEm: new Date().toISOString() }]]); toast('Ficha enviada', 'ok'); }
  catch (e) { bt.disabled = false; bt.textContent = 'Enviar ficha'; return toast(e.code === 'permission-denied' ? 'Você já enviou a ficha deste horário.' : 'Não consegui enviar. Tente de novo.', 'erro'); }
  P.passo = 'ver'; acompanha();
}
function priv() {
  const d = document.createElement('div'); d.className = 'cl-folha'; d.innerHTML = `<div role="dialog" aria-label="Privacidade"><h2>Privacidade</h2><p><b>O que guardamos:</b> seu nome, WhatsApp, o dia do seu aniversário se você contar, os horários marcados, o que você escrever no pedido e a foto de modelo que você quiser mandar. A ficha de saúde é opcional e só é guardada se você autorizar.</p><p><b>Neste aparelho:</b> seu nome e WhatsApp ficam salvos para você não escrever de novo nos sites da HR Smart. Para apagar, toque em Trocar na tela Seus dados.</p><p><b>Para quê:</b> marcar, confirmar e lembrar seu horário, receber o pagamento e atender com segurança.</p><p><b>Quem vê:</b> ${esc(L.nome)}, responsável pelos dados. O sistema é da HR Smart, que cuida da parte técnica e não usa seus dados. Eles ficam em servidores do Google. Um assistente de escrita por inteligência artificial pode ajudar a redigir mensagens, sem receber seu nome, telefone ou ficha de saúde.</p><p><b>Por quanto tempo:</b> enquanto você for cliente, ou até pedir para apagar. Registros de pagamento podem ficar sem o seu nome.</p><p><b>Seus direitos:</b> ver, corrigir ou apagar seus dados. Peça pelo WhatsApp${L.whatsapp && !DB.demo ? ' ' + esc(telBr(L.whatsapp)) : ''} ou no atendimento.</p><p><b>Ideias da internet:</b> são fotos do banco gratuito Pexels. Quando você abre essa parte, seu aparelho busca as fotos no site deles.</p><p><b>Neste aparelho:</b> guardamos seu nome, telefone e o link do horário para não digitar de novo. Não usamos anúncios nem rastreadores.</p><button class="b pri" data-c="fechaPriv">Fechar</button></div>`; R.append(d);
}
