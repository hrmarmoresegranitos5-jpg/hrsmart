/* Contas sem tela: ler a mensagem do cliente, desconto de queda e fatura proporcional da pausa. A tela é facil.js. Teste: node testes/provedor-conta.mjs */
(function (g) {
  'use strict';
  const DIA = 864e5, MES = 43200, cent = v => Math.round((v + 1e-9) * 100) / 100, sem = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), d0 = t => new Date(t).setHours(0, 0, 0, 0), dias = (a, b) => Math.round((d0(b) - d0(a)) / DIA);

  // ---------- desconto de queda (Anatel, RGC art. 66): mensalidade ÷ 43.200 minutos × minutos parados ----------
  const minutos = (a, b) => Math.max(0, Math.floor((b - a) / 6e4)), credito = (preco, min) => cent(Math.min(preco, preco / MES * min));
  // tira do período o que já foi contado em outro desconto do mesmo cliente
  function livre(a, b, ja) { let l = [[a, b]]; for (const [x, y] of ja) l = l.flatMap(([p, q]) => y <= p || x >= q ? [[p, q]] : [[p, x], [y, q]].filter(([m, n]) => n > m)); return l.reduce((s, [p, q]) => s + minutos(p, q), 0); }

  // ---------- pausa (Anatel, RGC art. 81): a fatura paga os 30 dias antes do vencimento; dia pausado não conta ----------
  // de = primeiro dia sem internet; ate = dia em que ela volta (esse já conta)
  function usados(venc, pausas) { const f = d0(venc), s = new Set(); for (const p of pausas) { const a = dias(f, p.de), b = dias(f, p.ate); for (let i = Math.max(-30, a); i < Math.min(0, b); i++) s.add(i); } return 30 - s.size; }
  const proporcional = (preco, venc, pausas) => { const u = usados(venc, pausas); return { v: u === 30 ? preco : cent(preco * u / 30), u }; };
  function podePausar({ hoje, de, ate, atrasada, ultima, dono }) {
    const n = dias(de, ate); if (!Number.isFinite(n)) return 'Escolha as duas datas.'; if (dias(hoje, de) < 0) return 'A pausa começa hoje ou depois.'; if (n < 30) return 'A pausa é de no mínimo 30 dias.'; if (n > 120) return 'A pausa é de no máximo 120 dias.'; if (atrasada) return 'Ele tem fatura vencida. Receba antes de pausar.';
    if (ultima && dias(ultima, de) < 365 && !dono) return 'Ele já pausou neste ano. Só o dono libera outra.'; return '';
  }

  // ---------- ler a mensagem que o cliente mandou ----------
  const RUA = /\b(rua|r\.|av\.?|avenida|travessa|trav\.?|tv\.?|pra[cç]a|p[cç]a\.?|povoado|s[ií]tio|fazenda|rodovia|alameda|beco|estrada|loteamento)\s+[^\n;]+/i, CPF = /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/, NAO = new Set('oi ola bom dia boa tarde noite quero internet plano instalar instalacao wifi mega megas gostaria contratar obrigado obrigada por favor meu minha nome endereco bairro rua telefone whatsapp cpf vencimento dados segue aqui sim ok certo casa'.split(' '));
  const titulo = s => s.trim().replace(/\s+/g, ' ').split(' ').map((p, i) => i && /^(da|de|do|das|dos|e)$/i.test(p) ? p.toLowerCase() : p[0].toUpperCase() + (p.length > 1 && p === p.toUpperCase() ? p.slice(1).toLowerCase() : p.slice(1))).join(' ');
  const fone = s => { let d = s.replace(/\D/g, ''); if (d.length > 11 && d.startsWith('55')) d = d.slice(2); if (d.length === 12 && d[0] === '0') d = d.slice(1); return (d.length === 10 || d.length === 11) && +d.slice(0, 2) > 10 ? `${d.slice(0, 2)} ${d.slice(2, -4)}-${d.slice(-4)}` : ''; };
  function mensagem(txt, { bairros = [], planos = [] } = {}) {
    const o = {}, ls = String(txt || '').slice(0, 3000).split(/\r?\n/).map(l => l.replace(/^\s*\[[^\]]{5,30}\]\s*[^:]{1,40}:\s*/, '').replace(/[*_~]/g, '').trim()).filter(Boolean), rot = {}, resto = [];
    const R = [['nome', /^(nome( completo)?|titular|cliente)$/], ['rua', /^(rua|endereco|end|rua e numero|logradouro|endereco completo)$/], ['num', /^(numero|n|no|casa|numero da casa)$/], ['bairro', /^(bairro|localidade|povoado)$/], ['tel', /^(whatsapp|whats|zap|telefone|tel|celular|cel|contato|fone|numero de telefone|numero do whatsapp|whatsapp com ddd)$/], ['plano', /^(plano|velocidade|megas?|internet)$/], ['dv', /^(vencimento|dia do vencimento|vence|melhor dia|dia|dia de pagamento|data de vencimento|vence todo dia)$/], ['cpf', /^(cpf|cnpj|cpf ou cnpj|documento)$/]];
    for (const l of ls) { const m = /^\s*(?:\d+\s*[).-]\s*)?([^:]{1,28}?)\s*:\s*(.*)$/.exec(l), k = m && R.find(q => q[1].test(sem(m[1]).replace(/[^a-z ]/g, '').trim())); if (k) { if (m[2].trim()) rot[k[0]] = m[2].trim(); } else resto.push(l); }
    let t = resto.join('\n'); if (rot.cpf || CPF.test(t.replace(/\b\(?\d{2}\)?\s?9?\s?\d{4}-?\d{4}\b/g, ' '))) o.cpf = 1;
    const tm = rot.tel || (/(?:\+?55\s*)?\(?\d{2}\)?[\s.-]*9?[\s.]?\d{4}[\s.-]?\d{4}(?!\d)/g, [...t.replace(/\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g, ' ').matchAll(/(?:\+?55\s*)?\(?\b\d{2}\)?[\s.-]*9?[\s.]?\d{4}[\s.-]?\d{4}(?!\d)/g)].map(q => q[0]).find(fone)); if (tm && fone(tm)) { o.tel = fone(tm); t = t.replace(tm, ' '); }
    const ma = /(\d{2,4})\s*(?:mb(?:ps)?|megas?|giga)\b/i.exec(rot.plano || t) || (rot.plano && /(\d{2,4})/.exec(rot.plano)); if (ma) { const p = planos.filter(p => !p.velho && p.mega === +ma[1]); if (p.length === 1) o.plano = p[0].id; else o.semPlano = +ma[1]; t = t.replace(ma[0], ' '); }
    const dv = /\d{1,2}/.exec(rot.dv || '') || /(?:venc\w*|pagar|pagamento)[^\d\n]{0,18}(\d{1,2})\b/i.exec(t) || /\btodo dia (\d{1,2})\b/i.exec(t); if (dv) { const n = +(dv[1] ?? dv[0]); if (n >= 1 && n <= 28) o.dv = n; t = t.replace(dv[0], ' '); }
    const acha = s => bairros.filter(b => new RegExp('(^|[^a-z0-9])' + sem(b).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])').test(sem(s))).sort((a, b) => b.length - a.length)[0]; const b = acha(rot.bairro || '') || acha(t) || acha(rot.rua || ''); if (b) o.bairro = b; else if (rot.bairro) o.semBairro = rot.bairro.slice(0, 40);
    let r = rot.rua || RUA.exec(t)?.[0] || ''; if (r) { if (!rot.rua) t = t.replace(r, ' '); if (b) { const i = sem(r).lastIndexOf(sem(b)); if (i > 4 && /[,\-.;]\s*(bairro\s*)?$|bairro\s*$/i.test(r.slice(0, i))) r = r.slice(0, i).replace(/[\s,\-.;]*(bairro\s*)?$/i, ''); } if (rot.num && !new RegExp('\\b' + rot.num.replace(/\W/g, '') + '\\b').test(r)) r += ', ' + rot.num; o.rua = r.replace(/\s+/g, ' ').replace(/[\s,;.\-]+$/, '').slice(0, 90); o.rua = o.rua[0].toUpperCase() + o.rua.slice(1); }
    const so = s => /^[\p{L}' ]{5,60}$/u.test(s) && s.trim().split(/\s+/).length >= 2 && s.trim().split(/\s+/).length <= 7, li = rot.nome || (/(?:meu nome (?:é|e)|me chamo|aqui (?:é|e) [oa]?|sou [oa]?)\s+([\p{L}' ]{3,60})/iu.exec(t)?.[1] || '').split(/\s+(?:e|moro|quero|gostaria)\s/i)[0] || t.split(/[\n,;]/).map(s => s.trim()).find(s => so(s) && !s.split(/\s+/).some(p => NAO.has(sem(p))) && sem(s) !== sem(b || '')) || ''; if (li.trim()) o.nome = titulo(li).slice(0, 60);
    return o;
  }

  // ---------- mensagens prontas: {nome}, {valor}... o que faltar some junto com a linha ----------
  const preenche = (tx, m) => String(tx).split('\n').filter(l => !(l.match(/\{(\w+)\}/g) || []).some(k => { const n = k.slice(1, -1); return n in m && !m[n]; })).join('\n').replace(/\{(\w+)\}/g, (k, n) => n in m ? m[n] : k).replace(/\n{3,}/g, '\n\n').trim();
  g.CONTA = { minutos, credito, livre, usados, proporcional, podePausar, mensagem, preenche, fone, dias };
})(typeof window === 'undefined' ? globalThis : window);
