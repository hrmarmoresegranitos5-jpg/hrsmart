// Divulgar horários livres (imagem para Story e status), trazer clientes do celular e contar vagas
import * as C from './core.js?v=60';
import { RM } from './ramos.js?v=60';
const { $, esc, hoje, soma, deYmd, min, dur, telOk, telLimpo, telBr, plural, toast, I } = C;

export const feriado = C.feriado;

export function ligar({ S, A, F, DB, folha, fecha, ocupados, erro, falhou, novoId, linkPedido, salvaLoja, folhaMsg, pri, visitas, nomeSv }) {
  // ---------- vagas: horários que cabem de verdade, sem um por cima do outro ----------
  const vagasDia = (d, m) => { const out = []; let fim = -1; for (const h of C.livres(S.loja, d, m, ocupados(d), { antecedenciaH: Math.max(1, +S.loja.online?.antecedenciaH || 0) })) if (min(h) >= fim) { out.push(h); fim = min(h) + m + (+S.loja.online?.intervalo || 0); } return out; };
  const svPadrao = () => { const l = S.servicos.filter(s => s.preco > 0 || DB.demo).sort((a, b) => a.ordem - b.ordem); return l.find(s => s.id === RM.m1) || l[0] || S.servicos[0]; };
  const vagas = (m, n) => Array.from({ length: n }, (_, i) => soma(hoje(), i)).map(d => ({ d, h: vagasDia(d, m) })).filter(x => x.h.length);
  let D = null, blob = null, vez = 0; const MAXH = 6; // horários por dia na imagem

  // ---------- feriado chegando: pergunta uma vez se vai atender ----------
  const okF = d => (S.loja.feriadosOk || []).includes(d);
  const proxFeriado = () => { for (let i = 0; i <= 45; i++) { const d = soma(hoje(), i), n = feriado(d); if (n && !okF(d) && C.diaCfg(S.loja, d).aberto && C.livres(S.loja, d, 30, ocupados(d)).length) return { d, n }; } };
  const cartaoFeriado = () => { const x = proxFeriado(); if (!x) return ''; const q = S.ags.filter(a => a.data === x.d && ['pendente', 'confirmado'].includes(a.status)).length; return `<section class="cx"><h2>${x.n} está chegando</h2><p class="mut">${esc((t => t[0].toUpperCase() + t.slice(1))(C.dLonga(x.d)))}. Sua agenda está aberta nesse dia${q ? ` e já tem ${plural(q, 'cliente', 'clientes')}` : ''}.</p><div class="linha"><button class="b" data-a="feriadoOk" data-d="${x.d}">Vou atender</button>${q ? `<button class="b pri" data-a="diaDe" data-d="${x.d}">Ver o dia</button>` : `<button class="b pri" data-a="feriadoFecha" data-d="${x.d}">Fechar o dia</button>`}</div></section>`; };
  A.feriadoOk = async b => { b.disabled = true; const l = (S.loja.feriadosOk || []).filter(d => d >= hoje()); try { await salvaLoja({ feriadosOk: [...l, b.dataset.d] }); toast('Combinado, a agenda continua aberta', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };
  A.feriadoFecha = async b => { b.disabled = true; const d = b.dataset.d, id = 'fer' + d.replace(/-/g, ''), slots = C.slotsDe(d, '06:00', 960); try { await DB.reserva(id, slots, [], [['set', 'bloqueios', id, { data: d, ini: '06:00', fim: '22:00', motivo: feriado(d), slots }]]); toast('Dia fechado', 'ok'); } catch (e) { b.disabled = false; e.code === 'ocupado' ? toast('Esse dia já tem horário ocupado. Abra a agenda para ver.', 'erro') : falhou(e); } };

  // ---------- a imagem: Story (1080 x 1920) ou feed (1080 x 1350) ----------
  const im = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const cobre = (x, i, l, t, w, h) => { const s = Math.max(w / i.width, h / i.height), W = w / s, H = h / s; x.drawImage(i, (i.width - W) / 2, (i.height - H) / 2, W, H, l, t, w, h); };
  const caixa = (x, l, t, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(l, t, w, h, r) : x.rect(l, t, w, h); };
  async function desenhaStory(dias) {
    const l = S.loja, W = 1080, feed = G.fmt === 'feed', H = feed ? 1350 : 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const cor = getComputedStyle(document.documentElement).getPropertyValue('--marca-claro').trim() || '#7d539b', F_ = (p, t) => `${p} ${t}px Archivo, system-ui, sans-serif`;
    const capa = fotoD(); const [logo, foto] = await Promise.all([im(l.logo), im(capa?.img), document.fonts?.load(F_(700, 60)).catch(() => { })]);
    x.fillStyle = cor; x.fillRect(0, 0, W, H); const topo = feed ? foto ? Math.min(480, Math.max(150, 774 - Math.min(dias.length, 6) * 104)) : 150 : foto ? 620 : 300; if (foto) cobre(x, foto, 0, 0, W, topo);
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; let y = topo;
    if (logo) { const r = 110; x.save(); x.beginPath(); x.arc(W / 2, y, r + 10, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2, y, r, 0, 7); x.clip(); cobre(x, logo, W / 2 - r, y - r, r * 2, r * 2); x.restore(); y += r + 10; }
    x.textAlign = 'center'; x.font = F_(750, 88); x.fillText(titulo(), W / 2, y + 110, 940); y += 110;
    x.font = F_(500, 40); x.fillText(D.sv ? `para ${D.sv.nome.replace(/ *\(.*?\)/g, '').toLowerCase()}` : l.nome, W / 2, y + 62, 940); y += 62 + 54;
    const pe = 230, n = Math.min(dias.length, 6), alt = Math.min(176, (H - pe - y) / n), lin = Math.min(140, alt - 16); y += Math.max(0, (H - pe - y - n * alt) / 2);
    x.textAlign = 'left';
    dias.slice(0, 6).forEach(({ d, h }, i) => {
      const t = y + i * alt, q = deYmd(d); x.fillStyle = 'rgba(255,255,255,.16)'; caixa(x, 70, t, 940, lin, 26); x.fill(); x.fillStyle = '#fff'; const b = t + lin / 2;
      x.font = F_(700, 42); x.fillText(d === hoje() ? 'Hoje' : C.DS[q.getDay()], 104, b - 2); x.font = F_(500, 32); x.fillText(`${q.getDate()} ${C.MES[q.getMonth()]}`, 104, b + 38);
      const m = h.slice(0, MAXH), pw = Math.min(166, (698 - (m.length - 1) * 10) / m.length), fz = pw > 150 ? 42 : pw > 120 ? 38 : 33; m.forEach((k, j) => { const px = 288 + j * (pw + 10); x.fillStyle = '#fff'; caixa(x, px, b - 36, pw, 72, 20); x.fill(); x.fillStyle = cor; x.font = F_(700, fz); x.textAlign = 'center'; x.fillText(k, px + pw / 2, b + 15); x.textAlign = 'left'; });
    });
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = F_(700, 50); x.fillText(l.online?.ativo ? 'Marque pelo link da bio' : 'Me chame para marcar', W / 2, H - 136, 940);
    x.font = F_(500, 38); x.fillText(l.instagram ? '@' + l.instagram : l.nome, W / 2, H - 76, 940);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
  }
  const escolhidos = () => D.l.filter(v => !D.fora.has(v.d) && v.h.length), textoVagas = () => `${titulo()}${D.sv ? ` para ${D.sv.nome.replace(/ *\(.*?\)/g, '').toLowerCase()}` : ''}:\n\n${escolhidos().slice(0, 6).map(v => `${C.DL[deYmd(v.d).getDay()]}, ${deYmd(v.d).getDate()} de ${C.MESL[deYmd(v.d).getMonth()]}: ${v.h.join(', ')}`).join('\n')}\n\n${S.loja.online?.ativo && !DB.demo ? `Marque aqui: ${linkPedido()}` : 'Me chame para marcar.'}`;
  // horários do dia: D.h guarda o que ela trocou nesta imagem; loja.dvHoras é o "usar sempre"
  const todos = (d, m) => C.livres(S.loja, d, m, ocupados(d), { antecedenciaH: Math.max(1, +S.loja.online?.antecedenciaH || 0) });
  const outros = v => { const M = D.sv?.min || 60, oc = ocupados(v.d), ag = new Date(), ja = v.d === hoje() ? ag.getHours() * 60 + ag.getMinutes() : -1; return Array.from({ length: 48 }, (_, i) => i * 30).filter(t => t >= 300 && t > ja && t + M <= 1440).map(C.hm).filter(h => !v.t.includes(h) && !v.h.includes(h) && !C.celulas(h, M).some(x => oc.has(x))); };
  const aviso = v => { const M = D.sv?.min || 60, fora = v.h.filter(h => !v.t.includes(h)), junto = v.h.findIndex((h, i) => i && min(h) < min(v.h[i - 1]) + M); return [junto > 0 && `${v.h[junto - 1]} e ${v.h[junto]} ficam um por cima do outro (${esc(D.sv.nome)} leva ${dur(M)}). Quem marcar primeiro fica com o horário.`, fora.length && `${fora.join(', ')} fica fora do seu horário de atendimento${S.loja.online?.ativo ? ' e não aparece no seu link' : ''}.`].filter(Boolean).map(t => `<p class="dv-av">${t}</p>`).join('') + (fora.length && S.loja.online?.ativo ? `<button type="button" class="b" data-a="dvLibera">Liberar no meu link só nesse dia</button>` : ''); };
  const horasH = () => { const l = D.l.filter(v => !D.fora.has(v.d)); return l.length ? `<fieldset class="dv-h"><legend>Horários na imagem <small>toque no dia para mudar</small></legend>${l.map(v => { const on = D.ab === v.d, o = on ? outros(v) : []; return `<div class="dv-l ${on ? 'on' : ''}"><button type="button" data-a="dvAbre" data-d="${v.d}" aria-expanded="${on}"><b>${esc(C.dCurta(v.d))}</b><span>${v.h.join(' · ') || 'nenhum horário'}</span>${I.dir}</button>${on ? `<div class="dv-e"><div class="chips">${[...new Set([...v.t, ...v.h])].sort().map(h => `<label><input type="checkbox" data-dvh="${h}" ${v.h.includes(h) ? 'checked' : ''}><span>${h}</span></label>`).join('')}</div>${aviso(v)}${o.length ? `<label>Outro horário<select id="dvO"><option value="">Escolher</option>${o.map(h => `<option>${h}</option>`).join('')}</select></label>` : ''}<div class="linha">${l.length > 1 ? '<button type="button" class="b" data-a="dvRepete">Repetir nos outros dias</button>' : ''}<button type="button" class="b" data-a="dvSempre">Usar sempre</button></div></div>` : ''}</div>`; }).join('')}<div class="dv-p">${S.loja.dvHoras?.length ? '<button type="button" class="lk" data-a="dvAuto">Voltar aos horários automáticos</button>' : ''}<button type="button" class="lk" data-a="dvExp">Mudar meu horário de atendimento</button></div></fieldset>` : ''; };
  const redes = foco => { const x = $('#dvH'); if (!x) return; x.innerHTML = horasH(); D.l.forEach(v => { const c = document.querySelector(`[data-dv="${v.d}"] + span small`); if (c && !feriado(v.d)) c.textContent = plural(v.h.length, 'horário', 'horários'); }); foco && $(foco)?.focus({ preventScroll: true }); pinta(); };
  const poe = (v, h) => { v.h = D.h[v.d] = [...new Set(h)].sort(); };
  A.dvAbre = b => { D.ab = D.ab === b.dataset.d ? '' : b.dataset.d; $('#dvH').innerHTML = horasH(); $(`[data-a=dvAbre][data-d="${b.dataset.d}"]`)?.focus({ preventScroll: true }); };
  A.dvRepete = () => { const v = D.l.find(x => x.d === D.ab); if (!v?.h.length) return toast('Escolha pelo menos um horário', 'erro'); const l = D.l.filter(x => x !== v && !D.fora.has(x.d)); let n = 0, falta = 0; l.forEach(x => { const h = v.h.filter(k => x.t.includes(k)); if (h.length < v.h.length) falta++; if (h.length) { poe(x, h); n++; } }); redes('[data-a=dvRepete]'); toast(!n ? 'Esses horários não estão livres nos outros dias' : falta ? 'Repetido. Onde o horário não está livre, ficou de fora' : 'Repetido em todos os dias', n ? 'ok' : 'erro'); };
  A.dvSempre = async b => { const v = D.l.find(x => x.d === D.ab); if (!v?.h.length) return toast('Escolha pelo menos um horário', 'erro'); b.disabled = true; try { await salvaLoja({ dvHoras: v.h }); if (D && $('#dvH')) $('#dvH').innerHTML = horasH(); toast('Pronto. A imagem já abre com esses horários', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };
  A.dvAuto = async b => { b.disabled = true; try { await salvaLoja({ dvHoras: [] }); D.h = {}; D.ab = ''; calculaD(); telaDiv(); toast('Voltou ao automático', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };
  A.dvLibera = async b => { const v = D.l.find(x => x.d === D.ab), M = D.sv?.min || 60, hj = hoje(); if (!v) return; const novos = v.h.filter(h => !v.t.includes(h)).map(h => ({ h, dias: [], data: v.d })); b.disabled = true; try { await salvaLoja({ avulsos: [...(S.loja.avulsos || []).filter(x => !x.data || x.data >= hj), ...novos].sort((a, b) => a.h.localeCompare(b.h)) }); v.t = todos(v.d, M); if ($('#dvH')) $('#dvH').innerHTML = horasH(); toast(novos.every(x => v.t.includes(x.h)) ? 'Liberado. A cliente já pode marcar pelo link' : 'Salvo, mas está perto demais da hora para marcar pelo link', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };
  // foto e título da imagem: ficam lembrados neste aparelho
  const TIT = ['Horários livres', 'Últimas vagas', 'Agenda aberta', 'Encaixe disponível'], leG = () => { try { return JSON.parse(localStorage.getItem('dvGosto')) || {}; } catch { return {}; } }, poeG = x => { G = { ...G, ...x }; try { localStorage.setItem('dvGosto', JSON.stringify(G)); } catch { } }; let G = leG();
  const fotos = () => [...S.galeria].filter(g => g.img).sort((a, b) => a.ordem - b.ordem), titulo = () => TIT.includes(G.t) ? G.t : TIT[0], fotoD = () => G.f === 'sem' ? null : fotos().find(g => g.id === G.f) || fotos()[0];
  const gostoH = () => { const l = fotos(), a = fotoD(); return `<fieldset class="dv-h"><legend>Onde vai postar</legend><div class="chips">${[['story', 'Story e status'], ['feed', 'Feed']].map(([k, t]) => `<label><input type="radio" name="dvK" value="${k}" ${(G.fmt || 'story') === k ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset><fieldset class="dv-h"><legend>Título</legend><div class="chips">${TIT.map(t => `<label><input type="radio" name="dvT" value="${t}" ${t === titulo() ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>${l.length ? `<fieldset class="dv-h"><legend>Foto</legend><div class="dv-f">${l.map((g, i) => `<label><input type="radio" name="dvF" value="${g.id}" ${a?.id === g.id ? 'checked' : ''} aria-label="${esc(g.legenda || `Foto ${i + 1}`)}"><img src="${esc(g.img)}" alt="" loading="lazy"></label>`).join('')}<label><input type="radio" name="dvF" value="sem" ${a ? '' : 'checked'}><span>Sem foto</span></label></div></fieldset>` : ''}`; };
  A.dvExp = () => { S.aberto = 'horas'; A.ir({ dataset: { v: 'ajustes' } }); setTimeout(() => $('.aj[data-id=horas]')?.scrollIntoView({ block: 'start' }), 60); };
  function calculaD() { D.sv = S.servicos.find(s => s.id === D.id); const M = D.sv?.min || 60; D.l = vagas(M, D.n).map(v => { const t = todos(v.d, M), meus = (S.loja.dvHoras || []).filter(h => t.includes(h)); return { d: v.d, t, h: D.h[v.d] || (meus.length ? meus : v.h.slice(0, 4)) }; }); const bons = D.l.filter(v => !feriado(v.d) || okF(v.d)).slice(0, 6).map(v => v.d); D.fora = new Set(D.l.map(v => v.d).filter(d => !bons.includes(d))); }
  function telaDiv(abre) {
    const h = `<form id="fDv"><div class="par2"><label>Serviço<select name="dvSv">${[...S.servicos].sort((a, b) => a.ordem - b.ordem).map(s => `<option value="${s.id}" ${s.id === D.id ? 'selected' : ''}>${esc(s.nome)}, ${dur(s.min)}</option>`).join('')}</select></label><label>Período<select name="dvN">${[[7, 'Próximos 7 dias'], [14, 'Próximas 2 semanas'], [30, 'Próximos 30 dias']].map(([v, t]) => `<option value="${v}" ${v === D.n ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div></form>
    ${D.l.length ? `<fieldset class="dv-d"><legend>Dias na imagem <small>até 6</small></legend><div class="chips">${D.l.map(v => `<label><input type="checkbox" data-dv="${v.d}" ${D.fora.has(v.d) ? '' : 'checked'}><span>${esc(C.dCurta(v.d))}<small>${feriado(v.d) || plural(v.h.length, 'horário', 'horários')}</small></span></label>`).join('')}</div></fieldset><div id="dvH">${horasH()}</div>${gostoH()}<div class="dv-i" id="dvI" aria-live="polite"><div class="osso"></div></div><button type="button" class="b cheio dv-z" data-a="dvChama">${I.zap}Chamar clientes no WhatsApp</button>` : '<p class="mut">Não tem horário livre neste período para esse serviço.</p>'}`;
    const pe = D.l.length ? `<button class="b" data-a="dvTexto">${I.copia}Copiar texto</button><button class="b pri" data-a="dvManda" id="dvM" disabled>Compartilhar imagem</button>` : ''; if (abre || !$('#fDv')) folha('Divulgar horários', h, pe); else { $('#folha .cp').innerHTML = h; let p = $('#folha .fl > footer'); if (!p && pe) { p = document.createElement('footer'); $('#folha .fl').append(p); } if (p) pe ? p.innerHTML = pe : p.remove(); }
    pinta();
  }
  async function pinta() {
    const v = ++vez, l = escolhidos(), cx = $('#dvI'), bt = $('#dvM'); blob = null; if (!cx) return; if (bt) bt.disabled = true; if (!l.length) return cx.innerHTML = '<p class="mut">Escolha pelo menos um dia e um horário.</p>';
    try { const b = await desenhaStory(l); if (v !== vez || !$('#dvI')) return; blob = b; const u = URL.createObjectURL(b), i = new Image(); i.className = G.fmt === 'feed' ? 'feed' : ''; i.alt = 'Imagem com os horários livres: ' + textoVagas(); i.onload = () => URL.revokeObjectURL(u); i.src = u; $('#dvI').replaceChildren(i); $('#dvM').disabled = false; } catch (e) { console.error(e); if (v === vez && $('#dvI')) $('#dvI').innerHTML = '<p class="mut">Não consegui montar a imagem. Use Copiar texto.</p>'; }
  }
  function comeca(d) { D = { id: svPadrao().id, n: 7, h: {}, ab: '' }; calculaD(); if (!D.l.length) { D.n = 14; calculaD(); } if (d && D.l.some(v => v.d === d)) { D.fora = new Set(D.l.map(v => v.d).filter(x => x !== d)); D.ab = d; } }
  A.divulgar = b => { if (!S.servicos.length) return toast('Cadastre um serviço primeiro', 'erro'); comeca(b?.dataset?.d); telaDiv(1); };
  document.addEventListener('change', e => {
    const t = e.target; if (t.form?.id === 'fDv') { if (t.name === 'dvSv') D.h = {}; D.ab = ''; D.id = t.form.dvSv.value; D.n = +t.form.dvN.value; calculaD(); const n = t.name; telaDiv(); return $('#fDv')[n].focus(); }
    if (t.dataset?.dv) { if (t.checked && D.l.filter(v => !D.fora.has(v.d)).length >= 6) { t.checked = false; return toast('Cabem 6 dias na imagem. Tire um antes.'); } t.checked ? D.fora.delete(t.dataset.dv) : D.fora.add(t.dataset.dv); redes(); }
    if (['dvT', 'dvF', 'dvK'].includes(t.name)) { poeG({ [{ dvT: 't', dvF: 'f', dvK: 'fmt' }[t.name]]: t.value }); return pinta(); }
    if (t.dataset?.dvh || (t.id === 'dvO' && t.value)) { const v = D.l.find(x => x.d === D.ab), h = t.dataset.dvh || t.value, tira = t.dataset.dvh && !t.checked; if (!tira && v.h.length >= MAXH) { t.dataset.dvh ? t.checked = false : t.value = ''; return toast(`Cabem ${MAXH} horários por dia. Tire um antes.`); } poe(v, tira ? v.h.filter(x => x !== h) : [...v.h, h]); redes(`[data-dvh="${h}"]`); }
  });
  async function compartilha(b, nome) {
    const arq = new File([b], nome, { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [arq] })) { try { await navigator.share({ files: [arq] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Imagem baixada', 'ok');
  }
  A.dvManda = () => blob && compartilha(blob, `horarios-livres-${hoje()}.jpg`);
  A.dvTexto = async b => { try { await navigator.clipboard.writeText(textoVagas()); const v = b.innerHTML; b.classList.add('feito'); b.innerHTML = I.ok + 'Copiado'; setTimeout(() => { if (b.isConnected) { b.classList.remove('feito'); b.innerHTML = v; } }, 1800); } catch { toast('Não consegui copiar', 'erro'); } };
  // cartão do Hoje: a semana num olhar; tocar no dia já abre a imagem só daquele dia
  const cartao = () => {
    const s = svPadrao(); if (!s) return ''; const l = Array.from({ length: 7 }, (_, i) => soma(hoje(), i)).map(d => ({ d, ab: C.diaCfg(S.loja, d).aberto && !(feriado(d) && !okF(d)), n: vagasDia(d, s.min).length })), n = l.reduce((t, v) => t + (v.ab ? v.n : 0), 0); if (!n) return '';
    return `<section class="cx"><h2>Vagas da semana</h2><p class="mut">Cabem mais ${plural(n, 'cliente', 'clientes')} de ${esc(s.nome.replace(/ *\(.*?\)/g, '').toLowerCase())}, ${dur(s.min)} cada.</p><div class="vg-s">${l.map(v => { const q = deYmd(v.d), on = v.ab && v.n; return `<button data-a="divulgar" data-d="${v.d}" class="${on ? 'on' : ''}" ${on ? '' : 'disabled'} aria-label="${esc(C.dLonga(v.d))}: ${on ? plural(v.n, 'vaga', 'vagas') : v.ab ? 'sem vaga' : feriado(v.d) || 'fechado'}"><small>${v.d === hoje() ? 'Hoje' : C.DS[q.getDay()]}</small><b>${q.getDate()}</b><i>${on ? v.n : v.ab ? 0 : '–'}</i></button>`; }).join('')}</div><div class="linha"><button class="b" data-a="dvChama" data-novo="1">${I.zap}Chamar clientes</button><button class="b pri" data-a="divulgar">${I.galeria}Divulgar</button></div></section>`;
  };

  // ---------- chamar clientes com as vagas: uma mensagem por vez, no WhatsApp dela ----------
  const vagasTx = () => { const l = escolhidos().slice(0, 3).map(v => `${v.d === hoje() ? 'hoje' : v.d === soma(hoje(), 1) ? 'amanhã' : `${C.DL[deYmd(v.d).getDay()]}, dia ${deYmd(v.d).getDate()}`} às ${v.h.slice(0, 3).join(', ').replace(/, ([^,]*)$/, ' ou $1')}`); return l.join('; ').replace(/; ([^;]*)$/, '; ou $1'); };
  function paraChamar() {
    const h = hoje(), com = new Set(S.ags.filter(a => a.data >= h && ['pendente', 'confirmado'].includes(a.status)).map(a => a.clienteId)), sem7 = soma(h, -7);
    return S.clientes.filter(c => telOk(c.tel) && !c.removida && !c.semRecado && !(c.pausaAte > h) && !com.has(c.id)).map(c => { const u = visitas(c.id)[0], faz = u ? C.dias(u.data, h) : 0, ja = c.vagasEm > sem7; return { c, ja, p: ja ? 9 : c.espera?.sv ? 0 : u ? 1 : 2, faz, pq: ja ? `Chamada ${c.vagasEm === h ? 'hoje' : `em ${C.dCurta(c.vagasEm)}`}` : c.espera?.sv ? 'Está na lista de espera' : u ? `${nomeSv(u)}, há ${plural(faz, 'dia', 'dias')}` : 'Ainda não veio' }; }).sort((a, b) => a.p - b.p || b.faz - a.faz || a.c.nome.localeCompare(b.c.nome));
  }
  A.dvChama = b => {
    if (!S.servicos.length) return toast('Cadastre um serviço primeiro', 'erro'); if (!D || b?.dataset.novo) comeca();
    if (!escolhidos().length) return toast('Escolha pelo menos um dia e um horário', 'erro'); const l = paraChamar(), falta = l.filter(x => !x.ja).length;
    folha('Chamar clientes', `<p class="dv-tx">Vagas de ${esc(vagasTx())}.</p>${l.length ? `<p class="mut">${falta ? `${plural(falta, 'cliente', 'clientes')} sem horário marcado. ` : 'Todas já foram chamadas nesta semana. '}A mensagem abre pronta e você envia uma por uma.</p><div class="lista">${l.slice(0, 40).map(x => `<div class="li ${x.ja ? 'ja' : ''}"><span><b>${esc(x.c.nome)}</b><small>${esc(x.pq)}</small></span><button class="b peq" data-a="dvMsg" data-id="${x.c.id}">${I.zap}${x.ja ? 'De novo' : 'Chamar'}</button></div>`).join('')}</div>` : `<p class="mut">Nenhuma cliente com WhatsApp está sem horário marcado.</p><button class="b" data-a="trazer">Trazer clientes do celular</button>`}`, `<button class="b" data-a="dvVolta">Mudar os horários</button>`);
  };
  A.dvMsg = b => { const c = S.clientes.find(x => x.id === b.dataset.id); folhaMsg(c.tel, `Oi, ${pri(c.nome)}! Tenho vaga ${vagasTx()}.${S.loja.online?.ativo && !DB.demo ? ` Se quiser, já marca por aqui: ${linkPedido()}` : ' Quer que eu guarde um horário para você?'}`, 'vg:' + c.id); };
  A.dvVolta = () => telaDiv(1);

  // ---------- trazer clientes: escolhe na agenda do celular ou cola uma lista ----------
  let T = [];
  const normal = t => { const d = telLimpo(String(t || '').replace(/^0+/, '')); return telOk(d) ? d : ''; };
  function junta(l) { // sem repetir quem já está cadastrada nem repetir dentro da lista
    const ja = new Set(S.clientes.filter(c => !c.removida).map(c => c.tel).filter(Boolean)), v = new Set(), r = { novas: [], ja: 0, sem: 0 };
    for (const { nome, tel } of l) { const n = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 70), t = normal(tel); if (n.length < 2 || !t) { r.sem++; continue; } if (ja.has(t) || v.has(t)) { r.ja++; continue; } v.add(t); r.novas.push({ nome: n, tel: t }); }
    return r;
  }
  const daLista = s => s.split(/\n+/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/\+?[\d(][\d\s().-]{7,}\d/); return { nome: x.replace(m?.[0] || '', '').replace(/[,;:\t|–-]+\s*$/, '').replace(/^[\s,;:|–-]+/, ''), tel: m?.[0] || '' }; });
  A.trazer = () => folha('Trazer clientes', `${navigator.contacts?.select ? `<button class="b pri cheio" data-a="contatos">${I.clientes}Escolher na agenda do celular</button><p class="mut">Só entram as pessoas que você marcar.</p><p class="ou"><span>ou</span></p>` : ''}<form data-f="trazer" id="fT"><label>Cole uma lista, uma cliente por linha<textarea name="lista" rows="7" maxlength="20000" placeholder="Maria Silva, 74 99999-0000&#10;Joana Souza, 74 98888-0000"></textarea></label></form>`, '<button class="b pri" form="fT">Conferir lista</button>');
  A.contatos = async () => { try { const l = await navigator.contacts.select(['name', 'tel'], { multiple: true }); if (l.length) confere(l.map(c => ({ nome: c.name?.[0], tel: (c.tel || []).find(normal) || c.tel?.[0] }))); } catch (e) { console.error(e); toast('Não consegui abrir a agenda. Cole a lista.', 'erro'); } };
  F.trazer = async (d, f) => { const l = daLista(d.get('lista')); if (!l.length) erro(f.lista, 'Cole pelo menos uma cliente'); confere(l); };
  function confere(l) {
    const r = junta(l); T = r.novas; const av = [r.ja && plural(r.ja, 'já estava cadastrada', 'já estavam cadastradas'), r.sem && plural(r.sem, 'ficou de fora por falta de nome ou de telefone com DDD', 'ficaram de fora por falta de nome ou de telefone com DDD')].filter(Boolean).join(' e ');
    folha(T.length ? plural(T.length, 'cliente nova', 'clientes novas') : 'Nenhuma cliente nova', `${av ? `<p class="cl-ok">${av}.</p>` : ''}<div class="lista">${T.slice(0, 200).map(c => `<div class="li"><span><b>${esc(c.nome)}</b><small>${telBr(c.tel)}</small></span></div>`).join('')}</div>`, `<button class="b" data-a="trazer">Voltar</button>${T.length ? '<button class="b pri" data-a="trazOk">Cadastrar</button>' : ''}`);
  }
  A.trazOk = async b => { b.disabled = true; b.textContent = 'Salvando…'; const l = T, ops = l.map(c => ['set', 'clientes', novoId(), { ...c, criadoEm: hoje(), resgates: 0 }]); try { for (let i = 0; i < ops.length; i += 400) await DB.grava(ops.slice(i, i + 400)); T = []; fecha(); toast(plural(l.length, 'cliente cadastrada', 'clientes cadastradas'), 'ok'); } catch (e) { b.disabled = false; b.textContent = 'Cadastrar'; falhou(e); } };
  return { im, cobre, caixa, compartilha, cartao, cartaoFeriado, naoOferece: d => !!feriado(d) && !okF(d) };
}
