// Visita ao cliente (pedido do Hangel, 29/12/2026): na loja ele fala, escreve, tira foto ou cola print; o Sexta-feira guarda por cliente
// e, quando ele pede o relatório, monta texto numerado + imagens com legenda e abre o "Compartilhar" para mandar ao Claude.
// Guarda primeiro neste aparelho (IndexedDB hrsm-visita, funciona sem internet). O texto vai também para /hrsm/config.visitas; as fotos ficam só no aparelho em que foram tiradas.
import { esc, novoId } from '../../barbearia/js/core.js?v=72';
const DIA = 864e5, MAX = 9;   // o Android aceita até 10 arquivos por vez no Compartilhar
const PROIBIDO = /\b(senha|pin|cvv|cpf|token)\b.{0,30}?\b(?=[^\s]*\d)[^\s]{4,}/i;
// clientes com material pronto: o que abrir na frente dele e o que perguntar
const B = 'https://hrsmart.app.br/';
const KITS = [{ re: /bar[aã]o/i, bid: 'barao', nome: 'Barão Chopp Bar', sis: 'Pedido Certo · bar', pasta: 'pedidocerto/ (loja barao)', links: [['Apresentar com a noite de exemplo', B + 'barao-treino/dono', 1], ['Abrir o sistema dele', B + 'barao/dono'], ['Ver o cardápio do cliente', B + 'barao']], ensaio: 'barao', exemplo: 'barao-treino',
  perg: ['Quantas mesas o bar tem?', 'Nomes dos garçons e de quem fica no caixa', 'Pedidos da cozinha na TV ou na impressora?', 'Marca da maquininha e as taxas dela', 'Contas do mês: aluguel, luz, fornecedor, banda', 'Como cada um da equipe recebe?', 'Tamanhos do caldo e sabores das latas', 'Quantas doses saem de cada garrafa?', 'Preço combinado e dia do vencimento'] }];
const PERG = ['O que mais toma tempo no dia a dia?', 'O que ele sentiu falta no sistema?', 'Quem vai usar, e em qual aparelho?'];
const PASTA = [[/unha|sobrancelha|est[uú]dio/i, 'unhas/'], [/barbear/i, 'barbearia/'], [/padaria|mercad/i, 'mercadinho/'], [/pedido certo|bar\b|lanch|restaur/i, 'pedidocerto/'], [/celular|iphone/i, 'celulares/'], [/marmor/i, 'marmoraria/'], [/ateli/i, 'atelie/'], [/provedor|internet/i, 'provedor/']];

export function visitas({ S, DB, demo, sem, quemE, addMsg, toast, render, I }) {
  let notas = [], bd = null, urls = {}, pronto = null; const V = { rasc: '', fotos: [] }, demoF = {};
  const le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, poe = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { } }, P = demo() ? 'hr_visita_ex' : 'hr_visita';
  const atual = () => le(P), kit = v => v && KITS.find(k => k.bid === v.bid || k.re.test(v.nome)) || null, perguntas = v => kit(v)?.perg || PERG;
  /* ---- aparelho ---- */
  const abre = () => bd || (bd = new Promise((ok, ruim) => { const r = indexedDB.open(demo() ? 'hrsm-visita-exemplo' : 'hrsm-visita', 1); r.onupgradeneeded = () => { r.result.createObjectStore('notas', { keyPath: 'id' }); r.result.createObjectStore('fotos', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => { bd = null; ruim(r.error); }; }));
  const tx = async (l, modo, f) => { const b = await abre(); return new Promise((ok, ruim) => { const t = b.transaction(l, modo); let x; try { x = f(t); } catch (e) { return ruim(e); } t.oncomplete = () => ok(x && 'result' in x ? x.result : x); t.onerror = t.onabort = () => ruim(t.error); }); };
  const carrega = () => pronto || (pronto = tx(['notas'], 'readonly', t => t.objectStore('notas').getAll()).then(l => { notas = (l || []).sort((a, b) => a.em - b.em); navigator.storage?.persist?.().catch(() => { }); }).catch(e => { console.warn('visita', e); pronto = null; }));
  /* ---- nuvem: só o texto ---- */
  const nuvem = (id, n) => { if (demo() || !navigator.onLine || !S.prontosCfg) return; const d = n ? { cli: n.cli, em: n.em, texto: n.texto, q: n.q || '', nf: n.fotos.length, env: n.env || 0 } : null;
    DB.set('/hrsm', 'config', { visitas: { [id]: d } }, true).then(async () => { if (!n) return; n.sinc = 1; await tx(['notas'], 'readwrite', t => t.objectStore('notas').put(n)); }).catch(e => console.warn('visita nuvem', e.code || e.message)); };
  function chegou() {   // o config da nuvem chegou ou mudou
    S.prontosCfg = 1; carrega().then(() => { const c = S.cfg.visitas || {}; let mudou = 0;
      for (const [id, d] of Object.entries(c)) { const i = notas.findIndex(n => n.id === id); if (!d) { if (i >= 0 && notas[i].sinc) { tira(notas[i], true); mudou = 1; } } else if (i < 0) { notas.push({ id, ...d, fotos: [], fora: d.nf, sinc: 1 }); mudou = 1; } else if ((d.env || 0) > (notas[i].env || 0)) { notas[i].env = d.env; mudou = 1; } else if (d.env && now() - d.env > 60 * DIA) nuvem(id, null); }
      notas.filter(n => !n.sinc).forEach(n => nuvem(n.id, n)); if (mudou) { notas.sort((a, b) => a.em - b.em); pinta(); } });
  }
  addEventListener('online', () => notas.filter(n => !n.sinc).forEach(n => nuvem(n.id, n)));
  const now = () => Date.now(), pinta = () => { if (S.view === 'visita' && !digitando()) render(); }, digitando = () => /^(TEXTAREA|INPUT)$/.test(document.activeElement?.tagName || '') && !!document.activeElement.closest('.vis');
  async function grava(n) { n.sinc = 0; if (!n.fora) await tx(['notas'], 'readwrite', t => t.objectStore('notas').put(n)); nuvem(n.id, n); }
  async function tira(n, daNuvem) { notas = notas.filter(x => x !== n); await tx(['notas', 'fotos'], 'readwrite', t => { t.objectStore('notas').delete(n.id); n.fotos.forEach(f => t.objectStore('fotos').delete(f)); }); if (!daNuvem) nuvem(n.id, null); }
  /* ---- fotos ---- */
  async function reduz(arq) {
    const u = URL.createObjectURL(arq); try { const im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return await new Promise((ok, r) => c.toBlob(b => b ? ok(b) : r(new Error('foto')), 'image/jpeg', .84)); } finally { URL.revokeObjectURL(u); }
  }
  async function poeFotos(l) {
    const im = [...l].filter(f => /^image\//.test(f.type)); if (!im.length) return toast('Escolha uma foto ou um print', 'erro'); let ruim = 0;
    for (const f of im.slice(0, 12)) try { const b = await reduz(f), id = 'f' + novoId(); V.fotos.push({ id, b, u: URL.createObjectURL(b) }); } catch { ruim++; }
    if (ruim) toast('Uma das fotos não abriu. Tente de novo', 'erro'); S.view = 'visita'; render(); document.querySelector('.vis-nova')?.scrollIntoView({ block: 'center' });
  }
  const blobDe = id => tx(['fotos'], 'readonly', t => t.objectStore('fotos').get(id)).then(x => x?.b);
  const thumbs = () => document.querySelectorAll('.vis img[data-f]:not([src])').forEach(async i => { const id = i.dataset.f; try { if (!urls[id]) { const b = await blobDe(id); if (!b) throw 0; urls[id] = URL.createObjectURL(b); } i.src = urls[id]; } catch { i.alt = 'Não abriu'; } });
  document.addEventListener('input', e => { if (e.target.id === 'vsT') V.rasc = e.target.value; });
  /* ---- anotar ---- */
  async function anota(texto, o = {}) {
    const v = o.cli || atual(); if (!v) return null; await carrega(); texto = String(texto || '').trim();
    if (PROIBIDO.test(texto)) return { erro: 'Senha, PIN e documento eu não guardo. O cliente digita direto no sistema.' };
    const n = { id: 'v' + novoId(), cli: { id: v.id, nome: v.nome, bid: v.bid || '', sis: v.sis || '' }, em: now(), texto: texto.slice(0, 1500), q: o.q || '', fotos: (o.fotos || []).map(f => f.id) };
    if (o.fotos?.length) await tx(['fotos'], 'readwrite', t => { o.fotos.forEach(f => t.objectStore('fotos').put({ id: f.id, b: f.b })); }); for (const f of o.fotos || []) urls[f.id] = f.u;
    notas.push(n); await grava(n); return n;
  }
  // o mesmo cliente escolhido na lista, digitado à mão ou cadastrado depois: mesmo código ou mesmo nome
  const nomeK = s => sem(s).replace(/[^a-z0-9]+/g, ''), mesmo = (a, b) => a.id === b.id || !!a.bid && a.bid === b.bid || nomeK(a.nome) === nomeK(b.nome);
  const doCli = (v, env) => notas.filter(n => mesmo(n.cli, v) && !!n.env === !!env), abertos = () => { const m = []; notas.filter(n => !n.env).forEach(n => { let x = m.find(y => mesmo(y, n.cli)); if (!x) m.push(x = { ...n.cli, n: 0, f: 0 }); x.n++; x.f += n.fotos.length; }); return m; };
  function comeca(c) { const v = { id: c.id, nome: c.empresa || c.nome, bid: c.bid || '', sis: c.sistema || c.sis || '', desde: now() }; const k = kit(v); if (k && !v.bid) v.bid = k.bid; poe(P, v); return v; }
  const comKits = l => [...KITS.filter(k => l.length && !l.some(c => c.bid === k.bid || k.re.test(c.nome))).map(k => ({ id: 'x-' + k.bid, nome: k.nome, bid: k.bid, sis: k.sis })), ...l], clientes = () => comKits(lista());
  const lista = () => { const l = S.clientes.filter(c => c.status !== 'cancelado' && c.status !== 'inativo').map(c => ({ id: c.id, nome: c.empresa, bid: c.bid || '', sis: c.sistema || '' })); if (l.length) { if (!demo()) poe('hr_visita_cli', l); return l; } return le('hr_visita_cli') || []; };
  /* ---- relatório ---- */
  function texto(v) {
    const l = doCli(v), k = kit(v), m = l.filter(n => !n.q), r = l.filter(n => n.q), pasta = k?.pasta || PASTA.find(([re]) => re.test(v.sis || ''))?.[1]; let f = 0; const num = n => { const a = n.fotos.map(() => ++f); return a.length ? ` [${a.length > 1 ? 'fotos' : 'foto'} ${a.join(', ')}]` : ''; }, dt = new Date().toLocaleDateString('pt-BR');
    const falta = perguntas(v).filter(q => !l.some(n => n.q === q)), fora = l.reduce((a, n) => a + (n.fora || 0), 0);
    return [`Relatório da visita · ${v.nome} · ${dt}`, `Sistema: ${v.sis || 'não informado'}${v.bid ? ` (código ${v.bid})` : ''}${pasta ? `, pasta ${pasta} do repositório hrsmart` : ''}`, '',
      ...(m.length ? ['MELHORIAS E PROBLEMAS (faça nesta ordem):', ...m.map((n, i) => `${i + 1}. ${n.texto || 'Veja a foto'}${num(n)}`), ''] : []), ...(r.length ? ['RESPOSTAS DO CLIENTE:', ...r.map(n => `• ${n.q} ${n.texto}${num(n)}`), ''] : []), ...(falta.length ? ['AINDA FALTA PERGUNTAR:', ...falta.map(q => `• ${q}`), ''] : []), ...(fora ? [`Atenção: ${fora} ${fora > 1 ? 'fotos ficaram' : 'foto ficou'} em outro aparelho.`, ''] : []),
      'O número da foto está escrito embaixo de cada imagem. Faça tudo, me mostre os prints e diga o que ficou pendente.'].join('\n');
  }
  async function imagens(v) {
    const F = '"Manrope",system-ui,sans-serif', W = 1080, l = [], ls = doCli(v); let f = 0; for (const n of [...ls.filter(n => !n.q), ...ls.filter(n => n.q)]) for (const id of n.fotos) { const b = await blobDe(id); f++; if (b) l.push({ b, n: f, t: (n.q ? n.q + ' ' : '') + (n.texto || 'Sem legenda') }); }
    const por = Math.ceil(l.length / MAX) || 1, out = [];
    for (let i = 0; i < l.length; i += por) {
      const g0 = document.createElement('canvas').getContext('2d'), ps = []; g0.font = `600 36px ${F}`;
      for (const x of l.slice(i, i + por)) { const im = await createImageBitmap(x.b), k = Math.min(W / im.width, 1500 / im.height), li = []; let a = ''; x.t.split(/\s+/).forEach(p => { if (a && g0.measureText(a + ' ' + p).width > W - 190) { li.push(a); a = p; } else a = a ? a + ' ' + p : p; }); li.push(a); ps.push({ im, w: im.width * k, h: im.height * k, li: li.slice(0, 8), n: x.n }); }
      const c = document.createElement('canvas'); c.width = W; c.height = Math.round(ps.reduce((a, p) => a + p.h + 84 + p.li.length * 48, 0)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, c.height); let y = 0;
      for (const p of ps) { g.fillStyle = '#ececec'; g.fillRect(0, y, W, p.h); g.drawImage(p.im, (W - p.w) / 2, y, p.w, p.h); y += p.h; g.fillStyle = '#161617'; g.beginPath(); g.arc(80, y + 58, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `800 34px ${F}`; g.textAlign = 'center'; g.fillText(p.n, 80, y + 70); g.textAlign = 'left'; g.fillStyle = '#161617'; g.font = `600 36px ${F}`; p.li.forEach((t, j) => g.fillText(t, 140, y + 70 + j * 48)); y += 84 + p.li.length * 48; }
      out.push(new File([await new Promise(r => c.toBlob(r, 'image/jpeg', .88))], `visita-${sem(v.nome).replace(/[^a-z0-9]+/g, '-')}-${out.length + 1}.jpg`, { type: 'image/jpeg' }));
    }
    return out;
  }
  let feitas = null;   // prontas antes do toque: o Compartilhar só abre logo depois do dedo
  const prepara = v => { const ch = doCli(v).map(n => n.id + n.texto).join('|'); if (feitas?.ch === ch) return feitas.p; feitas = { ch, p: imagens(v).then(l => (feitas.l = l)) }; feitas.p.catch(() => { feitas = null; }); return feitas.p; };
  async function manda(v) {
    const t = texto(v); let copiou = false; try { await navigator.clipboard.writeText(t); copiou = true; } catch { } let l; try { l = feitas?.l && feitas.ch === doCli(v).map(n => n.id + n.texto).join('|') ? feitas.l : await prepara(v); } catch (e) { console.warn(e); return toast('As fotos não abriram. Copie só o texto', 'erro'); }
    const d = { text: t, ...(l.length ? { files: l } : {}) }; V.mandou = v.id;
    if (navigator.canShare?.(d)) { try { await navigator.share(d); toast(copiou ? 'Escolha o Claude. O texto também está copiado' : 'Relatório pronto', 'ok'); } catch (e) { if (e.name === 'AbortError') { V.mandou = ''; return; } baixa(l); toast('Baixei as fotos: cole o texto no Claude e anexe', 'ok'); } }
    else { baixa(l); toast(`${copiou ? 'Texto copiado: cole no Claude' : 'Abra o Claude'}${l.length ? ' e anexe as fotos baixadas' : ''}`, 'ok'); }
    render();
  }
  const baixa = l => l.forEach(f => { const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); });
  /* ---- tela ---- */
  const cam = '<svg viewBox="0 0 24 24"><path d="M4 8h3l1.600-2.500h6.800L17 8h3a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 4 8z"/><circle cx="12" cy="13" r="3.500"/></svg>', gal = '<svg viewBox="0 0 24 24"><rect x="3.500" y="4.500" width="17" height="15" rx="2.500"/><circle cx="9" cy="10" r="1.700"/><path d="M4 17l5-4 3.500 2.700L16 12l4.500 4"/></svg>';
  const hora = t => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '');
  const escolheFoto = `<label class="btn vis-ar">${cam}Tirar foto<input type="file" accept="image/*" capture="environment" data-vis-f></label><label class="btn vis-ar">${gal}Print ou galeria<input type="file" accept="image/*" multiple data-vis-f></label>`;
  const linha = n => `<article class="vis-n"><div class="vis-c">${n.q ? `<small>${esc(n.q)}</small>` : ''}<p>${esc(n.texto || 'Só a foto')}</p><small class="mut">${hora(n.em)}${n.fora ? ` · ${n.fora} foto${n.fora > 1 ? 's' : ''} em outro aparelho` : ''}</small>${n.fotos.length ? `<div class="vis-ft">${n.fotos.map((f, i) => `<button data-act="vsVer" data-id="${f}" aria-label="Ver a foto ${i + 1}"><img data-f="${f}" alt="Foto ${i + 1}"></button>`).join('')}</div>` : ''}</div>${n.env ? '' : `<div class="vis-b"><button class="ib" data-act="vsMuda" data-id="${n.id}" aria-label="Mudar a anotação"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg></button><button class="ib" data-act="vsTira" data-id="${n.id}" aria-label="Apagar a anotação">${I.x}</button></div>`}</article>`;
  function tela() {
    setTimeout(thumbs, 20); const v = atual();
    if (!v) { const ab = abertos(), cs = clientes(); return `<div class="vis"><header class="topo"><div><h1>Visita</h1><p>Em qual cliente você está?</p></div></header>
      ${ab.length ? `<section class="card"><h2>Esperando o relatório</h2>${ab.map(x => `<button class="vis-cl" data-act="vsIr" data-id="${esc(x.id)}"><b>${esc(x.nome)}</b><small>${x.n} ${x.n > 1 ? 'anotações' : 'anotação'}${x.f ? ` · ${x.f} foto${x.f > 1 ? 's' : ''}` : ''}</small></button>`).join('')}</section>` : ''}
      <section class="card"><h2>Seus clientes</h2><div class="vis-g">${cs.map(c => `<button class="vis-cl" data-act="vsIr" data-id="${esc(c.id)}"><b>${esc(c.nome)}</b><small>${esc(c.sis || 'Cliente')}</small></button>`).join('') || '<p class="vz">Carregando os clientes…</p>'}</div>
      <label class="fld"><span>Outra loja</span></label><div class="linha"><input id="vsO" maxlength="50" placeholder="Nome da loja" autocomplete="off"><button class="btn" data-act="vsOutra">Começar</button></div></section></div>`; }
    const l = doCli(v), m = l.filter(n => !n.q), ant = doCli(v, 1), k = kit(v), ps = perguntas(v), falta = ps.filter(q => !l.some(n => n.q === q)), nf = l.reduce((a, n) => a + n.fotos.length, 0); if (l.length) setTimeout(() => prepara(v).catch(() => { }), 300);
    return `<div class="vis"><header class="topo"><div><h1>${esc(v.nome)}</h1><p>${l.length ? `${l.length} ${l.length > 1 ? 'anotações guardadas' : 'anotação guardada'}${nf ? ` · ${nf} foto${nf > 1 ? 's' : ''}` : ''}` : 'Nada anotado ainda'}</p></div><button class="btn sm" data-act="vsTroca">Trocar cliente</button></header>
      ${k ? `<div class="vis-lk">${k.links.map(([t, u, p]) => `<a class="btn ${p ? 'pri' : ''}" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}${k.ensaio ? '<button class="btn vis-en" data-act="vsEnsaio">Ensaio com a equipe</button>' : ''}</div>` : ''}
      <section class="card vis-nova"><h2>${V.q ? esc(V.q) : 'O que melhorar?'}</h2><textarea id="vsT" rows="3" maxlength="1500" placeholder="${V.q ? 'O que ele respondeu' : 'Escreva, cole um print ou use o microfone do teclado'}">${esc(V.rasc)}</textarea>
        ${V.fotos.length ? `<div class="vis-ft">${V.fotos.map((f, i) => `<span><img src="${f.u}" alt="Foto ${i + 1}"><button data-act="vsMenos" data-i="${i}" aria-label="Tirar a foto ${i + 1}">${I.x}</button></span>`).join('')}</div>` : ''}
        <div class="vis-ac">${window.SextaNativo ? '<p class="mut">Para pôr fotos, abra a Sexta-feira pelo sistema da HR Smart.</p>' : escolheFoto}<button class="btn pri" data-act="vsGuarda">${I.check}Guardar</button></div>${V.q ? '<button class="btn sm ghost" data-act="vsLivre">Voltar para as melhorias</button>' : ''}</section>
      ${m.length ? `<section class="card"><h2>Melhorias</h2>${m.map(linha).join('')}</section>` : ''}
      <section class="card"><h2>Perguntar a ele <small class="mut">${ps.length - falta.length} de ${ps.length}</small></h2>${falta.map(q => `<button class="vis-q" data-act="vsPerg" data-q="${esc(q)}">${esc(q)}</button>`).join('')}${l.filter(n => n.q).map(linha).join('')}</section>
      ${l.length ? `<section class="card vis-fim"><button class="btn pri full" data-act="vsManda">${I.send}Mandar o relatório pro Claude</button><button class="btn full" data-act="vsCopia">${I.copy}Copiar só o texto</button>${V.mandou === v.id ? `<div class="vis-ok"><p>Chegou no Claude?</p><button class="btn pri" data-act="vsArq">${I.check}Chegou, pode arquivar</button></div>` : ''}</section>` : ''}
      ${ant.length ? `<details class="card"><summary>Já mandadas (${ant.length})</summary>${ant.slice(-30).reverse().map(linha).join('')}<button class="btn sm" data-act="vsVolta">Trazer a última visita de volta</button></details>` : ''}</div>`;
  }
  const ACT = {
    vsIr: el => { const c = [...clientes(), ...abertos()].find(x => x.id === el.dataset.id); if (c) { limpa(); comeca(c); render(); scrollTo(0, 0); } },
    vsOutra: () => { const t = document.querySelector('#vsO').value.trim(); if (!t) return toast('Escreva o nome da loja', 'erro'); limpa(); comeca([...clientes(), ...abertos()].find(c => nomeK(c.nome) === nomeK(t)) || { id: 'x-' + sem(t).replace(/[^a-z0-9]+/g, '-'), nome: t }); render(); },
    vsTroca: () => { if (V.fotos.length || V.rasc.trim()) return toast('Guarde ou apague a anotação aberta primeiro', 'erro'); limpa(); poe(P, null); render(); scrollTo(0, 0); },
    vsPerg: el => { if (V.rasc.trim() || V.fotos.length) return toast('Guarde a anotação aberta primeiro', 'erro'); V.q = el.dataset.q; render(); const t = document.querySelector('#vsT'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); }, vsLivre: () => { limpa(); render(); },
    vsMenos: el => { const [f] = V.fotos.splice(+el.dataset.i, 1); URL.revokeObjectURL(f.u); render(); },
    vsGuarda: async () => {
      if (!V.rasc.trim() && !V.fotos.length) return toast('Escreva algo ou ponha uma foto', 'erro'); if (V.indo) return; V.indo = 1;
      try {
        if (V.ed) { const n = notas.find(x => x.id === V.ed); if (PROIBIDO.test(V.rasc)) return toast('Senha, PIN e documento eu não guardo', 'erro'); if (V.fotos.length) await tx(['fotos'], 'readwrite', t => { V.fotos.forEach(f => t.objectStore('fotos').put({ id: f.id, b: f.b })); }); V.fotos.forEach(f => { urls[f.id] = f.u; }); n.texto = V.rasc.trim(); n.fotos = [...n.fotos, ...V.fotos.map(f => f.id)]; await grava(n); }
        else { const r = await anota(V.rasc, { q: V.q, fotos: V.fotos }); if (r?.erro) return toast(r.erro, 'erro'); }
        limpa(); render(); toast('Guardado', 'ok');
      } catch (e) { console.error(e); toast(e?.name === 'QuotaExceededError' ? 'O celular está sem espaço. Mande o relatório e arquive' : 'Não guardou. Tente de novo', 'erro'); } finally { V.indo = 0; }
    },
    vsMuda: el => { if (V.rasc.trim() || V.fotos.length) return toast('Guarde a anotação aberta primeiro', 'erro'); const n = notas.find(x => x.id === el.dataset.id); V.ed = n.id; V.q = n.q; V.rasc = n.texto; render(); const t = document.querySelector('#vsT'); t.scrollIntoView({ block: 'center' }); t.focus({ preventScroll: true }); },
    vsTira: async el => { if (el.dataset.certo !== '1') { el.dataset.certo = '1'; el.classList.add('certo'); el.textContent = 'Apagar?'; setTimeout(() => { if (el.isConnected) { el.dataset.certo = ''; el.classList.remove('certo'); el.innerHTML = I.x; } }, 3000); return; } await tira(notas.find(x => x.id === el.dataset.id)); render(); toast('Apagado', 'ok'); },
    vsVer: async el => { const d = document.createElement('dialog'); d.className = 'vis-ver'; const im = new Image(); im.alt = 'Foto'; im.src = urls[el.dataset.id] || ''; const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Fechar'; b.onclick = () => d.close(); d.onclose = () => d.remove(); d.append(im, b); document.body.append(d); d.showModal(); },
    vsEnsaio: () => ensaio(kit(atual()).ensaio),
    vsManda: () => manda(atual()), vsCopia: async () => { try { await navigator.clipboard.writeText(texto(atual())); toast('Texto copiado', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } },
    vsArq: async () => { const e = now(); for (const n of doCli(atual())) { n.env = e; await grava(n); } V.mandou = ''; render(); toast('Visita arquivada', 'ok'); }, vsVolta: async () => { const a = doCli(atual(), 1), u = Math.max(...a.map(n => n.env)); for (const n of a.filter(n => n.env === u)) { n.env = 0; await grava(n); } render(); toast('Voltou', 'ok'); },
  };
  /* ensaio da equipe: o app da HR Smart entra na loja com o mesmo Gmail e mostra só o comando do ensaio (pedidocerto/ensaio.js) */
  async function ensaio(loja) {
    const v = atual(), k = kit(v), ex = loja === k.exemplo; if (demo()) return toast('No modo de exemplo o ensaio não abre', 'erro'); if (!navigator.onLine) return toast('O ensaio precisa de internet', 'erro');
    let j; try { const r = await fetch(`/${loja}/api/dono`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: await DB.token(), hr: 1 }) }); j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.erro || 'Não consegui entrar na loja'); } catch (e) { return toast(e.message === 'Failed to fetch' ? 'Sem ligação com a loja. Tente de novo' : e.message, 'erro'); }
    const d = document.createElement('dialog'); d.className = 'vis-ens'; d.setAttribute('aria-label', 'Ensaio com a equipe');
    d.innerHTML = `<header><b>Ensaio com a equipe${ex ? ' · loja de exemplo' : ''}</b><button class="ib" data-f aria-label="Fechar">${I.x}</button></header>${j.abra ? `<div class="vis-ab"><h2>A loja ainda não foi aberta</h2><p>${ex ? 'Toque em “Apresentar com a noite de exemplo” uma vez e volte aqui.' : 'Toque em “Abrir o sistema dele”, crie o PIN com o dono e cadastre garçons e mesas. Depois volte aqui.'}</p>${ex ? '' : '<button class="btn pri" data-ex>Ver com a loja de exemplo</button>'}</div>` : `<iframe src="/${loja}/?ensaio" title="Ensaio com a equipe" allow="clipboard-write"></iframe>`}`;
    d.onclick = e => { if (e.target.closest('[data-f]')) d.close(); else if (e.target.closest('[data-ex]')) { d.close(); ensaio(k.exemplo); } }; d.onclose = () => d.remove(); document.body.append(d); d.showModal();
  }
  const limpa = () => { V.rasc = ''; V.fotos = []; V.q = ''; V.ed = ''; };
  document.addEventListener('change', e => { if (e.target.matches?.('[data-vis-f]')) { const l = [...e.target.files]; e.target.value = ''; if (l.length) poeFotos(l); } });
  addEventListener('paste', e => { const l = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type)); if (!l.length) return; e.preventDefault(); poeFotos(l); });
  /* ---- por voz ou texto na conversa: responde na hora, sem IA ---- */
  const cartao = v => { addMsg({ quem: 'sx', html: `<div class="feito"><b class="f-t">${esc(v.nome)}</b><p class="mut">${doCli(v).length} ${doCli(v).length === 1 ? 'anotação' : 'anotações'}</p><div class="conf-b"><button class="btn" data-act="ir" data-v="visita">Ver tudo</button><button class="btn pri" data-act="vsMandaC">Mandar pro Claude</button></div></div>` }); prepara(v).catch(() => { }); };
  ACT.vsMandaC = () => { const v = atual(); return v ? manda(v) : toast('Escolha o cliente em Visita', 'erro'); };
  const acha = nome => { const c = quemE(nome); if (c.cli && c.certo) return c.cli; const k = sem(nome); return [...clientes(), ...abertos()].find(x => k.length > 2 && sem(x.nome).includes(k)) || null; };
  async function guardaFala(tx0, cli) { if (cli) comeca(cli); const v = atual(); if (!v) { return { fala: 'De qual cliente? Diga: anota no Barão, e a melhoria. Ou escolha em Visita.' }; } const r = await anota(tx0); if (r?.erro) return { fala: r.erro }; pinta(); const n = doCli(v).length; return { fala: `Guardei no ${v.nome}. Já são ${n}.`.replace('Já são 1.', 'É a primeira.') }; }
  async function relatorio(nome) { await carrega(); const c = nome && acha(nome); if (c) comeca(c); const v = atual() || (abertos().length === 1 ? comeca(abertos()[0]) : null); if (!v) { S.view = 'visita'; render(); return { fala: 'De qual cliente é o relatório? Toque no nome.' }; } if (!doCli(v).length) return { fala: `Não tem anotação aberta de ${v.nome}.` }; cartao(v); return { fala: `O relatório de ${v.nome} está pronto. Toque em mandar pro Claude.` }; }
  async function frase(t) {
    const n = sem(t).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); let m;
    if (/\brelatorio\b/.test(n) && !/\bmes\b|entrou|receb/.test(n) && (m = n.match(/relatorio(?: (?:da visita|das melhorias|das anotacoes|para o claude|pro claude))?(?: (?:d[eoa]|n[oa]) (.+))?$/)) && (/visita|melhoria|anotac|claude/.test(n) || m[1] && acha(m[1]) || atual())) return relatorio((m[1] || '').replace(/^(visita|melhorias|anotacoes)( d[eoa])?\s*/, ''));
    if ((m = n.match(/^(?:sexta feira |sexta )?(?:eu )?(?:ja )?(?:cheguei|estou|to|tou)(?: aqui)? n[oa] (?:cliente |loja )?(.+)$/))) { const c = acha(m[1]); if (c) { await carrega(); const v = comeca(c); S.view = 'visita'; render(); return { fala: `Certo, visita no ${v.nome}. Pode falar o que melhorar que eu vou guardando.` }; } }
    if ((m = t.match(/^\s*(?:sexta[- ]feira[,\s]+)?(?:anot[ae]r?|guard[ae]r?|melhoria)\b[:,]?\s*(.+)$/i))) { let r = m[1]; const c = r.match(/^(?:a[ií] )?n[oa] (?:visita d[oa] )?([^:,]{3,40})[:,]\s*(.+)$/i) || r.match(/^(?:a[ií] )?n[oa] ([A-ZÀ-Úa-zà-ú]+(?: Chopp(?: Bar)?)?)\s+(?:que\s+)?(.+)$/i), cl = c && acha(c[1]); if (cl) return guardaFala(c[2], cl); if (atual()) return guardaFala(r.replace(/^(que|a[ií]|uma melhoria|melhoria)[:,]?\s+/i, '')); }
    return null;
  }
  const FERR = {
    anotar_melhoria: { d: 'Guarda uma melhoria, problema ou pedido visto na visita a um cliente, para o relatório que vai para o Claude.', p: { texto: 'a melhoria, com as palavras do Hangel', cliente: 'nome do cliente, se ele disser' }, req: ['texto'], f: async ({ texto: x, cliente = '' }) => { const c = cliente ? acha(cliente) : null; if (cliente && !c) return { fala: `Não achei ${cliente} nos clientes. Abra Visita e escolha a loja.` }; return guardaFala(x, c); } },
    relatorio_da_visita: { d: 'Prepara o relatório das melhorias anotadas na visita (texto e fotos) para mandar ao Claude.', p: { cliente: 'nome do cliente, se ele disser' }, f: ({ cliente = '' }) => relatorio(cliente) },
  };
  function abrir(id) { const c = clientes().find(x => x.id === id) || S.clientes.find(x => x.id === id); if (c) { limpa(); comeca(c); } S.view = 'visita'; render(); }
  carrega().then(pinta);
  return { tela, ACT, FERR, frase, chegou, abrir, atual, digitando, texto: () => texto(atual()), notas: () => notas, prepara: () => prepara(atual()), anota: t => guardaFala(t) };
}
