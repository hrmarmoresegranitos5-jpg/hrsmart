// HR Smart · Conversas: o link que o cliente abre para mandar cardápio, fotos e áudios, e o que ele respondeu.
// Os dados ficam no servidor de avisos (KV, some sozinho em 180 dias). Nada passa pelo Firestore.
import '../../conversa/roteiro.js?v=1';
const RO = globalThis.HRRoteiro;
export function conversas(C) {
  const { ACT, S, sheet, shTop, fechar, render, I, DB, API, $, esc, toast, waLink, telZap, linhaTopo } = C;
  const demo = () => DB.modo === 'demo', LINK = c => 'https://hrsmart.app.br/conversa/#' + c, prim = n => String(n || '').split(' ')[0];
  const EX = { lista: [{ c: 'a', nome: 'João Exemplo', ramo: 'bar', em: Date.now() - 864e5, fim: Date.now() - 36e5 }, { c: 'b', nome: 'Maria Modelo', ramo: 'beleza', em: Date.now() - 72e5 }], msgs: [{ n: 0, t: 'texto', p: 'cardapio', x: 'Chopp 300 ml 8 reais, caneca 500 ml 12 reais' }, { n: 1, t: 'texto', p: 'mesas', x: '14 mesas, todas numeradas' }, { n: 2, t: 'texto', p: 'horario', x: 'Quinta a domingo, das 17h às 2h' }] };
  const pede = async (rota, d = {}, bruto) => {
    if (demo()) return rota === 'lista' ? { lista: EX.lista } : rota === 'abrir' ? { ficha: EX.lista.find(x => x.c === d.c), msgs: d.c === 'a' ? EX.msgs : [] } : rota === 'nova' ? (EX.lista.unshift({ c: 'exemplo', nome: d.nome, ramo: d.ramo, em: Date.now() }), { c: 'exemplo', nome: d.nome }) : { ok: true };
    const r = await fetch(API + '/conversa/' + rota, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...d, idToken: await DB.token() }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).erro || 'HTTP ' + r.status); return bruto ? r.blob() : r.json();
  };
  const visto = c => { try { return +(JSON.parse(localStorage.getItem('hr_cv_visto') || '{}')[c]) || 0; } catch { return 0; } }, vi = c => { try { const v = JSON.parse(localStorage.getItem('hr_cv_visto') || '{}'); v[c] = Date.now(); localStorage.setItem('hr_cv_visto', JSON.stringify(v)); } catch { } };
  const nova = x => x.fim && x.fim > visto(x.c), quando = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  async function carrega() { try { S.cvs = (await pede('lista')).lista; S.cvErro = ''; } catch (e) { S.cvErro = e.message || 'sem conexão'; } if (S.view === 'conversas' || S.view === 'inicio') render(); }
  const bloco = () => { const n = (S.cvs || []).filter(nova); return `<button class="card vd-ch" data-act="cvIr"><span><b>${n.length ? `${n.length} cliente${n.length > 1 ? 's' : ''} respondeu${n.length > 1 ? 'ram' : ''}` : 'Pedir informações ao cliente'}</b><small>${n.length ? esc(n.slice(0, 3).map(x => x.nome).join(', ')) : 'Ele manda cardápio, fotos e áudios por um link'}</small></span>${I.r}</button>`; };
  function tela() {
    const l = S.cvs;
    return `${linhaTopo('Conversas', 'O cliente responde pelo link e chega aqui', `<button class="btn pri" data-act="cvNova">${I.plus}Novo link</button>`)}
    ${S.cvErro ? `<section class="card"><b>Não deu para ler as conversas</b><p class="mut">${esc(S.cvErro)}</p><button class="btn" data-act="cvIr">Tentar de novo</button></section>` : !l ? '<section class="card"><p class="mut">Carregando…</p></section>' : l.length ? `<section class="card">${l.map(x => `<button class="cv-l" data-act="cvAbrir" data-c="${esc(x.c)}"><span><b>${esc(x.nome)}</b><small>${esc(RO.nome(x.ramo))} · link de ${quando(x.em)}</small></span><i class="chip ${nova(x) ? 'vence' : x.fim ? 'paga' : 'cancelada'}">${nova(x) ? 'Novo' : x.fim ? 'Respondeu' : 'Esperando'}</i></button>`).join('')}</section>` : `<div class="vazio">${I.users}<b>Nenhuma conversa ainda</b><span>Crie um link, mande no WhatsApp e o cliente responde com texto, foto ou áudio.</span></div>`}`;
  }
  ACT.cvIr = () => { S.view = 'conversas'; render(); scrollTo(0, 0); carrega(); };
  ACT.cvNova = () => { sheet(`${shTop('Novo link', 'Cada cliente tem o dele')}<div class="form"><label><span>Nome do cliente</span><input id="cvN" maxlength="60" autocomplete="off" placeholder="Ex.: Hugo"></label><label><span>Tipo de negócio</span><select id="cvR">${RO.tipos.map(([k, n]) => `<option value="${k}">${esc(n)}</option>`).join('')}</select></label><label><span>WhatsApp dele (se quiser abrir direto na conversa)</span><input id="cvZ" inputmode="tel" autocomplete="off"></label></div><div class="sh-foot"><button class="btn pri" data-act="cvCria">Criar o link</button></div>`); };
  const texto = (nome, c) => `Oi, ${prim(nome)}! Para montar o seu sistema, preciso de umas informações. É por aqui, igual a uma conversa: você responde com texto, foto ou áudio.\n\n${LINK(c)}\n\nPode parar e continuar depois no mesmo celular.`;
  const pronto = (nome, c, zap) => sheet(`${shTop('Link de ' + esc(nome), 'Mande só para ele')}<div class="form"><label><span>Link</span><input readonly value="${LINK(c)}" onclick="this.select()"></label></div><div class="sh-foot col"><button class="btn wa" data-act="cvZap" data-c="${c}" data-n="${esc(nome)}" data-z="${esc(zap || '')}">${I.wa}Mandar no WhatsApp</button><button class="btn" data-act="cvCopia" data-c="${c}" data-n="${esc(nome)}">${I.copy}Copiar a mensagem</button></div>`);
  ACT.cvCria = async el => { const nome = $('#cvN').value.trim(), ramo = $('#cvR').value, zap = telZap($('#cvZ').value); if (!nome) return toast('Escreva o nome do cliente', 'erro'); el.disabled = true; try { const r = await pede('nova', { nome, ramo }); S.cvs = [{ c: r.c, nome, ramo, em: Date.now() }, ...(S.cvs || []).filter(x => x.c !== r.c)]; render(); pronto(nome, r.c, zap); } catch (e) { el.disabled = false; toast('Não criou: ' + e.message, 'erro'); } };
  ACT.cvZap = el => open(el.dataset.z ? waLink(el.dataset.z, texto(el.dataset.n, el.dataset.c)) : 'https://wa.me/?text=' + encodeURIComponent(texto(el.dataset.n, el.dataset.c)), '_blank');
  ACT.cvCopia = async el => { try { await navigator.clipboard.writeText(texto(el.dataset.n, el.dataset.c)); toast('Mensagem copiada', 'ok'); } catch { toast('Não deu para copiar', 'erro'); } };
  ACT.cvLink = el => { const x = S.cvs.find(y => y.c === el.dataset.c); pronto(x.nome, x.c, ''); };

  // ---- o que ele respondeu
  let A = null; const TIPO = { foto: 'Foto', audio: 'Áudio', pdf: 'PDF' }, EXT = { foto: 'jpg', pdf: 'pdf' };
  const numera = () => { const k = {}; A.msgs.forEach(m => { if (m.t !== 'texto') m.nome = `${TIPO[m.t]} ${k[m.t] = (k[m.t] || 0) + 1}`; }); };
  const grupos = () => { const q = RO.de(A.ficha.ramo), g = q.map(r => ({ ...r, l: A.msgs.filter(m => m.p === r.k) })), fora = A.msgs.filter(m => !q.some(r => r.k === m.p)); if (fora.length) g.push({ q: 'Outras', l: fora }); return g; };
  const item = m => m.t === 'texto' ? `<p class="cv-t">${esc(m.x)}</p>` : `<div class="cv-a" data-n="${m.n}"><small>${m.nome}</small><div class="cv-m">Carregando…</div>${m.t === 'audio' ? `<p class="cv-t mut" data-tr="${m.n}">${m.x ? esc(m.x) : 'Passando para texto…'}</p>` : ''}</div>`;
  ACT.cvAbrir = async el => {
    const c = el.dataset.c, x = S.cvs.find(y => y.c === c); sheet(`${shTop(esc(x.nome), esc(RO.nome(x.ramo)))}<p class="mut">Carregando…</p>`, 'larga'); let r; try { r = await pede('abrir', { c }); } catch (e) { fechar(); return toast('Não abriu: ' + e.message, 'erro'); }
    if ($('#sheet').hidden) return; A = { c, ficha: r.ficha, msgs: r.msgs, blobs: new Map() }; numera(); vi(c); render(); const g = grupos(), sem = g.filter(q => !q.l.length);
    sheet(`${shTop(esc(x.nome), `${esc(RO.nome(x.ramo))} · ${A.msgs.length} mensagens${x.fim ? '' : ' · ainda não terminou'}`)}
      ${A.msgs.length ? `<div class="app-b"><button class="btn pri" data-act="cvTexto">${I.copy}Copiar tudo</button>${A.msgs.some(m => m.t !== 'texto') ? '<button class="btn" data-act="cvBaixa">Baixar arquivos</button>' : ''}</div>` : '<p class="mut">Ele ainda não respondeu nada.</p>'}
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
  return { tela, bloco, carrega };
}
