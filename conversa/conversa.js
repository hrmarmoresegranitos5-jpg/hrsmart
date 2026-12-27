/* Conversa de entrada: o cliente responde com texto, foto, PDF ou áudio e cada envio vai direto para o painel da HR Smart.
   Endereço: /conversa/#codigo (nasce no painel) · /conversa/#demo-bar mostra sem enviar nada.
   O que foi escrito fica neste aparelho (localStorage + IndexedDB) e sobe sozinho quando a internet volta. */
(function () {
  'use strict';
  const API = (/^localhost$/.test(location.hostname) && window.API_TESTE) || 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev', $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const COD = location.hash.slice(1).toLowerCase(), DEMO = /^demo(-[a-z]+)?$/.test(COD), K = 'hr_cv_' + COD, IC = {
    mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>', vai: '<svg viewBox="0 0 24 24"><path d="M4 12l16-8-5 16-3.5-6.5z"/></svg>', toca: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>', para: '<svg viewBox="0 0 24 24"><path d="M9 5v14M15 5v14"/></svg>',
    hora: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>', ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', pdf: '<svg viewBox="0 0 24 24"><path d="M7 3h7l4 4v14H7zM14 3v4h4"/></svg>' };
  HRVidroJateado.aplicar({ cor: '#7d8796', transp: 50 });
  let E = null, R = [], subindo = false, semLink = false;
  const novoId = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
  const salva = () => { if (!DEMO) try { localStorage.setItem(K, JSON.stringify(E)); } catch (e) { } };
  const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), mm = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  let avT; const avisa = t => { let a = $('#av'); if (!a) { a = document.createElement('div'); a.id = 'av'; a.setAttribute('role', 'alert'); document.body.append(a); } a.textContent = t; a.hidden = false; clearTimeout(avT); avT = setTimeout(() => { a.hidden = true; }, 5000); };

  /* ---------- arquivos guardados no aparelho ---------- */
  const mem = new Map(); let bdP;
  const bd = () => bdP = bdP || new Promise((ok, nao) => { const r = indexedDB.open('hr_conversa', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => ok(r.result); r.onerror = () => nao(r.error); });
  const noBd = async (modo, f) => { const d = await bd(); return new Promise((ok, nao) => { const t = d.transaction('a', modo), q = f(t.objectStore('a')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => nao(t.error); }); };
  async function guardaArq(id, blob) { mem.set(id, blob); if (DEMO) return; const buf = await blob.arrayBuffer(); await noBd('readwrite', o => o.put({ buf, tipo: blob.type }, id)).catch(() => avisa('O celular está sem espaço. Não feche a página até enviar.')); }
  async function pegaArq(id) { if (mem.has(id)) return mem.get(id); try { const x = await noBd('readonly', o => o.get(id)); if (x) { const b = new Blob([x.buf], { type: x.tipo }); mem.set(id, b); return b; } } catch (e) { } return null; }

  /* ---------- envio ---------- */
  const pede = async (rota, corpo, cab) => { const ab = new AbortController(), t = setTimeout(() => ab.abort(), 90000); try { const r = await fetch(API + '/conversa/' + rota, { method: 'POST', headers: cab || { 'content-type': 'application/json' }, body: cab ? corpo : JSON.stringify(corpo), signal: ab.signal }); return { st: r.status, j: await r.json().catch(() => ({})) }; } finally { clearTimeout(t); } };
  const falta = () => E.msgs.filter(m => m.st !== 'ok' && m.st !== 'nao');
  let volta = 0;
  async function sobe() {
    if (subindo || !E) return; subindo = true; clearTimeout(volta); sit();
    try {
      for (let m; (m = falta()[0]);) {
        if (DEMO) { await new Promise(r => setTimeout(r, 350)); m.st = 'ok'; marca(m); continue; }
        let r;
        if (m.t === 'texto') r = await pede('texto', { c: COD, n: m.n, id: m.id, p: m.p, x: m.x });
        else { const b = await pegaArq(m.id); if (!b) { m.st = 'nao'; m.mot = 'O arquivo se perdeu. Mande de novo.'; salva(); marca(m); continue; } r = await pede('arquivo', b, { 'content-type': b.type.split(';')[0], 'x-conversa': [COD, m.n, m.id, m.p].join('.') }); }
        if (r.st === 409) { if (E.prox >= 150) { m.st = 'nao'; m.mot = 'A conversa encheu. Fale com a HR Smart.'; } else m.n = E.prox++; salva(); marca(m); continue; }
        if (r.st === 200) { m.st = 'ok'; }
        else if (r.st === 404) { semLink = true; avisa('Este link não vale mais. Peça outro para a HR Smart.'); throw 0; }
        else if ([400, 413, 415].includes(r.st)) { m.st = 'nao'; m.mot = r.st === 413 ? 'Grande demais. Mande em partes.' : 'Este arquivo não foi aceito.'; }
        else throw 0;
        salva(); marca(m);
      }
      if (E.fim === 'indo' && !falta().length) { if (!DEMO) { const r = await pede('fim', { c: COD, aceite: E.aceite, dono: textoDe('dono').slice(0, 60), empresa: textoDe('empresa').slice(0, 60) }); if (r.st !== 200) throw 0; } E.fim = 'ok'; salva(); fala('Recebi tudo, ' + primeiro() + '. Agora é com a gente. Se lembrar de mais alguma coisa, é só mandar aqui.'); pe(); }
    } catch (e) { if (!semLink) volta = setTimeout(sobe, 8000); }
    subindo = false; sit();
  }
  addEventListener('online', sobe); addEventListener('offline', sit); document.addEventListener('visibilitychange', () => { if (!document.hidden) sobe(); });
  addEventListener('beforeunload', e => { if (E && !DEMO && falta().length) e.preventDefault(); });
  function sit() { if (!E) return; const n = falta().length; $('#sit').textContent = semLink ? 'Este link não vale mais' : !navigator.onLine && n ? n + (n > 1 ? ' guardadas, enviam quando a internet voltar' : ' guardada, envia quando a internet voltar') : n ? 'Enviando…' : E.fim === 'ok' ? 'Tudo recebido' : DEMO ? 'Exemplo: nada é enviado' : E.msgs.length ? 'Recebido' : 'Texto, foto ou áudio'; }

  /* ---------- conversa ---------- */
  const primeiro = () => E.nome.split(' ')[0], respondida = k => E.msgs.some(m => m.p === k && m.st !== 'nao'), atual = () => R[Math.max(0, R.findIndex(r => r.k === E.k))], onde = () => R.indexOf(atual());
  const perto = () => { const c = $('#chat'); c.scrollTo({ top: c.scrollHeight, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); };
  function balao(x, novo) {
    const d = document.createElement('div'); d.className = 'm ' + (x.hr ? 'hr' : 'eu') + (novo ? ' novo' : '') + (x.k ? ' perg' : '') + (x.t === 'foto' ? ' foto' : x.t === 'audio' ? ' aud' : ''); if (x.id) d.id = 'm' + x.id;
    if (x.hr) d.innerHTML = (x.k ? `<b>${esc((R.find(r => r.k === x.k) || {}).q || '')}</b>` : '') + `<p>${esc(x.x)}</p>`;
    else {
      d.innerHTML = (x.t === 'texto' ? `<p>${esc(x.x)}</p>` : x.t === 'foto' ? '<button type="button" aria-label="Ver a foto grande"><img alt="Foto enviada"></button>' : x.t === 'pdf' ? `<div class="som">${IC.pdf}<b>${esc(x.nome || 'PDF')}</b></div>` : `<div class="som"><button type="button" aria-label="Ouvir o áudio">${IC.toca}</button><span class="tr"><i></i></span><b>${mm(x.dur || 0)}</b></div>`) + `<div class="h"></div>`;
      if (x.t === 'foto') pegaArq(x.id).then(b => { const i = d.querySelector('img'); if (!b) { i.remove(); return; } i.onload = () => { if (novo) perto(); }; i.src = URL.createObjectURL(b); d.querySelector('button').onclick = () => { const j = $('#jan'); j.className = 'ver'; j.innerHTML = `<img src="${i.src}" alt="Foto enviada"><button class="ib" aria-label="Fechar">${IC.x}</button>`; j.querySelector('button').onclick = () => j.close(); j.showModal(); }; });
      if (x.t === 'audio') { let a; const bt = d.querySelector('.som button'); bt.onclick = async () => { if (!a) { const b = await pegaArq(x.id); if (!b) return avisa('Este áudio já foi enviado e não está mais neste aparelho.'); a = new Audio(URL.createObjectURL(b)); a.ontimeupdate = () => { d.querySelector('.tr i').style.width = Math.min(100, a.currentTime / (x.dur || 1) * 100) + '%'; }; a.onpause = a.onended = () => { bt.innerHTML = IC.toca; bt.setAttribute('aria-label', 'Ouvir o áudio'); }; a.onplay = () => { bt.innerHTML = IC.para; bt.setAttribute('aria-label', 'Pausar'); }; } a.paused ? a.play().catch(() => avisa('Este celular não conseguiu tocar o áudio.')) : a.pause(); }; }
    }
    return d;
  }
  function marca(m) {
    const h = document.querySelector('#m' + m.id + ' .h'); if (!h) return;
    h.innerHTML = m.st === 'nao' ? `<span>${esc(m.mot || 'Não foi')}</span>` : `<span>${hora(m.em)}</span><span role="img" aria-label="${m.st === 'ok' ? 'Recebido' : 'Esperando enviar'}">${m.st === 'ok' ? IC.ok : IC.hora}</span>`; sit();
  }
  const poe = (x, novo) => { $('#chat').append(balao(x, novo)); if (!x.hr) marca(x); if (novo) perto(); };
  let fila = Promise.resolve();
  function fala(x, k) {
    const o = { hr: 1, x, ...(k ? { k } : {}) }; E.hist.push(o); salva();
    fila = fila.then(async () => { const d = document.createElement('div'); d.className = 'm hr digita'; d.innerHTML = '<i></i><i></i><i></i>'; $('#chat').append(d); perto(); await new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 480)); d.remove(); poe(o, true); });
    return fila;
  }
  function manda(o) {
    if (E.prox >= 150) return avisa('A conversa está cheia. Fale com a HR Smart.');
    const m = { n: E.prox++, id: o.id || novoId(), p: E.fim ? 'mais' : atual().k, em: Date.now(), st: 'fila', ...o }; E.msgs.push(m); E.hist.push({ eu: m.id }); salva(); poe(m, true); pe(); sobe();
    const a = atual(); if (E.fim || E.revisa || !a.um || m.t !== 'texto' || m.p !== a.k) return;
    if (a.k === 'dono' && !/\S\s+\S/.test(textoDe('dono')) && !E.sobre) { E.sobre = 1; salva(); fala('E o sobrenome?'); } else setTimeout(proxima, 250);
  }
  const textoDe = k => E.msgs.filter(m => m.p === k && m.t === 'texto').map(m => m.x).join(' ');
  function vaiPara(i) { E.k = R[i].k; salva(); fala(R[i].t, R[i].k).then(pe); pe(); }
  function proxima() {
    const resto = R.map((r, i) => i).filter(i => !respondida(R[i].k) && !E.vistas.includes(R[i].k)); if (!E.vistas.includes(atual().k)) E.vistas.push(atual().k);
    const p = resto.filter(i => i !== onde()), i = p.find(i => i > onde()) ?? p[0]; if (i != null) return vaiPara(i); E.revisa = 1; salva(); pe(); lista(true);
  }
  function termina() { E.fim = 'indo'; salva(); $('#jan').close(); pe(); if (!navigator.onLine) avisa('Sem internet. Deixe a página aberta que eu envio quando voltar.'); sobe(); }

  /* ---------- rodapé e lista ---------- */
  function pe() {
    const fez = R.filter(r => respondida(r.k)).length; $('#conta').textContent = fez + ' de ' + R.length; $('#prog').style.width = fez / R.length * 100 + '%'; $('#btLista').hidden = E.fim === 'ok';
    const c = $('#chips'), a = atual(), r = respondida(a.k), b = (t, f, cls = '') => { const x = document.createElement('button'); x.type = 'button'; x.className = 'bt ' + cls; x.textContent = t; x.onclick = f; c.append(x); }; c.textContent = ''; c.hidden = !!E.fim; if (E.fim) return sit();
    if (E.revisa) { b('Conferir e enviar', () => lista(true), 'forte'); return sit(); }
    if (r) b('Pronto, próxima', proxima, 'forte'); else { (a.r || []).forEach(t => b(t, () => { manda({ t: 'texto', x: t }); if (!a.um) setTimeout(proxima, 250); })); b('Pular', proxima); }
    c.scrollLeft = 0; sit();
  }
  function lista(fim) {
    const j = $('#jan'), nao = R.filter(r => !respondida(r.k)).length; j.className = 'vj-janela';
    j.innerHTML = `<h2>${fim ? nao ? 'Quase lá' : 'Tudo respondido' : 'Perguntas'}</h2><p>${fim ? nao ? 'Faltou responder o que está marcado. Toque para voltar nele, ou envie assim mesmo.' : 'Toque numa pergunta se quiser completar, ou envie.' : 'Toque para ir direto a uma pergunta.'}</p>${R.map((r, i) => `<button type="button" class="li" data-i="${i}"><span>${esc(r.q)}</span>${respondida(r.k) ? '<small class="ok">Respondida</small>' : '<small>Falta</small>'}</button>`).join('')}${E.msgs.length ? '<button type="button" class="bt forte cheio" data-fim>Finalizar e avisar a HR Smart</button>' : ''}<button type="button" class="bt cheio" data-x>Voltar para a conversa</button>`;
    j.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { j.close(); vaiPara(+b.dataset.i); }); j.querySelector('[data-x]').onclick = () => j.close(); const f = j.querySelector('[data-fim]'); if (f) f.onclick = termina; if (!j.open) j.showModal(); j.scrollTop = 0;
  }
  $('#btLista').onclick = () => lista(!!E.revisa);
  $('#jan').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.close(); });

  /* ---------- texto, foto e áudio ---------- */
  const tx = $('#tx'), vai = $('#btVai'), bot = () => { const t = tx.value.trim(); vai.innerHTML = t ? IC.vai : IC.mic; vai.setAttribute('aria-label', t ? 'Enviar' : 'Gravar áudio'); tx.style.height = 'auto'; tx.style.height = Math.min(132, tx.scrollHeight) + 'px'; };
  tx.oninput = () => { bot(); if (E) { E.rasc = tx.value; salva(); } };
  tx.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); envia(); } };
  function envia() { const t = tx.value.trim(); if (!t) return; if (/(?:\d[ .-]?){13,19}/.test(t) && !/https?:/.test(t)) return avisa('Parece número de cartão. Por segurança, não mande por aqui.'); tx.value = ''; E.rasc = ''; bot(); manda({ t: 'texto', x: t }); }
  vai.onclick = () => tx.value.trim() ? envia() : grava(); $('#escreve').onsubmit = e => { e.preventDefault(); envia(); };
  // três entradas separadas: pedindo foto e PDF juntos, o Android esconde a galeria
  $('#btClipe').onclick = () => {
    const j = $('#jan'), o = [['arq', 'Galeria', 'Escolha uma ou várias fotos', '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.500" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.600"/><path d="M4 17l5-4 3.500 2.500L16 12l4.500 4"/></svg>'], ['arqC', 'Câmera', 'Tire uma foto agora', $('#btClipe').innerHTML], ['arqP', 'PDF', 'Cardápio ou tabela em arquivo', IC.pdf]]; j.className = 'vj-janela';
    j.innerHTML = '<h2>Mandar</h2>' + o.map(x => `<button type="button" class="li op" data-de="${x[0]}">${x[3]}<span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('') + '<button type="button" class="bt cheio" data-x>Cancelar</button>';
    j.querySelectorAll('[data-de]').forEach(b => b.onclick = () => { j.close(); $('#' + b.dataset.de).click(); }); j.querySelector('[data-x]').onclick = () => j.close(); j.showModal();
  };
  async function reduz(f) {
    const u = URL.createObjectURL(f); try { const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 2000 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height);
      for (const q of [.84, .7, .5]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < 2.4e6) return b; } return null; } finally { URL.revokeObjectURL(u); }
  }
  $('#arq').onchange = $('#arqC').onchange = $('#arqP').onchange = async e => {
    const l = [...e.target.files].slice(0, 20); e.target.value = '';
    for (const f of l) { const id = novoId(); try {
      if (f.type === 'application/pdf') { if (f.size > 1e7) { avisa('PDF com mais de 10 MB. Mande fotos das páginas.'); continue; } await guardaArq(id, new Blob([f], { type: f.type })); manda({ id, t: 'pdf', nome: f.name.slice(0, 60) }); continue; }
      const b = await reduz(f); if (!b) throw 0; await guardaArq(id, b); manda({ id, t: 'foto' });
    } catch (x) { avisa('Não consegui abrir esta foto. Tente outra ou mande um print dela.'); } }
  };
  let g = null;
  async function grava() {
    if (g) return; if (!navigator.mediaDevices || !window.MediaRecorder) return avisa('Este navegador não grava áudio. Abra o link no Chrome ou no Safari.'); g = {};
    try { g.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { g = null; return avisa(e.name === 'NotAllowedError' ? 'O microfone está bloqueado. Libere nas permissões do navegador, ou responda por texto.' : 'Não encontrei o microfone. Responda por texto ou foto.'); }
    const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)) || ''; const r = g.r = new MediaRecorder(g.st, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 32000 }), p = []; g.ini = Date.now(); r.ondataavailable = e => e.data.size && p.push(e.data);
    r.onstop = async () => { const G = g, dur = (Date.now() - G.ini) / 1000; g = null; G.st.getTracks().forEach(t => t.stop()); clearInterval(G.t); G.ctx && G.ctx.close().catch(() => { }); $('#grava').hidden = true; $('#escreve').hidden = false; if (!G.ok) return; if (dur < 1 || !p.length) return avisa('Áudio muito curto. Toque no microfone, fale e depois envie.');
      const id = novoId(), b = new Blob(p, { type: (r.mimeType || p[0].type || 'audio/mp4').split(';')[0] }); await guardaArq(id, b); manda({ id, t: 'audio', dur: Math.round(dur) }); };
    r.onerror = () => { avisa('A gravação parou. Tente de novo.'); if (r.state !== 'inactive') r.stop(); };
    let an, bf; try { g.ctx = new (window.AudioContext || window.webkitAudioContext)(); g.ctx.resume && g.ctx.resume().catch(() => { });   // no iPhone nasce parado
      an = g.ctx.createAnalyser(); an.fftSize = 256; g.ctx.createMediaStreamSource(g.st).connect(an); bf = new Uint8Array(an.fftSize); } catch (e) { }
    $('#escreve').hidden = true; $('#grava').hidden = false; $('#gB').textContent = ''; $('#gT').textContent = '0:00'; r.start(1000);
    g.t = setInterval(() => { const s = (Date.now() - g.ini) / 1000; $('#gT').textContent = mm(s); if (an) { an.getByteTimeDomainData(bf); let v = 0; for (const x of bf) v = Math.max(v, Math.abs(x - 128)); const i = document.createElement('i'); i.style.height = Math.max(3, Math.min(26, v / 2.2)) + 'px'; const B = $('#gB'); B.append(i); if (B.children.length > 90) B.firstChild.remove(); } if (s >= 300) { avisa('Enviei os primeiros 5 minutos. Pode gravar outro.'); acaba(true); } }, 120);
  }
  const acaba = ok => { if (!g || !g.r || g.r.state === 'inactive') return; g.ok = ok; g.r.stop(); }; $('#gX').onclick = () => acaba(false); $('#gOk').onclick = () => acaba(true);

  // iPhone: o teclado cobre a página em vez de encolher. A conversa passa a ter o tamanho da parte visível
  const vv = window.visualViewport; if (vv) { const aj = () => { if (vv.scale > 1.01) return; const c = $('#chat'), fim = c.scrollHeight - c.scrollTop - c.clientHeight < 80, tec = innerHeight - vv.height > 120; document.body.style.height = tec ? vv.height + 'px' : ''; document.body.classList.toggle('tec', tec); if (tec) scrollTo(0, 0); if (fim) c.scrollTop = 1e9; }; vv.addEventListener('resize', aj); vv.addEventListener('scroll', () => { if (document.body.classList.contains('tec')) scrollTo(0, 0); }); }

  /* ---------- entrada ---------- */
  const LEI = `<h2>Privacidade</h2><p>Atualizada em 26/12/2026.</p><h3>Quem recebe</h3><p>A HR Smart, de Pilão Arcado, Bahia. Só a HR Smart abre o que você manda.</p><h3>O que é guardado</h3><p>Suas respostas, fotos, PDFs e áudios, com data e hora. O áudio pode virar texto, e as fotos do cardápio e as respostas podem ser lidas por computador para preencher o sistema.</p><h3>Para quê</h3><p>Só para montar e configurar o seu sistema. Nada é vendido nem usado em propaganda. Uma foto sua só vai para o seu site ou cardápio com o seu ok.</p><h3>Por quanto tempo</h3><p>A conversa fica nos servidores da Cloudflare e se apaga sozinha em até 180 dias. Seu nome, contato e respostas escritas ficam na sua ficha de cliente (Google Firebase) enquanto durar o teste ou o contrato. Uma cópia fica neste aparelho para você continuar depois.</p><h3>Seus direitos</h3><p>Para ver, corrigir ou apagar antes, fale com a HR Smart no WhatsApp em que recebeu o link.</p><h3>Não mande</h3><p>Senhas, códigos, número de cartão, documentos, nem fotos de outras pessoas sem autorização.</p><button type="button" class="bt cheio" data-x>Entendi</button>`;
  const capa = h => { $('#chat').innerHTML = `<section class="capa"><img src="../kit/marca/hr-marca-192.png" alt="HR Smart" width="64" height="64">${h}</section>`; };
  function abre() {
    R = HRRoteiro.de(E.ramo); if (!E.k) E.k = (E.hist.filter(h => h.k).pop() || {}).k || '';   // conversa começada antes das perguntas novas continua onde estava
    $('#topo').hidden = $('#pe').hidden = false; $('#chat').textContent = ''; const porId = new Map(E.msgs.map(m => [m.id, m])); E.hist.forEach(h => { const x = h.eu ? porId.get(h.eu) : h; if (x) poe(x, false); });
    tx.value = E.rasc || ''; bot(); if (!E.hist.length) { fala(`Oi, ${primeiro()}! Aqui é da HR Smart. Vou fazer ${R.length} perguntas para montar o seu sistema.`); fala('Responda do seu jeito: texto, foto ou áudio. Pode mandar várias coisas em cada pergunta, parar e voltar depois.'); vaiPara(0); } else { pe(); requestAnimationFrame(() => { $('#chat').scrollTop = 1e9; }); }
    sobe();
  }
  // link de indicação: o amigo diz o nome e o tipo de negócio, e a conversa dele começa
  async function indicado(i) {
    let ja = ''; try { ja = localStorage.getItem('hr_ind_' + i) || ''; } catch (e) { } if (/^[a-z2-7]{20}$/.test(ja)) return location.replace('#' + ja);
    capa('<h1>Abrindo…</h1>'); let r; try { r = await pede('indicado', { i }); } catch (e) { r = { st: 0 }; }
    if (r.st === 404) return capa('<h1>Este link não vale mais</h1><p>Peça um novo para quem indicou.</p>'); if (r.st !== 200) { capa('<h1>Sem conexão</h1><p>Confira a internet e tente de novo.</p><button type="button" class="bt forte cheio">Tentar de novo</button>'); $('.capa button').onclick = () => indicado(i); return; }
    capa(`<h1>${esc(r.j.de)} indicou a HR Smart para você</h1><p>Fazemos o sistema do seu negócio: site, vendas e agenda no celular. Conte quem você é e peça o seu teste grátis.</p><form class="ind"><label><span>Seu nome</span><input name="nome" maxlength="60" autocomplete="name"></label><label><span>Tipo de negócio</span><select name="ramo">${HRRoteiro.tipos.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label><button class="bt forte cheio">Continuar</button></form>`);
    $('.ind').onsubmit = async e => { e.preventDefault(); const f = e.target, nome = f.nome.value.trim(), b = f.querySelector('button'); if (nome.length < 2) { avisa('Escreva o seu nome.'); return f.nome.focus(); } b.disabled = true; b.textContent = 'Abrindo…';
      try { const x = await pede('indicado', { i, nome, ramo: f.ramo.value }); if (x.st !== 200) throw new Error(x.st === 429 ? x.j.erro : ''); try { localStorage.setItem('hr_ind_' + i, x.j.c); } catch (z) { } location.replace('#' + x.j.c); } catch (z) { b.disabled = false; b.textContent = 'Continuar'; avisa(z.message && /amanhã/.test(z.message) ? z.message : 'Não deu certo. Confira a internet e tente de novo.'); } };
  }
  async function entra() {
    const I = /^i-([a-z2-7]{10})$/.exec(COD); if (I) return indicado(I[1]);
    if (!DEMO && !/^[a-z2-7]{20}$/.test(COD)) return capa('<h1>Abra pelo link que você recebeu</h1><p>Esta página abre com o link que a HR Smart mandou no seu WhatsApp. Toque nele de novo, ou peça outro.</p>');
    try { E = DEMO ? null : JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { E = null; } if (E && E.aceite) return abre();
    let f; if (DEMO) f = { nome: 'Cliente Exemplo', ramo: COD.slice(5) || 'bar' }; else { capa('<h1>Abrindo…</h1>'); try { const r = await pede('info', { c: COD }); if (r.st === 404) return capa('<h1>Este link não vale mais</h1><p>Peça um novo para a HR Smart no WhatsApp.</p>'); if (r.st !== 200) throw 0; f = r.j; } catch (e) { capa('<h1>Sem conexão</h1><p>Confira a internet e tente de novo.</p><button type="button" class="bt forte cheio">Tentar de novo</button>'); $('.capa button').onclick = entra; return; } }
    capa(`<h1>Vamos montar o seu sistema, ${esc(f.nome.split(' ')[0])}</h1><p>É uma conversa. Você responde com texto, foto ou áudio, e tudo chega direto para a HR Smart.</p><label class="aceite"><input type="checkbox" id="ac"><span>Li e aceito a <a href="#" id="lei">política de privacidade</a>. Não vou mandar senha nem número de cartão.</span></label><button type="button" class="bt forte cheio" id="come">Começar</button>`);
    $('#lei').onclick = e => { e.preventDefault(); const j = $('#jan'); j.className = 'vj-janela'; j.innerHTML = LEI; j.querySelector('[data-x]').onclick = () => j.close(); j.showModal(); j.scrollTop = 0; };
    $('#come').onclick = () => { if (!$('#ac').checked) { avisa('Marque que aceita a política de privacidade para começar.'); return $('#ac').focus(); } E = { nome: f.nome, ramo: f.ramo, aceite: Date.now(), k: '', prox: 0, msgs: [], hist: [], vistas: [], fim: f.fim ? 'ok' : '' }; salva(); abre(); };
  }
  addEventListener('hashchange', () => location.reload()); entra();
})();
