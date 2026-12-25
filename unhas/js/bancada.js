// Bancada de quem atende sozinha: modo atendimento (tempo, atraso), ficha técnica por visita (mapping), rotina do dia, resumo do dia e validade do material.
// Guarda em: agendamentos.{comecouEm,tecnica} · estudios.{rotina,rotinaFeita} · materiais.{abertoEm,dura}
import * as C from './core.js?v=58';
import { RM } from './ramos.js?v=58';
const { $, $$, esc, hoje, soma, dias, min, hm, dur, dBr, plural, toast, I } = C, ZONAS = ['Dentro', '', 'Meio', '', 'Fora'];

// ---------- mapping desenhado: olho fechado visto de frente, cílio de cada zona com o comprimento anotado ----------
export function mapa(z, { nums = true, t = '' } = {}) {
  const P = u => { const v = 1 - u; return [v * v * 26 + 2 * u * v * 150 + u * u * 274, v * v * 30 + 2 * u * v * 74 + u * u * 24]; }, L = u => { const p = Math.max(0, Math.min(4, u * 5 - .5)), i = Math.floor(p), f = p - i; return z[i] * (1 - f) + (z[i + 1] ?? z[i]) * f; };
  let h = ''; for (let i = 0; i <= 46; i++) { const u = .015 + .97 * i / 46, [x, y] = P(u), a = -.5 + 1.42 * u, l = L(u) * 5.1, bx = x + Math.sin(a) * l, by = y + Math.cos(a) * l; h += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(x + Math.sin(a - .22) * l * .6).toFixed(1)} ${(y + Math.cos(a - .22) * l * .6).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}"/>`; }
  const n = nums ? z.map((v, i) => { const u = .1 + .2 * i, [x, y] = P(u), a = -.5 + 1.42 * u, l = v * 5.1 + 13; return `<text x="${(x + Math.sin(a) * l).toFixed(1)}" y="${(y + Math.cos(a) * l + 5).toFixed(1)}">${v}</text>`; }).join('') : '';
  return `<svg class="map" viewBox="0 0 330 150" role="img" aria-label="${esc(t || 'Mapping')}: ${z.join(', ')} milímetros, do canto de dentro para o de fora"><path class="pal" d="M26 30Q150 74 274 24"/>${h}${n}</svg>`;
}

export function ligar({ S, A, F, H, DB, mod, folha, fecha, desenha, erro, falhou, certo, nomeSv, agDe, cliDe, pri, vivos, doDia, visitas, alertaSaude, folhaMsg, linkPedido, agora, segura }) {
  // ---------- ficha técnica ----------
  const partes = a => { const g = (a.servicos || []).map(id => S.svTodos.find(s => s.id === (id.startsWith('cat_') ? S.galeria.find(x => 'cat_' + x.id === id)?.sv : id))).filter(Boolean).flatMap(s => s.de ? s.de.map(k => S.svTodos.find(x => x.id === k)).filter(Boolean) : s); return RM.tecnica.filter(t => g.some(s => t.ids.includes(s.id) || (t.grupos.includes(s.grupo) && !t.fora?.includes(s.id)))); };
  const ultTec = (cid, menos) => { const l = visitas(cid).filter(a => a.id !== menos && a.tecnica), o = {}; for (const a of l) for (const k of Object.keys(a.tecnica)) if (k !== 'obs' && !o[k]) o[k] = { t: a.tecnica[k], a }; return o; };
  const linhas = (p, t) => p.campos.filter(c => c.k !== 'z' && t[c.k]).map(c => `<p class="par"><span>${c.t}</span><b>${esc(t[c.k])}</b></p>`).join('');
  const verTec = (tec, so) => RM.tecnica.filter(p => tec?.[p.k] && (!so || so === p.k)).map(p => `<div class="tec">${RM.tecnica.length > 1 ? `<h3>${p.t}</h3>` : ''}${tec[p.k].z ? mapa(tec[p.k].z, { t: tec[p.k].efeito }) : ''}${linhas(p, tec[p.k])}</div>`).join('') + (tec?.obs && !so ? `<p class="mut">${esc(tec.obs)}</p>` : '');
  const temTec = a => a.tecnica && Object.keys(a.tecnica).length;
  let K = null, trava = null, tic = 0;

  const campo = (p, c) => { const v = K.t[p.k]?.[c.k] || '', n = p.k + '_' + c.k;
    if (c.k === 'z') return `<div class="zonas"><p class="lg">Mapping, em milímetros</p><div id="mapa">${mapa(K.t[p.k]?.z || c.ini)}</div><div class="zs" role="group" aria-label="Comprimento em milímetros">${(K.t[p.k]?.z || c.ini).map((x, i) => `<div><small>${ZONAS[i] || '&nbsp;'}</small><button type="button" data-a="zona" data-p="${p.k}" data-i="${i}" data-n="1" aria-label="Zona ${i + 1}, mais comprido">+</button><output>${x}</output><button type="button" data-a="zona" data-p="${p.k}" data-i="${i}" data-n="-1" aria-label="Zona ${i + 1}, mais curto">−</button></div>`).join('')}</div></div>`;
    if (c.op) return `<fieldset><legend>${c.t}</legend><div class="chips">${c.op.map(o => `<label><input type="radio" name="${n}" value="${esc(o)}" ${o === v ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div></fieldset>`;
    return `<label>${c.t}<input name="${n}" maxlength="60" value="${esc(v)}" placeholder="${esc(c.ex || '')}" autocomplete="off"></label>`; };
  const le = () => { const f = $('#fTec'); if (!f) return; const d = new FormData(f); for (const p of K.ps) { const t = K.t[p.k] = K.t[p.k] || {}; for (const c of p.campos) if (c.k !== 'z') t[c.k] = String(d.get(p.k + '_' + c.k) || '').trim(); } K.t.obs = String(d.get('obs') || '').trim(); };
  const limpo = () => { const o = {}; for (const p of K.ps) { const t = Object.fromEntries(Object.entries(K.t[p.k] || {}).filter(([k, v]) => k === 'z' ? K.mexeu.has(p.k) || K.tinha.has(p.k) || K.t[p.k].efeito : v)); if (Object.keys(t).length) o[p.k] = t; } if (K.t.obs) o.obs = K.t.obs; return o; };
  const corpo = () => { const a = K.a, u = ultTec(a.clienteId, a.id), us = K.ps.filter(p => u[p.k]);
    return `${us.length ? `<section class="ult"><h3>Da última vez, ${dBr(u[us[0].k].a.data)}</h3>${us.map(p => (u[p.k].t.z ? mapa(u[p.k].t.z) : '') + `<p>${p.campos.filter(c => c.k !== 'z' && u[p.k].t[c.k]).map(c => esc(u[p.k].t[c.k])).join(' · ')}</p>`).join('')}<button type="button" class="b" data-a="repete">Repetir igual</button></section>` : ''}
    <form data-f="tec" id="fTec">${K.ps.map(p => `${K.ps.length > 1 ? `<h3>${p.t}</h3>` : ''}${p.campos.map(c => campo(p, c)).join('')}`).join('')}<label>Anotação desta visita<textarea name="obs" rows="2" maxlength="300" placeholder="${esc(RM.dica.tec)}">${esc(K.t.obs || '')}</textarea></label></form>`; };
  const pinta = () => { const c = $('#folha .tec-c'); if (c) c.innerHTML = corpo(); };

  // ---------- tempo do atendimento ----------
  const depois = a => doDia(a.data).filter(x => vivos(x) && x.id !== a.id && x.hora > a.hora)[0];
  function relogio() {
    const e = $('#rel'); if (!e || !K) return para(); const a = K.a, ini = new Date(K.ini), m = Math.max(0, Math.floor((Date.now() - ini) / 6e4)), fim = min(ini.toTimeString().slice(0, 5)) + a.min, falta = a.min - m, px = depois(a), nh = min(new Date().toTimeString().slice(0, 5)), atraso = px ? Math.max(fim, nh) - min(px.hora) : 0;
    e.innerHTML = `<div class="rl"><b>${dur(m) || '0min'}</b><span>começou às ${ini.toTimeString().slice(0, 5)}<br>${falta >= 0 ? `faltam ${dur(falta) || '0min'} dos ${dur(a.min)}` : `passou ${dur(-falta)} do previsto`}</span></div><i class="${falta < 0 ? 'alem' : ''}"><u style="width:${Math.min(100, m / a.min * 100)}%"></u></i>${px ? `<p class="${atraso >= 10 ? 'at' : ''}">Depois: ${esc(pri(px.clienteNome))} às ${px.hora}${atraso >= 10 ? `, vai atrasar uns ${Math.ceil(atraso / 5) * 5} min` : ''}</p>` : '<p>Depois desta, sua agenda de hoje está livre.</p>'}<div class="linha">${px && atraso >= 10 ? `<button class="b" data-a="atraso" data-id="${px.id}" data-n="${Math.ceil(atraso / 5) * 5}">${I.zap}Avisar ${esc(pri(px.clienteNome))}</button>` : ''}<button class="b" data-a="copia" data-t="${esc(`Oi! Estou atendendo agora e te respondo assim que terminar.${S.loja.online?.ativo && !DB.demo ? ` Se quiser adiantar, meus horários livres estão aqui: ${linkPedido('', '')}` : ''}`)}">${I.copia}Copiar “estou atendendo”</button></div>`;
  }
  const para = () => { clearInterval(tic); tic = 0; trava?.release?.().catch(() => { }); trava = null; };
  A.atraso = async b => { const p = agDe(b.dataset.id), n = +b.dataset.n; b.disabled = true; try { await guarda(); } catch (e) { b.disabled = false; return falhou(e); } para(); folhaMsg(p.clienteTel, `Oi, ${pri(p.clienteNome)}! Hoje vou atrasar uns ${n} minutos. Consegue vir às ${hm(Math.ceil((min(p.hora) + n) / 5) * 5)}? Desculpe o transtorno.`, ''); };

  function abre(id, modo) {
    const a = certo(agDe(id)), t = structuredClone(a.tecnica || {}), ps = partes(a); K = { a, t, ps, modo, ini: a.comecouEm, mexeu: new Set(), tinha: new Set(Object.keys(t).filter(k => t[k]?.z)) }; for (const p of ps) { K.t[p.k] = K.t[p.k] || {}; const z = p.campos.find(c => c.k === 'z'); if (z && !K.t[p.k].z) K.t[p.k].z = [...z.ini]; } S.cli = a.clienteId || S.cli;
    folha(esc(a.clienteNome), `<p class="mut">${esc(nomeSv(a))}${modo ? '' : `, ${dBr(a.data)}`}</p>${modo ? '<section id="rel" class="rel"></section>' : ''}${alertaSaude(a)}<div class="tec-c">${corpo()}</div>${mod('fotos') && a.clienteId && cliDe(a.clienteId) ? `<div class="linha ft"><label class="b">${I.add}Foto antes<input type="file" accept="image/*" data-up="antes"></label><label class="b">${I.add}Foto depois<input type="file" accept="image/*" data-up="depois"></label></div>` : ''}`,
      modo ? `<button class="b" form="fTec">Guardar</button><button class="b pri verde" data-a="terminou">Terminou, receber</button>` : `<button class="b pri" form="fTec">Guardar ficha técnica</button>`);
    if (modo) { relogio(); clearInterval(tic); tic = setInterval(relogio, 15000); navigator.wakeLock?.request('screen').then(w => { if ($('#rel')) trava = w; else w.release(); }).catch(() => { }); }
  }
  A.comecar = async b => { const a = agDe(b.dataset.id); if (!a || a.status !== 'confirmado') return; if (!a.comecouEm) { b.disabled = true; const em = agora(); try { await DB.grava([['junta', 'agendamentos', a.id, { comecouEm: em }]]); Object.assign(agDe(a.id) || {}, { comecouEm: em }); } catch (e) { b.disabled = false; return falhou(e); } } abre(a.id, 1); };
  A.tecnica = b => abre(b.dataset.id, 0);
  A.zona = b => { le(); const z = K.t[b.dataset.p].z, i = +b.dataset.i; z[i] = Math.max(5, Math.min(18, z[i] + +b.dataset.n)); K.mexeu.add(b.dataset.p); $('#mapa').innerHTML = mapa(z); b.parentElement.querySelector('output').textContent = z[i]; };
  A.repete = () => { le(); const u = ultTec(K.a.clienteId, K.a.id); for (const p of K.ps) if (u[p.k]) { K.t[p.k] = structuredClone(u[p.k].t); if (K.t[p.k].z) K.mexeu.add(p.k); else { const z = p.campos.find(c => c.k === 'z'); if (z) K.t[p.k].z = [...z.ini]; } } pinta(); toast('Igual à última vez', 'ok'); $('#fTec').scrollIntoView({ block: 'nearest' }); };
  document.addEventListener('change', e => { const t = e.target; if (t.form?.id !== 'fTec') return; const [pk, ck] = t.name.split('_'), p = K.ps.find(x => x.k === pk), z = p?.campos.find(c => c.k === 'z'); if (ck !== 'efeito' || !z?.pre?.[t.value]) return; le(); K.t[pk].z = [...z.pre[t.value]]; K.mexeu.add(pk); $('#mapa').innerHTML = mapa(K.t[pk].z); $$('.zs output').forEach((o, i) => o.textContent = K.t[pk].z[i]); }); // o efeito já sugere o mapping
  async function guarda() {
    le(); const t = limpo(), a = K.a, c = cliDe(a.clienteId), ops = [['junta', 'agendamentos', a.id, { tecnica: t }]], recente = !visitas(a.clienteId).some(v => v.id !== a.id && v.data > a.data), g = RM.gostoDe?.(t) || {};
    if (c && recente && Object.keys(g).length) ops.push(['junta', 'clientes', c.id, g]); K.salvo = true; await DB.grava(ops); Object.assign(agDe(a.id) || {}, { tecnica: t }); }
  const aoFechar = () => { para(); if (K?.modo && !K.salvo && $('#fTec')) guarda().catch(falhou); }; // fechou no meio do atendimento: o que ela anotou não se perde
  F.tec = async () => { await guarda(); fecha(); desenha(); toast('Ficha técnica guardada', 'ok'); };
  A.terminou = async b => { b.disabled = true; try { await guarda(); para(); A.receber({ dataset: { id: K.a.id } }); } catch (e) { b.disabled = false; falhou(e); } };
  A.tecs = b => { const l = visitas(b.dataset.id).filter(temTec); folha('Fichas técnicas', l.map(a => `<section class="cx"><h3>${dBr(a.data)}, ${esc(nomeSv(a))}</h3>${verTec(a.tecnica)}<button class="b peq" data-a="tecnica" data-id="${a.id}">Corrigir</button></section>`).join('')); };

  // ---------- rotina do dia ----------
  const rot = () => ({ a: S.loja.rotina?.a || RM.rotina.a, f: S.loja.rotina?.f || RM.rotina.f }), feitas = () => S.loja.rotinaFeita?.d === hoje() ? S.loja.rotinaFeita : { d: hoje(), a: [], f: [] };
  function rotina() {
    if (!mod('rotina')) return ''; const l = doDia(hoje()); if (!l.length && !C.diaCfg(S.loja, hoje()).aberto) return '';
    const auto = l.length && !l.some(vivos) ? 'f' : 'a', k = S.rotK || auto, r = rot()[k], ft = feitas()[k] || [], n = r.filter(x => ft.includes(x)).length, ok = n >= r.length;
    return `<details id="rot" class="cx rot ${ok ? 'ok' : ''}" ${S.rotAb ? 'open' : ''}><summary><i style="--p:${r.length ? n / r.length : 1}">${ok ? I.ok : `<b>${n}</b>`}</i><span><b>${k === 'a' ? 'Antes de abrir' : 'Para fechar o dia'}</b><small>${ok ? 'Tudo pronto' : `${n} de ${r.length} feitos`}</small></span>${I.dir}</summary><div><div class="abas" role="group" aria-label="Rotina"><button data-a="rotK" data-k="a" aria-pressed="${k === 'a'}">Antes de abrir</button><button data-a="rotK" data-k="f" aria-pressed="${k === 'f'}">Para fechar</button></div>${r.map((x, i) => `<label class="tk"><input type="checkbox" data-rot="${k}" data-i="${i}" ${ft.includes(x) ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('')}<button class="b peq" data-a="rotEd">Mudar a lista</button></div></details>`;
  }
  A.rotK = b => { S.rotK = b.dataset.k; S.rotAb = true; desenha(); };
  document.addEventListener('toggle', e => { if (e.target.id === 'rot') S.rotAb = e.target.open; }, true);
  document.addEventListener('change', async e => { const t = e.target, k = t.dataset?.rot; if (!k) return; const x = rot()[k][+t.dataset.i], f = structuredClone(feitas()); f[k] = (f[k] || []).filter(y => y !== x).concat(t.checked ? [x] : []); S.loja = { ...S.loja, rotinaFeita: f }; try { await DB.grava([['junta', '/estudios', DB.bid, { rotinaFeita: f }]]); if (t.checked && rot()[k].every(y => f[k].includes(y))) { S.rotAb = false; toast(k === 'a' ? 'Tudo pronto para começar' : 'Dia fechado. Bom descanso!', 'ok'); } desenha(); } catch (er) { t.checked = !t.checked; falhou(er); } });
  A.rotEd = () => { const r = rot(); folha('Minha rotina', `<form data-f="rot" id="fRot"><p class="mut">Uma tarefa por linha. A lista recomeça sozinha todo dia.</p><label>Antes de abrir<textarea name="a" rows="6" maxlength="600">${esc(r.a.join('\n'))}</textarea></label><label>Para fechar o dia<textarea name="f" rows="6" maxlength="600">${esc(r.f.join('\n'))}</textarea></label></form>`, '<button class="b pri" form="fRot">Salvar</button>'); };
  F.rot = async (d, f) => { const l = k => [...new Set(d.get(k).split('\n').map(x => x.trim().slice(0, 80)).filter(Boolean))].slice(0, 12), r = { a: l('a'), f: l('f') }; if (!r.a.length || !r.f.length) erro(r.a.length ? f.f : f.a, 'Deixe pelo menos uma tarefa'); await DB.grava([['junta', '/estudios', DB.bid, { rotina: r }]]); S.loja = { ...S.loja, rotina: r }; fecha(); desenha(); toast('Rotina salva', 'ok'); };

  // ---------- resumo do dia: quantas, até que horas e as janelas livres ----------
  function resumoDia() {
    const l = doDia(hoje()), v = l.filter(vivos); if (!l.length) return ''; if (!v.length) return `<p class="dia-r">${plural(l.length, 'cliente atendida', 'clientes atendidas')} hoje. Dia encerrado.</p>`;
    const fim = Math.max(...v.map(a => min(a.hora) + certo(a).min)), ag = min(new Date().toTimeString().slice(0, 5)), cf = C.diaCfg(S.loja, hoje()), oc = [...l.map(a => [min(a.hora), min(a.hora) + certo(a).min]), ...S.bloqueios.filter(b => b.data === hoje()).map(b => [min(b.ini), min(b.fim)]), ...(cf.pausa ? [[min(cf.pIni), min(cf.pFim)]] : [])].sort((x, y) => x[0] - y[0]), j = []; let t = Math.max(min(oc[0][0] ? hm(oc[0][0]) : '00:00'), Math.ceil(ag / 30) * 30);
    for (const [i, f] of oc) { if (i - t >= 60 && i <= fim) j.push([t, i]); t = Math.max(t, f); }
    return `<p class="dia-r"><b>${plural(v.length, 'cliente', 'clientes')}</b> até às ${hm(fim)}${j.length ? `. Livre das ${j.slice(0, 2).map(([a, b]) => `${hm(a)} às ${hm(b)}`).join(' e das ')}` : ''}.</p>`;
  }

  // ---------- material aberto vence ----------
  const vence = m => m.abertoEm && +m.dura ? soma(m.abertoEm, +m.dura) : '', venceTx = m => { const v = vence(m); if (!v) return ''; const n = dias(hoje(), v); return n < 0 ? `venceu há ${plural(-n, 'dia', 'dias')}` : n === 0 ? 'vence hoje' : n <= 7 ? `vence em ${plural(n, 'dia', 'dias')}` : `vale até ${dBr(v).slice(0, 5)}`; };
  const vencendo = () => S.materiais.filter(m => vence(m) && dias(hoje(), vence(m)) <= 3);

  // ---------- tempo real de cada serviço ----------
  function amostras() {
    const o = {}; for (const a of S.ags) if (a.status === 'atendido' && a.comecouEm && a.terminouEm && a.servicos?.length === 1) { const m = (Date.parse(a.terminouEm) - Date.parse(a.comecouEm)) / 6e4; if (m >= 5 && m < 480) (o[a.servicos[0]] = o[a.servicos[0]] || []).push(m); }
    return o;
  }
  const mediana = v => Math.round([...v].sort((a, b) => a - b)[Math.floor(v.length / 2)] / 5) * 5, medias = () => Object.fromEntries(Object.entries(amostras()).filter(x => x[1].length >= 3).map(([k, v]) => [k, mediana(v)]));
  function tempos() {
    const o = amostras();
    const l = Object.entries(o).filter(x => x[1].length >= 3).map(([id, v]) => { const s = S.svTodos.find(x => x.id === id), md = [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)]; return s && { s, md: Math.round(md / 5) * 5, n: v.length }; }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 6);
    return l.length ? `<section class="cx"><h2>Quanto tempo você leva</h2><p class="mut">Pelo botão Começar, nas últimas visitas.</p>${l.map(({ s, md }) => { const d = md - s.min; return `<button class="li" data-a="sv" data-id="${s.id}"><span><b>${esc(s.nome)}</b><small>Na agenda: ${dur(s.min)}</small></span><strong class="${d > 10 ? 'ruim' : 'bom'}">${dur(md)}</strong></button>`; }).join('')}</section>` : '';
  }
  return { rotina, resumoDia, vence, venceTx, vencendo, tempos, medias, verTec, temTec, ultTec, aoFechar };
}
