/* Lê o extrato do banco (OFX ou CSV) e acha de quem é cada dinheiro. Só contas e texto, sem tela: a tela é chegou.js. Teste: node testes/provedor-extrato.mjs
   Nunca decide sozinho com base em valor: dois clientes podem pagar o mesmo preço. */
(function (g) {
  'use strict';
  const DIA = 864e5, sem = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), cent = v => Math.round(v * 100) / 100;
  const PARA = new Set('pix recebido recebida recebidos recebimento receb rec transferencia transf enviado enviada pelo pela via credito cred qr qrcode code dinamico estatico cp cpf cnpj remetente ted doc tef autoatendimento cob cobranca chave valor conta banco agencia ag cc pagamento pagto origem deposito'.split(' ')), LIGA = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'por']);
  const NAO = /rendimento|saldo|resgate|estorno|aplicac|cashback|tarifa|emprestimo|devolucao|devolvid|antecipacao/;
  const num = s => { let t = String(s ?? '').replace(/[^\d.,-]/g, ''); const n = /-/.test(t) ? -1 : 1; t = t.replace(/-/g, ''); const p = t.lastIndexOf('.'), v = t.lastIndexOf(','); if (p >= 0 && v >= 0) t = p > v ? t.replace(/,/g, '') : t.replace(/\./g, '').replace(',', '.'); else if (v >= 0) t = t.replace(/,(?=.*,)/g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return t && Number.isFinite(+t) ? cent(+t * n) : NaN; };
  // o nome de quem pagou, sem CPF, número de conta nem as palavras do banco
  function quem(tx) {
    let t = String(tx ?? ''); const p = t.split(/\s+-\s+/); if (p.length >= 3 && /pix|transf/i.test(sem(p[0]))) t = p[1]; const l = t.split(/[^\p{L}']+/u).filter(q => q.length > 1 || sem(q) === 'e').filter(q => !PARA.has(sem(q)));
    while (l.length && LIGA.has(sem(l[0]))) l.shift(); while (l.length && LIGA.has(sem(l[l.length - 1]))) l.pop(); return l.map(q => LIGA.has(sem(q)) ? q.toLowerCase() : q[0].toUpperCase() + q.slice(1).toLowerCase()).join(' ').slice(0, 60);
  }
  const marca = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  const dataOFX = s => { const m = /^(\d{4})(\d\d)(\d\d)(?:(\d\d)(\d\d))?/.exec(String(s || '').trim()); if (!m) return null; const h = m[4] && !(['00', '12'].includes(m[4]) && m[5] === '00') ? [+m[4], +m[5]] : null; return { t: +new Date(+m[1], m[2] - 1, +m[3], ...(h || [12, 0])), h: h ? 1 : 0 }; };
  const dataBR = s => { let m = /(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?:\D+(\d{1,2}):(\d{2}))?/.exec(s), d; if (/^\s*\d{4}-/.test(s)) { m = /(\d{4})-(\d\d)-(\d\d)(?:\D+(\d{1,2}):(\d{2}))?/.exec(s); d = m && [+m[1], m[2] - 1, +m[3]]; } else d = m && [+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]]; if (!d || d[1] < 0 || d[1] > 11 || d[2] < 1 || d[2] > 31) return null; return { t: +new Date(...d, ...(m[4] ? [+m[4], +m[5]] : [12, 0])), h: m[4] ? 1 : 0 }; };
  function csv(txt) {
    const ls = txt.split(/\r?\n/).filter(l => l.trim()), sep = [';', '\t', ','].map(s => [s, ls.slice(0, 30).reduce((n, l) => n + l.split(s).length - 1, 0)]).sort((a, b) => b[1] - a[1])[0][0];
    const corta = l => { const o = []; let q = 0, c = ''; for (let i = 0; i < l.length; i++) { const k = l[i]; if (k === '"') { if (q && l[i + 1] === '"') { c += '"'; i++; } else q = !q; } else if (k === sep && !q) { o.push(c); c = ''; } else c += k; } o.push(c); return o.map(v => v.trim()); };
    const T = ls.map(corta), h = T.findIndex(r => r.some(c => /^data/.test(sem(c))) && r.some(c => /^(valor|credito|entrada|quantia)/.test(sem(c)))); if (h < 0) return null;
    const H = T[h].map(sem), d = H.findIndex(c => /^data/.test(c)), v = H.findIndex(c => /^(credito|entrada)/.test(c)), val = v >= 0 ? v : H.findIndex(c => /^(valor|quantia)/.test(c)), id = H.findIndex(c => /^(identificador|id$|id da|documento|codigo)/.test(c)), tx = H.map((c, i) => /descri|histor|detalhe|titulo|nome|origem|^tipo|lancamento/.test(c) && i !== d ? i : -1).filter(i => i >= 0);
    return T.slice(h + 1).map(r => ({ d: dataBR(r[d] || ''), v: num(r[val]), tx: tx.map(i => r[i]).filter(Boolean).join(' '), fit: id >= 0 ? r[id] : '' }));
  }
  const ofx = txt => txt.split(/<STMTTRN>/i).slice(1).map(b => { b = b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0]; const c = k => (new RegExp('<' + k + '>([^<\\r\\n]*)', 'i').exec(b)?.[1] || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim(); return { d: dataOFX(c('DTPOSTED')), v: num(c('TRNAMT')), tx: [c('NAME'), c('MEMO')].filter((q, i, a) => q && a.indexOf(q) === i).join(' '), fit: c('FITID') }; });
  // devolve só o que entrou, dos últimos 90 dias. O id sai do próprio lançamento: trazer o mesmo arquivo de novo não repete
  function le(txt, agora = Date.now()) {
    const l = /<STMTTRN>/i.test(txt) ? ofx(txt) : /<OFX>/i.test(txt) ? [] : csv(txt); if (!l) return null; const vi = {}, o = []; let fora = 0, velho = 0;
    for (const q of l.slice(0, 8000)) { if (!q.d || !(q.v > 0)) continue; if (NAO.test(sem(q.tx))) { fora++; continue; } if (q.d.t < agora - 90 * DIA || q.d.t > agora + DIA) { velho++; continue; } const k = [q.fit, new Date(q.d.t).toDateString(), q.v.toFixed(2), sem(q.tx)].join('|'), n = vi[k] = (vi[k] || 0) + 1; o.push({ id: 'x' + marca(k + '|' + n), t: Math.min(q.d.t, agora), h: q.d.h, v: q.v, nome: quem(q.tx) }); }
    return { l: o, fora, velho };
  }
  const decodifica = b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } };

  // ---------- de quem é ----------
  const jp = new Map(), pal = n => { n = String(n ?? ''); let r = jp.get(n); if (!r) { r = sem(n).split(/[^a-z]+/).filter(q => q.length > 1 && !LIGA.has(q)); if (jp.size > 20000) jp.clear(); jp.set(n, r); } return r; };
  // forte: primeiro nome igual e mais um sobrenome igual (o banco às vezes corta o último), ou alguém já disse que essa pessoa paga por ele
  const bate = (nome, c) => { const q = pal(nome); if (!q.length) return 0; if ((c.pag || []).includes(q.join(' '))) return 9; const t = pal(c.nome); let n = 0; q.forEach((p, i) => { if (t.includes(p) || (i === q.length - 1 && i && p.length >= 3 && t.some(w => w.startsWith(p)))) n++; }); return t[0] === q[0] ? n : 0; };
  const juro = (f, t, multa) => { const n = Math.round((new Date(t).setHours(0, 0, 0, 0) - f.venc) / DIA); return multa && n > 0 ? cent(f.valor * .02 + f.valor * .01 / 30 * n) : 0; };
  // que faturas dele somam esse valor: uma só (a mais antiga primeiro), ou todas as vencidas juntas; com ou sem multa
  function fecha(v, fs, t, multa) { const l = fs.slice().sort((a, b) => a.venc - b.venc), ok = s => Math.abs(s - v) < .011; for (const f of l) if (ok(f.valor) || ok(cent(f.valor + juro(f, t, multa)))) return [f]; for (let n = l.length; n > 1; n--) { const p = l.slice(0, n); if (ok(cent(p.reduce((s, f) => s + f.valor, 0))) || ok(cent(p.reduce((s, f) => s + f.valor + juro(f, t, multa), 0)))) return p; } return null; }
  function acha(ch, clientes, abertas, multa) {
    const l = []; for (const c of clientes) { if (c.apagado) continue; const fs = abertas.get(c.id) || [], b = bate(ch.nome, c), f = fs.length ? fecha(ch.v, fs, ch.t, multa) : null, diz = fs.some(q => q.diz && Math.abs(q.diz - ch.t) < 3 * DIA); if ((b >= 2 && fs.length) || f) l.push({ c, b, fs: f, diz: diz && f ? 1 : 0 }); }
    l.sort((a, b) => (b.b >= 2) - (a.b >= 2) || !!b.fs - !!a.fs || b.diz - a.diz || b.b - a.b || (a.fs?.[0].venc || 0) - (b.fs?.[0].venc || 0)); const fo = l.filter(q => q.b >= 2), cf = fo.filter(q => q.fs), av = l.filter(q => q.diz);
    return { l, certo: fo.length === 1 && cf.length === 1 ? cf[0] : null, talvez: fo.length === 1 && !cf.length ? fo[0] : !fo.length && av.length === 1 ? av[0] : null };
  }
  g.EXTRATO = { le, quem, num, decodifica, acha, bate, pal, fecha, juro };
})(typeof window === 'undefined' ? globalThis : window);
