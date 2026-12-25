// Cartão de papel (passa para o cartão fidelidade o que já estava marcado) e carnê (serviço fiado em parcelas)
import * as C from './core.js?v=55';
const { $, esc, hoje, soma, brl, num, cent, dBr, dias, plural, novoId, telLimpo, telOk, telBr, I, FORMAS, toast } = C;

// ---------- contas do carnê (sem tela, para poder testar) ----------
export const CADA = [['mes', 'Todo mês'], ['15', 'A cada 15 dias'], ['7', 'Toda semana']];
// todo mês mantém o dia do 1º vencimento; dia que não existe no mês vira o último dia dele
export const vence = (ini, i, cada) => { if (cada !== 'mes') return soma(ini, i * +cada); const [a, m, d] = ini.split('-').map(Number), u = new Date(a, m + i, 0).getDate(), x = new Date(a, m - 1 + i, Math.min(d, u)); return C.ymd(x); };
// as parcelas somam exatamente o valor: os centavos que sobram vão na primeira
export const divide = (v, n) => { const c = Math.round(v * 100), b = Math.floor(c / n); return Array.from({ length: n }, (_, i) => (b + (i ? 0 : c - b * n)) / 100); };
export const parcelas = (gid, { nome, clienteId, desc, valor, n, ini, cada, em }, pagas = 0) => divide(valor, n).map((v, i) => ['set', 'areceber', i ? `${gid}_${i + 1}` : gid, { nome, clienteId, valor: v, cheio: v, venc: vence(ini, i, cada), desc, em, ...(n > 1 ? { carne: gid, n: i + 1, de: n } : {}), ...(i < pagas ? { pagoEm: em, antes: true } : {}) }]);
export const resumoN = (v, n, ini, cada) => { const p = divide(v, n); return `${p[0] === p[n - 1] ? `${n}x de ${brl(p[0])}` : `1ª de ${brl(p[0])} e ${n - 1}x de ${brl(p[1])}`}`; };

export function ligar({ S, A, F, H, DB, folha, fecha, desenha, erro, falhou, salvaLoja, cliDe, achaCli, pri, agora, din, sel, selos, noLink, vivos, segura, folhaMsg, abreAg, visitas }) {
  // ---------- cartão de papel ----------
  let K;
  const base = c => c ? selos(c).bruto - (+c.selosAntes || 0) : 0, meta = () => K.m;
  const marcas = () => `<div class="selos toca" style="--n:${Math.min(5, meta())}" role="group" aria-label="Marcas do cartão">${Array.from({ length: meta() }, (_, i) => `<button type="button" class="${i < K.n ? 'on' : ''}" data-a="ppN" data-n="${i + 1}" aria-pressed="${i < K.n}" aria-label="${plural(i + 1, 'marca', 'marcas')}">${I.selo}</button>`).join('')}</div><p class="par"><span>No cartão dela</span><b>${K.n} de ${meta()}</b></p>`;
  const pintaK = () => { $('#ppM').innerHTML = marcas(); };
  const escolhe = c => { K.cli = c.id; K.n = selos(c).n; };
  const abreP = foco => {
    const c = cliDe(K.cli), fd = S.loja.fidelidade || {};
    folha(K.so ? 'Corrigir cartão' : 'Cartão de papel', `${K.feitos.length ? `<p class="cl-ok">${K.feitos.map(x => `${esc(x[0])}: ${x[1]} de ${x[2]}`).join('<br>')}</p>` : ''}<form data-f="papel" id="fPp">${K.so ? `<p class="mut">${esc(c.nome)}</p>` : `<label>Cliente<input name="nome" autocomplete="off" maxlength="70" placeholder="Nome" value="${esc(c?.nome || '')}"></label><div id="ppS"></div><label>WhatsApp, se tiver<input name="tel" inputmode="tel" placeholder="(74) 9 0000-0000" value="${esc(telBr(c?.tel))}"></label>`}
      <fieldset><legend>Quantas marcas o cartão já tem?</legend><div id="ppM">${marcas()}</div></fieldset><p class="mut">Toque na última marca do cartão. As próximas entram sozinhas quando você receber o atendimento.</p>
      ${K.so ? '' : `<details class="ppd"><summary>Completa com ${meta()}: ${esc(fd.premio || 'sem prêmio definido')}</summary><div class="par2"><label>Marcas para ganhar<input name="meta" inputmode="numeric" value="${meta()}" maxlength="2"></label><label>Prêmio<input name="premio" maxlength="60" value="${esc(fd.premio || '')}"></label></div></details>`}</form>`,
      K.so ? '<button class="b pri" form="fPp">Salvar</button>' : '<button class="b" form="fPp" value="ag">Salvar e marcar horário</button><button class="b pri" form="fPp">Salvar</button>');
    const f = $('#fPp'); if (K.so) return; if (foco) f.nome.focus();
    f.nome.oninput = e => { K.cli = ''; const q = e.target.value.trim().toLowerCase(); $('#ppS').innerHTML = q.length > 1 ? S.clientes.filter(x => !x.removida && x.nome.toLowerCase().includes(q)).slice(0, 4).map(x => `<button type="button" class="li" data-a="ppCli" data-id="${x.id}"><span><b>${esc(x.nome)}</b><small>${telBr(x.tel) || 'Sem telefone'}</small></span></button>`).join('') : ''; };
    f.meta.onchange = e => { K.m = Math.min(30, Math.max(2, Math.round(num(e.target.value)) || 10)); e.target.value = K.m; K.n = Math.min(K.n, K.m); pintaK(); };
  };
  A.papel = b => { const c = cliDe(b?.dataset?.id); K = { cli: '', n: 0, so: !!c, feitos: [], m: +S.loja.fidelidade?.meta || 10 }; if (c) escolhe(c); abreP(); };
  A.ppN = b => { const n = +b.dataset.n; K.n = K.n === n ? n - 1 : n; pintaK(); $(`#ppM [data-n="${n}"]`)?.focus(); };
  A.ppCli = b => { const c = cliDe(b.dataset.id), f = $('#fPp'); escolhe(c); f.nome.value = c.nome; f.tel.value = telBr(c.tel); $('#ppS').innerHTML = ''; pintaK(); };
  let vaiAg = false; document.addEventListener('click', e => { const b = e.target.closest('[form=fPp]'); if (b) vaiAg = b.value === 'ag'; }, true);
  F.papel = async (d, f) => {
    let c = cliDe(K.cli), nome = c?.nome, tel = c?.tel || '';
    if (!K.so) {
      nome = d.get('nome').trim(); tel = telLimpo(d.get('tel')); if (nome.length < 2) erro(f.nome, 'Escreva o nome dela'); if (tel && !telOk(tel)) erro(f.tel, 'Confira o telefone, com DDD');
      if (!c) { c = achaCli(nome, tel); if (c) { K.cli = c.id; if (selos(c).n > K.n) { K.n = selos(c).n; pintaK(); erro(null, `${c.nome} já tem ${plural(K.n, 'marca', 'marcas')} aqui. Confira e salve de novo`); } } }
      if (!c && !K.n) erro(null, 'Toque nas marcas que o cartão já tem');
      const o = tel && S.clientes.find(x => !x.removida && x.tel === tel); if (o && c && o.id !== c.id) erro(f.tel, `Esse telefone já é de ${o.nome}`);
      const m = Math.min(30, Math.max(2, Math.round(num(d.get('meta'))) || 10)), pr = d.get('premio').trim(); if (m !== (+S.loja.fidelidade?.meta || 10) || pr !== (S.loja.fidelidade?.premio || '')) { await salvaLoja({ fidelidade: { meta: m, premio: pr } }); S.loja = { ...S.loja, fidelidade: { meta: m, premio: pr } }; } K.m = m; K.n = Math.min(K.n, m);
    }
    const id = c?.id || novoId(), sx = c && selos(c), igual = c && sx.n === K.n, novo = { ...(c || { criadoEm: hoje(), resgates: 0 }), nome: c?.nome || nome, tel: tel || c?.tel || '', selosAntes: igual ? +c.selosAntes || 0 : K.n - base(c) }; delete novo.id;
    const cc = { id, ...novo }, links = c ? S.ags.filter(a => a.clienteId === id && vivos(a) && a.data >= hoje()).map(a => ['junta', 'acompanhar', a.id, noLink(cc)]) : [];
    await DB.grava([c ? ['junta', 'clientes', id, { tel: novo.tel, selosAntes: novo.selosAntes }] : ['set', 'clientes', id, novo], ...links]);
    if (c) Object.assign(c, novo); else if (!cliDe(id)) S.clientes = [...S.clientes, cc];
    desenha(); if (K.so) { fecha(); return toast('Cartão corrigido', 'ok'); }
    if (vaiAg) { vaiAg = false; toast(`Cartão de ${pri(cc.nome)} salvo`, 'ok'); return abreAg({ nome: cc.nome, tel: cc.tel, cli: id, data: soma(hoje(), 1), hora: '' }); }
    K.feitos.push([pri(cc.nome), K.n, K.m]); K.cli = ''; K.n = 0; abreP(); toast('Salvo. Pode passar a próxima', 'ok');
  };

  // ---------- carnê ----------
  const doCarne = g => S.areceber.filter(r => r.carne === g).sort((a, b) => a.n - b.n);
  const sit = r => r.pagoEm ? `<small class="bom">${r.antes ? 'Já estava paga' : `Paga em ${dBr(r.pagoEm.slice(0, 10))}`}</small>` : `<small class="${r.venc < hoje() ? 'ruim' : ''}">${r.venc < hoje() ? `Atrasada há ${plural(dias(r.venc, hoje()), 'dia', 'dias')}` : r.venc === hoje() ? 'Vence hoje' : `Vence ${dBr(r.venc)}`}${r.valor < r.cheio ? `, falta ${brl(r.valor)}` : ''}</small>`;
  const linha = r => { const l = doCarne(r.carne), ab = l.filter(x => !x.pagoEm); return `<div class="li lrec"><button class="cab" data-a="carne" data-id="${esc(r.carne)}"><b>${esc(r.nome)}</b><small>${esc(r.desc)}</small><small class="${r.venc < hoje() ? 'ruim' : ''}">Parcela ${r.n} de ${r.de}, ${r.venc < hoje() ? `atrasada há ${plural(dias(r.venc, hoje()), 'dia', 'dias')}` : `vence ${dBr(r.venc)}`}</small></button><strong>${brl(r.valor)}<small>de ${brl(ab.reduce((t, x) => t + x.valor, 0))}</small></strong><button class="b peq" data-a="msg" data-t="receber" data-rec="${r.id}" aria-label="Lembrar pelo WhatsApp">${I.zap}</button><button class="b peq" data-a="carne" data-id="${esc(r.carne)}">Ver carnê</button><button class="b peq pri" data-a="pagouRec" data-id="${r.id}">Pagou</button></div>`; };
  // cada carnê vira uma linha só, com a próxima parcela em aberto
  const lista = (l, solta) => { const vi = new Set(); return l.map(r => !r.carne ? solta(r) : vi.has(r.carne) ? '' : (vi.add(r.carne), linha(l.filter(x => x.carne === r.carne).sort((a, b) => a.n - b.n)[0]))).join(''); };
  A.carne = b => {
    const g = b.dataset.id, l = doCarne(g); if (!l.length) return toast('Esse carnê não existe mais'); const ab = l.filter(r => !r.pagoEm), falta = cent(ab.reduce((t, r) => t + r.valor, 0));
    folha(`Carnê de ${esc(pri(l[0].nome))}`, `<p class="mut">${esc(l[0].desc)}, ${brl(cent(l.reduce((t, r) => t + r.cheio, 0)))} em ${l.length}x</p><div class="visor"><span>${falta ? 'Falta pagar' : 'Situação'}</span><b>${falta ? brl(falta) : 'Quitado'}</b></div><p class="cbar" role="img" aria-label="${l.length - ab.length} de ${l.length} pagas">${l.map(r => `<i class="${r.pagoEm ? 'on' : ''}"></i>`).join('')}</p><div class="lista">${l.map(r => `<div class="li"><span><b>${r.n}ª parcela, ${brl(r.cheio)}</b>${sit(r)}</span>${r.pagoEm ? I.ok : `<button class="b peq ${r === ab[0] ? 'pri' : ''}" data-a="pagouRec" data-id="${r.id}">Pagou</button>`}</div>`).join('')}</div>${g.startsWith('ag_') ? '<p class="mut">Veio de um atendimento. Para desfazer, abra o atendimento.</p>' : segura('apagaCarne', g, 'Apagar carnê')}`, `<button class="b pri" data-a="carneZap" data-id="${esc(g)}">${I.zap}Mandar no WhatsApp</button>`);
  };
  A.carneZap = b => {
    const l = doCarne(b.dataset.id), falta = cent(l.filter(r => !r.pagoEm).reduce((t, r) => t + r.valor, 0)), o = S.loja.online || {};
    folhaMsg(cliDe(l[0].clienteId)?.tel, `Oi, ${pri(l[0].nome)}! Seu carnê de ${l[0].desc}:\n\n${l.map(r => `${r.n}ª, ${dBr(r.venc)}, ${brl(r.cheio)}${r.pagoEm ? ': paga' : r.valor < r.cheio ? `: falta ${brl(r.valor)}` : ''}`).join('\n')}\n\n${falta ? `Falta ${brl(falta)}.${o.pixChave ? `\nPix: ${o.pixChave}` : ''}` : 'Está tudo pago. Obrigada!'}`, '');
  };
  H.apagaCarne = async g => { const l = doCarne(g); await DB.grava(l.map(r => ['del', 'areceber', r.id])); fecha(); toast('Carnê apagado. O que já entrou continua no caixa.', 'ok'); };

  let N; const hojeMes = () => vence(hoje(), 1, 'mes');
  const passo = (a, v, t) => `<div class="passo"><button type="button" data-a="${a}" data-n="-1" aria-label="Menos">−</button><output>${v}</output><button type="button" data-a="${a}" data-n="1" aria-label="Mais">+</button></div>`;
  // bloco de parcelas usado aqui e na tela de receber
  const escolheN = (a, n, cada, ini, v, pagas) => `<div class="cl-arte"><span><b>Parcelas</b><small>${n > 1 && v > 0 ? resumoN(v, n) : 'De uma vez só'}</small></span>${passo(a, `${n}x`)}</div>${n > 1 ? `${sel('cada', 'Vence', cada, CADA)}` : ''}<label>${n > 1 ? '1º vencimento' : 'Vai pagar em'}<input type="date" name="venc" value="${ini}" ${pagas === undefined ? `min="${hoje()}"` : ''}></label>${n > 1 && ini ? `<p class="mut vcs">${Array.from({ length: n }, (_, i) => `${i + 1}ª ${dBr(vence(ini, i, cada)).slice(0, 5)}`).join(' · ')}</p>` : ''}`;
  const leN = () => { const f = $('#fCa'); N.nome = f.nome.value; N.tel = f.tel.value; N.desc = f.desc.value; N.v = cent(Math.max(0, num(f.valor.value))); N.ent = cent(Math.max(0, num(f.ent.value))); N.fe = f.fe?.value || N.fe; N.cada = f.cada?.value || N.cada; N.ini = f.venc.value; };
  const pintaN = abre => {
    const v = cent(Math.max(0, N.v - N.ent)), pago = divide(v, N.n).slice(0, N.p).reduce((t, x) => t + x, 0);
    const h = `<form data-f="carne" id="fCa"><label>Cliente<input name="nome" autocomplete="off" maxlength="70" placeholder="Nome" value="${esc(N.nome)}"></label><div id="caS"></div><label>WhatsApp<input name="tel" inputmode="tel" placeholder="(74) 9 0000-0000" value="${esc(N.tel)}"></label><label>Serviço<input name="desc" maxlength="60" list="caL" placeholder="O que ela fez" value="${esc(N.desc)}"></label><datalist id="caL">${S.servicos.map(s => `<option value="${esc(s.nome)}">`).join('')}</datalist><div class="par2">${din('valor', 'Valor total', N.v)}${din('ent', 'Entrada de hoje', N.ent)}</div><div id="caE">${N.ent ? sel('fe', 'Como pagou a entrada', N.fe, Object.entries(FORMAS).filter(x => x[0] !== 'fiado')) : ''}</div>${escolheN('caN', N.n, N.cada, N.ini, v, N.p)}
      <div class="cl-arte"><span><b>Já pagou antes</b><small>${N.n > 1 ? 'Parcelas marcadas no papel' : 'Só com 2 parcelas ou mais'}</small></span>${passo('caP', N.p)}</div><div class="visor"><span>Falta pagar</span><b>${brl(cent(v - pago))}</b></div></form>`;
    if (abre === 'so') { // valor ou data mudou: troca só os textos, sem mexer no campo em que ela está digitando
      const t = document.createElement('div'); t.innerHTML = h; ['.cl-arte small', '.vcs', '.visor b'].forEach(q => { const de = [...t.querySelectorAll(q)]; document.querySelectorAll('#fCa ' + q).forEach((e, i) => { if (de[i]) e.textContent = de[i].textContent; }); }); if (!!$('#caE').firstChild !== !!N.ent) $('#caE').innerHTML = t.querySelector('#caE').innerHTML; return;
    }
    if (abre) folha('Novo carnê', h, '<button class="b pri" form="fCa">Salvar carnê</button>'); else { const cp = $('#folha .cp'), y = cp.scrollTop; cp.innerHTML = h; cp.scrollTop = y; }
    $('#fCa').nome.oninput = e => { N.cli = ''; const q = e.target.value.trim().toLowerCase(); $('#caS').innerHTML = q.length > 1 ? S.clientes.filter(x => !x.removida && x.nome.toLowerCase().includes(q)).slice(0, 4).map(x => `<button type="button" class="li" data-a="caCli" data-id="${x.id}"><span><b>${esc(x.nome)}</b><small>${telBr(x.tel) || 'Sem telefone'}</small></span></button>`).join('') : ''; };
  };
  A.novoCarne = b => { const c = cliDe(b?.dataset?.cli), u = c && visitas(c.id)[0]; N = { cli: c?.id || '', nome: c?.nome || '', tel: telBr(c?.tel) || '', desc: u?.itens?.map(i => i.nome).join(' + ').slice(0, 60) || (S.servicos.length === 1 ? S.servicos[0].nome : ''), v: 0, ent: 0, fe: 'pix', n: 2, p: 0, cada: 'mes', ini: hojeMes() }; pintaN(1); };
  A.caCli = b => { leN(); const c = cliDe(b.dataset.id); N.cli = c.id; N.nome = c.nome; N.tel = telBr(c.tel); pintaN(); };
  A.caN = b => { leN(); N.n = Math.min(12, Math.max(1, N.n + +b.dataset.n)); N.p = Math.min(N.p, N.n - 1); poeIni(); pintaN(); $(`#fCa [data-a=caN][data-n="${b.dataset.n}"]`)?.focus({ preventScroll: true }); };
  A.caP = b => { leN(); N.p = Math.min(N.n - 1, Math.max(0, N.p + +b.dataset.n)); poeIni(); pintaN(); $(`#fCa [data-a=caP][data-n="${b.dataset.n}"]`)?.focus({ preventScroll: true }); };
  document.addEventListener('change', e => { if (e.target.form?.id === 'fCa' && ['valor', 'ent', 'cada', 'venc'].includes(e.target.name)) { if (e.target.name === 'venc') N.mexeu = 1; leN(); if (e.target.name === 'cada') poeIni(); pintaN('so'); } });
  // sem data escolhida: a próxima parcela em aberto cai no próximo período, e as já pagas ficam para trás
  const poeIni = () => { if (N.mexeu) return; N.ini = N.cada === 'mes' ? vence(hoje(), 1 - N.p, 'mes') : soma(hoje(), +N.cada * (1 - N.p)); const c = $('#fCa')?.venc; if (c) c.value = N.ini; };
  F.carne = async (d, f) => {
    leN(); const nome = N.nome.trim(), tel = telLimpo(N.tel), desc = N.desc.trim(), v = cent(N.v - N.ent); if (nome.length < 2) erro(f.nome, 'Escreva o nome da cliente'); if (!telOk(tel)) erro(f.tel, 'Coloque o WhatsApp, com DDD, para poder lembrar'); if (desc.length < 2) erro(f.desc, 'Escreva o serviço');
    if (!(N.v > 0)) erro(f.valor, 'Coloque o valor total'); if (!(v > 0)) erro(f.ent, 'A entrada já paga tudo. Não precisa de carnê'); if (!N.ini) erro(f.venc, 'Escolha o vencimento'); if (divide(v, N.n)[N.n - 1] < .01) erro(f.valor, 'Valor baixo demais para tantas parcelas');
    const o = S.clientes.find(x => !x.removida && x.tel === tel), c = cliDe(N.cli) || o || S.clientes.find(x => !x.removida && !x.tel && x.nome.toLowerCase() === nome.toLowerCase()); if (o && c && o.id !== c.id) erro(f.tel, `Esse telefone já é de ${o.nome}`);
    const id = c?.id || novoId(), g = novoId(), nm = c?.nome || nome;
    await DB.grava([...(c ? c.tel === tel ? [] : [['junta', 'clientes', id, { tel }]] : [['set', 'clientes', id, { nome, tel, criadoEm: hoje(), resgates: 0 }]]), ...parcelas(g, { nome: nm, clienteId: id, desc, valor: v, n: N.n, ini: N.ini, cada: N.cada, em: agora() }, N.p),
      ...(N.ent ? [['set', 'caixa', 'ent_' + g, { tipo: 'entrada', data: hoje(), valor: N.ent, liquido: cent(N.ent * (1 - (+(S.loja.cartao?.taxas || {})[N.fe === 'debito' ? 'debito' : N.fe === 'credito' ? 1 : ''] || 0) / 100)), forma: N.fe, parcelas: 1, desc: `Entrada, ${desc}`, nome: nm, em: agora() }]] : [])]);
    fecha(); toast(N.n > 1 ? 'Carnê salvo' : 'Anotado em A receber', 'ok');
  };
  return { lista, escolheN };
}
