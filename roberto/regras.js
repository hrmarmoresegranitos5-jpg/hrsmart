// Regras do Armazém Roberto: o MESMO arquivo roda no aparelho (na hora, até sem internet) e no servidor (que decide).
// aplica(S, op, eu) muda S e devolve { erro } ou { mudou: ['ped/abc', ...] }. Dinheiro sempre em centavos.
import { simNao, semAcento } from './leitor.js';
import { querVoz } from './fala.js';
import { atende, novaAt, novoRasc, temMapa } from './atendente.js';
export const ETAPAS = { fila: 'Na fila', sep: 'Separando', pronto: 'Pronto', rota: 'Na rua', fim: 'Entregue', canc: 'Cancelado' };
export const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', fiado: 'Fiado' };
export const PAPEIS = { dono: 'Dono', atendente: 'Atendente', separador: 'Separador', entregador: 'Entregador' };
export const SETORES = ['Hortifruti', 'Açougue', 'Frios', 'Padaria', 'Mercearia', 'Bebidas', 'Limpeza', 'Higiene pessoal', 'Outros'];
export const dinheiro = c => (c < 0 ? '-' : '') + 'R$ ' + (Math.abs(Math.round(c || 0)) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+,)/g, '.');
export const qtdTxt = (q, un) => un === 'kg' ? (q < 1 ? Math.round(q * 1000) + ' g' : String(Math.round(q * 1000) / 1000).replace('.', ',') + ' kg') : q + ' un';
// a marca faz parte do nome que aparece para o cliente, para quem separa e no papel: "Arroz branco 5kg" + Fazenda = "Arroz branco Fazenda 5kg"
export const comMarca = (nome, m) => { if (!m || semAcento(nome).includes(semAcento(m))) return nome; const t = nome.match(/^(.*?)(\s+\d+([.,]\d+)?\s*(kg|g|ml|l|un|rolos)\b.*)$/i); return t ? t[1] + ' ' + m + t[2] : nome + ' ' + m; };
export const saudacao = h => { const x = new Date(h - 3 * 36e5).getUTCHours(); return x >= 5 && x < 12 ? 'Bom dia' : x >= 12 && x < 18 ? 'Boa tarde' : 'Boa noite'; };
export const diaDe = h => new Date(h - 3 * 36e5).toISOString().slice(0, 10); // Bahia, sem horário de verão
export const COL = ['prod', 'cli', 'conv', 'ped', 'bai', 'eq', 'dia', 'log', 'par'];
export const vazio = () => ({ loja: null, seq: 0, prod: {}, cli: {}, conv: {}, ped: {}, bai: {}, eq: {}, dia: {}, log: {}, par: {} });
export const valor = i => i.st === 'falta' ? 0 : Math.round(i.q * i.preco);
export const conta = p => { const prods = p.itens.reduce((s, i) => s + valor(i), 0), taxa = p.tipo === 'entrega' ? p.taxa || 0 : 0; return { prods, taxa, total: prods + taxa }; };
export const abertos = i => !i.st || i.st === 'espera';
const PODE = {
  dono: /./, atendente: /^(msg|ped|item|cli|prod\.falta|acerto|at\.assume)/,
  separador: /^(ped\.(pega|solta|pronto)|item\.|prod\.falta)/, entregador: /^(ped\.(sai|fim|volta))/,
};
export const temVoz = L => L?.tts !== false && L?.at?.voz !== false;
export const ultId = c => c.msgs.at(-1)?.id || '';
export const porLer = c => { const n = c.msgs.findIndex(m => m.id === c.at?.lido); return (n < 0 ? c.msgs.slice(-5) : c.msgs.slice(n + 1)).filter(m => m.de === 'c'); };
export const cuida = (S, c, h) => !!(S.loja?.at?.on && S.loja.zap !== 'mao' && c && !c.at?.humano && !(c.at?.pausa > h));
const T = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n), N = (v, a, b) => { v = Number(v); return Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a; }, ID = v => /^[A-Za-z0-9_-]{1,40}$/.test(v || '') ? v : '';
const dono = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;
export const TEXTOS = {
  oi: '{saudacao}! Que alegria receber sua mensagem! Aqui é do {loja}, e já vamos montar o seu pedido.',
  aceito: '{saudacao}! Pedido nº {num} anotado, {nome}!\n\n{itens}\n\nTotal aproximado: {total}. O valor certo sai depois de pesar e separar.\nAcompanhe: {link}',
  falta: '{saudacao}, {nome}! Está em falta: {item}.\nPode ser {troca} por {preco}?\nResponda 1 para SIM ou 2 para TIRAR do pedido.',
  tirou: '{saudacao}, {nome}! {item} está em falta hoje e saiu do pedido. O total já foi refeito.',
  saiu: '{saudacao}, {nome}! Boa notícia: seu pedido nº {num} saiu para entrega com {entregador}.\nTotal: {total} ({forma}).',
  pronto: '{saudacao}, {nome}! Seu pedido nº {num} está prontinho para retirar no {loja}.\nTotal: {total}.',
  fim: 'Pedido nº {num} entregue. Muito obrigado pela preferência, {nome}! Volte sempre!',
};
export function aplica(S, op, eu) {
  let nm = 0; const mudou = new Set(), h = op.h, põe = (c, id) => mudou.add(c + '/' + id), erro = e => ({ erro: e });
  if (eu.papel !== 'sistema' && !(PODE[eu.papel] || /^$/).test(op.t)) return erro('Seu acesso não permite isso.');
  const L = S.loja || {}, primeiro = n => { const l = String(n || 'cliente').trim().split(/\s+/); return /^(dona|seu|sr\.?|sra\.?|dr\.?|dra\.?)$/i.test(l[0]) && l[1] ? l[0] + ' ' + l[1] : l[0]; };
  const limpaGeo = g => g && Number.isFinite(+g.lat) && Number.isFinite(+g.lng) && Math.abs(g.lat) <= 90 && Math.abs(g.lng) <= 180 && (+g.lat || +g.lng) ? { lat: Math.round(g.lat * 1e6) / 1e6, lng: Math.round(g.lng * 1e6) / 1e6, ...(g.nome ? { nome: T(g.nome, 120) } : {}) } : null;
  const nota = (txt, ref = '') => { const id = op.i; S.log[id] = { id, h, quem: eu.nome, txt: T(txt, 200), ref }; põe('log', id); };
  const conversa = (tel, nome) => { let c = dono(S.conv, tel); if (!c) c = S.conv[tel] = { id: tel, tel, nome: nome || '', msgs: [], h, novas: 0, desde: 0 }; põe('conv', tel); return c; };
  const guardaMsg = (tel, de, txt, x = {}) => { const c = conversa(tel, x.nome); c.msgs.push({ id: x.id || op.i + '-' + nm++, de, txt: T(txt, 3000), h, ...(x.st ? { st: x.st } : {}), ...(x.quem ? { quem: x.quem } : {}), ...(x.tipo ? { tipo: x.tipo } : {}), ...(x.loc ? { loc: x.loc } : {}), ...(x.voz ? { voz: 1 } : {}), ...(x.midia ? { midia: T(x.midia, 100) } : {}) }); if (c.msgs.length > 150) c.msgs.splice(0, c.msgs.length - 150); c.h = h; return c; };
  // mensagem da loja: 'fila' = o servidor manda; 'mao' = a pessoa manda pelo WhatsApp do celular; 'ok' = demonstração
  const fala = (tel, txt, quem, tipo) => { if (!tel) return; const c = dono(S.conv, tel), ult = c && [...c.msgs].reverse().find(m => m.de === 'c'), dentro = ult && h - ult.h < 23.5 * 36e5; guardaMsg(tel, 'l', txt, { st: L.zap === 'api' ? dentro ? 'fila' : 'mao' : L.zap === 'demo' ? 'ok' : 'mao', quem, tipo, voz: temVoz(L) && c?.voz && L.zap !== 'mao' && dentro && tipo !== 'video' }); if (tipo === 'pedeloc' && c?.voz && temVoz(L) && dentro) { const m = S.conv[tel].msgs.at(-1); delete m.tipo; guardaMsg(tel, 'l', 'Toque no botão para mandar a localização.', { st: m.st, quem, tipo }); } };
  const avisa = (qual, p, x = {}) => { if ((L.avisos || {})[qual] === false) return; const c = conta(p), d = { saudacao: saudacao(h), loja: L.nome || 'mercado', num: p.num, nome: primeiro(p.nome), total: dinheiro(c.total), forma: FORMAS[p.pag] || 'a combinar', itens: p.itens.map(i => `• ${qtdTxt(i.q, i.un)} ${i.nome}`).join('\n'), link: (L.site || '') + '#a/' + p.id, entregador: primeiro(p.entNome), ...x }; fala(p.tel, ((L.textos || {})[qual] || TEXTOS[qual]).replace(/\{(\w+)\}/g, (_, k) => d[k] ?? '')); };
  const P = () => { const p = dono(S.ped, op.p); if (p) põe('ped', p.id); return p; };
  const fechado = p => p.st === 'fim' || p.st === 'canc';
  const limpaItem = i => { const pr = dono(S.prod, i.prod), un = pr ? pr.un : i.un === 'kg' ? 'kg' : 'un', q = N(i.q, 0, 9999); return { id: ID(i.id) || op.i + Math.abs(i.q * 7 | 0), prod: pr ? pr.id : '', nome: T(pr ? pr.nome : i.nome, 120), un, setor: pr ? pr.setor : 'Outros', q: un === 'kg' ? Math.round(q * 1000) / 1000 : Math.max(1, Math.round(q)), preco: Math.round(pr ? pr.preco : N(i.preco, 0, 1e7)), ...(i.nota ? { nota: T(i.nota, 160) } : {}), ...(i.sug ? { sug: 1 } : {}), ...(i.falta ? { falta: T(i.falta, 120) } : {}), ...(pr && pr.cod ? { cod: pr.cod } : {}) }; };
  const somaDia = (p, s) => { const k = diaDe(p.hFim), c = conta(p), d = S.dia[k] ||= { id: k, n: 0, total: 0, taxa: 0, min: 0, formas: {}, faltas: {}, vend: {} }; d.n += s; d.total += s * c.total; d.taxa += s * c.taxa; d.min += s * Math.round((p.hFim - p.h) / 6e4); d.formas[p.pag] = (d.formas[p.pag] || 0) + s * c.total; for (const i of p.itens) { if (i.falta || i.st === 'falta') { const n = i.falta || i.nome; d.faltas[n] = (d.faltas[n] || 0) + s; } if (i.sug && i.st !== 'falta') { d.sug = (d.sug || 0) + s * valor(i); d.nsug = (d.nsug || 0) + s; } if (i.st !== 'falta') d.vend[i.nome] = (d.vend[i.nome] || 0) + s * valor(i); } põe('dia', k); };
  const trocou = (p, i, sim) => { i.st = sim ? '' : 'falta'; if (sim) { const n = dono(S.prod, i.troca.prod); i.falta ||= i.nome; Object.assign(i, { prod: i.troca.prod, nome: i.troca.nome, un: i.troca.un, q: i.troca.q, preco: i.troca.preco, setor: n ? n.setor : i.setor, cod: n?.cod || '' }); } delete i.troca; delete i.aviso; };

  switch (op.t) {
    case 'msg.entra': { // só o servidor (WhatsApp) ou a demonstração
      if (eu.papel !== 'sistema' && !op.cola) return erro('Só o WhatsApp entra por aqui.'); if (op.cola && !T(op.txt, 3000)) return erro('Cole a mensagem do cliente.');
      const tel = T(op.tel, 20).replace(/\D/g, ''); if (!tel) return erro('Sem número.');
      const antes = dono(S.conv, tel); if (antes && op.id && antes.msgs.some(m => m.id === op.id)) return { mudou: [] };
      const nova = !op.cola && (!antes || h - antes.h > 6 * 36e5), antId = antes?.msgs.at(-1)?.id || '', c = guardaMsg(tel, op.eco ? 'l' : 'c', op.txt, { id: op.id, nome: T(op.nome, 60), tipo: op.tipo, loc: limpaGeo(op.loc), midia: op.midia, st: op.eco ? 'ok' : '' });
      if (op.eco) { if (c.at) c.at.pausa = h + 18e5; break; } { const v = querVoz(op.txt), curta = T(op.txt, 99).length < 4 || op.loc || op.tipo === 'aovivo'; if (v != null) { c.voz = v; c.vozFixa = 1; } else if (!c.vozFixa && !curta) c.voz = op.tipo === 'audio' || op.tipo === 'audioruim' ? 1 : 0; } // quem fala recebe voz; quem escreve recebe texto
      const cl = dono(S.cli, tel); if (cl) c.nome = cl.nome; else if (!c.nome && op.nome) c.nome = T(op.nome, 60); c.novas++;
      const r = simNao(op.txt), esp = Object.values(S.ped).filter(p => p.tel === tel && !fechado(p)).flatMap(p => p.itens.filter(i => i.st === 'espera' && i.troca).map(i => [p, i]));
      if (r && esp.length === 1) { trocou(...esp[0], r === 'sim'); põe('ped', esp[0][0].id); c.novas = Math.max(0, c.novas - 1); c.desde = h; if (c.at) c.at.lido = ultId(c); } // resposta clara a uma troca: resolve sozinho
      else if (cuida(S, c, h)) { if (!c.at || nova) c.at = { ...novaAt(), k: c.at?.k || 0, lido: antId }; }
      else if (nova && (L.avisos || {}).oi !== false && !esp.length) fala(tel, ((L.textos || {}).oi || TEXTOS.oi).replace('{saudacao}', saudacao(h)).replace('{loja}', L.nome || 'mercado'));
      break;
    }
    case 'msg.manda': { const txt = T(op.txt, 1500); if (!txt) return erro('Escreva a mensagem.'); const tl = T(op.tel, 20).replace(/\D/g, ''); fala(tl, txt, eu.nome); const c = S.conv[tl]; if (c?.at) c.at.pausa = h + 18e5; break; } // pessoa respondeu: a atendente espera 30 minutos
    case 'at.assume': { const c = dono(S.conv, op.tel); if (!c) return erro('Conversa não encontrada.'); c.at ||= novaAt(); if (op.on) { delete c.at.humano; c.at.pausa = 0; c.at.nent = 0; c.at.lido = ultId(c); } else c.at.humano = 'Com ' + eu.nome; põe('conv', op.tel); break; }
    case 'at.vez': { // a atendente responde tudo o que chegou desde a última vez
      if (eu.papel !== 'sistema') return erro('Só o sistema chama a atendente.'); const c = dono(S.conv, op.tel); if (!cuida(S, c, h) || !c.at) return { mudou: [] };
      const l = porLer(c); if (!l.length) return { mudou: [] }; c.at.lido = ultId(c); põe('conv', c.id);
      if (Object.values(S.ped).some(p => p.tel === c.id && !fechado(p) && p.itens.some(i => i.st === 'espera'))) { c.at.humano = 'Respondeu sobre uma troca'; c.novas = Math.max(1, c.novas); break; }
      if (h - (c.at.hn || 0) > 36e5) { c.at.hn = h; c.at.n = 0; } if (++c.at.n > 40) { c.at.humano = 'Muitas mensagens seguidas'; break; } // trava contra robô do outro lado
      const loc = [...l].reverse().find(m => m.loc)?.loc, r = atende(S, c, op.ia || l.filter(m => !m.loc && !['aovivo', 'audioruim'].includes(m.tipo)).map(m => m.txt).join('\n'), h, { loc, aovivo: !loc && l.some(m => m.tipo === 'aovivo'), ruim: l.every(m => m.tipo === 'audioruim') }), dentro = (x, k) => { const z = aplica(S, { ...x, i: op.i + k, h }, eu); (z.mudou || []).forEach(m => mudou.add(m)); return z; };
      if (r.fala) fala(c.id, r.fala, 'Atendente', r.video ? 'video' : r.pedeLoc ? 'pedeloc' : undefined); c.novas = 0;
      if (r.semMarca) { const k = diaDe(h), d = S.dia[k] ||= { id: k, n: 0, total: 0, taxa: 0, min: 0, formas: {}, faltas: {}, vend: {} }; d.marcas ||= {}; for (const m of r.semMarca) if (d.marcas[m] || Object.keys(d.marcas).length < 60) d.marcas[m] = (d.marcas[m] || 0) + 1; põe('dia', k); } // o dono vê o que pediram e a loja não vende
      if (r.poe) for (const [n, i] of r.poe.itens.entries()) dentro({ t: 'item.poe', p: r.poe.p, item: { ...i, id: 'x' + op.i.replace(/\W/g, '').slice(-14) + n } }, 'x' + n);
      if (r.poe) c.desde = h;
      if (r.pedido) { if (L.at.fecha === false) { c.at.r = { ...novoRasc(), ...r.pedido, obs: [r.pedido.obs].filter(Boolean) }; c.at.humano = 'Pedido pronto para você conferir'; c.novas = 1; fala(c.id, 'Tudo certo! A loja vai conferir e já começa a separar.', 'Atendente'); } else { const z = dentro({ t: 'ped.novo', p: op.p, tel: c.id, at: 1, ...r.pedido }, 'p'); if (z.erro) { c.at.humano = z.erro; c.novas = 1; } } }
      if (r.humano) { c.at.humano = r.humano; c.novas = Math.max(1, c.novas); } break;
    }
    case 'msg.foi': { const c = dono(S.conv, op.tel), m = c && c.msgs.find(x => x.id === op.id); if (!m) return erro('Mensagem não encontrada.'); m.st = ['ok', 'erro', 'fila'].includes(op.st) ? op.st : 'ok'; põe('conv', op.tel); break; }
    case 'msg.lida': { const c = dono(S.conv, op.tel); if (!c) break; c.novas = 0; if (op.resolve) c.desde = h; põe('conv', op.tel); break; }
    case 'ped.novo': {
      if (!ID(op.p)) return erro('Pedido inválido.'); if (dono(S.ped, op.p)) return { mudou: [] };
      const itens = (op.itens || []).slice(0, 200).filter(i => i.prod || i.nome).map((i, n) => ({ ...limpaItem(i), id: ID(i.id) || 'i' + n })); if (!itens.length) return erro('Coloque pelo menos um produto.');
      const tel = T(op.tel, 20).replace(/\D/g, ''), nome = T(op.nome, 60); if (!nome) return erro('Falta o nome do cliente.');
      const entrega = op.tipo !== 'retira', b = dono(S.bai, op.bai); if (entrega && !T(op.end, 200)) return erro('Falta o endereço da entrega.');
      const cl0 = dono(S.cli, tel); if (op.pag === 'fiado' && !(cl0 && cl0.fiado)) return erro('Este cliente não está liberado para fiado.');
      const p = S.ped[op.p] = { id: op.p, num: ++S.seq, h, tel, nome, st: 'fila', tipo: entrega ? 'entrega' : 'retira', end: T(op.end, 200), geo: entrega ? limpaGeo(op.geo) : null, mapa: entrega && temMapa(op.mapa) ? T(op.mapa, 400) : '', bai: b ? b.id : '', baiNome: b ? b.nome : '', taxa: entrega && b ? b.taxa : 0, pag: FORMAS[op.pag] ? op.pag : 'dinheiro', troco: Math.round(N(op.troco, 0, 1e7)), obs: T(op.obs, 300), itens, por: op.at ? 'Atendente virtual' : eu.nome };
      const livre = L.gratis && conta(p).prods >= L.gratis; if (livre) p.taxa = 0; mudou.add('seq/seq'); põe('ped', p.id);
      if (tel) { const cl = S.cli[tel] ||= { id: tel, tel, h, n: 0, total: 0, pref: {} }; Object.assign(cl, { nome, ...(p.end ? { end: p.end, bai: p.bai, geo: p.geo, mapa: p.mapa } : {}), ult: itens.map(i => ({ prod: i.prod, nome: i.nome, q: i.q, un: i.un, preco: i.preco })), hUlt: h }); põe('cli', tel); const c = conversa(tel, nome); c.nome = nome; c.novas = 0; c.desde = h; if (c.at) Object.assign(c.at, { r: novoRasc(), q: null, of: [], fim: 0 }, op.at ? {} : { humano: undefined, lido: ultId(c) }); if (op.at) { p.at = 1; fala(tel, `Pronto! Seu pedido é o nº ${p.num} e já está na fila de separação. Muito obrigada pela preferência!\nAcompanhe: ${(L.site || '') + '#a/' + p.id}`, 'Atendente'); } else avisa('aceito', p); }
      break;
    }
    case 'ped.dados': { const p = P(); if (!p || fechado(p)) return erro('Pedido já fechado.'); if (op.pag && FORMAS[op.pag]) { if (op.pag === 'fiado' && !dono(S.cli, p.tel)?.fiado) return erro('Este cliente não está liberado para fiado.'); if (p.pago && op.pag !== p.pag) return erro('Já está pago. Não dá para trocar a forma.'); p.pag = op.pag; } if (op.troco != null) p.troco = Math.round(N(op.troco, 0, 1e7)); if (op.end != null) p.end = T(op.end, 200); if (op.obs != null) p.obs = T(op.obs, 300); if (op.bai != null) { const b = dono(S.bai, op.bai); if (b) { p.bai = b.id; p.baiNome = b.nome; p.taxa = L.gratis && conta(p).prods >= L.gratis ? 0 : b.taxa; } } break; }
    case 'ped.pago': { const p = P(); if (!p || p.st === 'canc') return erro('Pedido não encontrado.'); if (p.pago) return { mudou: [] }; if (p.st === 'fila' || p.st === 'sep') return erro('Espere separar: o valor ainda pode mudar com o peso.'); p.pago = { h, quem: eu.nome, v: conta(p).total }; nota(`Confirmou ${FORMAS[p.pag]} do pedido ${p.num}: ${dinheiro(p.pago.v)}`, p.id); break; }
    case 'ped.pega': { const p = P(); if (!p) return erro('Pedido não encontrado.'); if (p.st === 'sep' && p.sep === eu.id) return { mudou: [] }; if (p.st !== 'fila') return erro(p.st === 'sep' ? `${p.sepNome} já está separando este.` : 'Este pedido já andou.'); p.st = 'sep'; p.sep = eu.id; p.sepNome = eu.nome; p.hSep = h; break; }
    case 'ped.solta': { const p = P(); if (!p || p.st !== 'sep') return erro('Este pedido não está em separação.'); p.st = 'fila'; delete p.sep; delete p.sepNome; break; }
    case 'item.ok': { const p = P(), i = p && p.itens.find(x => x.id === op.item); if (!i || p.st !== 'sep') return erro('Este pedido não está em separação.'); if (op.q != null) { const q = N(op.q, 0, 9999); if (!(q > 0)) return erro('Confira a quantidade.'); if (i.un === 'kg' && q !== i.q) i.pediu ??= i.q; else if (q !== i.q) i.pediu ??= i.q; i.q = i.un === 'kg' ? Math.round(q * 1000) / 1000 : Math.round(q); } i.st = 'ok'; delete i.troca; break; }
    case 'item.volta': { const p = P(), i = p && p.itens.find(x => x.id === op.item); if (!i || p.st !== 'sep') return erro('Este pedido não está em separação.'); i.st = ''; delete i.troca; break; }
    case 'item.falta': { // sem substituto = tira; com substituto = pergunta ao cliente
      const p = P(), i = p && p.itens.find(x => x.id === op.item); if (!i || p.st !== 'sep') return erro('Este pedido não está em separação.');
      const n = dono(S.prod, op.troca); if (n) { const q = n.un === i.un ? i.q : n.un === 'kg' ? 1 : Math.max(1, Math.round(i.q)); i.st = 'espera'; i.troca = { prod: n.id, nome: n.nome, un: n.un, q, preco: n.preco }; avisa('falta', p, { item: i.nome, troca: `${qtdTxt(q, n.un)} de ${n.nome}`, preco: dinheiro(q * n.preco) }); } else { i.st = 'falta'; avisa('tirou', p, { item: i.nome }); }
      const pr = dono(S.prod, i.prod); if (pr && op.acabou) { pr.falta = 1; põe('prod', pr.id); } break;
    }
    case 'item.resp': { const p = P(), i = p && p.itens.find(x => x.id === op.item); if (!i || i.st !== 'espera') return erro('Essa troca já foi respondida.'); trocou(p, i, !!op.sim); break; }
    case 'item.poe': { const p = P(); if (!p || fechado(p) || p.st === 'rota' || p.pago) return erro('Não dá mais para acrescentar neste pedido.'); const i = limpaItem(op.item || {}); if (!i.nome) return erro('Escolha o produto.'); p.itens.push({ ...i, id: ID(op.item.id) || op.i }); if (p.st === 'pronto') { p.st = 'fila'; delete p.sep; delete p.sepNome; } break; }
    case 'item.tira': { const p = P(); if (!p || fechado(p) || p.st === 'rota' || p.pago) return erro('Não dá mais para mudar este pedido.'); const i = p.itens.find(x => x.id === op.item); if (!i) return erro('Item não encontrado.'); if (p.itens.length === 1) return erro('É o único item. Cancele o pedido.'); p.itens = p.itens.filter(x => x !== i); nota(`Tirou ${i.nome} do pedido ${p.num}`, p.id); break; }
    case 'ped.pronto': { const p = P(); if (!p || p.st !== 'sep') return erro('Este pedido não está em separação.'); const f = p.itens.filter(abertos).length; if (f) return erro(f === 1 ? 'Falta conferir 1 item.' : `Faltam conferir ${f} itens.`); if (p.itens.every(i => i.st === 'falta')) return erro('Todos os itens estão em falta. Cancele o pedido.'); p.st = 'pronto'; p.hPronto = h; p.vol = Math.round(N(op.vol, 0, 99)); if (p.tipo === 'retira') avisa('pronto', p); break; }
    case 'ped.sai': { const p = P(); if (!p || p.st !== 'pronto') return erro('Este pedido não está pronto para sair.'); if (p.tipo === 'retira') return erro('Este pedido é para retirar na loja.'); const e = eu.papel === 'entregador' ? { id: eu.id, nome: eu.nome } : dono(S.eq, op.ent); if (!e) return erro('Escolha o entregador.'); Object.assign(p, { st: 'rota', ent: e.id, entNome: e.nome, hSai: h }); avisa('saiu', p); break; }
    case 'ped.volta': { const p = P(); if (!p || p.st !== 'rota') return erro('Este pedido não está na rua.'); if (eu.papel === 'entregador' && p.ent !== eu.id) return erro('Esta entrega é de outro entregador.'); p.st = 'pronto'; p.volta = { h, motivo: T(op.motivo, 120) }; delete p.ent; delete p.entNome; nota(`Pedido ${p.num} voltou: ${p.volta.motivo}`, p.id); break; }
    case 'ped.fim': {
      const p = P(); if (!p) return erro('Pedido não encontrado.'); if (p.st === 'fim') return { mudou: [] }; if (!(p.st === 'rota' || (p.st === 'pronto' && p.tipo === 'retira'))) return erro('Este pedido ainda não saiu.');
      if (eu.papel === 'entregador' && p.ent !== eu.id) return erro('Esta entrega é de outro entregador.');
      if (!p.pago) { const pg = FORMAS[op.pag] ? op.pag : p.pag, tot = conta(p).total; if (pg === 'fiado' && !dono(S.cli, p.tel)?.fiado) return erro('Este cliente não está liberado para fiado.'); if (pg === 'dinheiro') { const rec = Math.round(N(op.rec, 0, 1e8)); if (rec < tot) return erro(`Recebido menor que o total de ${dinheiro(tot)}.`); p.rec = rec; } p.pag = pg; p.pago = { h, quem: eu.nome, v: tot }; }
      p.st = 'fim'; p.hFim = h; somaDia(p, 1);
      { const l = [...new Set(p.itens.filter(i => i.prod && i.st !== 'falta').map(i => i.prod))].slice(0, 15); if (l.length > 1) for (const a of l) { const o = S.par[a] ||= { id: a, n: {} }; for (const b of l) if (a !== b) o.n[b] = (o.n[b] || 0) + 1; const e = Object.entries(o.n); if (e.length > 30) o.n = Object.fromEntries(e.sort((x, y) => y[1] - x[1]).slice(0, 30)); põe('par', a); } } // aprende o que sai junto
      const cl = dono(S.cli, p.tel); if (cl) { cl.n++; cl.total += conta(p).total; for (const i of p.itens) if (i.prod && i.st !== 'falta') cl.pref[i.prod] = (cl.pref[i.prod] || 0) + 1; if (p.pag === 'fiado') cl.deve = (cl.deve || 0) + conta(p).total; põe('cli', cl.id); }
      avisa('fim', p); break;
    }
    case 'ped.canc': { const p = P(); if (!p || p.st === 'canc') return { mudou: [] }; if (!T(op.motivo, 120)) return erro('Diga o motivo.'); if (p.st === 'fim') { if (eu.papel !== 'dono') return erro('Pedido entregue só o dono cancela.'); somaDia(p, -1); const cl = dono(S.cli, p.tel); if (cl) { cl.n--; cl.total -= conta(p).total; if (p.pag === 'fiado') cl.deve = Math.max(0, (cl.deve || 0) - conta(p).total); põe('cli', cl.id); } } p.st = 'canc'; p.canc = { h, quem: eu.nome, motivo: T(op.motivo, 120) }; nota(`Cancelou o pedido ${p.num}: ${p.canc.motivo}`, p.id); break; }
    case 'acerto': { const e = dono(S.eq, op.ent); if (!e) return erro('Entregador não encontrado.'); let v = 0, n = 0; for (const p of Object.values(S.ped)) if ((op.peds || []).includes(p.id) && p.st === 'fim' && p.ent === e.id && p.pag === 'dinheiro' && !p.acerto) { p.acerto = { h, quem: eu.nome }; v += p.pago.v; n++; põe('ped', p.id); } if (n) nota(`Recebeu ${dinheiro(v)} de ${e.nome} (${n} ${n === 1 ? 'entrega' : 'entregas'})`); break; }
    case 'prod.falta': { const p = dono(S.prod, op.id); if (!p) return erro('Produto não encontrado.'); p.falta = op.v ? 1 : 0; põe('prod', p.id); break; }
    case 'prod.salva': { for (const x of (op.l || []).slice(0, 500)) { const id = ID(x.id), nome = T(x.nome, 120); if (!id || !nome) continue; const a = dono(S.prod, id) || { id }, preco = Math.round(N(x.preco, 0, 1e7)); if (a.preco != null && a.preco !== preco && op.l.length === 1) nota(`Mudou o preço de ${nome}: ${dinheiro(a.preco)} para ${dinheiro(preco)}`); const n = { ...a, nome, preco, un: x.un === 'kg' ? 'kg' : 'un', setor: SETORES.includes(x.setor) ? x.setor : a.setor || 'Outros' }; if (x.ap != null) n.ap = T(x.ap, 200); if (x.marca != null) { n.marca = T(x.marca, 40); n.nome = T(comMarca(nome, n.marca), 120); } if (x.pri != null) n.pri = x.pri ? 1 : 0; if (x.cod != null) n.cod = T(x.cod, 30); if (x.medio != null) n.medio = N(x.medio, 0, 50); if (x.off != null) n.off = x.off ? 1 : 0; S.prod[id] = n; põe('prod', id); } break; }
    case 'cli.salva': { const c = dono(S.cli, op.id); if (!c) return erro('Cliente não encontrado.'); if (op.nome) c.nome = T(op.nome, 60); if (op.end != null) c.end = T(op.end, 200); if (op.obs != null) c.obs = T(op.obs, 200); if (op.fiado != null) { if (eu.papel !== 'dono') return erro('Só o dono libera fiado.'); c.fiado = op.fiado ? 1 : 0; nota(`${c.fiado ? 'Liberou' : 'Tirou'} o fiado de ${c.nome}`); } if (op.recebe) { const v = Math.min(c.deve || 0, Math.round(N(op.recebe, 0, 1e8))); c.deve = (c.deve || 0) - v; nota(`Recebeu ${dinheiro(v)} do fiado de ${c.nome}`); } põe('cli', c.id); break; }
    case 'cli.apaga': { if (eu.papel !== 'dono') return erro('Só o dono apaga dados de cliente.'); const c = dono(S.cli, op.id); if (Object.values(S.ped).some(p => p.tel === op.id && !fechado(p))) return erro('Este cliente tem pedido em andamento.'); if (c && c.deve > 0) return erro('Este cliente ainda deve no fiado.'); delete S.cli[op.id]; põe('cli', op.id); if (dono(S.conv, op.id)) { delete S.conv[op.id]; põe('conv', op.id); } for (const p of Object.values(S.ped)) if (p.tel === op.id) { Object.assign(p, { nome: 'Cliente removido', tel: '', end: '', obs: '', geo: null, mapa: '' }); põe('ped', p.id); } nota('Apagou os dados de um cliente, a pedido'); break; }
    case 'bai.salva': { const id = ID(op.id), nome = T(op.nome, 60); if (!id || !nome) return erro('Falta o nome.'); S.bai[id] = { id, nome, taxa: Math.round(N(op.taxa, 0, 1e6)) }; põe('bai', id); break; }
    case 'bai.apaga': { delete S.bai[op.id]; põe('bai', T(op.id, 40)); break; }
    case 'loja.salva': { for (const k of ['nome', 'tel', 'end', 'hora', 'pix']) if (op[k] != null) L[k] = T(op[k], 160); if (op.gratis != null) L.gratis = Math.round(N(op.gratis, 0, 1e7)); if (op.prazo != null) L.prazo = Math.round(N(op.prazo, 5, 600)); if (op.formas) L.formas = Object.fromEntries(Object.keys(FORMAS).map(k => [k, !!op.formas[k]])); if (op.avisos) L.avisos = Object.fromEntries(Object.keys(TEXTOS).map(k => [k, op.avisos[k] !== false])); if (op.textos) L.textos = Object.fromEntries(Object.keys(TEXTOS).filter(k => T(op.textos[k], 800)).map(k => [k, T(op.textos[k], 800)])); if (op.at) L.at = { on: !!op.at.on, sug: op.at.sug !== false, fecha: op.at.fecha !== false, voz: op.at.voz !== false, max: Math.round(N(op.at.max ?? 2, 0, 4)), nome: T(op.at.nome, 30), pares: (op.at.pares || []).slice(0, 60).map(x => [T(x[0], 40), ID(x[1])]).filter(x => x[0] && x[1]) }; S.loja = L; mudou.add('loja/loja'); break; }
    case 'eq.salva': { const id = ID(op.id), nome = T(op.nome, 40); if (!id || !nome || !PAPEIS[op.papel]) return erro('Falta o nome ou a função.'); const a = dono(S.eq, id); if (a && a.papel === 'dono' && op.papel !== 'dono' && Object.values(S.eq).filter(e => e.papel === 'dono' && !e.off).length < 2) return erro('Precisa sobrar um dono.'); S.eq[id] = { id, nome, papel: op.papel, off: a?.off || 0 }; põe('eq', id); nota(`Salvou ${nome} como ${PAPEIS[op.papel]}`); break; }
    case 'eq.off': { const e = dono(S.eq, op.id); if (!e) return erro('Pessoa não encontrada.'); if (e.id === eu.id) return erro('Você não pode tirar o próprio acesso.'); e.off = op.v ? 1 : 0; põe('eq', e.id); nota(`${e.off ? 'Tirou' : 'Devolveu'} o acesso de ${e.nome}`); break; }
    default: return erro('Ação desconhecida.');
  }
  return { mudou: [...mudou] };
}
// o que cada função enxerga (LGPD: entregador só vê as entregas dele e as prontas; separador não vê conversa nem relatório)
export function ve(c, d, eu) {
  if (!d || eu.papel === 'dono' || eu.papel === 'sistema' || c === 'loja' || c === 'seq') return d;
  if (c === 'eq') return { id: d.id, nome: d.nome, papel: d.papel, off: d.off };
  if (c === 'log' || c === 'dia' || c === 'par') return null; if (eu.papel === 'atendente') return d;
  if (c === 'conv' || c === 'cli') return null;
  if (eu.papel === 'separador') return c !== 'ped' ? d : ['fila', 'sep', 'pronto'].includes(d.st) ? { ...d, tel: '', end: '', geo: null, mapa: '' } : null;
  return c === 'ped' && d.tipo === 'entrega' && (d.st === 'pronto' || d.ent === eu.id) ? d : null;
}
export function visao(S, eu) { const V = vazio(); V.loja = S.loja; V.seq = S.seq; for (const c of COL) for (const k in S[c]) { const d = ve(c, S[c][k], eu); if (d) V[c][k] = d; } return V; }
