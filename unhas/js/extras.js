// Divulgar horários livres (imagem para Story e status), trazer clientes do celular e contar vagas
import * as C from './core.js?v=41';
import { RM } from './ramos.js?v=41';
const { $, esc, hoje, soma, deYmd, min, dur, telOk, telLimpo, telBr, plural, toast, I } = C;

// feriados nacionais (os da cidade ela fecha em Fechar horário)
export function feriado(d) {
  const [a, m, x] = d.split('-').map(Number), f = { '01-01': 'Ano-Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' }[d.slice(5)]; if (f) return f;
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, pm = 3 + Math.floor((l + 40) / 44), pascoa = `${a}-${String(pm).padStart(2, '0')}-${String(l + 28 - 31 * Math.floor(pm / 4)).padStart(2, '0')}`;
  return { [soma(pascoa, -48)]: 'Segunda de Carnaval', [soma(pascoa, -47)]: 'Carnaval', [soma(pascoa, -2)]: 'Sexta-feira Santa', [soma(pascoa, 60)]: 'Corpus Christi' }[d] || '';
}

export function ligar({ S, A, F, DB, folha, fecha, ocupados, erro, falhou, novoId, linkPedido, salvaLoja }) {
  // ---------- vagas: horários que cabem de verdade, sem um por cima do outro ----------
  const vagasDia = (d, m) => { const out = []; let fim = -1; for (const h of C.livres(S.loja, d, m, ocupados(d), { antecedenciaH: Math.max(1, +S.loja.online?.antecedenciaH || 0) })) if (min(h) >= fim) { out.push(h); fim = min(h) + m + (+S.loja.online?.intervalo || 0); } return out; };
  const svPadrao = () => { const l = S.servicos.filter(s => s.preco > 0 || DB.demo).sort((a, b) => a.ordem - b.ordem); return l.find(s => s.id === RM.m1) || l[0] || S.servicos[0]; };
  const vagas = (m, n) => Array.from({ length: n }, (_, i) => soma(hoje(), i)).map(d => ({ d, h: vagasDia(d, m) })).filter(x => x.h.length);
  let D = null, blob = null, vez = 0;

  // ---------- feriado chegando: pergunta uma vez se vai atender ----------
  const okF = d => (S.loja.feriadosOk || []).includes(d);
  const proxFeriado = () => { for (let i = 0; i <= 45; i++) { const d = soma(hoje(), i), n = feriado(d); if (n && !okF(d) && C.diaCfg(S.loja, d).aberto && C.livres(S.loja, d, 30, ocupados(d)).length) return { d, n }; } };
  const cartaoFeriado = () => { const x = proxFeriado(); if (!x) return ''; const q = S.ags.filter(a => a.data === x.d && ['pendente', 'confirmado'].includes(a.status)).length; return `<section class="cx"><h2>${x.n} está chegando</h2><p class="mut">${esc((t => t[0].toUpperCase() + t.slice(1))(C.dLonga(x.d)))}. Sua agenda está aberta nesse dia${q ? ` e já tem ${plural(q, 'cliente', 'clientes')}` : ''}.</p><div class="linha"><button class="b" data-a="feriadoOk" data-d="${x.d}">Vou atender</button>${q ? `<button class="b pri" data-a="diaDe" data-d="${x.d}">Ver o dia</button>` : `<button class="b pri" data-a="feriadoFecha" data-d="${x.d}">Fechar o dia</button>`}</div></section>`; };
  A.feriadoOk = async b => { b.disabled = true; const l = (S.loja.feriadosOk || []).filter(d => d >= hoje()); try { await salvaLoja({ feriadosOk: [...l, b.dataset.d] }); toast('Combinado, a agenda continua aberta', 'ok'); } catch (e) { b.disabled = false; falhou(e); } };
  A.feriadoFecha = async b => { b.disabled = true; const d = b.dataset.d, id = 'fer' + d.replace(/-/g, ''), slots = C.slotsDe(d, '06:00', 960); try { await DB.reserva(id, slots, [], [['set', 'bloqueios', id, { data: d, ini: '06:00', fim: '22:00', motivo: feriado(d), slots }]]); toast('Dia fechado', 'ok'); } catch (e) { b.disabled = false; e.code === 'ocupado' ? toast('Esse dia já tem horário ocupado. Abra a agenda para ver.', 'erro') : falhou(e); } };

  // ---------- a imagem (1080 x 1920) ----------
  const im = src => new Promise(ok => { if (!src) return ok(null); const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const cobre = (x, i, l, t, w, h) => { const s = Math.max(w / i.width, h / i.height), W = w / s, H = h / s; x.drawImage(i, (i.width - W) / 2, (i.height - H) / 2, W, H, l, t, w, h); };
  const caixa = (x, l, t, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(l, t, w, h, r) : x.rect(l, t, w, h); };
  async function desenhaStory(dias) {
    const l = S.loja, W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const cor = getComputedStyle(document.documentElement).getPropertyValue('--marca-claro').trim() || '#7d539b', F_ = (p, t) => `${p} ${t}px Archivo, system-ui, sans-serif`;
    const capa = [...S.galeria].sort((a, b) => a.ordem - b.ordem)[0]; const [logo, foto] = await Promise.all([im(l.logo), im(capa?.img), document.fonts?.load(F_(700, 60)).catch(() => { })]);
    x.fillStyle = cor; x.fillRect(0, 0, W, H); const topo = foto ? 620 : 300; if (foto) cobre(x, foto, 0, 0, W, topo);
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; let y = topo;
    if (logo) { const r = 110; x.save(); x.beginPath(); x.arc(W / 2, y, r + 10, 0, 7); x.fill(); x.beginPath(); x.arc(W / 2, y, r, 0, 7); x.clip(); cobre(x, logo, W / 2 - r, y - r, r * 2, r * 2); x.restore(); y += r + 10; }
    x.textAlign = 'center'; x.font = F_(750, 88); x.fillText('Horários livres', W / 2, y + 110, 940); y += 110;
    x.font = F_(500, 40); x.fillText(D.sv ? `para ${D.sv.nome.replace(/ *\(.*?\)/g, '').toLowerCase()}` : l.nome, W / 2, y + 62, 940); y += 62 + 54;
    const pe = 230, n = Math.min(dias.length, 6), alt = Math.min(176, (H - pe - y) / n), lin = Math.min(140, alt - 16); y += Math.max(0, (H - pe - y - n * alt) / 2);
    x.textAlign = 'left';
    dias.slice(0, 6).forEach(({ d, h }, i) => {
      const t = y + i * alt, q = deYmd(d); x.fillStyle = 'rgba(255,255,255,.16)'; caixa(x, 70, t, 940, lin, 26); x.fill(); x.fillStyle = '#fff'; const b = t + lin / 2;
      x.font = F_(700, 42); x.fillText(d === hoje() ? 'Hoje' : C.DS[q.getDay()], 104, b - 2); x.font = F_(500, 32); x.fillText(`${q.getDate()} ${C.MES[q.getMonth()]}`, 104, b + 38);
      const m = h.slice(0, 4), pw = 166; m.forEach((k, j) => { const px = 288 + j * (pw + 10); x.fillStyle = '#fff'; caixa(x, px, b - 36, pw, 72, 20); x.fill(); x.fillStyle = cor; x.font = F_(700, 42); x.textAlign = 'center'; x.fillText(k, px + pw / 2, b + 15); x.textAlign = 'left'; });
    });
    x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = F_(700, 50); x.fillText(l.online?.ativo ? 'Marque pelo link da bio' : 'Me chame para marcar', W / 2, H - 136, 940);
    x.font = F_(500, 38); x.fillText(l.instagram ? '@' + l.instagram : l.nome, W / 2, H - 76, 940);
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
  }
  const escolhidos = () => D.l.filter(v => !D.fora.has(v.d)), textoVagas = () => `Horários livres${D.sv ? ` para ${D.sv.nome.replace(/ *\(.*?\)/g, '').toLowerCase()}` : ''}:\n\n${escolhidos().slice(0, 6).map(v => `${C.DL[deYmd(v.d).getDay()]}, ${deYmd(v.d).getDate()} de ${C.MESL[deYmd(v.d).getMonth()]}: ${v.h.slice(0, 4).join(', ')}`).join('\n')}\n\n${S.loja.online?.ativo && !DB.demo ? `Marque aqui: ${linkPedido()}` : 'Me chame para marcar.'}`;
  function calculaD() { D.sv = S.servicos.find(s => s.id === D.id); D.l = vagas(D.sv?.min || 60, D.n); const bons = D.l.filter(v => !feriado(v.d) || okF(v.d)).slice(0, 6).map(v => v.d); D.fora = new Set(D.l.map(v => v.d).filter(d => !bons.includes(d))); }
  function telaDiv(abre) {
    const h = `<form id="fDv"><div class="par2"><label>Serviço<select name="dvSv">${[...S.servicos].sort((a, b) => a.ordem - b.ordem).map(s => `<option value="${s.id}" ${s.id === D.id ? 'selected' : ''}>${esc(s.nome)}, ${dur(s.min)}</option>`).join('')}</select></label><label>Período<select name="dvN">${[[7, 'Próximos 7 dias'], [14, 'Próximas 2 semanas'], [30, 'Próximos 30 dias']].map(([v, t]) => `<option value="${v}" ${v === D.n ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div></form>
    ${D.l.length ? `<fieldset class="dv-d"><legend>Dias na imagem <small>até 6</small></legend><div class="chips">${D.l.map(v => `<label><input type="checkbox" data-dv="${v.d}" ${D.fora.has(v.d) ? '' : 'checked'}><span>${esc(C.dCurta(v.d))}<small>${feriado(v.d) || plural(v.h.length, 'vaga', 'vagas')}</small></span></label>`).join('')}</div></fieldset><div class="dv-i" id="dvI" aria-live="polite"><div class="osso"></div></div>` : '<p class="mut">Não tem horário livre neste período para esse serviço.</p>'}`;
    const pe = D.l.length ? `<button class="b" data-a="dvTexto">${I.copia}Copiar texto</button><button class="b pri" data-a="dvManda" id="dvM" disabled>Compartilhar imagem</button>` : ''; if (abre || !$('#fDv')) folha('Divulgar horários', h, pe); else { $('#folha .cp').innerHTML = h; let p = $('#folha .fl > footer'); if (!p && pe) { p = document.createElement('footer'); $('#folha .fl').append(p); } if (p) pe ? p.innerHTML = pe : p.remove(); }
    pinta();
  }
  async function pinta() {
    const v = ++vez, l = escolhidos(), cx = $('#dvI'), bt = $('#dvM'); blob = null; if (!cx) return; if (bt) bt.disabled = true; if (!l.length) return cx.innerHTML = '<p class="mut">Escolha pelo menos um dia.</p>';
    try { const b = await desenhaStory(l); if (v !== vez || !$('#dvI')) return; blob = b; const u = URL.createObjectURL(b), i = new Image(); i.alt = 'Imagem com os horários livres: ' + textoVagas(); i.onload = () => URL.revokeObjectURL(u); i.src = u; $('#dvI').replaceChildren(i); $('#dvM').disabled = false; } catch (e) { console.error(e); if (v === vez && $('#dvI')) $('#dvI').innerHTML = '<p class="mut">Não consegui montar a imagem. Use Copiar texto.</p>'; }
  }
  A.divulgar = () => { if (!S.servicos.length) return toast('Cadastre um serviço primeiro', 'erro'); D = { id: svPadrao().id, n: 7 }; calculaD(); if (!D.l.length) { D.n = 14; calculaD(); } telaDiv(1); };
  document.addEventListener('change', e => {
    const t = e.target; if (t.form?.id === 'fDv') { D.id = t.form.dvSv.value; D.n = +t.form.dvN.value; calculaD(); const n = t.name; telaDiv(); return $('#fDv')[n].focus(); }
    if (t.dataset?.dv) { if (t.checked && escolhidos().length >= 6) { t.checked = false; return toast('Cabem 6 dias na imagem. Tire um antes.'); } t.checked ? D.fora.delete(t.dataset.dv) : D.fora.add(t.dataset.dv); pinta(); }
  });
  async function compartilha(b, nome) {
    const arq = new File([b], nome, { type: 'image/jpeg' });
    if (navigator.canShare?.({ files: [arq] })) { try { await navigator.share({ files: [arq] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Imagem baixada', 'ok');
  }
  A.dvManda = () => blob && compartilha(blob, `horarios-livres-${hoje()}.jpg`);
  A.dvTexto = async b => { try { await navigator.clipboard.writeText(textoVagas()); const v = b.innerHTML; b.classList.add('feito'); b.innerHTML = I.ok + 'Copiado'; setTimeout(() => { if (b.isConnected) { b.classList.remove('feito'); b.innerHTML = v; } }, 1800); } catch { toast('Não consegui copiar', 'erro'); } };
  const cartao = () => { const s = svPadrao(); if (!s) return ''; const n = vagas(s.min, 7).reduce((t, v) => t + (feriado(v.d) && !okF(v.d) ? 0 : v.h.length), 0); return n ? `<section class="cx"><h2>Encher a agenda</h2><p class="mut">Cabem mais ${plural(n, 'cliente', 'clientes')} nos próximos 7 dias, contando ${dur(s.min)} para cada uma.</p><button class="b cheio" data-a="divulgar">${I.galeria}Divulgar horários livres</button></section>` : ''; };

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
