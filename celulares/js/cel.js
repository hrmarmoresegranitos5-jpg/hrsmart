// HR Smart · Loja de celulares / iPhone — demonstração (dados só neste aparelho)
// Aparelhos por IMEI (novo/seminovo, bateria, custo), venda com troca, parcelamento e termo de garantia, assistência técnica (OS).
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = s => { if (typeof s === 'number') return s; s = String(s ?? '').trim().replace(/\s|R\$/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? 0 : n; };
const r2 = v => Math.round(Number(v) * 100 + 1e-6) / 100;
const fmtN = v => (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const hoje = () => new Date().toISOString().slice(0, 10);
const addMes = (d, n) => { const x = new Date(d + 'T12:00'); x.setMonth(x.getMonth() + n); return x.toISOString().slice(0, 10); };
const dataBr = d => d ? new Date(d.length === 10 ? d + 'T12:00' : d).toLocaleDateString('pt-BR') : '';
const zap = t => { t = String(t || '').replace(/\D/g, ''); return t.length <= 11 ? '55' + t : t; };
const ICON = {
  inicio: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', aparelhos: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  vender: '<path d="M3 4h2l2.4 11h11L21 7H6.3"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>', os: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M4.5 12.5l5 5 10-11"/>', imp: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>', busca: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[n] || ''}</svg>`;
const toast = (m, t = 'ok') => { const d = document.createElement('div'); d.className = 'toast ' + t; d.textContent = m; $('#toasts').append(d); setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 300); }, 2600); };

// ---------- marca da loja (pela URL: ?loja=Nome&cor=0a84ff) ----------
const SP = new URLSearchParams(location.search);
const LS = (() => { try { return localStorage; } catch { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; } })();
if (SP.get('loja')) LS.setItem('cel_loja', SP.get('loja'));
if (SP.get('cor')) LS.setItem('cel_cor', '#' + SP.get('cor').replace('#', ''));
const LOJA = LS.getItem('cel_loja') || 'iPhone Store Modelo', COR = LS.getItem('cel_cor') || '#0a84ff';
document.documentElement.style.setProperty('--verde', COR); document.documentElement.style.setProperty('--verde2', COR);
document.documentElement.style.setProperty('--verde-cl', COR + '24'); document.documentElement.style.setProperty('--verde-tx', '#7cbcff'); document.documentElement.style.setProperty('--sobre-verde', '#fff');
document.title = LOJA;

// ---------- dados (demo: localStorage) ----------
const CH = 'cel_demo_v1';
const CORES_AP = { 'Preto': '#1c1c1e', 'Branco': '#f2f2f2', 'Azul': '#3d6ea8', 'Titânio natural': '#b9b2a6', 'Titânio preto': '#3a3a3c', 'Rosa': '#f4c6d0', 'Verde': '#8fae9a', 'Roxo': '#b7a6d8', 'Vermelho': '#c8102e', 'Dourado': '#e6cfa0', 'Grafite': '#4a4a4c' };
function semear() {
  const A = [
    ['iPhone 15 Pro Max', 256, 'Titânio natural', 'novo', 100, 7200, 8499], ['iPhone 15', 128, 'Preto', 'novo', 100, 4100, 4999], ['iPhone 14', 128, 'Azul', 'seminovo', 91, 2700, 3399],
    ['iPhone 13', 128, 'Branco', 'seminovo', 88, 2150, 2799], ['iPhone 13 Pro', 256, 'Grafite', 'seminovo', 86, 2900, 3699], ['iPhone 12', 64, 'Preto', 'seminovo', 84, 1450, 1899],
    ['iPhone 11', 64, 'Roxo', 'seminovo', 82, 1050, 1449], ['iPhone 16', 128, 'Rosa', 'novo', 100, 4900, 5899], ['Samsung Galaxy S24', 256, 'Preto', 'novo', 100, 3600, 4499],
    ['Xiaomi Redmi Note 13', 256, 'Azul', 'novo', 100, 1050, 1399], ['iPhone XR', 64, 'Vermelho', 'seminovo', 80, 650, 949],
  ];
  const imei = i => '35' + String(4815162342000 + i * 7919).slice(-13);
  const aps = A.map(([modelo, gb, cor, cond, bat, custo, preco], i) => ({ id: uid(), modelo, gb, cor, cond, bat, custo, preco, imei: imei(i), status: 'estoque', entrada: hoje() }));
  const d = n => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString(); };
  const vendas = [
    { id: uid(), ap: { modelo: 'iPhone 14 Pro', gb: 256, cor: 'Roxo', cond: 'seminovo', imei: '356789012345678' }, cliente: 'Larissa Souza', tel: '74999112233', preco: 4299, troca: { modelo: 'iPhone 11 64 GB', valor: 1100 }, forma: 'cartao', parcelas: 10, total: 3199, cobrado: 3487.4, custo: 3300, garantia: 3, em: d(2) },
    { id: uid(), ap: { modelo: 'iPhone 15', gb: 128, cor: 'Azul', cond: 'novo', imei: '356789012345679' }, cliente: 'Pedro Henrique', tel: '74988776655', preco: 4999, troca: null, forma: 'pix', parcelas: 1, total: 4999, cobrado: 4999, custo: 4100, garantia: 12, em: d(5) },
    { id: uid(), ap: { modelo: 'iPhone 12', gb: 128, cor: 'Branco', cond: 'seminovo', imei: '356789012345680' }, cliente: 'Maria Clara', tel: '74997001122', preco: 2099, troca: null, forma: 'dinheiro', parcelas: 1, total: 2099, cobrado: 2099, custo: 1600, garantia: 3, em: d(11) },
  ];
  const os = [
    { id: uid(), n: 101, cliente: 'José Antônio', tel: '74998885544', aparelho: 'iPhone 11', defeito: 'Tela quebrada, touch funcionando', servico: 'Troca de tela', valor: 450, status: 'conserto', em: d(1), prev: hoje() },
    { id: uid(), n: 102, cliente: 'Ana Beatriz', tel: '74999334455', aparelho: 'iPhone 12 Pro', defeito: 'Bateria descarregando rápido (saúde 71%)', servico: 'Troca de bateria', valor: 380, status: 'pronto', em: d(2), prev: hoje() },
    { id: uid(), n: 103, cliente: 'Carlos Eduardo', tel: '74988112200', aparelho: 'Samsung A54', defeito: 'Não carrega', servico: 'Conector de carga', valor: 180, status: 'recebido', em: d(0), prev: addMes(hoje(), 0) },
  ];
  return { aps, vendas, os, taxas: [0, 0, 4.2, 5.4, 6.6, 7.8, 9, 10.2, 11.4, 12.6, 13.8, 15, 16.2], proxOs: 104 };
}
let D; try { D = JSON.parse(LS.getItem(CH) || 'null'); } catch { D = null; }
if (!D) { D = semear(); salvar(); }
function salvar() { try { LS.setItem(CH, JSON.stringify(D)); } catch { } }

// ---------- figura do aparelho (desenho) ----------
const fig = ap => { const c = CORES_AP[ap.cor] || '#888', iph = /iphone/i.test(ap.modelo), pro = /pro/i.test(ap.modelo);
  return `<svg viewBox="0 0 58 74"><rect x="8" y="2" width="42" height="70" rx="9" fill="${c}" stroke="#ffffff30"/><rect x="11" y="5" width="36" height="64" rx="6.5" fill="#0d0f13"/>
  ${iph ? `<rect x="22" y="8" width="14" height="4" rx="2" fill="${c}" opacity=".9"/>` : '<circle cx="29" cy="9.5" r="1.6" fill="#555"/>'}
  <rect x="14" y="16" width="30" height="${pro ? 18 : 14}" rx="4" fill="${c}" opacity=".35"/>${pro ? '<circle cx="21" cy="22" r="3" fill="#222" stroke="#666"/><circle cx="21" cy="29" r="3" fill="#222" stroke="#666"/><circle cx="28" cy="25.5" r="3" fill="#222" stroke="#666"/>' : '<circle cx="21" cy="21" r="3" fill="#222" stroke="#666"/><circle cx="21" cy="27" r="3" fill="#222" stroke="#666"/>'}</svg>`; };
const nomeAp = a => `${a.modelo} ${a.gb} GB`;
const parcela = (v, n) => { const t = D.taxas[n] || 0; const tot = r2(v * (1 + t / 100)); return { tot, cada: r2(tot / n), taxa: t }; };

// ---------- modal / formulário ----------
const pilha = [];
function modal({ titulo, corpo, rodape = '', larg = false }) {
  const f = document.createElement('div'); f.className = 'fundo';
  f.innerHTML = `<div class="modal ${larg ? 'larg' : ''}"><header><h2>${titulo}</h2><button class="bt-ic" data-x>${ic('x')}</button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}</div>`;
  $('#modais').append(f); const m = { el: f, fechar() { f.remove(); pilha.splice(pilha.indexOf(m), 1); } }; pilha.push(m);
  f.addEventListener('mousedown', e => { if (e.target === f) m.fechar(); }); $('[data-x]', f).onclick = () => m.fechar();
  setTimeout(() => $('input,select,textarea', f)?.focus(), 40); return m;
}
const campo = (id, label, v = '', o = {}) => `<div class="campo${o.full ? ' full' : ''}"><label for="f_${id}">${label}</label>${o.opc ? `<select class="inp" id="f_${id}">${o.opc.map(([k, n]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : o.area ? `<textarea class="inp" id="f_${id}" rows="3" placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>` : `<input class="inp" id="f_${id}" value="${esc(v)}" placeholder="${esc(o.ph || '')}" ${o.tipo ? `type="${o.tipo}"` : ''} ${o.im ? `inputmode="${o.im}"` : ''}>`}</div>`;
const val = (el, id) => $('#f_' + id, el)?.value.trim() ?? '';
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pilha.length) pilha.at(-1).fechar(); });

// ---------- casca ----------
const PAGS = [['inicio', 'Início'], ['aparelhos', 'Aparelhos'], ['vender', 'Vender'], ['os', 'Assistência']];
let pag = 'inicio';
function shell() {
  const links = PAGS.map(([k, n]) => `<a data-pag="${k}" class="${pag === k ? 'ativo' : ''}">${ic(k === 'os' ? 'os' : k)}<span>${n}</span></a>`).join('');
  $('#app').innerHTML = `<div class="shell"><aside class="lateral"><div class="marca"><span class="logo-m" style="background:${COR}">${ic('aparelhos')}</span><div><b>${esc(LOJA)}</b><small>Loja de celulares · HR Smart</small></div></div>
    <nav class="nav">${links}</nav><div class="rodape"><div class="loja-nome">Demonstração</div><div class="op-papel">Dados só neste aparelho</div><button class="op-atual" id="reset">Recomeçar a demonstração</button></div></aside>
    <div class="principal"><header class="topo"><h1 id="titulo"></h1><span class="status demo"><i></i>Demonstração</span></header><main class="conteudo" id="main"></main></div>
    <nav class="navbaixo">${links}</nav></div>`;
  $$('[data-pag]').forEach(a => a.onclick = () => ir(a.dataset.pag));
  $('#reset').onclick = () => { if (confirm('Apagar os dados e começar de novo?')) { LS.removeItem(CH); location.reload(); } };
  ir(pag);
}
function ir(p) { pag = p; $$('[data-pag]').forEach(a => a.classList.toggle('ativo', a.dataset.pag === p)); $('#titulo').textContent = { inicio: 'Início', aparelhos: 'Aparelhos em estoque', vender: 'Vender aparelho', os: 'Assistência técnica' }[p]; $('#main').scrollTop = 0; PG[p](); }
const PG = {};

// ---------- início ----------
PG.inicio = () => {
  const mes = hoje().slice(0, 7), vm = D.vendas.filter(v => v.em.slice(0, 7) === mes), est = D.aps.filter(a => a.status === 'estoque');
  const fat = vm.reduce((t, v) => t + v.total, 0), lucro = vm.reduce((t, v) => t + (v.total + (v.troca?.valor || 0)) - v.custo - (v.troca?.valor || 0) * 0, 0);
  const lucroReal = vm.reduce((t, v) => t + (v.preco - v.custo), 0);
  const abertas = D.os.filter(o => o.status !== 'entregue'), prontas = D.os.filter(o => o.status === 'pronto');
  const venc = D.vendas.filter(v => { const f = addMes(v.em.slice(0, 10), v.garantia); return f >= hoje() && f <= addMes(hoje(), 1); });
  $('#main').innerHTML = `<div class="kpis">
    <div class="kpi destaque"><small>Vendido no mês</small><b class="num">${brl(fat)}</b><span>${vm.length} aparelho(s) · lucro ${brl(lucroReal)}</span></div>
    <div class="kpi"><small>Em estoque</small><b>${est.length}</b><span>${brl(est.reduce((t, a) => t + a.preco, 0))} à vista</span></div>
    <div class="kpi"><small>Assistência</small><b>${abertas.length}</b><span>${prontas.length} pronto(s) pra entregar</span></div>
    <div class="kpi"><small>Garantias vencendo</small><b>${venc.length}</b><span>nos próximos 30 dias</span></div></div>
    <div class="grade2" style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px">
    <div class="card"><h3>Últimas vendas</h3><div class="lista-v">${D.vendas.slice().sort((a, b) => b.em.localeCompare(a.em)).slice(0, 6).map(v => `<div class="lv"><span class="ap-img">${fig(v.ap)}</span><span><b>${esc(nomeAp(v.ap))}</b><small>${esc(v.cliente)} · ${dataBr(v.em)}${v.troca ? ' · com troca' : ''}</small></span><b class="num">${brl(v.total)}</b><button class="bt" data-gar="${v.id}">${ic('imp')}</button></div>`).join('') || '<p class="suave">Nenhuma venda ainda.</p>'}</div></div>
    <div class="card"><h3>Assistência pra entregar</h3><div class="lista-v">${prontas.map(o => `<div class="lv"><span><b>${esc(o.aparelho)} · ${esc(o.servico)}</b><small>${esc(o.cliente)} · OS ${o.n}</small></span><b class="num">${brl(o.valor)}</b></div>`).join('') || '<p class="suave">Nada pronto agora.</p>'}</div>
      <button class="bt" style="margin-top:12px" id="iOs">Ver assistência</button></div></div>`;
  $$('[data-gar]').forEach(b => b.onclick = () => termo(D.vendas.find(v => v.id === b.dataset.gar)));
  $('#iOs').onclick = () => ir('os');
};

// ---------- aparelhos ----------
let apF = 'estoque', apB = '';
PG.aparelhos = () => {
  const cont = k => D.aps.filter(a => k === 'estoque' ? a.status === 'estoque' : k === 'vendido' ? a.status === 'vendido' : a.status === 'estoque' && a.cond === k).length;
  $('#main').innerHTML = `<div class="barra-ferr"><div class="busca">${ic('busca')}<input id="apB" class="inp" placeholder="Buscar modelo, cor ou IMEI" value="${esc(apB)}"></div><button class="bt pri" id="apNovo">${ic('mais')} Cadastrar aparelho</button></div>
    <div class="chips" style="margin:12px 0">${[['estoque', 'Em estoque'], ['novo', 'Novos'], ['seminovo', 'Seminovos'], ['vendido', 'Vendidos']].map(([k, n]) => `<button class="chip ${apF === k ? 'ativo' : ''}" data-f="${k}">${n}<b>${cont(k)}</b></button>`).join('')}</div><div class="ap-g" id="apL"></div>`;
  const lista = () => {
    const t = apB.toLowerCase();
    const l = D.aps.filter(a => (apF === 'vendido' ? a.status === 'vendido' : a.status === 'estoque' && (apF === 'estoque' || a.cond === apF)) && (!t || `${a.modelo} ${a.gb} ${a.cor} ${a.imei}`.toLowerCase().includes(t))).sort((a, b) => b.preco - a.preco);
    $('#apL').innerHTML = l.map(a => { const p12 = parcela(a.preco, 12);
      return `<div class="ap ${a.status === 'vendido' ? 'vendido' : ''}"><div class="ap-top"><span class="ap-img">${fig(a)}</span><div><b>${esc(nomeAp(a))}</b><small>${esc(a.cor)}</small><div class="ap-tags" style="margin-top:6px"><span class="tag ${a.cond === 'novo' ? 'verde' : 'amb'}">${a.cond === 'novo' ? 'Novo lacrado' : 'Seminovo'}</span>${a.cond !== 'novo' ? `<span class="tag">🔋 ${a.bat}%</span>` : ''}</div></div></div>
        <div class="imei">IMEI ${esc(a.imei)}</div><div class="ap-p"><div><small>À vista</small><div class="v num">${brl(a.preco)}</div></div><div class="par">12x de <b>${brl(p12.cada)}</b><br>custo ${brl(a.custo)} · lucro ${brl(a.preco - a.custo)}</div></div>
        ${a.status === 'estoque' ? `<div class="barra-ferr" style="margin:0"><button class="bt pri" data-v="${a.id}">Vender</button><button class="bt" data-e="${a.id}">Editar</button></div>` : '<span class="tag">Vendido</span>'}</div>`; }).join('') || '<div class="card vazio"><b>Nenhum aparelho aqui</b></div>';
    $$('[data-v]').forEach(b => b.onclick = () => { selAp = b.dataset.v; ir('vender'); });
    $$('[data-e]').forEach(b => b.onclick = () => formAp(D.aps.find(a => a.id === b.dataset.e)));
  };
  $$('[data-f]').forEach(b => b.onclick = () => { apF = b.dataset.f; PG.aparelhos(); });
  $('#apB').oninput = e => { apB = e.target.value; lista(); };
  $('#apNovo').onclick = () => formAp();
  lista();
};
function formAp(a) {
  const m = modal({ titulo: a ? 'Editar aparelho' : 'Cadastrar aparelho', larg: true,
    corpo: `<div class="grade">${campo('modelo', 'Modelo', a?.modelo || '', { ph: 'Ex.: iPhone 13 Pro' })}${campo('gb', 'Armazenamento', a?.gb || 128, { opc: [64, 128, 256, 512, 1024].map(g => [g, g >= 1024 ? '1 TB' : g + ' GB']) })}
      ${campo('cor', 'Cor', a?.cor || 'Preto', { opc: Object.keys(CORES_AP).map(c => [c, c]) })}${campo('cond', 'Condição', a?.cond || 'seminovo', { opc: [['novo', 'Novo lacrado'], ['seminovo', 'Seminovo']] })}
      ${campo('bat', 'Saúde da bateria (%)', a?.bat ?? 100, { im: 'numeric' })}${campo('imei', 'IMEI', a?.imei || '', { im: 'numeric', ph: '15 números (*#06#)' })}
      ${campo('custo', 'Quanto pagou (R$)', a ? fmtN(a.custo) : '', { im: 'decimal' })}${campo('preco', 'Preço à vista (R$)', a ? fmtN(a.preco) : '', { im: 'decimal' })}</div>`,
    rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Salvar</button>` });
  $('[data-c]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = () => {
    const d = { modelo: val(m.el, 'modelo'), gb: +val(m.el, 'gb'), cor: val(m.el, 'cor'), cond: val(m.el, 'cond'), bat: +val(m.el, 'bat') || 100, imei: val(m.el, 'imei').replace(/\D/g, ''), custo: r2(num(val(m.el, 'custo'))), preco: r2(num(val(m.el, 'preco'))) };
    if (!d.modelo || !(d.preco > 0)) return toast('Coloque o modelo e o preço', 'erro');
    if (d.imei && D.aps.some(x => x.imei === d.imei && x.id !== a?.id)) return toast('Esse IMEI já está cadastrado', 'erro');
    if (a) Object.assign(a, d); else D.aps.push({ id: uid(), status: 'estoque', entrada: hoje(), ...d });
    salvar(); m.fechar(); toast('Aparelho salvo'); PG[pag]();
  };
}

// ---------- vender ----------
let selAp = null;
PG.vender = () => {
  const est = D.aps.filter(a => a.status === 'estoque').sort((a, b) => a.modelo.localeCompare(b.modelo));
  const ap = D.aps.find(a => a.id === selAp && a.status === 'estoque');
  const st = { forma: 'pix', parcelas: 1, troca: 0, trocaModelo: '' };
  $('#main').innerHTML = `<div class="vd-g"><div class="pilha">
    <div class="card"><h3>1. Aparelho</h3>${ap ? `<div class="vd-sel"><span class="ap-img">${fig(ap)}</span><div style="flex:1"><b>${esc(nomeAp(ap))}</b><br><small class="suave">${esc(ap.cor)} · ${ap.cond === 'novo' ? 'Novo lacrado' : 'Seminovo · bateria ' + ap.bat + '%'} · IMEI ${esc(ap.imei)}</small></div><button class="bt" id="vTroca">Trocar</button></div>`
      : `<div class="campo"><label>Escolha o aparelho (ou bipe/digite o IMEI)</label><select class="inp" id="vAp"><option value="">Selecione…</option>${est.map(a => `<option value="${a.id}">${esc(nomeAp(a))} · ${esc(a.cor)} · ${a.cond} · ${brl(a.preco)}</option>`).join('')}</select></div>`}</div>
    <div class="card"><h3>2. Cliente</h3><div class="grade">${campo('cli', 'Nome do cliente', '')}${campo('tel', 'WhatsApp', '', { im: 'tel' })}${campo('cpf', 'CPF (sai no termo de garantia)', '', { im: 'numeric' })}</div></div>
    <div class="card"><h3>3. Aparelho na troca <small class="suave">(opcional)</small></h3><div class="grade">${campo('tm', 'Modelo do aparelho do cliente', '', { ph: 'Ex.: iPhone 11 64 GB' })}${campo('tv', 'Valor que você paga nele (R$)', '', { im: 'decimal' })}</div>
      <p class="suave" style="font-size:13px;margin:6px 0 0">O valor é abatido da venda e o aparelho entra no estoque como seminovo.</p></div>
    <div class="card"><h3>4. Pagamento</h3><div class="formas">${[['pix', 'Pix'], ['dinheiro', 'Dinheiro'], ['debito', 'Débito'], ['cartao', 'Crédito']].map(([k, n]) => `<button class="forma ${k === 'pix' ? 'sel' : ''}" data-fm="${k}">${n}</button>`).join('')}</div><div id="vParc" style="margin-top:12px"></div></div></div>
    <div><div class="card vd-res" id="vRes"></div></div></div>`;
  const pinta = () => {
    const preco = ap ? ap.preco : 0, liq = Math.max(0, r2(preco - st.troca)), p = st.forma === 'cartao' ? parcela(liq, st.parcelas) : { tot: liq, cada: liq, taxa: 0 };
    $('#vParc').innerHTML = st.forma === 'cartao' ? `<div class="parc">${Array.from({ length: 12 }, (_, i) => i + 1).map(n => { const x = parcela(liq, n); return `<button class="${st.parcelas === n ? 'sel' : ''}" data-pc="${n}">${n}x ${brl(x.cada)}<small>${x.taxa ? `total ${brl(x.tot)}` : 'sem juros'}</small></button>`; }).join('')}</div>` : '';
    $$('[data-pc]').forEach(b => b.onclick = () => { st.parcelas = +b.dataset.pc; pinta(); });
    $('#vRes').innerHTML = `<h3>Resumo</h3>${ap ? `<div class="vd-l"><span>${esc(nomeAp(ap))}</span><b class="num">${brl(preco)}</b></div>` : '<p class="suave">Escolha o aparelho.</p>'}
      ${st.troca ? `<div class="vd-l"><span>Troca: ${esc(st.trocaModelo || 'aparelho usado')}</span><b class="num bom">− ${brl(st.troca)}</b></div>` : ''}
      ${p.taxa ? `<div class="vd-l"><span>Taxa do cartão ${st.parcelas}x (${String(p.taxa).replace('.', ',')}%)</span><b class="num">+ ${brl(p.tot - liq)}</b></div>` : ''}
      <div class="vd-l tot"><span>${st.forma === 'cartao' && st.parcelas > 1 ? `${st.parcelas}x de ${brl(p.cada)}` : 'Total'}</span><span class="num">${brl(p.tot)}</span></div>
      ${ap ? `<div class="vd-l"><span class="suave">Garantia</span><b>${ap.cond === 'novo' ? '12 meses (Apple)' : '3 meses da loja'}</b></div><div class="vd-l"><span class="suave">Seu lucro</span><b class="bom num">${brl(preco - ap.custo)}</b></div>` : ''}
      <button class="bt pri grande bloco" id="vFim" ${ap ? '' : 'disabled'}>Concluir venda e gerar garantia</button>`;
    $('#vFim')?.addEventListener('click', () => concluir(ap, st, p, liq));
  };
  $('#vAp')?.addEventListener('change', e => { selAp = e.target.value; PG.vender(); });
  $('#vTroca')?.addEventListener('click', () => { selAp = null; PG.vender(); });
  $$('[data-fm]').forEach(b => b.onclick = () => { st.forma = b.dataset.fm; st.parcelas = 1; $$('[data-fm]').forEach(x => x.classList.toggle('sel', x === b)); pinta(); });
  ['tm', 'tv'].forEach(id => $('#f_' + id).addEventListener('input', () => { st.troca = r2(num($('#f_tv').value)); st.trocaModelo = $('#f_tm').value.trim(); pinta(); }));
  pinta();
};
function concluir(ap, st, p, liq) {
  const cli = $('#f_cli').value.trim(); if (!cli) return toast('Coloque o nome do cliente', 'erro');
  const v = { id: uid(), ap: { modelo: ap.modelo, gb: ap.gb, cor: ap.cor, cond: ap.cond, imei: ap.imei, bat: ap.bat }, cliente: cli, tel: $('#f_tel').value.trim(), cpf: $('#f_cpf').value.trim(), preco: ap.preco,
    troca: st.troca ? { modelo: st.trocaModelo || 'Aparelho usado', valor: st.troca } : null, forma: st.forma, parcelas: st.parcelas, total: liq, cobrado: p.tot, custo: ap.custo, garantia: ap.cond === 'novo' ? 12 : 3, em: new Date().toISOString() };
  ap.status = 'vendido'; ap.vendaId = v.id; D.vendas.push(v);
  if (st.troca) { const mm = (st.trocaModelo || 'Aparelho usado').match(/^(.*?)(?:\s+(\d+)\s*GB)?$/i); D.aps.push({ id: uid(), modelo: (mm?.[1] || st.trocaModelo).trim(), gb: +(mm?.[2] || 64), cor: 'Preto', cond: 'seminovo', bat: 85, imei: '', custo: st.troca, preco: r2(st.troca * 1.3), status: 'estoque', entrada: hoje(), daTroca: true }); }
  salvar(); selAp = null;
  const m = modal({ titulo: 'Venda concluída', corpo: `<div style="text-align:center"><div style="font-size:54px">🎉</div><h2 style="margin:6px 0">${esc(nomeAp(ap))} vendido</h2><p class="suave">${esc(cli)} · ${brl(p.tot)}${st.troca ? ` · aparelho da troca entrou no estoque` : ''}</p></div>`,
    rodape: `${v.tel ? `<a class="bt" target="_blank" rel="noopener" href="https://wa.me/${zap(v.tel)}?text=${encodeURIComponent(`Olá, ${cli.split(' ')[0]}! Obrigado pela compra na ${LOJA} 😊\n\n📱 ${nomeAp(ap)} ${ap.cor}\nIMEI ${ap.imei}\n🛡️ Garantia até ${dataBr(addMes(hoje(), v.garantia))}\n\nQualquer coisa, é só chamar aqui.`)}">Mandar garantia no WhatsApp</a>` : ''}<button class="bt" data-n>Nova venda</button><button class="bt pri" data-t>${ic('imp')} Imprimir termo de garantia</button>` });
  $('[data-n]', m.el).onclick = () => { m.fechar(); PG.vender(); };
  $('[data-t]', m.el).onclick = () => termo(v);
  PG.vender();
}
function termo(v) {
  const ate = addMes(v.em.slice(0, 10), v.garantia);
  const html = `<h1 style="font-size:22px;margin:0">${esc(LOJA)}</h1><p style="margin:2px 0 18px;color:#555">Termo de garantia e recibo de venda</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px" border="1" cellpadding="8"><tr><td><b>Cliente</b></td><td>${esc(v.cliente)}${v.cpf ? ' · CPF ' + esc(v.cpf) : ''}</td></tr>
    <tr><td><b>Aparelho</b></td><td>${esc(nomeAp(v.ap))} · ${esc(v.ap.cor)} · ${v.ap.cond === 'novo' ? 'Novo lacrado' : 'Seminovo'}</td></tr><tr><td><b>IMEI</b></td><td>${esc(v.ap.imei || '—')}</td></tr>
    <tr><td><b>Valor</b></td><td>${brl(v.cobrado)}${v.parcelas > 1 ? ` em ${v.parcelas}x de ${brl(v.cobrado / v.parcelas)} no cartão` : ' · ' + ({ pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', cartao: 'Crédito' })[v.forma]}${v.troca ? ` · com troca (${esc(v.troca.modelo)}: ${brl(v.troca.valor)})` : ''}</td></tr>
    <tr><td><b>Data da compra</b></td><td>${dataBr(v.em)}</td></tr><tr><td><b>Garantia até</b></td><td><b>${dataBr(ate)}</b> (${v.garantia} meses)</td></tr></table>
    <p style="font-size:12.5px;line-height:1.5;margin-top:16px">A garantia cobre defeitos de funcionamento. Não cobre quedas, tela ou vidro quebrado, contato com líquidos, aparelho aberto por terceiros ou mau uso. Para usar a garantia, apresente este termo.</p>
    <div style="display:flex;justify-content:space-between;margin-top:60px;font-size:13px"><span>______________________________<br>${esc(LOJA)}</span><span>______________________________<br>${esc(v.cliente)}</span></div>`;
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0'; document.body.append(f);
  f.contentDocument.open(); f.contentDocument.write(`<!doctype html><html><head><meta charset="utf-8"><title>Garantia</title><style>@page{size:A4;margin:18mm}body{font-family:Arial,Helvetica,sans-serif;color:#000}</style></head><body>${html}</body></html>`); f.contentDocument.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { } setTimeout(() => f.remove(), 60000); }, 300);
}

// ---------- assistência (OS) ----------
const ST_OS = { recebido: ['Recebido', 'amb'], conserto: ['Em conserto', 'amb'], pronto: ['Pronto', 'verde'], entregue: ['Entregue', ''] };
let osF = 'abertas';
PG.os = () => {
  const l = D.os.filter(o => osF === 'abertas' ? o.status !== 'entregue' : o.status === 'entregue').sort((a, b) => b.n - a.n);
  $('#main').innerHTML = `<div class="barra-ferr"><div class="chips">${[['abertas', 'Em aberto'], ['entregues', 'Entregues']].map(([k, n]) => `<button class="chip ${osF === k ? 'ativo' : ''}" data-of="${k}">${n}</button>`).join('')}</div><span style="flex:1"></span><button class="bt pri" id="osNova">${ic('mais')} Nova ordem de serviço</button></div>
    <div class="os-l" style="margin-top:12px">${l.map(o => { const [sn, sc] = ST_OS[o.status]; return `<div class="card os"><div class="os-h"><div><b>OS ${o.n} · ${esc(o.aparelho)}</b><small class="suave">${esc(o.cliente)} · entrou ${dataBr(o.em)}</small></div><span class="tag ${sc}">${sn}</span></div>
      <div class="os-d"><b>Defeito:</b> ${esc(o.defeito)}<br><b>Serviço:</b> ${esc(o.servico || 'a avaliar')}</div><div class="vd-l"><span class="suave">Valor</span><b class="num">${brl(o.valor)}</b></div>
      <div class="barra-ferr" style="margin:0">${o.status === 'recebido' ? `<button class="bt" data-st="${o.id}" data-s="conserto">Começar conserto</button>` : ''}${o.status === 'conserto' ? `<button class="bt pri" data-st="${o.id}" data-s="pronto">${ic('ok')} Pronto</button>` : ''}${o.status === 'pronto' ? `<button class="bt pri" data-st="${o.id}" data-s="entregue">Entregar e receber</button>` : ''}
      ${o.tel ? `<a class="bt" target="_blank" rel="noopener" href="https://wa.me/${zap(o.tel)}?text=${encodeURIComponent(o.status === 'pronto' ? `Olá, ${o.cliente.split(' ')[0]}! Seu ${o.aparelho} está pronto na ${LOJA} ✅ Valor: ${brl(o.valor)}. Pode vir buscar!` : `Olá, ${o.cliente.split(' ')[0]}! Aqui é da ${LOJA}, sobre o seu ${o.aparelho} (OS ${o.n}).`)}">WhatsApp</a>` : ''}</div></div>`; }).join('') || '<div class="card vazio"><b>Nenhuma ordem de serviço aqui</b></div>'}</div>`;
  $$('[data-of]').forEach(b => b.onclick = () => { osF = b.dataset.of; PG.os(); });
  $$('[data-st]').forEach(b => b.onclick = () => { const o = D.os.find(x => x.id === b.dataset.st); o.status = b.dataset.s; salvar(); toast(ST_OS[o.status][0]); PG.os(); });
  $('#osNova').onclick = () => {
    const m = modal({ titulo: `Nova ordem de serviço · OS ${D.proxOs}`, larg: true, corpo: `<div class="grade">${campo('c', 'Cliente', '')}${campo('t', 'WhatsApp', '', { im: 'tel' })}${campo('a', 'Aparelho', '', { ph: 'Ex.: iPhone 12' })}${campo('s', 'Serviço', '', { ph: 'Ex.: troca de tela' })}${campo('d', 'Defeito que o cliente falou', '', { area: true, full: true })}${campo('v', 'Valor (R$)', '', { im: 'decimal' })}</div>`,
      rodape: `<button class="bt" data-c>Cancelar</button><button class="bt pri" data-ok>Abrir OS</button>` });
    $('[data-c]', m.el).onclick = () => m.fechar();
    $('[data-ok]', m.el).onclick = () => { const c = val(m.el, 'c'), a = val(m.el, 'a'); if (!c || !a) return toast('Coloque o cliente e o aparelho', 'erro');
      D.os.push({ id: uid(), n: D.proxOs++, cliente: c, tel: val(m.el, 't'), aparelho: a, servico: val(m.el, 's'), defeito: val(m.el, 'd'), valor: r2(num(val(m.el, 'v'))), status: 'recebido', em: new Date().toISOString() }); salvar(); m.fechar(); toast('OS aberta'); PG.os(); };
  };
};

shell();
