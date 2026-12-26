// Funções compartilhadas entre o app (index.html) e a página pública (agendar.html)
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const pad = n => String(n).padStart(2, '0');
export const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
export const hoje = () => ymd(new Date());
export const toMin = h => { const [a, b] = String(h).split(':').map(Number); return a * 60 + (b || 0); };
export const toHM = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
export const agoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
export const DOW = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DOW_LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
export const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const MES_LONGO = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
export const dataBonita = s => { const d = parseYmd(s); return `${DOW_LONGO[d.getDay()]}, ${d.getDate()} de ${MES[d.getMonth()]}`; };
export const dataCurta = s => { if (!s) return '—'; const d = parseYmd(s); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
export const diasEntre = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);

export const telLimpo = t => { let d = String(t || '').replace(/\D/g, ''); if (d && d.length <= 11) d = '55' + d; return d; };
export const telBonito = t => { const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return t || ''; };
export const waLink = (tel, msg) => `https://wa.me/${telLimpo(tel)}?text=${encodeURIComponent(msg)}`;
export const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);

// Status que ocupam horário na agenda
export const OCUPA = ['pendente', 'confirmado', 'atendendo', 'concluido'];
export const STATUS = {
  pendente: { nome: 'Aguardando confirmação', cor: 'amber' },
  confirmado: { nome: 'Confirmado', cor: 'blue' },
  atendendo: { nome: 'Em atendimento', cor: 'violet' },
  concluido: { nome: 'Concluído', cor: 'green' },
  faltou: { nome: 'Faltou', cor: 'red' },
  cancelado: { nome: 'Cancelado', cor: 'gray' },
};

export const HORARIO_PADRAO = {
  0: { aberto: false, ini: '09:00', fim: '13:00' },
  1: { aberto: true, ini: '09:00', fim: '19:00' },
  2: { aberto: true, ini: '09:00', fim: '19:00' },
  3: { aberto: true, ini: '09:00', fim: '19:00' },
  4: { aberto: true, ini: '09:00', fim: '19:00' },
  5: { aberto: true, ini: '09:00', fim: '19:00' },
  6: { aberto: true, ini: '09:00', fim: '19:00' },
};

export function horarioDoDia(bar, data) {
  const dow = parseYmd(data).getDay();
  const h = (bar.horarios || HORARIO_PADRAO)[dow] || { aberto: false };
  const fech = (bar.folgas || []).includes(data) || (bar.folgasBia || []).includes(data); // folgasBia: dias que o dono fechou pelo WhatsApp (não é gravado aqui: vem das folgas)
  return { aberto: !!h.aberto && !fech, ini: h.ini || '09:00', fim: h.fim || '19:00' };
}

// De quanto em quanto tempo o cliente pode marcar: o dono escolhe de 5 em 5 min (5 min a 2 h)
export const intervalo = bar => Math.max(5, Math.min(120, Math.round((Number(bar.intervalo) || 30) / 5) * 5));
// A trava do horário é sempre de 5 em 5 min, não depende do intervalo: o dono muda o intervalo e quem já marcou continua protegido
export const TRAVA = 5;

// Travas (de 5 em 5 min) que um atendimento ocupa
export function celulas(bar, hora, duracao) {
  const out = [], ini = toMin(hora), fim = ini + Math.max(Number(duracao) || intervalo(bar), 1);
  for (let m = Math.floor(ini / TRAVA) * TRAVA; m < fim; m += TRAVA) out.push(toHM(m));
  return out;
}
export const slotId = (barbeiroId, data, hora) => `${barbeiroId}_${data}_${hora.replace(':', '')}`;

// Localização no mapa: o ponto exato (bar.local) vale mais que o endereço escrito, que sem número cai no meio da rua.
// Ponto que o Hangel mandou pelo Google Maps em 22/12/2026; se o dono marcar outro depois, vale o do dono.
const LOCAL_CERTO = { bittencourtt: { lat: -10.0021196, lng: -42.4838341, em: '2026-12-22T20:52:00.000Z' } };
const localOk = l => !!l && Number.isFinite(+l.lat) && Number.isFinite(+l.lng) && Math.abs(+l.lat) <= 90 && Math.abs(+l.lng) <= 180 && (+l.lat !== 0 || +l.lng !== 0);
export function localDe(bar, bid) {
  const c = LOCAL_CERTO[bid], l = localOk(bar?.local) ? bar.local : null;
  return c && (!l || String(l.em || '') < c.em) ? c : l;
}
export function mapaLink(bar, bid) {
  const l = localDe(bar, bid); if (l) return `https://maps.google.com/?q=${+l.lat},${+l.lng}`;
  const end = bar?.endereco || '', cid = bar?.cidade || ''; if (!end) return '';
  return `https://maps.google.com/?q=${(cid && !end.includes(cid) ? end + ' ' + cid : end).replace(/[^\p{L}\p{N}]+/gu, '+').replace(/^\+|\+$/g, '')}`;
}
// aceita "-10,0021196, -42,4838341" (como o Maps mostra no celular), "-10.00, -42.48" ou o link comprido do Maps
export function lerLocal(t) {
  t = String(t || '').trim(); try { t = decodeURIComponent(t); } catch {}
  const m = t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || t.match(/(-?\d{1,2}[.,]\d{3,})\s*[,;\s]\s*(-?\d{1,3}[.,]\d{3,})/);
  if (!m) return null; const l = { lat: +m[1].replace(',', '.'), lng: +m[2].replace(',', '.') }; return localOk(l) ? l : null;
}

// Horários avulsos: hora que o dono abre à parte, mesmo na pausa ou depois de fechar. Só nos dias em que a barbearia abre.
// bar.avulsos = [{ h: '12:15', dias: [1, 2, 3, 4, 5, 6] }]
export function avulsosDoDia(bar, data) {
  if (!horarioDoDia(bar, data).aberto) return [];
  const dow = parseYmd(data).getDay();
  return [...new Set((Array.isArray(bar.avulsos) ? bar.avulsos : []).filter(x => /^\d{2}:\d{2}$/.test(x?.h || '') && (x.dias || []).includes(dow)).map(x => x.h))].sort();
}

/**
 * Horários livres para um barbeiro num dia.
 * ocupadas: Set de "HH:MM" já ocupadas daquele barbeiro naquele dia.
 */
export function horariosLivres(bar, data, duracao, ocupadas, { antecedenciaMin = 0 } = {}) {
  const h = horarioDoDia(bar, data);
  if (!h.aberto) return [];
  const iv = intervalo(bar), ini = toMin(h.ini), fim = toMin(h.fim);
  const pIni = bar.pausa?.ativo ? toMin(bar.pausa.ini) : null, pFim = bar.pausa?.ativo ? toMin(bar.pausa.fim) : null;
  const ehHoje = data === hoje(); const agora = agoraMin() + antecedenciaMin;
  const dur = Math.max(Number(duracao) || iv, 1);
  const livres = [];
  for (let m = ini; m + dur <= fim; m += iv) {
    if (ehHoje && m < agora) continue;
    if (pIni != null && m < pFim && m + dur > pIni) continue;
    let ok = true;
    for (let c = Math.floor(m / TRAVA) * TRAVA; c < m + dur; c += TRAVA) if (ocupadas.has(toHM(c))) { ok = false; break; }
    if (ok) livres.push(toHM(m));
  }
  const av = avulsosDoDia(bar, data).filter(x => !livres.includes(x) && !(ehHoje && toMin(x) < agora) && !celulas(bar, x, dur).some(c => ocupadas.has(c)));
  return av.length ? [...livres, ...av].sort() : livres;
}

export function toast(msg, tipo = '') {
  window.HRBotao?.recado(tipo, msg);
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast ' + tipo; t.textContent = msg;
  box.appendChild(t); setTimeout(() => t.classList.add('sai'), 2600); setTimeout(() => t.remove(), 3000);
}

// Armazenamento seguro: usa localStorage e, se o navegador bloquear, guarda em memória
export const LS = (() => {
  try { const k = '__bb_t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return localStorage; }
  catch { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, key: i => Object.keys(m)[i], get length() { return Object.keys(m).length; } }; }
})();

// Tempo base de cada atendimento enquanto o sistema ainda aprende o tempo real de cada barbeiro
// (definido pelo Hugo: só corte 25 min · corte e barba 35 · corte, barba e sobrancelha 40)
const semAcento = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function durBase(servicos) {
  const ns = (servicos || []).map(s => semAcento(s.nome)); if (!ns.length) return null;
  if (ns.some(n => !/corte|barba|sobrancel/.test(n))) return null;
  const c = ns.some(n => n.includes('corte')), b = ns.some(n => n.includes('barba')), s = ns.some(n => n.includes('sobrancel'));
  if (c && b && s) return 40; if (c && b) return 35; if (c && s) return 30; if (c) return 25;
  return null;
}
export const durServ = servicos => durBase(servicos) || (servicos || []).reduce((a, s) => a + (+s.duracao || 30), 0) || 30;

// Cor da marca de cada barbearia (o dono escolhe em Ajustes › Aparência). Padrão: dourado.
// Gera o tom claro e a cor do texto em cima do botão (escuro em cor clara, branco em cor escura).
export const COR_PADRAO = '#c9a35b';
export function aplicaCor(cor, raiz = document.documentElement) {
  const c = /^#[0-9a-f]{6}$/i.test(cor || '') ? cor.toLowerCase() : COR_PADRAO;
  const n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const L = .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  const claro = '#' + [r, g, b].map(v => Math.round(v + (255 - v) * .35).toString(16).padStart(2, '0')).join('');
  const s = raiz.style;
  s.setProperty('--gold', c); s.setProperty('--gold2', claro); s.setProperty('--ouro2', c); s.setProperty('--ouro', claro);
  s.setProperty('--sobre-cor', L > .28 ? '#17130b' : '#ffffff');
  try { document.querySelector('meta[name=theme-color]')?.setAttribute('content', '#0e0f11'); } catch {}
  return c;
}
