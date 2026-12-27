/* orcamento.js — orçamento no Vender: monta com as peças da venda, envia no WhatsApp, imprime e depois vira venda com um toque.
   Guardado em orcamentos/{id} (só o dono lê e escreve). Não mexe no estoque e não reserva a peça. */
import { toast, confirmDialog, openSheet, icon, desligada } from './ui.js';
import { imprimeHtml } from './imprimir.js?v=17';
import { clientePorId } from './gestao.js?v=29';
import { compartilhaCartao, compartilhaPdf, carregaFotos, desenhaCartao } from './cartao-orcamento.js?v=2';

let X = null; // { D, V, box, precoDe, rotulo, precos, cabecalho, cupom, pinta }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dia = (mais = 0) => { const d = new Date(); d.setDate(d.getDate() + mais); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const br = d => String(d || '').split('-').reverse().join('/');
// quanto o cliente economiza pagando à vista (cartão − à vista); 0 quando não há diferença
const descontoVista = o => (+o.cartao > +o.vista ? +o.cartao - +o.vista : 0);
const LS = 'bc-orc-dias', DIAS = [3, 5, 7, 15];
const vencido = o => o.status === 'aberto' && o.validade < dia();
const situacao = o => o.status === 'vendido' ? ['Virou venda', 'ok'] : vencido(o) ? ['Vencido', 'out'] : ['Em aberto', 'low'];
const fone = t => { const n = String(t || '').replace(/\D/g, ''); return !n ? '' : n.length <= 11 ? '55' + n : n; };
const nomePeca = x => x.nome + (x.label ? ' (' + x.label + ')' : '');

// abre a conversa do cliente com o orçamento escrito; sem telefone guardado, a pessoa escolhe o contato
const linkZap = o => `https://wa.me/${fone(o.telefone)}?text=${encodeURIComponent(textoOrcamento(o, X.D.C.name))}`;
export function textoOrcamento(o, loja) {
  const pz = o.prazo, l = [`*Orçamento ${loja}*`, ''];
  if (o.cliente) l.push(`Olá, ${o.cliente.split(' ')[0]}! Segue o seu orçamento:`, '');
  o.itens.forEach(x => l.push(`${x.qtd}x ${nomePeca(x)}: ${brl(x.preco * x.qtd)}`));
  if (o.desconto) l.push(`Desconto: ${brl(o.desconto)}`);
  l.push('');
  if (o.vista < o.cartao || o.vista < pz) l.push(`*À vista (Pix ou dinheiro): ${brl(o.vista)}*`, ...(descontoVista(o) ? [`Desconto à vista: − ${brl(descontoVista(o))}`] : []), `Cartão: ${brl(o.cartao)}${o.vezes > 1 ? `, em até ${o.vezes}x de ${brl(o.parcela)} sem juros` : ''}`);
  else l.push(`*Total: ${brl(o.vista)}*`, ...(o.vezes > 1 ? [`No cartão, em até ${o.vezes}x de ${brl(o.parcela)} sem juros`] : []));
  if (o.obs) l.push('', o.obs);
  l.push('', `Válido até ${br(o.validade)}, enquanto houver no estoque.`);
  return l.join('\n');
}

function totaisHtml(o) {
  return `${o.desconto ? `<div><span>Desconto</span><b>${brl(o.desconto)}</b></div>` : ''}<div><span>Cartão${o.vezes > 1 ? ` em até ${o.vezes}x de ${brl(o.parcela)} sem juros` : ''}</span><b>${brl(o.cartao)}</b></div>${descontoVista(o) ? `<div><span>Desconto à vista</span><b>− ${brl(descontoVista(o))}</b></div>` : ''}<div class="g"><span>À vista (Pix ou dinheiro)</span><b>${brl(o.vista)}</b></div>`;
}
function imprimeA4(o) {
  const css = `@page{size:A4;margin:16mm}*{box-sizing:border-box;margin:0;padding:0}body{font:15px/1.45 Arial,Helvetica,sans-serif;color:#151515;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .cab{display:flex;align-items:center;gap:14px;border-bottom:2px solid #151515;padding-bottom:14px;margin-bottom:18px}.cab img{width:64px;height:64px;border-radius:12px}.cab h1{font-size:24px}.cab p{font-size:13px;color:#444}.cab .n{margin-left:auto;text-align:right}
    table{width:100%;border-collapse:collapse;margin:14px 0}th{text-align:left;font-size:12px;border-bottom:1px solid #151515;padding:6px 4px}td{padding:9px 4px;border-bottom:1px solid #ddd}.r{text-align:right;white-space:nowrap}
    .tot{margin-left:auto;width:70%}.tot div{display:flex;justify-content:space-between;gap:16px;padding:6px 4px}.tot .g{font-size:19px;font-weight:700;border-top:2px solid #151515;border-bottom:2px solid #151515}.obs{margin-top:18px}.val{margin-top:22px;font-size:13px;color:#444}`;
  const v = id => document.getElementById(id)?.value || '', C = X.D.C, zap = String(v('whatsapp') || C.defaults?.whatsapp || '').replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  imprimeHtml(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Orçamento ${esc(C.name)}</title><style>${css}</style></head><body>
    <div class="cab"><img src="${new URL('./icon-192.png', location.href)}" alt=""><div><h1>${esc(C.name)}</h1><p>${esc(v('address') || C.defaults?.address || '')}</p><p>${zap ? 'WhatsApp ' + esc(zap) : ''}</p></div><div class="n"><b>Orçamento</b><p>${br(o.data)}</p></div></div>
    ${o.cliente ? `<p>Cliente: <b>${esc(o.cliente)}</b></p>` : ''}
    <table><thead><tr><th></th><th>Peça</th><th class="r">Qtd</th><th class="r">Unitário</th><th class="r">Total</th></tr></thead><tbody>${o.itens.map(x => `<tr><td>${x.foto ? `<img src="${esc(x.foto)}" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:8px">` : ''}</td><td>${esc(nomePeca(x))}</td><td class="r">${x.qtd}</td><td class="r">${brl(x.preco)}</td><td class="r">${brl(x.preco * x.qtd)}</td></tr>`).join('')}</tbody></table>
    <div class="tot">${totaisHtml(o)}</div>${o.obs ? `<p class="obs">${esc(o.obs)}</p>` : ''}<p class="val">Válido até ${br(o.validade)}, enquanto houver no estoque.</p></body></html>`);
}
function imprimeBobina(o) {
  const l = (a, b, c = '') => `<div class="l ${c}"><span>${a}</span><span>${b}</span></div>`;
  X.cupom('Orçamento', `${X.cabecalho()}<div class="c tt">ORÇAMENTO</div><div class="c p">${br(o.data)}</div><hr>${o.itens.map(x => `<div class="it"><div class="n">${esc(x.nome)}</div>${x.label ? `<div>${esc(x.label)}</div>` : ''}<div class="d"><span>${x.qtd} UN x ${brl(x.preco)}</span><span>${brl(x.preco * x.qtd)}</span></div></div>`).join('')}<hr>
    ${o.desconto ? l('Desconto', brl(o.desconto)) : ''}${l('Cartão', brl(o.cartao))}${descontoVista(o) ? l('Desconto à vista', '− ' + brl(descontoVista(o))) : ''}${l('À VISTA', brl(o.vista), 'g')}${o.vezes > 1 ? `<div class="r">até ${o.vezes}x de ${brl(o.parcela)} sem juros</div>` : ''}<hr>${o.cliente ? l('Cliente', esc(o.cliente)) : ''}${o.obs ? `<div>${esc(o.obs)}</div>` : ''}<div class="c b">Válido até ${br(o.validade)}</div><div class="c p">enquanto houver no estoque</div>`);
}

function fazer() {
  const { D, V } = X; if (!V.cart.length) return;
  if (V.cart.some(x => x.dev)) return toast('Tire a peça devolvida para fazer o orçamento.', { type: 'error' });
  const p = X.precos(); if (!(p.vista > 0)) return toast('O orçamento precisa ter valor. Confira o desconto.', { type: 'error' });
  let dias = 5; try { dias = +localStorage.getItem(LS) || 5; } catch (e) { /* sem acesso */ }
  const ref = D.fs.doc(D.fs.collection(D.db, 'orcamentos')); // id fixo: enviar e imprimir usam o mesmo orçamento
  const o = { itens: V.cart.map(x => ({ pid: x.pid, key: x.key, nome: x.nome, label: x.label || '', preco: x.preco, vista: x.vista || 0, qtd: x.qtd, foto: x.foto || '' })), desconto: +V.desconto || 0, ...p,
    cliente: V.cliente?.nome || '', clienteId: V.cliente?.id || '', telefone: V.cliente?.telefone || '', obs: '', validade: dia(dias), data: dia(), em: new Date().toISOString(), por: D.email(), status: 'aberto' };
  openSheet({ title: 'Orçamento', build(body, { close }) {
    body.innerHTML = `<div class="or-it">${o.itens.map(x => `<div><span>${x.qtd}x ${esc(nomePeca(x))}</span><b>${brl(x.preco * x.qtd)}</b></div>`).join('')}</div><div class="or-tot">${totaisHtml(o)}</div>
      <div class="or-f"><label>Nome do cliente<input id="orNome" maxlength="60" autocomplete="off" placeholder="Opcional" value="${esc(o.cliente)}"></label><label>WhatsApp com DDD<input id="orTel" inputmode="tel" maxlength="20" autocomplete="off" placeholder="Vazio: você escolhe o contato" value="${esc(o.telefone)}"></label></div>
      <p class="or-l">Válido por</p><div class="chips" id="orDias">${DIAS.map(n => `<button type="button" class="chip${n === dias ? ' on' : ''}" data-n="${n}">${n} dias</button>`).join('')}</div>
      <label class="or-obs">Observação<input id="orObs" maxlength="200" autocomplete="off" placeholder="Opcional"></label>
      <p class="or-l">Como ficou</p><div class="or-prev" id="orPrev"></div>
      <p class="or-l">Enviar pelo WhatsApp</p>
      <div class="or-b"><button type="button" class="btn primary" id="orPdf">PDF</button><button type="button" class="btn primary" id="orImg">Imagem</button></div>
      <div class="or-b"><button type="button" class="btn btn-soft" id="orA4">${icon('printer', 18)}PDF ou A4</button><button type="button" class="btn btn-soft" id="orBob">${icon('printer', 18)}Bobina</button><button type="button" class="btn btn-soft" id="orSo">Só salvar</button></div>
      <p class="hint">O orçamento não baixa nem reserva o estoque.</p><button type="button" class="linkbtn or-ver" id="orVer">Ver orçamentos guardados</button>`;
    const q = s => body.querySelector(s);
    let tm = 0, rodada = 0;
    const le = () => { o.cliente = q('#orNome').value.trim(); o.telefone = q('#orTel').value.replace(/\D/g, ''); o.obs = q('#orObs').value.trim(); if (V.cliente && o.cliente !== V.cliente.nome) o.clienteId = ''; else o.clienteId = V.cliente?.id || ''; };
    // a prévia é o próprio cartão (com as fotos); refaz quando muda cliente, validade ou observação
    const atualiza = async () => { le(); const my = ++rodada; const { imgs } = await carregaFotos(o.itens); const d = await cartaoDados(o, imgs); if (my !== rodada) return; const cv = desenhaCartao(d); cv.style.cssText = 'width:100%;height:auto;border-radius:12px;display:block'; q('#orPrev').replaceChildren(cv); };
    const salva = () => { le(); return D.fs.setDoc(ref, o).then(() => true).catch(e => { console.error(e); toast('Não consegui guardar o orçamento. Confira a internet.', { type: 'error' }); return false; }); };
    const telOk = () => { const n = o.telefone.length; if (!n || (n >= 10 && n <= 13)) return true; toast('Confira o WhatsApp: precisa do DDD e do número.', { type: 'error' }); q('#orTel').focus(); return false; };
    const fim = () => { V.cart = []; V.desconto = 0; V.cliente = null; const d = document.getElementById('vdDesc'); if (d) d.value = ''; X.pinta(); close(); };
    le(); body.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(atualiza, 300); }); atualiza();
    q('#orDias').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; q('#orDias').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); o.validade = dia(+b.dataset.n); try { localStorage.setItem(LS, b.dataset.n); } catch (er) { /* sem acesso */ } atualiza(); };
    q('#orVer').onclick = () => { close(); setTimeout(lista, 380); };
    q('#orA4').onclick = () => { salva(); imprimeA4(o); };
    q('#orBob').onclick = () => { salva(); imprimeBobina(o); };
    // PDF e imagem saem com as fotos das peças; o orçamento é guardado junto
    const envia = formato => async e => {
      const b = e.currentTarget; if (b.disabled) return; // um toque = uma operação
      const rotulo = b.textContent; b.disabled = true; b.textContent = 'Gerando…';
      le(); if (!telOk()) { b.disabled = false; b.textContent = rotulo; return; }
      salva();
      try {
        const { imgs, falhas } = await carregaFotos(o.itens);
        const d = await cartaoDados(o, imgs);
        if (formato === 'pdf') await compartilhaPdf(d, `orcamento-${o.data}.pdf`); else await compartilhaCartao(d, `orcamento-${o.data}.png`);
        if (falhas) toast(`${falhas} foto(s) não carregaram; o arquivo saiu sem elas.`, { type: 'info' });
      } catch (er) { if (er.name !== 'AbortError') toast('Não consegui gerar o arquivo. Confira a internet.', { type: 'error' }); }
      finally { b.disabled = false; b.textContent = rotulo; }
    };
    q('#orPdf').onclick = envia('pdf');
    q('#orImg').onclick = envia('imagem');
    q('#orSo').onclick = async e => { le(); if (!telOk()) return; const b = e.currentTarget; b.disabled = true; b.textContent = 'Salvando…'; const r = await Promise.race([salva(), new Promise(k => setTimeout(() => k('fila'), 8000))]); if (!r) { b.disabled = false; b.textContent = 'Só salvar'; return; } toast(r === 'fila' ? 'Internet fraca: o orçamento sobe sozinho quando ela voltar.' : 'Orçamento guardado.', { type: r === 'fila' ? 'info' : 'success' }); fim(); };
  } });
}

// dados do cartão de imagem (mesmos valores do texto do WhatsApp)
async function cartaoDados(o, imgs = []) {
  const C = X.D.C, v = id => document.getElementById(id)?.value || '';
  const zap = String(v('whatsapp') || C.defaults?.whatsapp || '').replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  const logo = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = new URL('./icon-192.png', location.href).href; });
  return { loja: String(C.name || '').toUpperCase(), endereco: v('address') || C.defaults?.address || '', zap, logo,
    tagline: C.tagline || '', insta: String(C.defaults?.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '@').replace(/\/$/, ''), slogan: C.slogan || '',
    cliente: o.cliente, data: br(o.data), validadeData: br(o.validade),
    itens: o.itens.map((x, i) => ({ texto: `${x.qtd}x ${nomePeca(x)}`, total: brl(x.preco * x.qtd), img: imgs[i] || null })),
    desconto: o.desconto ? brl(o.desconto) : '', vista: brl(o.vista), cartao: brl(o.cartao), vezes: o.vezes || 1, parcela: o.vezes > 1 ? brl(o.parcela) : '', totalCartao: brl(o.cartao), economia: o.cartao > o.vista ? brl(o.cartao - o.vista) : '',
    parcelas: o.vezes > 1 ? `até ${o.vezes}x de ${brl(o.parcela)} sem juros` : '', obs: o.obs || '' };
}
function lista() {
  const { D } = X;
  openSheet({ title: 'Orçamentos', build(body, { close }) {
    body.innerHTML = '<div class="hr-esq"><div><i></i><span><b></b><b></b></span></div><div><i></i><span><b></b><b></b></span></div></div>';
    let os = [];
    const n = X.V.cart.reduce((a, x) => a + x.qtd, 0);
    const novo = `<button type="button" class="primary or-novo" data-novo>${n ? `Fazer orçamento com ${n === 1 ? 'a peça' : 'as ' + n + ' peças'} da venda` : 'Novo orçamento: escolher as peças'}</button>`;
    const pinta = () => {
      body.innerHTML = novo + (os.length ? os.map(o => { const [t, c] = situacao(o); return `<article class="or-c"><div class="or-h"><b>${esc(o.cliente || 'Sem nome')}</b><span class="stk ${c}">${t}</span></div><small>${br(o.data)} · válido até ${br(o.validade)}</small><p>${o.itens.map(x => `${x.qtd}x ${esc(nomePeca(x))}`).join(', ')}</p><b class="or-v">${brl(o.vista)} <small>à vista</small></b>
        <div class="or-b">${o.status === 'vendido' ? '' : `<button type="button" class="btn btn-soft" data-v="${esc(o.id)}">Virar venda</button>${vencido(o) ? '' : `<a class="btn btn-soft" target="_blank" rel="noopener" href="${esc(linkZap(o))}">Enviar</a>`}`}<button type="button" class="btn btn-soft" data-i="${esc(o.id)}">PDF ou A4</button><button type="button" class="btn btn-soft" data-x="${esc(o.id)}">Apagar</button></div></article>`; }).join('')
        : `<div class="empty-state">${icon('orc', 30)}<b>Nenhum orçamento ainda</b><span>${n ? 'Toque no botão acima para enviar o preço ao cliente.' : 'Escolha as peças no Vender e toque em Fazer orçamento.'}</span></div>`);
    };
    const carrega = async () => {
      try { const s = await D.fs.getDocs(D.fs.query(D.fs.collection(D.db, 'orcamentos'), D.fs.where('data', '>=', dia(-90)))); os = s.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => String(b.em).localeCompare(String(a.em))); pinta(); }
      catch (e) { console.error(e); body.innerHTML = '<div class="empty-state"><b>Não consegui abrir os orçamentos</b><span>Confira a internet.</span><div class="es-acts"><button type="button" class="primary" data-de-novo>Tentar de novo</button></div></div>'; }
    };
    body.onclick = async e => {
      if (e.target.closest('[data-de-novo]')) return carrega();
      if (e.target.closest('[data-novo]')) { close(); setTimeout(() => n ? fazer() : (document.getElementById('vdScan')?.focus(), toast('Digite o nome da peça ou bipe a etiqueta. Depois toque em Fazer orçamento.', { type: 'info', duration: 6000 })), 380); return; }
      const b = e.target.closest('[data-v],[data-i],[data-x]'); if (!b) return;
      const o = os.find(x => x.id === (b.dataset.v || b.dataset.i || b.dataset.x)); if (!o) return;
      if (b.dataset.i) return imprimeA4(o);
      if (b.dataset.v) { if (await viraVenda(o)) close(); return; }
      if (!(await confirmDialog({ title: 'Apagar este orçamento?', message: `${o.cliente || 'Sem nome'} · ${brl(o.vista)}`, confirmText: 'Apagar', danger: true }))) return;
      try { await D.fs.deleteDoc(D.fs.doc(D.db, 'orcamentos', o.id)); os = os.filter(x => x !== o); pinta(); } catch (er) { toast('Não consegui apagar. Confira a internet.', { type: 'error' }); }
    };
    carrega();
  } });
}
/* Dentro da validade vale o preço do orçamento; vencido, o preço de hoje */
async function viraVenda(o) {
  const { D, V } = X, velho = vencido(o), faltou = [];
  if (V.cart.length && !(await confirmDialog({ title: 'Trocar a venda atual?', message: 'As peças que estão na venda agora saem para entrar as do orçamento.', confirmText: 'Trocar' }))) return false;
  const cart = [];
  o.itens.forEach(x => {
    const p = D.products().find(k => k.id === x.pid), vs = Object.keys(p?.variants || {});
    if (!p || desligada(p) || (vs.length && !vs.includes(x.key)) || (!vs.length && x.key !== '_')) return faltou.push(x.nome);
    const hoje = X.precoDe(p), vista = +p.precoVista > 0 && !(p.onSale && p.salePrice > 0) && +p.precoVista < hoje ? +p.precoVista : 0;
    cart.push({ pid: p.id, key: x.key, nome: p.name, label: X.rotulo(x.key), code: (p.barcodes || {})[x.key] || '', preco: velho ? hoje : x.preco, vista: velho ? vista : x.vista || 0, foto: p.image || '', qtd: x.qtd, custo: +p.custo || 0 });
  });
  if (!cart.length) { toast('As peças deste orçamento não estão mais no cadastro, ou foram desativadas.', { type: 'error' }); return false; }
  V.cart = cart; V.desconto = o.desconto || 0; V.cliente = (o.clienteId && clientePorId(o.clienteId)) || null; V.devolver = false; V.orcId = o.id;
  const d = document.getElementById('vdDesc'); if (d) d.value = o.desconto || '';
  X.pinta();
  toast(faltou.length ? `Fora do cadastro ou desativada: ${faltou.join(', ')}. Confira antes de finalizar.` : velho ? 'Orçamento vencido: entrou com os preços de hoje.' : 'Peças na venda, com o preço do orçamento.', { type: faltou.length || velho ? 'info' : 'success', duration: 6000 });
  return true;
}
export function orcamentoVendido(id, vendaId) {
  const { D } = X; D.fs.updateDoc(D.fs.doc(D.db, 'orcamentos', id), { status: 'vendido', vendaId, vendidoEm: new Date().toISOString() }).catch(e => console.warn('orçamento não marcado', e));
}
export function ligaOrcamento(x) { X = x; x.box.querySelector('#vdOrc').onclick = fazer; x.box.querySelector('#vdOrcs').onclick = () => X.V.cart.length ? fazer() : lista(); }
