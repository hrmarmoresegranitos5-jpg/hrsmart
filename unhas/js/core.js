// Base do sistema de unhas: datas, dinheiro, horários, preço, cartão, Pix, cor da logo e textos do WhatsApp
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace(/\s/g, '\u00a0');
export const num = v => { if (typeof v === 'number') return v; const s = String(v ?? '').trim().replace(/[^\d,.-]/g, ''); return +(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
export const cent = v => Math.round((v + Number.EPSILON) * 100) / 100;
export const plural = (n, um, muitos) => `${n} ${n === 1 ? um : muitos}`;
export const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

// ---------- datas (sempre no horário do aparelho, texto AAAA-MM-DD) ----------
const p2 = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const deYmd = s => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const hoje = () => ymd(new Date());
// Dia de um registro no horário daqui: "2026-12-29T01:00Z" é dia 28 na Bahia. Data já pronta (2026-12-28) passa direto. Nunca cortar a hora com slice(0, 10).
export const diaDe = s => !s ? '' : String(s).length > 10 ? ymd(new Date(s)) : String(s);
export const soma = (s, n) => { const d = deYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dias = (a, b) => Math.round((deYmd(b) - deYmd(a)) / 864e5);
export const DS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DL = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const dBr = s => s ? s.split('-').reverse().join('/') : '';
export const dCurta = s => { const d = deYmd(s); return `${DS[d.getDay()].toLowerCase()}, ${d.getDate()} ${MES[d.getMonth()]}`; };
export const dLonga = s => { const n = dias(hoje(), s), d = deYmd(s); return (n === 0 ? 'hoje, ' : n === 1 ? 'amanhã, ' : '') + `${DL[d.getDay()]}, ${d.getDate()} de ${MESL[d.getMonth()]}`; };
export const min = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
export const hm = m => `${p2(Math.floor(m / 60))}:${p2(m % 60)}`;
export const dur = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? p2(r) : ''}` : `${r} min`; };

// ---------- telefone ----------
export const telLimpo = t => { let d = String(t || '').replace(/\D/g, ''); if (d.length >= 12 && d.startsWith('55')) d = d.slice(2); return d; };
export const telOk = t => /^\d{10,11}$/.test(telLimpo(t));
export const telBr = t => { const d = telLimpo(t); return d.length === 11 ? `(${d.slice(0, 2)}) ${d[2]} ${d.slice(3, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : t || ''; };
export const wa = (t, msg) => `https://wa.me/55${telLimpo(t)}?text=${encodeURIComponent(msg)}`;

// ---------- horários: grade de 30 em 30 minutos ----------
export const PASSO = 30;
export const celulas = (hora, m) => Array.from({ length: Math.max(1, Math.ceil(m / PASSO)) }, (_, i) => hm(min(hora) + i * PASSO));
export const slotId = (data, hora) => `${data}_${hora}`;
export const slotsDe = (data, hora, m) => celulas(hora, m).map(h => slotId(data, h));
export const HORARIO_PADRAO = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(d => [d, { aberto: d >= 1 && d <= 6, ini: '08:00', fim: d === 6 ? '12:00' : '18:00', pausa: d !== 6, pIni: '12:00', pFim: '14:00' }]));
export const diaCfg = (loja, data) => (loja.horarios || HORARIO_PADRAO)[deYmd(data).getDay()] || { aberto: false };
// feriados nacionais (os da cidade ela fecha em Fechar horário)
export function feriado(d) {
  const [a, m, x] = d.split('-').map(Number), f = { '01-01': 'Ano-Novo', '04-21': 'Tiradentes', '05-01': 'Dia do Trabalho', '09-07': 'Independência', '10-12': 'Nossa Senhora Aparecida', '11-02': 'Finados', '11-15': 'Proclamação da República', '11-20': 'Consciência Negra', '12-25': 'Natal' }[d.slice(5)]; if (f) return f;
  const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, pm = 3 + Math.floor((l + 40) / 44), pascoa = `${a}-${String(pm).padStart(2, '0')}-${String(l + 28 - 31 * Math.floor(pm / 4)).padStart(2, '0')}`;
  return { [soma(pascoa, -48)]: 'Segunda de Carnaval', [soma(pascoa, -47)]: 'Carnaval', [soma(pascoa, -2)]: 'Sexta-feira Santa', [soma(pascoa, 60)]: 'Corpus Christi' }[d] || '';
}
// ocupados: Set com as horas ('HH:MM') já tomadas nesse dia
export function livres(loja, data, minutos, ocupados, { antecedenciaH = 0, agora = new Date() } = {}) {
  const c = diaCfg(loja, data); if (!c.aberto || !minutos) return [];
  const limite = agora.getTime() + antecedenciaH * 36e5, out = [], folga = +loja.online?.intervalo || 0; // folga: tempo para limpar e preparar entre uma cliente e outra
  for (let t = min(c.ini); t + minutos <= min(c.fim); t += PASSO) {
    if (c.pausa && t < min(c.pFim) && t + minutos > min(c.pIni)) continue;
    const quando = deYmd(data); quando.setHours(0, t, 0, 0); if (quando.getTime() < limite) continue;
    if (celulas(hm(t), minutos).some(h => ocupados.has(h)) || (folga && (ocupados.has(hm(t - PASSO)) || ocupados.has(hm(t + Math.ceil(minutos / PASSO) * PASSO))))) continue;
    out.push(hm(t));
  }
  // horário avulso: fora do expediente ou na pausa, só em dia aberto. x.dias = toda semana; x.data = só naquele dia
  for (const x of loja.avulsos || []) { const t = min(x.h), q = deYmd(data); if (!(x.data ? x.data === data : x.dias?.includes(q.getDay())) || out.includes(x.h) || t + minutos > 1440) continue; q.setHours(0, t, 0, 0); if (q.getTime() >= limite && !celulas(x.h, minutos).some(h => ocupados.has(h))) out.push(x.h); }
  return out.sort();
}

// ---------- preço e tempo: sempre calculados pela tabela de serviços, nunca pelo que veio da internet ----------
export function calcula(ids, arte, servicos, loja) {
  const itens = ids.map(id => servicos.find(s => s.id === id)).filter(Boolean).map(s => ({ id: s.id, nome: s.nome, preco: +s.preco || 0, min: +s.min || 30, retorno: +s.retorno || 0 }));
  const n = Math.max(0, Math.min(10, +arte || 0)), a = loja.arte || {};
  return { itens, arte: n, valor: cent(itens.reduce((t, i) => t + i.preco, 0) + n * (+a.preco || 0)), min: itens.reduce((t, i) => t + i.min, 0) + n * (+a.min || 0) };
}
// Catálogo: cada foto com preço vira um "modelo" que pode ser marcado. O tempo e a volta vêm do serviço ligado a ela (g.sv). Código: cat_<foto>
// Promoção da foto: g.promo (preço menor) até g.promoAte. 'dia' é o dia do pedido, para o preço prometido valer mesmo se ela confirmar depois
export const emPromo = (g, dia = hoje()) => +g.promo > 0 && +g.promo < +g.preco && (!g.promoAte || g.promoAte >= dia);
export function doCatalogo(gal, servicos, dia = hoje()) {
  const at = servicos.filter(s => s.ativo !== false).sort((a, b) => a.ordem - b.ordem);
  return gal.filter(g => +g.preco > 0).sort((a, b) => a.ordem - b.ordem).map(g => { const s = at.find(x => x.id === g.sv) || (g.sv ? null : at[0]); return s && { id: 'cat_' + g.id, nome: g.legenda || s.nome, preco: emPromo(g, dia) ? +g.promo : +g.preco, ...(emPromo(g, dia) ? { de: +g.preco, ate: g.promoAte || '' } : {}), min: s.min, retorno: s.retorno, grupo: s.grupo, ordem: g.ordem, sv: s.id, img: g.img, desc: g.desc || '', nf: +g.nf || 0, online: s.online !== false || !(s.preco > 0) }; }).filter(Boolean);
}
// Escolher um modelo troca o serviço comum (e outro modelo) do mesmo tipo, para não somar duas vezes
export const escolhe = (ids, id, todos) => { const b = x => { const s = todos.find(y => y.id === x); return s?.sv || x; }; const p = x => { const k = b(x), s = todos.find(y => y.id === k); return [k, ...(s?.de || [])]; }; return ids.includes(id) ? ids.filter(x => x !== id) : [...ids.filter(x => !p(x).some(k => p(id).includes(k))), id]; }; // combo tira os serviços que já estão dentro dele
export function sinalDe(loja, valor) {
  const o = loja.online || {}; if (!o.sinal || o.sinal === 'nao' || !(+o.sinalValor > 0)) return 0;
  return cent(Math.min(valor, o.sinal === 'pct' ? valor * o.sinalValor / 100 : +o.sinalValor));
}

// ---------- crédito parcelado (Padrão HR 1b): até o "sem juros" a loja paga a taxa; acima, a cliente paga ----------
export function cartao(preco, n, cfg = {}) {
  const taxa = (+(cfg.taxas || {})[n] || 0) / 100, sem = n <= (+cfg.semJuros || 1);
  const bruto = sem ? preco : preco * (1 + (+cfg.margem || 0) / 100) / (1 - taxa);
  const parcela = sem ? cent(preco / n) : Math.ceil(cent(bruto / n * 100 * 1e4) / 1e4 - 1e-6) / 100;
  const total = sem ? cent(preco) : cent(parcela * n);
  return { n, sem, parcela, total, acrescimo: cent(total - preco), taxa: cent(total * taxa), liquido: cent(total - total * taxa) };
}

// ---------- Pix copia e cola (BR Code) ----------
const tlv = (id, v) => id + p2(v.length) + v;
const semAc = (s, n) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 .\-]/g, '').toUpperCase().trim().slice(0, n);
function crc(s) { let c = 0xFFFF; for (const b of new TextEncoder().encode(s)) { c ^= b << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
export function pix({ chave, tipo, nome, cidade, valor, txid }) {
  const d = String(chave || '').replace(/\D/g, ''), k = tipo === 'celular' ? '+55' + telLimpo(chave) : tipo === 'cpf' || tipo === 'cnpj' ? d : String(chave || '').trim().toLowerCase();
  const p = tlv('00', '01') + tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', k)) + tlv('52', '0000') + tlv('53', '986') + (valor > 0 ? tlv('54', cent(valor).toFixed(2)) : '') + tlv('58', 'BR')
    + tlv('59', semAc(nome, 25) || 'ESTUDIO') + tlv('60', semAc(cidade, 15) || 'BRASIL') + tlv('62', tlv('05', String(txid || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 25) || '***')) + '6304';
  return p + crc(p);
}

// ---------- cor da marca ----------
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const luz = c => { const f = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
export const contraste = (a, b) => { const [x, y] = [luz(rgb(a)), luz(rgb(b))].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const ate = (cor, fundo, alvo, k) => { let c = rgb(cor), i = 0; while (contraste(hex(c), fundo) < alvo && i++ < 60) c = k < 0 ? (c[0] >= c[1] && c[1] > c[2] ? [c[0] * .965, c[1] * .945, c[2] * .92] : c.map(v => v * .95)) /* dourado escurece para bronze, não para oliva */ : c.map(v => v + (255 - v) * .06); return hex(c); };
export function aplicaCor(cor, amb) { // cor = destaque (cartões e botões da marca) · amb = ambiente (fundo); sem amb, a mesma cor nos dois
  const c = /^#[0-9a-f]{6}$/i.test(cor || '') ? cor : '#a978c4', r = document.documentElement.style;
  r.setProperty('--marca-original', /^#[0-9a-f]{6}$/i.test(amb || '') ? amb : c); r.setProperty('--marca-claro', ate(c, '#ffffff', 6, -1)); r.setProperty('--marca-escuro', ate(c, '#1b1b1c', 7.2, 1)); barra();
}
// a barra do celular (hora e bateria) fica da cor do alto da tela, no claro e no escuro
let vigiaTema = 0;
export function barra() {
  if (!document.body) return; clearTimeout(barra.t); barra.t = setTimeout(() => { const e = document.createElement('i'); e.style.cssText = 'position:fixed;visibility:hidden;background:var(--base,var(--fundo))'; document.body.append(e); const c = document.createElement('canvas').getContext('2d'); c.fillStyle = getComputedStyle(e).backgroundColor; c.fillRect(0, 0, 1, 1); const f = document.getElementById('folha'); if (f && !f.hidden) { c.fillStyle = getComputedStyle(f).backgroundColor; c.fillRect(0, 0, 1, 1); } e.remove(); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; if (a > 200) document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = `rgb(${r},${g},${b})`); }, 60);
  if (!vigiaTema) { vigiaTema = 1; matchMedia('(prefers-color-scheme: dark)').addEventListener('change', barra); }
}
// fundo: 'vidro' (padrão), 'logo' (vidro com a logo atrás) ou 'liso'
// dourado: a dona liga em Ajustes; a Ellen já começa ligada porque a logo dela é em ouro
export const temOuro = l => typeof l.ouro === 'boolean' ? l.ouro : l.instagram === 'ellen_nail_designers';
export function aplicaVisual(l) { aplicaCor(l.cor, l.amb); const h = document.documentElement; h.classList.toggle('ouro', temOuro(l)); h.classList.toggle('nome-classico', l.letra === 'classica'); const f = l.fundo || 'vidro'; h.classList.toggle('vidro', f !== 'liso'); h.style.setProperty('--op', 100 - ([30, 50, 70].includes(+l.transp) ? +l.transp : 50) + '%'); h.classList.toggle('vd-logo', f === 'logo' && !!l.logo); h.style.setProperty('--vd-logo', /^data:image\/|^https:/.test(l.logo || '') ? `url("${l.logo.replace(/["\\\n]/g, '')}")` : 'none'); try { localStorage.setItem('unhas_fundo', f); } catch { } }
// tira da logo até 5 cores que servem de cor da marca (ignora branco, preto e cinza)
export async function coresDaLogo(src) {
  const im = new Image(); im.src = src; await im.decode();
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data, g = {};
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue; const [r, v, b] = [d[i], d[i + 1], d[i + 2]], mx = Math.max(r, v, b), mn = Math.min(r, v, b), s = mx ? (mx - mn) / mx : 0;
    if (s < .2 || mx < 45) continue; const h = mx === r ? ((v - b) / (mx - mn) + 6) % 6 : mx === v ? (b - r) / (mx - mn) + 2 : (r - v) / (mx - mn) + 4;
    const k = Math.round(h * 4) + '_' + Math.round(mx / 64); (g[k] = g[k] || { n: 0, r: 0, v: 0, b: 0 }); g[k].n++; g[k].r += r; g[k].v += v; g[k].b += b;
  }
  const l = Object.values(g).sort((a, b) => b.n - a.n).map(q => hex([q.r / q.n, q.v / q.n, q.b / q.n])), out = [];
  for (const h of l) { if (out.every(o => rgb(o).reduce((t, v, i) => t + Math.abs(v - rgb(h)[i]), 0) > 60)) out.push(h); if (out.length === 5) break; }
  return out;
}
// paletas prontas tiradas da logo: destaque + ambiente. O contraste dos textos é garantido depois, em aplicaCor
export async function paletasDaLogo(src) {
  const im = new Image(); im.src = src; await im.decode();
  const n = 96, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data, g = {}; let tot = 0;
  for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; tot++; const k = [0, 1, 2].map(j => d[i + j] >> 5).join(), q = g[k] = g[k] || { n: 0, s: [0, 0, 0] }; q.n++; [0, 1, 2].forEach(j => q.s[j] += d[i + j]); }
  const l = Object.values(g).filter(q => q.n > tot * .003).map(q => { const v = q.s.map(t => t / q.n), mx = Math.max(...v), mn = Math.min(...v); return { v, n: q.n, h: hex(v), sat: mx ? (mx - mn) / mx : 0, mx, cr: mx - mn }; }).sort((a, b) => b.n - a.n);
  if (!l.length) return [];
  const vivas = l.filter(q => q.cr > 38 && q.mx > 60); // dourado, roxo, vermelho... o que tem cor de verdade
  const viva = [...vivas].sort((a, b) => b.cr * Math.sqrt(b.n) * (b.mx > 235 ? .5 : 1) - a.cr * Math.sqrt(a.n) * (a.mx > 235 ? .5 : 1))[0];
  const fundo = l[0].mx > 40 && !(l[0].mx > 228 && l[0].sat < .08) ? l[0] : null, dest = viva || fundo; if (!dest) return [];
  const mistura = (a, b, p) => hex(a.map((v, i) => v * p + b[i] * (1 - p))), funda = [...vivas].sort((a, b) => a.mx - b.mx)[0] || dest, out = [];
  const poe = (nome, cor, amb) => { const df = (a, b) => rgb(a).reduce((t, v, i) => t + Math.abs(v - rgb(b)[i]), 0); if (out.every(o => df(o.cor, cor) + df(o.amb, amb) > 46)) out.push({ nome, cor, amb }); };
  const amb = (fundo || dest).h;
  poe('Igual à logo', dest.h, amb); poe('Mais escura', mistura(funda.v, [20, 14, 10], .8), amb); poe('Mais viva', dest.h, dest.h);
  poe('Discreta', mistura(rgb(amb), [38, 38, 40], .3), mistura(rgb(amb), [205, 205, 205], .55)); poe('Clara', dest.h, mistura(rgb(amb), [250, 246, 240], .38));
  return out.slice(0, 5);
}
export function reduzFoto(arq, lado = 900, q = .8, quadrado = false, png = false) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(arq), im = new Image(); im.onerror = () => { URL.revokeObjectURL(u); no(new Error('foto')); };
    im.onload = () => {
      URL.revokeObjectURL(u); const c = document.createElement('canvas'), x = c.getContext('2d');
      if (quadrado) { c.width = c.height = lado; const s = Math.max(lado / im.width, lado / im.height); x.drawImage(im, (lado - im.width * s) / 2, (lado - im.height * s) / 2, im.width * s, im.height * s); }
      else { const s = Math.min(1, lado / Math.max(im.width, im.height)); c.width = im.width * s; c.height = im.height * s; x.drawImage(im, 0, 0, c.width, c.height); }
      if (png) { const p = c.toDataURL('image/png'); if (p.length < 260000) return ok(p); }
      let r = c.toDataURL('image/jpeg', q); while (r.length > 330000 && q > .4) r = c.toDataURL('image/jpeg', q -= .1); ok(r);
    }; im.src = u;
  });
}

// ---------- textos do WhatsApp (dá para mudar em Ajustes) ----------
export const TEXTOS = {
  confirma: 'Oi, {nome}! Seu horário está confirmado: {servico}, {dia} às {hora}. {endereco}Qualquer coisa é só me chamar por aqui.',
  lembrete: 'Oi, {nome}! Passando para lembrar do seu horário {dia} às {hora} ({servico}). Você confirma?',
  retorno: 'Oi, {nome}! Já faz {dias} dias que você fez {servico}. Está na hora da manutenção para as unhas continuarem bonitas e firmes. Quer marcar? {link}',
  sinal: 'Oi, {nome}! Recebi seu pedido de {servico} para {dia} às {hora}. Para garantir o horário falta só o sinal de {sinal} no Pix. Acompanhe por aqui: {acompanhar}',
  cuidados: 'Oi, {nome}! Obrigada pela visita. Para suas unhas durarem: use luva na limpeza, passe óleo de cutícula todo dia e não use a unha como ferramenta. Se descolar ou incomodar, me chame.',
  niver: 'Oi, {nome}! Feliz aniversário! Que seu dia seja lindo e cheio de alegria. {link}',
  receber: 'Oi, {nome}! Tudo bem? Passando para lembrar do valor de {valor} que ficou combinado para {dia}. Se já pagou, pode desconsiderar.',
};
export const texto = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '').replace(/ {2,}/g, ' ').trim();

export const FORMAS = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Débito', credito: 'Crédito', fiado: 'A receber' };
export const STATUS = { pendente: 'Falta confirmar', confirmado: 'Confirmado', atendido: 'Atendida', faltou: 'Faltou', cancelado: 'Cancelado' };
export const MODULOS = {
  sinal: ['Sinal no Pix', 'A cliente paga uma parte para garantir o horário'],
  arte: ['Nail art por unha', 'Ela escolhe em quantas unhas quer desenho e o preço soma sozinho'],
  ficha: ['Ficha de saúde', 'Alergias e cuidados, preenchida por você ou pela cliente'],
  fotos: ['Fotos das clientes', 'Antes e depois guardados na ficha de cada uma'],
  tecnica: ['Ficha técnica e tempo', 'Botão Começar, o que você usou em cada visita e aviso de atraso'],
  rotina: ['Rotina do dia', 'Lista do que fazer antes de abrir e para fechar'],
  encaixe: ['Encaixe e lista de espera', 'Alguém desmarcou? Mostra quem pode entrar no lugar'],
  termo: ['Termo e teste de alergia', 'A cliente assina na tela e você é lembrada de conferir o teste'],
  metas: ['Meta e lucro por hora', 'Quanto falta no mês e qual serviço rende mais'],
  retorno: ['Hora de voltar', 'Avisa quem já está no prazo da manutenção'],
  atendente: ['Atendente', 'Prepara as mensagens da manutenção e ajuda a responder'],
  niver: ['Aniversários', 'Mostra quem faz aniversário na semana e prepara os parabéns'],
  fidelidade: ['Cartão fidelidade', 'A cada tantas visitas, um prêmio'],
  parcelado: ['Crédito parcelado', 'Calcula parcelas com a tabela da maquininha'],
  fiado: ['Fiado e carnê', 'Anota quem ficou devendo, de uma vez ou em parcelas'],
  materiais: ['Materiais', 'Estoque de gel, lixa, esmalte e aviso de que está acabando'],
};
export function toast(t, tipo = '') { window.HRBotao?.recado(tipo, t); let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.className = tipo; void e.offsetWidth; e.className = 'ver ' + tipo; e.textContent = t; if (tipo === 'ok') e.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="M5 12.500l4.500 4.500L19 7.500"/></svg>'); clearTimeout(e._t); e._t = setTimeout(() => e.className = tipo, 3200); }
addEventListener('pointerdown', () => { const e = $('#toast'); if (e) e.classList.remove('ver'); }, true);
addEventListener('input', e => e.target.classList?.remove('treme'), true);

const S = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const I = {
  hoje: S('<path d="M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19z"/><path d="M10 20v-6h4v6"/>'),
  agenda: S('<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4M8 14h3"/>'),
  clientes: S('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>'),
  caixa: S('<rect x="3" y="6" width="18" height="13" rx="2.500"/><path d="M3 10.500h18M15 15h3"/>'),
  mais: S('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  servicos: S('<path d="M8 21v-8.500C8 6 9.500 3 12 3s4 3 4 9.500V21"/><path d="M8 13c1.200-1.300 2.500-2 4-2s2.800.7 4 2"/>'),
  atendente: S('<path d="M5 5.500h14a1.500 1.500 0 0 1 1.500 1.500v8.500A1.500 1.500 0 0 1 19 17h-7l-4.500 3.500V17H5a1.500 1.500 0 0 1-1.500-1.500V7A1.500 1.500 0 0 1 5 5.500z"/><path d="M8 11.300l2.600 2.200L16 9"/>'),
  galeria: S('<rect x="3.500" y="4" width="17" height="16" rx="2.500"/><circle cx="9" cy="9.500" r="1.600"/><path d="M4 17l5-4.500 3.500 3L16 12l4.500 4.500"/>'),
  materiais: S('<path d="M9 9V4h6v5M7.500 9h9a1.500 1.500 0 0 1 1.500 1.500V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8.500A1.500 1.500 0 0 1 7.500 9zM6 15h12"/>'),
  receber: S('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
  numeros: S('<path d="M5 20v-7M12 20V5M19 20v-10"/>'),
  ajustes: S('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  x: S('<path d="M6 6l12 12M18 6L6 18"/>'), ok: S('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), add: S('<path d="M12 5v14M5 12h14"/>'),
  esq: S('<path d="M14.500 5.500L8 12l6.500 6.500"/>'), dir: S('<path d="M9.500 5.500L16 12l-6.500 6.500"/>'),
  zap: S('<path d="M4 20l1.300-4A8 8 0 1 1 8.300 19z"/><path d="M9 9.500c.3 2.800 2.500 5 5.300 5.500l1.200-1.500-2-1-1 .8c-.8-.4-1.400-1-1.800-1.800l.8-1-1-2z"/>'),
  lupa: S('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'), copia: S('<rect x="8.500" y="8.500" width="11.500" height="11.500" rx="2"/><path d="M15.500 5.500v-.5a1.500 1.500 0 0 0-1.500-1.500H5.500A1.500 1.500 0 0 0 4 5v8.500A1.500 1.500 0 0 0 5.500 15H6"/>'),
  cad: S('<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'), olho: S('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
  alerta: S('<path d="M12 4l9 16H3zM12 10v4.500M12 17.300v.1"/>'), selo: S('<path d="M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z"/>'),
};
