/* avaliacoes.js — tela Avaliações (o mesmo arquivo no painel da Líder e no da loja; mudou num, copie no outro)
   • Com foto chega com approved:false e só vai para o site depois de Aprovar. Só com texto entra direto no site.
   • Aviso: número no menu + mensagem quando chega uma nova. "Já vi" fica guardado neste aparelho.
   • Gasto do banco: duas escutas curtas (até 50 esperando + 20 últimas); a lista do site só é lida ao abrir a tela.
   O que vem da avaliação foi escrito por qualquer pessoa: tudo passa por esc() e a foto só abre se for do Cloudinary. */
let D = null, ligado = false, solta = [], esperando = [], ultimas = [], noSite = null, filtro = 'espera', avisou = 0, erro = false, abrindo = false;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ms = t => t?.toMillis ? t.toMillis() : t?.seconds ? t.seconds * 1000 : 0;
const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const foto = u => /^https:\/\/res\.cloudinary\.com\//.test(u || '') ? u : '';
const nota = r => Math.max(1, Math.min(5, Math.round(+r.stars) || 1));
const estrelas = n => `<span class="av-e" role="img" aria-label="${pl(n, 'estrela', 'estrelas')}">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const quando = t => { const x = ms(t); if (!x) return 'agora'; const d = new Date(x), h = new Date(), dia = y => new Date(y.getFullYear(), y.getMonth(), y.getDate()), n = Math.round((dia(h) - dia(d)) / 864e5); return n <= 0 ? 'hoje, ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : n === 1 ? 'ontem' : d.toLocaleDateString('pt-BR'); };
const VISTO = 'hr-avaliacoes-visto';
const visto = () => { try { return +localStorage.getItem(VISTO) || 0; } catch (e) { return 0; } };
const marca = t => { try { localStorage.setItem(VISTO, String(t)); } catch (e) { /* sem acesso */ } };
const painel = () => $('#tab-avaliacoes'), aberta = () => !!painel() && !painel().hidden && !document.hidden;
const novas = () => ultimas.filter(r => r.approved === true && ms(r.createdAt) > visto());
const lista = () => { const m = new Map((noSite || []).map(r => [r.id, r])); ultimas.forEach(r => r.approved === true && m.set(r.id, r)); return [...m.values()].sort((a, b) => ms(b.createdAt) - ms(a.createdAt)); };

function selo() {
  const n = esperando.length + novas().length;
  document.querySelectorAll('[data-av-selo]').forEach(b => { b.hidden = !n; b.textContent = n > 9 ? '9+' : n; });
  const t = $('#avResumo'); if (t) t.textContent = esperando.length ? pl(esperando.length, 'foto esperando você aprovar', 'fotos esperando você aprovar') : novas().length ? pl(novas().length, 'avaliação nova no site', 'avaliações novas no site') : 'O que os clientes escreveram no site';
}
function cartao(r) {
  const f = foto(r.photo), n = nota(r), esp = r.approved !== true;
  return `<article class="admin-item av-i" data-av="${esc(r.id)}">${f ? `<button type="button" class="av-f" data-av-foto aria-label="Ver a foto maior"><img src="${esc(f)}" alt="Foto enviada pelo cliente" loading="lazy"></button>` : ''}
    <div class="av-t"><div class="av-l">${estrelas(n)}<small>${quando(r.createdAt)}</small></div><b>${esc(r.name || 'Sem nome')}</b>${r.comment ? `<p>${esc(r.comment)}</p>` : '<p class="av-v">Só deu a nota, sem escrever.</p>'}</div>
    <div class="av-b">${esp ? '<button type="button" class="btn btn-primary" data-av-ok>Aprovar</button>' : ''}<button type="button" class="btn btn-soft av-x" data-av-x>Apagar</button></div></article>`;
}
function pinta() {
  selo();
  const box = $('#avBox'); if (!box || !ligado) return;
  if (box.querySelector('.is-busy')) return;                 // não redesenha no meio de um toque
  const site = lista(), l = filtro === 'espera' ? esperando : site, media = site.length ? (site.reduce((s, r) => s + nota(r), 0) / site.length).toFixed(1).replace('.', ',') : '';
  const vazio = erro ? ['Não consegui carregar as avaliações', 'Confira a internet e abra esta tela de novo.'] : filtro === 'espera' ? ['Nenhuma foto esperando', 'Avaliação com foto aparece aqui antes de ir para o site.'] : ['Nenhuma avaliação ainda', 'Peça para quem comprou contar como foi.'];
  box.innerHTML = `${site.length ? `<div class="av-m"><strong>${media}</strong><div>${estrelas(Math.round(+media.replace(',', '.')))}<small>${pl(site.length, 'avaliação no site', 'avaliações no site')}</small></div></div>` : ''}
    <div class="av-a" role="group" aria-label="Quais avaliações mostrar"><button type="button" data-av-f="espera" aria-pressed="${filtro === 'espera'}">Esperando${esperando.length ? ` <b>${esperando.length}</b>` : ''}</button><button type="button" data-av-f="site" aria-pressed="${filtro === 'site'}">No site</button></div>
    <div id="avLista">${noSite === null && filtro === 'site' && !l.length && !erro ? '<div class="av-sk"></div><div class="av-sk"></div>' : l.length ? l.map(cartao).join('') : `<div class="empty-state"><b>${vazio[0]}</b><span>${vazio[1]}</span></div>`}</div>
    <a class="btn btn-soft av-p" id="avPede" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Oi! Gostou da sua compra? Conte como foi no nosso site, no botão Avaliar a loja: ' + D.loja)}">Pedir avaliação no WhatsApp</a>`;
}
async function carrega() {
  if (abrindo || !ligado) return; abrindo = true;
  const { getDocs, query, collection, where, limit } = D.fs;
  try { const s = await getDocs(query(collection(D.db, 'reviews'), where('approved', '==', true), limit(300))); if (ligado) { noSite = s.docs.map(d => ({ id: d.id, ...d.data() })); erro = false; } }
  catch (e) { console.warn('avaliações', e); if (noSite === null) erro = true; }
  abrindo = false; pinta();
}
export function avaliaAbre(f) { if (f) filtro = f; $('[data-tab="avaliacoes"]')?.click(); }
function abriu() {
  if (!esperando.length && filtro === 'espera') filtro = 'site';
  pinta(); marca(Math.max(Date.now(), ...ultimas.map(r => ms(r.createdAt)))); selo(); carrega();
}
function chegou() {
  if (aberta()) { marca(Math.max(visto(), ...ultimas.map(r => ms(r.createdAt)))); return; }
  const n = ultimas.filter(r => ms(r.createdAt) > Math.max(visto(), avisou)); if (!n.length) return;
  avisou = Math.max(...n.map(r => ms(r.createdAt)));
  const b = $('[data-tab="avaliacoes"]'); if (!b || b.hidden) return;   // tela desligada neste aparelho: não avisa
  const esp = n.some(r => r.approved !== true);
  D.toast(n.length > 1 ? `Chegaram ${n.length} avaliações.` : esp ? 'Chegou uma avaliação com foto. Falta você aprovar.' : `Chegou uma avaliação de ${pl(nota(n[0]), 'estrela', 'estrelas')}.`, { type: 'info', duration: 9000, action: { label: 'Ver', onClick: () => avaliaAbre(esp ? 'espera' : 'site') } });
}
export function avaliaLogin() {
  if (ligado) return; ligado = true; erro = false;
  if (!visto()) marca(Date.now() - 1000);                    // primeira vez neste aparelho: não avisa das antigas
  const { onSnapshot, query, collection, where, orderBy, limit } = D.fs, c = collection(D.db, 'reviews'), le = s => s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }));
  const falha = e => { console.warn('avaliações', e); erro = true; pinta(); };
  solta = [onSnapshot(query(c, where('approved', '==', false), limit(50)), s => { esperando = le(s).sort((a, b) => ms(b.createdAt) - ms(a.createdAt)); erro = false; pinta(); }, falha),
    onSnapshot(query(c, orderBy('createdAt', 'desc'), limit(20)), s => { ultimas = le(s); erro = false; chegou(); pinta(); }, falha)];
  pinta(); if (aberta()) abriu();
}
export function avaliaLogout() { ligado = false; solta.forEach(f => f()); solta = []; esperando = []; ultimas = []; noSite = null; filtro = 'espera'; avisou = 0; selo(); const b = $('#avBox'); if (b) b.textContent = ''; }
const acha = id => [...esperando, ...lista()].find(r => r.id === id);
async function age(btn, texto, faz, certo) {
  D.setBusy(btn, true, texto);
  try { await faz(); D.setBusy(btn, false); D.toast(certo, { type: 'success' }); }
  catch (e) { console.error(e); D.setBusy(btn, false); D.toast('Não consegui salvar. Confira a internet e tente de novo.', { type: 'error' }); }
  pinta();
}
export function initAvaliacoes(deps) {
  D = deps; const { doc, updateDoc, deleteDoc } = D.fs;
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => {
    const eu = b.dataset.tab === 'avaliacoes'; if (D.perto) $(D.perto)?.classList.toggle('perto', eu);
    if (eu && ligado) abriu();
  }));
  painel().addEventListener('click', async e => {
    const f = e.target.closest('[data-av-f]'); if (f) { filtro = f.dataset.avF; pinta(); if (filtro === 'site' && noSite === null) carrega(); $(`[data-av-f="${filtro}"]`)?.focus({ preventScroll: true }); return; }
    const id = e.target.closest('[data-av]')?.dataset.av, r = id && acha(id); if (!r) return;
    if (e.target.closest('[data-av-foto]')) return D.openSheet({ title: r.name || 'Foto do cliente', build: b => { const i = new Image(); i.src = foto(r.photo); i.alt = 'Foto enviada pelo cliente'; i.className = 'av-g'; b.append(i); } });
    const ok = e.target.closest('[data-av-ok]'), x = e.target.closest('[data-av-x]');
    if (ok) return age(ok, 'Aprovando…', async () => { await updateDoc(doc(D.db, 'reviews', id), { approved: true }); esperando = esperando.filter(y => y.id !== id); noSite = [{ ...r, approved: true }, ...(noSite || []).filter(y => y.id !== id)]; }, 'Aprovada. Aparece no site em alguns minutos.');
    if (x) {
      if (!await D.confirmDialog({ title: 'Apagar esta avaliação?', message: r.approved === true ? 'Ela sai do site e não volta. Nota baixa também mostra que a loja é de verdade: apague só ofensa, propaganda ou dado pessoal.' : 'Ela não vai para o site e não dá para desfazer.', confirmText: 'Apagar', danger: true })) return;
      const b = $(`[data-av="${CSS.escape(id)}"] [data-av-x]`) || x;
      return age(b, 'Apagando…', async () => { await deleteDoc(doc(D.db, 'reviews', id)); const t = l => l && l.filter(y => y.id !== id); esperando = t(esperando); ultimas = t(ultimas); noSite = t(noSite); }, 'Avaliação apagada.');
    }
  });
  document.addEventListener('visibilitychange', () => { if (ligado && aberta()) { marca(Math.max(visto(), ...ultimas.map(r => ms(r.createdAt)))); pinta(); } });
}
