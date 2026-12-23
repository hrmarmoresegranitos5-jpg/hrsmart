// Pedir mudança à HR Smart (fotos com legenda, acompanhamento e aviso de "atendemos") e teste grátis.
// Fotos: /envios (com `pedido` e `ordem`) + /partes; pedido: /hrsm_pedidos. Só a dona e a HR Smart leem (regras do banco). O painel apaga as fotos quando resolve.
import { DB } from './db.js?v=32';
import { $, esc, I, brl, dias, soma, hoje, dBr, toast, plural, novoId, reduzFoto, wa, telOk } from './core.js?v=32';
import { RM } from './ramos.js?v=32';
I.suporte = I.hoje.replace(/>.*</s, '><path d="M4 6.500A1.500 1.500 0 0 1 5.500 5h13A1.500 1.500 0 0 1 20 6.500v8a1.500 1.500 0 0 1-1.500 1.500H12l-4.500 3.500V16h-2A1.500 1.500 0 0 1 4 14.500z"/><path d="M12 8v5M9.500 10.500h5"/><');
const AV = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev', MAX = 6;
const TIPOS = [['funcao', 'Quero uma função nova'], ['naoGostou', 'Não gostei de algo'], ['desligar', 'Esconder o que não uso'], ['outro', 'Outra coisa']];
const NT = { funcao: 'Função nova', naoGostou: 'Não gostou', desligar: 'Esconder algo', outro: 'Pedido' };
const le = k => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, guarda = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v.slice(-80))); } catch { } };

export function ligar({ S, A, folha, fecha, ir, pede }) {
  const limpo = () => ({ tipo: 'funcao', texto: '', fotos: [] }); let P = limpo(), peds = [], foco = null;
  const agora = () => new Date().toISOString();

  // ---------- tela ----------
  const estado = p => p.status === 'resolvido' ? ['Atendido', 'atendido'] : p.fazendo ? ['Estamos fazendo', 'confirmado'] : ['Recebido', 'pendente'];
  const tela = () => `${cartao(1)}<section class="cx sup"><h2>O que você quer mudar?</h2><p class="mut">Tire um print da tela, escreva embaixo o que quer e mande. Chega na hora para a HR Smart.</p><button class="b pri cheio" id="supNovo" data-a="supNovo">${I.add}${P.texto || P.fotos.length ? 'Continuar meu pedido' : 'Novo pedido'}</button></section>
    <h2 class="sup-h">Meus pedidos</h2>${peds.length ? `<div class="lista">${peds.map(p => { const [t, c] = estado(p); return `<button class="li" data-a="supVer" data-id="${p.id}"><span><b>${esc(p.texto.split('\n')[0].slice(0, 90))}</b><small>${NT[p.tipo] || 'Pedido'}, ${dBr(p.em.slice(0, 10))}</small></span><span class="tag ${c}">${t}</span></button>`; }).join('')}</div>` : '<div class="vazio"><b>Nenhum pedido ainda</b><p>Tudo que você pedir fica aqui, com o andamento.</p></div>'}`;
  A.supVer = b => { const p = peds.find(x => x.id === b.dataset.id), [t] = estado(p); folha(t, `<blockquote class="balao">${esc(p.texto)}</blockquote><ol class="sup-p"><li class="ok"><b>Recebemos</b><small>${dBr(p.em.slice(0, 10))} às ${new Date(p.em).toTimeString().slice(0, 5)}</small></li><li class="${p.fazendo || p.status === 'resolvido' ? 'ok' : ''}"><b>Estamos fazendo</b></li><li class="${p.status === 'resolvido' ? 'ok' : ''}"><b>Atendido</b>${p.status === 'resolvido' ? `<small>${esc(p.resposta || '')}</small>` : ''}</li></ol>`, p.status === 'resolvido' && S.telas().includes(p.ir) ? `<button class="b pri" data-a="ir" data-v="${esc(p.ir)}">Ver agora</button>` : '<button class="b" data-a="fecha">Fechar</button>'); };

  // ---------- novo pedido ----------
  const fotoH = (f, i) => `<figure class="sup-f"><div class="sup-i" data-a="supMarca" data-i="${i}"><img src="${f.img}" alt="Foto ${i + 1}">${f.x != null ? `<i style="left:${f.x * 100}%;top:${f.y * 100}%"></i>` : ''}<em>${i + 1}</em></div><button type="button" class="ic sup-x" data-a="supTira" data-i="${i}" aria-label="Tirar a foto ${i + 1}">${I.x}</button><label>O que mudar nesta foto<textarea data-leg="${i}" rows="2" maxlength="180" placeholder="Ex.: esse botão podia ser maior">${esc(f.leg)}</textarea></label></figure>`;
  function form() {
    const c = $('#folha .cp'), y = c?.scrollTop || 0, ab = !!$('#fSup');
    const h = `<form id="fSup" onsubmit="return false"><fieldset><legend>Sobre o quê?</legend><div class="chips">${TIPOS.map(([k, t]) => `<label><input type="radio" name="tipo" value="${k}" ${P.tipo === k ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset><label>Conte o que você quer<textarea name="texto" rows="3" maxlength="600" placeholder="Ex.: queria ver o telefone da cliente direto na agenda">${esc(P.texto)}</textarea></label>
      <div class="sup-fs">${P.fotos.map(fotoH).join('')}</div>${P.fotos.length ? '<p class="mut">Toque na foto para circular o lugar exato.</p>' : ''}${P.fotos.length < MAX ? `<label class="b sup-add">${I.galeria}${P.fotos.length ? 'Mais fotos' : 'Pôr fotos ou prints'}<input type="file" accept="image/*" multiple id="supArq"></label>` : ''}<p class="mut peq">Se aparecer nome ou telefone de cliente, cubra antes. As fotos são apagadas quando o pedido é atendido.</p></form>`;
    if (ab) { c.innerHTML = h; c.scrollTop = y; } else folha('Pedir mudança', h, '<button class="b pri" data-a="supManda">Mandar para a HR Smart</button>');
    if (foco != null) { const t = $(`[data-leg="${foco}"]`); foco = null; t?.focus({ preventScroll: true }); t?.closest('figure').scrollIntoView({ block: 'nearest' }); }
  }
  A.supNovo = () => form();
  A.supTira = b => { P.fotos.splice(+b.dataset.i, 1); form(); };
  A.supMarca = b => { const e = window.event, f = P.fotos[+b.dataset.i], r = b.querySelector('img').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; if (f.x != null && Math.hypot((f.x - x) * r.width, (f.y - y) * r.height) < 34) f.x = f.y = null; else if (x >= 0 && x <= 1 && y >= 0 && y <= 1) { f.x = x; f.y = y; } form(); };
  document.addEventListener('input', e => { const t = e.target; if (!t.closest?.('#fSup')) return; if (t.dataset.leg) P.fotos[+t.dataset.leg].leg = t.value; if (t.name === 'texto') P.texto = t.value; if (t.name === 'tipo') P.tipo = t.value; const n = $('#supNovo'); if (n) n.lastChild.textContent = 'Continuar meu pedido'; });
  document.addEventListener('change', async e => {
    if (e.target.id !== 'supArq') return; const l = [...e.target.files], cabe = MAX - P.fotos.length; if (l.length > cabe) toast(`Cabem ${MAX} fotos por pedido`); const n = P.fotos.length; let ruim = 0;
    for (const a of l.slice(0, cabe)) try { P.fotos.push({ img: await reduzFoto(a, 1400, .84), leg: '', x: null, y: null }); } catch { ruim++; }
    if (ruim) toast('Uma foto não abriu. Tente outra.', 'erro'); if (P.fotos.length > n) foco = n; if ($('#fSup')) form();
  });
  const comMarca = f => f.x == null ? Promise.resolve(f.img) : new Promise((ok, no) => { const m = new Image(); m.onerror = no; m.onload = () => { const c = document.createElement('canvas'); c.width = m.naturalWidth; c.height = m.naturalHeight; const g = c.getContext('2d'), r = Math.min(c.width, c.height) * .085, w = Math.max(5, r * .13); g.drawImage(m, 0, 0); g.beginPath(); g.arc(f.x * c.width, f.y * c.height, r, 0, 7); g.lineWidth = w * 2; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = w; g.strokeStyle = '#e0261b'; g.stroke(); ok(c.toDataURL('image/jpeg', .84)); }; m.src = f.img; });

  async function manda({ tipo, texto, fotos = [] }, anda = () => { }) {
    if (!DB.demo && !navigator.onLine) throw 'net';
    const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), quem = { bid: DB.bid, empresa: S.loja.nome || '' };
    for (const [i, f] of fotos.entries()) {   // cada passo espera o anterior: a regra do banco confere o envio aberto antes de aceitar o pedaço
      anda(`Mandando foto ${i + 1} de ${fotos.length}…`); const d = (await comMarca(f)).split(',')[1], e = novoId();
      await DB.grava([['set', '/envios', e, { ...quem, nome: `foto-${i + 1}.jpg`, tipo: 'image/jpeg', tamanho: Math.round(d.length * .75), desc: f.leg.trim().slice(0, 180), partes: 1, status: 'enviando', por: DB.user.email, porNome: DB.user.nome || '', criadoEm: agora(), pedido: id, ordem: i }]]);
      if (!DB.demo) await DB.grava([['set', `/envios/${e}/partes`, '0', { d }]]);
      await DB.grava([['junta', '/envios', e, { status: 'ok' }]]);
    }
    anda('Mandando…');
    await DB.grava([['set', '/hrsm_pedidos', id, { bid: DB.bid, loja: S.loja.nome || '', sistema: 'unhas', tipo, texto: texto.slice(0, 600), nome: DB.user.nome || '', email: DB.user.email, whatsapp: S.loja.whatsapp || '', status: 'novo', em: agora() }]]);
    if (!DB.demo) DB.token().then(t => fetch(AV + '/hr/pedido', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, idToken: t }) })).catch(() => { });
    else { const r = (ms, d) => setTimeout(() => DB.grava([['junta', '/hrsm_pedidos', id, d]]), ms); r(5000, { fazendo: agora() }); r(14000, { status: 'resolvido', respostaTitulo: 'Atendemos seu pedido', resposta: 'Pronto! Fizemos do jeito que você pediu.', resolvidoEm: agora(), ir: 'ajustes' }); }
    return id;
  }
  A.supManda = async b => {
    const leg = P.fotos.map((f, i) => f.leg.trim() && `Foto ${i + 1}: ${f.leg.trim()}`).filter(Boolean).join('\n'), texto = P.texto.trim() || leg;
    if (texto.length < 3) { toast('Escreva o que você quer mudar', 'erro'); return $('#fSup [name=texto]').focus(); }
    const t = b.textContent; b.disabled = true;
    try { await manda({ ...P, texto }, x => b.textContent = x); P = limpo(); fecha(); ir('suporte'); aviso({ id: 'foi', tipo: 'ok', titulo: 'Pedido recebido', texto: DB.demo ? 'Na demonstração a resposta chega em alguns segundos, para você ver como fica.' : 'A HR Smart já foi avisada. Quando ficar pronto, o aviso aparece aqui.' }); }
    catch (x) { console.error(x); b.disabled = false; b.textContent = t; toast(x === 'net' ? 'Sem internet. Seu pedido continua aqui: mande quando voltar.' : 'Não consegui mandar. Tente de novo.', 'erro'); }
  };

  // ---------- avisos flutuantes ----------
  const aviso = o => window.HRAviso?.mostra(o);
  if (window.HRAviso) HRAviso.espera = () => document.getElementById('abertura') || document.getElementById('hrt') || !$('#folha').hidden || document.body.classList.contains('auth-wait');
  function confere() {
    const K = 'unhas_sup_' + DB.bid, v = le(K), marca = k => { const n = le(K); if (!n.includes(k)) guarda(K, [...n, k]); };
    peds.forEach(p => {
      if (p.status === 'resolvido') {
        if (p.visto || v.includes(p.id)) return; const tl = S.telas().includes(p.ir), feito = () => { marca(p.id); DB.grava([['junta', '/hrsm_pedidos', p.id, { visto: true, vistoEm: agora() }]]).catch(() => { }); };
        aviso({ id: p.id, tipo: 'ok', titulo: (p.respostaTitulo || 'Atendemos seu pedido').replace(/\s*\p{Extended_Pictographic}\uFE0F?/gu, ''), texto: p.resposta || '', cita: p.texto, tempo: 0, aoFechar: feito, acoes: [...(tl ? [{ t: 'Ver agora', pri: 1, faz: () => ir(p.ir) }] : []), { t: 'Entendi', pri: !tl }] });
        HRAviso?.celular('Atendemos seu pedido', p.resposta, p.id, '../kit/marca/hr-marca-192.png');
      } else if (p.fazendo && !v.includes(p.id + '_f')) { marca(p.id + '_f'); aviso({ id: p.id + '_f', tipo: 'info', titulo: 'Estamos fazendo o que você pediu', cita: p.texto, tempo: 8000 }); }
    });
  }

  // ---------- teste grátis ----------
  const teste = () => { const l = S.lic; if (l?.plano !== 'teste') return null; const de = (l.testeDe || S.loja.criadoEm || '').slice(0, 10); if (!de) return null; const n = +l.testeDias || 7; return { n, falta: n - Math.max(0, dias(de, hoje())), ate: soma(de, n - 1), valor: +l.valorMes || 0, contato: l.contato || '' }; };
  const quis = () => le('unhas_quis').includes(DB.bid) || peds.some(p => p.status === 'novo' && p.texto.startsWith(QUERO)), QUERO = 'Quero continuar com o sistema';
  const botao = t => quis() ? `<p class="mut">${I.ok} A HR Smart já sabe que você quer continuar.</p>` : `<button class="b pri" data-a="supQuero">Quero continuar</button>`;
  function cartao(grande) {
    const t = teste(); if (!t || t.falta < 1) return ''; const tx = t.falta === 1 ? 'Hoje é o último dia do teste' : `Faltam ${t.falta} dias de teste grátis`;
    return `<section class="cx tst"><div class="tst-l" style="--p:${(t.n - t.falta + 1) / t.n}"><i>${t.falta}</i><span><b>${tx}</b><small>Use à vontade até ${dBr(t.ate).slice(0, 5)}. ${t.valor ? `Depois, ${brl(t.valor)} por mês.` : 'Seus dados ficam guardados.'}</small></span></div>${grande || t.falta <= 3 ? `<footer>${botao()}${grande ? '' : '<button class="b" data-a="ir" data-v="suporte">Pedir mudança</button>'}</footer>` : '<footer><button class="b" data-a="ir" data-v="suporte">Quer mudar algo? Peça aqui</button></footer>'}</section>`;
  }
  A.supQuero = async b => { b.disabled = true; try { const t = teste(); await manda({ tipo: 'outro', texto: `${QUERO} depois do teste grátis${t?.valor ? `, por ${brl(t.valor)} por mês` : ''}.` }); guarda('unhas_quis', [...le('unhas_quis'), DB.bid]); aviso({ tipo: 'ok', titulo: 'Que bom!', texto: 'A HR Smart vai falar com você para combinar.' }); pede(); } catch { b.disabled = false; toast('Não consegui avisar. Confira a internet.', 'erro'); } };
  // acabou: nada se perde. Quem já marcou continua visível, para nenhuma cliente ficar na mão.
  const fim = () => { const t = teste(); if (!t || t.falta > 0) return ''; const l = S.ags.filter(a => a.data >= hoje() && a.status === 'confirmado').sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 20);
    return `<section class="cx tst-f"><h2>Seu teste grátis terminou</h2><p>Esperamos que tenha gostado. Seus dados estão guardados e voltam na hora que você continuar.${t.valor ? ` São ${brl(t.valor)} por mês.` : ''}</p>${botao()}${telOk(String(t.contato).replace(/^55(?=\d{10,11}$)/, '')) ? `<a class="b" target="_blank" rel="noopener" href="${esc(wa(String(t.contato).replace(/^55(?=\d{10,11}$)/, ''), `Oi! Sou do ${S.loja.nome}. Meu teste do sistema terminou e quero conversar.`))}">${I.zap}Falar com a HR Smart</a>` : ''}<button class="b" data-a="backup">Baixar cópia dos meus dados</button></section>${l.length ? `<h2 class="sup-h">Clientes já marcadas</h2><div class="lista">${l.map(a => `<div class="li"><time>${a.hora}</time><span><b>${esc(a.clienteNome)}</b><small>${dBr(a.data)}, ${esc((a.itens || []).map(i => i.nome).join(' + '))}</small></span></div>`).join('')}</div>` : ''}`; };
  function lembra() { const t = teste(); if (!t || ![1, 2].includes(t.falta) || quis()) return; const k = `${DB.bid}_${t.falta}_${hoje()}`; if (le('unhas_tst').includes(k)) return; guarda('unhas_tst', [...le('unhas_tst'), k]); aviso({ id: k, tipo: 'alerta', titulo: t.falta === 1 ? 'Hoje é o último dia do seu teste' : 'Seu teste termina amanhã', texto: 'Gostou? É só avisar que a gente deixa tudo ligado.', tempo: 0, acoes: [{ t: 'Quero continuar', pri: 1, faz: () => ir('suporte') }, { t: 'Depois' }] }); }

  let ouve; function ouvir() { if (ouve || !DB.bid) return; ouve = DB.ouve('/hrsm_pedidos', l => { peds = l.sort((a, b) => b.em.localeCompare(a.em)); confere(); if (S.v === 'suporte') pede(); }, ['bid', '==', DB.bid]); }
  return { ouvir, tela, cartao, fim, lembra, aviso };
}
