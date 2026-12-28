// HR Smart · Sistema para loja de celulares (iPhone, Xiaomi, Realme) — demonstração
// Estoque por IMEI, venda com entrada + 18x, troca com avaliação, acessórios, orçamento pro WhatsApp,
// vitrine online, lista de espera, reservas, envios pra todo o Brasil, clientes, assistência e relatórios.
import { $, $$, esc, brl, brl0, num, r2, fmtN, uid, ymd, hoje, diaDe, addMes, addDia, dias, dataBr, dataCurta, zap, prim, LS, imeiOk, MARCA, aplicarCor, logoSvg, CORES_AP, MARCAS_AP, marcaDe, nomeAp, COND, fig, figF, reduzirFoto, chaveFoto, fotoDe, parcela, BASE_TROCA, DESC_TROCA, avaliar, CH, carregar, salvarD } from './base.js?v=5';
import { ligarApresentacao } from './apresentacao-demo.js?v=1';
import { qrSvg } from '../../mercadinho/js/qr.js?v=2';
const pl = (n, p) => `${n} ${p}${n === 1 ? '' : 's'}`;   // 1 aparelho · 2 aparelhos

const D = carregar();
const salvar = () => salvarD(D);
const NT = hrNatalChave({ le: () => D.cfg.natal, opc: () => ({ nome: D.cfg.loja, cor: D.cfg.cor }), salva: async v => { D.cfg.natal = v; salvar(); ir(pag); }, avisa: t => toast(t), texto: 'Luzinhas no sistema e na vitrine, com "Feliz aniversário, Jesus!"' });
function fotoRapida(a) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true;
  inp.onchange = async () => { a.fotos = a.fotos || []; for (const f of [...inp.files].slice(0, 4 - a.fotos.length)) { try { a.fotos.push(await reduzirFoto(f)); } catch (e) { toast(e.message, 'erro'); } }
    if (!salvar()) toast('A memória da demonstração encheu de fotos. No sistema de verdade as fotos ficam na nuvem.', 'aviso'); else toast('Foto colocada. Já aparece na vitrine!'); PG[pag](); };
  inp.click();
}
aplicarCor(D.cfg.cor); document.title = D.cfg.loja + ' · Sistema';

const ICON = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', estoque: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  vender: '<path d="M3 4h2l2.4 11h11L21 7H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>', orcamento: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
  espera: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', envios: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  clientes: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17.5 14.5c2.2.3 3.6 1.9 4 4.5"/>',
  os: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>', relatorios: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M4.5 12.5l5 5 10-11"/>', imp: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  busca: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', zap: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.6l1.2-1.2 2 .9c-.3 1.3-1.4 2-2.7 1.8-3.4-.5-6-3.1-6.5-6.5-.2-1.3.5-2.4 1.8-2.7l.9 2z"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', loja: '<path d="M3 9l2-5h14l2 5M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
  alerta: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17.2v.1"/>', estrela: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>', caixa: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', camera: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.5" r="3.6"/>', video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>', tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ''}</svg>`;
const toast = (m, t = 'ok') => { window.HRBotao?.recado(t, m); const d = document.createElement('div'); d.className = 'toast ' + t; d.textContent = m; $('#toasts').append(d); setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 300); }, 2800); };
const waLink = (tel, txt) => `https://wa.me/${zap(tel)}?text=${encodeURIComponent(txt)}`;
const copiar = async t => { try { await navigator.clipboard.writeText(t); toast('Copiado'); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { document.execCommand('copy'); toast('Copiado'); } catch { } a.remove(); } };
const NOME_F = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito' };
const linkVitrine = () => new URL('vitrine.html', location.href.replace(/[?#].*$/, '')).href + '?loja=' + encodeURIComponent(D.cfg.loja);

// ---------- modal / campos ----------
const pilha = [];
function modal({ titulo, corpo, rodape = '', larg = false, aoFechar }) {
  const f = document.createElement('div'); f.className = 'fundo';
  f.innerHTML = `<div class="modal ${larg ? 'larg' : ''}"><header><h2>${titulo}</h2><button class="bt-ic" data-x data-fechar>${ic('x')}</button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}</div>`;
  $('#modais').append(f); const m = { el: f, fechar() { f.remove(); const i = pilha.indexOf(m); if (i >= 0) pilha.splice(i, 1); aoFechar?.(); } }; pilha.push(m);
  f.addEventListener('mousedown', e => { if (e.target === f) m.fechar(); }); $('[data-x]', f).onclick = () => m.fechar();
  setTimeout(() => $('input:not([type=checkbox]),select,textarea', f)?.focus(), 40); return m;
}
const campo = (id, label, v = '', o = {}) => `<div class="campo${o.full ? ' full' : ''}"><label for="f_${id}">${label}</label>${o.opc ? `<select class="inp" id="f_${id}">${o.opc.map(([k, n]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : o.area ? `<textarea class="inp" id="f_${id}" rows="3" placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>` : `<input class="inp" id="f_${id}" value="${esc(v)}" placeholder="${esc(o.ph || '')}" ${o.tipo ? `type="${o.tipo}"` : ''} ${o.im ? `inputmode="${o.im}"` : ''} ${o.lista ? `list="l_${id}"` : ''} autocomplete="off">${o.lista ? `<datalist id="l_${id}">${o.lista.map(x => `<option value="${esc(x)}">`).join('')}</datalist>` : ''}`}${o.ajuda ? `<small class="ajuda" id="aj_${id}">${o.ajuda}</small>` : ''}</div>`;
const val = (el, id) => $('#f_' + id, el)?.value.trim() ?? '';
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pilha.length) pilha.at(-1).fechar(); });
function imprimirA4(html, titulo = 'Documento') {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(f);
  f.contentDocument.open(); f.contentDocument.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>@page{size:A4;margin:16mm}body{font-family:Arial,Helvetica,sans-serif;color:#111;font-size:13.5px}h1{margin:0}table{width:100%;border-collapse:collapse}td,th{border:1px solid #bbb;padding:7px 9px;text-align:left;vertical-align:top}.cab{display:flex;align-items:center;gap:14px;border-bottom:3px solid ${D.cfg.cor};padding-bottom:10px;margin-bottom:14px}.cab svg{width:52px;height:52px}.mini{color:#555;font-size:12px}</style></head><body>${html}</body></html>`); f.contentDocument.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { } setTimeout(() => f.remove(), 60000); }, 350);
}

// ---------- cálculos ----------
const vendasEntre = (ini, fim) => D.vendas.filter(v => diaDe(v.em) >= ini && diaDe(v.em) <= fim && v.status !== 'cancelada');
const somaV = (vs, k) => r2(vs.reduce((t, v) => t + (+v[k] || 0), 0));
const qtdAp = vs => vs.reduce((t, v) => t + v.itens.filter(i => i.tipo === 'ap').length, 0);
const emEstoque = () => D.aps.filter(a => a.status === 'estoque' || a.status === 'reservado');
const mesIni = () => hoje().slice(0, 8) + '01';
const combina = (e, a) => a.modelo.toLowerCase() === e.modelo.toLowerCase() && (!e.gb || +e.gb === +a.gb) && (!e.cor || /qualquer/i.test(e.cor) || e.cor === a.cor) && a.status === 'estoque';
const esperaComMatch = () => D.espera.filter(e => e.status === 'aguardando').map(e => ({ e, aps: D.aps.filter(a => combina(e, a)) })).filter(x => x.aps.length);
const umAno = () => { const ini = addDia(hoje(), -380), fim = addDia(hoje(), -330); return D.vendas.filter(v => diaDe(v.em) >= ini && diaDe(v.em) <= fim && v.itens.some(i => i.tipo === 'ap')); };
const preco18 = v => parcela(D, v, D.cfg.maxParc).cada;

// ---------- casca ----------
const PAGS = [['inicio', 'Início'], ['estoque', 'Estoque'], ['vender', 'Vender'], ['orcamento', 'Orçamento'], ['espera', 'Espera e reservas'], ['envios', 'Envios'], ['clientes', 'Clientes'], ['os', 'Assistência'], ['relatorios', 'Relatórios'], ['ajustes', 'Ajustes']];
const TIT = { inicio: 'Painel do dia', estoque: 'Estoque', vender: 'Nova venda', orcamento: 'Orçamento rápido', espera: 'Lista de espera e reservas', envios: 'Envios para todo o Brasil', clientes: 'Clientes', os: 'Assistência técnica', relatorios: 'Relatórios', ajustes: 'Ajustes da loja' };
let APRES = null;
let pag = (location.hash || '').slice(1) || 'inicio'; if (!TIT[pag]) pag = 'inicio';
// ---- Gestos (kit/gestos, Padrão HR 62): ícones com gesto, puxar a linha e atalhos ao segurar o menu ----
const GS = window.HRGestos;
const GI = { inicio: 'hoje', estoque: 'celular', vender: 'sacola', orcamento: 'cardapio', espera: 'receber', envios: 'entregador', clientes: 'clientes', os: 'ferramenta', relatorios: 'numeros', ajustes: 'ajustes', menu: 'mais' };
const nic = k => GS?.icones[GI[k]]?.replace('class="gi ', 'class="ic gi ') || ic(k);
const puxa = (d, e) => GS && (d || e) ? ` data-puxa="${esc(JSON.stringify({ ...(d ? { d } : {}), ...(e ? { e } : {}) }))}"` : '';
const apDe = id => D.aps.find(a => a.id === id);
const GA = {
  pxVender: d => { venda = novaVenda(); venda.apId = d.id; ir('vender'); },
  pxReservar: d => reservar(apDe(d.id)),
  pxAvisar: d => { const e = D.espera.find(x => x.id === d.id), a = e && D.aps.find(x => combina(e, x)); if (a) window.open(waLink(e.tel, `Oi, ${prim(e.cliente)}! Aqui é da ${D.cfg.loja} 😊 Chegou o ${nomeAp(a)} ${a.cor} que você estava esperando! À vista ${brl(a.preco)} ou ${D.cfg.maxParc}x de ${brl(preco18(a.preco))}. Separo pra você?`), '_blank'); },
  pxResolvido: d => { D.espera.find(e => e.id === d.id).status = 'atendido'; salvar(); toast('Resolvido'); repinta(); },
  pxZap: d => { const c = D.clientes.find(x => x.id === d.id); if (c) window.open(waLink(c.tel, `Oi, ${prim(c.nome)}! Aqui é da ${D.cfg.loja}.`), '_blank'); },
  pxVenderCli: d => { const c = D.clientes.find(x => x.id === d.id); venda = novaVenda(); if (c) venda.cli = { nome: c.nome, tel: c.tel, cpf: c.cpf || '', cidade: c.cidade || D.cfg.cidade }; ir('vender'); },
  atNovoAp: () => formAp(), atAcess: () => { estAba = 'acess'; ir('estoque'); },
  atEspera: () => formEspera(), atOs: () => ir('os'), atOrc: () => ir('orcamento'), atEnvios: () => ir('envios'),
};
addEventListener('click', e => { const b = e.target.closest?.('[data-act]'), f = b && GA[b.dataset.act]; if (f) f(b.dataset); });
addEventListener('hr-segurou', e => { if (!GS || pilha.length) return; const I = GS.icones, l = { inicio: [[I.receber, 'Cliente esperando', 'atEspera'], [I.ferramenta, 'Assistência', 'atOs']], estoque: [[I.celular, 'Novo aparelho', 'atNovoAp'], [I.sacola, 'Acessórios', 'atAcess']], vender: [[I.cardapio, 'Orçamento rápido', 'atOrc'], [I.entregador, 'Envios', 'atEnvios']] }[e.target.dataset.pag]; if (l) GS.atalhos(e.target, l); });
function shell() {
  const cont = { espera: esperaComMatch().length, envios: D.vendas.filter(v => v.entrega?.tipo === 'envio' && v.entrega.status === 'separando').length, os: D.os.filter(o => o.status === 'pronto').length };
  const link = ([k, n]) => `<a data-pag="${k}"${['inicio', 'estoque', 'vender'].includes(k) ? ' data-segura' : ''}>${nic(k)}<span>${n}</span>${cont[k] ? `<i class="bolinha">${cont[k]}</i>` : ''}</a>`;
  $('#app').innerHTML = `<div class="shell"><aside class="lateral"><div class="marca">${logoSvg(D.cfg.cor)}<div><b>${esc(D.cfg.loja)}</b><small>Sistema da loja · HR Smart</small></div></div>
    <nav class="nav">${PAGS.map(link).join('')}</nav><div class="rodape"><a class="bt bloco vit-bt" href="${esc(linkVitrine())}" target="_blank" rel="noopener">${ic('loja')} Ver vitrine online</a><div class="loja-nome" style="margin-top:10px">${esc(D.cfg.dono)}</div><div class="op-papel">Dono · demonstração</div>${window.HRLoja?.selo?.() || ''}</div></aside>
    <div class="principal"><header class="topo"><h1 id="titulo"></h1><span class="status demo"><i></i>Demonstração</span>${APRES ? APRES.botao() : ''}<button class="bt-ic" id="btAjuda" title="Como usar esta tela" aria-label="Como usar esta tela">?</button><button class="bt pri so-pc" id="tVender">${ic('vender')} Vender</button></header><div id="avisos"></div><main class="conteudo" id="main"></main></div>
    <nav class="navbaixo">${PAGS.slice(0, 4).map(link).join('')}<a data-mais>${nic('menu')}<span>Mais</span>${cont.espera + cont.envios + cont.os ? '<i class="bolinha">•</i>' : ''}</a></nav></div>`;
  if (window.HRVidro) { const nb = document.querySelector('.navbaixo'); if (nb) { HRVidro.aplicar(nb); HRVidro.lente(nb, 'a.ativo'); } }
  $$('[data-pag]').forEach(a => a.onclick = () => ir(a.dataset.pag));
  $('#tVender').onclick = () => ir('vender'); $('#btAjuda').onclick = () => APRES?.ajuda(pag);
  $('[data-mais]').onclick = () => { const m = modal({ titulo: 'Menu', corpo: `<div class="menu-g">${PAGS.slice(4).map(([k, n]) => `<button class="menu-i" data-m="${k}">${nic(k)}<span>${n}</span>${cont[k] ? `<i class="bolinha">${cont[k]}</i>` : ''}</button>`).join('')}<a class="menu-i" href="${esc(linkVitrine())}" target="_blank" rel="noopener">${ic('loja')}<span>Vitrine online</span></a></div><div style="display:grid;place-items:center;padding:6px 0">${window.HRLoja?.selo?.() || ''}</div>` }); $$('[data-m]', m.el).forEach(b => { GS?.toca(b); b.onclick = () => { m.fechar(); ir(b.dataset.m); }; }); };
  ir(pag);
}
function ir(p) {
  pag = p; history.replaceState(null, '', location.pathname + location.search + '#' + p);
  $$('[data-pag]').forEach(a => a.classList.toggle('ativo', a.dataset.pag === p)); $('#titulo').textContent = TIT[p]; $('#main').scrollTop = 0; window.scrollTo(0, 0); $$('a[data-pag].ativo').forEach(a => GS?.toca(a)); PG[p](); pintaCard();
}
// cards e apresentação com voz (Padrão HR 49 e 56)
function pintaCard() { const a = $('#avisos'); if (a) a.innerHTML = APRES ? APRES.card(pag) : ''; }
const repinta = () => { const p = pag; shell(); if (p !== pag) ir(p); };
const PG = {};

// =====================================================================
// INÍCIO — o que precisa de atenção hoje
// =====================================================================
PG.inicio = () => {
  const vh = vendasEntre(hoje(), hoje()), vm = vendasEntre(mesIni(), hoje()), est = emEstoque();
  const fatM = somaV(vm, 'total'), lucM = somaV(vm, 'lucro'), meta = D.cfg.metaMes || 0, pct = meta ? Math.min(100, fatM / meta * 100) : 0;
  const parados = est.filter(a => dias(a.entrada) >= 30).sort((a, b) => dias(b.entrada) - dias(a.entrada));
  const match = esperaComMatch(), reservas = D.aps.filter(a => a.status === 'reservado'), separar = D.vendas.filter(v => v.entrega?.tipo === 'envio' && v.entrega.status === 'separando');
  const prontas = D.os.filter(o => o.status === 'pronto'), aniv = umAno(), acBaixo = D.acess.filter(a => a.qtd <= a.min);
  const al = [];
  match.forEach(({ e, aps }) => al.push(['verde', 'estrela', `<b>${esc(e.cliente)}</b> está esperando <b>${esc(e.modelo)}${e.gb ? ' ' + e.gb + ' GB' : ''}</b> — tem ${aps.length} no estoque!`, `<a class="bt pri" target="_blank" rel="noopener" href="${waLink(e.tel, `Oi, ${prim(e.cliente)}! Aqui é da ${D.cfg.loja} 😊 Chegou o ${nomeAp(aps[0])} ${aps[0].cor} que você estava esperando! À vista ${brl(aps[0].preco)} ou ${D.cfg.maxParc}x de ${brl(preco18(aps[0].preco))}. Separo pra você?`)}">${ic('zap')} Avisar</a>`]));
  reservas.forEach(a => al.push([a.reserva.ate < hoje() ? 'verm' : 'amb', 'espera', `Reserva: <b>${esc(nomeAp(a))}</b> para ${esc(a.reserva.cliente)} · sinal ${brl(a.reserva.sinal)} · até ${dataCurta(a.reserva.ate)}`, `<button class="bt" data-ir="espera">Ver</button>`]));
  if (separar.length) al.push(['amb', 'envios', `<b>${separar.length} envio(s)</b> pra despachar hoje`, `<button class="bt" data-ir="envios">Despachar</button>`]);
  if (prontas.length) al.push(['verde', 'os', `<b>${pl(prontas.length, 'aparelho')}</b> da assistência ${prontas.length > 1 ? 'prontos' : 'pronto'} pra entregar`, `<button class="bt" data-ir="os">Ver</button>`]);
  if (parados.length) al.push(['amb', 'alerta', `<b>${pl(parados.length, 'aparelho')} ${parados.length > 1 ? 'parados' : 'parado'} há mais de 30 dias</b> — ${brl(parados.reduce((t, a) => t + a.custo, 0))} de dinheiro parado`, `<button class="bt" id="aPromo">Criar promoção</button>`]);
  if (aniv.length) al.push(['azul', 'clientes', `<b>${aniv.length} cliente(s)</b> fazendo 1 ano da compra — hora de oferecer troca por um modelo novo`, `<button class="bt" data-ir="clientes">Ver</button>`]);
  if (acBaixo.length) al.push(['amb', 'caixa', `Acessórios acabando: ${acBaixo.map(a => esc(a.nome)).join(', ')}`, `<button class="bt" id="aAc">Ver</button>`]);

  const d14 = Array.from({ length: 14 }, (_, i) => addDia(hoje(), i - 13)), por = d14.map(d => somaV(vendasEntre(d, d), 'total')), mx = Math.max(...por, 1);
  const rank = {}; vm.forEach(v => v.itens.filter(i => i.tipo === 'ap').forEach(i => { rank[i.modelo] = (rank[i.modelo] || 0) + 1; }));
  const top = Object.entries(rank).sort((a, b) => b[1] - a[1]).slice(0, 5);
  $('#main').innerHTML = `<div class="kpis">
    <div class="kpi destaque"><small>Vendido hoje</small><b class="num">${brl(somaV(vh, 'total'))}</b><span>${pl(qtdAp(vh), 'aparelho')} · lucro ${brl(somaV(vh, 'lucro'))}</span></div>
    <div class="kpi"><small>Vendido no mês</small><b class="num">${brl(fatM)}</b><span>${qtdAp(vm)} aparelhos · lucro <b class="bom">${brl(lucM)}</b></span>${meta ? `<div class="meta"><i style="width:${pct}%"></i></div><span>${fmtN(pct).replace(',00', '')}% da meta de ${brl0(meta)}</span>` : ''}</div>
    <div class="kpi"><small>Em estoque</small><b>${est.length} <small class="suave">aparelhos</small></b><span>${brl(est.reduce((t, a) => t + a.preco, 0))} pra vender · custo ${brl(est.reduce((t, a) => t + a.custo, 0))}</span></div>
    <div class="kpi"><small>Lista de espera</small><b>${D.espera.filter(e => e.status === 'aguardando').length}</b><span>${match.length ? `<b class="bom">${match.length} já tem no estoque</b>` : 'clientes esperando modelo'}</span></div></div>
    <div class="ini-g">
      <div class="card"><h3>Precisa de atenção</h3><div class="alertas">${al.map(([c, i, t, b]) => `<div class="alerta ${c}">${ic(i)}<span>${t}</span>${b}</div>`).join('') || '<p class="suave">Tudo em dia. Bora vender! 🚀</p>'}</div></div>
      <div class="pilha">
        <div class="card"><h3>Vendas dos últimos 14 dias</h3><div class="barras">${por.map((v, i) => `<div class="b" title="${dataBr(d14[i])}: ${brl(v)}"><i style="height:${Math.max(2, v / mx * 100)}%"></i><small>${d14[i].slice(8)}</small></div>`).join('')}</div></div>
        <div class="card"><h3>Mais vendidos no mês</h3>${top.map(([m, n], i) => `<div class="rk"><b>${i + 1}</b><span>${esc(m)}</span><b>${n}</b></div>`).join('') || '<p class="suave">Sem vendas no mês ainda.</p>'}</div>
      </div></div>
    <div class="card" style="margin-top:16px"><div class="card-h"><h3>Últimas vendas</h3><button class="bt" data-ir="relatorios">Relatórios</button></div><div class="lista-v">${D.vendas.slice().sort((a, b) => b.em.localeCompare(a.em)).slice(0, 6).map(linhaVenda).join('')}</div></div>`;
  $$('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir));
  $('#aPromo')?.addEventListener('click', () => promocao(parados));
  $('#aAc')?.addEventListener('click', () => { estAba = 'acess'; ir('estoque'); });
  ligarVendas();
};
const linhaVenda = v => { const ap = v.itens.find(i => i.tipo === 'ap'); const cr = v.pagamentos.find(p => p.forma === 'credito');
  return `<div class="lv" data-vv="${v.id}"><span class="ap-img">${figF(ap || { modelo: '', cor: 'Preto' })}</span><span><b>${esc(ap ? ap.desc : v.itens[0]?.desc)}</b><small>${esc(v.cliente.nome)} · ${dataBr(v.em)}${v.troca ? ' · troca' : ''}${cr ? ` · ${cr.parcelas}x` : ''}${v.entrega?.tipo === 'envio' ? ' · envio' : ''}</small></span><b class="num">${brl(v.total)}</b></div>`; };
const ligarVendas = () => $$('[data-vv]').forEach(r => r.onclick = () => verVenda(D.vendas.find(v => v.id === r.dataset.vv)));
function promocao(lista) {
  const txt = `🔥 *PROMOÇÃO ${D.cfg.loja.toUpperCase()}* 🔥\n\n${lista.slice(0, 6).map(a => `📱 ${nomeAp(a)} ${a.cor}${a.cond === 'seminovo' ? ` · bateria ${a.bat}%` : ''}\n   de ~${brl0(a.preco)}~ por *${brl0(Math.floor(a.preco * .95 / 10) * 10 - 1)}* ou ${D.cfg.maxParc}x`).join('\n\n')}\n\n✅ 100% original · garantia\n💳 até ${D.cfg.maxParc}x no cartão · aceitamos seu usado na troca\n📍 ${D.cfg.cidade} · enviamos pra todo o Brasil\n👉 wa.me/${D.cfg.zap}`;
  const m = modal({ titulo: 'Promoção dos aparelhos parados', larg: true, corpo: `<p class="suave" style="margin-top:0">5% de desconto nos que estão parados há mais tempo. Copie e poste no Status e no Instagram.</p><textarea class="inp" rows="14" id="prTx">${esc(txt)}</textarea>`, rodape: `<button class="bt" data-c>${ic('copiar')} Copiar texto</button><a class="bt pri" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ic('zap')} Mandar no WhatsApp</a>` });
  $('[data-c]', m.el).onclick = () => copiar($('#prTx', m.el).value);
}

// =====================================================================
// ESTOQUE — aparelhos por IMEI e acessórios
// =====================================================================
let estAba = 'ap', fMarca = '', fCond = '', fBusca = '';
PG.estoque = () => {
  $('#main').innerHTML = `<div class="abas"><button class="${estAba === 'ap' ? 'ativo' : ''}" data-ab="ap">${ic('estoque')} Aparelhos <b>${emEstoque().length}</b></button><button class="${estAba === 'acess' ? 'ativo' : ''}" data-ab="acess">${ic('caixa')} Acessórios <b>${D.acess.length}</b></button><button class="${estAba === 'vend' ? 'ativo' : ''}" data-ab="vend">Vendidos</button></div><div id="estC"></div>`;
  $$('[data-ab]').forEach(b => b.onclick = () => { estAba = b.dataset.ab; PG.estoque(); });
  estAba === 'acess' ? abaAcess() : abaAps();
};
function abaAps() {
  const base = estAba === 'vend' ? D.aps.filter(a => a.status === 'vendido') : emEstoque();
  const ct = k => base.filter(a => a.marca === k).length;
  $('#estC').innerHTML = `<div class="barra-ferr"><div class="busca">${ic('busca')}<input id="apB" class="inp" placeholder="Modelo, cor ou IMEI (pode bipar)" value="${esc(fBusca)}"></div>${estAba === 'ap' ? `<button class="bt" id="apEtq">${ic('tag')} Etiquetas</button><button class="bt pri" id="apNovo">${ic('mais')} Cadastrar aparelho</button>` : ''}</div>
    <div class="chips" style="margin:12px 0 6px"><button class="chip ${!fMarca ? 'ativo' : ''}" data-mc="">Todas <b>${base.length}</b></button>${MARCAS_AP.filter(ct).map(k => `<button class="chip ${fMarca === k ? 'ativo' : ''}" data-mc="${k}">${k === 'Apple' ? 'iPhone' : k} <b>${ct(k)}</b></button>`).join('')}
      <span class="sep"></span>${Object.entries(COND).map(([k, [n]]) => `<button class="chip ${fCond === k ? 'ativo' : ''}" data-cd="${k}">${n}</button>`).join('')}</div>
    ${estAba === 'ap' ? `<div class="resumo-est suave">${(() => { const l = filtraAps(base); return `${pl(l.length, 'aparelho')} · ${brl(l.reduce((t, a) => t + a.preco, 0))} à vista · lucro previsto <b class="bom">${brl(l.reduce((t, a) => t + a.preco - a.custo, 0))}</b>`; })()}</div>` : ''}
    <div class="ap-g" id="apL"></div>`;
  const lista = () => {
    const l = filtraAps(base);
    $('#apL').innerHTML = l.map(cardAp).join('') || '<div class="card vazio"><b>Nenhum aparelho aqui</b></div>';
    $$('[data-v]').forEach(b => b.onclick = () => { venda = novaVenda(); venda.apId = b.dataset.v; ir('vender'); });
    $$('[data-e]').forEach(b => b.onclick = () => formAp(D.aps.find(a => a.id === b.dataset.e)));
    $$('[data-r]').forEach(b => b.onclick = () => reservar(D.aps.find(a => a.id === b.dataset.r)));
    $$('[data-o]').forEach(b => b.onclick = () => { orc.apId = b.dataset.o; ir('orcamento'); });
    $$('[data-fo]').forEach(b => b.onclick = () => fotoRapida(D.aps.find(a => a.id === b.dataset.fo)));
  };
  $$('[data-mc]').forEach(b => b.onclick = () => { fMarca = b.dataset.mc; abaAps(); });
  $$('[data-cd]').forEach(b => b.onclick = () => { fCond = fCond === b.dataset.cd ? '' : b.dataset.cd; abaAps(); });
  $('#apB').oninput = e => { fBusca = e.target.value; lista(); };
  $('#apB').onkeydown = e => { if (e.key === 'Enter') { const a = D.aps.find(x => x.imei && x.imei === e.target.value.replace(/\D/g, '')); if (a) formAp(a); } };
  $('#apNovo')?.addEventListener('click', () => formAp());
  $('#apEtq')?.addEventListener('click', () => etiquetas(filtraAps(base)));
  lista();
}
const filtraAps = base => { const t = fBusca.toLowerCase().trim(); return base.filter(a => (!fMarca || a.marca === fMarca) && (!fCond || a.cond === fCond) && (!t || `${a.modelo} ${a.gb} ${a.cor} ${a.imei}`.toLowerCase().includes(t))).sort((a, b) => b.preco - a.preco); };
function cardAp(a) {
  const d = dias(a.entrada), [cn, cc] = COND[a.cond] || COND.seminovo;
  return `<div class="ap ${a.status}"${a.status === 'vendido' ? '' : puxa(['Vender', 'pxVender', { id: a.id }], [a.status === 'reservado' ? 'Reserva' : 'Reservar', 'pxReservar', { id: a.id }])}><div class="ap-top"><span class="ap-img ${a.status !== 'vendido' ? 'clic' : ''}" ${a.status !== 'vendido' ? `data-fo="${a.id}" title="Colocar foto"` : ''}>${figF(a)}${a.status !== 'vendido' && !(a.fotos || []).length ? `<i class="add-foto">${ic('camera')}</i>` : ''}</span><div style="min-width:0"><b>${esc(nomeAp(a))}</b><small>${esc(a.cor)} · ${esc(a.marca)}</small>
      <div class="ap-tags"><span class="tag ${cc}">${cn}</span>${a.cond !== 'novo' ? `<span class="tag ${a.bat < 85 ? 'amb' : ''}">🔋 ${a.bat}%</span>` : ''}${a.status === 'reservado' ? '<span class="tag azul">Reservado</span>' : ''}${a.status === 'estoque' && d >= 30 ? `<span class="tag verm">${d} dias parado</span>` : ''}${a.daTroca ? '<span class="tag">Veio na troca</span>' : ''}</div></div></div>
    <div class="imei">IMEI ${esc(a.imei || '—')}${a.status === 'reservado' ? ` · reservado p/ ${esc(prim(a.reserva.cliente))} até ${dataCurta(a.reserva.ate)}` : ` · entrou ${dataCurta(a.entrada)}`}</div>
    <div class="ap-p"><div><small>À vista</small><div class="v num">${brl(a.preco)}</div></div><div class="par">${D.cfg.maxParc}x de <b>${brl(preco18(a.preco))}</b><br>custo ${brl(a.custo)} · lucro <b class="bom">${brl(a.preco - a.custo)}</b></div></div>
    ${a.status === 'vendido' ? `<span class="tag">Vendido ${a.vendidoEm ? dataCurta(a.vendidoEm) : ''}</span>` : `<div class="ap-bts"><button class="bt pri" data-v="${a.id}">Vender</button><button class="bt" data-o="${a.id}" title="Orçamento pro WhatsApp">${ic('orcamento')}</button><button class="bt" data-r="${a.id}" title="${a.status === 'reservado' ? 'Ver reserva' : 'Reservar'}">${ic('espera')}</button><button class="bt" data-e="${a.id}">Editar</button></div>`}</div>`;
}
const TESTES = [['tela', 'Tela e touch'], ['face', 'Face ID / digital'], ['cam', 'Câmeras'], ['som', 'Alto-falante'], ['mic', 'Microfone'], ['carga', 'Carregamento'], ['wifi', 'Wi-Fi e chip'], ['botoes', 'Botões']];
function formAp(a, pre = {}) {
  const ed = a || { cond: 'seminovo', gb: 128, cor: 'Preto', bat: 100, vitrine: true, ...pre }, t = ed.teste || {};
  const modelos = [...new Set([...Object.keys(BASE_TROCA), ...D.aps.map(x => x.modelo), 'iPhone 17', 'iPhone 17 Pro', 'iPhone 17 Pro Max', 'iPhone 16 Plus', 'Redmi Note 14 Pro', 'Poco X7 Pro', 'Redmi 14C'])].sort();
  const m = modal({ titulo: a ? 'Editar aparelho' : 'Cadastrar aparelho', larg: true,
    corpo: `<div class="campo full"><label>Fotos do aparelho <small class="suave">até 4 · a primeira é a capa da vitrine</small></label><div class="fotos-ed" id="fEd"></div>
      <label class="ck" style="margin-top:8px"><input type="checkbox" id="f_fm"><span>Usar a capa em todos os aparelhos iguais (mesmo modelo e cor) que estão sem foto</span></label></div>
      <div class="grade">${campo('modelo', 'Modelo', ed.modelo || '', { ph: 'Ex.: iPhone 15 Pro Max', lista: modelos })}${campo('gb', 'Armazenamento', ed.gb, { opc: [64, 128, 256, 512, 1024].map(g => [g, g >= 1024 ? '1 TB' : g + ' GB']) })}
      ${campo('cor', 'Cor', ed.cor, { opc: Object.keys(CORES_AP).map(c => [c, c]) })}${campo('cond', 'Condição', ed.cond, { opc: Object.entries(COND).map(([k, [n]]) => [k, n]) })}
      ${campo('imei', 'IMEI (disque *#06#)', ed.imei || '', { im: 'numeric', ph: '15 números', ajuda: ' ' })}${campo('bat', 'Saúde da bateria (%)', ed.bat ?? 100, { im: 'numeric' })}
      ${campo('custo', 'Quanto pagou (R$)', ed.custo ? fmtN(ed.custo) : '', { im: 'decimal' })}${campo('preco', 'Preço à vista (R$)', ed.preco ? fmtN(ed.preco) : '', { im: 'decimal', ajuda: ' ' })}
      ${campo('forn', 'Comprou de quem', ed.fornecedor || '', { lista: [...new Set(D.aps.map(x => x.fornecedor).filter(Boolean))], ph: 'Fornecedor ou cliente' })}${campo('acess', 'O que acompanha', ed.acess || '', { ph: 'Caixa, cabo, nota…' })}
      ${campo('gapple', 'Garantia Apple até (se tiver)', ed.garantiaApple || '', { tipo: 'date' })}${campo('obs', 'Observação', ed.obs || '', { ph: 'Ex.: pequeno risco na lateral' })}
      <div class="campo full"><label>Checklist de teste ${ed.cond === 'novo' ? '<small class="suave">(lacrado não precisa)</small>' : ''}</label><div class="teste">${TESTES.map(([k, n]) => `<label class="ck"><input type="checkbox" data-t="${k}" ${t[k] !== false ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
      <label class="ck full"><input type="checkbox" id="f_vit" ${ed.vitrine !== false ? 'checked' : ''}><span>Mostrar na vitrine online</span></label></div>`,
    rodape: `${a && a.status !== 'vendido' ? '<button class="bt perigo" data-del>Tirar do estoque</button>' : ''}<span style="flex:1"></span><button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Salvar</button>` });
  const atual = () => {
    const c = num(val(m.el, 'custo')), p = num(val(m.el, 'preco')), im = val(m.el, 'imei').replace(/\D/g, '');
    $('#aj_preco', m.el).innerHTML = p > 0 ? `${D.cfg.maxParc}x de ${brl(preco18(p))}${c > 0 ? ` · lucro <b class="bom">${brl(p - c)}</b> (${fmtN((p - c) / p * 100).replace(/,\d+$/, '')}%)` : ''}` : ' ';
    $('#aj_imei', m.el).innerHTML = !im ? ' ' : im.length < 15 ? `${im.length}/15 números` : imeiOk(im) ? (D.aps.some(x => x.imei === im && x.id !== a?.id) ? '<b class="ruim">Esse IMEI já está no sistema</b>' : '<b class="bom">✓ IMEI válido</b>') : '<b class="ruim">IMEI com número errado — confira</b>';
  };
  ['custo', 'preco', 'imei'].forEach(k => $('#f_' + k, m.el).addEventListener('input', atual)); atual();
  const fotos = [...(ed.fotos || [])];
  const pintaF = () => {
    $('#fEd', m.el).innerHTML = fotos.map((f, i) => `<div class="fe"><img src="${f}" alt="">${i ? `<button class="fe-capa" data-fc="${i}" title="Virar capa">★</button>` : '<span class="fe-tag">Capa</span>'}<button class="fe-x" data-fx="${i}">✕</button></div>`).join('')
      + (fotos.length < 4 ? `<label class="fe add">${ic('camera')}<span>Tirar foto</span><input type="file" accept="image/*" capture="environment" hidden data-fa></label><label class="fe add">${ic('mais')}<span>Da galeria</span><input type="file" accept="image/*" multiple hidden data-fa></label>` : '');
    $$('[data-fx]', m.el).forEach(b => b.onclick = () => { fotos.splice(+b.dataset.fx, 1); pintaF(); });
    $$('[data-fc]', m.el).forEach(b => b.onclick = () => { fotos.unshift(...fotos.splice(+b.dataset.fc, 1)); pintaF(); });
    $$('[data-fa]', m.el).forEach(inp => inp.onchange = async () => { for (const f of [...inp.files].slice(0, 4 - fotos.length)) { try { fotos.push(await reduzirFoto(f)); } catch (e) { toast(e.message, 'erro'); } } pintaF(); });
  };
  pintaF();
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-del]', m.el)?.addEventListener('click', () => { if (!confirm('Tirar este aparelho do estoque?')) return; D.aps.splice(D.aps.indexOf(a), 1); salvar(); m.fechar(); toast('Removido'); PG[pag](); });
  $('[data-ok]', m.el).onclick = () => {
    const teste = {}; $$('[data-t]', m.el).forEach(c => { teste[c.dataset.t] = c.checked; });
    const modelo = val(m.el, 'modelo');
    const d = { modelo, marca: marcaDe(modelo), gb: +val(m.el, 'gb'), cor: val(m.el, 'cor'), cond: val(m.el, 'cond'), bat: Math.min(100, +val(m.el, 'bat') || 100), imei: val(m.el, 'imei').replace(/\D/g, ''), custo: r2(num(val(m.el, 'custo'))), preco: r2(num(val(m.el, 'preco'))), fornecedor: val(m.el, 'forn'), acess: val(m.el, 'acess'), garantiaApple: val(m.el, 'gapple') || null, obs: val(m.el, 'obs'), vitrine: $('#f_vit', m.el).checked, fotos: fotos.slice(), teste: val(m.el, 'cond') === 'novo' ? null : teste };
    if (!d.modelo || !(d.preco > 0)) return toast('Coloque o modelo e o preço', 'erro');
    if (d.imei && D.aps.some(x => x.imei === d.imei && x.id !== a?.id)) return toast('Esse IMEI já está cadastrado', 'erro');
    let novo = null; if (a) Object.assign(a, d); else { novo = { id: uid(), status: 'estoque', entrada: hoje(), ...d }; D.aps.push(novo); }
    if ($('#f_fm', m.el).checked && fotos[0]) D.fotosModelo[chaveFoto(d)] = fotos[0];
    if (!salvar()) toast('A memória da demonstração encheu de fotos. No sistema de verdade as fotos ficam na nuvem.', 'aviso'); m.fechar(); toast('Aparelho salvo'); PG[pag]();
    if (novo) { const quem = D.espera.filter(e => e.status === 'aguardando' && combina(e, novo)); if (quem.length) avisarEspera(novo, quem); }
  };
}
function avisarEspera(ap, quem) {
  const m = modal({ titulo: `🎉 ${quem.length} cliente(s) esperando esse aparelho`, corpo: `<p class="suave" style="margin-top:0">Chegou <b>${esc(nomeAp(ap))} ${esc(ap.cor)}</b>. Avise antes que outro compre:</p><div class="lista-v">${quem.map(e => `<div class="lv"><span><b>${esc(e.cliente)}</b><small>pediu em ${dataCurta(e.em)}${e.ate ? ` · até ${brl0(e.ate)}` : ''}${e.troca ? ` · troca ${esc(e.troca)}` : ''}</small></span><a class="bt pri" target="_blank" rel="noopener" href="${waLink(e.tel, `Oi, ${prim(e.cliente)}! Aqui é da ${D.cfg.loja} 😊 Chegou o ${nomeAp(ap)} ${ap.cor} que você estava esperando!\n\n💰 À vista: ${brl(ap.preco)}\n💳 ou ${D.cfg.maxParc}x de ${brl(preco18(ap.preco))}${e.troca ? `\n🔄 Seu ${e.troca} entra na troca` : ''}\n\nPosso separar pra você?`)}">${ic('zap')} Avisar</a></div>`).join('')}</div>` });
}
function reservar(a) {
  if (a.status === 'reservado') {
    const r = a.reserva, m = modal({ titulo: 'Reserva', corpo: `<div class="vd-sel"><span class="ap-img">${figF(a)}</span><div><b>${esc(nomeAp(a))}</b><br><small class="suave">${esc(a.cor)} · ${brl(a.preco)}</small></div></div><div class="vd-l" style="margin-top:12px"><span>Cliente</span><b>${esc(r.cliente)}</b></div><div class="vd-l"><span>Sinal pago</span><b class="num">${brl(r.sinal)}</b></div><div class="vd-l"><span>Reservado até</span><b>${dataBr(r.ate)}</b></div>`,
      rodape: `<button class="bt perigo" data-l>Liberar</button><a class="bt" target="_blank" rel="noopener" href="${waLink(r.tel, `Oi, ${prim(r.cliente)}! Seu ${nomeAp(a)} está separado aqui na ${D.cfg.loja} até ${dataBr(r.ate)} 😊 Quando vem buscar?`)}">${ic('zap')} Lembrar</a><button class="bt pri" data-v>Fechar a venda</button>` });
    $('[data-l]', m.el).onclick = () => { a.status = 'estoque'; delete a.reserva; salvar(); m.fechar(); toast('Aparelho liberado'); PG[pag](); };
    $('[data-v]', m.el).onclick = () => { m.fechar(); venda = novaVenda(); venda.apId = a.id; venda.cli = { nome: r.cliente, tel: r.tel }; venda.pg = r.sinal ? [{ forma: 'pix', valor: r.sinal, sinal: true }] : []; ir('vender'); };
    return;
  }
  const m = modal({ titulo: 'Reservar ' + esc(nomeAp(a)), corpo: `<div class="grade">${campo('c', 'Cliente', '', { lista: D.clientes.map(c => c.nome) })}${campo('t', 'WhatsApp', '', { im: 'tel' })}${campo('s', 'Sinal pago (R$)', '', { im: 'decimal' })}${campo('d', 'Segurar até', addDia(hoje(), 2), { tipo: 'date' })}</div>`, rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Reservar</button>` });
  $('#f_c', m.el).addEventListener('change', e => { const c = D.clientes.find(x => x.nome === e.target.value); if (c) $('#f_t', m.el).value = c.tel; });
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = () => { const c = val(m.el, 'c'); if (!c) return toast('Coloque o nome do cliente', 'erro'); a.status = 'reservado'; a.reserva = { cliente: c, tel: val(m.el, 't'), sinal: r2(num(val(m.el, 's'))), ate: val(m.el, 'd') || addDia(hoje(), 2) }; salvar(); m.fechar(); toast('Reservado'); PG[pag](); };
}
function etiquetas(l) {
  imprimirA4(`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${l.map(a => `<div style="border:1.5px solid #222;border-radius:10px;padding:10px 12px;break-inside:avoid"><div style="font-size:11px;color:${D.cfg.cor};font-weight:700">${esc(D.cfg.loja.toUpperCase())}</div><div style="font-weight:800;font-size:15px;margin:2px 0">${esc(nomeAp(a))}</div><div class="mini">${esc(a.cor)} · ${COND[a.cond][0]}${a.cond !== 'novo' ? ' · bateria ' + a.bat + '%' : ''}</div><div style="font-size:24px;font-weight:900;margin-top:6px">${brl(a.preco)}</div><div style="font-size:12.5px">ou <b>${D.cfg.maxParc}x de ${brl(preco18(a.preco))}</b></div></div>`).join('')}</div>`, 'Etiquetas de preço');
}
function abaAcess() {
  $('#estC').innerHTML = `<div class="barra-ferr"><div class="busca">${ic('busca')}<input id="acB" class="inp" placeholder="Buscar acessório"></div><button class="bt pri" id="acNovo">${ic('mais')} Novo acessório</button></div>
    <div class="tabela" id="acL" style="margin-top:12px"></div>`;
  const lista = () => { const t = $('#acB').value.toLowerCase();
    $('#acL').innerHTML = `<div class="tl cab ac-l"><span>Acessório</span><span>Preço</span><span>Lucro</span><span>Estoque</span><span></span></div>` + D.acess.filter(a => !t || a.nome.toLowerCase().includes(t)).map(a => `<div class="tl ac-l"><span><b>${esc(a.nome)}</b><small class="suave"> · ${esc(a.cat)}</small></span><span class="num">${brl(a.preco)}</span><span class="num bom">${brl(a.preco - a.custo)}</span><span class="qtd"><button class="bt-ic" data-q="${a.id}" data-d="-1">${ic('menos')}</button><b class="${a.qtd <= a.min ? 'ruim' : ''}">${a.qtd}</b><button class="bt-ic" data-q="${a.id}" data-d="1">${ic('mais')}</button></span><span><button class="bt" data-ae="${a.id}">Editar</button></span></div>`).join('');
    $$('[data-q]').forEach(b => b.onclick = () => { const a = D.acess.find(x => x.id === b.dataset.q); a.qtd = Math.max(0, a.qtd + +b.dataset.d); salvar(); lista(); });
    $$('[data-ae]').forEach(b => b.onclick = () => formAc(D.acess.find(x => x.id === b.dataset.ae)));
  };
  $('#acB').oninput = lista; $('#acNovo').onclick = () => formAc(); lista();
}
function formAc(a) {
  const m = modal({ titulo: a ? 'Editar acessório' : 'Novo acessório', corpo: `<div class="grade">${campo('n', 'Nome', a?.nome || '', { full: true })}${campo('c', 'Categoria', a?.cat || 'Capinhas', { lista: [...new Set(D.acess.map(x => x.cat))] })}${campo('q', 'Quantidade', a?.qtd ?? '', { im: 'numeric' })}${campo('cu', 'Custo (R$)', a ? fmtN(a.custo) : '', { im: 'decimal' })}${campo('p', 'Preço (R$)', a ? fmtN(a.preco) : '', { im: 'decimal' })}</div>`, rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Salvar</button>` });
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = () => { const d = { nome: val(m.el, 'n'), cat: val(m.el, 'c') || 'Outros', qtd: +val(m.el, 'q') || 0, custo: r2(num(val(m.el, 'cu'))), preco: r2(num(val(m.el, 'p'))) }; if (!d.nome || !(d.preco > 0)) return toast('Coloque nome e preço', 'erro'); d.min = Math.max(2, Math.round(d.qtd / 5)); if (a) Object.assign(a, d); else D.acess.push({ id: uid(), ...d }); salvar(); m.fechar(); toast('Salvo'); abaAcess(); };
}

// =====================================================================
// VENDER — aparelho + acessórios, troca avaliada, entrada + 18x, envio
// =====================================================================
const novaVenda = () => ({ apId: null, ac: {}, cli: { nome: '', tel: '', cpf: '', cidade: D.cfg.cidade }, troca: null, desconto: 0, pg: [], resto: 'credito', parc: 12, entrega: { tipo: 'retira', frete: 0, cidade: '' } });
let venda = novaVenda();
const totaisVenda = () => {
  const ap = D.aps.find(a => a.id === venda.apId);
  const acs = Object.entries(venda.ac).filter(([, q]) => q > 0).map(([id, q]) => ({ a: D.acess.find(x => x.id === id), q })).filter(x => x.a);
  const sub = r2((ap ? ap.preco : 0) + acs.reduce((t, x) => t + x.a.preco * x.q, 0) + (venda.entrega.tipo === 'envio' ? +venda.entrega.frete || 0 : 0));
  const liq = Math.max(0, r2(sub - (venda.desconto || 0) - (venda.troca?.valor || 0)));
  const ent = r2(venda.pg.reduce((t, p) => t + p.valor, 0)), resto = Math.max(0, r2(liq - ent));
  const p = venda.resto === 'credito' ? parcela(D, resto, venda.parc) : venda.resto === 'debito' ? parcela(D, resto, 1, 'debito') : { tot: resto, cada: resto, taxa: 0, taxaValor: 0, recebe: resto };
  const custo = r2((ap ? ap.custo : 0) + acs.reduce((t, x) => t + x.a.custo * x.q, 0));
  const recebe = r2(ent + p.recebe), lucro = r2(recebe + (venda.troca?.valor || 0) - custo - (venda.entrega.tipo === 'envio' ? +venda.entrega.frete || 0 : 0));
  return { ap, acs, sub, liq, ent, resto, p, custo, recebe, lucro, cobrado: r2(ent + p.tot) };
};
PG.vender = () => {
  const est = D.aps.filter(a => a.status === 'estoque' || a.id === venda.apId).sort((a, b) => a.modelo.localeCompare(b.modelo) || a.gb - b.gb);
  const { ap } = totaisVenda();
  const kit = D.acess.filter(a => /MagSafe|Película 3D|Carregador 20W|Lente/.test(a.nome));
  $('#main').innerHTML = `<div class="vd-g"><div class="pilha">
    <div class="card"><h3><i class="n">1</i> Aparelho</h3>${ap ? `<div class="vd-sel"><span class="ap-img">${figF(ap)}</span><div style="flex:1;min-width:0"><b>${esc(nomeAp(ap))}</b><br><small class="suave">${esc(ap.cor)} · ${COND[ap.cond][0]}${ap.cond !== 'novo' ? ' · bateria ' + ap.bat + '%' : ''}<br>IMEI ${esc(ap.imei)}</small></div><b class="num">${brl(ap.preco)}</b><button class="bt-ic" id="vTira">${ic('x')}</button></div>`
      : `<div class="busca">${ic('busca')}<input id="vBusca" class="inp" placeholder="Bipe o IMEI ou digite o modelo"></div><div class="vd-lista" id="vLista"></div>`}</div>
    <div class="card"><h3><i class="n">2</i> Capinha, película e acessórios</h3><div class="kit">${kit.map(a => `<button class="kit-i ${venda.ac[a.id] ? 'sel' : ''}" data-k="${a.id}"><b>${esc(a.nome)}</b><small class="num">${brl(a.preco)}</small></button>`).join('')}<button class="kit-i" id="vMaisAc"><b>+ Outros</b><small>${D.acess.length} itens</small></button></div>
      ${Object.keys(venda.ac).some(k => venda.ac[k] && !kit.find(a => a.id === k)) ? `<div class="suave" style="margin-top:8px;font-size:13px">Também: ${Object.entries(venda.ac).filter(([k, q]) => q && !kit.find(a => a.id === k)).map(([k, q]) => `${q}× ${esc(D.acess.find(a => a.id === k)?.nome)}`).join(', ')}</div>` : ''}</div>
    <div class="card"><h3><i class="n">3</i> Cliente</h3><div class="grade">${campo('cli', 'Nome', venda.cli.nome, { lista: D.clientes.map(c => c.nome) })}${campo('tel', 'WhatsApp', venda.cli.tel, { im: 'tel' })}${campo('cpf', 'CPF (sai na garantia)', venda.cli.cpf || '', { im: 'numeric' })}${campo('cid', 'Cidade', venda.cli.cidade || '', { lista: [...new Set(D.clientes.map(c => c.cidade))] })}</div><div id="vCliInfo"></div></div>
    <div class="card"><h3><i class="n">4</i> Usado na troca <small class="suave">(opcional)</small></h3>${venda.troca ? `<div class="vd-sel"><div style="flex:1"><b>${esc(venda.troca.modelo)} ${venda.troca.gb} GB</b><br><small class="suave">${esc(venda.troca.obs || 'avaliado')}${venda.troca.imei ? ' · IMEI ' + esc(venda.troca.imei) : ''}</small></div><b class="num bom">− ${brl(venda.troca.valor)}</b><button class="bt-ic" id="vTrocaX">${ic('x')}</button></div>` : `<button class="bt bloco" id="vTroca">${ic('mais')} Avaliar o aparelho do cliente</button>`}</div>
    <div class="card"><h3><i class="n">5</i> Pagamento</h3>
      <div class="ent-l">${venda.pg.map((p, i) => `<div class="vd-l"><span>${p.sinal ? 'Sinal (reserva)' : 'Entrada'} no ${NOME_F[p.forma]}</span><b class="num">${brl(p.valor)} <button class="bt-ic" data-px="${i}">${ic('x')}</button></b></div>`).join('')}</div>
      <div class="ent-add"><input class="inp num" id="vEnt" inputmode="decimal" placeholder="Entrada (R$)"><select class="inp" id="vEntF"><option value="pix">Pix</option><option value="dinheiro">Dinheiro</option><option value="debito">Débito</option></select><button class="bt" id="vEntOk">+ Entrada</button></div>
      <div class="suave" style="margin:12px 0 6px;font-size:13px;font-weight:700" id="vRestoT">O restante</div>
      <div class="formas">${[['pix', 'Pix'], ['dinheiro', 'Dinheiro'], ['debito', 'Débito'], ['credito', `Crédito até ${D.cfg.maxParc}x`]].map(([k, n]) => `<button class="forma ${venda.resto === k ? 'sel' : ''}" data-fm="${k}">${n}</button>`).join('')}</div><div id="vParc" style="margin-top:12px"></div>
      <div class="grade" style="margin-top:10px">${campo('desc', 'Desconto (R$)', venda.desconto ? fmtN(venda.desconto) : '', { im: 'decimal' })}</div></div>
    <div class="card"><h3><i class="n">6</i> Entrega</h3><div class="formas f2">${[['retira', 'Retira na loja'], ['envio', 'Enviar (Correios / transportadora)']].map(([k, n]) => `<button class="forma ${venda.entrega.tipo === k ? 'sel' : ''}" data-en="${k}">${n}</button>`).join('')}</div>
      ${venda.entrega.tipo === 'envio' ? `<div class="grade" style="margin-top:10px">${campo('ecid', 'Cidade / estado', venda.entrega.cidade || venda.cli.cidade || '', { ph: 'Ex.: Petrolina - PE' })}${campo('efrete', 'Frete cobrado (R$)', venda.entrega.frete ? fmtN(venda.entrega.frete) : '', { im: 'decimal' })}${campo('eend', 'Endereço completo', venda.entrega.end || '', { full: true, ph: 'Rua, número, bairro, CEP' })}</div>` : ''}</div>
    </div><div><div class="card vd-res" id="vRes"></div></div></div>`;
  ligarVender();
};
function ligarVender() {
  const lista = () => { const t = ($('#vBusca')?.value || '').toLowerCase().replace(/\s+/g, ' ').trim(), d = t.replace(/\D/g, '');
    const l = D.aps.filter(a => a.status === 'estoque' && (!t || `${a.modelo} ${a.gb} ${a.cor}`.toLowerCase().includes(t) || (d.length >= 4 && a.imei.includes(d)))).sort((a, b) => b.preco - a.preco).slice(0, 8);
    $('#vLista').innerHTML = l.map(a => `<button class="vd-it" data-ap="${a.id}"><span class="ap-img">${figF(a)}</span><span><b>${esc(nomeAp(a))}</b><small>${esc(a.cor)} · ${COND[a.cond][0]}${a.cond !== 'novo' ? ' · 🔋' + a.bat + '%' : ''}</small></span><b class="num">${brl(a.preco)}</b></button>`).join('') || '<p class="suave">Nada encontrado.</p>';
    $$('[data-ap]').forEach(b => b.onclick = () => { guardaCli(); venda.apId = b.dataset.ap; PG.vender(); });
    if (d.length === 15 && l.length === 1) { guardaCli(); venda.apId = l[0].id; PG.vender(); }
  };
  if ($('#vBusca')) { $('#vBusca').oninput = lista; lista(); setTimeout(() => $('#vBusca')?.focus(), 30); }
  $('#vTira')?.addEventListener('click', () => { guardaCli(); venda.apId = null; PG.vender(); });
  $$('[data-k]').forEach(b => b.onclick = () => { guardaCli(); venda.ac[b.dataset.k] = venda.ac[b.dataset.k] ? 0 : 1; PG.vender(); });
  $('#vMaisAc').onclick = () => { guardaCli(); maisAcess(); };
  $('#vTroca')?.addEventListener('click', () => { guardaCli(); avaliarTroca(t => { venda.troca = t; PG.vender(); }); });
  $('#vTrocaX')?.addEventListener('click', () => { guardaCli(); venda.troca = null; PG.vender(); });
  $('#vEntOk').onclick = () => { const v = r2(num($('#vEnt').value)); if (!(v > 0)) return toast('Digite o valor da entrada', 'aviso'); guardaCli(); venda.pg.push({ forma: $('#vEntF').value, valor: v }); PG.vender(); };
  $('#vEnt').onkeydown = e => { if (e.key === 'Enter') $('#vEntOk').click(); };
  $$('[data-px]').forEach(b => b.onclick = () => { guardaCli(); venda.pg.splice(+b.dataset.px, 1); PG.vender(); });
  $$('[data-fm]').forEach(b => b.onclick = () => { venda.resto = b.dataset.fm; $$('[data-fm]').forEach(x => x.classList.toggle('sel', x === b)); pinta(); });
  $$('[data-en]').forEach(b => b.onclick = () => { guardaCli(); venda.entrega.tipo = b.dataset.en; PG.vender(); });
  $('#f_desc').oninput = e => { venda.desconto = r2(num(e.target.value)); pinta(); };
  $('#f_efrete')?.addEventListener('input', e => { venda.entrega.frete = r2(num(e.target.value)); pinta(); });
  $('#f_cli').addEventListener('change', e => { const c = D.clientes.find(x => x.nome === e.target.value); if (c) { $('#f_tel').value = c.tel; $('#f_cid').value = c.cidade || ''; infoCli(c); } });
  const pinta = () => {
    const T = totaisVenda();
    $('#vRestoT').textContent = T.ent ? `O restante: ${brl(T.resto)}` : 'Forma de pagamento';
    $('#vParc').innerHTML = venda.resto === 'credito' ? `<div class="parc">${Array.from({ length: D.cfg.maxParc }, (_, i) => i + 1).map(n => { const x = parcela(D, T.resto, n); return `<button class="${venda.parc === n ? 'sel' : ''}" data-pc="${n}">${n}x <b>${brl(x.cada)}</b><small>${x.repassa ? 'total ' + brl(x.tot) : 'sem juros'}</small></button>`; }).join('')}</div>` : '';
    $$('[data-pc]').forEach(b => b.onclick = () => { venda.parc = +b.dataset.pc; pinta(); });
    const linhas = [];
    if (T.ap) linhas.push([esc(nomeAp(T.ap)) + ' ' + esc(T.ap.cor), brl(T.ap.preco)]);
    T.acs.forEach(x => linhas.push([`${x.q > 1 ? x.q + '× ' : ''}${esc(x.a.nome)}`, brl(x.a.preco * x.q)]));
    if (venda.entrega.tipo === 'envio' && venda.entrega.frete) linhas.push(['Frete', brl(venda.entrega.frete)]);
    if (venda.desconto) linhas.push(['Desconto', '− ' + brl(venda.desconto), 'bom']);
    if (venda.troca) linhas.push([`Troca: ${esc(venda.troca.modelo)}`, '− ' + brl(venda.troca.valor), 'bom']);
    $('#vRes').innerHTML = `<h3>Resumo da venda</h3>${linhas.length ? linhas.map(([a, b, c]) => `<div class="vd-l"><span>${a}</span><b class="num ${c || ''}">${b}</b></div>`).join('') : '<p class="suave">Escolha o aparelho.</p>'}
      <div class="vd-l sub"><span>A pagar</span><b class="num">${brl(T.liq)}</b></div>
      ${venda.pg.map(p => `<div class="vd-l"><span>${p.sinal ? 'Sinal' : 'Entrada'} ${NOME_F[p.forma]}</span><b class="num">${brl(p.valor)}</b></div>`).join('')}
      ${T.p.repassa ? `<div class="vd-l"><span class="suave">Juros do cartão ${venda.parc}x (pago pelo cliente)</span><b class="num">+ ${brl(T.p.tot - T.resto)}</b></div>` : ''}
      <div class="vd-l tot"><span>${venda.resto === 'credito' && T.resto ? `${T.ent ? 'Restante em ' : ''}${venda.parc}x de` : T.ent ? 'Restante' : 'Total'}</span><span class="num">${brl(venda.resto === 'credito' ? T.p.cada : T.p.tot)}</span></div>
      ${T.ent && T.resto ? `<div class="vd-l"><span class="suave">Total pago pelo cliente</span><b class="num">${brl(T.cobrado)}</b></div>` : ''}
      <div class="vd-box"><div class="vd-l"><span>A loja recebe</span><b class="num">${brl(T.recebe)}</b></div>${T.p.taxaValor ? `<div class="vd-l"><span class="suave">Taxa da maquininha</span><span class="num suave">${brl(T.p.taxaValor)}</span></div>` : ''}<div class="vd-l"><span>Seu lucro</span><b class="num ${T.lucro >= 0 ? 'bom' : 'ruim'}">${brl(T.lucro)}</b></div>
      ${T.ap ? `<div class="vd-l"><span class="suave">Garantia</span><b>${T.ap.cond === 'seminovo' ? D.cfg.garantiaSemi + ' meses da loja' : T.ap.garantiaApple ? 'Apple até ' + dataBr(T.ap.garantiaApple) : '12 meses'}</b></div>` : ''}</div>
      <button class="bt pri grande bloco" id="vFim" ${T.ap || T.acs.length ? '' : 'disabled data-porque="Escolha o aparelho ou um acessório"'}>${ic('ok')} Concluir venda</button>
      ${T.ap ? `<button class="bt bloco" id="vOrc">${ic('zap')} Mandar essa proposta no WhatsApp</button>` : ''}`;
    $('#vFim')?.addEventListener('click', concluirVenda);
    $('#vOrc')?.addEventListener('click', () => { guardaCli(); const tel = venda.cli.tel; const txt = textoProposta(T); tel ? window.open(waLink(tel, txt), '_blank') : copiar(txt); });
  };
  pinta();
  const c = D.clientes.find(x => x.nome === venda.cli.nome); if (c) infoCli(c);
}
function infoCli(c) {
  const vs = D.vendas.filter(v => v.cliente.id === c.id || v.cliente.nome === c.nome);
  $('#vCliInfo').innerHTML = vs.length ? `<div class="cli-info">${ic('estrela')} Cliente da casa: ${vs.length} compra(s) · ${brl(somaV(vs, 'total'))} · última em ${dataBr(vs.at(-1).em)}</div>` : '';
}
const guardaCli = () => { if (!$('#f_cli')) return; venda.cli = { nome: val(document, 'cli'), tel: val(document, 'tel'), cpf: val(document, 'cpf'), cidade: val(document, 'cid') }; if ($('#f_ecid')) Object.assign(venda.entrega, { cidade: val(document, 'ecid'), end: val(document, 'eend') }); };
function textoProposta(T) {
  const ap = T.ap; return `Olá${venda.cli.nome ? ', ' + prim(venda.cli.nome) : ''}! Segue a proposta da *${D.cfg.loja}* 📱\n\n*${nomeAp(ap)}* · ${ap.cor}\n${ap.cond === 'novo' ? '✅ Novo lacrado' : `✅ ${COND[ap.cond][0]} · bateria ${ap.bat}%`} · 100% original\n${T.acs.length ? `🎁 ${T.acs.map(x => x.a.nome).join(' + ')}\n` : ''}${venda.troca ? `🔄 Seu ${venda.troca.modelo} ${venda.troca.gb} GB na troca: −${brl(venda.troca.valor)}\n` : ''}\n💰 *${brl(T.liq)}* à vista no Pix\n${T.ent ? `💵 Entrada de ${brl(T.ent)} + ` : '💳 ou '}${venda.resto === 'credito' ? `*${venda.parc}x de ${brl(T.p.cada)}* no cartão` : brl(T.p.tot)}\n🛡️ Garantia ${ap.cond === 'seminovo' ? D.cfg.garantiaSemi + ' meses' : 'de fábrica'}\n📦 Enviamos pra todo o Brasil\n\nPosso separar pra você? 😊`;
}
function maisAcess() {
  const m = modal({ titulo: 'Acessórios', larg: true, corpo: `<div class="lista-v">${D.acess.map(a => `<div class="lv"><span><b>${esc(a.nome)}</b><small>${brl(a.preco)} · ${a.qtd} no estoque</small></span><span class="qtd"><button class="bt-ic" data-q="${a.id}" data-d="-1">${ic('menos')}</button><b id="q_${a.id}">${venda.ac[a.id] || 0}</b><button class="bt-ic" data-q="${a.id}" data-d="1">${ic('mais')}</button></span></div>`).join('')}</div>`, rodape: `<button class="bt pri" data-ok>Pronto</button>`, aoFechar: () => PG.vender() });
  $$('[data-q]', m.el).forEach(b => b.onclick = () => { const id = b.dataset.q; venda.ac[id] = Math.max(0, (venda.ac[id] || 0) + +b.dataset.d); $('#q_' + id, m.el).textContent = venda.ac[id]; });
  $('[data-ok]', m.el).onclick = () => m.fechar();
}
function avaliarTroca(fim, pre = {}) {
  const modelos = Object.keys(BASE_TROCA).sort();
  const m = modal({ titulo: 'Avaliar o usado na troca', larg: true, corpo: `<div class="grade">${campo('tm', 'Modelo do aparelho do cliente', pre.modelo || '', { lista: modelos, ph: 'Ex.: iPhone 12' })}${campo('tg', 'Armazenamento', pre.gb || 128, { opc: [64, 128, 256, 512].map(g => [g, g + ' GB']) })}${campo('tb', 'Saúde da bateria (%)', '', { im: 'numeric', ph: 'Ajustes › Bateria' })}${campo('ti', 'IMEI do usado', '', { im: 'numeric' })}</div>
      <div class="campo" style="margin-top:12px"><label>Como está o aparelho? Marque o que tiver:</label><div class="teste">${DESC_TROCA.map(([k, n, p]) => `<label class="ck"><input type="checkbox" data-dt="${k}"><span>${n} <small class="suave">−${Math.round(p * 100)}%</small></span></label>`).join('')}</div></div>
      <div class="aval" id="tAv"></div><div class="grade">${campo('tv', 'Valor que você vai pagar (R$)', '', { im: 'decimal', ajuda: 'Pode ajustar depois de olhar o aparelho.' })}</div>`,
    rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Usar na venda</button>` });
  let sug = 0;
  const calc = () => {
    const bat = +val(m.el, 'tb'); if (bat) { $('[data-dt=bat]', m.el).checked = bat < 85 && bat >= 80; $('[data-dt=bat2]', m.el).checked = bat < 80; }
    const r = avaliar(val(m.el, 'tm'), +val(m.el, 'tg'), $$('[data-dt]:checked', m.el).map(c => c.dataset.dt));
    const tv = $('#f_tv', m.el); if (r) { if (!tv.value || num(tv.value) === sug) tv.value = fmtN(r.valor); sug = r.valor; }
    $('#tAv', m.el).innerHTML = r ? `<div class="aval-v"><small>Valor sugerido pela tabela (${esc(r.base)})</small><b class="num">${brl(r.valor)}</b></div>` : val(m.el, 'tm') ? '<p class="suave">Modelo fora da tabela: coloque o valor na mão.</p>' : '';
  };
  $$('input,select', m.el).forEach(i => i.addEventListener(i.type === 'checkbox' || i.tagName === 'SELECT' ? 'change' : 'input', calc));
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = () => { const modelo = val(m.el, 'tm'), v = r2(num(val(m.el, 'tv'))); if (!modelo || !(v > 0)) return toast('Coloque o modelo e o valor', 'erro');
    const obs = $$('[data-dt]:checked', m.el).map(c => DESC_TROCA.find(x => x[0] === c.dataset.dt)[1]).join(', ');
    m.fechar(); fim({ modelo, gb: +val(m.el, 'tg'), bat: +val(m.el, 'tb') || 85, imei: val(m.el, 'ti').replace(/\D/g, ''), valor: v, obs: obs || 'Sem defeitos' }); };
}
function concluirVenda() {
  guardaCli(); const T = totaisVenda(), c0 = venda.cli;
  if (!c0.nome) { toast('Coloque o nome do cliente', 'erro'); $('#f_cli')?.focus(); return; }
  if (venda.entrega.tipo === 'envio' && !venda.entrega.cidade) return toast('Coloque a cidade do envio', 'erro');
  let cli = D.clientes.find(c => c.nome.toLowerCase() === c0.nome.toLowerCase());
  if (!cli) { cli = { id: uid(), nome: c0.nome, tel: c0.tel, cpf: c0.cpf, cidade: c0.cidade, desde: hoje(), video: false, obs: '' }; D.clientes.push(cli); } else Object.assign(cli, { tel: c0.tel || cli.tel, cpf: c0.cpf || cli.cpf, cidade: c0.cidade || cli.cidade });
  const itens = [];
  if (T.ap) itens.push({ tipo: 'ap', apId: T.ap.id, desc: `${nomeAp(T.ap)} ${T.ap.cor}`, modelo: T.ap.modelo, gb: T.ap.gb, cor: T.ap.cor, cond: T.ap.cond, bat: T.ap.bat, imei: T.ap.imei, preco: T.ap.preco, custo: T.ap.custo });
  T.acs.forEach(x => { itens.push({ tipo: 'ac', acId: x.a.id, desc: x.a.nome, qtd: x.q, preco: x.a.preco, custo: x.a.custo }); x.a.qtd = Math.max(0, x.a.qtd - x.q); });
  const pagamentos = venda.pg.map(p => ({ ...p, recebe: p.forma === 'debito' ? r2(p.valor * (1 - D.cfg.taxas[0] / 100)) : p.valor }));
  if (T.resto > 0) pagamentos.push(venda.resto === 'credito' ? { forma: 'credito', valor: T.resto, parcelas: venda.parc, cobrado: T.p.tot, taxa: T.p.taxa, recebe: T.p.recebe } : venda.resto === 'debito' ? { forma: 'debito', valor: T.resto, cobrado: T.resto, taxa: T.p.taxa, recebe: T.p.recebe } : { forma: venda.resto, valor: T.resto });
  const v = { id: uid(), n: D.proxVenda++, itens, desconto: venda.desconto, cliente: { id: cli.id, nome: cli.nome, tel: cli.tel, cpf: cli.cpf, cidade: cli.cidade }, troca: venda.troca, pagamentos, sub: T.sub, total: T.liq, recebe: T.recebe, custo: T.custo, lucro: T.lucro,
    garantia: T.ap ? (T.ap.cond === 'seminovo' ? D.cfg.garantiaSemi : 12) : 3, entrega: venda.entrega.tipo === 'envio' ? { ...venda.entrega, status: 'separando', rastreio: '' } : { tipo: 'retira' }, em: new Date().toISOString(), vendedor: D.cfg.dono };
  if (T.ap) { T.ap.status = 'vendido'; T.ap.vendaId = v.id; T.ap.vendidoEm = hoje(); delete T.ap.reserva; }
  if (venda.troca) { const t = venda.troca; D.aps.push({ id: uid(), marca: marcaDe(t.modelo), modelo: t.modelo, gb: t.gb, cor: 'Preto', cond: 'seminovo', bat: t.bat, imei: t.imei, custo: t.valor, preco: Math.ceil(t.valor * 1.3 / 50) * 50 - 1, fornecedor: 'Troca · ' + cli.nome, entrada: hoje(), status: 'estoque', vitrine: false, daTroca: true, teste: null, obs: t.obs }); }
  D.espera.filter(e => e.status === 'aguardando' && e.cliente.toLowerCase() === cli.nome.toLowerCase()).forEach(e => { e.status = 'atendido'; });
  D.vendas.push(v); salvar(); venda = novaVenda(); repinta();
  vendaFeita(v);
}
function vendaFeita(v) {
  const ap = v.itens.find(i => i.tipo === 'ap'), cr = v.pagamentos.find(p => p.forma === 'credito');
  const msg = `Olá, ${prim(v.cliente.nome)}! Obrigado pela compra na ${D.cfg.loja} 🙏😊\n\n${ap ? `📱 ${ap.desc}\nIMEI ${ap.imei}\n🛡️ Garantia até ${dataBr(addMes(v.em, v.garantia))}\n` : ''}${v.itens.filter(i => i.tipo === 'ac').map(i => '🎁 ' + i.desc).join('\n')}\n💰 ${brl(v.total)}${cr ? ` · ${cr.parcelas}x de ${brl(cr.cobrado / cr.parcelas)} no cartão` : ''}${v.entrega.tipo === 'envio' ? '\n📦 Seu pedido vai ser enviado e mando o código de rastreio aqui.' : ''}\n\nQualquer coisa, é só chamar aqui. Deus abençoe!`;
  const m = modal({ titulo: `Venda nº ${v.n} concluída`, corpo: `<div class="fim-v"><div class="conf">🎉</div><h2>${esc(ap ? ap.desc : 'Venda')} vendido!</h2><p class="suave">${esc(v.cliente.nome)} · ${brl(v.total)} · lucro <b class="bom">${brl(v.lucro)}</b>${v.troca ? '<br>O aparelho da troca entrou no estoque (fora da vitrine até você revisar).' : ''}</p></div>`,
    rodape: `<button class="bt" data-n>Nova venda</button>${v.cliente.tel ? `<a class="bt" target="_blank" rel="noopener" href="${waLink(v.cliente.tel, msg)}">${ic('zap')} Mandar recibo</a><a class="bt" target="_blank" rel="noopener" href="${waLink(v.cliente.tel, `${prim(v.cliente.nome)}, posso postar um vídeo seu recebendo o aparelho no Instagram da ${D.cfg.loja}? 📸😄`)}">${ic('video')} Pedir vídeo</a>` : ''}<button class="bt pri" data-t>${ic('imp')} Garantia e recibo</button>` });
  $('[data-n]', m.el).onclick = () => { m.fechar(); ir('vender'); };
  $('[data-t]', m.el).onclick = () => termo(v);
}
function cabDoc() { return `<div class="cab">${logoSvg(D.cfg.cor)}<div><h1 style="font-size:22px">${esc(D.cfg.loja)}</h1><div class="mini">${esc(D.cfg.cidade)} · WhatsApp ${esc(D.cfg.zap.replace(/^55/, ''))}${D.cfg.insta ? ' · @' + esc(D.cfg.insta) : ''}</div></div></div>`; }
function termo(v) {
  const ap = v.itens.find(i => i.tipo === 'ap'), ate = addMes(v.em, v.garantia);
  imprimirA4(`${cabDoc()}<h2 style="margin:0 0 4px;font-size:17px">Recibo de venda nº ${v.n} e termo de garantia</h2><p class="mini" style="margin:0 0 12px">${dataBr(v.em)} · vendedor ${esc(v.vendedor)}</p>
    <table><tr><td style="width:28%"><b>Cliente</b></td><td>${esc(v.cliente.nome)}${v.cliente.cpf ? ' · CPF ' + esc(v.cliente.cpf) : ''}${v.cliente.tel ? ' · ' + esc(v.cliente.tel) : ''}</td></tr>
    ${v.itens.map(i => `<tr><td><b>${i.tipo === 'ap' ? 'Aparelho' : 'Acessório'}</b></td><td>${i.qtd > 1 ? i.qtd + '× ' : ''}${esc(i.desc)}${i.tipo === 'ap' ? `<br>${COND[i.cond]?.[0] || ''}${i.cond !== 'novo' ? ' · bateria ' + i.bat + '%' : ''} · <b>IMEI ${esc(i.imei || '—')}</b>` : ''}</td></tr>`).join('')}
    ${v.troca ? `<tr><td><b>Aparelho recebido na troca</b></td><td>${esc(v.troca.modelo)} ${v.troca.gb} GB${v.troca.imei ? ' · IMEI ' + esc(v.troca.imei) : ''} · avaliado em ${brl(v.troca.valor)}. O cliente declara ser o dono do aparelho e que ele não é roubado nem tem bloqueio.</td></tr>` : ''}
    <tr><td><b>Pagamento</b></td><td>${v.pagamentos.map(p => `${NOME_F[p.forma]} ${brl(p.cobrado || p.valor)}${p.parcelas > 1 ? ` em ${p.parcelas}x de ${brl((p.cobrado || p.valor) / p.parcelas)}` : ''}`).join(' + ')}${v.desconto ? ` · desconto ${brl(v.desconto)}` : ''}</td></tr>
    <tr><td><b>Total</b></td><td><b>${brl(v.total)}</b></td></tr>${ap ? `<tr><td><b>Garantia</b></td><td><b>até ${dataBr(ate)}</b> (${v.garantia} meses${ap.cond === 'novo' ? ', de fábrica' : ' da loja'})</td></tr>` : ''}${v.entrega.tipo === 'envio' ? `<tr><td><b>Entrega</b></td><td>Envio para ${esc(v.entrega.cidade)}${v.entrega.end ? ' — ' + esc(v.entrega.end) : ''}</td></tr>` : ''}</table>
    <p style="font-size:12px;line-height:1.55;margin-top:14px"><b>Condições da garantia:</b> cobre defeitos de funcionamento do aparelho. Não cobre quedas, tela ou vidro quebrado, contato com líquidos, aparelho aberto ou consertado por terceiros, oxidação ou mau uso. Para usar a garantia, traga este documento e o aparelho. Bateria de seminovo: garantia de funcionamento, não da porcentagem.</p>
    ${D.cfg.verso ? `<p class="mini" style="text-align:center;margin-top:10px"><i>${esc(D.cfg.verso)}</i></p>` : ''}
    <div style="display:flex;justify-content:space-between;margin-top:54px;font-size:12.5px"><span>______________________________<br>${esc(D.cfg.loja)}</span><span>______________________________<br>${esc(v.cliente.nome)}</span></div>`, 'Garantia ' + v.n);
}
function verVenda(v) {
  const ap = v.itens.find(i => i.tipo === 'ap');
  const m = modal({ titulo: `Venda nº ${v.n}`, larg: true, corpo: `<div class="vd-sel">${ap ? `<span class="ap-img">${figF(ap)}</span>` : ''}<div style="flex:1"><b>${esc(ap ? ap.desc : v.itens[0].desc)}</b><br><small class="suave">${ap ? 'IMEI ' + esc(ap.imei) + ' · ' : ''}${dataBr(v.em)} · ${esc(v.vendedor)}</small></div></div>
    <div style="margin-top:12px">${v.itens.map(i => `<div class="vd-l"><span>${i.qtd > 1 ? i.qtd + '× ' : ''}${esc(i.desc)}</span><b class="num">${brl(i.preco * (i.qtd || 1))}</b></div>`).join('')}${v.troca ? `<div class="vd-l"><span>Troca: ${esc(v.troca.modelo)} ${v.troca.gb} GB</span><b class="num bom">− ${brl(v.troca.valor)}</b></div>` : ''}${v.desconto ? `<div class="vd-l"><span>Desconto</span><b class="num bom">− ${brl(v.desconto)}</b></div>` : ''}
    <div class="vd-l sub"><span>Total</span><b class="num">${brl(v.total)}</b></div>${v.pagamentos.map(p => `<div class="vd-l"><span class="suave">${NOME_F[p.forma]}${p.parcelas > 1 ? ' ' + p.parcelas + 'x' : ''}</span><span class="num">${brl(p.cobrado || p.valor)}</span></div>`).join('')}
    <div class="vd-l"><span>A loja recebeu</span><b class="num">${brl(v.recebe)}</b></div><div class="vd-l"><span>Lucro</span><b class="num bom">${brl(v.lucro)}</b></div><div class="vd-l"><span>Cliente</span><b>${esc(v.cliente.nome)} · ${esc(v.cliente.cidade || '')}</b></div>${ap ? `<div class="vd-l"><span>Garantia até</span><b>${dataBr(addMes(v.em, v.garantia))}</b></div>` : ''}</div>`,
    rodape: `${v.cliente.tel ? `<a class="bt" target="_blank" rel="noopener" href="${waLink(v.cliente.tel, `Olá, ${prim(v.cliente.nome)}! Aqui é da ${D.cfg.loja} 😊`)}">${ic('zap')} WhatsApp</a>` : ''}<button class="bt pri" data-t>${ic('imp')} Garantia e recibo</button>` });
  $('[data-t]', m.el).onclick = () => termo(v);
}

// =====================================================================
// ORÇAMENTO RÁPIDO — responder Instagram e WhatsApp em segundos
// =====================================================================
const orc = { apId: null, ent: 0, troca: null, tel: '' };
PG.orcamento = () => {
  const est = D.aps.filter(a => a.status === 'estoque'), ap = D.aps.find(a => a.id === orc.apId) || null;
  $('#main').innerHTML = `<div class="vd-g"><div class="pilha">
    <div class="card"><h3>Qual aparelho o cliente perguntou?</h3><div class="busca">${ic('busca')}<input id="oB" class="inp" placeholder="Ex.: 15 pro max, 13, C61"></div><div class="orc-chips" id="oL"></div></div>
    <div class="card"><h3>Entrada e troca</h3><div class="grade">${campo('oent', 'Entrada (R$)', orc.ent ? fmtN(orc.ent) : '', { im: 'decimal', ph: 'Sem entrada' })}${campo('otel', 'WhatsApp do cliente (opcional)', orc.tel, { im: 'tel' })}</div>
      <div style="margin-top:10px">${orc.troca ? `<div class="vd-sel"><div style="flex:1"><b>Troca: ${esc(orc.troca.modelo)} ${orc.troca.gb} GB</b><br><small class="suave">${esc(orc.troca.obs)}</small></div><b class="num bom">− ${brl(orc.troca.valor)}</b><button class="bt-ic" id="oTx">${ic('x')}</button></div>` : `<button class="bt bloco" id="oTr">${ic('mais')} Cliente quer dar o usado na troca</button>`}</div></div></div>
    <div><div class="card vd-res" id="oRes"></div></div></div>`;
  const lista = () => { const t = $('#oB').value.toLowerCase().trim();
    const l = est.filter(a => !t || `${a.modelo} ${a.gb}`.toLowerCase().includes(t)).sort((a, b) => b.preco - a.preco);
    $('#oL').innerHTML = l.map(a => `<button class="oc ${a.id === orc.apId ? 'sel' : ''}" data-oa="${a.id}"><span class="ap-img">${figF(a)}</span><span><b>${esc(nomeAp(a))}</b><small>${esc(a.cor)} · ${COND[a.cond][0]}</small><b class="num">${brl0(a.preco)}</b></span></button>`).join('') || `<p class="suave">Não tem no estoque. <button class="bt" id="oEsp">Colocar na lista de espera</button></p>`;
    $$('[data-oa]').forEach(b => b.onclick = () => { orc.apId = b.dataset.oa; lista(); res(); });
    $('#oEsp')?.addEventListener('click', () => formEspera({ modelo: $('#oB').value, tel: orc.tel }));
  };
  const res = () => {
    const ap = D.aps.find(a => a.id === orc.apId);
    if (!ap) { $('#oRes').innerHTML = '<h3>Proposta</h3><p class="suave">Toque num aparelho para montar a proposta com todas as parcelas.</p>'; return; }
    const liq = Math.max(0, ap.preco - (orc.troca?.valor || 0)), resto = Math.max(0, liq - orc.ent);
    const ps = [1, 2, 3, 6, 10, 12, 18].filter(n => n <= D.cfg.maxParc).map(n => [n, parcela(D, resto, n)]);
    const txt = `📱 *${nomeAp(ap)}* · ${ap.cor}\n${ap.cond === 'novo' ? '✅ Novo lacrado' : `✅ ${COND[ap.cond][0]} · bateria ${ap.bat}%`} · 100% original\n\n💰 À vista no Pix: *${brl(liq)}*${orc.troca ? ` (já com seu ${orc.troca.modelo} na troca: −${brl(orc.troca.valor)})` : ''}\n${orc.ent ? `💵 Entrada: ${brl(orc.ent)}\n💳 Restante no cartão:\n` : '💳 No cartão:\n'}${ps.filter(([n]) => n > 1).map(([n, x]) => `   ${n}x de ${brl(x.cada)}`).join('\n')}\n\n🛡️ Garantia ${ap.cond === 'seminovo' ? D.cfg.garantiaSemi + ' meses' : 'de fábrica'} · 📦 enviamos pra todo o Brasil\n📍 ${D.cfg.loja} · ${D.cfg.cidade}`;
    $('#oRes').innerHTML = `<h3>Proposta pronta</h3><div class="vd-sel"><span class="ap-img">${figF(ap)}</span><div style="flex:1"><b>${esc(nomeAp(ap))}</b><br><small class="suave">${esc(ap.cor)} · ${COND[ap.cond][0]}${ap.cond !== 'novo' ? ' · 🔋' + ap.bat + '%' : ''}</small></div></div>
      <div class="tab-parc"><div class="pix"><span>${orc.ent ? 'Restante no Pix' : 'À vista no Pix'}</span><b class="num">${brl(resto)}</b><small>${orc.troca ? 'já com a troca' : 'melhor preço'}</small></div>${ps.map(([n, x]) => `<div><span>${n === 1 ? (orc.ent ? 'Restante 1x' : 'Crédito 1x') : n + 'x'}</span><b class="num">${brl(x.cada)}</b><small>${n > 1 && x.repassa ? 'total ' + brl(x.tot) : 'sem juros'}</small></div>`).join('')}</div>
      <textarea class="inp" id="oTxt" rows="9">${esc(txt)}</textarea>
      <div class="barra-ferr" style="margin:0"><button class="bt" id="oCop">${ic('copiar')} Copiar</button><a class="bt pri" id="oZap" target="_blank" rel="noopener" href="${orc.tel ? waLink(orc.tel, txt) : 'https://wa.me/?text=' + encodeURIComponent(txt)}">${ic('zap')} Abrir no WhatsApp</a><button class="bt" id="oVen">Fechar venda</button></div>`;
    $('#oCop').onclick = () => copiar($('#oTxt').value);
    $('#oTxt').oninput = e => { $('#oZap').href = orc.tel ? waLink(orc.tel, e.target.value) : 'https://wa.me/?text=' + encodeURIComponent(e.target.value); };
    $('#oVen').onclick = () => { venda = novaVenda(); venda.apId = ap.id; venda.troca = orc.troca; venda.cli.tel = orc.tel; if (orc.ent) venda.pg = [{ forma: 'pix', valor: orc.ent }]; ir('vender'); };
  };
  $('#oB').oninput = lista; $('#f_oent').oninput = e => { orc.ent = r2(num(e.target.value)); res(); }; $('#f_otel').oninput = e => { orc.tel = e.target.value.trim(); res(); };
  $('#oTr')?.addEventListener('click', () => avaliarTroca(t => { orc.troca = t; PG.orcamento(); }));
  $('#oTx')?.addEventListener('click', () => { orc.troca = null; PG.orcamento(); });
  lista(); res();
};

// =====================================================================
// LISTA DE ESPERA E RESERVAS
// =====================================================================
PG.espera = () => {
  const ag = D.espera.filter(e => e.status === 'aguardando'), res = D.aps.filter(a => a.status === 'reservado');
  $('#main').innerHTML = `<div class="barra-ferr"><p class="suave" style="margin:0;flex:1">Cliente pediu um modelo que não tem? Anote aqui. Quando o aparelho chegar, o sistema avisa e você manda o WhatsApp com um toque.</p><button class="bt pri" id="eNovo">${ic('mais')} Cliente esperando</button></div>
    <div class="card" style="margin-top:12px"><h3>Esperando modelo <b class="suave">${ag.length}</b></h3><div class="lista-v">${ag.map(e => { const tem = D.aps.filter(a => combina(e, a));
      return `<div class="lv ${tem.length ? 'tem' : ''}"${puxa(tem.length ? ['Avisar', 'pxAvisar', { id: e.id }] : null, ['Resolvido', 'pxResolvido', { id: e.id }, 1])}><span><b>${esc(e.cliente)}</b> quer <b>${esc(e.modelo)}${e.gb ? ' ' + e.gb + ' GB' : ''}</b>${e.cor && !/qualquer/i.test(e.cor) ? ' ' + esc(e.cor) : ''}<small>desde ${dataCurta(e.em)}${e.ate ? ' · paga até ' + brl0(e.ate) : ''}${e.troca ? ' · troca: ' + esc(e.troca) : ''}</small></span>
        ${tem.length ? `<span class="tag verde">Tem no estoque!</span><a class="bt pri" target="_blank" rel="noopener" href="${waLink(e.tel, `Oi, ${prim(e.cliente)}! Aqui é da ${D.cfg.loja} 😊 Chegou o ${nomeAp(tem[0])} ${tem[0].cor} que você estava esperando! À vista ${brl(tem[0].preco)} ou ${D.cfg.maxParc}x de ${brl(preco18(tem[0].preco))}. Separo pra você?`)}">${ic('zap')} Avisar</a>` : `<span class="tag">Aguardando</span>`}<button class="bt-ic" data-ex="${e.id}" title="Já resolvido">${ic('ok')}</button></div>`; }).join('') || '<p class="suave">Ninguém esperando.</p>'}</div></div>
    <div class="card" style="margin-top:16px"><h3>Aparelhos reservados <b class="suave">${res.length}</b></h3><div class="lista-v">${res.map(a => `<div class="lv"><span class="ap-img">${figF(a)}</span><span><b>${esc(nomeAp(a))} ${esc(a.cor)}</b><small>${esc(a.reserva.cliente)} · sinal ${brl(a.reserva.sinal)} · até ${dataBr(a.reserva.ate)}${a.reserva.ate < hoje() ? ' · <b class="ruim">venceu</b>' : ''}</small></span><button class="bt" data-rv="${a.id}">Abrir</button></div>`).join('') || '<p class="suave">Nenhuma reserva. Reserve pelo estoque (ícone do relógio).</p>'}</div></div>`;
  $('#eNovo').onclick = () => formEspera();
  $$('[data-ex]').forEach(b => b.onclick = () => { D.espera.find(e => e.id === b.dataset.ex).status = 'atendido'; salvar(); repinta(); });
  $$('[data-rv]').forEach(b => b.onclick = () => reservar(D.aps.find(a => a.id === b.dataset.rv)));
};
function formEspera(pre = {}) {
  const m = modal({ titulo: 'Cliente esperando modelo', corpo: `<div class="grade">${campo('c', 'Cliente', '', { lista: D.clientes.map(c => c.nome) })}${campo('t', 'WhatsApp', pre.tel || '', { im: 'tel' })}${campo('m', 'Modelo que quer', pre.modelo || '', { lista: [...new Set([...Object.keys(BASE_TROCA), 'iPhone 17', 'iPhone 17 Pro', 'iPhone 17 Pro Max'])] })}${campo('g', 'Armazenamento', '', { opc: [['', 'Tanto faz'], [128, '128 GB'], [256, '256 GB'], [512, '512 GB']] })}${campo('cor', 'Cor', 'Qualquer')}${campo('a', 'Paga até (R$)', '', { im: 'decimal' })}${campo('tr', 'Usado pra dar na troca', '', { full: true, ph: 'Ex.: iPhone 12 128 GB' })}</div>`, rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Anotar</button>` });
  $('#f_c', m.el).addEventListener('change', e => { const c = D.clientes.find(x => x.nome === e.target.value); if (c) $('#f_t', m.el).value = c.tel; });
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = () => { const e = { id: uid(), cliente: val(m.el, 'c'), tel: val(m.el, 't'), modelo: val(m.el, 'm'), gb: +val(m.el, 'g') || 0, cor: val(m.el, 'cor'), ate: r2(num(val(m.el, 'a'))), troca: val(m.el, 'tr'), em: hoje(), status: 'aguardando' };
    if (!e.cliente || !e.modelo) return toast('Coloque o cliente e o modelo', 'erro'); D.espera.push(e); salvar(); m.fechar(); toast('Anotado. Aviso quando chegar!'); repinta(); };
}

// =====================================================================
// ENVIOS
// =====================================================================
const ST_EN = { separando: ['Separar e despachar', 'amb'], enviado: ['A caminho', 'azul'], entregue: ['Entregue', 'verde'] };
let enF = 'separando';
PG.envios = () => {
  const todos = D.vendas.filter(v => v.entrega?.tipo === 'envio'), l = todos.filter(v => v.entrega.status === enF).sort((a, b) => b.em.localeCompare(a.em));
  $('#main').innerHTML = `<div class="chips">${Object.entries(ST_EN).map(([k, [n]]) => `<button class="chip ${enF === k ? 'ativo' : ''}" data-ef="${k}">${n}<b>${todos.filter(v => v.entrega.status === k).length}</b></button>`).join('')}</div>
    <div class="os-l" style="margin-top:12px">${l.map(v => { const ap = v.itens.find(i => i.tipo === 'ap'), [sn, sc] = ST_EN[v.entrega.status];
      return `<div class="card os"><div class="os-h"><div><b>${esc(v.cliente.nome)}</b><small class="suave">${esc(v.entrega.cidade)} · venda nº ${v.n} · ${dataBr(v.em)}</small></div><span class="tag ${sc}">${sn}</span></div>
        <div class="os-d">${v.itens.map(i => esc((i.qtd > 1 ? i.qtd + '× ' : '') + i.desc)).join('<br>')}${v.entrega.end ? `<br><small class="suave">${esc(v.entrega.end)}</small>` : ''}</div>
        ${v.entrega.status === 'separando' ? `<div class="ent-add"><input class="inp" placeholder="Código de rastreio" data-rc="${v.id}"><button class="bt pri" data-desp="${v.id}">Despachado</button></div>` : `<div class="vd-l"><span class="suave">Rastreio</span><b class="imei">${esc(v.entrega.rastreio || '—')}</b></div>`}
        <div class="barra-ferr" style="margin:0">${v.entrega.status === 'enviado' ? `<button class="bt" data-ent="${v.id}">${ic('ok')} Chegou</button>` : ''}${v.cliente.tel ? `<a class="bt" target="_blank" rel="noopener" href="${waLink(v.cliente.tel, v.entrega.rastreio ? `Oi, ${prim(v.cliente.nome)}! Seu ${ap ? ap.desc : 'pedido'} já foi enviado 📦\nCódigo de rastreio: ${v.entrega.rastreio}\nAcompanhe em: https://rastreamento.correios.com.br\n\n${D.cfg.loja} agradece!` : `Oi, ${prim(v.cliente.nome)}! Seu pedido da ${D.cfg.loja} está sendo separado pra envio 📦`)}">${ic('zap')} Avisar cliente</a>` : ''}<button class="bt" data-ev="${v.id}">Etiqueta</button></div></div>`; }).join('') || '<div class="card vazio"><b>Nada aqui</b></div>'}</div>`;
  $$('[data-ef]').forEach(b => b.onclick = () => { enF = b.dataset.ef; PG.envios(); });
  $$('[data-desp]').forEach(b => b.onclick = () => { const v = D.vendas.find(x => x.id === b.dataset.desp), cod = $(`[data-rc="${v.id}"]`).value.trim().toUpperCase(); v.entrega.status = 'enviado'; v.entrega.rastreio = cod; salvar(); toast('Despachado. Avise o cliente!'); repinta(); enF = 'enviado'; PG.envios(); });
  $$('[data-ent]').forEach(b => b.onclick = () => { D.vendas.find(x => x.id === b.dataset.ent).entrega.status = 'entregue'; salvar(); repinta(); });
  $$('[data-ev]').forEach(b => b.onclick = () => { const v = D.vendas.find(x => x.id === b.dataset.ev); imprimirA4(`<div style="border:2px dashed #333;padding:22px;width:120mm;border-radius:10px"><div class="mini">REMETENTE</div><b>${esc(D.cfg.loja)}</b><div class="mini">${esc(D.cfg.cidade)} · ${esc(D.cfg.zap.replace(/^55/, ''))}</div><hr><div class="mini">DESTINATÁRIO</div><div style="font-size:20px;font-weight:800">${esc(v.cliente.nome)}</div><div style="font-size:15px">${esc(v.entrega.end || '')}<br>${esc(v.entrega.cidade)}</div><div class="mini" style="margin-top:8px">Tel. ${esc(v.cliente.tel || '')} · Pedido nº ${v.n}</div></div>`, 'Etiqueta de envio'); });
};

// =====================================================================
// CLIENTES
// =====================================================================
let cliF = 'todos', cliB = '';
PG.clientes = () => {
  const dados = D.clientes.map(c => { const vs = D.vendas.filter(v => v.cliente.id === c.id); return { c, vs, tot: somaV(vs, 'total'), ult: vs.map(v => v.em).sort().at(-1) || '' }; });
  const aniv = new Set(umAno().map(v => v.cliente.id));
  const f = { todos: () => true, aniv: x => aniv.has(x.c.id), video: x => x.c.video, fora: x => x.c.cidade && !/Pilão/i.test(x.c.cidade), vip: x => x.vs.length >= 2 };
  const t = cliB.toLowerCase(), l = dados.filter(f[cliF]).filter(x => !t || `${x.c.nome} ${x.c.tel} ${x.c.cidade}`.toLowerCase().includes(t)).sort((a, b) => b.ult.localeCompare(a.ult));
  $('#main').innerHTML = `<div class="barra-ferr"><div class="busca">${ic('busca')}<input id="cB" class="inp" placeholder="Nome, telefone ou cidade" value="${esc(cliB)}"></div></div>
    <div class="chips" style="margin:12px 0">${[['todos', 'Todos'], ['vip', 'Compraram 2+ vezes'], ['aniv', '1 ano de compra (oferecer troca)'], ['fora', 'De outras cidades'], ['video', 'Autorizaram vídeo']].map(([k, n]) => `<button class="chip ${cliF === k ? 'ativo' : ''}" data-cf="${k}">${n}<b>${dados.filter(f[k]).length}</b></button>`).join('')}</div>
    <div class="tabela"><div class="tl cab cl-l"><span>Cliente</span><span>Cidade</span><span>Compras</span><span>Total</span><span>Última</span></div>${l.map(x => `<div class="tl cl-l" data-cl="${x.c.id}"${puxa(['Vender', 'pxVenderCli', { id: x.c.id }], x.c.tel ? ['WhatsApp', 'pxZap', { id: x.c.id }] : null)}><span><b>${esc(x.c.nome)}</b>${x.c.video ? ' <span title="Autorizou vídeo">🎬</span>' : ''}${aniv.has(x.c.id) ? ' <span class="tag azul">1 ano</span>' : ''}<small class="suave">${esc(x.c.tel)}</small></span><span>${esc(x.c.cidade || '')}</span><span>${x.vs.length}</span><span class="num">${brl(x.tot)}</span><span>${x.ult ? dataBr(x.ult) : '—'}</span></div>`).join('')}</div>`;
  $('#cB').oninput = e => { cliB = e.target.value; PG.clientes(); $('#cB').focus(); $('#cB').setSelectionRange(cliB.length, cliB.length); };
  $$('[data-cf]').forEach(b => b.onclick = () => { cliF = b.dataset.cf; PG.clientes(); });
  $$('[data-cl]').forEach(r => r.onclick = () => fichaCli(D.clientes.find(c => c.id === r.dataset.cl)));
};
function fichaCli(c) {
  const vs = D.vendas.filter(v => v.cliente.id === c.id).sort((a, b) => b.em.localeCompare(a.em)), ultAp = vs.flatMap(v => v.itens.filter(i => i.tipo === 'ap').map(i => ({ ...i, em: v.em })))[0];
  const oferta = ultAp ? `Oi, ${prim(c.nome)}! Tudo bem? Aqui é da ${D.cfg.loja} 😊 Já faz um tempinho que você pegou seu ${ultAp.modelo}. Que tal trocar por um modelo mais novo? Seu ${ultAp.modelo} entra na troca e o restante parcelamos em até ${D.cfg.maxParc}x. Quer que eu faça uma avaliação?` : `Oi, ${prim(c.nome)}! Aqui é da ${D.cfg.loja} 😊`;
  const m = modal({ titulo: esc(c.nome), larg: true, corpo: `<div class="kpis k3"><div class="kpi"><small>Compras</small><b>${vs.length}</b></div><div class="kpi"><small>Total comprado</small><b class="num">${brl(somaV(vs, 'total'))}</b></div><div class="kpi"><small>Cliente desde</small><b>${dataBr(c.desde)}</b></div></div>
    <div class="grade" style="margin-top:12px">${campo('t', 'WhatsApp', c.tel, { im: 'tel' })}${campo('ci', 'Cidade', c.cidade || '')}${campo('cpf', 'CPF', c.cpf || '', { im: 'numeric' })}${campo('o', 'Observação', c.obs || '', { ph: 'Ex.: prefere iPhone Pro, paga no Pix' })}<label class="ck full"><input type="checkbox" id="f_vid" ${c.video ? 'checked' : ''}><span>Autorizou aparecer em vídeo/foto no Instagram</span></label></div>
    <h3 style="margin:16px 0 8px">Histórico</h3><div class="lista-v">${vs.map(linhaVenda).join('') || '<p class="suave">Ainda não comprou.</p>'}</div>`,
    rodape: `<a class="bt" target="_blank" rel="noopener" href="${waLink(c.tel, oferta)}">${ic('zap')} Oferecer troca</a><button class="bt pri" data-ok>Salvar</button>` });
  ligarVendas();
  $('[data-ok]', m.el).onclick = () => { Object.assign(c, { tel: val(m.el, 't'), cidade: val(m.el, 'ci'), cpf: val(m.el, 'cpf'), obs: val(m.el, 'o'), video: $('#f_vid', m.el).checked }); salvar(); m.fechar(); toast('Salvo'); PG[pag](); };
}

// =====================================================================
// ASSISTÊNCIA TÉCNICA
// =====================================================================
const ST_OS = { recebido: ['Recebido', 'amb'], conserto: ['Em conserto', 'amb'], pronto: ['Pronto', 'verde'], entregue: ['Entregue', ''] };
let osF = 'abertas';
PG.os = () => {
  const l = D.os.filter(o => osF === 'abertas' ? o.status !== 'entregue' : o.status === 'entregue').sort((a, b) => b.n - a.n), mes = D.os.filter(o => o.status === 'entregue' && diaDe(o.em) >= mesIni());
  $('#main').innerHTML = `<div class="barra-ferr"><div class="chips">${[['abertas', 'Em aberto'], ['entregues', 'Entregues']].map(([k, n]) => `<button class="chip ${osF === k ? 'ativo' : ''}" data-of="${k}">${n}</button>`).join('')}</div><span style="flex:1"></span><span class="suave">Lucro da assistência no mês: <b class="bom">${brl(mes.reduce((t, o) => t + o.valor - (o.peca || 0), 0))}</b></span><button class="bt pri" id="osNova">${ic('mais')} Nova OS</button></div>
    <div class="os-l" style="margin-top:12px">${l.map(o => { const [sn, sc] = ST_OS[o.status]; return `<div class="card os"><div class="os-h"><div><b>OS ${o.n} · ${esc(o.aparelho)}</b><small class="suave">${esc(o.cliente)} · entrou ${dataBr(o.em)}${o.prev ? ' · previsão ' + dataCurta(o.prev) : ''}</small></div><span class="tag ${sc}">${sn}</span></div>
      <div class="os-d"><b>Defeito:</b> ${esc(o.defeito)}<br><b>Serviço:</b> ${esc(o.servico || 'a avaliar')}${o.checklist?.length ? `<br><small class="suave">Entrou: ${o.checklist.map(esc).join(', ')}</small>` : ''}</div><div class="vd-l"><span class="suave">Valor · peça ${brl(o.peca || 0)}</span><b class="num">${brl(o.valor)}</b></div>
      <div class="barra-ferr" style="margin:0">${o.status === 'recebido' ? `<button class="bt" data-st="${o.id}" data-s="conserto">Começar conserto</button>` : ''}${o.status === 'conserto' ? `<button class="bt pri" data-st="${o.id}" data-s="pronto">${ic('ok')} Pronto</button>` : ''}${o.status === 'pronto' ? `<button class="bt pri" data-st="${o.id}" data-s="entregue">Entregar e receber</button>` : ''}
      ${o.tel ? `<a class="bt" target="_blank" rel="noopener" href="${waLink(o.tel, o.status === 'pronto' ? `Olá, ${prim(o.cliente)}! Seu ${o.aparelho} está pronto na ${D.cfg.loja} ✅ Valor: ${brl(o.valor)}. Pode vir buscar!` : `Olá, ${prim(o.cliente)}! Aqui é da ${D.cfg.loja}, sobre o seu ${o.aparelho} (OS ${o.n}).`)}">${ic('zap')}</a>` : ''}<button class="bt" data-op="${o.id}">${ic('imp')}</button></div></div>`; }).join('') || '<div class="card vazio"><b>Nenhuma OS aqui</b></div>'}</div>`;
  $$('[data-of]').forEach(b => b.onclick = () => { osF = b.dataset.of; PG.os(); });
  $$('[data-st]').forEach(b => b.onclick = () => { const o = D.os.find(x => x.id === b.dataset.st); o.status = b.dataset.s; salvar(); toast(ST_OS[o.status][0]); repinta(); });
  $$('[data-op]').forEach(b => b.onclick = () => { const o = D.os.find(x => x.id === b.dataset.op); imprimirA4(`${cabDoc()}<h2 style="font-size:17px;margin:0 0 10px">Ordem de serviço nº ${o.n}</h2><table><tr><td style="width:28%"><b>Cliente</b></td><td>${esc(o.cliente)} · ${esc(o.tel)}</td></tr><tr><td><b>Aparelho</b></td><td>${esc(o.aparelho)}${o.imei ? ' · IMEI ' + esc(o.imei) : ''}</td></tr><tr><td><b>Defeito informado</b></td><td>${esc(o.defeito)}</td></tr><tr><td><b>Serviço</b></td><td>${esc(o.servico)}</td></tr><tr><td><b>Como entrou</b></td><td>${(o.checklist || []).map(esc).join(', ') || '—'}</td></tr><tr><td><b>Valor</b></td><td><b>${brl(o.valor)}</b></td></tr><tr><td><b>Entrada / previsão</b></td><td>${dataBr(o.em)} · ${dataBr(o.prev)}</td></tr></table><p style="font-size:12px;margin-top:12px">Garantia de 90 dias no serviço feito. Aparelho não retirado em 90 dias poderá ser vendido para cobrir custos.</p><div style="display:flex;justify-content:space-between;margin-top:50px;font-size:12.5px"><span>______________________________<br>${esc(D.cfg.loja)}</span><span>______________________________<br>${esc(o.cliente)}</span></div>`, 'OS ' + o.n); });
  $('#osNova').onclick = () => {
    const CK = ['Liga', 'Carrega', 'Face ID', 'Câmeras', 'Tela sem trinco', 'Tem chip'];
    const m = modal({ titulo: `Nova ordem de serviço · OS ${D.proxOs}`, larg: true, corpo: `<div class="grade">${campo('c', 'Cliente', '', { lista: D.clientes.map(c => c.nome) })}${campo('t', 'WhatsApp', '', { im: 'tel' })}${campo('a', 'Aparelho', '', { ph: 'Ex.: iPhone 12' })}${campo('i', 'IMEI', '', { im: 'numeric' })}${campo('s', 'Serviço', '', { ph: 'Ex.: troca de tela', lista: ['Troca de tela', 'Troca de bateria', 'Conector de carga', 'Câmera', 'Alto-falante', 'Software / atualização'] })}${campo('p', 'Previsão', addDia(hoje(), 1), { tipo: 'date' })}${campo('d', 'Defeito que o cliente falou', '', { area: true, full: true })}${campo('pc', 'Custo da peça (R$)', '', { im: 'decimal' })}${campo('v', 'Valor cobrado (R$)', '', { im: 'decimal' })}
      <div class="campo full"><label>Como o aparelho entrou</label><div class="teste">${CK.map(k => `<label class="ck"><input type="checkbox" data-ck="${esc(k)}"><span>${k}</span></label>`).join('')}</div></div></div>`,
      rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Abrir OS</button>` });
    $('[data-c]', m.el).onclick = () => m.fechar();
    $('[data-ok]', m.el).onclick = () => { const c = val(m.el, 'c'), a = val(m.el, 'a'); if (!c || !a) return toast('Coloque o cliente e o aparelho', 'erro');
      D.os.push({ id: uid(), n: D.proxOs++, cliente: c, tel: val(m.el, 't'), aparelho: a, imei: val(m.el, 'i'), servico: val(m.el, 's'), defeito: val(m.el, 'd'), peca: r2(num(val(m.el, 'pc'))), valor: r2(num(val(m.el, 'v'))), prev: val(m.el, 'p'), checklist: $$('[data-ck]:checked', m.el).map(x => x.dataset.ck), status: 'recebido', em: new Date().toISOString() }); salvar(); m.fechar(); toast('OS aberta'); repinta(); };
  };
};

// =====================================================================
// RELATÓRIOS
// =====================================================================
let relP = 'mes';
PG.relatorios = () => {
  const ini = { hoje: hoje(), d7: addDia(hoje(), -6), d30: addDia(hoje(), -29), mes: mesIni() }[relP], vs = vendasEntre(ini, hoje());
    const fat = somaV(vs, 'total'), luc = somaV(vs, 'lucro'), nAp = qtdAp(vs);
  const taxa = r2(vs.reduce((t, v) => t + v.pagamentos.reduce((s, p) => s + ((p.cobrado || p.valor) - (p.recebe ?? p.valor)), 0), 0));
  const juros = r2(vs.reduce((t, v) => t + v.pagamentos.reduce((s, p) => s + ((p.cobrado || p.valor) - p.valor), 0), 0));
  const porMarca = {}, porForma = {}, porModelo = {}; let acFat = 0, acLuc = 0, trocas = 0, trocaV = 0, envios = 0;
  vs.forEach(v => { v.itens.forEach(i => { if (i.tipo === 'ap') { const mk = marcaDe(i.modelo); porMarca[mk] = porMarca[mk] || { n: 0, fat: 0, luc: 0 }; porMarca[mk].n++; porMarca[mk].fat += i.preco; porMarca[mk].luc += i.preco - i.custo; porModelo[i.modelo] = porModelo[i.modelo] || { n: 0, luc: 0 }; porModelo[i.modelo].n++; porModelo[i.modelo].luc += i.preco - i.custo; } else { acFat += i.preco * i.qtd; acLuc += (i.preco - i.custo) * i.qtd; } });
    v.pagamentos.forEach(p => { const k = p.forma === 'credito' ? (p.parcelas >= 10 ? 'Crédito 10x a 18x' : p.parcelas > 1 ? 'Crédito 2x a 9x' : 'Crédito à vista') : NOME_F[p.forma]; porForma[k] = (porForma[k] || 0) + p.valor; });
    if (v.troca) { trocas++; trocaV += v.troca.valor; } if (v.entrega?.tipo === 'envio') envios++; });
  const mxM = Math.max(1, ...Object.values(porMarca).map(x => x.fat)), mxF = Math.max(1, ...Object.values(porForma));
  $('#main').innerHTML = `<div class="chips">${[['hoje', 'Hoje'], ['d7', '7 dias'], ['d30', '30 dias'], ['mes', 'Este mês']].map(([k, n]) => `<button class="chip ${relP === k ? 'ativo' : ''}" data-rp="${k}">${n}</button>`).join('')}<span style="flex:1"></span><button class="bt" id="rCsv">Baixar planilha</button></div>
    <div class="kpis" style="margin-top:12px"><div class="kpi destaque"><small>Faturamento</small><b class="num">${brl(fat)}</b><span>${vs.length} vendas · ${nAp} aparelhos</span></div><div class="kpi"><small>Lucro</small><b class="num bom">${brl(luc)}</b><span>margem ${fat ? fmtN(luc / fat * 100).replace(/,\d+$/, '') : 0}% · ticket ${brl(vs.length ? fat / vs.length : 0)}</span></div>
      <div class="kpi"><small>Taxas da maquininha</small><b class="num">${brl(taxa)}</b><span>${brl(juros)} repassados no preço pro cliente</span></div><div class="kpi"><small>Trocas e envios</small><b>${trocas} <small class="suave">${trocas === 1 ? 'troca' : 'trocas'}</small> · ${envios} <small class="suave">${envios === 1 ? 'envio' : 'envios'}</small></b><span>${brl(trocaV)} em usados que viraram estoque</span></div></div>
    <div class="ini-g"><div class="card"><h3>Por marca</h3>${Object.entries(porMarca).sort((a, b) => b[1].fat - a[1].fat).map(([k, x]) => `<div class="hb"><span>${k === 'Apple' ? 'iPhone' : k} <small class="suave">${x.n} un.</small></span><div><i style="width:${x.fat / mxM * 100}%"></i></div><b class="num">${brl0(x.fat)}</b><small class="num bom">+${brl0(x.luc)}</small></div>`).join('') || '<p class="suave">Sem vendas.</p>'}
        <div class="hb"><span>Acessórios</span><div><i style="width:${acFat / mxM * 100}%"></i></div><b class="num">${brl0(acFat)}</b><small class="num bom">+${brl0(acLuc)}</small></div></div>
      <div class="card"><h3>Como pagaram</h3>${Object.entries(porForma).sort((a, b) => b[1] - a[1]).map(([k, x]) => `<div class="hb"><span>${k}</span><div><i style="width:${x / mxF * 100}%"></i></div><b class="num">${brl0(x)}</b><small></small></div>`).join('')}</div></div>
    <div class="card" style="margin-top:16px"><h3>Modelos que mais dão lucro</h3><div class="tabela"><div class="tl cab rl-l"><span>Modelo</span><span>Vendidos</span><span>Lucro total</span><span>Lucro médio</span></div>${Object.entries(porModelo).sort((a, b) => b[1].luc - a[1].luc).slice(0, 10).map(([k, x]) => `<div class="tl rl-l"><span><b>${esc(k)}</b></span><span>${x.n}</span><span class="num bom">${brl(x.luc)}</span><span class="num">${brl(x.luc / x.n)}</span></div>`).join('')}</div></div>
    <div class="card" style="margin-top:16px"><h3>Vendas do período</h3><div class="lista-v">${vs.slice().sort((a, b) => b.em.localeCompare(a.em)).map(linhaVenda).join('') || '<p class="suave">Nenhuma.</p>'}</div></div>`;
  $$('[data-rp]').forEach(b => b.onclick = () => { relP = b.dataset.rp; PG.relatorios(); });
  ligarVendas();
  $('#rCsv').onclick = () => { const L = [['Nº', 'Data', 'Cliente', 'Cidade', 'Itens', 'Troca', 'Total', 'Recebido', 'Lucro', 'Pagamento']].concat(vs.map(v => [v.n, dataBr(v.em), v.cliente.nome, v.cliente.cidade || '', v.itens.map(i => i.desc).join(' + '), v.troca ? v.troca.modelo + ' ' + fmtN(v.troca.valor) : '', fmtN(v.total), fmtN(v.recebe), fmtN(v.lucro), v.pagamentos.map(p => NOME_F[p.forma] + (p.parcelas > 1 ? ' ' + p.parcelas + 'x' : '')).join(' + ')]));
    const csv = '\ufeff' + L.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `vendas-${relP}.csv`; a.click(); };
};

// =====================================================================
// AJUSTES
// =====================================================================
PG.ajustes = () => {
  const c = D.cfg;
  $('#main').innerHTML = `<div class="ini-g"><div class="pilha"><div class="card"><h3>Dados da loja</h3><div class="grade">${campo('loja', 'Nome da loja', c.loja)}${campo('dono', 'Dono', c.dono)}${campo('zap', 'WhatsApp da loja', c.zap, { im: 'tel' })}${campo('insta', 'Instagram (sem @)', c.insta)}${campo('cid', 'Cidade', c.cidade)}${campo('cor', 'Cor da marca', c.cor, { tipo: 'color' })}${campo('slogan', 'Frase da vitrine', c.slogan, { full: true })}${campo('verso', 'Frase no recibo', c.verso, { full: true })}${campo('meta', 'Meta de vendas do mês (R$)', fmtN(c.metaMes), { im: 'decimal' })}${campo('gsemi', 'Garantia de seminovo (meses)', c.garantiaSemi, { im: 'numeric' })}</div><button class="bt pri" id="ajS" style="margin-top:12px">Salvar</button></div>
      <div class="card"><h3>Datas especiais</h3>${NT.linha()}</div>
      ${window.HRDetalhes ? '<div class="card"><h3>Detalhes do aplicativo</h3><p class="suave" style="margin-top:0">Som e animação de quando o sistema abre.</p><button class="bt" id="ajDet">Escolher</button></div>' : ''}
      <div class="card"><h3>Vitrine online</h3><p class="suave" style="margin-top:0">Os clientes veem os aparelhos disponíveis com preço e parcelas, e chamam no WhatsApp. Coloque o link na bio do Instagram.</p><div class="ent"><div class="ent-qr">${qrSvg(linkVitrine(), { margem: 2 })}</div><div><code class="link-dono">${esc(linkVitrine())}</code><div class="barra-ferr" style="margin-top:10px"><button class="bt" id="ajCop">${ic('copiar')} Copiar link</button><a class="bt pri" href="${esc(linkVitrine())}" target="_blank" rel="noopener">${ic('loja')} Abrir</a></div></div></div></div></div>
    <div class="card"><h3>Taxas da maquininha</h3><p class="suave" style="margin-top:0">Coloque as taxas da sua maquininha. Com o repasse ligado, o sistema calcula a parcela para você receber o valor certinho.</p>
      <label class="ck"><input type="checkbox" id="ajRep" ${c.repassa ? 'checked' : ''}><span>Repassar os juros do cartão para o cliente</span></label>
      <div class="grade" style="margin:10px 0">${campo('sj', 'Sem juros até', c.semJurosAte, { opc: [1, 2, 3, 4, 5, 6, 10, 12].map(n => [n, n === 1 ? 'Só à vista' : n + 'x']) })}${campo('mx', 'Parcelar no máximo em', c.maxParc, { opc: [10, 12, 18, 21].map(n => [n, n + 'x']) })}</div>
      <div class="taxas"><label><span>Débito</span><input class="inp num" data-tx="0" value="${fmtN(c.taxas[0])}"></label>${Array.from({ length: 18 }, (_, i) => i + 1).map(n => `<label><span>${n}x</span><input class="inp num" data-tx="${n}" value="${fmtN(c.taxas[n] ?? 0)}"></label>`).join('')}</div>
      <button class="bt pri" id="ajT" style="margin-top:12px">Salvar taxas</button></div></div>
    <div class="card" style="margin-top:16px"><h3>Demonstração</h3><p class="suave">Os dados de exemplo ficam só neste aparelho.</p><button class="bt perigo" id="ajR">Recomeçar a demonstração</button></div>`;
  $('#ajS').onclick = () => { Object.assign(c, { loja: val(document, 'loja') || c.loja, dono: val(document, 'dono'), zap: zap(val(document, 'zap')), insta: val(document, 'insta').replace('@', ''), cidade: val(document, 'cid'), cor: val(document, 'cor'), slogan: val(document, 'slogan'), verso: val(document, 'verso'), metaMes: num(val(document, 'meta')), garantiaSemi: +val(document, 'gsemi') || 3 }); LS.setItem('cel_loja', c.loja); LS.setItem('cel_cor', c.cor); salvar(); aplicarCor(c.cor); toast('Salvo'); repinta(); };
  $('#ajT').onclick = () => { $$('[data-tx]').forEach(i => { c.taxas[+i.dataset.tx] = num(i.value); }); c.repassa = $('#ajRep').checked; c.semJurosAte = +val(document, 'sj'); c.maxParc = +val(document, 'mx'); salvar(); toast('Taxas salvas'); };
  $('#ajCop').onclick = () => copiar(linkVitrine());
  $('#ajDet')?.addEventListener('click', () => detalhesApp());
  $('#ajR').onclick = () => { if (confirm('Apagar tudo e começar de novo?')) { LS.removeItem(CH); location.reload(); } };
};

APRES = ligarApresentacao({ ir: p => { pilha.slice().forEach(m => m.fechar()); if (p !== pag) ir(p); }, redesenha: pintaCard, nome: esc(D.cfg.loja) });
const marcaAb = () => ({ nome: D.cfg.loja, sub: D.cfg.cidade || '', cor: D.cfg.cor, amb: window.HRAbertura?.escura(D.cfg.cor, .16), tema: 'celulares', som: D.cfg.somAb || HRModelo.som, anim: D.cfg.animAb || HRModelo.anim });
if (window.HRAbertura && window.top === window) HRAbertura.mostra(marcaAb(), HRAbertura.vez('cel_ab'));
const detalhesApp = () => modal({ titulo: 'Detalhes do aplicativo', corpo: HRDetalhes.html({ marca: marcaAb, salva: async d => { Object.assign(D.cfg, d); salvar(); } }) });
shell(); NT.aplica();
if (window.top === window) setTimeout(() => APRES?.convite(), 900);
addEventListener('hashchange', () => { const p = location.hash.slice(1); if (TIT[p] && p !== pag) { pilha.slice().forEach(m => m.fechar()); ir(p); } });
if (new URLSearchParams(location.search).has('demo')) window.__D = D;
window.HRLoja?.atualiza({ ver: (import.meta.url.match(/[?&]v=(\d+)/) || [])[1], re: /js\/cel\.js\?v=(\d+)/, cache: 'celulares-', ocupado: () => !!(pilha.length || document.getElementById('hrt')) });
