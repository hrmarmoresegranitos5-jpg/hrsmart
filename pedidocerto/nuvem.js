/* Pedido Certo pela internet: envia só o que mudou, recebe na hora por uma ligação aberta e guarda o que ficou sem enviar.
   dif/aplica são usados também pelo servidor (pedidocerto-worker). Só age quando a página vem do servidor (PC_LOCAL.nuvem). */
(function () {
  'use strict';
  // o navegador não deixou copiar sozinho: mostra o código já marcado para a pessoa copiar
  const copiaMao = (bt, cod) => { if (document.getElementById('copM')) return; const t = document.createElement('textarea'); t.id = 'copM'; t.readOnly = true; t.value = cod; t.setAttribute('aria-label', 'Código para copiar'); t.style.cssText = 'width:100%;min-height:84px;margin-top:8px'; bt.after(t); t.focus(); t.select(); bt.textContent = 'Segure no código e toque em Copiar'; };
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  const ch = x => obj(x) ? (x.id != null ? 'i' + x.id : x.n != null ? 'n' + x.n : null) : null;
  const comCh = a => { if (!a.length) return false; const v = new Set(); for (const x of a) { const c = ch(x); if (c == null || v.has(c)) return false; v.add(c); } return true; };
  const PERIGO = new Set(['__proto__', 'constructor', 'prototype']);
  function igual(a, b) {
    if (a === b) return true;
    if (typeof a !== 'object' || typeof b !== 'object' || !a || !b || Array.isArray(a) !== Array.isArray(b)) return false;
    const ka = Object.keys(a); if (ka.length !== Object.keys(b).length) return false;
    for (const k of ka) if (!Object.prototype.hasOwnProperty.call(b, k) || !igual(a[k], b[k])) return false;
    return true;
  }
  /* { m: { chave: {v} | {s:[itens],d:[chaves],o?:[ordem]} | {os:{},od:[]} | {i:[novos no começo],q:tamanho} }, f:[chaves apagadas] }
     velhos (só no servidor, com fixo = 1): { chave: Map(item -> valor que havia) }. fixo: as listas nunca mudam por dentro, então o que é o mesmo objeto não precisa ser comparado */
  const certas = new WeakSet(), chaves = (a, fixo) => { if (certas.has(a)) return true; if (!comCh(a)) return false; if (fixo) certas.add(a); return true; };
  function difLista(x, y, fixo) {
    if (x.length && y.length >= x.length && chaves(x, fixo)) {   // caminho rápido: mesma ordem, com novos no fim
      const s = [], vs = new Map(); let ok = true;
      for (let n = 0; n < x.length; n++) { if (x[n] === y[n]) continue; const c = ch(x[n]); if (c !== ch(y[n])) { ok = false; break; } if (!igual(x[n], y[n])) { s.push(y[n]); vs.set(c, x[n]); } }
      if (ok) { const nv = y.slice(x.length), cs = nv.map(ch); if (cs.every(c => c != null) && new Set(cs).size === cs.length && (nv.length > 8 ? (t => !cs.some(c => t.has(c)))(new Set(x.map(ch))) : cs.every(c => acha(x, c) < 0))) { nv.forEach((i, n) => { s.push(i); vs.set(cs[n], NADA); }); if (fixo) certas.add(y); return { x: { s, d: [] }, vs }; } }
    }
    if ((chaves(y, fixo) || !y.length && x.length) && (!x.length || chaves(x, fixo))) {
      const mx = new Map(x.map(i => [ch(i), i])), ky = y.map(ch), sy = new Set(ky), vs = new Map(), s = y.filter((i, n) => { const v = mx.get(ky[n]); if (v !== undefined && igual(v, i)) return false; vs.set(ky[n], v === undefined ? NADA : v); return true; }), d = [...mx.keys()].filter(c => !sy.has(c)); d.forEach(c => vs.set(c, mx.get(c)));
      const mantem = x.map(ch).filter(c => sy.has(c)); return { x: mantem.every((c, i) => ky[i] === c) ? { s, d } : { s, d, o: ky }, vs };
    }
    if (x.length && y.length) for (let k = 1; k <= 40 && k <= y.length; k++) {   // registro: entra no começo e corta o fim
      if (y.length - k > x.length || !igual(y[k] === undefined ? x[0] : y[k], x[0])) continue; let ok = true; for (let n = k; n < y.length; n++) if (!igual(y[n], x[n - k])) { ok = false; break; }
      if (ok && y.length > k) return { x: { i: y.slice(0, k), q: y.length } };
    }
    return { x: { v: y } };
  }
  const NADA = fixoNada();
  function fixoNada() { try { return Symbol.for('hr.nada'); } catch (e) { return '\u0000nada'; } }
  function dif(a, b, fixo) {
    const m = {}, f = [], velhos = {}; a = a || {}; b = b || {};
    for (const k of Object.keys(a)) if (!(k in b)) f.push(k);
    for (const k of Object.keys(b)) {
      const x = a[k], y = b[k]; if (k in a && x === y) continue;
      if (Array.isArray(x) && Array.isArray(y)) { const r = difLista(x, y, fixo); if (r.x.s && !r.x.s.length && !r.x.d.length && !r.x.o || 'v' in r.x && igual(x, y)) continue; m[k] = r.x; if (r.vs) velhos[k] = r.vs; }
      else if (obj(x) && obj(y)) {
        const os = {}, od = Object.keys(x).filter(c => !(c in y)), vs = new Map(); for (const c of Object.keys(y)) if (!(c in x) || !igual(x[c], y[c])) { os[c] = y[c]; vs.set(c, c in x ? x[c] : NADA); } od.forEach(c => vs.set(c, x[c])); if (!vs.size) continue; m[k] = { os, od }; velhos[k] = vs;
      } else if (!(k in a) || !igual(x, y)) m[k] = { v: y };
    }
    return fixo ? { m, f, velhos } : { m, f };
  }
  const vazio = d => !Object.keys(d.m || {}).length && !(d.f || []).length;
  function aplica(b, d) {
    const r = { ...(b || {}) };
    for (const k of (d && d.f) || []) delete r[k];
    for (const [k, x] of Object.entries((d && d.m) || {})) {
      if (PERIGO.has(k) || !x) continue;
      if ('v' in x) r[k] = x.v;
      else if (x.i) { const l = Array.isArray(r[k]) ? r[k] : [], c = x.i.length + 80; r[k] = x.i.concat(x.r ? l.filter((y, n) => n >= c || !x.i.some(i => igual(i, y))) : l).slice(0, x.q); }   // r: pode trazer o que este aparelho já tem
      else if (x.os) { const o = { ...(obj(r[k]) ? r[k] : {}) }; for (const c of x.od || []) delete o[c]; for (const c of Object.keys(x.os)) if (!PERIGO.has(c)) o[c] = x.os[c]; r[k] = o; }
      else {
        const l = (Array.isArray(r[k]) ? r[k] : []).slice(), ix = new Map(l.map((i, n) => [ch(i), n]));
        for (const i of x.s || []) { const c = ch(i), n = ix.get(c); if (n != null) l[n] = i; else { ix.set(c, l.length); l.push(i); } }
        const fora = new Set(x.d || []); let fim = l.filter(i => !fora.has(ch(i)));
        if (x.o) { const mp = new Map(fim.map(i => [ch(i), i])), na = new Set(x.o); fim = x.o.map(c => mp.get(c)).filter(Boolean).concat(fim.filter(i => !na.has(ch(i)))); }
        r[k] = fim;
      }
    }
    return r;
  }
  // posição do item pela chave ('i'+id ou 'n'+n), do fim para o começo: o que se mexe é quase sempre o mais novo, e sem montar texto para cada item
  function acha(l, c) { const t = c.slice(1), num = +t, id = c[0] === 'i'; for (let k = l.length - 1; k >= 0; k--) { const y = l[k]; if (!y || typeof y !== 'object') continue; const v = id ? y.id : y.id == null ? y.n : null; if (v != null && (v === num || v === t) && String(v) === t) return k; } return -1; }
  /* Junta em S o que um aparelho mudou (d), sabendo o que ele tinha antes (base). Só toca no que mudou: não percorre a noite inteira.
     base: { um(k, chave), tudo(k) } devolve o valor antigo ou NADA. M = merge3 de mesclar.js. numero = sorteia outro número quando dois aparelhos criaram pedidos diferentes com o mesmo */
  // outro: mesmo número e mesmo cliente é o mesmo pedido (dois garçons liberaram juntos); sem cliente, vale a hora em que foi criado
  function juntaDif(S, d, base, M, numero, outro = (a, b) => (a.cli || '') !== (b.cli || '') || !a.cli && a.em !== b.em) {
    const r = { ...S }, trocas = [], N = M.NADA, B = x => x === NADA || x === undefined ? N : x;
    for (const k of (d && d.f) || []) if (k in r && !PERIGO.has(k)) { const b = base.tudo(k); if (b === NADA || igual(r[k], b)) delete r[k]; }
    for (const [k, x] of Object.entries((d && d.m) || {})) {
      if (PERIGO.has(k) || !x) continue;
      if ('v' in x) { const v = M(B(base.tudo(k)), x.v, k in r ? r[k] : N, k); if (v === N) delete r[k]; else r[k] = v; }
      else if (x.i) { const l = Array.isArray(r[k]) ? r[k] : [], cab = l.slice(0, 200), nv = x.i.filter(i => !cab.some(y => igual(y, i))); r[k] = nv.concat(l).slice(0, Math.max(x.q || 0, l.length, Math.min(200, l.length + nv.length))); }
      else if (x.os) {
        const o = { ...(obj(r[k]) ? r[k] : {}) }, tem = c => Object.prototype.hasOwnProperty.call(o, c);
        for (const c of x.od || []) if (tem(c)) { const b = base.um(k, c); if (b === NADA || igual(o[c], b)) delete o[c]; }
        for (const c of Object.keys(x.os)) { if (PERIGO.has(c)) continue; const v = M(B(base.um(k, c)), x.os[c], tem(c) ? o[c] : N, c); if (v === N) delete o[c]; else o[c] = v; }
        r[k] = o;
      } else {
        const l = (Array.isArray(r[k]) ? r[k] : []).slice(), muitos = (x.s || []).length + (x.d || []).length > 12, ix = muitos ? new Map(l.map((i, n) => [ch(i), n])) : null, onde = c => { if (ix) { const n = ix.get(c); return n === undefined ? -1 : n; } return acha(l, c); }, tira = new Set();
        for (let i of x.s || []) {
          let c = ch(i); if (c == null) continue; const b = base.um(k, c); let n = onde(c);
          if (b === NADA && k === 'pedidos' && numero && (n >= 0 ? outro(l[n], i) : (S.espera || []).some(y => y.id === i.id && y.cli !== i.cli))) {   // dois pedidos diferentes com o mesmo número
            const ja = l.find(y => y.ido === i.id && y.em === i.em); if (ja) { trocas.push({ de: i.id, para: ja.id }); continue; }
            const nv = numero(r); trocas.push({ de: i.id, para: nv }); i = { ...i, id: nv, ido: i.id }; c = ch(i); n = -1;
          }
          const v = M(B(b), i, n >= 0 ? l[n] : N, k); if (v === N) { if (n >= 0) tira.add(c); } else if (n >= 0) l[n] = v; else { if (ix) ix.set(c, l.length); l.push(v); }
        }
        for (const c of x.d || []) { const n = onde(c); if (n < 0) continue; const b = base.um(k, c); if (b === NADA || igual(l[n], b)) tira.add(c); }
        let fim = tira.size ? l.filter(i => !tira.has(ch(i))) : l;
        if (x.o) { const mp = new Map(fim.map(i => [ch(i), i])), na = new Set(x.o); fim = x.o.map(c => mp.get(c)).filter(Boolean).concat(fim.filter(i => !na.has(ch(i)))); }
        r[k] = fim;
      }
    }
    return { S: r, trocas };
  }
  // base a partir do caminho de volta que o próprio aparelho mandou: volta = dif(depois, antes)
  function baseDaVolta(d, volta) {
    const V = volta || { m: {}, f: [] }, tudo = k => { if ((V.f || []).includes(k)) return NADA; const y = (V.m || {})[k], x = (d.m || {})[k]; if (!y) return NADA; if ('v' in y) return y.v; return aplica({ [k]: x && 'v' in x ? x.v : obj(x && x.os) ? x.os : (x && x.s) || [] }, { m: { [k]: y } })[k]; };
    const tem = (a, c) => { if (Array.isArray(a)) { const i = a.find(z => ch(z) === c); return i === undefined ? NADA : i; } return obj(a) && Object.prototype.hasOwnProperty.call(a, c) ? a[c] : NADA; };
    return { tudo, um: (k, c) => { const y = (V.m || {})[k]; if (!y) return NADA; if ('v' in y) return tem(y.v, c); if (y.os) return tem(y.os, c); return tem(y.s || [], c); } };
  }
  /* happy hour do bar: { dias:[0..6], ini:'18:00', fim:'20:00' }; passa da meia-noite quando fim <= ini. p = { dia, min } na hora da loja */
  const mn_ = h => { const [a, b] = String(h || '0:0').split(':').map(Number); return (a || 0) * 60 + (b || 0); };
  function happyAgora(loja, p) {
    const H = loja && loja.happy; if (!H || !Array.isArray(H.dias) || loja.ramo !== 'bar' || (loja.modulos && loja.modulos.happy === false)) return null;
    if (!p) { const d = new Date(); p = { dia: d.getDay(), min: d.getHours() * 60 + d.getMinutes() }; }
    const A = mn_(H.ini), F = mn_(H.fim), total = (F - A + 1440) % 1440; if (!total) return null;
    const on = A < F ? H.dias.includes(p.dia) && p.min >= A && p.min < F : H.dias.includes(p.dia) && p.min >= A || H.dias.includes((p.dia + 6) % 7) && p.min < F;
    return on ? { falta: (F - p.min + 1440) % 1440, total } : null;
  }
  const precoAgora = (loja, q, p) => q.hh > 0 && q.hh < q.preco && happyAgora(loja, p) ? q.hh : Number(q.preco) || 0;
  if (typeof module === 'object' && module.exports) { module.exports = { dif, aplica, vazio, igual, ch, comCh, obj, happyAgora, precoAgora, juntaDif, baseDaVolta, onde: acha }; return; }
  window.PCHappy = { agora: happyAgora };
  const PCL = window.PC_LOCAL; if (!PCL) return;   // demonstração: Pix de mentira, no index.html

  /* ---------- Pix da própria loja (copia e cola com o valor); quem confirma é a loja ---------- */
  const limpaTx = (t, n) => String(t || '').normalize('NFD').replace(/[^\x20-\x7e]/g, '').replace(/[^A-Za-z0-9 .-]/g, '').trim().slice(0, n);
  const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function crc(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
  function brcode(L, valor, ref) {
    const t = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', String(L.pixChave).trim())) + campo('52', '0000') + campo('53', '986') + campo('54', valor.toFixed(2)) + campo('58', 'BR') + campo('59', limpaTx(L.pixNome || L.nome, 25) || 'LOJA') + campo('60', limpaTx(L.pixCidade || 'BRASIL', 15)) + campo('62', campo('05', String(ref).replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
    return t + crc(t);
  }
  function abre(valor, ref, extra) {
      const L = S.loja; if (!L.pixChave) return modal('<h3>Pagamento</h3><p>Combine o pagamento com a loja. Seu pedido já entrou.</p><button class="btn acc" style="width:100%" onclick="closeModal()">Entendi</button>');
      const cod = brcode(L, valor, 'PC' + String(ref).replace(/\D/g, ''));
      modal(`<h3>Pague com Pix</h3><p><b style="font-size:24px">${brl(valor)}</b><br><span class="mut small">${esc(ref)} · ${esc(L.pixNome || L.nome)}</span></p><button class="btn acc" id="pixcp" style="width:100%;min-height:52px">Copiar código Pix</button><div class="qr" style="margin:14px 0">${qrSVG(cod)}</div><p id="pixst" class="px-e" role="status"><i aria-hidden="true"></i><span>Aguardando o pagamento</span></p><p class="mut small">Assim que o Pix cair, a loja confirma e esta tela avisa. Pode fechar: o pedido já entrou.</p>${extra && extra.mesa ? '<button class="btn" id="pixja" style="width:100%;min-height:52px;margin-top:8px">Já paguei, avisar a loja</button>' : ''}`);
      const ja = document.getElementById('pixja'); if (ja) ja.onclick = () => { if (!S.chamados.some(c => !c.ok && c.tipo === 'pix' && c.mesa === extra.mesa && (c.quem || '') === (extra.quem || ''))) { S.chamados.push({ id: uid(), mesa: extra.mesa, tipo: 'pix', ...(extra.quem ? { quem: extra.quem } : {}), valor, em: now(), ok: false }); save(); } ja.disabled = true; ja.textContent = 'A loja foi avisada e vai conferir'; };
      pixAb = extra && (extra.pedido || extra.mesa) ? { valor, ref, extra } : null;
      const bt = document.getElementById('pixcp'); bt.onclick = () => { const ok = () => { bt.textContent = 'Código copiado. Abra o app do banco'; }; navigator.clipboard ? navigator.clipboard.writeText(cod).then(ok, () => copiaMao(bt, cod)) : copiaMao(bt, cod); };
  }
  // a loja confirmou o Pix que está aberto neste celular: a janela mostra na hora
  let pixAb = null;
  function veio() { const a = pixAb; if (!a || !document.getElementById('pixst')) { pixAb = null; return; } if (restaPix(a.extra) > 0.009) return; pixAb = null; if (a.extra.pedido) return pixPago(a.valor, a.ref, a.extra, 0); const el = document.getElementById('pixst'); el.className = 'okbox'; el.textContent = 'A conta da mesa já está paga. Não precisa pagar de novo.'; }
  window.PCPix = { abre: (v, r, e) => S.loja.pixAuto && window.PCNuvem && PCNuvem.pixAuto ? PCNuvem.pixAuto(v, r, e, abre) : abre(v, r, e), brcode, veio, solta: () => { pixAb = null; } };
  if (!PCL.nuvem) return;   // programa do notebook: só o Pix de verdade

  /* ---------- no aparelho ---------- */
  const eq = !!PCL.equipe, GUARDA = 'pcn_' + PCL.loja + (eq ? '_eq' : '_cli');
  let ver = PCL.ver, base = PCL.estado || null, indo = false, sujo = false, tentaT = 0, falhas = 0, ws = null, wsT = 0, ultimoSinal = 0, jeito = 0, visto = 0, espM = [], abriu = false;
  const depois = [];   // o que só pode acontecer quando o servidor aceitar o pedido
  const copia = x => JSON.parse(JSON.stringify(x));
  // noite cheia: mexe só no que mudou, em vez de copiar a loja inteira a cada aviso. S nunca divide objeto com a base (as telas mudam S por dentro)
  const grande = b => !!b && (window.PC_GRANDE || (b.pedidos || []).length + (b.vendas || []).length > 800);
  const volta = d => dif(aplica(base || {}, d), base || {});
  /* pend: envio da equipe que saiu e ficou sem resposta. Pode ter chegado, então volta igual, com o mesmo número: o servidor reconhece e não soma duas vezes (estoque). Só depois vai o que mudou de lá para cá */
  let pend = null; const novoId_ = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  const guarda = () => { try {
    if (pend && pend.corpo.dif) { const p = pend.corpo, d = dif(pend.meu, S); p.volta = p.volta || volta(p.dif); return localStorage.setItem(GUARDA, JSON.stringify({ v: 3, pend: { id: p.id, base: p.base, dif: p.dif, volta: p.volta }, dif: d, volta: dif(aplica(pend.meu, d), pend.meu), em: Date.now() })); }
    const d = base && dif(base, S); if (d) localStorage.setItem(GUARDA, JSON.stringify({ v: 2, dif: d, volta: volta(d), em: Date.now() })); } catch (e) { } };
  const limpa = () => { try { localStorage.removeItem(GUARDA); } catch (e) { } };
  const pinta = old => { try { chegou(old); } catch (e) { } window._deFora = 1; try { render(); } finally { window._deFora = 0; } pixVeio(); };
  function adota(novo) { base = novo; if (igual(novo, S)) return; const old = S; S = copia(novo); pinta(old); }
  function adotaDif(d) {   // d em cima da base
    if (!grande(base)) return adota(aplica(base, d)); base = aplica(base, d); const n = aplica(S, copia(d)), ks = [...Object.keys(d.m || {}), ...(d.f || [])]; if (ks.every(k => k in n === k in S && igual(n[k], S[k]))) return; const old = S; S = n; pinta(old);
  }
  // o que mudou aqui enquanto enviava (meu -> S) entra por cima do que o servidor devolveu
  const baseDe = b => baseDaVolta({ m: {}, f: [] }, { m: Object.fromEntries(Object.entries(b).map(([k, v]) => [k, { v }])), f: [] });
  const M3 = () => window.PCJunta, NOVO = () => 100000 + Math.floor(Math.random() * 900000), livre = s => { for (;;) { const n = NOVO(); if (!s.pedidos.some(p => p.id === n)) return n; } };
  function porCima(novo, d, b) { const r = juntaDif(novo, d, b, M3(), livre, x => x.tipo === 'fila').S; return aplica(S, copia(dif(S, r))); }
  function trocou(l) { for (const x of l || []) { if (ui.cli.del === x.de) { ui.cli.del = x.para; try { sessionStorage.setItem('pc_del', x.para); } catch (e) { } } } }   // o número já era de outro pedido: o servidor deu um novo
  const pixVeio = () => PCPix.veio();
  function recusa(l) {
    const r = l[0]; depois.length = 0;
    if (!S.pedidos.some(p => p.id === ui.cli.del)) { ui.cli.del = 0; try { sessionStorage.removeItem('pc_del'); } catch (e) { } }
    render();
    modal(`<h3>Seu pedido não entrou</h3><p>${esc(r.motivo)}</p><p class="mut small">Nada foi cobrado.</p>${r.refaz ? `<button class="btn acc" style="width:100%;min-height:52px" onclick="closeModal();repetirPedido()">Conferir e pedir de novo</button>` : `<button class="btn acc" style="width:100%;min-height:52px" onclick="closeModal()">Entendi</button>`}`);
  }
  async function enviar() {
    if (indo) { sujo = true; return; }
    indo = true; clearTimeout(tentaT);
    try {
      do {
        sujo = false;
        const deNovo = !!pend, d = deNovo ? 1 : base ? copia(dif(base, S)) : null; if (d && !deNovo && vazio(d)) break;
        const meu = deNovo ? pend.meu : d ? aplica(base, d) : copia(S), corpo = deNovo ? pend.corpo : !d || jeito === 2 ? { estado: meu, baseEstado: base } : { base: ver, p: 2, dif: d, ...(jeito ? { volta: volta(d) } : {}) };   // versão que o servidor já esqueceu: manda junto o que havia antes
        if (deNovo) { if (!igual(meu, S)) sujo = true; } else if (eq && d) { corpo.id = novoId_(); pend = { corpo, meu }; }
        const r = await fetch('api/estado', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
        if (r.status === 401) { if (temCofre) caches.delete(COFRE).catch(() => { }); aviso('Este aparelho foi desconectado da loja. Peça um novo link ao dono.'); return; }
        const j = await r.json().catch(() => ({})); if (r.ok && j.ver == null) throw new Error('resposta pela metade');
        if (r.status === 409 && j.semBase && deNovo && pend.corpo.dif && !pend.corpo.volta) { pend.corpo.volta = volta(pend.corpo.dif); sujo = true; continue; }
        if (r.status === 429 && eq) throw new Error('espera');   // muita coisa de uma vez: tenta de novo, sem jogar venda fora
        if (r.status < 500) pend = null;
        if (r.status === 409 && j.semBase && jeito < 2) { jeito = PCL.local || !eq ? 2 : jeito + 1; sujo = true; continue; }
        jeito = 0;
        if (r.status === 429 || r.status === 400 || r.status === 413 || r.status === 403) { aviso(''); limpa(); const e = j.erro || 'Não foi possível salvar'; if (eq) toast(e); falhas = 0; await puxar(true); if (!eq) recusa([{ motivo: e }]); return; }
        if (r.status >= 500) fora(r.status);
        if (!r.ok) throw new Error(j.erro || 'falha');
        falhas = 0; aviso(''); ver = j.ver;
        const novo = j.estado || aplica(meu, j.dif); trocou(j.trocas);
        if (!sujo) { limpa(); if (j.estado || !grande(base)) adota(novo); else { base = meu; adotaDif(j.dif); } }
        else { const d2 = dif(meu, S); base = novo; S = M3() ? grande(base) ? porCima(novo, d2, baseDe(meu)) : copia(M3()(meu, S, novo)) : aplica(copia(novo), d2); }   // o que mudou enquanto enviava entra na próxima volta
        if (j.recusas && j.recusas.length) recusa(j.recusas); else { const l = depois.splice(0); l.forEach(f => { try { f(); } catch (e) { console.warn(e); } }); }
      } while (sujo);
    } catch (e) {
      falhas++; guarda();
      aviso(SEM ? SEM + ' O que você fez vai sozinho quando voltar.' : eq ? SEMNET : 'Sem internet. Seu pedido ainda não chegou na loja. Vai sozinho quando voltar.');
      tentaT = setTimeout(enviar, Math.min(20000, 1500 * falhas));
    } finally { indo = false; if (!falhas && !sujo) { const l = espM; espM = []; l.forEach(chegouMsg); if (visto > ver) puxar(); } }
  }
  async function puxar(forca) {
    try { const r = await fetch('api/estado'); if (!r.ok) return; const j = await r.json(); if (!j.estado || (!forca && (indo || sujo || falhas))) return; /* nunca baixa por cima do que ainda não foi enviado */ if (forca || j.ver > ver) { ver = j.ver; adota(j.estado); } } catch (e) { }
  }
  function liga() {
    clearTimeout(wsT); if (ws && ws.readyState < 2) return;
    if (PCL.local) {   // programa do notebook: os avisos chegam pelo Wi-Fi da loja
      const w = ws = new EventSource('api/eventos'); w.onopen = () => { if (falhas) enviar(); else { aviso(''); puxar(); } }; w.onmessage = chegouAviso;
      w.onerror = () => { if (ws !== w) return; aviso(SEM); if (w.readyState === 2) religa(); }; return;
    }
    try { ws = new WebSocket(new URL('api/ws?p=2&v=' + (base ? ver : 0), location.href.split('#')[0]).href.replace(/^http/, 'ws')); } catch (e) { return religa(); }
    const w = ws; abriu = false;
    w.onopen = () => { abriu = true; ultimoSinal = Date.now(); if (falhas) enviar(); else aviso(''); };
    w.onmessage = chegouAviso;
    w.onclose = () => { if (ws === w) religa(); };
  }
  const SEM = PCL.local ? 'Sem ligação com a loja. Confira se o celular está no Wi-Fi daqui.' : '';
  function chegouAviso(e) {
      ultimoSinal = Date.now(); if (e.data === 'pong') return;
      let d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (d.fim) { location.reload(); return; }
      if (indo || sujo || falhas) { if (espM.length < 200) espM.push(d); else visto = Math.max(visto, d.ver); return; } /* ocupado: confere quando terminar */ chegouMsg(d);
  }
  let calmaT = 0, folga = 0;
  function chegouMsg(d) {
    folga = d.calma || 0; if (d.ver <= ver) return; if (indo || sujo || falhas) { visto = Math.max(visto, d.ver); return; }
    // o aviso traz o valor de agora de tudo o que mudou depois de "de": serve para quem está nessa versão ou mais à frente
    if (base && (d.de === ver || !PCL.local && d.de >= 0 && d.de < ver)) { ver = d.ver; if (d.dif) adotaDif(d.dif); return; }
    if (d.calma) { visto = d.ver; clearTimeout(calmaT); calmaT = setTimeout(puxar, Math.random() * d.calma); } else puxar();
  }
  let vezes = 0;
  const religa = () => { clearTimeout(wsT); wsT = setTimeout(() => { const nunca = !abriu; liga(); if (PCL.local || nunca) puxar(); }, Math.min(15000, 800 * ++vezes) + Math.random() * (eq ? 500 : Math.max(2500, folga))); };   // o servidor manda sozinho o que faltou
  // o celular voltou do bolso: a ligação ainda responde? Se não, liga de novo
  const confere = () => { if (PCL.local || !ws || ws.readyState !== 1) { liga(); return puxar(); } const t = Date.now(), w = ws; try { w.send('ping'); } catch (e) { } setTimeout(() => { if (ws === w && ultimoSinal < t) { try { w.close(); } catch (e) { } ws = null; vezes = 0; religa(); } }, 4000); };
  setInterval(() => { if (PCL.local || !ws || ws.readyState !== 1) return; if (Date.now() - ultimoSinal > 75000) { try { ws.close(); } catch (e) { } ws = null; vezes = 0; religa(); return; } vezes = 0; try { ws.send('ping'); } catch (e) { } }, 30000);
  addEventListener('online', () => { vezes = 0; liga(); if (falhas || sujo) enviar(); else puxar(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { vezes = 0; if (falhas) { liga(); enviar(); } else confere(); } });
  function aviso(t) {
    let el = document.getElementById('pcoff'); if (!t && eq && !PCL.local && !navigator.onLine) t = SEMNET; const abre = v => { if (eq) { document.documentElement.classList.toggle('semnet', v); if (v) document.documentElement.style.setProperty('--semnet', el.offsetHeight + 'px'); } }; if (!t) { if (el) el.style.display = 'none'; abre(false); return; }
    if (!el) { el = document.createElement('div'); el.id = 'pcoff'; el.className = 'noprint'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = t; el.style.display = 'block'; abre(true);
  }

  /* aparelho da equipe abre sem internet (equipe-sw.js): guarda a última cópia da loja, a tela e as fotos */
  const SEMNET = 'Sem internet. Continue vendendo aqui: vai tudo sozinho quando voltar. Avise a cozinha de viva voz.';
  const COFRE = 'hrequipe:' + new URL('./', location.href).pathname, temCofre = eq && !(typeof PALCO !== 'undefined' && PALCO) && !PCL.local && 'serviceWorker' in navigator && 'caches' in window;
  let cofreVer = -1, cofreEm = 0; const cofre = async ja => { if (!temCofre || !base || ver === cofreVer || ja !== 1 && Date.now() < cofreEm) return; const v = cofreVer = ver; if (grande(base)) cofreEm = Date.now() + 30000; try { const c = await caches.open(COFRE); await c.put('./__estado', new Response(`{"ver":${v},"estado":${JSON.stringify(base)}}`)); } catch (e) { cofreVer = -1; } };
  async function guardaPecas() {
    try {
      const c = await caches.open(COFRE); if (!await c.match('./__tela')) { const r = await fetch('./', { cache: 'no-store' }); if (!r.ok || !r.headers.get('x-equipe')) return; await c.put('./__tela', r); }
      const aq = new URL('./', location.href).href, kit = location.origin + '/kit/', l = new Set(performance.getEntriesByType('resource').map(e => e.name.split('#')[0]).filter(u => (u.startsWith(aq) || u.startsWith(kit)) && !u.slice(aq.length).startsWith('api') && !/\.mp4|[?&]nc=|sw\.js/.test(u) && u !== aq));
      document.querySelectorAll('script[src],link[rel=stylesheet],link[rel=manifest],link[rel~=icon],link[rel=apple-touch-icon]').forEach(e => { const u = e.src || e.href; if (u.startsWith(aq) || u.startsWith(kit)) l.add(u); });
      S.produtos.forEach(p => { const f = fotoSrc(p); if (f && !/^data:/.test(f)) { const u = new URL(f, aq).href; if (u.startsWith(aq)) l.add(u); } });
      const sem = u => u.split('?')[0], novo = new Map([...l].filter(u => u.includes('?v=')).map(u => [sem(u), u]));
      for (const q of await c.keys()) { const n = novo.get(sem(q.url)); if (n && n !== q.url) await c.delete(q); }   // versão antiga da mesma peça
      for (const u of l) if (!await c.match(u)) try { const r = await fetch(u); if (r.status === 200) await c.put(u, r); } catch (e) { }
    } catch (e) { }
  }
  if (eq) addEventListener('resize', () => { const e = document.getElementById('pcoff'); if (e && e.offsetHeight) document.documentElement.style.setProperty('--semnet', e.offsetHeight + 'px'); });
  if (temCofre) { addEventListener('offline', () => aviso(SEMNET)); setInterval(cofre, 4000); document.addEventListener('visibilitychange', () => { if (document.hidden) cofre(1); }); addEventListener('pagehide', () => { if (indo || sujo || falhas) guarda(); }); }

  // o servidor respondeu com erro no aparelho da equipe: chama o vigia da HR Smart, que confere na hora (só diz "fora do ar", nada da loja)
  let foraEm = 0;
  function fora(st) {
    if (!eq || Date.now() - foraEm < 6e5) return; foraEm = Date.now(); let u = 'https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/erro'; if (/^(localhost|127\.)/.test(location.hostname)) try { u = localStorage.getItem('hr_erros_url') || ''; } catch (e) { u = ''; }
    if (u) fetch(u, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'content-type': 'text/plain' }, body: JSON.stringify({ a: 'pedidocerto', n: 'ServidorFora', m: 'resposta ' + st, f: 'nuvem.js', v: 0 }) }).catch(() => { });
  }

  /* ---------- Pix que confirma sozinho (Mercado Pago). Sem resposta de lá, volta para o Pix com a chave da loja ---------- */
  const mandaJ = async (rota, d) => { const r = await fetch(rota, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); return { ok: r.ok, ...(await r.json().catch(() => ({}))) }; };
  let olho = null;
  function vigiaPix(id, fim, aberta) {   // pergunta de tempos em tempos; o aviso do Mercado Pago costuma chegar antes
    const eu = olho = { id }, ate = Date.now() + 32 * 6e4, passo = async () => {
      if (olho !== eu) return; if (aberta && !aberta()) { olho = null; return; } if (Date.now() > ate) { olho = null; return fim('venceu'); }
      if (!document.hidden) try { const r = await fetch('api/pix/ver?id=' + id), j = r.ok ? await r.json() : {}; if (olho !== eu) return; if (j.st === 'pago' || j.st === 'venceu') { olho = null; return fim(j.st); } } catch (e) { }
      setTimeout(passo, 3500);
    }; setTimeout(passo, 3000);
  }
  async function pixAuto(valor, ref, extra, manual) {
    const topo = `<h3>Pague com Pix</h3><p><b style="font-size:24px">${brl(valor)}</b><br><span class="mut small">${esc(ref)}</span></p>`; PCPix.solta();
    modal(topo + '<p class="px-e" id="pixau" role="status"><i aria-hidden="true"></i><span>Gerando o código</span></p>'); let j; try { j = await mandaJ('api/pix', { valor, ...(extra || {}), tel: undefined }); } catch (e) { j = { manual: 1 }; }
    if (!document.getElementById('pixau')) return; if (!j.ok) return j.manual !== undefined && S.loja.pixChave ? manual(valor, ref, extra) : modal(`${topo}<div class="aviso">${esc(j.manual ? 'O Pix não respondeu agora. Tente de novo ou pague no caixa.' : j.erro || 'Não deu para gerar o Pix. Pague no caixa.')}</div><button class="btn acc" style="width:100%;min-height:52px" onclick="closeModal()">Entendi</button>`);
    valor = j.valor; modal(`<h3>Pague com Pix</h3><p><b style="font-size:24px">${brl(valor)}</b><br><span class="mut small">${esc(ref)}</span></p><button class="btn acc" id="pixcp" style="width:100%;min-height:52px">Copiar código Pix</button><div class="qr" style="margin:14px 0">${qrSVG(j.cod)}</div><p id="pixst" data-px="${j.id}" class="px-e" role="status"><i aria-hidden="true"></i><span>Aguardando o pagamento</span></p><p class="mut small">Pague no aplicativo do seu banco e volte aqui. Esta tela confirma sozinha. O código vale 30 minutos.</p>`);
    copiaBt(j.cod); const ab = () => !!document.querySelector(`#modal.on #pixst[data-px="${j.id}"]`);
    vigiaPix(j.id, async st => {
      if (st === 'pago') { await puxar(); if (extra && extra.mesa && window.PCContas && ui.view === 'cliente') PCContas.guarda({ id: 'pa' + j.id, mesa: extra.mesa, valor, em: Date.now(), quem: extra.quem || '' }); if (ab()) pixPago(valor, ref, extra || {}, 0, 'pa' + j.id); return; }
      if (ab()) { const e = document.getElementById('pixst'); e.className = 'aviso'; e.textContent = 'Este código venceu. Feche e gere outro. Se você já pagou, avise a loja.'; }
    }, ab);
  }
  const copiaBt = cod => { const bt = document.getElementById('pixcp'); if (bt) bt.onclick = () => { const ok = () => { bt.textContent = 'Código copiado. Abra o app do banco'; }; navigator.clipboard ? navigator.clipboard.writeText(cod).then(ok, () => copiaMao(bt, cod)) : copiaMao(bt, cod); }; };
  // venda no balcão: o QR aparece no caixa e a venda termina sozinha quando o dinheiro cai
  async function pixBalcao(valor, el, caiu, manual) {
    el.innerHTML = '<p class="px-e" role="status"><i aria-hidden="true"></i><span>Gerando o código</span></p>'; let j; try { j = await mandaJ('api/pix', { balcao: 1, valor }); } catch (e) { j = {}; }
    if (!j.ok) { toast('O Pix automático não respondeu. Confira no banco desta vez.'); return manual(); }
    const h = `<div class="qr" style="margin:12px auto">${qrSVG(j.cod)}</div><p class="px-e" role="status"><i aria-hidden="true"></i><span>${brl(j.valor)}. A venda conclui sozinha</span></p>`; if (el.isConnected) el.innerHTML = h;
    vigiaPix(j.id, st => st === 'pago' ? caiu(j.valor) : el.isConnected && (el.innerHTML = '<div class="aviso">O código venceu. Mostre outro QR.</div>'));
  }
  const pixPara = () => { olho = null; };
  function cardPix() {
    if (PCL.local) return ''; const on = S.loja.pixAuto;
    return `<h3 style="margin-top:18px">Pix que confirma sozinho</h3>${on ? '<p class="okbox">Ligado. O cliente paga e a conta baixa na hora, sem ninguém conferir no banco.</p><p class="mut small">O dinheiro cai na sua conta do Mercado Pago, que desconta a taxa dele em cada Pix. Se ele não responder, o sistema volta para a chave Pix aí de cima.</p><button class="btn" id="mpX" onclick="PCNuvem.pixDesliga(this)">Desligar</button>'
      : `<p class="mut small">Acaba o comprovante falso: a conta só baixa quando o dinheiro cai. Precisa de conta no Mercado Pago, que cobra uma taxa por Pix (perto de 1%, confira na sua conta).</p><details class="small"><summary>Onde pego o código</summary><ol style="padding-left:20px;margin:8px 0"><li>Entre em <b>mercadopago.com.br/developers</b> com a conta da loja.</li><li>Abra <b>Suas integrações</b> e crie uma aplicação, com pagamentos online.</li><li>Em <b>Credenciais de produção</b>, copie o <b>Access Token</b>.</li></ol><p class="mut">Esse código dá acesso à conta. Cole só aqui, nunca mande por mensagem.</p></details><label class="f" for="mpT">Access Token do Mercado Pago</label><input id="mpT" type="password" autocomplete="off" spellcheck="false" placeholder="Começa com APP_USR"><button class="btn acc" id="mpL" style="margin-top:8px;min-height:48px" onclick="PCNuvem.pixLiga(this)">Ligar</button>`}<p id="mpR" class="small" role="status"></p>`;
  }
  async function pixLiga(b) { const i = document.getElementById('mpT'), r = document.getElementById('mpR'), t = i.value.trim(); if (!t) return i.focus(); b.disabled = true; r.textContent = 'Conferindo com o Mercado Pago'; let j; try { j = await mandaJ('api/pix/conta', { token: t }); } catch (e) { j = { erro: 'Sem internet. Tente de novo.' }; } i.value = ''; b.disabled = false; if (!j.ok) { r.textContent = j.erro || 'Não deu para ligar'; return; } await puxar(true); render(); toast('Pix automático ligado na conta ' + (j.nome || '')); }
  async function pixDesliga(b) { b.disabled = true; let j; try { j = await mandaJ('api/pix/conta', { sair: 1 }); } catch (e) { j = {}; } b.disabled = false; if (!j.ok) return toast('Não deu para desligar agora'); await puxar(true); render(); toast('Pix automático desligado'); }

  // o Pix mostrado só depois que o pedido chegou ao servidor
  const pix = (valor, ref, extra) => { const abre = () => PCPix.abre(valor, ref, extra); if (indo || sujo || falhas) depois.push(abre); else abre(); };

  /* cupom: quem confere é o servidor; aqui só entra o cupom que a pessoa digitou */
  let cupT = 0; const vistos = new Set();
  function cupom(cod) {
    if (eq || !cod || cod.length < 3 || vistos.has(cod)) return; clearTimeout(cupT);
    cupT = setTimeout(async () => { vistos.add(cod); try { const r = await fetch('api/cupom?c=' + encodeURIComponent(cod)), j = await r.json(); if (j.cupom) { S.cupons = [...(S.cupons || []).filter(c => c.cod !== cod), j.cupom]; } if (document.getElementById('dcup')) ckTot(); } catch (e) { vistos.delete(cod); } }, 450);
  }

  /* loja nova: começa com o cardápio de exemplo do ramo, sem gente nem senha de demonstração */
  function comeca(s) {
    const i = PCL.inicio; if (!i) return s;
    if (i.ramo === 'churrascaria') s.churrV = 2; else if (i.ramo && window.PCRamos && PCRamos.valido(i.ramo)) PCRamos.aplica(s, i.ramo);
    if (window.PCRamos && (!i.ramo || i.ramo === 'lanchonete')) { PCRamos.fotosLanch(s.produtos); if (window.PCMonte) s.produtos = [...PCMonte.exemplos(), ...s.produtos]; }
    Object.assign(s.loja, { nome: i.nome, respeitarHorario: true }); s.garcons = []; s.entregadores = []; s.cupons = []; s.reservas = []; s.assin = []; s.vendas = []; s.pedidos = []; s.clientes = {}; s.registro = []; s.donoPin = i.pin; delete s.donoH; delete s.demoMov; s.v2 = s.v3 = s.monteV = 1; if (s.loja.shows) s.loja.shows = [];
    if (i.ramo === 'bar') { s.loja.modulos.happy = false; s.produtos.forEach(p => { delete p.hh; }); }   // happy hour de exemplo não vale numa loja de verdade: o dono liga e põe o preço
    const M = i.marca; if (M) { s.loja.cor = M.cor; Object.assign(s.loja, M.loja || {}); s.marca = { img: { logo: M.logo } }; if (M.produtos) s.produtos = JSON.parse(JSON.stringify(M.produtos)); s.produtos.forEach(p => { if (M.nomes && M.nomes[p.id]) Object.assign(p, M.nomes[p.id]); }); }
    if (i.exemplo) { s.exemplo = 1; s.loja.respeitarHorario = false; s.garcons = [{ nome: 'Ana', pin: '1111' }, { nome: 'João', pin: '2222' }]; }   // loja de treino: exemplo.js enche a noite
    if (!i.exemplo) try { SS.setItem('pc_dono', '1'); } catch (e) { }   // quem acabou de criar a loja não digita o PIN de novo
    const d = i.dados; if (d) {   // o que o cliente respondeu na conversa da HR Smart
      const L = s.loja; if (d.endereco) L.endereco = d.endereco; if (d.cidade) L.cidade = d.cidade; if (d.whats) L.whats = d.whats; if (d.abre && d.fecha) { L.abre = d.abre; L.fecha = d.fecha; } if (d.folgas.length) L.folgas = d.folgas; if (d.taxa != null) L.taxa = d.taxa;
      if (d.mesas) { const usa = new Set(s.mesas.map(m => m.codigo)), cod = () => { let c; do c = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[b % 30]).join(''); while (usa.has(c)); usa.add(c); return c; }; s.mesas = [...Array.from({ length: d.mesas }, (_, n) => s.mesas.find(m => m.n === n + 1 && !m.teste) || { n: n + 1, codigo: cod(), status: 'livre', abertaEm: 0, garcom: '', serv: true }), ...s.mesas.filter(m => m.teste).map(m => ({ ...m, n: d.mesas >= m.n ? 999 : m.n }))]; }
      s.garcons = d.equipe.map(e => ({ nome: e.nome, pin: e.pin })); if (d.itens.length) s.produtos = PCRamos.deLista(d.itens, s.setores, s.produtos); if (d.logo && !M) s.marca = { ...(s.marca || {}), img: { ...((s.marca || {}).img || {}), logo: d.logo } };
    }
    return s;
  }

  /* aparelhos ligados (só no aparelho do dono) */
  const QDO = t => { const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'agora' : m < 60 ? 'há ' + m + ' min' : m < 1440 ? 'há ' + Math.round(m / 60) + ' h' : new Date(t).toLocaleDateString('pt-BR'); };
  async function aparelhos() {
    const r = await fetch('api/equipe'); if (!r.ok) return toast('Abra no aparelho do dono'); const j = await r.json();
    modal(`<h3>Aparelhos ligados</h3><p class="mut small">Perdeu um celular ou alguém saiu da equipe? Desconecte aqui.</p>${j.sessoes.map(s => `<div class="row sp" style="padding:10px 0;border-bottom:1px solid var(--line,rgba(128,128,128,.25))"><span><b>${esc(s.nome)}</b><br><small class="mut">${s.papel === 'dono' ? 'Dono' : s.papel === 'hr' ? 'Só ajustes, sem ver vendas nem clientes' : 'Equipe'} · usado ${QDO(s.visto)}</small></span>${s.este ? '<span class="mut small">este aparelho</span>' : `<button class="btn" data-tira="${s.id}">Desconectar</button>`}</div>`).join('')}<button class="btn" id="novaCh" style="width:100%;margin-top:14px">Trocar os links da equipe</button><p class="mut small">Os links e QR antigos param de ligar aparelhos novos. Quem já está ligado continua.</p>`);
    document.querySelectorAll('[data-tira]').forEach(b => b.onclick = async () => { b.disabled = true; await fetch('api/equipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tira: b.dataset.tira }) }); aparelhos(); });
    document.getElementById('novaCh').onclick = async () => { const x = await (await fetch('api/equipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"trocar":1}' })).json(); PCL.linkEquipe = x.linkEquipe; closeModal(); render(); toast('Links trocados'); };
  }

  // quem abriu a demonstração neste mesmo endereço ainda tem a cópia dela guardada: sai de cena
  function tiraDemo() {
    if (!navigator.serviceWorker) return;
    navigator.serviceWorker.getRegistration('./').then(r => { const w = r && (r.active || r.waiting || r.installing); if (w && /\/sw\.js$/.test(new URL(w.scriptURL).pathname)) return r.unregister().then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith('pedidocerto-')).map(k => caches.delete(k)))); }).catch(() => { });
  }
  function inicia() {
    if (!PCL.local) tiraDemo();
    if (temCofre) navigator.serviceWorker.register('equipe-sw.js').then(() => { cofre(); if (!PCL.semNet) setTimeout(guardaPecas, 5000); }).catch(() => { });
    if (PCL.semNet) aviso(SEMNET);
    liga();
    if (avisoLigado()) ligaAviso(); // renova a inscrição
    if (!PCL.estado) { if (eq) enviar(); return; }
    // ficou algo sem enviar da última vez (sem internet e a página fechou)
    try {
      const g = JSON.parse(localStorage.getItem(GUARDA) || 'null');
      if (g && Date.now() - g.em < (eq ? 240 : 1) * 36e5 && (g.dif || g.base)) {
        if (g.pend && eq && !vazio(g.pend.dif)) {   // o que saiu sem resposta vai primeiro, igual; o resto entra por cima
          const p = g.pend, meu = juntaDif(base, copia(p.dif), baseDaVolta(p.dif, p.volta), M3(), livre).S; S = copia(meu); pend = { corpo: { base: p.base, p: 2, dif: p.dif, volta: p.volta, id: p.id }, meu: copia(meu) };
          if (!vazio(g.dif)) S = juntaDif(S, copia(g.dif), baseDaVolta(g.dif, g.volta), M3(), livre).S; render(); enviar(); return;
        }
        const d = g.dif || dif(g.base ? JSON.parse(g.base) : {}, g.S), vo = g.volta || dif(g.S, JSON.parse(g.base));
        if (d.m.pedidos && d.m.pedidos.s) d.m.pedidos.s = d.m.pedidos.s.filter(p => { const x = S.pedidos.find(y => y.ido === p.id && y.cli); if (x) trocou([{ de: p.id, para: x.id }]); return !x; });   // já tinha chegado, com outro número
        if (!vazio(d)) { S = porCima(base, d, baseDaVolta(d, vo)); render(); enviar(); }
      }
      else if (g) limpa();
    } catch (e) { limpa(); }
  }
  /* aviso com a tela fechada, neste aparelho */
  const DA = 'pcn_av_' + PCL.loja, podeAviso = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const avisoLigado = () => { try { return Notification.permission === 'granted' && localStorage.getItem(DA) === '1'; } catch (e) { return false; } };
  async function ligaAviso(b) {
    if (!podeAviso) return modal('<h3>Avisos neste celular</h3><p>No iPhone, primeiro toque em Compartilhar e em Adicionar à Tela de Início. Abra pelo ícone e ligue o aviso por lá.</p><button class="btn acc" style="width:100%" onclick="closeModal()">Entendi</button>');
    if (b) b.disabled = true;
    try {
      const jaTem = avisoLigado();
      if (jaTem && b) { const r = await navigator.serviceWorker.getRegistration('./'), s = r && await r.pushManager.getSubscription(); if (s) { await fetch('api/aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sair: s.endpoint }) }); await s.unsubscribe(); } localStorage.removeItem(DA); render(); return toast('Avisos desligados'); }
      if (await Notification.requestPermission() !== 'granted') { toast('O celular bloqueou os avisos. Libere nas configurações do navegador.'); return; }
      await navigator.serviceWorker.register(eq ? 'equipe-sw.js' : 'aviso-sw.js'); const r = await navigator.serviceWorker.ready, k = (await (await fetch('api/aviso')).json()).chave, bin = Uint8Array.from(atob(k.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bin }), x = await fetch('api/aviso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub: s, ...(eq && localStorage.getItem('pcn_av_dono_' + PCL.loja) === '1' ? { dono: 1 } : {}), ...(eq && ui.gar.user ? { quem: ui.gar.user, pausa: sessionStorage.getItem('pc_at_pausa') === '1' } : {}) }) });
      if (!x.ok) throw Error((await x.json()).erro); localStorage.setItem(DA, '1'); if (b) { render(); toast('Avisos ligados neste aparelho'); }
    } catch (e) { if (b) toast('Não deu para ligar os avisos neste navegador'); } finally { if (b) b.disabled = false; }
  }
  const botaoAviso = t => { if (PCL.local) return ''; const on = avisoLigado(); return `<button class="btn av-bt noprint" aria-pressed="${on}" onclick="PCNuvem.ligaAviso(this)">${on ? 'Avisos ligados' : t || 'Avisar com a tela fechada'}</button>`; };

  /* noites que já saíram da memória (casa cheia): busca no arquivo da loja só quando um relatório pede */
  const arq = {}, chA = x => x.id + '@' + x.em;
  function antigas(k, de, ate) {
    const c = S.arq && S.arq[k]; if (!eq || !c || de >= c) return []; let a = arq[k]; if (!a || a.c !== c) a = arq[k] = { c, de: c, l: [] };
    if (de < a.de && !a.vai && !(a.erro > Date.now())) busca(k, a, de);
    const tem = new Set(S[k].filter(x => x.em < c).map(chA)), fora = k === 'vendas' ? new Set((S.canceladas || []).map(chA)) : tem; return a.l.filter(x => x.em >= de && x.em < ate && !tem.has(chA(x)) && !fora.has(chA(x)));
  }
  async function busca(k, a, de) {
    a.vai = 1; de = Math.max(de, Date.now() - 400 * 864e5); mostraArq();
    try { let q = { de, i: '' }, l = []; for (;;) { const r = await fetch(`api/velho?k=${k}&de=${q.de}&i=${encodeURIComponent(q.i)}&ate=${a.de}`); if (!r.ok) throw Error(r.status); const j = await r.json(); for (const x of j.l) l.push(x); if (!j.mais) break; q = j.mais; } a.l = l.concat(a.l); a.de = de; a.erro = 0; }
    catch (e) { a.erro = Date.now() + 15000; setTimeout(() => render(), 15500); }
    a.vai = 0; mostraArq(); render();
  }
  const faltam = (k, de) => { const c = S.arq && S.arq[k], a = arq[k]; if (!eq || !c || de >= c) return ''; de = Math.max(de, Date.now() - 400 * 864e5); if (a && a.c === c && a.de <= de + 6e4) return ''; return a && a.erro > Date.now() ? 'Sem internet para buscar as noites anteriores. Os números abaixo ainda não estão completos.' : 'Buscando as noites anteriores…'; };
  function mostraArq() { const on = Object.values(arq).some(a => a.vai); let e = document.getElementById('pcarq'); if (!e) { if (!on) return; e = document.createElement('div'); e.id = 'pcarq'; e.className = 'noprint'; e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top));transform:translateX(-50%);z-index:999;background:var(--ink,#111);color:var(--bg,#fff);padding:10px 16px;border-radius:999px;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.25)'; e.textContent = 'Buscando as noites anteriores…'; document.body.appendChild(e); } e.style.display = on ? 'block' : 'none'; }

  window.PCNuvem = { antigas, faltam, ...(PCL.local ? {} : { pixAuto }), pixBalcao, pixPara, cardPix, pixLiga, pixDesliga, avisoLigado, ligaAviso, botaoAviso, enviar, inicia, pix, cupom, comeca, aparelhos, brcode, depois: f => { if (indo || sujo || falhas) depois.push(f); else f(); }, espera: () => indo || sujo || falhas > 0 };
})();
