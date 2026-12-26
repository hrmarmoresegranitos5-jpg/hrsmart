// HR Smart · Conversas: o link que o cliente abre para mandar cardápio, fotos e áudios, e o que ele respondeu.
// Os dados ficam no servidor de avisos (KV, some sozinho em 180 dias). Nada passa pelo Firestore.
import '../../conversa/roteiro.js?v=3';
const RO = globalThis.HRRoteiro;
export function conversas(C) {
  const { ACT, S, sheet, shTop, fechar, render, I, DB, API, $, esc, brl, toast, waLink, telZap, linhaTopo, hoje, addDays, novoId, slugB, SUG, SISTEMAS, formCli, gerar, mesAdd } = C;
  const demo = () => DB.modo === 'demo', LINK = c => 'https://hrsmart.app.br/conversa/#' + c, prim = n => String(n || '').split(' ')[0];
  const EX = { lista: [{ c: 'a', nome: 'João Exemplo', ramo: 'bar', em: Date.now() - 864e5, fim: Date.now() - 36e5, dono: 'João Pereira Exemplo', empresa: 'Bar Exemplo' }, { c: 'b', nome: 'Maria Modelo', ramo: 'beleza', em: Date.now() - 72e5 }], msgs: [{ n: 8, t: 'texto', p: 'dono', x: 'João Pereira Exemplo' }, { n: 9, t: 'texto', p: 'empresa', x: 'Bar Exemplo' }, { n: 0, t: 'texto', p: 'cardapio', x: 'Chopp 300 ml 8 reais, caneca 500 ml 12 reais' }, { n: 1, t: 'texto', p: 'mesas', x: '14 mesas, todas numeradas' }, { n: 2, t: 'texto', p: 'horario', x: 'Quinta a domingo, das 17h às 2h' }] };
  const pede = async (rota, d = {}, bruto) => {
    if (demo()) return rota === 'lista' ? { lista: EX.lista } : rota === 'abrir' ? { ficha: EX.lista.find(x => x.c === d.c), msgs: d.c === 'a' ? EX.msgs : [] } : rota === 'nova' ? (EX.lista.unshift({ c: 'exemplo', nome: d.nome, ramo: d.ramo, em: Date.now() }), { c: 'exemplo', nome: d.nome }) : { ok: true };
    const r = await fetch(API + '/conversa/' + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...d, idToken: await DB.token() }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'HTTP ' + r.status); return bruto ? r.blob() : r.json();
  };
  const visto = c => { try { return +(JSON.parse(localStorage.getItem('hr_cv_visto') || '{}')[c]) || 0; } catch { return 0; } }, vi = c => { try { const v = JSON.parse(localStorage.getItem('hr_cv_visto') || '{}'); v[c] = Date.now(); localStorage.setItem('hr_cv_visto', JSON.stringify(v)); } catch { } };
  const nova = x => x.fim && x.fim > visto(x.c), quando = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  // ---- aviso flutuante: quem terminou de se cadastrar e ainda espera a decisão. Aparece uma vez por pessoa em cada aparelho
  let ult = 0; const falta = x => x.fim && !fichaDe(x.c);
  const jaVi = (c, poe) => { try { const v = JSON.parse(localStorage.getItem('hr_cv_flut') || '[]'); if (poe) localStorage.setItem('hr_cv_flut', JSON.stringify([...v, c].slice(-200))); return v.includes(c); } catch { return false; } };
  function flutua() {
    if (!window.HRAviso) return; if (!S.prontos.has('clientes')) return setTimeout(flutua, 2000); (S.cvs || []).filter(x => falta(x) && !jaVi(x.c)).slice(0, 3).forEach(x => { jaVi(x.c, 1);
      HRAviso.mostra({ id: 'cv' + x.c, tipo: 'ok', marca: x.empresa || RO.nome(x.ramo), titulo: `${x.dono || x.nome} se cadastrou`, texto: 'Teste grátis ou cliente fixo? Você decide.', tempo: 0, acoes: [{ t: 'Decidir', pri: 1, faz: () => ACT.cvDecide({ dataset: { c: x.c } }) }, { t: 'Depois', faz: () => { } }] }); });
  }
  navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.conversa) [500, 20000, 65000].forEach(t => setTimeout(carrega, t)); });   // o servidor pode levar até 1 minuto para mostrar a novidade na lista
  const volta = () => { if (!document.hidden && S.prontos.has('clientes') && Date.now() - ult > 6e4) carrega(); };
  document.addEventListener('visibilitychange', volta); setInterval(() => { if (Date.now() - ult > 3e5) volta(); }, 3e4);
  const fichaDe = c => S.clientes.find(k => k.conversa === c);
  async function carrega() { ult = Date.now(); try { const l = (await pede('lista')).lista, some = new Set(l.map(x => x.c)); S.cvs = [...(S.cvs || []).filter(x => !some.has(x.c) && Date.now() - x.em < 12e4), ...l]; flutua(); S.cvErro = ''; } catch (e) { S.cvErro = e.message || 'sem conexão'; } if (S.view === 'conversas' || S.view === 'inicio') render(); }
  const bloco = () => { const n = (S.cvs || []).filter(falta); return `<button class="card vd-ch" data-act="cvIr"><span><b>${n.length ? `${n.length} cadastro${n.length > 1 ? 's' : ''} esperando você` : 'Pedir informações ao cliente'}</b><small>${n.length ? esc(n.slice(0, 3).map(x => x.dono || x.nome).join(', ')) : 'Ele manda cardápio, fotos e áudios por um link'}</small></span>${I.r}</button>`; };
  function tela() {
    const l = S.cvs;
    return `${linhaTopo('Conversas', 'O cliente responde pelo link e chega aqui', `<button class="btn pri" data-act="cvNova">${I.plus}Novo link</button>`)}
    ${S.cvErro ? `<section class="card"><b>Não deu para ler as conversas</b><p class="mut">${esc(S.cvErro)}</p><button class="btn" data-act="cvIr">Tentar de novo</button></section>` : !l ? '<section class="card"><p class="mut">Carregando…</p></section>' : l.length ? `<section class="card">${l.map(x => `<button class="cv-l" data-act="cvAbrir" data-c="${esc(x.c)}"><span><b>${esc(x.nome)}</b><small>${esc(RO.nome(x.ramo))} · link de ${quando(x.em)}</small></span><i class="chip ${nova(x) ? 'vence' : x.fim ? 'paga' : 'cancelada'}">${nova(x) ? 'Novo' : x.fim ? (fichaDe(x.c) ? 'Com ficha' : 'Falta decidir') : 'Esperando'}</i></button>`).join('')}</section>` : `<div class="vazio">${I.users}<b>Nenhuma conversa ainda</b><span>Crie um link, mande no WhatsApp e o cliente responde com texto, foto ou áudio.</span></div>`}`;
  }
  ACT.cvIr = () => { S.view = 'conversas'; render(); scrollTo(0, 0); carrega(); };
  ACT.cvNova = () => { sheet(`${shTop('Novo link', 'Cada cliente tem o dele')}<div class="form"><label><span>Como você chama ele</span><input id="cvN" maxlength="60" autocomplete="off" placeholder="Ex.: Hugão"></label><label><span>Tipo de negócio</span><select id="cvR">${RO.tipos.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label><label><span>WhatsApp dele (se quiser abrir direto na conversa)</span><input id="cvZ" inputmode="tel" autocomplete="off"></label></div><div class="sh-foot"><button class="btn pri" data-act="cvCria">Criar o link</button></div>`); };
  const texto = (nome, c) => `${nome}, pra montar o seu sistema, preciso de umas informações, igual a uma conversa: você responde com texto, foto ou áudio!\n\n${LINK(c)}`;
  const pronto = (nome, c, zap) => sheet(`${shTop('Link de ' + esc(nome), 'Mande só para ele')}<div class="form"><label><span>Link</span><input readonly value="${LINK(c)}" onclick="this.select()"></label></div><div class="sh-foot col"><button class="btn wa" data-act="cvZap" data-c="${c}" data-n="${esc(nome)}" data-z="${esc(zap || '')}">${I.wa}Mandar no WhatsApp</button><button class="btn" data-act="cvCopia" data-c="${c}" data-n="${esc(nome)}">${I.copy}Copiar a mensagem</button></div>`);
  ACT.cvCria = async el => { const nome = $('#cvN').value.trim(), ramo = $('#cvR').value, zap = telZap($('#cvZ').value); if (!nome) return toast('Escreva o nome do cliente', 'erro'); el.disabled = true; try { const r = await pede('nova', { nome, ramo, zap }); S.cvs = [{ c: r.c, nome, ramo, zap, em: Date.now() }, ...(S.cvs || []).filter(x => x.c !== r.c)]; render(); pronto(nome, r.c, zap); } catch (e) { el.disabled = false; toast('Não criou: ' + e.message, 'erro'); } };
  ACT.cvZap = el => open(el.dataset.z ? waLink(el.dataset.z, texto(el.dataset.n, el.dataset.c)) : 'https://wa.me/?text=' + encodeURIComponent(texto(el.dataset.n, el.dataset.c)), '_blank');
  ACT.cvCopia = async el => { try { await navigator.clipboard.writeText(texto(el.dataset.n, el.dataset.c)); toast('Mensagem copiada', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };
  ACT.cvLink = el => { const x = S.cvs.find(y => y.c === el.dataset.c); pronto(x.nome, x.c, x.zap || ''); };

  // ---- o que ele respondeu
  let A = null; const TIPO = { foto: 'Foto', audio: 'Áudio', pdf: 'PDF' }, EXT = { foto: 'jpg', pdf: 'pdf' };
  const numera = () => { const k = {}; A.msgs.forEach(m => { if (m.t !== 'texto') m.nome = `${TIPO[m.t]} ${k[m.t] = (k[m.t] || 0) + 1}`; }); };
  const grupos = () => { const q = RO.de(A.ficha.ramo), g = q.map(r => ({ ...r, l: A.msgs.filter(m => m.p === r.k) })), fora = A.msgs.filter(m => !q.some(r => r.k === m.p)); if (fora.length) g.push({ q: 'Outras', l: fora }); return g; };
  const item = m => m.t === 'texto' ? `<p class="cv-t">${esc(m.x)}</p>` : `<div class="cv-a" data-n="${m.n}"><small>${m.nome}</small><div class="cv-m">Carregando…</div>${m.t === 'audio' ? `<p class="cv-t mut" data-tr="${m.n}">${m.x ? esc(m.x) : 'Passando para texto…'}</p>` : ''}</div>`;
  ACT.cvAbrir = async el => {
    const c = el.dataset.c, x = S.cvs.find(y => y.c === c); sheet(`${shTop(esc(x.nome), esc(RO.nome(x.ramo)))}<p class="mut">Carregando…</p>`, 'larga'); let r; try { r = await pede('abrir', { c }); } catch (e) { fechar(); return toast('Não abriu: ' + e.message, 'erro'); }
    if ($('#sheet').hidden) return; A = { c, ficha: r.ficha, msgs: r.msgs, blobs: new Map() }; numera(); vi(c); render(); const g = grupos(), sem = g.filter(q => !q.l.length);
    sheet(`${shTop(esc(x.nome), `${esc(RO.nome(x.ramo))} · ${A.msgs.length} mensagens${x.fim ? '' : ' · ainda não terminou'}`)}
      ${A.msgs.length ? `<div class="app-b">${fichaDe(c) ? `<button class="btn pri" data-act="abrirCli" data-id="${fichaDe(c).id}">${I.users}Ver a ficha</button>` : `<button class="btn pri" data-act="cvFicha">${I.check}Decidir: teste ou cliente</button>`}<button class="btn" data-act="cvTexto">${I.copy}Copiar tudo</button>${A.msgs.some(m => m.t !== 'texto') ? '<button class="btn" data-act="cvBaixa">Baixar arquivos</button>' : ''}</div>` : '<p class="mut">Ele ainda não respondeu nada.</p>'}
      ${g.filter(q => q.l.length).map(q => `<section class="cv-g"><h3>${esc(q.q)}</h3><div class="cv-i">${q.l.map(item).join('')}</div></section>`).join('')}
      ${sem.length && A.msgs.length ? `<section class="cv-g"><h3>Faltou responder</h3><p class="mut">${sem.map(q => esc(q.q)).join(', ')}</p></section>` : ''}
      <div class="sh-foot col"><button class="btn" data-act="cvLink" data-c="${c}">Mandar o link de novo</button><button class="btn ghost" data-act="cvApaga" data-c="${c}">Apagar a conversa</button></div>`, 'larga'); arquivos(A);
  };
  async function arquivos(a) {
    const vale = () => a === A && !$('#sheet').hidden, fila = a.msgs.filter(m => m.t !== 'texto');
    const um = async m => { const d = $(`#sheet [data-n="${m.n}"] .cv-m`); if (!d) return; try { const b = await pede('baixar', { c: a.c, n: m.n }, 1); if (!vale()) return; a.blobs.set(m.n, b); const u = URL.createObjectURL(b); d.innerHTML = m.t === 'foto' ? `<a href="${u}" target="_blank" rel="noopener"><img src="${u}" alt="${m.nome}"></a>` : m.t === 'audio' ? `<audio controls src="${u}"></audio>` : `<a class="btn sm" href="${u}" target="_blank" rel="noopener">Abrir o PDF</a>`; } catch (e) { d.textContent = 'Não carregou. Feche e abra de novo.'; } };
    const l = fila.slice(); await Promise.all([0, 1, 2].map(async () => { while (l.length && vale()) await um(l.shift()); }));
    for (const m of fila.filter(x => x.t === 'audio' && !x.x)) { if (!vale()) return; const p = $(`#sheet [data-tr="${m.n}"]`); try { m.x = (await pede('transcrever', { c: a.c, n: m.n })).texto; if (p) p.textContent = m.x; } catch (e) { if (p) p.textContent = 'Não virou texto agora. Ouça o áudio.'; } }
  }
  const resumo = () => `Informações que o cliente mandou para montar o sistema.\nCliente: ${A.ficha.nome}\nTipo: ${RO.nome(A.ficha.ramo)}\n\n` + grupos().map(g => `${g.q}:\n${g.l.length ? g.l.map(m => m.t === 'texto' ? m.x : `[${m.nome}]${m.t === 'audio' ? ' ' + (m.x || '(ouvir o áudio)') : ' (arquivo em anexo)'}`).join('\n') : '(não respondeu)'}`).join('\n\n');
  ACT.cvTexto = async () => { try { await navigator.clipboard.writeText(resumo()); toast(A.msgs.some(m => m.t === 'audio' && !m.x) ? 'Copiado. Ainda há áudio sem texto' : 'Copiado. Cole no Claude com as fotos', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };
  ACT.cvBaixa = async el => {
    const l = A.msgs.filter(m => m.t !== 'texto'), f = l.filter(m => A.blobs.has(m.n)).map(m => { const b = A.blobs.get(m.n); return new File([b], `${A.ficha.nome} ${m.nome}.${EXT[m.t] || (/webm/.test(b.type) ? 'webm' : /ogg/.test(b.type) ? 'ogg' : 'm4a')}`.replace(/[\\/:*?"<>|]/g, ''), { type: b.type }); });
    if (f.length < l.length) return toast('Espere os arquivos carregarem', 'erro'); el.disabled = true;
    for (const x of f) { const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = x.name; a.click(); await new Promise(r => setTimeout(r, 500)); } el.disabled = false;
  };
  ACT.cvApaga = async el => { const x = S.cvs.find(y => y.c === el.dataset.c); if (!confirm(`Apagar a conversa de ${x.nome}? As fotos e os áudios somem de vez.`)) return; try { await pede('apagar', { c: x.c }); S.cvs = S.cvs.filter(y => y.c !== x.c); fechar(); render(); toast('Conversa apagada', 'ok'); } catch (e) { toast('Não apagou: ' + e.message, 'erro'); } };

  // ---- vira ficha do cliente, com teste grátis. O Hangel confere e confirma; a situação "Em teste" não gera cobrança
  const RAMO = { bar: ['Pedido Certo (lanchonete)', 119.9], comida: ['Pedido Certo (lanchonete)'], beleza: ['Barbearia'], loja: ['Mercadinho'], atelie: ['Ateliê de costura'], outro: ['Outro'] }, DIAS = 7;
  const resp = k => A.msgs.filter(m => m.p === k && m.x && m.t !== 'pdf').map(m => m.x.trim()).join(k === 'dono' ? ' ' : '\n');
  const fone = () => { const m = resp('endereco').match(/(?:\+?55[\s.-]*)?\(?\d{2}\)?[\s.-]*9?[\s.-]*\d{4}[\s.-]*\d{4}/); return m ? telZap(m[0]) : ''; };
  const limpo = t => t.split('\n')[0].replace(/^(oi,?\s*)?(o )?(meu nome( completo)? é|me chamo|é)\s+/i, '').replace(/[.!]+$/, '').trim().slice(0, 80);
  let modo = 'teste', dias = DIAS; const txDias = () => dias === 1 ? '1 dia' : dias + ' dias';
  const pinta = () => { $('#cfD').textContent = txDias(); $('#cfDias').hidden = modo !== 'teste'; $('#cfFixo').hidden = modo !== 'fixo'; $('#cfOk').lastChild.textContent = modo === 'teste' ? `Liberar ${txDias()}` : 'Virar cliente'; };
  ACT.cvDias = el => { dias = Math.min(90, Math.max(1, dias + +el.dataset.n)); pinta(); };
  document.addEventListener('change', e => { if (e.target.name === 'cfQ') { modo = e.target.value; pinta(); } });
  ACT.cvDecide = async el => { const c = el.dataset.c; sheet(`${shTop('Cadastro novo')}<p class="mut">Carregando…</p>`, 'larga'); try { const r = await pede('abrir', { c }); A = { c, ficha: r.ficha, msgs: r.msgs, blobs: new Map() }; } catch (e) { fechar(); return toast('Não abriu: ' + e.message, 'erro'); } numera(); vi(c); ACT.cvFicha(); };
  ACT.cvFicha = () => { modo = 'teste'; dias = DIAS;
    const x = S.cvs.find(y => y.c === A.c), emp = limpo(resp('empresa')), nome = limpo(resp('dono')) || x.nome, zap = x.zap || fone(), [sis, v] = RAMO[A.ficha.ramo] || RAMO.outro, mail = (resp('email').match(/[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}/i) || [''])[0].toLowerCase(), ja = emp && S.clientes.find(c => slugB(c.empresa) === slugB(emp));
    sheet(`${shTop(esc(nome) + ' se cadastrou', 'Confira os dados e decida')}<div class="form">${ja ? `<p class="obs">${esc(ja.empresa)} já está em Clientes. Os dados novos entram na mesma ficha.</p>` : ''}
      <label><span>Nome completo</span><input id="cfN" maxlength="80" value="${esc(nome)}"></label><label><span>Nome do negócio</span><input id="cfE" maxlength="80" value="${esc(emp)}"></label>
      <div class="row2"><label><span>WhatsApp</span><input id="cfZ" inputmode="tel" value="${esc(zap)}"></label><label><span>Cidade</span><input id="cfC" value="${esc(ja?.cidade || 'Pilão Arcado')}"></label></div>
      <label><span>Gmail do dono</span><input id="cfM" inputmode="email" autocapitalize="off" value="${esc(mail)}"></label>
      <div class="row2"><label><span>Sistema</span><select id="cfS">${SISTEMAS.map(k => `<option ${(ja?.sistema || sis) === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label><label><span>Mensalidade (R$)</span><input id="cfV" type="number" min="0" step="0.01" inputmode="decimal" value="${ja?.plano?.valor || v || SUG[sis] || ''}"></label></div>
      ${ja && ja.status === 'ativo' ? '<p class="mut">Ele já é cliente ativo: só os dados mudam.</p>' : `<fieldset class="pl"><legend>O que você decide</legend>
        <label><input type="radio" name="cfQ" value="teste" checked><span><b>Teste grátis</b><small>Não cobra nada até virar cliente</small></span></label>
        <div id="cfDias"><span class="tst-d"><button type="button" class="btn" data-act="cvDias" data-n="-1" aria-label="Um dia a menos">−</button><b id="cfD" aria-live="polite"></b><button type="button" class="btn" data-act="cvDias" data-n="1" aria-label="Um dia a mais">+</button></span><p class="mut">Os dias só contam quando você tocar em Começar o teste, com o sistema pronto.</p></div>
        <label><input type="radio" name="cfQ" value="fixo"><span><b>Cliente fixo</b><small>A mensalidade já fica marcada</small></span></label>
        <div id="cfFixo" class="row2" hidden><label><span>1ª mensalidade em</span><input id="cfI" type="month" value="${mesAdd(hoje().slice(0, 7), 1)}"></label><label><span>Vence todo dia</span><input id="cfV2" type="number" min="1" max="31" inputmode="numeric" value="${ja?.plano?.dia || 10}"></label></div></fieldset>`}</div>
      <div class="sh-foot"><button class="btn ghost" data-act="cvAbrir" data-c="${A.c}">Ver respostas</button><button class="btn pri" id="cfOk" data-act="cvFichaOk" data-ja="${ja ? ja.id : ''}">${I.check}Salvar</button></div>`, 'larga');
    if ($('#cfDias')) pinta();
  };
  ACT.cvFichaOk = async el => {
    const nome = $('#cfN').value.trim(), empresa = $('#cfE').value.trim(), ja = S.clientes.find(c => c.id === el.dataset.ja), zap = telZap($('#cfZ').value); if (!nome || !empresa) return toast('Falta o nome dele ou do negócio', 'erro'); if (modo === 'fixo' && $('#cfI') && !(+$('#cfV').value > 0)) return toast('Coloque a mensalidade', 'erro'); el.disabled = true;
    const id = ja?.id || novoId(), novo = !ja || ja.status !== 'ativo', fixo = novo && modo === 'fixo', valor = Math.max(0, +$('#cfV').value || 0), d = { empresa, nome, whatsapp: zap || ja?.whatsapp || '', cidade: $('#cfC').value.trim(), email: $('#cfM').value.trim().toLowerCase(), sistema: $('#cfS').value, conversa: A.c, respostas: resumo().slice(0, 12000),
      ...(novo ? { ...(fixo ? { status: 'ativo', inicio: $('#cfI').value || mesAdd(hoje().slice(0, 7), 1) } : { status: 'teste', teste: { dias, de: '' } }), plano: { permuta: '', permutaValor: 0, permutaUnit: 0, ...(ja?.plano || {}), dia: Math.min(31, Math.max(1, +$('#cfV2').value || 10)), valor } } : {}), ...(ja ? {} : { bid: '', obs: '', links: [], implantacao: '', criadoEm: new Date().toISOString() }) };
    try { await DB.set('/hrsm_clientes', id, d, true); } catch (e) { el.disabled = false; return toast('Não salvou: ' + (e.code || e.message), 'erro'); }
    if (!S.clientes.some(c => c.id === id)) S.clientes.push({ ...d, id }); if (fixo) await gerar().catch(() => { }); render(); const k = novo ? { Barbearia: 'novoLink', Mercadinho: 'novoLinkMerc' }[d.sistema] || (/Estúdio|Sobrancelhas/.test(d.sistema) ? 'vAcessoEst' : '') : '';
    sheet(`${shTop('Ficha salva', esc(empresa))}<p>${esc(nome)} já está em Clientes${fixo ? `, como cliente fixo: ${brl(valor)} por mês` : novo ? `, com ${txDias()} de teste grátis` : ''}.</p>${novo ? `<p class="mut">${k ? fixo ? 'Agora gere o acesso e marque Mensalidade.' : `Agora gere o acesso: o link já deixa o sistema com o nome do negócio.${dias !== 7 ? ' O link sai com 7 dias; para dar mais, use Mais 7 dias no Início.' : ''}` : fixo ? 'Se o valor ou o dia mudar, é só editar a ficha.' : 'Quando o sistema estiver pronto, toque em Começar o teste no Início.'}</p>` : ''}<div class="sh-foot col">${k ? `<button class="btn pri" data-act="${k}" data-cli="${id}">Gerar o acesso</button>` : ''}<button class="btn" data-act="abrirCli" data-id="${id}">Ver a ficha</button></div>`);
  };
  const sobra = c => c.teste?.de ? (+c.teste.dias || DIAS) - Math.max(0, Math.round((Date.parse(hoje()) - Date.parse(c.teste.de)) / 864e5)) : null;
  const chipT = c => { const f = sobra(c); return `<i class="chip ${f == null || f > 2 ? 'aberta' : f > 0 ? 'hoje' : 'atrasada'}">${f == null ? 'Teste: não começou' : f > 1 ? `Teste: faltam ${f} dias` : f === 1 ? 'Teste: último dia' : 'Teste terminou'}</i>`; };
  const testes = () => S.clientes.filter(c => c.status === 'teste' && !c.bid).map(c => `<div class="ped-i"><div><b>${esc(c.empresa)}</b> ${chipT(c)}<br><small class="mut">${esc(c.nome)} · ${esc(c.sistema)}${c.plano?.valor ? ` · depois, ${brl(c.plano.valor)} por mês` : ''}</small></div><div class="ped-b">${sobra(c) == null ? `<button class="btn sm pri" data-act="cvTeste" data-id="${c.id}" data-k="de">Começar o teste</button>` : `<button class="btn sm" data-act="cvTeste" data-id="${c.id}" data-k="mais">Mais 7 dias</button><button class="btn sm pri" data-act="cvVirou" data-id="${c.id}">Virou cliente</button>`}<button class="btn sm ghost" data-act="abrirCli" data-id="${c.id}">Ver a ficha</button></div></div>`).join('');
  ACT.cvTeste = async el => { const c = S.clientes.find(x => x.id === el.dataset.id), f = sobra(c), t = el.dataset.k === 'de' ? { dias: +c.teste?.dias || DIAS, de: hoje() } : { ...c.teste, dias: (+c.teste.dias || DIAS) + 7 - Math.min(0, f) }; el.disabled = true; try { await DB.set('/hrsm_clientes', c.id, { teste: t }, true); toast(el.dataset.k === 'de' ? 'Teste começou a contar hoje' : 'Mais 7 dias de teste', 'ok'); } catch (e) { el.disabled = false; toast('Não salvou: ' + (e.code || e.message), 'erro'); } };
  ACT.cvVirou = el => { const c = S.clientes.find(x => x.id === el.dataset.id), m = addDays(hoje(), 30).slice(0, 7); formCli({ ...c, status: 'ativo', inicio: m }); toast('Confira o valor, o dia e a 1ª mensalidade, e salve'); };
  ACT.cvResp = el => { const c = S.clientes.find(x => x.id === el.dataset.id); sheet(`${shTop('O que ele respondeu', esc(c.empresa))}<p class="cv-t">${esc(c.respostas)}</p>`, 'larga'); };
  return { tela, bloco, carrega, testes, chipT };
}
