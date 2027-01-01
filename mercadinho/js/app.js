// HR Smart · Mercadinho — caixa (PDV) com leitor de código de barras, produtos e estoque, fiado, caixa e relatórios.
// Mesmo Firebase e mesmo padrão da barbearia: login Google, /acessos/{email}, convite do painel, licença (/licencas/{bid}).
// Dados de cada mercadinho em /mercadinhos/{bid}/...
import { DB, LS, pendentes, aoMudarPendentes } from './db.js?v=7';
import { NOVAS } from './novas.js?v=2';
import { qrSvg } from './qr.js?v=2';
import { registraAcesso } from '../../kit/acesso/acesso.js?v=1';
import * as TERMOS from '../../kit/termos/termos.js?v=2';
const DEMO = DB.modo === 'demo';
// Demonstração com o nome do mercadinho do cliente: index.html?demo&loja=Mercadinho%20Doce%20Lar (fica guardado neste aparelho)
// Tipo da demonstração: ?demo&tipo=padaria (troca os produtos de exemplo e liga as encomendas)
const DEMO_TIPO = (() => { if (!DEMO) return ''; try { const sp = new URLSearchParams(location.search), q = sp.has('demo') ? (sp.get('tipo') || (sp.get('app') === 'padaria' ? 'padaria' : '')) : null, ant = LS.getItem('mc_demo_tipo') || '';
  if (q != null && q !== ant) { const ks = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('mc_') && !['mc_demo_user', 'mc_demo_loja'].includes(k)) ks.push(k); } ks.forEach(k => LS.removeItem(k)); LS.setItem('mc_demo_tipo', q); }
  return LS.getItem('mc_demo_tipo') || ''; } catch { return ''; } })();
const DEMO_LOJA = (() => { if (!DEMO) return ''; try { const sp = new URLSearchParams(location.search), q = sp.get('loja'); if (q != null) LS.setItem('mc_demo_loja', q.trim()); else if (sp.has('demo')) LS.removeItem('mc_demo_loja'); return LS.getItem('mc_demo_loja') || ''; } catch { return ''; } })();
const VERSAO = '1.2.0';
// Demonstração: figura de cada produto (iniciais num fundo de papel) e logo da casinha com coração pra loja do cliente
const FUNDOS_DEMO = ['#efe6d6', '#e3e8dc', '#ecdfd6', '#dfe5e8', '#e8e2ea', '#efe9cf'];
// produto sem foto: as iniciais dele num fundo de papel (Padrão HR 1: nada de figura genérica)
const fotoDemo = (nome, i = 0) => { const e = nome.replace(/\b(de|da|do|e|com)\b/gi, '').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase(); return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="${FUNDOS_DEMO[i % FUNDOS_DEMO.length]}"/><text x="50" y="53" font-family="Archivo,Segoe UI,Arial,sans-serif" font-weight="700" font-size="36" fill="#4a4136" text-anchor="middle" dominant-baseline="middle">${e}</text></svg>`); };
const logoDemo = cor => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="24" fill="${cor}"/><path d="M50 20 20 45h8v33h44V45h8z" fill="#fff"/><path d="M50 70s-13-8-13-17a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 9-13 17-13 17z" fill="${cor}"/></svg>`);
// Lojas que já têm identidade: logo e cor de verdade na apresentação
const MARCAS_DEMO = [[/doce\s*l[aá]r?/i, { logo: 'demo/doce-lar.png', cor: '#ffc72c', dono: 'Jacob da Mata' }]];
const MARCA_DEMO = (DEMO && window.HRCara && HRCara.nome === DEMO_LOJA ? { logo: HRCara.logo, cor: HRCara.cor } : null) || (DEMO_LOJA && (MARCAS_DEMO.find(([re]) => re.test(DEMO_LOJA)) || [])[1]) || null;
const COR_DEMO = MARCA_DEMO?.cor || (DEMO_TIPO === 'padaria' ? '#7b3f1d' : '#ff8a3d');
// trocou de apresentação (ex.: da loja de um cliente para a geral do Sistema HR)? começa a demonstração do zero
try { if (DEMO) { const qual = (DEMO_LOJA || DEMO_TIPO || 'hr') + (window.HRCara?.em || '') + '@' + new Date().toLocaleDateString('sv'), antes = LS.getItem('mc_demo_qual'); if (antes !== qual) { for (let i = LS.length - 1; i >= 0; i--) { const k = LS.key(i); if (k && (k.startsWith('mc_root') || k.startsWith('mc_mercadinho-bom-preco') || (k === 'mc_demo_user' && window.top === window) || k === 'mc_merc_mercadinho-bom-preco')) LS.removeItem(k); } LS.setItem('mc_demo_qual', qual); } } } catch { }
try { if (DEMO) { if (MARCA_DEMO?.dono) LS.setItem('mc_demo_dono', MARCA_DEMO.dono); else LS.removeItem('mc_demo_dono'); } } catch { }
const logoPadaria = cor => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="${cor}"/><g transform="rotate(-32 50 50)" fill="none" stroke="#7b3f1d" stroke-width="5" stroke-linecap="round"><path d="M17 50c0-11 14-17 33-17s33 6 33 17-14 17-33 17-33-6-33-17z" fill="#fff6e2"/><path d="M34 42c4 3 6 8 6 14M48 40c4 3 6 9 6 16M62 42c4 3 5 8 5 13"/></g></svg>`);
const LOGO_DEMO = () => MARCA_DEMO?.logo ? new URL(MARCA_DEMO.logo, location.href).href : DEMO_TIPO === 'padaria' ? logoPadaria(COR_DEMO) : logoDemo(COR_DEMO);

/* ---------------- utilidades ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const num = s => {
  if (typeof s === 'number') return s;
  s = String(s ?? '').trim().replace(/\s|R\$/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s); return isNaN(n) ? 0 : n;
};
const r2 = v => { const n = Number(v) * 100; return Math.round(n + (n >= 0 ? 1e-6 : -1e-6)) / 100; };   // 0,35 kg × 24,90 = 8,72 (como a balança)
const r3 = v => Math.round((Number(v) + Number.EPSILON) * 1000) / 1000;
const fmtN = (v, d = 2) => (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pesoKg = t => { const n = num(t); return n >= 30 && Number.isInteger(n) ? r3(n / 1000) : r3(n); };   // 350 = 350 g
const fmtQtd = (q, u) => u === 'dz' ? (+q === .5 ? '½' : fmtN(q, Number.isInteger(+q) ? 0 : 1)) + ' dz' : u === 'kg' ? fmtN(q, 3) + ' kg' : (Number.isInteger(+q) ? String(+q) : fmtN(q, 3)) + ' un';
const fmtEst = (q, u) => u === 'kg' ? fmtN(q, 3) + ' kg' : (Number.isInteger(+q) ? String(+q) : fmtN(q, 2));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() :
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const agoraISO = () => new Date().toISOString();
const dataHora = iso => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const dataCurta = iso => new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
const hora = iso => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const hojeStr = () => ymd(new Date());
const diasAte = s => s ? Math.round((new Date(s + 'T00:00:00') - new Date(hojeStr() + 'T00:00:00')) / 864e5) : null;
const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
const soma = (arr, f) => arr.reduce((a, x) => a + (Number(f(x)) || 0), 0);
async function sha(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
/* Senha do dono (Padrão HR Smart): PBKDF2-SHA256 com sal aleatório e 210 mil voltas, formato "pbkdf2$voltas$sal$hash".
   O formato antigo (sha256 de "loja:pin") ainda é aceito e é trocado pelo novo na primeira vez que o dono acerta.
   5 erros seguidos bloqueiam a senha neste aparelho por 5 minutos. */
const PIN_VOLTAS = 210000;
const b64 = u => btoa(String.fromCharCode(...u)), deB64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function pbkdf2(pin, sal, voltas) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: voltas }, k, 256));
}
async function criarHashPin(pin) {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${PIN_VOLTAS}$${b64(sal)}$${b64(await pbkdf2(pin, sal, PIN_VOLTAS))}`;
}
const iguais = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
const chaveErros = () => `mc_pin_erros_${S.loja?.id || ''}`;
const errosPin = () => { try { return JSON.parse(LS.getItem(chaveErros()) || '{}') || {}; } catch { return {}; } };
function pinBloqueado() { const e = errosPin(); return e.ate && Date.now() < e.ate ? Math.ceil((e.ate - Date.now()) / 60e3) : 0; }
// true = senha certa. Mostra os avisos de senha errada e de bloqueio.
async function conferePin(pin) {
  const min = pinBloqueado();
  if (min) { bip(false); toast(`Senha bloqueada por errar 5 vezes. Tente de novo em ${min} min.`, 'erro', 6000); return false; }
  const h = String(S.loja.pinDono || ''); let ok = false;
  if (h.startsWith('pbkdf2$')) { const [, v, sal, hash] = h.split('$'); ok = iguais(await pbkdf2(pin, deB64(sal), +v), deB64(hash)); }
  else if (h) {
    ok = (await sha(S.loja.id + ':' + pin)) === h;
    if (ok && S.op?.papel === 'dono') { try { await API.salvarLoja({ pinDono: await criarHashPin(pin) }); } catch (e) { console.warn('pin: não troquei o formato', e); } }
  }
  if (ok) { LS.removeItem(chaveErros()); return true; }
  const e = errosPin(), n = (e.n || 0) + 1;
  if (n >= 5) { LS.setItem(chaveErros(), JSON.stringify({ n: 0, ate: Date.now() + 5 * 60e3 })); bip(false); toast('Senha errada 5 vezes. Bloqueada por 5 minutos.', 'erro', 6000); }
  else { LS.setItem(chaveErros(), JSON.stringify({ n })); bip(false); toast(`Senha incorreta · ${5 - n} tentativa${5 - n === 1 ? '' : 's'} antes de bloquear`, 'erro'); }
  return false;
}
const NOME_FORMA = { dinheiro: 'Dinheiro', pix: 'Pix', debito: 'Cartão débito', credito: 'Cartão crédito', fiado: 'Fiado' };

/* ---------------- ícones ---------------- */
const IC = {
  comandas: '<path d="M7 3h10a1 1 0 0 1 1 1v17l-3-2-3 2-3-2-3 2V4a1 1 0 0 1 1-1z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  forno: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><rect x="7" y="12" width="10" height="5" rx="1"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  promo: '<path d="M20 12 12 20 4 12V4h8z"/><circle cx="8.5" cy="8.5" r="1.5"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  vender: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
  produtos: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  fiado: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11M9 8h6"/>',
  caixa: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
  relatorios: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  producao: '<path d="M4 10a8 5 0 0 1 16 0v1H4z"/><path d="M4 11v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M9 7.5l1 2M13 6.8l.6 2.4"/>',
  novas: '<path d="M12 3.500l1.900 5.100 5.100 1.900-5.100 1.900L12 17.500l-1.900-5.100L5 10.500l5.100-1.900zM18.500 15.500v5M16 18h5"/>',
  ajustes: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/>',
  maquina: '<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M9 6h6v4H9zM9 14h.01M12 14h.01M15 14h.01M9 17.500h.01M12 17.500h.01M15 17.500h.01"/>',
  celular: '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18.500h2"/>',
  lampada: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  cadeira: '<path d="M7 3v10h10V3M7 13l-1 8M17 13l1 8M7 8h10"/>',
  fogo: '<path d="M12 3c1 3.5 5 5.5 5 10.500a5 5 0 0 1-10 0c0-2 .9-3.400 2-4.500.3 1.500 1 2.300 1.800 2.500C10.500 8.500 10.800 5.500 12 3z"/>',
  pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500M16 5.200a3.200 3.200 0 0 1 0 5.800M17.500 14.800c2.100.7 3.500 2.500 3.500 5.200"/>',
  conta: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
  tv: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/>',
  balao: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>',
  barras: '<path d="M3 5v14M6.5 5v14M9 5v14M12.5 5v14M15 5v14M18.5 5v14M21 5v14"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  baixar: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  ok: '<path d="M5 12.5 10 17l9-10"/>',
  whats: '<path d="M4 20l1.4-4A8 8 0 1 1 8.3 19z"/><path d="M9 9.5c.3 2 1.8 3.8 4 4.6l1.2-1.2 2 .9c-.3 1.3-1.3 2-2.4 1.9-3.5-.4-6.3-3.3-6.6-6.7-.1-1.1.6-2.1 1.9-2.4l.9 2z"/>',
  imprimir: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  entrada: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  sair: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
  telacheia: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  encomendas: '<path d="M4 11h16v9H4zM3 11l2-5h14l2 5M12 6V3M9 15h6"/>',
  cliente: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
};
const ic = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

/* ---------------- estado e configuração ---------------- */
const S = {
  loja: null, op: null, produtos: [], inativos: [], clientes: [], operadores: [],
  porCodigo: new Map(), porBalanca: new Map(),
  caixa: null, caixasAbertos: [], carrinho: [], destaque: null, proxQtd: null,
  pagina: 'vender', fila: [], ultimaVenda: null, prontos: new Set(), acesso: null, lic: null,
};
const CFG_PADRAO = {
  cupom: { largura: 58, auto: false, msg: 'Obrigado pela preferência! Volte sempre.' },
  balanca: { ativa: true, prefixo: '2', digitos: 5, tipo: 'preco' },
  descontoCaixaPct: 5,
  validadeDias: 15,
};
function mesclar(a, b) {
  const r = { ...a };
  for (const k in b || {}) {
    if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') r[k] = mesclar(a[k], b[k]);
    else if (b[k] !== undefined) r[k] = b[k];
  }
  return r;
}
const cfg = () => mesclar(CFG_PADRAO, S.loja?.config || {});
// Fundo do vidro jateado (princípio 59): sem cor escolhida, grafite neutro. Não depende da logo.
const corFundo = () => cfg().corFundo || '#7d8796';
const CORES = [['#7d8796', 'Grafite'], ['#8a5a3c', 'Café'], ['#2fbf71', 'Verde'], ['#4c8dff', 'Azul'], ['#ff5a5f', 'Vermelho'], ['#ff8a3d', 'Laranja'], ['#d4a843', 'Dourado'], ['#9b7bff', 'Roxo'], ['#22c3c3', 'Turquesa'], ['#ff5fa2', 'Rosa']];
function aplicarCor(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex || '')) hex = '#2fbf71';
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  const claro = (r * 299 + g * 587 + b * 114) / 1000 > 150;
  const mix = (c, t) => Math.round(c + (255 - c) * t);
  const st = document.documentElement.style;
  st.setProperty('--verde', hex);
  st.setProperty('--verde2', `rgb(${Math.round(r * .88)},${Math.round(g * .88)},${Math.round(b * .88)})`);
  st.setProperty('--verde-cl', `rgba(${r},${g},${b},.14)`);
  st.setProperty('--verde-tx-d', `rgb(${mix(r, .3)},${mix(g, .3)},${mix(b, .3)})`); // texto da cor no tema escuro
  const esc2 = c => Math.round(c * .5); st.setProperty('--verde-tx-l', `rgb(${esc2(r)},${esc2(g)},${esc2(b)})`); // no tema claro
  st.setProperty('--sobre-verde', claro ? '#0b0d0c' : '#ffffff');
}
function aplicarMarca() {
  const l = S.loja; if (!l) return;
  aplicarCor(cfg().cor);
  window.HRVidroJateado?.aplicar({ cor: corFundo(), transp: cfg().transp || 50, modo: cfg().fundo || 'vidro', logo: l.logo });
  document.title = l.nome || 'Mercadinho';
  window.HRAviso?.marca({ sistema: 'mercadinho', nome: l.nome, logo: l.logo });
  const ico = document.querySelector('link[rel=icon]'); if (ico && l.logo) ico.href = l.logo;
  const marca = { nome: l.nome || '', logo: l.logo || '', cor: cfg().cor || '', corFundo: corFundo(), fundo: cfg().fundo || 'vidro', transp: cfg().transp || 50, som: cfg().somAb || '', anim: cfg().animAb || '' };
  const txt = JSON.stringify(marca);
  if (LS.getItem('mc_marca') !== txt) LS.setItem('mc_marca', txt);
  if (window.desktop?.marca && S._marcaDesk !== txt) { S._marcaDesk = txt; try { window.desktop.marca(marca); } catch { } }
}
// Modo administrador (padrão HR): no computador do mercado o sistema sempre abre na tela do caixa.
// O dono entra como administrador com a senha; ao fechar o sistema ou 10 min parado, volta pro caixa.
// No celular o dono já entra como administrador.
const ehCelular = () => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600; } catch { return false; } };
const balcao = () => S.op?.papel === 'dono' && !ehCelular();
const travado = () => balcao() && sessionStorage.getItem('mc_admin') !== '1';
// Modo PDV (frente de caixa): tela só de bipar; tudo que é sensível pede o fiscal (senha do dono)
const pdvLigado = () => LS.getItem('mc_pdv') === '1' && !ehCelular();
const pdvAtivo = () => pdvLigado() && sessionStorage.getItem('mc_pdv_pausa') !== '1';
const ehDono = () => S.op?.papel === 'dono' && !travado() && !pdvAtivo();
const ehPadaria = () => (S.loja?.config?.segmento || '') === 'padaria';
const nomeSeg = () => ehPadaria() ? 'Padaria' : 'Mercadinho';
const chave = n => `mc_${n}_${S.loja?.id}`;

/* =====================================================================
   DADOS — /mercadinhos/{bid}/{produtos, clientes, vendas, fiado_movs, caixas, caixa_movs, estoque_movs}
   O Firestore guarda tudo no aparelho e envia sozinho quando a internet volta.
   ===================================================================== */
const PADROES = { produtos: { estoque: 0, estoque_min: 0, preco_custo: 0, unidade: 'un' }, clientes: { saldo: 0, limite: 0 } };
const unsubs = {};
/* Vende por peso, por unidade ou dos dois jeitos (Produtos, chaves "Como vende"). `unidade` é como o estoque é contado e o preço principal;
   `dois_modos` liga o outro jeito, com `preco_alt` (preço no outro jeito) e `kg_un` (quanto pesa 1 unidade, para o estoque baixar certo). */
const doisModos = p => !!p?.dois_modos && +p.preco_alt > 0 && +p.kg_un > 0;
const noModo = (p, u) => {
  const base = p.unidade || 'un'; if (u === base || !doisModos(p)) return p;
  const f = u === 'un' ? +p.kg_un : 1 / +p.kg_un;   // 1 do outro jeito = f do estoque
  const e = (+p.estoque || 0) / f, em = (+p.estoque_min || 0) / f;
  return { ...p, unidade: u, fator: f, preco_venda: +p.preco_alt, preco_custo: r2((+p.preco_custo || 0) * f), estoque: u === 'un' ? Math.floor(e + 1e-6) : r3(e), estoque_min: em, preco_dz: null };
};
// quem compra lê o preço da unidade; "un ou kg" é só para quem está no caixa
const precoPublico = p => precoTxt(p).join('').replace(' un ou kg', ' un');
const precoTxt = (p, val = precoHoje) => { const v = doisModos(p) ? noModo(p, 'un') : p; return [brl(val(v)), doisModos(p) ? ' un ou kg' : p.unidade === 'kg' ? '/kg' : '']; };
// Quanto 1 do item vale no estoque de hoje: se o dono trocou de peso para unidade depois da venda, o cancelamento devolve na conta certa
const fatorItem = it => {
  const p = (S.produtos || []).find(x => x.id === it.produto_id) || (S.inativos || []).find(x => x.id === it.produto_id), kg = +p?.kg_un;
  if (kg > 0 && it.unidade === 'un' && p.unidade === 'kg') return kg;
  if (kg > 0 && it.unidade === 'kg' && p.unidade === 'un') return 1 / kg;
  return it.unidade !== 'dz' && kg > 0 ? 1 : +it.fator || 1;
};
const somaPorProduto = (itens, sinal) => {
  const m = {}; for (const it of itens) if (it.produto_id) m[it.produto_id] = (m[it.produto_id] || 0) + sinal * it.qtd * fatorItem(it);
  for (const k in m) m[k] = r3(m[k]); return m;
};
/* Número da venda em sequência (PADRAO-LOJA-HR, regra 4). Cada computador tem a sua série, para não repetir número
   nem vendendo sem internet: o 1º mostra 000123, o 2º mostra 2-000045. O contador sobe junto com a venda. */
const numVenda = v => +v?.numero > 0 ? (+v.serie > 1 ? v.serie + '-' : '') + String(v.numero).padStart(6, '0') : '';
let _serie = null;
const prepararSerie = () => _serie = _serie || pegarSerie().finally(() => { _serie = null; });
async function pegarSerie() {
  if (!DB.bid || LS.getItem(chave('serie'))) return;
  if (DB.modo === 'firebase' && !navigator.onLine) return;
  try { const n = await DB.proximo('contadores', 'geral', 'series'); if (!LS.getItem(chave('serie'))) LS.setItem(chave('serie'), n); } catch (e) { console.warn('serie', e); }
}
function numerar(v) {
  const serie = +LS.getItem(chave('serie')); if (!serie || v.numero) { if (!serie) prepararSerie(); return []; }   // sem série ainda (1ª vez sem internet): a venda segue sem número, nunca trava
  v.serie = serie; v.numero = (+LS.getItem(chave('seq')) || 0) + 1; LS.setItem(chave('seq'), v.numero);
  return [{ op: 'set', col: 'contadores', id: 'serie-' + serie, merge: true, data: { ultimo: v.numero, em: agoraISO() } }];
}
const API = {
  async salvar(t, row) {
    const id = row.id || uid(), antes = (S[t] || []).find(x => x.id === id);
    const dados = { ...(antes ? {} : { ativo: true, criado_em: agoraISO(), ...(PADROES[t] || {}) }), ...row, id, loja_id: S.loja.id, atualizado_em: agoraISO() };
    if (t === 'produtos' && row.preco_venda != null && (!antes || +antes.preco_venda !== +row.preco_venda)) dados.preco_alterado_em = agoraISO();   // pras etiquetas da prateleira
    await DB.set(t, id, dados, true);
    return { ...(antes || {}), ...dados };
  },
  async salvarVarios(t, rows) {
    const ops = rows.map(r => { const id = r.id || uid(); return { op: 'set', col: t, id, merge: true, data: { ...(r.id ? {} : { ativo: true, criado_em: agoraISO(), ...(PADROES[t] || {}) }), ...r, id, loja_id: S.loja.id, atualizado_em: agoraISO() } }; });
    for (let i = 0; i < ops.length; i += 400) await DB.batch(ops.slice(i, i + 400));
  },
  excluir: (t, id) => DB.set(t, id, { ativo: false, atualizado_em: agoraISO() }, true),
  async salvarLoja(l) { await DB.saveMerc(l); S.loja = { ...S.loja, ...l }; },
  // venda + baixa do estoque + fiado, tudo junto (se uma parte falhar, nada é gravado)
  registrarVenda(v) {
    const ops = numerar(v); ops.unshift({ op: 'set', col: 'vendas', id: v.id, data: v });
    for (const [pid, q] of Object.entries(somaPorProduto(v.itens, -1))) ops.push({ op: 'set', col: 'produtos', id: pid, data: { atualizado_em: agoraISO() }, inc: { estoque: q } });
    for (const pg of v.pagamentos) if (pg.forma === 'fiado') {
      const id = uid();
      ops.push({ op: 'set', col: 'fiado_movs', id, data: { id, loja_id: v.loja_id, cliente_id: v.cliente_id, tipo: 'compra', valor: pg.valor, venda_id: v.id, caixa_id: v.caixa_id, operador_nome: v.operador_nome, criado_em: v.criado_em } });
      ops.push({ op: 'set', col: 'clientes', id: v.cliente_id, data: {}, inc: { saldo: pg.valor } });
    }
    return DB.batch(ops);
  },
  async cancelarVenda({ id, operador }) {
    const v = await DB.get('vendas', id); if (!v || v.status === 'cancelada') return;
    const ops = [{ op: 'set', col: 'vendas', id, merge: true, data: { status: 'cancelada', cancelada_por: operador, cancelada_em: agoraISO() } }];
    for (const [pid, q] of Object.entries(somaPorProduto(v.itens, 1))) ops.push({ op: 'set', col: 'produtos', id: pid, data: { atualizado_em: agoraISO() }, inc: { estoque: q } });
    for (const pg of v.pagamentos) if (pg.forma === 'fiado' && v.cliente_id) {
      const mid = uid();
      ops.push({ op: 'set', col: 'fiado_movs', id: mid, data: { id: mid, loja_id: S.loja.id, cliente_id: v.cliente_id, tipo: 'estorno', valor: pg.valor, venda_id: id, operador_nome: operador, obs: 'Venda cancelada', criado_em: agoraISO() } });
      ops.push({ op: 'set', col: 'clientes', id: v.cliente_id, data: {}, inc: { saldo: -pg.valor } });
    }
    return DB.batch(ops);
  },
  pagarFiado: m => DB.batch([
    { op: 'set', col: 'fiado_movs', id: m.id, data: { ...m, tipo: 'pagamento' } },
    { op: 'set', col: 'clientes', id: m.cliente_id, data: {}, inc: { saldo: -m.valor } },
  ]),
  entradaEstoque: m => DB.batch([
    { op: 'set', col: 'estoque_movs', id: m.id, data: { ...m, tipo: 'entrada' } },
    { op: 'set', col: 'produtos', id: m.produto_id, data: { ...(m.custo != null ? { preco_custo: m.custo } : {}), atualizado_em: agoraISO() }, inc: { estoque: m.qtd } },
  ]),
  movProducao: m => DB.batch([
    { op: 'set', col: 'estoque_movs', id: m.id, data: m },
    { op: 'set', col: 'produtos', id: m.produto_id, data: { atualizado_em: agoraISO() }, inc: { estoque: m.tipo === 'perda' ? -m.qtd : m.qtd } },
  ]),
  async fiadoMovs(cid) { return (await DB.query('fiado_movs', { campo: 'cliente_id', eq: cid })).sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 300); },
  abrirCaixa: c => DB.set('caixas', c.id, c, false),
  fecharCaixa: c => DB.set('caixas', c.id, { ...c, status: 'fechado' }, true),
  movCaixa: m => DB.set('caixa_movs', m.id, m, false),
  async dadosCaixa(id) {
    const f = { campo: 'caixa_id', eq: id };
    const [vendas, movs, fiado] = await Promise.all([DB.query('vendas', f), DB.query('caixa_movs', f), DB.query('fiado_movs', f)]);
    return { vendas, movs, fiado: fiado.filter(x => x.tipo === 'pagamento') };
  },
  async caixasHist() { return (await DB.query('caixas', { campo: 'status', eq: 'fechado' })).sort((a, b) => b.aberto_em.localeCompare(a.aberto_em)).slice(0, 40); },
  vendasPeriodo: (ini, fim) => DB.query('vendas', { campo: 'criado_em', de: ini, ate: fim }),
};
const ehRede = e => !navigator.onLine || e?.code === 'unavailable' || /fetch|network|offline|timeout/i.test(String(e?.message || e));
const comFila = (op, arg) => API[op](arg);
const daFila = () => [];
const guardarCache = () => { };
addEventListener('mc-erro', e => { const x = e.detail; toast('Não foi possível salvar na nuvem: ' + (x?.code === 'permission-denied' ? 'sem permissão' : (x?.message || x)), 'erro', 6000); });
aoMudarPendentes(() => atualizarStatus());

/* ---------------- carregamento (tempo real: o estoque muda em todos os caixas na hora) ---------------- */
function indexar() {
  S.porCodigo = new Map(S.produtos.filter(p => p.codigo).map(p => [String(p.codigo), p]));
  S.porCodigoOff = new Map((S.inativos || []).filter(p => p.codigo).map(p => [String(p.codigo), p]));
  S.porBalanca = new Map(S.produtos.filter(p => p.codigo_balanca).map(p => [String(+p.codigo_balanca), p]));
}
function ouvirDados() {
  prepararSerie();
  Object.values(unsubs).forEach(u => { try { u?.(); } catch { } });
  const ativos = arr => arr.filter(x => x.ativo !== false);
  const pronto = k => { S.prontos.add(k); if (!S._montado && ['produtos', 'clientes', 'caixas'].every(x => S.prontos.has(x))) { S._montado = true; montarShell(); } };
  const repinta = pag => { if (S._montado && S.pagina === pag && !pilha.length && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) clearTimeout(S._rp) || (S._rp = setTimeout(() => S.pagina === pag && !pilha.length && PG[pag](), 250)); };
  unsubs.produtos = DB.listen('produtos', arr => {
    const at = ativos(arr).filter(p => p.nome); /* registro sem nome (sobra de lançamento errado) não pode derrubar a tela */ S.produtos = at.filter(p => !p.desativado); S.inativos = at.filter(p => p.desativado); indexar(); pronto('produtos'); repinta('produtos'); // desativado: fora da venda, da busca e da vitrine
    clearTimeout(S._vitT); S._vitT = setTimeout(() => avisarCliente(), 800); // vitrine da tela do cliente acompanha preço, foto e promoção
    // Demonstração antiga da padaria tinha o pão francês por quilo: passa para unidade (é como se vende aqui), sem apagar o resto
    if (DEMO && DEMO_TIPO === 'padaria') { const pf = S.produtos.find(x => x.nome === 'Pão francês' && x.unidade === 'kg'); if (pf) API.salvar('produtos', { ...pf, unidade: 'un', preco_venda: 0.8, preco_custo: 0.35, estoque: 250, estoque_min: 60, plu: '' }).catch(() => { });
      const pq = S.produtos.find(x => x.nome === 'Pão de queijo' && x.unidade === 'kg' && x.dois_modos == null); if (pq) API.salvar('produtos', { id: pq.id, dois_modos: true, preco_alt: 2.5, kg_un: .05 }).catch(() => { }); }
  });
  unsubs.clientes = DB.listen('clientes', arr => { S.clientes = ativos(arr); pronto('clientes'); repinta('fiado'); });
  unsubs.encomendas = DB.listen('encomendas', arr => { S.encomendas = arr.filter(x => x.ativo !== false); repinta('encomendas'); });
  unsubs.comandas = DB.listen('comandas', arr => { S.comandas = arr; repinta('comandas'); pintarComandaAberta(); }, { campo: 'status', eq: 'aberta' });
  unsubs.caixas = DB.listen('caixas', arr => {
    const antes = S.caixa; S.caixasAbertos = arr;
    S.caixa = arr.find(c => c.id === LS.getItem(chave('caixa'))) || null;
    if (S._montado && !!antes !== !!S.caixa && !pilha.length && S.pagina === 'vender') PG.vender();
    pronto('caixas');
  }, { campo: 'status', eq: 'aberto' });
  unsubs.merc = DB.listenMerc(m => { if (m) { S.loja = m; LS.setItem('mc_merc_' + m.id, JSON.stringify(m)); aplicarMarca(); } });
}
function lembrarCaixa(c) {
  S.caixa = c;
  if (c) LS.setItem(chave('caixa'), c.id); else LS.removeItem(chave('caixa'));
}

/* ---------------- interface base: toast, bip, modais, formulários ---------------- */
function toast(msg, tipo = 'ok', ms = 3000) {
  window.HRBotao?.recado(tipo, msg);
  const el = document.createElement('div'); el.className = 'toast ' + tipo; el.textContent = msg; $('#toasts').append(el);
  setTimeout(() => el.classList.add('sai'), ms); setTimeout(() => el.remove(), ms + 400);
}
let actx;
function bip(ok = true) {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = ok ? 'sine' : 'square'; o.frequency.value = ok ? 1500 : 220; g.gain.value = ok ? 0.08 : 0.06;
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (ok ? 0.07 : 0.28));
  } catch { }
}
const pilha = [];
function abrirModal({ titulo, corpo, rodape = '', larg = false, fixo = false, aoFechar }) {
  const f = document.createElement('div'); f.className = 'fundo';
  f.innerHTML = `<div class="modal ${larg ? 'larg' : ''}" role="dialog" aria-modal="true"><header><h2>${titulo}</h2><button class="bt-ic" data-fechar title="Fechar (Esc)">${ic('x')}</button></header><div class="corpo">${corpo}</div>${rodape ? `<footer>${rodape}</footer>` : ''}</div>`;
  $('#modais').append(f);
  // Padrão visual HR: a janela cresce de onde tocou e a tela de trás recua (só fora do PDV, que precisa ser instantâneo)
  if (window.HREfeitos) { HREfeitos.abrir($('.modal', f)); if (!pdvAtivo()) HREfeitos.fundo(true, $('#app')); }
  let fechado = false;
  const m = {
    el: f, fixo,
    fechar(r) {
      if (fechado) return; fechado = true; f.remove(); pilha.splice(pilha.indexOf(m), 1);
      if (!pilha.length && window.HREfeitos) HREfeitos.fundo(false, $('#app'));
      aoFechar?.(r); if (!pilha.length) setTimeout(focarScan, 30);
    },
  };
  pilha.push(m);
  f.addEventListener('mousedown', e => { if (e.target === f && !fixo) m.fechar(); });
  $('[data-fechar]', f).onclick = () => m.fechar();
  setTimeout(() => { const a = $('[autofocus]', f) || $('input:not([type=checkbox]),select,textarea', f); a?.focus(); if (a?.select && a.type !== 'date') a.select(); }, 40);
  return m;
}
function campoHTML(c) {
  const v = c.valor ?? '';
  const full = c.full ? ' full' : '';
  if (c.tipo === 'check') return `<label class="chk${full}"><input type="checkbox" id="f_${c.id}" ${v ? 'checked' : ''}> <span>${c.label}</span></label>`;
  if (c.tipo === 'html') return `<div class="${full}">${c.html}</div>`;
  let input;
  if (c.tipo === 'select') input = `<select id="f_${c.id}" class="inp">${c.opcoes.map(([o, l]) => `<option value="${esc(o)}" ${String(o) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  else if (c.tipo === 'textarea') input = `<textarea id="f_${c.id}" class="inp" rows="${c.linhas || 4}" placeholder="${esc(c.ph || '')}">${esc(v)}</textarea>`;
  else {
    const tipos = { dinheiro: ['text', 'decimal'], decimal: ['text', 'decimal'], numero: ['text', 'numeric'], pin: ['password', 'numeric'], tel: ['tel', 'tel'], data: ['date', ''], email: ['email', 'email'], senha: ['password', ''] };
    const [type, im] = tipos[c.tipo] || ['text', ''];
    input = `<input id="f_${c.id}" class="inp ${c.grande ? 'inp-grande num' : ''}" type="${type}" ${im ? `inputmode="${im}"` : ''} value="${esc(c.tipo === 'dinheiro' && v !== '' ? fmtN(v) : v)}" placeholder="${esc(c.ph || '')}" autocomplete="off" ${c.lista ? `list="dl_${c.id}"` : ''} ${c.max ? `maxlength="${c.max}"` : ''} ${c.auto ? 'autofocus' : ''}>${c.lista ? `<datalist id="dl_${c.id}">${c.lista.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}`;
  }
  return `<div class="campo${full}"><label for="f_${c.id}">${c.label}${c.obrig ? ' *' : ''}</label>${input}${c.ajuda ? `<span class="ajuda" id="aj_${c.id}">${c.ajuda}</span>` : ''}</div>`;
}
function formulario({ titulo, campos, ok = 'Salvar', larg = false, grade = false, montar, validar, extraRodape = '', arrasta = '' }) {
  return new Promise(res => {
    const m = abrirModal({
      titulo, larg, aoFechar: r => res(r ?? null),
      corpo: `<form id="frm" class="${grade ? 'grade' : ''}" autocomplete="off">${campos.map(campoHTML).join('')}<button type="submit" hidden></button></form>`,
      rodape: `${extraRodape}<span style="flex:1"></span><button class="bt" data-c type="button">Cancelar</button><button class="bt pri" data-ok type="button"${arrasta ? ` data-arrasta="${esc(arrasta)}"` : ''}>${ok}</button>`,
    });
    const coletar = () => {
      const v = {};
      for (const c of campos) {
        const el = $('#f_' + c.id, m.el); if (!el) continue;
        v[c.id] = c.tipo === 'check' ? el.checked : el.value.trim();
        if (c.obrig && v[c.id] === '') { el.focus(); toast(`Preencha: ${c.label}`, 'erro'); return null; }
      }
      return v;
    };
    const enviar = async () => {
      const v = coletar(); if (!v) return;
      if (validar) { const erro = await validar(v, m.el); if (erro) { toast(erro, 'erro'); return; } }
      m.fechar(v);
    };
    $('#frm', m.el).addEventListener('submit', e => { e.preventDefault(); enviar(); });
    $('[data-ok]', m.el).onclick = enviar;
    $('[data-c]', m.el).onclick = () => m.fechar();
    montar?.(m.el, m);
  });
}
function confirmar(msg, ok = 'Confirmar', perigo = false) {
  return new Promise(res => {
    const m = abrirModal({
      titulo: 'Confirmar', aoFechar: r => res(!!r), corpo: `<p style="margin:0;font-size:16px">${msg}</p>`,
      rodape: `<button class="bt" data-n>Voltar</button><button class="bt ${perigo ? 'perigo-pri' : 'pri'}" data-s autofocus>${ok}</button>`,
    });
    $('[data-n]', m.el).onclick = () => m.fechar(false);
    const bs = $('[data-s]', m.el);
    // Ação sem volta: com mouse ou dedo tem que segurar o botão (kit/micro.js, princípio 36); Enter no teclado confirma direto
    if (perigo && window.HRMicro) { const id = uid(); bs.dataset.cfid = id; bs.__ok = () => m.fechar(true); bs.classList.add('hr-segure', 'perigo');
      bs.setAttribute('data-segure', `document.querySelector('[data-cfid="${id}"]').__ok()`); bs.innerHTML = `<span>${ok}<span class="hr-dica">segure para confirmar</span></span>`; }
    else bs.onclick = () => m.fechar(true);
  });
}
async function autorizarDono(motivo) {
  if (ehDono() || Date.now() < (S.fiscalAte || 0)) return true;
  if (pdvAtivo() && !S.loja.pinDono && S.op?.papel === 'dono') return true;   // sem senha criada ainda: não trava o caixa
  if (!S.loja.pinDono) { toast('Isso precisa do dono. Peça pra ele criar a senha do dono em Ajustes.', 'aviso', 5000); return false; }
  const r = await formulario({
    titulo: 'Senha do dono', ok: 'Autorizar',
    campos: [
      { tipo: 'html', id: 'h', html: `<p class="suave" style="margin:0 0 12px">${esc(motivo)}</p>` },
      { id: 'pin', label: 'Senha do dono', tipo: 'pin', obrig: true, auto: true, grande: true },
    ],
  });
  if (!r) return false;
  if (await conferePin(r.pin)) { S.fiscalAte = Date.now() + 90e3; return true; }
  return false;
}

/* ---------------- Pix da loja: QR com o valor certinho (padrão BR Code do Banco Central) ---------------- */
function crc16(t) { let c = 0xFFFF; for (let i = 0; i < t.length; i++) { c ^= t.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
const semAc = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').trim();
function pixPayload(chave, nome, cidade, valor) {
  const f = (id, v) => id + String(v.length).padStart(2, '0') + v;
  let k = String(chave || '').trim(); if (/^\(?\d{2}\)?\s?9?\d{4}-?\d{4}$/.test(k)) k = '+55' + k.replace(/\D/g, ''); else if (/^[\d.\-\/]+$/.test(k)) k = k.replace(/\D/g, '');
  const conta = f('00', 'br.gov.bcb.pix') + f('01', k);
  let t = f('00', '01') + f('26', conta) + f('52', '0000') + f('53', '986') + (valor > 0 ? f('54', r2(valor).toFixed(2)) : '') + f('58', 'BR') + f('59', (semAc(nome) || 'LOJA').slice(0, 25).toUpperCase()) + f('60', (semAc(cidade) || 'BRASIL').slice(0, 15).toUpperCase()) + f('62', f('05', '***')) + '6304';
  return t + crc16(t);
}
const pixDaLoja = () => S.loja?.pix ? { chave: S.loja.pix, nome: DEMO ? S.loja.nome : S.loja.pix_nome || S.loja.nome, cidade: (S.loja.cidade || '').split(/\s*-\s*/)[0] || 'Brasil' } : null;

/* ---------------- Tela do cliente (segundo monitor ou tablet virado pro cliente) ----------------
   O caixa manda o que está na venda; a tela mostra os itens, o total, o QR do Pix e o troco. */
let canalCli = null; try { canalCli = new BroadcastChannel('mc_cliente'); } catch { }
let estCli = {};
// Vitrine da tela do cliente: produtos com foto (ou o desenho), promoção de hoje e o que acabou de sair do forno
const emojiDe = () => '';
const quentes = () => { try { const q = JSON.parse(LS.getItem(chave('quentes')) || '{}'); const ag = Date.now(); for (const k in q) if (ag - q[k] > 45 * 60000) delete q[k]; return q; } catch { return {}; } };
function marcarQuente(pid) { const q = quentes(); q[pid] = Date.now(); try { LS.setItem(chave('quentes'), JSON.stringify(q)); } catch { } avisarCliente(); const p = S.produtos.find(x => x.id === pid); if (p) avisarTv({ forno: { nome: p.nome, foto: p.foto || '', em: Date.now() } }); }
function vitrineCli() {
  const q = quentes(), ct = contRapidos();
  const ps = S.produtos.filter(p => p.ativo !== false && +p.preco_venda > 0 && (p.foto || emojiDe(p.nome)) && (!ehPadaria() || !p.codigo || p.foto))
    .map(p => ({ p, peso: (q[p.id] ? 1000 : 0) + (promoHoje(p) ? 500 : 0) + (p.foto ? 50 : 0) + (ct[p.id] || 0) })).sort((a, b) => b.peso - a.peso).slice(0, 14);
  return ps.map(({ p }) => ({ nome: p.nome, foto: p.foto || '', emoji: emojiDe(p.nome), preco: precoPublico(p),
    ...(promoHoje(p) ? { de: brl(noModo(p, 'un').preco_venda), promo: p.promo.pct } : {}), ...(q[p.id] ? { quente: 1 } : {}) }));
}
function avisarCliente(extra = {}) {
  if (!canalCli) return;
  estCli = { loja: S.loja?.nome || '', logo: S.loja?.logo || '', cor: cfg().cor || '', itens: S.carrinho.slice(-7).map(i => ({ nome: i.nome, qtd: fmtQtd(i.qtd, i.unidade), total: brl(i.total), foto: i.foto || '', emoji: emojiDe(i.nome) })),
    n: S.carrinho.length, total: brl(totalCarrinho()), vitrine: vitrineCli(), ...extra };
  try { canalCli.postMessage(estCli); } catch { }
}
if (canalCli) canalCli.onmessage = e => { if (e.data === 'oi') { try { canalCli.postMessage(estCli); } catch { } } };
// ---------- TV do salão (padaria): pedidos das cadeiras, fornada saindo e vitrine com foto ----------
// Mesmo jeito da tela do cliente: tv.html escuta o canal "mc_tv" no mesmo navegador (TV no HDMI do caixa ou TV box com o sistema aberto).
let canalTv = null, estTv = null; try { canalTv = new BroadcastChannel('mc_tv'); } catch { }
function avisarTv(extra = {}) {
  if (!canalTv || !S.loja) return;
  // cardápio do balcão (o que se consome sentado): bebidas, salgados e doces com preço
  const grupos = [['Bebidas', /caf[eé]|suco|refrigerante|leite com|ch[aá]|vitamina/i], ['Salgados', /coxinha|pastel|esfiha|torta|empada|kibe|quibe|enroladinho|p[aã]o de queijo|misto|sandu/i], ['Doces e bolos', /bolo|sonho|rosca|biscoito|torta doce|pudim/i]];
  const cardapio = grupos.map(([t, re]) => ({ t, itens: S.produtos.filter(p => p.ativo !== false && +p.preco_venda > 0 && re.test(p.nome) && !/1l|lata|500g|200g/i.test(p.nome)).slice(0, 7)
    .map(p => ({ nome: p.nome.replace(/\s*\((fatia)\)/i, ' (fatia)'), preco: precoPublico(p), ...(promoHoje(p) ? { de: brl(noModo(p, 'un').preco_venda) } : {}) })) })).filter(g => g.itens.length);
  estTv = { loja: S.loja.nome || '', logo: S.loja.logo || '', cor: cfg().cor || '', cardapio, vitrine: vitrineCli(), ...(estTv?.forno && Date.now() - estTv.forno.em < 15 * 60000 ? { forno: estTv.forno } : {}), ...extra };
  try { canalTv.postMessage(estTv); } catch { }
}
if (canalTv) canalTv.onmessage = e => { if (e.data === 'oi') avisarTv(); };
function abrirTv() {
  const w = window.open('tv.html', 'mc_tv', 'popup,width=1280,height=720');
  if (!w) return toast('O navegador bloqueou a janela. Permita pop-ups pra este site.', 'aviso', 5000);
  toast('Arraste pra TV e aperte F11 (tela cheia). Na TV box, deixe o sistema aberto em outra aba.', 'ok', 6000); setTimeout(() => avisarTv(), 900);
}
setInterval(() => avisarTv(), 20000);
function abrirTelaCliente() {
  const w = window.open('cliente.html', 'mc_tela_cliente', 'popup,width=1024,height=700');
  if (!w) return toast('O navegador bloqueou a janela. Permita pop-ups pra este site.', 'aviso', 5000);
  toast('Arraste a janela pro monitor do cliente e aperte F11 nela', 'ok', 5000); setTimeout(() => avisarCliente(), 800);
}

/* Como o cliente paga no Pix: a loja escolhe uma vez neste computador e o caixa não decide nada na hora da venda */
const JEITOS_PIX = {
  placa: { ic: 'qr', t: 'Placa no balcão', x: 'O cliente lê o QR da placa e digita o valor. Não gasta papel nem precisa de aparelho.', faz: v => `Peça para o cliente ler a placa e digitar <b>${v}</b>. Confira no celular da loja.` },
  maquina: { ic: 'maquina', t: 'Na maquininha', x: 'A maquininha mostra o QR com o valor e avisa quando pagou. O mais seguro contra comprovante falso.', faz: v => `Digite <b>${v}</b> na maquininha, escolha Pix e espere ela aprovar.` },
  tela: { ic: 'cliente', t: 'Tela do cliente', x: 'Um segundo monitor virado para o cliente mostra o QR com o valor, sozinho.', faz: v => `O QR de <b>${v}</b> já está na tela do cliente. Confira no celular da loja.` },
  papel: { ic: 'imprimir', t: 'QR impresso', x: 'Sai na impressora de cupom, já com o valor.', faz: (v, ja) => ja ? `Entregue o papel ao cliente. Confira <b>${v}</b> no celular da loja.` : `Aperte <b>Imprimir o QR</b> e entregue ao cliente.` },
  aqui: { ic: 'celular', t: 'Nesta tela', x: 'Para quem vende pelo celular ou tablet: é só virar para o cliente.', faz: v => `Mostre o QR de <b>${v}</b> ao cliente. Confira no celular da loja.` },
};
function jeitoPix() { const j = LS.getItem(chave('pix_jeito')); if (JEITOS_PIX[j] && (S.loja?.pix || j === 'maquina') && (j !== 'tela' || modOn('telaCliente'))) return j; return !S.loja?.pix ? 'maquina' : ehCelular() ? 'aqui' : 'placa'; }
function escolherJeitoPix() {
  return new Promise(res => {
    const at = jeitoPix(), tem = !!S.loja?.pix, l = Object.entries(JEITOS_PIX).filter(([k]) => k !== 'tela' || (modOn('telaCliente') && !ehCelular()));
    const m = abrirModal({ titulo: 'Como o cliente paga no Pix?', larg: true, aoFechar: () => res(),
      corpo: `<p class="suave" style="margin:0 0 12px">Escolha uma vez. Este aparelho passa a usar sempre esse jeito.</p><div class="pj" role="radiogroup" aria-label="Como o cliente paga no Pix">${l.map(([k, j]) => { const falta = !tem && k !== 'maquina'; return `<button type="button" role="radio" data-j="${k}" aria-checked="${k === at}" ${falta ? 'disabled' : ''}><span class="pix-ic">${ic(j.ic)}</span><span><b>${j.t}</b><small>${falta ? 'Coloque a chave Pix da loja em Ajustes para usar.' : j.x}</small></span></button>`; }).join('')}</div>`,
      rodape: tem ? `<button class="bt" data-pl>${ic('imprimir')} Imprimir a placa do balcão</button>` : '' });
    $$('[data-j]', m.el).forEach(b => b.onclick = () => { LS.setItem(chave('pix_jeito'), b.dataset.j); m.fechar(); });
    $('[data-pl]', m.el)?.addEventListener('click', placaPix);
  });
}
/* Placa do Pix para o balcão: QR fixo, sem valor. O cliente lê e digita o valor; o caixa confere no celular da loja */
function placaPix() {
  const px = pixDaLoja(); if (!px) return toast('Coloque a chave Pix da loja em Ajustes primeiro', 'aviso');
  let svg = ''; try { svg = qrSvg(pixPayload(px.chave, px.nome, px.cidade, 0), { margem: 2 }); } catch (e) { console.warn(e); return toast('Não consegui montar o QR. Confira a chave Pix em Ajustes.', 'erro'); }
  imprimirFolha(`<!doctype html><html><head><meta charset="utf-8"><title>Placa do Pix</title><style>@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;font-family:Arial,Helvetica,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    body{display:grid;place-items:center;height:290mm}.p{width:140mm;padding:12mm;border:.6mm solid #111;border-radius:8mm;text-align:center;color:#111}h1{font-size:34pt}h2{font-size:17pt;margin-bottom:6mm;font-weight:600}.q svg{width:100mm;height:100mm;display:block;margin:0 auto 6mm}.t{font-size:15pt;line-height:1.4}.k{margin-top:5mm;font-size:12pt;color:#333;overflow-wrap:anywhere}</style></head><body>
    <div class="p"><h1>Pague com Pix</h1><h2>${esc(S.loja.nome)}</h2><div class="q">${svg}</div><p class="t">Abra o app do banco, leia o QR Code<br>e digite o valor da compra.</p><p class="k">${esc(px.nome)}<br>Chave: ${esc(px.chave)}</p></div></body></html>`);
}
/* ---------------- Etiquetas de preço da prateleira (folha A4) ---------------- */
function imprimirFolha(html) {
  const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch { } setTimeout(() => f.remove(), 60e3); }, 400);
}
async function etiquetasPreco() {
  const d7 = Date.now() - 7 * 864e5;
  const mudou = p => new Date(p.preco_alterado_em || p.criado_em || 0).getTime() >= d7;
  let filtro = S.produtos.some(mudou) ? 'mudou' : 'todos', marc = new Set();
  const m = abrirModal({ titulo: 'Etiquetas de preço da prateleira', larg: true,
    corpo: `<p class="suave" style="margin-top:0">Escolha os produtos e imprima numa folha A4 (21 etiquetas por folha). Recorte e coloque na prateleira.</p>
      <div class="chips" id="etF" style="margin-bottom:10px"><button class="chip" data-f="mudou">Preço mudou (7 dias)</button><button class="chip" data-f="todos">Todos</button></div>
      <div class="busca" style="margin-bottom:10px">${ic('busca')}<input id="etB" class="inp" placeholder="Buscar produto"></div><div id="etL" class="et-l"></div>`,
    rodape: `<span class="suave" id="etN" style="margin-right:auto"></span><button class="bt" id="etTodos">Marcar todos</button><button class="bt pri" id="etImp">${ic('imprimir')} Imprimir</button>` });
  const lista = () => {
    const t = $('#etB', m.el).value.trim();
    let ps = S.produtos.filter(p => +p.preco_venda > 0 && (filtro === 'todos' || mudou(p)));
    if (t) { const ids = new Set(buscarProdutos(t).map(p => p.id)); ps = ps.filter(p => ids.has(p.id)); }
    ps.sort((a, b) => a.nome.localeCompare(b.nome));
    $$('#etF .chip', m.el).forEach(b => b.classList.toggle('ativo', b.dataset.f === filtro));
    $('#etL', m.el).innerHTML = ps.map(p => `<label class="et-i"><input type="checkbox" data-et="${p.id}" ${marc.has(p.id) ? 'checked' : ''}>${mini(p.foto)}<span>${esc(p.nome)}</span><b class="num">${brl(p.preco_venda)}${p.unidade === 'kg' ? '/kg' : ''}</b></label>`).join('') || '<p class="suave">Nenhum produto aqui.</p>';
    $$('[data-et]', m.el).forEach(c => c.onchange = () => { c.checked ? marc.add(c.dataset.et) : marc.delete(c.dataset.et); cont(); });
    m.el._ps = ps; cont();
  };
  const cont = () => { $('#etN', m.el).textContent = marc.size ? `${marc.size} etiqueta${marc.size > 1 ? 's' : ''}` : ''; };
  $('#etF', m.el).onclick = e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; lista(); } };
  $('#etB', m.el).oninput = lista;
  $('#etTodos', m.el).onclick = () => { (m.el._ps || []).forEach(p => marc.add(p.id)); lista(); };
  $('#etImp', m.el).onclick = () => {
    const ps = S.produtos.filter(p => marc.has(p.id)); if (!ps.length) return toast('Marque pelo menos um produto', 'aviso');
    const cor = cfg().cor || '#2fbf71', reais = v => { const [r, c] = fmtN(v).split(','); return `<span class="rs">R$</span><span class="r">${r}</span><span class="c">,${c}</span>`; };
    imprimirFolha(`<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas</title><style>@page{size:A4;margin:8mm}*{box-sizing:border-box;margin:0;font-family:Arial,Helvetica,sans-serif}
      .f{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}.e{height:38mm;border:.3mm solid #222;border-radius:2mm;padding:2.5mm 3mm;display:flex;flex-direction:column;overflow:hidden;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .n{font-size:12pt;font-weight:700;line-height:1.15;text-transform:uppercase;height:2.3em;overflow:hidden}.p{margin-top:auto;display:flex;align-items:flex-start;gap:1mm;color:#000}
      .rs{font-size:12pt;font-weight:700;margin-top:2mm}.r{font-size:34pt;font-weight:900;line-height:1}.c{font-size:17pt;font-weight:900;margin-top:1mm}.u{font-size:10pt;font-weight:700;align-self:flex-end;margin-bottom:1.5mm}
      .b{display:flex;justify-content:space-between;font-size:7pt;color:#444;border-top:.8mm solid ${cor};padding-top:1mm;margin-top:1mm}</style></head><body><div class="f">
      ${ps.map(p => `<div class="e"><div class="n">${esc(p.nome)}</div><div class="p">${reais(p.preco_venda)}${p.unidade === 'kg' ? '<span class="u">/kg</span>' : ''}${doisModos(p) ? `<span class="u" style="margin-left:auto">${brl(p.preco_alt)}${p.unidade === 'kg' ? ' un' : '/kg'}</span>` : ''}</div><div class="b"><span>${esc(S.loja.nome)}</span><span>${esc(p.codigo || (p.codigo_balanca ? 'Balança ' + p.codigo_balanca : ''))}</span></div></div>`).join('')}
      </div></body></html>`);
  };
  lista();
}

/* ---------------- impressão ---------------- */
function imprimir(html) {
  const el = $('#impressao'); el.style.width = cfg().cupom.largura + 'mm'; el.innerHTML = html;
  // No programa do Windows imprime direto na impressora do cupom, sem abrir a janela de impressão
  if (window.desktop?.imprimirCom && /^COM:/.test(LS.getItem('mc_impressora') || '')) {   // mini impressora Bluetooth/USB pela porta COM
    setTimeout(async () => {
      const porta = LS.getItem('mc_impressora').slice(4);
      const r = await window.desktop.imprimirCom({ porta, b64: btoa(cupomTexto(el, cfg().cupom.largura >= 80 ? 48 : 32)) }).catch(er => ({ ok: false, erro: er.message }));
      if (r?.ok) toast(`Cupom enviado para a impressora (${porta}). Se não saiu papel, escolha a outra porta em Ajustes.`, 'ok', 6000);
      else toast(`A impressora (${porta}) não imprimiu: ${r?.erro || 'erro'}. Confira se está ligada e pareada, ou escolha a outra porta em Ajustes.`, 'erro', 9000);
    }, 60);
    return;
  }
  if (window.desktop?.imprimir) {
    setTimeout(async () => {
      // Sem impressora escolhida: usa a térmica se o Windows tiver uma; nunca manda o cupom pro "Print to PDF"
      let imp = LS.getItem('mc_impressora') || '';
      if (!imp && window.desktop.impressoras) {
        const ps = await window.desktop.impressoras().catch(() => []) || [];
        const virtual = n => /pdf|xps|onenote|fax|writer/i.test(n || '');
        const term = ps.find(x => /pos|58|80|t[eé]rmic|thermal|receipt|cupom|acoma|knup|elgin|bematech|epson tm|daruma|goojprt|xprinter|mini/i.test(x.name + ' ' + (x.displayName || '')) && !virtual(x.name));
        const pad = ps.find(x => x.isDefault);
        if (term) { imp = term.name; LS.setItem('mc_impressora', imp); }
        else if (!pad || virtual(pad.name)) { toast('Escolha a impressora do cupom em Ajustes → Impressora deste computador. Mini impressora Bluetooth (ex.: MPT-II) aparece como porta COM e não precisa de driver.', 'aviso', 9000); return; }
      }
      window.desktop.imprimir({ impressora: imp, largura: cfg().cupom.largura })
      .then(r => { if (r && r.ok === false) { toast('A impressão direta não funcionou. Escolha a impressora em Ajustes. Abrindo a janela de impressão…', 'aviso', 5000); window.print(); } })
      .catch(() => window.print());
    }, 60);
    return;
  }
  setTimeout(() => window.print(), 60);
}
function cabecalhoCupom() {
  const l = S.loja;
  return `${cfg().cupom.logo && l.logo ? `<img class="cp-logo" src="${esc(l.logo)}" alt="">` : ''}<div class="cp-c"><b class="cp-loja">${esc(l.nome)}</b>${l.cnpj ? `<div>CNPJ ${esc(l.cnpj)}</div>` : ''}${l.endereco ? `<div>${esc(l.endereco)}</div>` : ''}${l.telefone ? `<div>${esc(l.telefone)}</div>` : ''}</div><div class="cp-sep"></div>`;
}
// Cupom em texto puro ESC/POS (mini impressoras térmicas pela porta COM): lê o cupom já montado e alinha nas colunas do papel
function cupomTexto(el, cols) {
  const sa = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, ' ').replace(/\s+/g, ' ').trim();
  const quebra = t => { const out = []; t = sa(t); while (t.length > cols) { let i = t.lastIndexOf(' ', cols); if (i < cols / 2) i = cols; out.push(t.slice(0, i).trim()); t = t.slice(i).trim(); } if (t) out.push(t); return out; };
  const centro = t => ' '.repeat(Math.max(0, Math.floor((cols - t.length) / 2))) + t;
  const L = [], NEG = '\x1bE\x01', FIM = '\x1bE\x00';
  const anda = no => { for (const c of no.children) {
    const cl = c.classList, txt = sa(c.textContent);
    if (c.matches('img,svg,canvas,style,script')) continue;
    if (cl.contains('cp-sep')) { L.push('-'.repeat(cols)); continue; }
    if (cl.contains('cp-ass')) { L.push('', '', '_'.repeat(cols), ...quebra(txt).map(centro)); continue; }
    if (cl.contains('cp-l') && c.children.length >= 2) {
      const a = sa(c.children[0].textContent), b = sa(c.children[c.children.length - 1].textContent), neg = cl.contains('cp-tot');
      const linha = a.length + b.length + 1 <= cols ? a + ' '.repeat(cols - a.length - b.length) + b : null;
      if (linha) L.push(neg ? NEG + linha + FIM : linha); else { L.push(...quebra(a)); L.push(' '.repeat(Math.max(0, cols - b.length)) + b); }
      continue;
    }
    if ([...c.children].some(x => x.tagName === 'DIV')) { anda(c); continue; }
    if (!txt) continue;
    const ls = quebra(txt), negrito = c.querySelector('b') && c.textContent.trim() === c.querySelector('b').textContent.trim();
    (cl.contains('cp-c') ? ls.map(centro) : ls).forEach(x => L.push(negrito ? NEG + x + FIM : x));
  } };
  anda(el);
  return '\x1b@' + L.join('\n') + '\n\n\n\n';
}
function cupomHTML(v) {
  const fiado = v.pagamentos.some(p => p.forma === 'fiado');
  return `${cabecalhoCupom()}<div class="cp-c"><b>CUPOM NÃO FISCAL</b></div>
  <div class="cp-l"><span>${dataHora(v.criado_em)}</span><span>Nº ${numVenda(v) || v.id.slice(0, 6).toUpperCase()}</span></div><div>Operador: ${esc(v.operador_nome)}</div>
  ${v.status === 'cancelada' ? '<div class="cp-c"><b>*** VENDA CANCELADA ***</b></div>' : ''}<div class="cp-sep"></div>
  ${v.itens.map(i => `<div>${esc(i.nome)}</div><div class="cp-l"><span>${fmtQtd(i.qtd, i.unidade)} x ${fmtN(i.preco)}</span><span>${fmtN(i.total)}</span></div>`).join('')}
  <div class="cp-sep"></div><div class="cp-l"><span>Subtotal</span><span>${fmtN(v.subtotal)}</span></div>
  ${+v.desconto ? `<div class="cp-l"><span>Desconto</span><span>-${fmtN(v.desconto)}</span></div>` : ''}
  <div class="cp-l cp-tot"><span>TOTAL</span><span>${brl(v.total)}</span></div>
  ${v.pagamentos.map(p => `<div class="cp-l"><span>${NOME_FORMA[p.forma]}${p.parcelas > 1 ? ` ${p.parcelas}x de ${fmtN(p.parcela)}${p.juros > 0 ? ' c/ juros' : ' s/ juros'}` : ''}</span><span>${fmtN(p.valor)}</span></div>`).join('')}
  ${+v.troco ? `<div class="cp-l"><span>Troco</span><span>${fmtN(v.troco)}</span></div>` : ''}
  ${v.cliente_nome ? `<div class="cp-sep"></div><div>Cliente: ${esc(v.cliente_nome)}</div>${fiado ? '<div>Valor lançado na caderneta (fiado)</div><div class="cp-ass">Assinatura do cliente</div>' : ''}` : ''}
  <div class="cp-sep"></div><div class="cp-c">${esc(cfg().cupom.msg)}</div><div class="cp-c cp-mini">Sistema HR Smart</div>`;
}

/* ---------------- câmera (celular) ---------------- */
async function lerCamera() {
  if (!('BarcodeDetector' in window)) { toast('Este navegador não lê código pela câmera. Use o Chrome no Android ou o leitor USB.', 'aviso', 4500); return null; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); }
  catch { toast('Não foi possível abrir a câmera.', 'erro'); return null; }
  const formatos = await BarcodeDetector.getSupportedFormats();
  const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'qr_code'].filter(f => formatos.includes(f)) });
  return new Promise(res => {
    let ativo = true;
    const m = abrirModal({
      titulo: 'Aponte para o código de barras', corpo: `<div class="cam-box"><video playsinline muted></video><div class="mira"></div></div>`,
      aoFechar: r => { ativo = false; stream.getTracks().forEach(t => t.stop()); res(r || null); },
    });
    const vid = $('video', m.el); vid.srcObject = stream; vid.play();
    const ler = async () => {
      if (!ativo) return;
      try { const r = await det.detect(vid); if (r.length) { bip(true); m.fechar(r[0].rawValue); return; } } catch { }
      setTimeout(ler, 180);
    };
    vid.onloadeddata = ler;
  });
}

/* =====================================================================
   ENTRADA — login Google, código da equipe, convite do painel HR Smart, sistema suspenso
   ===================================================================== */
const SS = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } } };
const slug = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
const telLimpo = t => { let d = String(t || '').replace(/\D/g, ''); if (d && d.length <= 11) d = '55' + d; return d; };
const telBonito = t => { const d = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return t || ''; };
const waLink = (tel, msg) => `https://wa.me/${telLimpo(tel)}?text=${encodeURIComponent(msg)}`;
const prim = n => String(n || '').trim().split(/\s+/)[0] || '';
const LOGO_HR = '<img src="icons/icon-192.png" alt="">';
// na demonstração leva o ?demo junto, com a loja e o ramo: sem isso o celular da cliente abria um mercadinho ou pedia o login de verdade
const linkDono = () => { const u = new URL('dono/', location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '')); return u.href + (DEMO ? '?demo' + (DEMO_LOJA ? '&loja=' + encodeURIComponent(DEMO_LOJA) : '') + (DEMO_TIPO ? '&tipo=' + DEMO_TIPO : '') : ehPadaria() ? '?app=padaria' : ''); }; // padaria instala como "Minha padaria"
const logoMerc = () => S.loja?.logo ? `<img src="${esc(S.loja.logo)}" alt="">` : LOGO_HR;
const GOOGLE = '<svg viewBox="0 0 48 48" class="ic"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function telaCheia(html) { $('#app').innerHTML = `<div class="tela-cheia"><div class="caixa-login">${html}</div></div>`; }
async function entrarGoogle() { try { await DB.login(); } catch (e) { console.error(e); toast('Não foi possível entrar: ' + (e.code || e.message), 'erro'); } }
const blocoCodigo = () => `<details class="cod-in"><summary>${ic('cadeado')} Tenho um código de acesso</summary><div class="cod-row"><input id="codIn" class="inp" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Ex.: K7M2QX"><button class="bt pri" id="usarCodigo">Entrar</button></div><small class="suave">O dono do mercadinho gera o código em Ajustes → Equipe.</small></details>`;
function ligarComuns() {
  $('#usarCodigo')?.addEventListener('click', () => {
    const c = ($('#codIn').value || '').replace(/\s/g, '').toUpperCase(); if (c.length < 5) return toast('Digite o código que o dono mandou', 'erro');
    SS.set('mc_entrada', c); if (DB.user) location.reload(); else entrarGoogle();
  });
  $('#btGoogle')?.addEventListener('click', entrarGoogle);
  $$('[data-sair]').forEach(b => b.onclick = () => DB.logout());
}
function telaLogin() {
  telaCheia(`<div class="marca">${MARCA_DEMO || DEMO_TIPO === 'padaria' ? `<img src="${esc(LOGO_DEMO())}" alt="" style="width:44px;height:44px;border-radius:50%">` : LOGO_HR}<div><b>${esc(DEMO_LOJA || (DEMO_TIPO === 'padaria' ? 'Padaria' : 'Mercadinho'))}</b><small>Sistema HR Smart</small></div></div>
    <h2>${DEMO_TIPO === 'padaria' ? 'O sistema da sua padaria' : DEMO_LOJA ? 'O sistema do seu mercadinho' : 'Caixa, estoque e fiado'}</h2>
    <p class="suave">Bipe os produtos, receba no dinheiro, Pix, cartão ou fiado e feche o caixa. No computador e no celular, tudo junto, mesmo quando a internet cai.</p>
    <button class="bt grande bloco btn-google" id="btGoogle">${GOOGLE}${DEMO ? 'Entrar e testar o sistema' : 'Entrar com Google'}</button>
    ${DEMO ? `<p class="dica" style="margin-top:12px">${DEMO_LOJA ? `Demonstração montada para o ${esc(DEMO_LOJA)}, com produtos de exemplo. Pode mexer à vontade: venda, fiado, balança e caixa.` : `Versão de teste com ${DEMO_TIPO === 'padaria' ? 'uma padaria' : 'um mercadinho'} de exemplo. Pode mexer à vontade: os dados ficam só neste aparelho.`}</p>`
      : `${blocoCodigo()}<a class="bt bloco" href="index.html?demo" style="margin-top:10px">Ver a demonstração</a>`}
    <p class="suave" style="margin:14px 0 0;font-size:14px;text-align:center"><a href="privacidade.html" style="color:inherit">Privacidade e termos de uso</a>${DEMO ? ' · <a href="demo/padaria/creditos.html" style="color:inherit">Créditos das fotos</a>' : ''}</p>`);
  ligarComuns();
}
function telaErro(msg) { telaCheia(`<h2>Ops</h2><p class="suave">${esc(msg)}</p><button class="bt pri bloco" onclick="location.reload()">Tentar de novo</button>`); }

// ---------- Código da equipe (/entradas/{codigo}, vale 15 min e uma vez só) ----------
(() => { try { const c = new URLSearchParams(location.search).get('entrar'); if (c) { SS.set('mc_entrada', c.trim().toUpperCase()); history.replaceState(null, '', location.pathname); } } catch { } })();
const codEntrada = () => SS.get('mc_entrada');
async function telaEntrada(ac) {
  const cod = codEntrada(), e = await DB.get('/entradas', cod).catch(() => null);
  if (ac) { SS.set('mc_entrada', null); return false; } // já faz parte de uma empresa
  const ok = e && e.sistema === 'mercadinho' && !e.usadoPor && Date.now() < e.expiraMs;
  if (!ok) {
    SS.set('mc_entrada', null);
    telaCheia(`<h2>${e?.usadoPor ? 'Esse código já foi usado' : e && e.sistema !== 'mercadinho' ? 'Esse código é de outro sistema' : e ? 'Esse código venceu' : 'Código não encontrado'}</h2>
      <p class="suave">${e ? 'O código vale só 15 minutos e uma vez. Peça pro dono gerar outro em Ajustes → Equipe.' : 'Confira as letras e tente de novo, ou peça um código novo pro dono.'}</p>
      ${blocoCodigo()}<button class="bt bloco" data-sair style="margin-top:10px">Usar outro Gmail</button>`);
    $('.cod-in')?.setAttribute('open', ''); ligarComuns(); return true;
  }
  const min = Math.max(0, Math.ceil((e.expiraMs - Date.now()) / 60e3));
  telaCheia(`<div class="marca">${LOGO_HR}<div><b>${esc(e.empresa || 'Mercadinho')}</b><small>Sistema HR Smart</small></div></div>
    <span class="tag verde">${ic('ok')} Convite do ${esc(e.empresa || 'mercadinho')}</span>
    <h2 style="margin-top:10px">Oi, ${esc(prim(e.nome))}!</h2>
    <p class="suave">Você vai entrar como <b>caixa</b>: vende, recebe fiado e abre e fecha o caixa.<br>Gmail: <b>${esc(DB.user.email)}</b></p>
    <button class="bt pri grande bloco" id="aceitar">${ic('ok')} Entrar no ${esc(e.empresa || 'mercadinho')}</button>
    <button class="bt bloco" data-sair style="margin-top:10px">Usar outro Gmail</button>
    <p class="suave" style="font-size:13px;text-align:center">Este convite vale por mais ${min} min</p>`);
  ligarComuns();
  $('#aceitar').onclick = async ev => {
    ev.target.disabled = true;
    const ac2 = { bid: e.bid, papel: e.papel, nome: e.nome || DB.user.nome || '', entrada: cod, sistema: 'mercadinho' };
    try {
      await DB.batch([{ op: 'set', col: '/acessos', id: DB.user.email, data: ac2 }, { op: 'set', col: '/entradas', id: cod, data: { usadoPor: DB.user.email, usadoEm: agoraISO() }, merge: true }], { esperar: true });
      SS.set('mc_entrada', null); location.reload();
    } catch (err) { console.error(err); ev.target.disabled = false; toast('Não deu pra entrar: o código pode ter vencido. Peça outro pro dono.', 'erro', 5000); }
  };
  return true;
}

// ---------- Convite do painel HR Smart (/convites/{codigo}, tipo 'mercadinho') ----------
const CONVITE = (() => { try { const c = new URLSearchParams(location.search).get('convite'); if (c) SS.set('mc_convite', c); return c || SS.get('mc_convite'); } catch { return null; } })();
async function telaCriar() {
  let cv = null;
  if (CONVITE) cv = DEMO ? { tipo: 'mercadinho', empresa: 'Meu Mercadinho', usado: false } : await DB.get('/convites', CONVITE).catch(() => null);
  const outroGmail = cv && cv.email && cv.email !== DB.user.email;
  const outroTipo = cv && cv.tipo !== 'mercadinho';
  const valido = cv && !outroTipo && !cv.usado && !cv.cancelado && (!cv.validoAte || cv.validoAte >= hojeStr()) && !outroGmail;
  // Sem link de acesso: é dono querendo conhecer (pede o teste grátis) ou é do caixa (usa o código)
  if (!cv && !DEMO && window.HRTeste) {
    const pad = localStorage.getItem('mc_segmento') === 'padaria' || /[?&]app=padaria\b/.test(location.search); telaCheia('');
    return HRTeste.abre({ alvo: $('.caixa-login'), sistema: pad ? 'padaria' : 'mercadinho', user: DB.user, banco: { get: (c, i) => DB.get(c, i), cria: (c, i, d) => DB.set(c, i, d, false, { esperar: true }), token: () => DB.token() }, classes: { pri: 'bt pri grande bloco', sec: 'bt bloco' }, privacidade: '../kit/teste/privacidade.html',
      extra: `<p class="hrt-m">Trabalha no caixa? Peça o código para o dono:</p>${blocoCodigo()}<button class="bt bloco" data-sair>Usar outro Gmail</button>`, depois: ligarComuns,
      liberado: c => { SS.set('mc_convite', c); location.href = location.pathname + (pad ? '?app=padaria' : ''); } });
  }
  if (!valido) {
    telaCheia(`<h2>Olá, ${esc(prim(DB.user.nome))}!</h2>
      <p class="suave">O Gmail <b>${esc(DB.user.email)}</b> ainda não faz parte de nenhum mercadinho.</p>
      <div class="dica"><b>${outroGmail ? `Este link é do Gmail ${esc(cv.email)}` : outroTipo ? 'Este link é de outro sistema da HR Smart' : cv?.usado ? 'Este link de acesso já foi usado' : cv ? 'Este link de acesso venceu ou foi cancelado' : 'Pra criar um mercadinho novo, precisa do link de acesso da HR Smart'}</b><br>
      ${outroGmail ? 'Toque em “Usar outro Gmail” e entre com o Gmail certo. ' : ''}Se você vai trabalhar no caixa, peça pro dono o <b>código de acesso</b> (vale 15 min) e digite abaixo.</div>
      ${blocoCodigo()}
      ${cv?.contato ? `<a class="bt pri bloco" target="_blank" rel="noopener" href="${waLink(cv.contato, 'Oi! Quero o sistema do mercadinho da HR Smart.')}" style="margin-top:10px">${ic('whats')} Falar com a HR Smart</a>` : ''}
      <button class="bt bloco" data-sair style="margin-top:10px">Usar outro Gmail</button>`);
    ligarComuns(); return;
  }
  const m = cv.modelo || {};
  telaCheia(`<span class="tag verde">${ic('ok')} Link de acesso da HR Smart</span>
    <h2 style="margin-top:10px">Bem-vindo, ${esc(prim(DB.user.nome))}!</h2>
    <p class="suave">Vamos criar ${m.segmento === 'padaria' ? 'a sua padaria' : 'o seu mercadinho'}. O Gmail <b>${esc(DB.user.email)}</b> vai ser o dono (acesso a tudo).</p>
    <form id="fCriar">
      ${campoHTML({ id: 'cNome', label: m.segmento === 'padaria' ? 'Nome da padaria' : 'Nome do mercadinho', valor: cv.empresa || m.nome || '', obrig: true })}
      ${campoHTML({ id: 'cZap', label: m.segmento === 'padaria' ? 'WhatsApp da padaria' : 'WhatsApp do mercadinho', tipo: 'tel', valor: telBonito(cv.whatsapp || ''), ph: '(74) 9 9999-9999' })}
      ${campoHTML({ id: 'cCidade', label: 'Cidade', valor: cv.cidade || '', ph: 'Pilão Arcado - BA' })}
      ${campoHTML({ id: 'cEnd', label: 'Endereço (sai no cupom)', valor: m.endereco || '' })}
      <button class="bt pri grande bloco" type="submit">${m.segmento === 'padaria' ? 'Criar minha padaria' : 'Criar meu mercadinho'}</button>
    </form><button class="bt bloco" data-sair style="margin-top:10px">Usar outro Gmail</button>`);
  ligarComuns();
  $('#fCriar').onsubmit = async ev => {
    ev.preventDefault();
    const nome = $('#f_cNome').value.trim(); if (!nome) return toast('Informe o nome do mercadinho', 'erro');
    const bid = cv.bid || slug(nome) || 'mercadinho';
    const bt = $('#fCriar button[type=submit]'); bt.disabled = true;
    const zap = telLimpo($('#f_cZap').value) || cv.whatsapp || '';
    try {
      await DB.criarMercadinho(bid, {
        nome, logo: m.logo || '', whatsapp: zap, telefone: telBonito(zap), cidade: $('#f_cCidade').value.trim() || cv.cidade || '',
        endereco: $('#f_cEnd').value.trim(), cnpj: m.cnpj || '', equipePrevista: (m.equipe || []).filter(Boolean),
        config: { ...(m.segmento ? { segmento: m.segmento } : {}), modulos: {}, cupom: { largura: +m.largura || 58, auto: !!m.cupomAuto, msg: m.msgCupom || CFG_PADRAO.cupom.msg }, balanca: { ...CFG_PADRAO.balanca, ativa: m.balanca !== false }, descontoCaixaPct: m.descontoCaixaPct ?? 5, validadeDias: 15 },
      }, cv.id || CONVITE);
      SS.set('mc_convite', null); location.href = location.pathname;
    } catch (e) { console.error(e); bt.disabled = false; toast('Erro ao criar: ' + (e.code || e.message), 'erro', 6000); }
  };
}
function telaOutroSistema() {
  telaCheia(`<h2>Este Gmail é de outro sistema</h2>
    <p class="suave">O Gmail <b>${esc(DB.user.email)}</b> já está ligado a outro sistema da HR Smart (por exemplo, uma barbearia). Cada Gmail só pode estar em uma empresa.</p>
    <p class="suave">Para usar o mercadinho, entre com outro Gmail.</p>
    <button class="bt pri bloco" data-sair>Usar outro Gmail</button>`);
  ligarComuns();
}

// ---------- Mensalidade e bloqueio (/licencas/{bid}, gravado pelo painel HR Smart) ----------
async function carregarLicenca() {
  if (!DB.bid) return;
  try {
    if (DEMO && DEMO_LOJA) S.lic = null;   // apresentação pro cliente: sem aviso de mensalidade
    else if (DEMO) { const h = hojeStr(); S.lic = { empresa: 'HR Smart', mes: h.slice(0, 7), venc: h.slice(0, 8) + '10', valor: 49.9, status: h.slice(8) > '10' ? 'atrasada' : h.slice(8) >= '05' ? 'vence' : 'aberta', lembrete: true, pix: '', contato: '' }; }
    else S.lic = await DB.get('/licencas', DB.bid);
  } catch { S.lic = S.lic || null; } // não leu agora: vale a última resposta
  const te = window.HRPedido?.teste(S.lic, S.loja?.criadoEm); if (te && te.falta < 1 && !S.lic.bloqueado) Object.assign(S.lic, { bloqueado: true, motivo: 'Para continuar usando, fale com a HR Smart.' }); // acabou o teste grátis
  if (S.lic?.bloqueado) return telaSuspensa(); if (te && !DEMO && S.op?.papel === 'dono' && !travado()) HRPedido.avisaTeste(te, cfgPedido());
  pintarAvisos();
}
// Liberou no painel: a tela volta sozinha, sem fechar e abrir
let vigiaSusp = 0;
function esperaLiberar() { if (vigiaSusp || DEMO) return; vigiaSusp = setInterval(async () => { if (document.visibilityState !== 'visible') return; const l = await DB.get('/licencas', DB.bid).catch(() => undefined); if (l === undefined || l?.bloqueado) return; const t = window.HRPedido?.teste(l, S.loja?.criadoEm); if (!t || t.falta > 0) location.reload(); }, 60e3); }
function telaSuspensa() {
  esperaLiberar();
  Object.values(unsubs).forEach(u => { try { u?.(); } catch { } }); S._montado = false; fecharTudo();
  telaCheia(`<div class="marca">${logoMerc()}<div><b>${esc(S.loja?.nome || 'Mercadinho')}</b><small>Sistema HR Smart</small></div></div>
    <h2>${S.lic.plano === 'teste' ? 'Seu teste grátis terminou' : 'Sistema suspenso'}</h2>
    <p class="suave">${esc(S.lic.motivo || 'O acesso a este sistema está suspenso no momento.')}</p>
    <p class="suave">Seus dados estão guardados e voltam assim que for liberado.</p>
    ${S.lic.contato ? `<a style="text-decoration:none" class="bt pri grande bloco" target="_blank" rel="noopener" href="${waLink(S.lic.contato, 'Oi! O sistema do ' + (S.loja?.nome || 'mercadinho') + ' ' + (S.lic.plano === 'teste' ? 'terminou o teste grátis e quero continuar.' : 'está suspenso. Pode me ajudar?'))}">${ic('whats')} Falar com a HR Smart</a>` : ''}
    <button class="bt bloco" data-sair style="margin-top:10px">Sair</button>`);
  ligarComuns();
}
function bannerLic() {
  const l = S.lic; if (DEMO || !l || !ehDono() || !l.lembrete || !['vence', 'hoje', 'atrasada'].includes(l.status) || l.informado) return '';
  const d = diasAte(l.venc), quando = d < 0 ? `venceu dia ${dataCurta(l.venc + 'T12:00')}` : d === 0 ? 'vence hoje' : `vence dia ${dataCurta(l.venc + 'T12:00')}`;
  return `<button class="lic-b ${d < 0 ? 'atr' : ''}" id="verLic"><span class="lic-i">${ic('caixa')}</span><span><b>Mensalidade do sistema · ${quando}</b><small>${l.valor ? brl(l.valor) : ''}${l.valor && l.permuta ? ' + ' : ''}${esc(l.permuta || '')} · HR Smart</small></span><i class="bt peq pri">Pagar com Pix</i></button>`;
}
function verLic() {
  const l = S.lic; if (!l) return;
  let qr = ''; if (l.pix) { try { qr = qrSvg(l.pix); } catch { } }
  const m = abrirModal({
    titulo: 'Mensalidade do sistema',
    corpo: `<div class="res">
      <div class="res-l"><span>Vencimento</span><b>${l.venc ? new Date(l.venc + 'T12:00').toLocaleDateString('pt-BR') : '—'}</b></div>
      ${l.permuta ? `<div class="res-l"><span>Permuta</span><b>${esc(l.permuta)}</b></div>` : ''}
      <div class="res-l tot"><span>Valor</span><b class="num">${brl(l.valor || 0)}</b></div></div>
      ${l.pix ? `<div class="lic-pix"><div class="lic-qr">${qr}</div><p class="suave">Abra o app do banco → Pix → Ler QR Code, ou copie o código.</p><button class="bt" id="copPix">${ic('copiar')} Copiar Pix copia e cola</button></div>` : DEMO ? '<p class="suave">No sistema real aparece aqui o QR Code do Pix com o valor certo.</p>' : ''}`,
    rodape: `${l.contato ? `<a class="bt" target="_blank" rel="noopener" href="${waLink(l.contato, 'Oi, Hangel! Sobre a mensalidade do sistema do mercadinho:')}">${ic('whats')} Falar com a HR Smart</a>` : ''}<button class="bt pri" id="jaPaguei">${ic('ok')} Já paguei</button>`,
  });
  $('#copPix', m.el)?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(l.pix); toast('Pix copiado'); } catch { prompt('Copie o Pix:', l.pix); } });
  $('#jaPaguei', m.el).onclick = async () => {
    try {
      if (!DEMO) await DB.set('/licencas', DB.bid, { informado: true, informadoEm: agoraISO(), informadoPor: DB.user.email }, true, { esperar: true });
      S.lic = { ...S.lic, informado: true }; m.fechar(); pintarAvisos(); toast('Obrigado! A HR Smart vai confirmar o pagamento');
    } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); }
  };
}
const NT = hrNatalChave({ le: () => S.loja?.config?.natal, leAno: () => S.loja?.config?.anonovo, dono: () => !!S.loja && ehDono(), demo: DEMO, opc: () => ({ nome: S.loja.nome, logo: S.loja.logo, cor: S.loja.config?.cor }), salva: async (v, q) => { await API.salvarLoja({ config: mesclar(S.loja.config || {}, { [q]: v }) }); pintarAvisos(); }, avisa: toast });
function pintarAvisos() {
  if (S.loja) NT.aplica();
  const el = $('#avisos'); if (!el) return;
  el.innerHTML = bannerLic() + (S.tour != null ? '' : boxAjuda());
  $('#verLic')?.addEventListener('click', verLic);
  $('#ajOk')?.addEventListener('click', () => { LS.setItem(chaveAjuda(), '1'); pintarAvisos(); });
  $('#ajTog')?.addEventListener('click', () => { S._ajAberta = S._ajAberta === telaAjuda() ? null : telaAjuda(); pintarAvisos(); });
  $('#ajVer')?.addEventListener('click', () => tourTela(telaAjuda()));
}

// ---------- Ajuda de cada tela (some no "Entendi" e volta no "?") ----------
// no Modo PDV a tela é outra: tem card e passos próprios (só na demonstração; no caixa de verdade a tela fica limpa)
const telaAjuda = () => pdvAtivo() ? 'pdv' : S.pagina;
const AJUDA = {
  pdv: { t: 'Modo PDV: o caixa em tela cheia', l: ['Bipe ou digite o nome: o produto entra e o total soma sozinho.', 'As teclas de baixo fazem tudo sem mouse: <b>F2</b> finaliza, <b>F3</b> põe em espera, <b>F8</b> tira o último.', '<b>Fiscal (F12)</b> pede a senha do dono para cancelar item, mudar preço ou sair desta tela.'] },
  producao: { t: 'Produção: quanto fazer e quanto sobrou', l: ['Cada fornada que sai, toque em <b>Saiu fornada</b>: o estoque do pão sobe sozinho.', 'No fim do dia, lance o que sobrou ou se perdeu em <b>Sobra / perda</b> (jogou fora, doou, virou farinha de rosca).', 'A coluna <b>Fazer amanhã</b> mostra quanto vendeu em média nos últimos 7 dias: produza isso e pare de jogar pão fora.'] },
  comandas: { t: 'Comandas: a atendente anota, o caixa recebe', l: ['Cliente pediu no balcão e vai esperar sentado? Toque em <b>Nova comanda</b> e escreva a cadeira (ex.: <b>Cadeira 3</b>).', 'O pedido aparece em <b>Levar na cadeira</b> (com aviso no que precisa esquentar): pegue na vitrine, leve e toque em <b>Entreguei</b>.', 'Vá lançando o que ele pega: toque no produto ou digite o nome. A comanda fica salva em todos os aparelhos.', 'No caixa, toque em <b>Puxar comanda</b>, digite o número e receba. A comanda fecha sozinha quando a venda é feita.'] },
  encomendas: { t: 'Encomendas: bolos, salgados e pedidos pra festa', l: ['Anote o pedido do cliente com o dia de entregar e o sinal que ele pagou.', 'No dia, a encomenda aparece em <b>Hoje</b>. Quando ficar pronta, toque em <b>Pronta</b> e avise o cliente no WhatsApp.', 'Na entrega, receba o que falta e marque <b>Entregue</b>.'] },
  vender: { t: 'O caixa: vender em segundos', l: ['Bipe o código de barras do produto (ou digite o nome). Ele entra na lista e o total vai somando.', 'Produto por quilo? Toque nele e digite <b>o valor que a balança mostra</b> ou o peso.', 'Vai levar vários iguais? Digite <b>3*</b> e bipe: entram 3 de uma vez.', 'Terminou? <b>Finalizar venda</b> (tecla F2), escolha como o cliente pagou e pronto. O estoque baixa sozinho.', 'Produto sem cadastro? Venda como <b>item avulso</b> (F7).'] },
  produtos: { t: 'Produtos e estoque', l: ['Todos os produtos do mercadinho, com preço e quanto tem na prateleira.', '<b>Repor estoque</b> mostra o que está acabando. <b>Vencendo</b> mostra a validade perto.', 'Vende por unidade, por peso ou dos dois jeitos? Toque no produto e ligue as chaves em <b>Como vende</b>.', 'Chegou mercadoria? Toque em <b>Chegou mercadoria</b>, digite a quantidade, <b>*</b> e bipe uma unidade.'], caixa: ['Aqui você consulta preço e estoque.', 'Chegou mercadoria? Toque em <b>Chegou mercadoria</b>, digite quantas chegaram, <b>*</b> e bipe uma unidade (ex.: <b>30*</b>). Produto novo é cadastrado sozinho.'] },
  fiado: { t: 'Fiado: a caderneta do mercadinho', l: ['Quem compra fiado aparece aqui com quanto deve.', 'Toque no cliente pra ver as compras, <b>receber pagamento</b> ou <b>cobrar no WhatsApp</b>.', 'O limite de cada cliente avisa antes de passar do combinado.'] },
  caixa: { t: 'Abertura e fechamento do caixa', l: ['Mostra quanto foi vendido e quanto tem que ter de dinheiro na gaveta.', '<b>Sangria</b>: tirou dinheiro da gaveta. <b>Suprimento</b>: colocou mais troco.', 'No fim do dia, conte o dinheiro e toque em <b>Fechar caixa</b>: o sistema mostra se sobrou ou faltou.'] },
  relatorios: { t: 'Relatórios: como o mercadinho está indo', l: ['Faturamento, lucro, ticket médio e os produtos que mais vendem.', 'Escolha o período lá em cima. Tudo é calculado sozinho a partir das vendas.'] },
  ajustes: { t: 'Ajustes', l: ['Dados que saem no cupom, impressora, balança e a <b>senha do dono</b>.', '<b>Equipe</b>: gere um código para cada pessoa do caixa entrar com o Gmail dela.'] },
};
const chaveAjuda = () => `mc_aj_${telaAjuda()}_${ehDono() ? 'dono' : 'caixa'}`;
// Os textos de ajuda falam "mercadinho"; numa padaria, troca a palavra
const doRamo = t => !ehPadaria() ? t : String(t).replace(/do mercadinho/g, 'da padaria').replace(/o mercadinho/g, 'a padaria').replace(/um mercadinho/g, 'uma padaria').replace(/mercadinho/g, 'padaria');
function boxAjuda() {
  const tela = telaAjuda(), a0 = AJUDA[tela]; if (!a0 || (tela === 'pdv' && !DEMO) || LS.getItem(chaveAjuda()) === '1') return '';
  const a = { ...a0, t: doRamo(a0.t), l: (a0.l || []).map(doRamo), caixa: a0.caixa && a0.caixa.map(doRamo) };
  const l = (!ehDono() && a.caixa) || a.l;
  // card inteligente: fechado mostra só o título (1 linha); toca e abre a explicação, "Entendi" some
  const aberto = S._ajAberta === tela;
  return `<div class="aj-box aj-smart ${aberto ? 'aberto' : ''}"><button class="aj-cab" id="ajTog" aria-expanded="${aberto}"><span class="aj-ic">${ic('lampada')}</span><b>${a.t}</b><span class="aj-ver">${aberto ? 'fechar' : 'como funciona'}</span></button>
    ${aberto ? `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul><div class="aj-pe"><button class="bt peq" id="ajOk">Entendi, não mostrar mais</button><button class="bt peq pri" id="ajVer">${ic('play')} Me mostrar</button></div>` : ''}</div>`;
}
function fecharTudo() { while (pilha.length) pilha.at(-1).fechar(); }
async function sairConta() {
  if (!await confirmar('Sair do sistema neste aparelho?', 'Sair', true)) return;
  if (pendentes() || !navigator.onLine) { toast('Ainda há vendas esperando internet. Conecte e aguarde um pouco antes de sair.', 'erro', 5000); return; }
  DB.logout();
}

/* =====================================================================
   ESTRUTURA (menu)
   ===================================================================== */
/* ---------- Funções que ligam e desligam (Padrão HR princípio 50) ----------
   O básico (vender, produtos, caixa, relatórios, ajustes, app do dono) fica sempre ligado.
   O resto o dono liga em Ajustes › Funções do sistema. Loja nova começa só com o básico;
   loja antiga (sem "modulos" salvo) continua com tudo como estava. */
const MODULOS = [
  { id: 'fiado', ic: 'fiado', nome: 'Fiado (caderneta)', x: 'Ficha de cada cliente, limite e cobrança pelo WhatsApp.' },
  { id: 'comandas', ic: 'cadeira', nome: 'Comandas e pedido na cadeira', x: 'Cliente pede no balcão, senta, a atendente leva e ele paga na saída.', so: 'padaria' },
  { id: 'encomendas', ic: 'encomendas', nome: 'Encomendas', x: 'Bolos e salgados pra festa, com dia, hora e sinal pago.', so: 'padaria' },
  { id: 'producao', ic: 'fogo', nome: 'Produção e fornadas', x: 'Saiu fornada, timer do forno, sobras e promoção do fim do dia.', so: 'padaria' },
  { id: 'dividir', ic: 'pessoas', nome: 'Dividir a conta', x: 'Cada pessoa paga a sua parte: igual para todos ou pelo que consumiu.' },
  { id: 'contas', ic: 'conta', nome: 'Contas a pagar', x: 'Luz, gás, fornecedor: avisa antes de vencer no app do dono.' },
  { id: 'telaCliente', ic: 'cliente', nome: 'Tela do cliente', x: 'Monitor virado pro balcão: produtos, total e QR do Pix.' },
  { id: 'tv', ic: 'tv', nome: 'TV do salão', x: 'Vitrine com fotos, cardápio com preços e aviso de pão saindo.', so: 'padaria' },
];
const BASICO = ['Vender', 'Produtos', 'Caixa', 'Relatórios', 'App do dono'];
const modulosDaLoja = () => MODULOS.filter(m => !m.so || (m.so === 'padaria') === ehPadaria());
const modOn = id => { const md = S.loja?.config?.modulos; if (!md) return true; return !!md[id]; };   // sem "modulos" salvo = loja antiga: tudo ligado
const PAGINAS = [
  { id: 'vender', nome: 'Vender', titulo: 'Vender', tecla: 'F1' },
  { id: 'produtos', nome: 'Produtos', titulo: 'Produtos e estoque' },
  { id: 'fiado', nome: 'Fiado', titulo: 'Fiado' , mod: 'fiado' },
  { id: 'caixa', nome: 'Caixa', titulo: 'Caixa do dia' },
  { id: 'comandas', nome: 'Comandas', titulo: 'Comandas', padaria: true, mod: 'comandas' },
  { id: 'encomendas', nome: 'Encomendas', titulo: 'Encomendas', padaria: true, mod: 'encomendas' },
  { id: 'producao', nome: 'Produção', titulo: 'Produção', padaria: true, mod: 'producao' },
  // fora do menu: no computador do mercado fica só o do dia a dia; finanças ficam no app do dono (celular)
  { id: 'relatorios', nome: 'Relatórios', titulo: 'Relatórios', dono: true },
  { id: 'novas', nome: 'Funções novas', titulo: 'Funções novas', dono: true },
  { id: 'ajustes', nome: 'Ajustes', titulo: 'Ajustes da loja', dono: true, oculto: true },
];
// ===== Termos de uso (Padrão HR, 31/12/2026): só o dono, nunca na tela do caixa nem no meio de uma venda. "Agora não" pergunta de novo no outro dia.
const termosDe = () => ({ loja: S.loja.id || DB.bid, demo: DEMO, sistema: ehPadaria() ? 'padaria' : 'mercadinho', user: DB.user });
const termosQuando = t => new Date(t.em).toLocaleDateString('pt-BR', { timeZone: 'America/Bahia' });
async function pedeTermos(teste) {
  if (!S.loja || !ehDono() || (DEMO && teste !== 'teste') || S.termos?.em || S._termosVendo) return; S._termosVendo = true;
  try {
    S.termos = await TERMOS.le(termosDe());
    if (S.termos !== null || LS.getItem('hr_termos_depois') === ymd(new Date())) return;
    const ocupado = () => pilha.length || S.carrinho?.length || S.tour != null || document.hidden || document.activeElement?.value; // o campo de busca vazio não conta: ele fica sempre selecionado
    for (let n = 0; n < 60 && ocupado(); n++) await new Promise(k => setTimeout(k, 5000));
    if (ehDono() && !S.termos?.em && !ocupado()) telaTermos();
  } finally { S._termosVendo = false; }
}
function telaTermos() {
  const t = S.termos?.em ? S.termos : null, pode = S.termos === null, m = abrirModal({ titulo: 'Termos de uso', corpo: `
    <p class="suave" style="margin:0 0 14px">O combinado entre ${ehPadaria() ? 'a padaria' : 'o mercadinho'} e a HR Smart.</p>
    <ul class="tm-l">${TERMOS.RESUMO(ehPadaria() ? 'da sua padaria' : 'do seu mercadinho').map(([a, b]) => `<li>${ic('ok')}<span><b>${a}</b>${b}</span></li>`).join('')}</ul>
    <p class="tm-k">Isto é um resumo. Vale o texto completo: <a href="${TERMOS.LINK}" target="_blank" rel="noopener">termos de uso</a> e <a href="${TERMOS.PRIV}" target="_blank" rel="noopener">política de privacidade</a>.</p>
    ${t ? `<p class="tm-ok"><b>Aceitos em ${termosQuando(t)}</b> por ${esc(t.nome || t.email)}. Versão de ${TERMOS.VERSAO.split('-').reverse().join('/')}.</p>` : pode ? '<p class="tm-k">Ao aceitar, guardamos o seu nome, o seu e-mail, a data e a versão dos termos.</p>' : ''}`,
    rodape: pode ? `<button class="bt" id="tmDepois">Agora não</button><button class="bt pri" id="tmAceita">Li e aceito</button>` : '' });
  if (!pode) return;
  $('#tmDepois', m.el).onclick = () => { LS.setItem('hr_termos_depois', ymd(new Date())); m.fechar(); toast('Tudo bem. Está em Ajustes, em Termos de uso'); };
  $('#tmAceita', m.el).onclick = async e => {
    const bt = e.currentTarget; if (bt.disabled) return; bt.disabled = true; bt.textContent = 'Salvando…';
    try { S.termos = await TERMOS.aceita(termosDe()); m.fechar(); const l = $('#aTermos'); if (l) l.textContent = `Termos aceitos em ${termosQuando(S.termos)}`; toast('Termos aceitos. Obrigado!', 'ok'); }
    catch (er) { console.error(er); bt.disabled = false; bt.textContent = 'Li e aceito'; toast(['sem-internet', 'demorou', 'unavailable'].includes(er.code) ? 'Sem internet agora. Tente de novo quando voltar' : 'Não deu para salvar. Tente de novo mais tarde', 'erro'); }
  };
}
if (DEMO) window.__pedeTermos = () => pedeTermos('teste'); // só para o testes/termos.py
async function entrarAdmin() {
  if (!S.loja.pinDono) {
    toast('Crie a senha do administrador deste computador', 'aviso');
    sessionStorage.setItem('mc_admin', '1');
    if (!await trocarSenhaDono()) { sessionStorage.removeItem('mc_admin'); return; }
  } else {
    const r = await formulario({ titulo: 'Modo administrador', ok: 'Entrar', campos: [
      { tipo: 'html', id: 'h', html: `<p class="suave" style="margin:0 0 12px">Relatórios, preços, cadastro de produtos e ajustes da loja.${DEMO ? ' <b>Senha do teste: 1234</b>' : ''}</p>` },
      { id: 'pin', label: 'Senha do administrador', tipo: 'pin', obrig: true, auto: true, grande: true }] });
    if (!r) return;
    if (!await conferePin(r.pin)) return;
    sessionStorage.setItem('mc_admin', '1');
  }
  usoAdm = Date.now(); montarShell(); toast('Modo administrador · volta pro caixa ao fechar ou 10 min parado'); setTimeout(pedeTermos, 2500);
}
function sairAdmin(auto) {
  AJ.d = {}; sessionStorage.removeItem('mc_admin'); fecharTudo(); montarShell();
  toast(auto ? 'Ficou 10 minutos parado: voltou pro caixa' : 'Voltou para a tela do caixa');
}
let usoAdm = Date.now();
['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, () => { usoAdm = Date.now(); }, true));
setInterval(() => { if (S._montado && balcao() && !travado() && Date.now() - usoAdm > 10 * 60e3) sairAdmin(true); }, 30e3);
// Celular: até 5 itens na barra de baixo; o resto vai para "Mais"
const NAV_PRINCIPAL = () => ehPadaria() ? ['vender', 'comandas', 'encomendas', 'producao'] : ['vender', 'produtos', 'fiado', 'caixa'];
const navDividida = pags => {
  if (pags.length <= 5) return { baixo: pags, mais: [] };
  const baixo = NAV_PRINCIPAL().map(id => pags.find(p => p.id === id)).filter(Boolean);
  return { baixo, mais: pags.filter(p => !baixo.includes(p)) };
};
const segura = id => ['vender', 'produtos', 'fiado', 'caixa'].includes(id) ? ' data-segura' : '';
function linksBaixo(pags) {
  const { baixo, mais } = navDividida(pags);
  return baixo.map(p => `<a data-pag="${p.id}"${segura(p.id)}>${nic(p.id)}<span>${p.nome}</span></a>`).join('')
    + (mais.length ? `<a data-mais role="button" aria-label="Mais opções">${nic('menu')}<span>Mais</span></a>` : '');
}
function abrirMais(pags) {
  const { mais } = navDividida(pags);
  const m = abrirModal({ titulo: 'Mais', corpo: `<div class="mais-lista"><button class="bt bloco mais-it" data-irp>${ic('busca')}<span>Procurar tela ou ação</span></button><button class="bt bloco mais-it" data-loc>${ic('caixa')}<span>Localizar venda</span></button>${mais.map(p => `<button class="bt bloco mais-it" data-ir="${p.id}">${nic(p.id)}<span>${p.titulo}</span></button>`).join('')}<button class="bt bloco mais-it" data-sairconta>${ic('sair')}<span>Sair deste aparelho</span></button></div><div style="display:flex;justify-content:center;margin-top:8px">${window.HRLoja?.selo?.() || ''}</div>` });
  $('[data-sairconta]', m.el).onclick = () => { m.fechar(); sairConta(); };
  $('[data-irp]', m.el).onclick = () => { m.fechar(); setTimeout(() => window.HRIrPara?.abrir({ itens: itensIrPara() }), 40); };
  $('[data-loc]', m.el).onclick = () => { m.fechar(); localizarVenda(); };
  $$('[data-ir]', m.el).forEach(b => b.onclick = () => { m.fechar(); ir(b.dataset.ir); });
  $$(".mais-it", m.el).forEach(b => GS?.toca(b));
}
function montarShell() {
  try { const sg = ehPadaria() ? 'padaria' : 'mercadinho'; if (localStorage.getItem('mc_segmento') !== sg) { localStorage.setItem('mc_segmento', sg); if (sg === 'padaria') { const m = document.querySelector('link[rel="manifest"]'); if (m) m.setAttribute('href', 'manifest-padaria.json'); const t = document.querySelector('link[rel="apple-touch-icon"]'); if (t) t.setAttribute('href', '../kit/marca/apps/padaria-180.png'); } } } catch { } // nome/ícone certos na hora de instalar
  const pags = PAGINAS.filter(p => !p.oculto && (!p.dono || ehDono()) && (!p.padaria || ehPadaria()) && (!p.mod || modOn(p.mod)));
  const links = pags.map(p => `<a data-pag="${p.id}">${nic(p.id)}<span>${p.nome}</span>${p.tecla ? `<kbd>${p.tecla}</kbd>` : ''}</a>`).join('');
  $('#app').innerHTML = `<div class="shell">
    <aside class="lateral"><div class="marca">${logoMerc()}<div><b>${esc(S.loja.nome)}</b><small>${nomeSeg()} · HR Smart</small></div></div>
      ${window.HRIrPara ? `<button class="irp-bt" id="btIr">${ic('busca')}<span>Ir para</span><kbd>Ctrl K</kbd></button>` : ''}<nav class="nav" data-pilula="lat">${links}</nav>
      <div class="rodape">${balcao() ? (travado() ? `<button class="bt bloco adm-bt" data-adm="entrar">${ic('cadeado')} Modo administrador</button>` : `<div class="adm-on">${ic('cadeado')} Administrador</div><button class="bt bloco adm-bt sair" data-adm="sair">Voltar para o caixa</button>`) : ''}<div class="loja-nome">${esc(travado() ? 'Caixa' : S.op.nome)}</div><div class="op-papel">${travado() ? (ehPadaria() ? 'Computador da padaria' : 'Computador do mercado') : ehDono() ? 'Dono' : 'Caixa'}</div><button class="op-atual" data-sairconta>${ic('sair')} Sair</button>${window.HRLoja?.selo?.() || ''}</div></aside>
    <div class="principal"><header class="topo"><h1 id="titulo"></h1><span id="status"></span>${pdvLigado() && !pdvAtivo() ? '<button class="bt pri so-pc" id="btPdvVolta">Voltar ao PDV</button>' : ''}<button class="bt so-pc" id="btPdv" title="Modo PDV: tela só de bipar, para o computador do caixa">${ic('barras')} Modo PDV</button>${modOn('telaCliente') ? `<button class="bt-ic so-pc" id="btCli" title="Tela do cliente (segundo monitor)">${ic('cliente')}</button>` : ''}<button class="bt-ic so-pc" id="btTela" title="Tela cheia (F11)">${ic('telacheia')}</button>${ehDono() ? `<button class="bt-ic" data-pag="ajustes" title="Ajustes da loja (equipe, senha, marca, impressora)">${ic('ajustes')}</button>` : ''}<button class="bt-ic" id="btAjuda" title="Como usar esta tela">?</button><button class="bt-ic mob" data-sairconta title="Sair">${ic('sair')}</button></header>
      <div id="avisos"></div><main class="conteudo" id="main"></main></div>
    <nav class="navbaixo">${linksBaixo(pags)}</nav></div>`;
  if (window.HRVidro) { const nb = document.querySelector('.navbaixo'); if (nb) { HRVidro.aplicar(nb); HRVidro.lente(nb, 'a.ativo');
    // vidro claro quando o celular está no tema claro (acompanha a troca na hora)
    const mq = matchMedia('(prefers-color-scheme: light)'), tom = () => nb.classList.toggle('claro', mq.matches); tom(); mq.addEventListener?.('change', tom); } }
  $$('[data-pag]').forEach(a => a.onclick = () => ir(a.dataset.pag));
  $('.navbaixo [data-mais]')?.addEventListener('click', () => abrirMais(pags));
  $$('[data-sairconta]').forEach(b => b.onclick = sairConta);
  $$('[data-adm]').forEach(b => b.onclick = () => b.dataset.adm === 'entrar' ? entrarAdmin() : sairAdmin());
  if (travado()) $$('[data-sairconta]').forEach(b => { b.style.display = 'none'; });   // trocar de conta só no modo administrador
  $('#btIr')?.addEventListener('click', () => podeIrPara() && HRIrPara.abrir({ itens: itensIrPara() }));
  $('#btAjuda').onclick = () => { LS.removeItem(chaveAjuda()); pintarAvisos(); };
  $('#btCli')?.addEventListener('click', abrirTelaCliente);
  $('#btPdv').onclick = ligarPdv; $('#btPdvVolta')?.addEventListener('click', voltarPdv);
  $('#btTela').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch { toast('Aperte F11 para tela cheia', 'aviso'); } };
  if (DEMO) { const b = document.createElement('button'); b.className = 'bt tour-bt'; b.id = 'btTour'; b.title = 'Apresentação'; b.setAttribute('aria-label', 'Apresentação'); b.innerHTML = ic('play') + '<span>Apresentação</span>'; b.onclick = () => { S.tourTela = null; tour(0); }; $('#status')?.after(b); }
  aplicarMarca(); atualizarStatus(); ir(S.pagina); montarVivo(); ouvirResolvidos(); verNovidades();
  if (DEMO && S.tour != null) setTimeout(() => tour(S.tour), 50);
  else if (DEMO && !S._tourAuto && window.top === window && !pdvAtivo() && (new URLSearchParams(location.search).has('apresentar') || !conviteVisto())) { S._tourAuto = true; setTimeout(() => tour(0), 600); }
}
function atualizarStatus() {
  const el = $('#status'); if (!el) return;
  if (DEMO) { el.className = 'status demo'; el.innerHTML = '<i></i>Demonstração'; return; }
  const n = pendentes();
  if (!navigator.onLine) { el.className = 'status off'; el.innerHTML = `<i></i>Sem internet${n ? ` · ${n} na fila` : ''}`; }
  else if (n) { el.className = 'status off'; el.innerHTML = '<i></i>Enviando…'; }
  else { el.className = 'status'; el.innerHTML = '<i></i>Online'; }
}
const PG = {};
// ---- Gestos (kit/gestos, Padrão HR 62): ícones com gesto, puxar a linha e atalhos ao segurar o menu ----
const GS = window.HRGestos;
const GI = { vender: 'vender', produtos: 'produtos', fiado: 'fiado', caixa: 'caixa', comandas: 'comandas', encomendas: 'encomendas', producao: 'producao', relatorios: 'numeros', novas: 'novas', ajustes: 'ajustes', menu: 'mais' };
const nic = id => GS?.icones[GI[id]]?.replace('class="gi ', 'class="ic gi ') || ic(id);
const puxa = (d, e) => ` data-puxa="${esc(JSON.stringify({ ...(d ? { d } : {}), ...(e ? { e } : {}) }))}"`;
const prodDe = id => S.produtos.find(x => x.id === id);
const GA = {
  pxReceber: d => { const c = S.clientes.find(x => x.id === d.id); if (c) receberFiado(c); },
  pxCobrar: d => { const c = S.clientes.find(x => x.id === d.id); if (c) cobrarWA(c); },
  pxChegou: d => entradaMercadoria(prodDe(d.id)),
  pxVer: d => { const p = prodDe(d.id); if (p) verProduto(p); },
  atPreco: () => { ir('vender'); acaoPdv('preco'); },
  atAvulso: () => { ir('vender'); acaoPdv('avulso'); },
  atEspera: () => { ir('vender'); retomarEspera(); },
  atChegou: () => entradaMercadoria(),
  atNovoProd: () => editarProduto(null).then(p => p && S.pagina === 'produtos' && PG.produtos()),
  atAcabando: () => { prodFiltro.f = 'baixo'; prodFiltro.t = ''; ir('produtos'); },
  atNovoCli: () => editarCliente(null).then(c => c && S.pagina === 'fiado' && PG.fiado()),
  atDevendo: () => { cliFiltro.f = 'devendo'; cliFiltro.t = ''; ir('fiado'); },
  atSangria: () => { ir('caixa'); movimentoCaixa('sangria'); },
  atSuprimento: () => { ir('caixa'); movimentoCaixa('suprimento'); },
};
addEventListener('click', e => { const b = e.target.closest?.('[data-act]'), f = b && GA[b.dataset.act]; if (f) f(b.dataset); });
function atalhosDe(p) {
  const I = GS.icones, l = [];
  if (p === 'vender') l.push([I.vender, 'Consultar preço', 'atPreco'], [I.sacola, 'Item avulso', 'atAvulso'], [I.receber, 'Vendas em espera', 'atEspera']);
  if (p === 'produtos') { l.push([I.produtos, 'Chegou mercadoria', 'atChegou']); if (ehDono()) l.push([I.mais, 'Novo produto', 'atNovoProd']); l.push([I.receber, 'O que está acabando', 'atAcabando']); }
  if (p === 'fiado') l.push([I.clientes, 'Novo cliente', 'atNovoCli'], [I.fiado, 'Quem está devendo', 'atDevendo']);
  if (p === 'caixa' && S.caixa) l.push([I.caixa, 'Sangria (retirada)', 'atSangria'], [I.mais, 'Suprimento (reforço)', 'atSuprimento']);
  return l;
}
addEventListener('hr-segurou', e => { const b = e.target, l = GS && !pilha.length ? atalhosDe(b.dataset.pag) : []; if (l.length) GS.atalhos(b, l); });
/* Ajustes: guarda o que foi digitado e não foi salvo. A barra fica fixa e trocar de tela pergunta antes (PADRAO-LOJA-HR, regra 10) */
const AJ = { d: {} }, ajSujo = () => Object.values(AJ.d).some(x => Object.keys(x).length);
const ajVal = e => e.type === 'checkbox' ? e.checked : e.value, ajPoe = (e, v) => { if (e.type === 'checkbox') e.checked = v; else e.value = v; };
function ajLiga() {
  const base = {};
  for (const id of ['aLoja', 'aCfg']) { const f = $('#' + id); if (!f) continue; base[id] = {};
    $$('input,select,textarea', f).forEach(e => { if (!e.id) return; base[id][e.id] = ajVal(e); if (AJ.d[id] && e.id in AJ.d[id]) ajPoe(e, AJ.d[id][e.id]); });
    f.oninput = f.onchange = ev => { const e = ev.target; if (!e.id) return; const d = AJ.d[id] = AJ.d[id] || {}; if (ajVal(e) === base[id][e.id]) delete d[e.id]; else d[e.id] = ajVal(e); ajBarra(); }; }
  ajBarra();
}
function ajBarra() {
  let b = $('#ajBar'); if (!ajSujo() || S.pagina !== 'ajustes') return b?.remove(); if (b) return;
  $('#main').insertAdjacentHTML('beforeend', '<div class="aj-bar" id="ajBar" role="status"><b>Alterações não salvas</b><button class="bt" id="ajDesc">Descartar</button><button class="bt pri" id="ajSalva">Salvar</button></div>');
  $('#ajDesc').onclick = () => { AJ.d = {}; const m = $('#main'), y = m.scrollTop; PG.ajustes(); m.scrollTop = y; };
  $('#ajSalva').onclick = ajSalvar;
}
async function ajSalvar() {
  const bt = $('#ajSalva'); if (bt) { bt.disabled = true; bt.textContent = 'Salvando…'; }
  for (const id of ['aLoja', 'aCfg']) if (Object.keys(AJ.d[id] || {}).length) await $('#' + id)?.onsubmit(new Event('submit', { cancelable: true }));
  const b2 = $('#ajSalva'); if (b2) { b2.disabled = false; b2.textContent = 'Salvar'; }
  return !ajSujo();
}
addEventListener('beforeunload', e => { if (ajSujo()) e.preventDefault(); });
function ir(p) {
  if (S.pagina === 'ajustes' && p !== 'ajustes' && ajSujo() && $('#aLoja')) {
    if (pilha.length) return;
    const m = abrirModal({ titulo: 'Alterações não salvas', corpo: '<p style="margin:0">Você mudou os Ajustes e ainda não salvou.</p>', rodape: '<button class="bt" data-sem>Sair sem salvar</button><button class="bt pri" data-com autofocus>Salvar e sair</button>' });
    $('[data-sem]', m.el).onclick = () => { AJ.d = {}; m.fechar(); ir(p); };
    $('[data-com]', m.el).onclick = async () => { m.fechar(); if (await ajSalvar()) ir(p); };
    return;
  }
  if (pdvAtivo()) p = 'vender';
  if (S.tour != null && S.tourTela && p !== (S.tourTela === 'pdv' ? 'vender' : S.tourTela)) fimTour();   // saiu da tela: fecha a explicação dela
  const def = PAGINAS.find(x => x.id === p);
  if (!def || (def.dono && !ehDono()) || (def.mod && !modOn(def.mod))) p = 'vender';
  S.pagina = p;
  $$('[data-pag]').forEach(a => a.classList.toggle('ativo', a.dataset.pag === p));
  const pg = PAGINAS.find(x => x.id === p);
  $('#titulo').innerHTML = `<span class="tl-l">${esc(pg.titulo)}</span><span class="tl-c">${esc(pg.nome)}</span>`;
  const noMais = !$(`.navbaixo [data-pag="${p}"]`);
  $('.navbaixo [data-mais]')?.classList.toggle('ativo', noMais);
  $('#main').scrollTop = 0;
  $$('a[data-pag].ativo').forEach(a => GS?.toca(a));
  pintarAvisos();
  PG[p]();
  caprichar(true);
}
// ---- Capricho visual (css/caprichado.css + kit/micro.js): pílulas, cascata de entrada e números que rolam ----
let _cpObs = null, _cpT = 0;
function caprichar(novaTela) {
  const main = $('#main'); if (!main) return;
  if (novaTela) { main.classList.remove('cp-entra'); void main.offsetWidth; main.classList.add('cp-entra'); clearTimeout(_cpT); _cpT = setTimeout(() => main.classList.remove('cp-entra'), 900);
    setTimeout(() => { try { if (!window.HREfeitos?.rola) return; if (S.pagina !== 'caixa') $$('.kpi b', main).forEach(el => { const t = el.textContent.trim(), m = t.match(/^(R\$\s?)?(-?[\d.]+(?:,\d+)?)(.*)$/); if (!m) return; const v = +m[2].replace(/\./g, '').replace(',', '.'); if (!isFinite(v) || !v) return; const din = !!m[1], dec = (m[2].split(',')[1] || '').length, suf = m[3];
      HREfeitos.rola(el, v, { tempo: 700, formato: x => (din ? 'R$ ' : '') + x.toLocaleString('pt-BR', { minimumFractionDigits: din ? 2 : dec, maximumFractionDigits: din ? 2 : dec }) + suf }); }); } catch (e) { } }, 120); }
  if (!_cpObs) { _cpObs = new MutationObserver(() => { clearTimeout(_cpObs.t); _cpObs.t = setTimeout(marcarPilulas, 30); }); _cpObs.observe($('#app'), { childList: true, subtree: true }); }
  marcarPilulas();
}
function marcarPilulas() {
  $$('#main .chips').forEach((c, i) => { if (!c.hasAttribute('data-pilula')) c.setAttribute('data-pilula', S.pagina + ':' + i); });
  $$('.modal .chips').forEach((c, i) => { if (!c.hasAttribute('data-pilula')) c.setAttribute('data-pilula', 'modal:' + i); });
  try { window.HRMicro?.iniciar(document); } catch (e) { }
}
function focarScan() { if (!pilha.length && S.pagina === 'vender') $('#scan')?.focus(); }

/* =====================================================================
   VENDER (PDV)
   ===================================================================== */
const mini = (url, cls = '') => `<span class="mini ${cls}"${url ? ` data-previa="${esc(url)}"` : ''}>${url ? `<img loading="lazy" src="${esc(url)}" alt="" onerror="this.remove()">` : ''}${ic('produtos')}</span>`;
const totalCarrinho = () => r2(soma(S.carrinho, i => i.total));
PG.vender = () => {
  if (!S.caixa) return telaAbrirCaixa();
  document.body.classList.toggle('modo-pdv', pdvAtivo()); document.body.classList.toggle('demo', DEMO);
  $('#main').innerHTML = `${pdvAtivo() ? pdvTopoHTML() : ''}<div class="pdv">
    <section class="pdv-esq">
      <div class="scan">${ic('barras', 'ic ic-bar')}
        <input id="scan" class="inp" placeholder="Bipe o código de barras ou digite o nome" autocomplete="off" spellcheck="false" enterkeyhint="enter">
        <span id="badgeQtd" class="badge-qtd" hidden></span>
        <button class="bt" id="btCam" title="Ler código com a câmera">${ic('camera')}</button>
        <div id="sugest" class="sugest" hidden></div>
      </div>
      <div id="rapidos" class="rapidos"></div>
      <div id="ultimo"></div>
      <div class="itens" id="itens"></div>
    </section>
    <aside class="pdv-dir">
      <div class="totbox"><div><div class="lb">TOTAL DA VENDA</div><div class="tot num" id="tot">R$ 0,00</div><div class="sub" id="sub"></div></div>
        <div class="cx"><span>Caixa de ${esc(S.caixa.operador_nome)}</span><span>desde ${hora(S.caixa.aberto_em)}</span></div></div>
      <button class="bt pri grande bloco" id="btFin">Finalizar venda <kbd>F2</kbd></button>
      <div class="atalhos">
        <button class="atalho atalho-larga" data-a="espera" id="btEspera"><kbd>F3</kbd><span>Pôr em espera</span></button>
        <button class="atalho" data-a="qtd"><kbd>F4</kbd>Quantidade</button>
        <button class="atalho" data-a="preco"><kbd>F6</kbd>Consultar preço</button>
        <button class="atalho" data-a="avulso"><kbd>F7</kbd>Item avulso</button>
        <button class="atalho" data-a="remover"><kbd>F8</kbd>Tirar último</button>
        <button class="atalho" data-a="reimprimir"><kbd>F9</kbd>Último cupom</button>
        <button class="atalho" data-a="cancelar"><kbd>Esc</kbd>Cancelar venda</button>
        <button class="atalho atalho-larga" data-a="chegou"><kbd>F10</kbd>Chegou mercadoria</button>
        <button class="atalho atalho-larga" data-a="localizar"><kbd>Ctrl F</kbd>Localizar venda</button>
        ${ehPadaria() && modOn('comandas') ? `<button class="atalho atalho-larga cmd-puxa" data-a="comanda">${ic('comandas')}<span>Puxar comanda${cmdAbertas().length ? ` <b class="cmd-bdg">${cmdAbertas().length}</b>` : ''}</span></button>` : ''}
      </div>
      <p class="dica-mult">Dica: digite <b>3*</b> e bipe o produto para lançar 3 unidades de uma vez.</p>${pdvAtivo() ? `<div class="selo-pdv">${window.HRLoja?.selo?.() || ''}</div>` : ''}
    </aside></div>${pdvAtivo() ? pdvTeclasHTML() : ''}`;
  if (pdvAtivo()) montarPdv();
  const inp = $('#scan');
  let sel = -1, achados = [];
  const fecharSug = () => { const sg = $('#sugest'); if (sg) sg.hidden = true; sel = -1; achados = []; };
  const mostrarSug = lista => {
    achados = lista.slice(0, 8); sel = 0;
    const el = $('#sugest');
    el.innerHTML = achados.map((p, i) => `<button data-i="${i}" class="${i === sel ? 'sel' : ''}">${mini(p.foto)}<span style="flex:1">${esc(p.nome)}<br><small>${esc(p.codigo || 'sem código')} · estoque ${fmtEst(p.estoque, p.unidade)}</small></span><b class="num">${precoTxt(p, x => x.preco_venda).join('')}</b></button>`).join('');
    el.hidden = !achados.length;
    $$('button', el).forEach(b => b.onmousedown = e => { e.preventDefault(); const p = achados[+b.dataset.i]; inp.value = ''; fecharSug(); adicionar(p, tirarQtd()); });
  };
  inp.addEventListener('input', () => {
    const t = inp.value.replace(/^\d+(?:[.,]\d+)?\s*[*xX]\s*/, '').trim();
    if (t.length >= 2 && !/^\d+$/.test(t)) mostrarSug(buscarProdutos(t)); else fecharSug();
  });
  inp.addEventListener('keydown', e => {
    if (!$('#sugest').hidden && achados.length) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length;
        $$('#sugest button').forEach((b, i) => b.classList.toggle('sel', i === sel)); return;
      }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecharSug(); return; }
      if (e.key === 'Enter' && sel >= 0) {
        e.preventDefault(); const p = achados[sel]; const m = inp.value.match(/^(\d+(?:[.,]\d+)?)\s*[*xX]/);
        if (m) S.proxQtd = num(m[1]);
        inp.value = ''; fecharSug(); adicionar(p, tirarQtd()); return;
      }
    }
    if (e.key === 'Enter') { e.preventDefault(); const v = inp.value; inp.value = ''; fecharSug(); processarCodigo(v); }
  });
  inp.addEventListener('blur', () => setTimeout(fecharSug, 150));
  $('#btCam').onclick = async () => { const c = await lerCamera(); if (c) processarCodigo(c); };
  $('#btFin').onclick = finalizar;
  $$('[data-a]').forEach(b => b.onclick = () => acaoPdv(b.dataset.a));
  renderCarrinho(); mostrarBadge(); pintarRapidos(); focarScan();
};
/* Botões rápidos: produtos sem código de barras (pão, frios, verduras...). Um toque e entra na venda.
   Os que mais saem vão subindo sozinhos pro começo. */
const contRapidos = () => { try { return JSON.parse(LS.getItem(chave('rapidos')) || '{}'); } catch { return {}; } };
// foto grande, categorias e os que mais saem primeiro (na padaria, empate se resolve pelo que costuma sair nesta hora do dia)
function pintarRapidos() {
  const el = $('#rapidos'); if (!el) return;
  const ct = contRapidos(), h = new Date().getHours(), qt = quentes();
  const todos = S.produtos.filter(p => p.ativo !== false && !p.codigo).sort((a, b) => (ct[b.id] || 0) - (ct[a.id] || 0) || (ehPadaria() ? pesoHora(b, h) - pesoHora(a, h) : 0) || a.nome.localeCompare(b.nome));
  el.classList.toggle('grandes', cfg().botoesVenda === 'grande');   // Ajustes › Botões de vender (sem escolha = tamanho normal)
  el.hidden = !todos.length; if (!todos.length) { el.innerHTML = ''; return; }
  const cats = [...new Set(todos.map(p => (p.categoria || '').trim()).filter(Boolean))], temCats = todos.length > 8 && cats.length > 1;
  if (!temCats || !cats.includes(S._rapCat)) S._rapCat = '';
  const ps = (S._rapCat ? todos.filter(p => (p.categoria || '').trim() === S._rapCat) : todos).slice(0, 40);
  el.innerHTML = `<div class="rap-t"><b>Toque para vender</b>${temCats ? `<div class="rap-cats" role="group" aria-label="Categorias">${['', ...cats].map(c => `<button data-rc="${esc(c)}" class="${S._rapCat === c ? 'on' : ''}" aria-pressed="${S._rapCat === c}">${esc(c || 'Todos')}</button>`).join('')}</div>` : ''}</div>
    <div class="rap-faixa"><button class="rap-seta esq" data-rs="-1" aria-label="Ver os anteriores" hidden>‹</button><div class="rap-l">${ps.map(p => `<button class="rap" data-rap="${p.id}" title="${esc(p.nome)}">${mini(p.foto)}${promoHoje(p) ? `<i class="rap-selo promo">-${p.promo.pct}%</i>` : qt[p.id] ? '<i class="rap-selo quente">Quentinho</i>' : ''}<em class="rap-q num" hidden></em><span>${esc(p.nome)}</span><small class="num">${(([v, u]) => v + (u ? `<u>${u}</u>` : ''))(precoTxt(p))}</small></button>`).join('')}</div><button class="rap-seta dir" data-rs="1" aria-label="Ver mais produtos" hidden>›</button></div>`;
  $$('[data-rc]', el).forEach(b => b.onclick = () => { S._rapCat = b.dataset.rc; const x = $('.rap-cats', el)?.scrollLeft || 0; pintarRapidos(); const c = $('.rap-cats', el); if (c) c.scrollLeft = x; focarScan(); });
  const fx = $('.rap-l', el), setas = () => { $('.rap-seta.esq', el).hidden = fx.scrollLeft < 8; $('.rap-seta.dir', el).hidden = fx.scrollLeft + fx.clientWidth > fx.scrollWidth - 8; };
  fx.addEventListener('scroll', setas, { passive: true }); requestAnimationFrame(setas);
  $$('[data-rs]', el).forEach(b => b.onclick = () => { fx.scrollBy({ left: +b.dataset.rs * fx.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); focarScan(); });
  qtdRapidos();
  $$('[data-rap]', el).forEach(b => b.onclick = async () => {
    const p = S.produtos.find(x => x.id === b.dataset.rap); if (!p) return;
    let q = tirarQtd();
    // Padaria: pão vendido por unidade pergunta "quantos?" na hora (o cliente pede "10 pães")
    if (!q && ehPadaria() && p.unidade !== 'kg' && !doisModos(p) && /p[aã]es|p[aã]o/i.test(semAcento(p.categoria || '') + ' ' + semAcento(p.nome || ''))) { q = await perguntarQtd(p); if (!q) return; }
    adicionar(p, q);
  });
}
// quanto deste produto já está na venda aparece em cima da foto
function qtdRapidos() {
  $$('#rapidos .rap').forEach(b => {
    const its = S.carrinho.filter(i => i.produto_id === b.dataset.rap), q = $('.rap-q', b); if (!q) return;
    const t = !its.length ? '' : its.every(i => i.unidade === 'un') ? String(r3(soma(its, i => i.qtd))) : its.length === 1 ? fmtQtd(its[0].qtd, its[0].unidade) : its.length + '×';
    if (q.textContent !== t) { q.textContent = t; q.hidden = !t; b.classList.toggle('na-venda', !!t); if (t) { q.classList.remove('pula'); void q.offsetWidth; q.classList.add('pula'); } }
  });
}
// só mostra o estoque de quem controla (tem número lançado); nunca impede a venda
const temEst = p => !!p && (p.unidade || 'un') !== 'kg' && Number.isFinite(+p.estoque) && (+p.estoque > 0 || +p.estoque_min > 0);
const estDoItem = it => { let p = it.produto_id && !it.balanca && it.unidade !== 'dz' && S.produtos.find(x => x.id === it.produto_id); if (p) p = noModo(p, it.unidade || 'un'); return temEst(p) && p.unidade === (it.unidade || 'un') ? p : null; };
function perguntarQtd(p) {
  return new Promise(res => {
    let feito = false;
    const m = abrirModal({
      titulo: `Quantos ${esc(p.nome)}?`, aoFechar: () => { if (!feito) res(null); },
      corpo: `<div class="qtd-rap">${[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30].map(n => `<button class="bt grande${temEst(p) && n > Math.max(0, +p.estoque) ? ' q-falta' : ''}" data-q="${n}">${n}</button>`).join('')}</div>
        ${+p.preco_venda > 0 ? `<p class="suave" style="margin:14px 0 6px">Ou por valor ("10 reais de pão"):</p><div class="qtd-rap">${[2, 3, 5, 10, 15, 20].map(v => `<button class="bt grande" data-v="${v}">R$ ${v}</button>`).join('')}</div>` : ''}
        <div class="campo" style="margin-top:12px"><label>Outra quantidade (ou R$ e o valor, ex.: R$ 7)</label><input id="qOutra" class="inp inp-grande" inputmode="numeric" autocomplete="off" placeholder="Digite e aperte Enter"></div>
        <p class="suave" style="margin:8px 0 0">${brl(p.preco_venda)} cada${temEst(p) ? ` · <b class="${+p.estoque <= 0 ? 'verm' : ''}">${+p.estoque <= 0 ? 'sem estoque no sistema' : 'tem ' + fmtEst(p.estoque, p.unidade) + ' no estoque'}</b>` : ''}</p>`,
    });
    const ok = n => { n = Math.round(num(n)); if (n > 0 && n <= 9999) { feito = true; m.fechar(); res(n); } };
    // Por valor: cobra exatamente o valor pedido (a quantidade de pães fica quebrada, ex.: R$ 10 ÷ 0,80 = 12,5)
    const porValor = v => { v = num(v); if (v > 0 && +p.preco_venda > 0) { feito = true; m.fechar(); res(Math.round(v / +p.preco_venda * 1000) / 1000); } };
    $$('[data-q]', m.el).forEach(b => b.onclick = () => ok(b.dataset.q));
    $$('[data-v]', m.el).forEach(b => b.onclick = () => porValor(b.dataset.v));
    const i = $('#qOutra', m.el); setTimeout(() => i.focus(), 50); i.onkeydown = e => { if (e.key === 'Enter') /r\$|,/i.test(i.value) ? porValor(i.value.replace(/r\$\s*/i, '')) : ok(i.value); };
  });
}
function tirarQtd() { const q = S.proxQtd; S.proxQtd = null; mostrarBadge(); return q; }
function mostrarBadge() { const b = $('#badgeQtd'); if (!b) return; b.hidden = !S.proxQtd; b.textContent = `× ${fmtN(S.proxQtd || 0, Number.isInteger(S.proxQtd) ? 0 : 3)}`; }
function buscarProdutos(t) {
  const termos = semAcento(t).split(/\s+/).filter(Boolean);
  return S.produtos.filter(p => { const n = semAcento(p.nome + ' ' + (p.categoria || '') + ' ' + (p.codigo || '')); return termos.every(x => n.includes(x)); })
    .sort((a, b) => a.nome.localeCompare(b.nome));
}
function lerBalanca(code) {
  const b = cfg().balanca;
  if (!b.ativa || !/^\d{13}$/.test(code) || !code.startsWith(b.prefixo)) return null;
  const pl = b.prefixo.length, dig = +b.digitos;
  const p = S.porBalanca.get(String(+code.substr(pl, dig))); if (!p) return null;
  const val = parseInt(code.substring(pl + dig, 12), 10);
  return b.tipo === 'peso' ? { p, peso: val / 1000 } : { p, valor: val / 100 };
}
async function processarCodigo(txt) {
  txt = String(txt || '').trim(); if (!txt) return;
  const mm = txt.match(/^(\d+(?:[.,]\d+)?)\s*[*xX]\s*(.*)$/);
  if (mm) { S.proxQtd = num(mm[1]); txt = mm[2].trim(); mostrarBadge(); if (!txt) return; }
  const qtd = tirarQtd();
  const p = S.porCodigo.get(txt);
  if (p) return adicionar(p, qtd);
  const bal = lerBalanca(txt);
  if (bal) return adicionarBalanca(bal);
  const off = S.porCodigoOff?.get(txt); if (off) { bip(false); const v = await reativar(off, true); return v && adicionar(v, qtd); }
  if (/^\d{3,}$/.test(txt)) { bip(false); return produtoNaoEncontrado(txt, qtd); }
  const achados = buscarProdutos(txt);
  if (achados.length === 1) return adicionar(achados[0], qtd);
  bip(false); toast(achados.length ? 'Vários produtos com esse nome, escolha na lista' : 'Nenhum produto encontrado', 'erro');
}
// Só desativar (PADRAO-LOJA-HR, regra 9): sai da venda, volta com um toque. Bipou um desativado: oferece voltar, sem cadastrar outro igual
async function reativar(p, perguntar) {
  if (perguntar && !await confirmar(`<b>${esc(p.nome)}</b> está desativado. Reativar e vender?`, 'Reativar')) return null;
  if (!ehDono() && !await autorizarDono(`Reativar ${p.nome}`)) return null;
  await API.salvar('produtos', { id: p.id, desativado: false });
  const v = { ...p, desativado: false }; S.inativos = S.inativos.filter(x => x.id !== p.id); if (!S.produtos.some(x => x.id === p.id)) S.produtos.push(v); indexar(); toast('Voltou para a venda'); return S.produtos.find(x => x.id === p.id);
}
async function adicionar(p, qtd) {
  if (!(+p.preco_venda > 0)) {
    bip(false);
    if (!ehDono() && !await autorizarDono(`"${p.nome}" chegou sem preço. O dono coloca o preço agora.`)) return;
    const r = await formulario({ titulo: esc(p.nome), ok: 'Salvar preço e lançar', campos: [{ tipo: 'html', id: 'h', html: '<p class="suave" style="margin:0 0 12px">Esse produto foi cadastrado sem preço. O preço fica salvo pras próximas vendas.</p>' }, { id: 'pv', label: 'Preço de venda (R$)', tipo: 'dinheiro', obrig: true, auto: true, grande: true }] });
    if (!r || !(num(r.pv) > 0)) return;
    const sv = await API.salvar('produtos', { id: p.id, preco_venda: r2(num(r.pv)), preco_pendente: false }); Object.assign(p, { preco_venda: sv.preco_venda, preco_pendente: false }); indexar(); guardarCache();
  }
  let dz = null, valor = null;   // valor: preço lido na balança, cobrado como está
  if (doisModos(p)) {
    let u = qtd != null && !Number.isInteger(+qtd) ? 'kg' : 'un';   // 3* = 3 unidades; 0,350* = peso
    if (qtd == null) { const r = await escolherModo(p); if (!r) return; if (r.dz) return lancarDuzia(p, r.dz); u = r.u; qtd = r.qtd; valor = r.valor ?? null; }
    p = noModo(p, u);
  }
  else if (+p.preco_dz > 0 && qtd == null) {
    const r = await escolherDuzia(p); if (!r) return;
    if (r.dz) dz = r.dz; else { qtd = r.qtd; valor = r.valor ?? null; }
  }
  if (dz) return lancarDuzia(p, dz);
  if (p.unidade === 'kg' && qtd == null) {
    const r = await pedirPeso(p); if (!r) return; qtd = r.qtd; valor = r.valor ?? null;
  }
  qtd = qtd ?? 1;
  if (!p.codigo) { const ct = contRapidos(); ct[p.id] = (ct[p.id] || 0) + 1; try { LS.setItem(chave('rapidos'), JSON.stringify(ct)); } catch { } }
  const ex = p.unidade !== 'kg' && S.carrinho.find(i => i.produto_id === p.id && !i.balanca && i.unidade !== 'dz' && i.unidade !== 'kg');
  if (ex) { ex.qtd = r3(ex.qtd + qtd); ex.total = r2(ex.qtd * ex.preco); ex.em = Date.now(); S.destaque = ex.k; }
  else {
    const pr = precoHoje(p), it = { k: uid(), produto_id: p.id, codigo: p.codigo || '', nome: p.nome, foto: p.foto || '', unidade: p.unidade || 'un', qtd: r3(qtd), preco: pr, custo: +p.preco_custo || 0, total: valor ?? r2(qtd * pr), ...(valor != null ? { por_valor: true } : {}), ...(p.fator ? { fator: p.fator } : {}), ...(pr !== +p.preco_venda ? { promo: p.promo.pct } : {}) };
    it.em = Date.now(); S.carrinho.push(it); S.destaque = it.k;
  }
  bip(true); renderCarrinho();
  if ((+p.estoque || 0) > 0 && (+p.estoque || 0) - qtd < 0) toast(`Atenção: estoque de "${p.nome}" ficou negativo no sistema`, 'aviso', 2500);
}
// venda por dúzia (ovos, bananas…): o estoque baixa 12 unidades ou o peso médio da dúzia
const fatorDz = p => p.unidade === 'kg' ? (+p.kg_dz || 12 * (+p.kg_un || 0)) : 12;
function lancarDuzia(p, dz) {
  const f = fatorDz(p), ex = S.carrinho.find(i => i.produto_id === p.id && i.unidade === 'dz');
  if (ex) { ex.qtd = r3(ex.qtd + dz); ex.total = r2(ex.qtd * ex.preco); S.destaque = ex.k; }
  else {
    const it = { k: uid(), produto_id: p.id, codigo: p.codigo || '', nome: p.nome, foto: p.foto || '', unidade: 'dz', fator: f, qtd: r3(dz), preco: +p.preco_dz, custo: r2((+p.preco_custo || 0) * (f || 0)), total: r2(dz * p.preco_dz) };
    it.em = Date.now(); S.carrinho.push(it); S.destaque = it.k;
  }
  if (!p.codigo) { const ct = contRapidos(); ct[p.id] = (ct[p.id] || 0) + 1; try { LS.setItem(chave('rapidos'), JSON.stringify(ct)); } catch { } }
  bip(true); renderCarrinho();
}
/* Produto de quilo, do jeito que a loja trabalha:
   - Valor da balança: olha o preço no visor e digita só ele. O sistema acha o peso e baixa o estoque certo (cobra exatamente o valor digitado).
   - Peso: digita kg ou gramas e o sistema faz a conta.
   O último jeito usado neste computador já vem escolhido; padaria começa pelo valor. */
const jeitoPeso = () => LS.getItem(chave('jeito_peso')) || (ehPadaria() ? 'valor' : 'peso');
const pesoHTML = () => `<div class="ps"><div class="apa ps-m" role="radiogroup" aria-label="O que você vai digitar">${[['valor', 'Valor da balança'], ['peso', 'Peso']].map(([v, n]) => `<button type="button" role="radio" data-pm="${v}">${n}</button>`).join('')}</div>
  <div class="dz-outra"><input class="inp inp-grande num" id="psI" inputmode="decimal" autocomplete="off"><button type="button" class="bt pri" data-ps>Lançar</button></div>
  <p class="suave num" id="psR" style="margin:8px 0 0" aria-live="polite"></p></div>${dicaBalanca()}`;
function ligarPeso(el, preco, fim) {
  const i = $('#psI', el), r = $('#psR', el); let modo = jeitoPeso();
  const doValor = v => ({ qtd: Math.max(.001, r3(v / preco)), valor: r2(v) });
  const lanca = x => { const n = (+LS.getItem(chave('pesou')) || 0) + 1; LS.setItem(chave('pesou'), n); fim(x); };
  const ver = () => {
    const n = modo === 'valor' ? num(i.value) : pesoKg(i.value); r.classList.remove('amb-tx');
    if (!(n > 0)) { r.textContent = modo === 'valor' ? 'Digite o preço que aparece na balança. O sistema calcula o peso e baixa o estoque.' : 'Pode digitar em kg (0,350) ou em gramas (350).'; return; }
    const kg = modo === 'valor' ? n / preco : n;
    r.textContent = modo === 'valor' ? `${brl(n)} = ${fmtN(kg, 3)} kg` : `${fmtN(kg, 3)} kg = ${brl(r2(kg * preco))}`;
    if (kg > 5) { r.classList.add('amb-tx'); r.textContent += '. É bastante, confira.'; }
  };
  const pinta = () => { $$('[data-pm]', el).forEach(b => b.setAttribute('aria-checked', b.dataset.pm === modo)); i.placeholder = modo === 'valor' ? 'R$ 0,00' : '0,350 ou 350 g'; i.setAttribute('aria-label', modo === 'valor' ? 'Valor que a balança mostra, em reais' : 'Peso'); ver(); };
  const ok = () => {
    if (modo === 'peso') { const n = pesoKg(i.value); return n > 0 ? lanca({ qtd: n }) : i.focus(); }
    const n = num(i.value); if (!(n > 0)) return i.focus();
    // esqueceu a vírgula (872 no lugar de 8,72): pergunta, nunca adivinha o valor cobrado
    if (!/[.,]/.test(i.value) && n >= 100 && n / preco > 5) {
      r.innerHTML = `<b>Qual é o valor?</b> <button type="button" class="bt" data-v="${n / 100}">${brl(n / 100)}</button> <button type="button" class="bt" data-v="${n}">${brl(n)}</button>`;
      $$('[data-v]', r).forEach(b => b.onclick = () => lanca(doValor(+b.dataset.v))); $('[data-v]', r).focus(); return;
    }
    lanca(doValor(n));
  };
  $$('[data-pm]', el).forEach(b => b.onclick = () => { modo = b.dataset.pm; LS.setItem(chave('jeito_peso'), modo); i.value = ''; pinta(); i.focus(); });
  i.oninput = ver; i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }); $('[data-ps]', el).onclick = ok;
  $('#psComo', el)?.addEventListener('click', () => { const a = $('#psDica', el).classList.toggle('aberto'); $('#psComo', el).setAttribute('aria-expanded', a); $('#psMais', el).hidden = !a; $('.aj-ver', el).textContent = a ? 'fechar' : 'como funciona'; });
  $('#psOk', el)?.addEventListener('click', () => { LS.setItem(chave('dica_balanca'), '1'); $('#psDica', el).remove(); i.focus(); });
  $('#psVer', el)?.addEventListener('click', () => { fim(null); caixaRapido(); });
  pinta(); return i;
}
function pedirPeso(p) {
  const pk = precoHoje(p);
  return new Promise(res => {
    let feito = false;
    const m = abrirModal({ titulo: esc(p.nome), aoFechar: () => { if (!feito) res(null); }, corpo: `<div class="dz-t">Por quilo <b class="num">${brl(pk)}/kg</b></div>${pesoHTML()}` });
    const i = ligarPeso(m.el, pk, v => { if (feito) return; feito = true; m.fechar(); res(v); }); setTimeout(() => i.focus(), 50);
  });
}
/* Ensina a loja a ganhar tempo, sem obrigar: a dica só aparece depois de usar a balança algumas vezes e some com "Entendi" */
const deQuilo = () => S.produtos.filter(p => p.unidade === 'kg' || doisModos(p)), semPlu = () => deQuilo().filter(p => !p.codigo_balanca);
function dicaBalanca() {
  const n = +LS.getItem(chave('pesou')) || 0; if (n < (DEMO ? 1 : 10) || LS.getItem(chave('dica_balanca')) === '1') return '';
  return `<div class="aj-box aj-smart" id="psDica" style="margin-top:14px"><button type="button" class="aj-cab" id="psComo" aria-expanded="false"><span class="aj-ic">${ic('lampada')}</span><b>Dá para só bipar, sem digitar</b><span class="aj-ver">como funciona</span></button>
    <div id="psMais" hidden><ul><li>Você já digitou <b>${n}</b> ${n === 1 ? 'pesagem' : 'pesagens'} neste computador.</li><li>Com balança que imprime etiqueta, o caixa bipa e o produto entra com peso e valor.</li></ul><div class="aj-pe"><button type="button" class="bt peq" id="psOk">Entendi, não mostrar mais</button><button type="button" class="bt peq pri" id="psVer">Ver o passo a passo</button></div></div></div>`;
}
function caixaRapido() {
  const m = abrirModal({ titulo: 'Deixar o caixa mais rápido', larg: true, corpo: '<div id="cxR"></div>', rodape: '<button class="bt pri" data-f>Fechar</button>' });
  $('[data-f]', m.el).onclick = () => m.fechar();
  const etiquetaDe = p => { const b = cfg().balanca, v = b.tipo === 'peso' ? 350 : Math.round(r2(.35 * noModo(p, 'kg').preco_venda) * 100), c = b.prefixo + String(+p.codigo_balanca).padStart(+b.digitos, '0'); return c + String(v).padStart(12 - c.length, '0') + '0'; };
  const pinta = () => {
    const kg = deQuilo(), com = kg.filter(p => p.codigo_balanca), falta = semPlu(), b = cfg().balanca, pronto = kg.length > 0 && !falta.length;
    $('#cxR', m.el).innerHTML = `<p class="suave" style="margin:0 0 12px">Comece pelo jeito que você já trabalha. Cada passo tira uma digitação do caixa, e só faz quem quiser.</p>
      <div class="cxr"><div class="cxr-p"><i>1</i><div><b>Digitar o valor da balança</b><p>Pesa, olha o preço no visor e digita. O sistema calcula o peso e baixa o estoque.</p><span class="tag verde">Já funciona</span></div></div>
      <div class="cxr-p"><i>2</i><div><b>Vender por unidade o que dá</b><p>Pão de queijo, biscoito e bolo em pedaço saem num toque, sem passar na balança. Em Produtos, ligue <b>Por unidade</b> em <b>Como vende</b>.</p>${S.produtos.some(p => doisModos(p)) ? '<span class="tag verde">Em uso</span>' : ''}</div></div>
      <div class="cxr-p"><i>3</i><div><b>Bipar a etiqueta da balança</b><p>Precisa de uma balança que imprime etiqueta com código de barras e do leitor no caixa. Cada produto ganha um número, que é digitado uma vez na balança.</p>
        ${kg.length ? `<span class="tag ${pronto ? 'verde' : 'amb'}">${com.length} de ${kg.length} produtos com número</span>` : '<span class="tag">Nenhum produto por quilo ainda</span>'}
        ${b.ativa ? '' : '<p><b>A leitura de etiqueta está desligada.</b> Ligue em Ajustes, Etiqueta da balança.</p>'}
        <div class="barra-ferr" style="margin:10px 0 0">${falta.length ? `<button class="bt pri" id="cxNum">${falta.length === 1 ? 'Dar número ao que falta' : `Dar número aos ${falta.length} que faltam`}</button>` : ''}${com.length ? `<button class="bt" id="cxImp">${ic('imprimir')} Imprimir a lista para a balança</button>` : ''}</div>
        ${com.length ? `<div class="campo" style="margin-top:12px"><label for="cxT">Teste: bipe uma etiqueta aqui</label><div class="dz-outra" style="margin-top:0"><input class="inp num" id="cxT" inputmode="numeric" autocomplete="off" placeholder="Bipe a etiqueta">${DEMO ? '<button class="bt" id="cxS">Simular</button>' : ''}</div><p id="cxTr" class="suave" style="margin:8px 0 0" aria-live="polite">Não entra na venda, é só para conferir.</p></div>` : ''}</div></div></div>`;
    const tr = $('#cxTr', m.el), inp = $('#cxT', m.el);
    const testa = t => {
      const l = lerBalanca(t); bip(!!l);
      if (l) { const k = noModo(l.p, 'kg'), v = l.valor ?? r2(l.peso * k.preco_venda), q = l.valor != null ? l.valor / k.preco_venda : l.peso; tr.innerHTML = `<b class="verde-tx">Leu certo: ${esc(l.p.nome)}, ${fmtN(q, 3)} kg, ${brl(v)}.</b> Confira com o que está escrito na etiqueta.`; }
      else tr.innerHTML = `<b class="verm">Não li.</b> ${!b.ativa ? 'A leitura de etiqueta está desligada em Ajustes.' : !/^\d{13}$/.test(t) ? 'A etiqueta precisa ter 13 números.' : !t.startsWith(b.prefixo) ? `O código da etiqueta precisa começar com ${esc(b.prefixo)}. Isso se ajusta no menu da balança.` : 'O número do produto na balança não é igual ao daqui. Confira também os dígitos em Ajustes, Etiqueta da balança.'}`;
    };
    inp?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const t = inp.value.trim(); inp.value = ''; if (t) testa(t); } });
    $('#cxS', m.el)?.addEventListener('click', () => testa(etiquetaDe(com[0])));
    $('#cxNum', m.el)?.addEventListener('click', async e => {
      const bt = e.currentTarget; if (!ehDono() && !await autorizarDono('Dar número da balança aos produtos')) return;
      bt.disabled = true; bt.textContent = 'Salvando…';
      const usados = new Set([...S.produtos, ...(S.inativos || [])].map(p => +p.codigo_balanca).filter(Boolean)); let n = 1;
      try { for (const p of semPlu()) { while (usados.has(n)) n++; usados.add(n); const sv = await API.salvar('produtos', { id: p.id, codigo_balanca: String(n).padStart(+cfg().balanca.digitos, '0') }); const x = S.produtos.find(y => y.id === p.id); if (x) x.codigo_balanca = sv.codigo_balanca; } indexar(); guardarCache(); toast('Números prontos. Agora é passar para a balança.'); }
      catch (er) { toast('Erro ao salvar: ' + (er.message || er), 'erro', 5000); }
      pinta();
    });
    $('#cxImp', m.el)?.addEventListener('click', () => imprimirFolha(`<!doctype html><html><head><meta charset="utf-8"><title>Lista para a balança</title><style>@page{size:A4;margin:14mm}*{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}h1{font-size:18pt;margin:0 0 2mm}p{margin:0 0 5mm;font-size:11pt}table{width:100%;border-collapse:collapse}td,th{border-bottom:.3mm solid #999;padding:2.5mm;text-align:left;font-size:13pt}th{font-size:10pt}.n{font-weight:700}.d{text-align:right}</style></head><body>
      <h1>${esc(S.loja.nome)}: lista para a balança</h1><p>Cadastre na balança cada produto com o mesmo número e o mesmo preço por quilo. Mudou o preço no sistema, mude na balança também.</p><table><tr><th>Número (PLU)</th><th>Produto</th><th class="d">Preço por quilo</th></tr>
      ${deQuilo().filter(p => p.codigo_balanca).sort((a, c) => +a.codigo_balanca - +c.codigo_balanca).map(p => `<tr><td class="n">${+p.codigo_balanca}</td><td>${esc(p.nome)}</td><td class="d">${brl(noModo(p, 'kg').preco_venda)}</td></tr>`).join('')}</table></body></html>`));
  };
  pinta();
}
// Produto que vende dos dois jeitos: na mesma janela, toca a quantidade ou digita o peso
function escolherModo(p) {
  const un = noModo(p, 'un'), kg = noModo(p, 'kg'), pu = precoHoje(un), pk = precoHoje(kg);
  return new Promise(res => {
    let feito = false;
    const m = abrirModal({
      titulo: esc(p.nome), larg: true, aoFechar: () => { if (!feito) res(null); },
      corpo: `<div class="dz-esc">
        <div class="dz-bloco"><div class="dz-t">Por unidade <b class="num">${brl(pu)} cada</b></div>
          <div class="qtd-rap">${[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 30].map(n => `<button class="bt grande${temEst(un) && n > Math.max(0, un.estoque) ? ' q-falta' : ''}" data-q="${n}">${n}</button>`).join('')}</div>
          <div class="dz-outra"><input class="inp num" id="moU" inputmode="numeric" autocomplete="off" aria-label="Outra quantidade" placeholder="Outra quantidade"><button class="bt" data-mu>Lançar</button></div></div>
        <div class="dz-bloco"><div class="dz-t">Por quilo <b class="num">${brl(pk)}/kg</b></div>
          ${pesoHTML()}</div>
        ${+p.preco_dz > 0 ? `<div class="dz-bloco"><div class="dz-t">Por dúzia <b class="num">${brl(p.preco_dz)}</b></div><div class="dz-bts">${[[.5, '½ dúzia'], [1, '1 dúzia'], [2, '2 dúzias'], [3, '3 dúzias']].map(([n, t]) => `<button class="bt grande" data-dz="${n}"><b>${t}</b><small class="num">${brl(n * p.preco_dz)}</small></button>`).join('')}</div></div>` : ''}</div>`,
    });
    const fim = v => { if (feito) return; feito = true; m.fechar(); res(v); }, iu = $('#moU', m.el);
    const okU = () => { const n = Math.round(num(iu.value)); if (n > 0 && n <= 9999) fim({ u: 'un', qtd: n }); else iu.focus(); };
    $$('[data-q]', m.el).forEach(b => b.onclick = () => fim({ u: 'un', qtd: +b.dataset.q }));
    $$('[data-dz]', m.el).forEach(b => b.onclick = () => fim({ dz: +b.dataset.dz }));
    $('[data-mu]', m.el).onclick = okU; ligarPeso(m.el, pk, x => { if (x) fim({ u: 'kg', ...x }); else m.fechar(); });
    iu.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); okU(); } });
    if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => iu.focus(), 50);
  });
}
function escolherDuzia(p) {
  return new Promise(res => {
    const kg = p.unidade === 'kg'; let feito = false;
    const m = abrirModal({
      titulo: esc(p.nome), larg: true,
      corpo: `<div class="dz-esc">
        <div class="dz-bloco"><div class="dz-t">Por dúzia <b class="num">${brl(p.preco_dz)}</b></div>
          <div class="dz-bts">${[[.5, '½ dúzia'], [1, '1 dúzia'], [2, '2 dúzias'], [3, '3 dúzias']].map(([n, t]) => `<button class="bt grande" data-dz="${n}"><b>${t}</b><small class="num">${brl(n * p.preco_dz)}</small></button>`).join('')}</div>
          <div class="dz-outra"><input class="inp num" id="dzN" inputmode="decimal" placeholder="Outra quantidade de dúzias"><button class="bt" data-dzn>Lançar</button></div></div>
        <div class="dz-bloco"><div class="dz-t">${kg ? 'Por quilo' : 'Por unidade'} <b class="num">${brl(p.preco_venda)}${kg ? '/kg' : ' cada'}</b></div>
          ${kg ? pesoHTML() : '<div class="dz-outra"><input class="inp num grande" id="dzQ" inputmode="decimal" placeholder="Quantas unidades"><button class="bt pri" data-dzq>Lançar</button></div>'}</div></div>`,
      aoFechar: () => { if (!feito) res(null); },
    });
    const fim = v => { feito = true; m.fechar(); res(v); };
    $$('[data-dz]', m.el).forEach(b => b.onclick = () => fim({ dz: +b.dataset.dz }));
    const dzN = () => { const n = num($('#dzN', m.el).value); if (n > 0) fim({ dz: n }); };
    const dzQ = () => { const n = num($('#dzQ', m.el).value); if (n > 0) fim({ qtd: n }); };
    $('[data-dzn]', m.el).onclick = dzN; if (kg) ligarPeso(m.el, precoHoje(p), x => x ? fim(x) : m.fechar()); else $('[data-dzq]', m.el).onclick = dzQ;
    $('#dzN', m.el).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); dzN(); } });
    $('#dzQ', m.el)?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); dzQ(); } });
    m.el.addEventListener('keydown', e => { const k = { '1': 1, '2': 2, '3': 3, '5': .5 }[e.key]; if (k && !/INPUT/.test(e.target.tagName)) { e.preventDefault(); fim({ dz: k }); } });
    setTimeout(() => $('[data-dz="1"]', m.el)?.focus(), 50);
  });
}
function adicionarBalanca({ p, valor, peso }) {
  p = noModo(p, 'kg');   // etiqueta da balança é sempre peso
  const qtd = valor != null ? r3(valor / p.preco_venda) : r3(peso);
  const total = valor != null ? r2(valor) : r2(peso * p.preco_venda);
  const it = { k: uid(), produto_id: p.id, codigo: p.codigo || '', nome: p.nome, unidade: 'kg', qtd, preco: +p.preco_venda, custo: +p.preco_custo || 0, total, balanca: true, ...(p.fator ? { fator: p.fator } : {}) };
  it.em = Date.now(); S.carrinho.push(it); S.destaque = it.k; bip(true); renderCarrinho();
}
// Lista maior que a tela: rola até uma linha inteira, para o item de cima nunca ficar cortado ao meio
function alinharItens(el) {
  el.style.paddingBottom = ''; if (el.scrollHeight <= el.clientHeight + 1 || el.scrollTop < 1) return;
  const l = $$('.item', el), y0 = l[0].offsetTop, y = l.map(r => r.offsetTop - y0).find(v => v >= el.scrollTop - 1); if (y == null) return;
  const falta = y + el.clientHeight - el.scrollHeight; if (falta > 0) el.style.paddingBottom = falta + 'px'; el.scrollTop = y;
}
function renderCarrinho() { qtdRapidos();
  LS.setItem(chave('carrinho'), JSON.stringify(S.carrinho)); avisarCliente();
  const el = $('#itens'); if (!el) return;
  if (!S.carrinho.length) el.innerHTML = `<div class="vazio">${ic('barras', 'ic-grande')}<b>Caixa livre</b><span>Bipe o primeiro produto para começar a venda.</span></div>`;
  else {
    el.innerHTML = S.carrinho.map((it, i) => `<div class="item ${it.k === S.destaque ? 'dest' : ''}" data-k="${it.k}">
      <span class="ord">${i + 1}</span>
      <div class="it-n">${mini(it.foto)}<div style="min-width:0"><div class="nm">${esc(it.nome)}</div><div class="det num">${fmtQtd(it.qtd, it.unidade)} × ${brl(it.preco)}${it.codigo ? `<span class="cod"> · ${esc(it.codigo)}</span>` : ''}${(e => e && it.qtd > Math.max(0, +e.estoque) ? `<span class="falta">${+e.estoque > 0 ? 'só tem ' + fmtEst(e.estoque, e.unidade) : 'sem estoque'}</span>` : '')(estDoItem(it))}</div></div></div>
      <span class="vl num">${brl(it.total)}</span>
      <button class="bt-ic" data-rm="${it.k}" title="Tirar item">${ic('x')}</button></div>`).join('');
    $$('[data-rm]', el).forEach(b => b.onclick = e => { e.stopPropagation(); tirarItem(b.dataset.rm); });
    $$('.item', el).forEach(r => r.onclick = () => editarItem(r.dataset.k));
    const d = $('.item.dest', el); (d || el.lastElementChild)?.scrollIntoView({ block: 'nearest' }); alinharItens(el);
  }
  const tot = totalCarrinho(), n = S.carrinho.length;
  const totAntes = S._totAntes || 0; S._totAntes = tot;
  $('#tot').textContent = brl(tot);
  if (tot > totAntes && window.HREfeitos) HREfeitos.pula($('#tot'));   // ação secundária: o total pula quando entra item
  $('#sub').textContent = n ? `${n} ${n === 1 ? 'item' : 'itens'}` : 'Nenhum item';
  const u = S.carrinho.find(i => i.k === S.destaque);
  $('#ultimo').innerHTML = u
    ? `<div class="ultimo">${mini(u.foto, 'gr')}<div style="min-width:0;flex:1"><small>Último lançado</small><div class="n">${esc(u.nome)}</div></div><div class="p num">${fmtQtd(u.qtd, u.unidade)} × ${brl(u.preco)}<b>${brl(u.total)}</b></div></div>`
    : `<div class="ultimo neutro">Aguardando o próximo produto…</div>`;
  $('#btFin').disabled = !n; pdvStatus(); pintaEspera();
}
/* ---------------- Venda em espera: cliente esqueceu algo ou o pagamento deu problema ---------------- */
const esperaLer = () => { try { return JSON.parse(LS.getItem(chave('espera')) || '[]'); } catch { return []; } };
const esperaGravar = l => LS.setItem(chave('espera'), JSON.stringify(l));
function pintaEspera() {
  const l = esperaLer(), n = l.length, vazio = !S.carrinho.length;
  const b = $('#btEspera'); if (b) $('span', b).textContent = vazio ? (n ? `Retomar venda em espera (${n})` : 'Vendas em espera') : 'Pôr em espera';
  const e = $('#pdvEsp'); if (e) { e.hidden = !n; e.textContent = `⏸ ${n} em espera`; }
  const k = $('[data-pk="espera"]'); if (k) k.lastChild.textContent = vazio && n ? `Retomar (${n})` : 'Em espera';
}
async function porEmEspera() {
  if (!S.carrinho.length) return;
  const l = esperaLer();
  if (l.length >= 9) return toast('Já tem 9 vendas em espera. Finalize ou cancele alguma antes.', 'aviso', 5000);
  const r = await formulario({ titulo: 'Pôr a venda em espera', ok: 'Pôr em espera', campos: [
    { tipo: 'html', id: 'h', html: `<p class="suave" style="margin:0 0 10px">${S.carrinho.length} ${S.carrinho.length === 1 ? 'item' : 'itens'} · <b>${brl(totalCarrinho())}</b>. O caixa fica livre para o próximo cliente.</p>` },
    { id: 'nome', label: 'Nome ou lembrete (opcional)', valor: '', auto: true, max: 40 }] });
  if (!r) return;
  l.push({ id: uid(), rotulo: String(r.nome || '').trim() || `Cliente ${l.length + 1}`, itens: S.carrinho, total: totalCarrinho(), correcoes: S.correcoes || [], em: Date.now(), por: S.op?.nome || '' });
  esperaGravar(l);
  S.carrinho = []; S.destaque = null; S.correcoes = []; LS.removeItem(chave('correcoes')); renderCarrinho();
  bip(true); toast('Venda em espera. Para voltar: F3 com o caixa livre.', 'ok', 4000); $('#scan')?.focus();
}
function retomarEspera() {
  const l = esperaLer();
  if (!l.length) return toast('Nenhuma venda em espera', 'aviso');
  const m = abrirModal({ titulo: 'Vendas em espera', corpo: `<div class="fiscal-itens espera-l">${l.map(v => `<div class="esp-row"><button data-ret="${v.id}"><span><b>${esc(v.rotulo)}</b><small>${v.itens.length} ${v.itens.length === 1 ? 'item' : 'itens'} · desde ${new Date(v.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</small></span><b class="num">${brl(v.total)}</b></button><button class="esp-x" data-desc="${v.id}" title="Descartar">${ic('x')}</button></div>`).join('')}</div>` });
  $$('[data-ret]', m.el).forEach(b => b.onclick = async () => {
    const lista = esperaLer(), v = lista.find(x => x.id === b.dataset.ret); if (!v) return m.fechar();
    if (S.carrinho.length) {
      if (!await confirmar(`O caixa tem uma venda aberta (${brl(totalCarrinho())}). Ela vai para a espera e a de <b>${esc(v.rotulo)}</b> volta.`, 'Trocar')) return;
      lista.push({ id: uid(), rotulo: `Cliente ${lista.length + 1}`, itens: S.carrinho, total: totalCarrinho(), correcoes: S.correcoes || [], em: Date.now(), por: S.op?.nome || '' });
    }
    esperaGravar(lista.filter(x => x.id !== v.id)); m.fechar();
    S.carrinho = v.itens; S.correcoes = v.correcoes || []; LS.setItem(chave('correcoes'), JSON.stringify(S.correcoes)); S.destaque = v.itens.at(-1)?.k || null;
    renderCarrinho(); bip(true); toast(`Venda de ${v.rotulo} de volta. Continue bipando ou finalize.`, 'ok', 4000); $('#scan')?.focus();
  });
  $$('[data-desc]', m.el).forEach(b => b.onclick = async () => {
    const v = esperaLer().find(x => x.id === b.dataset.desc); if (!v) return;
    if (!await confirmar(`Descartar a venda em espera de <b>${esc(v.rotulo)}</b> (${brl(v.total)})?`, 'Descartar', true)) return;
    if (!ehDono() && !await autorizarDono('Descartar uma venda em espera')) return;
    (v.itens || []).forEach(i => anotarCorrecao(i, 0));
    esperaGravar(esperaLer().filter(x => x.id !== v.id)); m.fechar(); renderCarrinho(); toast('Venda descartada');
  });
}
// Corrigir um item lançado há pouco (ex.: digitou errado) não pede senha. Item antigo pede a senha do dono.
// Toda correção fica anotada na venda pra o dono conferir nos relatórios.
const MIN_CORRIGIR = 3;
async function podeCorrigir(it, motivo) {
  if (ehDono()) return true;
  if (!it.em || Date.now() - it.em < MIN_CORRIGIR * 60e3) return true;
  return autorizarDono(`${motivo}. Foi lançado há mais de ${MIN_CORRIGIR} minutos, por isso precisa da senha.`);
}
function anotarCorrecao(it, para) {
  S.correcoes = S.correcoes || [];
  S.correcoes.push({ nome: it.nome, de: it.qtd, para, unidade: it.unidade, valor: r2(it.preco * (it.qtd - para)), por: S.op?.nome || '', em: agoraISO() });
  try { LS.setItem(chave('correcoes'), JSON.stringify(S.correcoes)); } catch { }
}
async function tirarItem(k) {
  const it = S.carrinho.find(i => i.k === k); if (!it) return;
  if (!await podeCorrigir(it, `Tirar "${it.nome}" da venda`)) return;
  anotarCorrecao(it, 0);
  S.carrinho = S.carrinho.filter(i => i.k !== k);
  if (S.destaque === k) S.destaque = S.carrinho.at(-1)?.k || null;
  renderCarrinho(); toast('Item retirado');
}
async function editarItem(k) {
  const it = S.carrinho.find(i => i.k === k); if (!it) return;
  if (it.balanca) return toast('Item de balança: para mudar, tire e bipe a etiqueta de novo', 'aviso');
  const r = await formulario({
    titulo: esc(it.nome), ok: 'Alterar',
    campos: [{ id: 'qtd', ajuda: (e => e ? (+e.estoque > 0 ? 'Tem ' + fmtEst(e.estoque, e.unidade) + ' no estoque.' : 'Sem estoque no sistema.') : '')(estDoItem(it)), label: it.por_valor ? 'Valor da balança (R$)' : it.unidade === 'kg' ? 'Peso (kg)' : it.unidade === 'dz' ? 'Quantas dúzias' : 'Quantidade', tipo: 'decimal', valor: it.por_valor ? fmtN(it.total) : fmtN(it.qtd, it.unidade === 'kg' ? 3 : Number.isInteger(it.qtd) ? 0 : 3), auto: true, grande: true }],
    extraRodape: `<button class="bt perigo" type="button" id="btTirar">Tirar item</button>`,
    montar: (el, m) => { $('#btTirar', el).onclick = () => { m.fechar(); tirarItem(k); }; },
  });
  if (!r) return;
  const vl = it.por_valor ? r2(num(r.qtd)) : null; if (vl === it.total) return;
  const q = vl != null ? (vl > 0 ? Math.max(.001, r3(vl / it.preco)) : 0) : it.unidade === 'kg' ? pesoKg(r.qtd) : num(r.qtd);
  if (q <= 0) return tirarItem(k);
  if (q < it.qtd && !await podeCorrigir(it, `Diminuir a quantidade de "${it.nome}"`)) return;
  if (q < it.qtd) anotarCorrecao(it, r3(q));
  it.qtd = r3(q); it.total = vl ?? r2(it.qtd * it.preco); S.destaque = k; renderCarrinho();
}
/* ---------------- Modo PDV: frente de caixa ---------------- */
function pdvTopoHTML() {
  return `<div class="pdvt"><div class="pdvt-marca">${logoMerc()}<div><b>${esc(S.loja.nome)}</b><small>Caixa · ${esc(S.caixa?.operador_nome || S.op?.nome || '')}</small></div></div>
    <button class="pdvt-esp" id="pdvEsp" hidden></button>${DEMO ? '<button class="bt tour-bt" id="pdvTour">' + ic('play') + '<span>Apresentação</span></button>' : ''}<div class="pdvt-st" id="pdvSt"></div><div class="pdvt-hora num" id="pdvHora"></div>
    <button class="bt pdvt-fiscal" id="btFiscal">${ic('cadeado')} Fiscal <kbd>F12</kbd></button></div>`;
}
function pdvTeclasHTML() {
  const t = [['F2', 'Finalizar', 'fin'], ['F3', 'Em espera', 'espera'], ['F4', 'Quantidade', 'qtd'], ['F6', 'Consultar preço', 'preco'], ['F7', 'Item avulso', 'avulso'], ['F8', 'Tirar último', 'remover'], ['F9', 'Último cupom', 'reimprimir'], ['Esc', 'Cancelar venda', 'cancelar'], ['F12', 'Fiscal', 'fiscal']];
  return `<div class="pdvk">${t.map(([k, n, a]) => `<button data-pk="${a}"><kbd>${k}</kbd>${n}</button>`).join('')}</div>`;
}
let pdvRelogio = 0;
function montarPdv() {
  const hora = () => { const h = $('#pdvHora'); if (h) h.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  hora(); clearInterval(pdvRelogio); pdvRelogio = setInterval(hora, 15e3);
  $('#btFiscal').onclick = menuFiscal; $('#pdvTour')?.addEventListener('click', () => { S.tourTela = null; tour(0); }); $('#pdvEsp').onclick = retomarEspera;
  $$('[data-pk]').forEach(b => b.onclick = () => b.dataset.pk === 'fiscal' ? menuFiscal() : acaoPdv(b.dataset.pk));
  pdvStatus();
}
function pdvStatus() { const st = $('#pdvSt'); if (!st) return; const n = S.carrinho.length; st.className = 'pdvt-st ' + (n ? 'em' : 'livre'); st.textContent = n ? 'EM VENDA' : 'CAIXA LIVRE'; }
async function ligarPdv() {
  if (!await confirmar('Ligar o <b>Modo PDV</b> neste computador?<br><br>A tela fica só com o caixa: bipar, ver o total e finalizar. Cadastrar, cancelar item, cancelar venda e sair do PDV pedem a <b>senha do fiscal</b> (a senha do dono, tecla F12).', 'Ligar Modo PDV')) return;
  if (!S.loja.pinDono) toast('Dica: crie a senha do dono em Ajustes para o fiscal liberar as ações.', 'aviso', 6000);
  LS.setItem('mc_pdv', '1'); sessionStorage.removeItem('mc_pdv_pausa'); sessionStorage.removeItem('mc_admin');
  S.pagina = 'vender'; montarShell(); try { document.documentElement.requestFullscreen?.(); } catch { }
}
function voltarPdv() { sessionStorage.removeItem('mc_pdv_pausa'); sessionStorage.removeItem('mc_admin'); S.pagina = 'vender'; montarShell(); }
async function menuFiscal() {
  if (pilha.length) return;
  if (!await autorizarDono('Fiscal: digite a senha para liberar')) return;
  const m = abrirModal({
    titulo: 'Fiscal', corpo: `<div class="fiscal">
      <button data-f="cad" autofocus>${ic('produtos')}<b>Cadastrar produto</b><small>Bipe ou digite o código</small></button>
      <button data-f="preco">${ic('busca')}<b>Mudar preço de um produto</b><small>Busca pelo código ou nome</small></button>
      <button data-f="item">${ic('x')}<b>Cancelar um item</b><small>Escolha o item da venda</small></button>
      <button data-f="venda">${ic('alerta')}<b>Cancelar a venda</b><small>Limpa todos os itens</small></button>
      <button data-f="painel">${ic('caixa')}<b>Abrir o painel</b><small>Caixa, sangria, relatórios</small></button>
      <button data-f="sair">${ic('sair')}<b>Desligar o Modo PDV</b><small>Volta para a tela normal</small></button></div>`,
  });
  $$('[data-f]', m.el).forEach(b => b.onclick = async () => {
    m.fechar(); const f = b.dataset.f;
    if (f === 'cad') { const p = await editarProduto(null, {}); if (p) adicionar(p); }
    if (f === 'preco') {
      const r = await formulario({ titulo: 'Mudar preço', ok: 'Buscar', campos: [{ id: 'q', label: 'Bipe o produto ou digite o nome', auto: true, grande: true }] });
      if (!r) return; const q = String(r.q || '').trim(); const p = S.porCodigo.get(q) || buscarProdutos(q)[0];
      if (!p) return toast('Produto não encontrado', 'aviso'); await editarProduto(p);
    }
    if (f === 'item') {
      if (!S.carrinho.length) return toast('Não há itens na venda', 'aviso');
      const m2 = abrirModal({ titulo: 'Qual item cancelar?', corpo: `<div class="fiscal-itens">${S.carrinho.map((it, i) => `<button data-k="${it.k}"><span>${i + 1}. ${esc(it.nome)}</span><b class="num">${brl(it.total)}</b></button>`).join('')}</div>` });
      $$('[data-k]', m2.el).forEach(x => x.onclick = () => { m2.fechar(); tirarItem(x.dataset.k); });
    }
    if (f === 'venda') { if (!S.carrinho.length) return; const it = S.carrinho; it.forEach(i => anotarCorrecao(i, 0)); S.carrinho = []; S.destaque = null; renderCarrinho(); toast('Venda cancelada pelo fiscal'); }
    if (f === 'painel') { sessionStorage.setItem('mc_pdv_pausa', '1'); if (balcao()) { sessionStorage.setItem('mc_admin', '1'); usoAdm = Date.now(); } document.body.classList.remove('modo-pdv'); montarShell(); toast('Painel aberto. Para voltar, toque em "Voltar ao PDV".'); }
    if (f === 'sair') { LS.removeItem('mc_pdv'); sessionStorage.removeItem('mc_pdv_pausa'); document.body.classList.remove('modo-pdv'); try { document.fullscreenElement && document.exitFullscreen(); } catch { } montarShell(); toast('Modo PDV desligado'); }
  });
}
async function acaoPdv(a) {
  if (a === 'fin') return finalizar();
  if (a === 'espera') return S.carrinho.length ? porEmEspera() : retomarEspera();
  if (a === 'chegou') return entradaMercadoria();
  if (a === 'comanda') return puxarComanda();
  if (a === 'qtd') {
    if (!S.carrinho.length) { const r = await formulario({ titulo: 'Quantidade do próximo item', ok: 'OK', campos: [{ id: 'q', label: 'Quantidade', tipo: 'decimal', auto: true, grande: true }] }); if (r && num(r.q) > 0) { S.proxQtd = num(r.q); mostrarBadge(); } return; }
    return editarItem(S.destaque || S.carrinho.at(-1).k);
  }
  if (a === 'preco') return consultarPreco();
  if (a === 'avulso') return itemAvulso();
  if (a === 'remover') { if (S.carrinho.length) tirarItem(S.carrinho.at(-1).k); return; }
  if (a === 'localizar') return localizarVenda();
  if (a === 'reimprimir') { if (S.ultimaVenda) imprimir(cupomHTML(S.ultimaVenda)); else toast('Nenhuma venda feita ainda neste aparelho', 'aviso'); return; }
  if (a === 'cancelar') {
    if (!S.carrinho.length) return;
    if (!await confirmar('Cancelar a venda atual e limpar todos os itens?', 'Cancelar venda', true)) return;
    if (!ehDono() && !await autorizarDono('Cancelar a venda em andamento')) return;
    S.carrinho = []; S.destaque = null; S.correcoes = []; LS.removeItem(chave('correcoes')); renderCarrinho(); toast('Venda cancelada');
  }
}
async function itemAvulso(pre = {}) {
  const r = await formulario({
    titulo: 'Item avulso (sem cadastro)', ok: 'Lançar', campos: [
      { id: 'nome', label: pre.codigo ? 'Nome do produto' : 'Descrição', valor: pre.nome || (pre.codigo ? '' : 'Diversos'), obrig: true, auto: !!pre.codigo },
      { id: 'preco', label: 'Preço unitário (R$)', tipo: 'dinheiro', obrig: true, auto: !pre.codigo, grande: true },
      { id: 'qtd', label: 'Quantidade', tipo: 'decimal', valor: pre.qtd || '1' },
    ],
  });
  if (!r || num(r.preco) <= 0) return;
  const qtd = num(r.qtd) || 1, preco = r2(num(r.preco));
  let pid = null;
  if (pre.codigo) {   // código novo: já vira produto "a completar" (na próxima vez o caixa reconhece)
    try { const salvo = await API.salvar('produtos', { codigo: pre.codigo, nome: r.nome.trim(), unidade: 'un', preco_venda: preco, preco_custo: 0, estoque: 0, estoque_min: 0, foto: '', a_completar: true, ativo: true }); if (!S.produtos.some(x => x.id === salvo.id)) S.produtos.push(salvo); indexar(); pid = salvo.id; }
    catch (e) { console.warn(e); }
  }
  const it = { k: uid(), produto_id: pid, codigo: pre.codigo || '', nome: r.nome, unidade: 'un', qtd, preco, custo: 0, total: r2(qtd * preco) };
  it.em = Date.now(); S.carrinho.push(it); S.destaque = it.k; bip(true); renderCarrinho();
}
async function produtoNaoEncontrado(codigo, qtd) {
  const m = abrirModal({
    titulo: 'Produto não cadastrado',
    corpo: `<p style="margin:0 0 6px">Nenhum produto com o código:</p><p class="num" style="font-size:24px;font-weight:800;margin:0">${esc(codigo)}</p>`,
    rodape: `<button class="bt" data-av>Vender agora (o dono completa depois)</button><button class="bt pri" data-cad autofocus>${pdvAtivo() ? 'Chamar fiscal e cadastrar' : ehDono() ? 'Cadastrar agora' : 'Cadastrar agora (senha do dono)'}</button>`,
  });
  $('[data-av]', m.el).onclick = () => { m.fechar(); itemAvulso({ codigo, qtd: qtd ? String(qtd) : '1' }); };
  $('[data-cad]', m.el)?.addEventListener('click', async () => {
    m.fechar(); if ((pdvAtivo() || !ehDono()) && !await autorizarDono(`Cadastrar o código ${codigo}`)) return; // caixa chama o dono na hora
    const p = await editarProduto(null, { codigo });
    if (p) adicionar(p, qtd);
  });
}
function consultarPreco() {
  const m = abrirModal({
    titulo: 'Consultar preço', corpo: `<div class="campo"><label>Bipe ou digite o código / nome</label><input id="cpInp" class="inp inp-grande" autocomplete="off" autofocus></div><div id="cpRes"></div>`,
  });
  const mostrar = p => {
    $('#cpRes', m.el).innerHTML = p ? `<div class="res">${p.foto ? `<img class="foto-gr" src="${esc(p.foto)}" alt="">` : ''}<b style="font-size:18px">${esc(p.nome)}</b><span class="suave">${esc(p.codigo || '')}</span>
      <div style="font-size:40px;font-weight:800" class="num bom">${brl(p.preco_venda)}${p.unidade === 'kg' ? '<small style="font-size:18px"> /kg</small>' : ''}</div>${doisModos(p) ? `<div class="num" style="font-size:22px;font-weight:700">${p.unidade === 'kg' ? 'Unidade ' + brl(p.preco_alt) : brl(p.preco_alt) + ' /kg'}</div>` : ''}${+p.preco_dz > 0 ? `<div class="num" style="font-size:22px;font-weight:700">Dúzia ${brl(p.preco_dz)}</div>` : ''}
      <span>Estoque: <b>${fmtEst(p.estoque, p.unidade)}</b>${p.validade ? ` · Validade ${new Date(p.validade + 'T12:00').toLocaleDateString('pt-BR')}` : ''}</span></div>` : '<p class="verm">Produto não encontrado.</p>';
  };
  $('#cpInp', m.el).addEventListener('keydown', e => {
    if (e.key !== 'Enter') return; e.preventDefault();
    const t = e.target.value.trim(); e.target.value = '';
    const b = lerBalanca(t);
    const p = S.porCodigo.get(t) || b?.p || buscarProdutos(t)[0];
    bip(!!p); mostrar(p);
  });
}

/* ---------------- cartão parcelado (Padrão HR 1b · tabela da maquininha, igual ao painel do Belo v44) ----------------
   S.loja.config.cartao = { max, semJuros, margem, taxas: { debito, '1'..'12' } }. Até o "sem juros" a loja paga a taxa;
   acima, o cliente paga a taxa daquela parcela: total = valor × (1 + margem) ÷ (1 − taxa). Taxas só o dono vê. */
const TAXAS0 = { debito: 0, ...Object.fromEntries(Array.from({ length: 12 }, (_, k) => [String(k + 1), 0])) };
const credCfg = () => { const c = (S.loja && S.loja.config && S.loja.config.cartao) || {}; return { max: Math.max(1, Math.min(12, +c.max || 3)), semJuros: Math.max(1, Math.min(12, +c.semJuros || 3)), margem: +c.margem || 0, taxas: { ...TAXAS0, ...(c.taxas || {}) } }; };
function condCartao(base, n, C = credCfg()) {
  n = Math.max(1, Math.min(C.max, n | 0)); const tx = +C.taxas[String(n)] || 0, comJ = n > C.semJuros;
  const cob = comJ ? Math.round(Math.ceil(base * (1 + C.margem / 100) / (1 - Math.min(tx, 90) / 100) / n * 100) / 100 * n * 100) / 100 : base;
  return { n, parcela: Math.round(cob / n * 100) / 100, cobrado: cob, juros: Math.round((cob - base) * 100) / 100, comJuros: comJ && cob > base, taxa: tx };
}
async function condicoesCartao(depois) {
  const C = credCfg();
  const step = (k, l, d, v, mi, ma, st, un) => `<div class="cc-row"><div class="cc-tx"><b>${l}</b><small>${d}</small></div><div class="cc-step" data-min="${mi}" data-max="${ma}" data-st="${st}"><button type="button" class="cc-b" data-d="-1" aria-label="Diminuir">−</button><label class="cc-v"><input data-k="${k}" inputmode="decimal" value="${String(v).replace('.', ',')}" aria-label="${l}"><span>${un}</span></label><button type="button" class="cc-b" data-d="1" aria-label="Aumentar">+</button></div></div>`;
  const m = abrirModal({ titulo: 'Condições do cartão', corpo: `<div class="cc">
    <section class="cc-card"><h4>Parcelamento no crédito</h4>${step('max', 'Parcelar em até', 'Máximo de vezes no crédito', C.max, 1, 12, 1, 'x')}${step('sem', 'Sem juros até', 'Até aqui a loja paga a taxa', C.semJuros, 1, 12, 1, 'x')}${step('mar', 'Sua margem acima', 'A mais em cima da taxa, só nas vezes com juros', C.margem, 0, 20, 0.5, '%')}</section>
    <section class="cc-card"><h4>Tabela da maquininha</h4><p class="cc-sub">Copie do app da maquininha. O cliente não vê.</p>${step('debito', 'Débito', 'Taxa no débito', C.taxas.debito, 0, 40, 0.01, '%')}${Array.from({ length: 12 }, (_, k) => step(String(k + 1), k ? `Crédito ${k + 1}x` : 'Crédito à vista (1x)', '', C.taxas[String(k + 1)], 0, 40, 0.01, '%')).join('')}</section>
    <button class="bt pri bloco" id="ccOk">Salvar condições do cartão</button></div>` });
  const el = m.el, num2 = k => +String($(`[data-k="${k}"]`, el).value).replace(',', '.') || 0;
  $$('.cc-step', el).forEach(st => st.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = $('input', st); i.value = String(Math.round(Math.max(+st.dataset.min, Math.min(+st.dataset.max, (+String(i.value).replace(',', '.') || 0) + +st.dataset.st * +b.dataset.d)) * 100) / 100).replace('.', ','); }));
  $('#ccOk', el).onclick = async e => { const b = e.target; const max = Math.round(Math.min(12, Math.max(1, num2('max'))));
    const novo = { max, semJuros: Math.min(max, Math.round(Math.max(1, num2('sem')))), margem: Math.min(20, num2('mar')), taxas: Object.fromEntries(Object.keys(TAXAS0).map(k => [k, Math.min(40, num2(k))])) };
    b.disabled = true; b.textContent = 'Salvando…';
    try { await API.salvarLoja({ config: mesclar(S.loja.config || {}, { cartao: novo }) }); toast(`Crédito em até ${novo.max}x, sem juros até ${novo.semJuros}x`); m.fechar(); depois?.(); }
    catch (err) { b.disabled = false; b.textContent = 'Salvar condições do cartão'; toast('Não consegui salvar: ' + err.message, 'erro'); } };
}
/* ---------------- pagamento ---------------- */
async function finalizar() {
  if (!S.carrinho.length || pilha.length) return;
  const sub = totalCarrinho();
  const st = { desconto: 0, pags: [], forma: 'dinheiro', cliente: null, parc: 1 };
  // Dividir a conta: st.div = { n, modo: 'igual' | 'itens', quem: [Set de pessoas por item], atual }. Cada pagamento leva a pessoa que pagou.
  const partes = () => {
    const d = st.div, cent = Math.round((sub - st.desconto) * 100), v = Array(d.n).fill(0);
    if (d.modo === 'igual') v.fill(1);
    else S.carrinho.forEach((i, k) => { const q = d.quem[k].size ? [...d.quem[k]] : v.map((_, x) => x); q.forEach(x => { v[x] += i.total / q.length; }); });
    const tot = soma(v, x => x) || 1, c = v.map(x => Math.floor(cent * x / tot + 1e-6)); let resto = cent - soma(c, x => x);
    for (let k = 0; resto > 0; k = (k + 1) % d.n) if (v[k] > 0) { c[k]++; resto--; }   // os centavos que sobram ficam com os primeiros
    return c.map(x => x / 100);
  };
  const deve = k => r2(partes()[k] - soma(st.pags.filter(p => p.pessoa === k), p => p.valor - (p.juros || 0)));
  const FORMAS = [['dinheiro', 'Dinheiro', 'D'], ['pix', 'Pix', 'P'], ['debito', 'Débito', 'B'], ['credito', 'Crédito', 'C'], ['fiado', 'Fiado', 'F']].filter(f => f[0] !== 'fiado' || modOn('fiado'));
  const m = abrirModal({
    titulo: 'Pagamento', larg: true, fixo: true,
    corpo: `<div class="pag"><div>
      ${modOn('dividir') ? '<div id="divBox"></div>' : ''}
      <div class="formas">${FORMAS.map(f => `<button class="forma" data-f="${f[0]}">${f[1]}<kbd>${f[2]}</kbd></button>`).join('')}</div>
      <div id="cliBox"></div><div id="credBox" class="cred-box" hidden></div>
      <div class="campo"><label id="lbValor">Valor recebido</label><input id="pgValor" class="inp inp-grande num" inputmode="decimal" autocomplete="off"></div>
      <div id="notas" class="notas"></div><div id="pixBox"></div>
      <button class="bt bloco" id="btAddPg">Lançar pagamento <kbd>Enter</kbd></button>
      <div id="listaPg" class="lista-pg"></div></div>
      <div class="res">
        <div class="res-l"><span>Subtotal</span><b class="num">${brl(sub)}</b></div>
        <div class="res-l"><span>Desconto · <button class="link" id="btDesc">alterar</button></span><b class="num" id="rDesc">R$ 0,00</b></div>
        <div class="res-l tot"><span>Total</span><b class="num" id="rTot"></b></div>
        <div class="res-l"><span>Pago</span><b class="num" id="rPago"></b></div>
        <div class="res-falta" id="rFalta"></div>
        <button class="bt pri grande bloco" id="btConf" disabled data-porque="Falta registrar o pagamento">Concluir venda</button>
        <button class="bt bloco" id="btVolta">Voltar para a venda</button>
      </div></div>`,
  });
  const el = m.el, inp = $('#pgValor', el);
  const juros = () => r2(soma(st.pags, p => p.juros || 0));
  const total = () => r2(sub - st.desconto + juros());
  const pago = () => r2(soma(st.pags, p => p.valor));
  const falta = () => r2(total() - pago());
  const agora = () => st.div ? Math.min(deve(st.div.atual), falta()) : falta();   // quanto falta de quem está pagando
  const fl0 = () => agora();
  const proxima = () => { if (!st.div) return; const d = st.div; if (deve(d.atual) > 0) return; for (let i = 1; i <= d.n; i++) { const k = (d.atual + i) % d.n; if (deve(k) > 0) { d.atual = k; return; } } };
  function renderDiv() {
    const bx = $('#divBox', el); if (!bx) return; const d = st.div;
    if (!d) { bx.innerHTML = st.pags.length ? '' : `<button class="bt bloco div-ab" id="dvAb">${ic('pessoas')} Dividir a conta</button>`; const b = $('#dvAb', bx); if (b) b.onclick = () => { st.div = { n: 2, modo: 'igual', quem: S.carrinho.map(() => new Set()), atual: 0 }; st.troco = null; render(); sugerir(); }; return; }
    const v = partes(), trava = st.pags.length > 0;
    bx.innerHTML = `<div class="div-cx"><div class="div-t"><b>Dividir a conta</b>${trava ? '' : '<button class="link" data-dv="x">não dividir</button>'}</div>
      ${trava ? '' : `<div class="div-op"><div class="div-n"><button class="bt" data-dv="-" aria-label="Menos uma pessoa" ${d.n <= 2 ? 'disabled' : ''}>−</button><b class="num">${d.n} pessoas</b><button class="bt" data-dv="+" aria-label="Mais uma pessoa" ${d.n >= 12 ? 'disabled' : ''}>+</button></div>
        <div class="div-m"><button data-dm="igual" class="${d.modo === 'igual' ? 'on' : ''}" aria-pressed="${d.modo === 'igual'}">Igual</button><button data-dm="itens" class="${d.modo === 'itens' ? 'on' : ''}" aria-pressed="${d.modo === 'itens'}">Pelo que consumiu</button></div></div>
      ${d.modo === 'itens' ? `<div class="div-it">${S.carrinho.map((i, k) => `<div><span>${esc(i.nome)}<small class="num">${brl(i.total)}${d.quem[k].size ? '' : ' · todos dividem'}</small></span><div>${v.map((_, x) => `<button data-di="${k}" data-dp="${x}" class="${d.quem[k].has(x) ? 'on' : ''}" aria-pressed="${d.quem[k].has(x)}" aria-label="Pessoa ${x + 1}">${x + 1}</button>`).join('')}</div></div>`).join('')}</div>` : ''}`}
      ${st.troco ? `<div class="div-tr">Troco da Pessoa ${st.troco.k + 1}: <b class="num">${brl(st.troco.v)}</b></div>` : ''}
      <div class="div-p">${v.map((x, k) => { const f = deve(k), ok = f <= 0; return `<button data-pe="${k}" class="${ok ? 'ok' : k === d.atual ? 'on' : ''}" ${ok ? 'disabled' : ''} aria-pressed="${k === d.atual}"><small>Pessoa ${k + 1}</small><b class="num">${ok ? (x > 0 ? '✓ pagou' : 'nada') : brl(f)}</b></button>`; }).join('')}</div></div>`;
    const mudou = () => { d.atual = 0; if (deve(0) <= 0) proxima(); render(); sugerir(); };
    $$('[data-dv]', bx).forEach(b => b.onclick = () => { const a = b.dataset.dv; if (a === 'x') st.div = null; else { d.n += a === '+' ? 1 : -1; d.quem.forEach(q => [...q].forEach(x => x >= d.n && q.delete(x))); } if (st.div) mudou(); else { render(); sugerir(); } });
    $$('[data-dm]', bx).forEach(b => b.onclick = () => { d.modo = b.dataset.dm; mudou(); });
    $$('[data-di]', bx).forEach(b => b.onclick = () => { const q = d.quem[+b.dataset.di], x = +b.dataset.dp; q.has(x) ? q.delete(x) : q.add(x); const y = $('.div-it', bx)?.scrollTop || 0; mudou(); const n = $('.div-it', el); if (n) n.scrollTop = y; });
    $$('[data-pe]', bx).forEach(b => b.onclick = () => { d.atual = +b.dataset.pe; render(); sugerir(); });
  }
  const render = () => {
    renderDiv();
    $$('.forma', el).forEach(b => b.classList.toggle('sel', b.dataset.f === st.forma));
    $('#rDesc', el).textContent = st.desconto ? '- ' + brl(st.desconto) : brl(0);
    $('#rTot', el).textContent = brl(total()); $('#rPago', el).textContent = brl(pago());
    const f = falta(), rf = $('#rFalta', el);
    if (st.troco) { rf.className = 'res-falta troco'; rf.innerHTML = `Troco da Pessoa ${st.troco.k + 1}<big class="num">${brl(st.troco.v)}</big>${f > 0 ? `<small>Agora: Pessoa ${st.div.atual + 1} · falta ${brl(f)} no total</small>` : '<small>Tudo pago</small>'}`; }
    else if (f > 0) { rf.className = 'res-falta falta'; rf.innerHTML = `${st.div ? `Pessoa ${st.div.atual + 1} paga` : 'Falta receber'}<big class="num">${brl(agora())}</big>${st.div ? `<small>falta ${brl(f)} no total</small>` : ''}`; }
    else if (f === 0) { rf.className = 'res-falta troco'; rf.innerHTML = 'Tudo pago<big>Sem troco</big>'; }
    else { rf.className = 'res-falta troco'; rf.innerHTML = `Troco<big class="num">${brl(-f)}</big>`; }
    $('#btConf', el).disabled = f > 0;
    // crédito: em quantas vezes (só aparece no crédito)
    const cbx = $('#credBox', el), C = credCfg(), fp = agora(), base = Math.min(num(inp.value) > 0 ? num(inp.value) : fp, fp);
    cbx.hidden = !(st.forma === 'credito' && f > 0 && C.max > 1);
    if (!cbx.hidden) { st.parc = Math.min(st.parc, C.max); const c = condCartao(base, st.parc, C);
      cbx.innerHTML = `<div class="cred-t"><b>Em quantas vezes?</b>${ehDono() ? '<button class="link" id="credCfg">Condições</button>' : ''}</div><div class="cred-l">${Array.from({ length: C.max }, (_, k) => { const x = condCartao(base, k + 1, C); return `<button class="cred-p${x.n === st.parc ? ' on' : ''}${x.comJuros ? ' cj' : ''}" data-parc="${x.n}" aria-pressed="${x.n === st.parc}"><b>${x.n}x</b><span class="num">${brl(x.parcela)}</span></button>`; }).join('')}</div>
        <div class="cred-r"><span class="cred-tag ${c.comJuros ? 'j' : 's'}">${c.n === 1 ? 'À vista' : c.comJuros ? 'Com juros' : 'Sem juros'}</span><div class="cred-big">${c.n}x de <b class="num">${brl(c.parcela)}</b></div>${c.comJuros ? `<div class="res-l"><span>Cliente paga no cartão</span><b class="num">${brl(c.cobrado)}</b></div>` : ''}${ehDono() && c.taxa ? `<div class="res-l ok"><span>Cai na sua conta ≈</span><b class="num">${brl(c.cobrado * (1 - c.taxa / 100))}</b></div>` : ''}</div>`;
      $$('[data-parc]', cbx).forEach(b => b.onclick = () => { st.parc = +b.dataset.parc; render(); });
      const cc = $('#credCfg', cbx); if (cc) cc.onclick = () => condicoesCartao(render); }
    $('#lbValor', el).textContent = st.forma === 'dinheiro' ? 'Valor recebido em dinheiro' : `Valor no ${NOME_FORMA[st.forma].toLowerCase()}`;
    $('#listaPg', el).innerHTML = st.pags.map((p, i) => `<div class="pg"><span>${p.pessoa != null ? `Pessoa ${p.pessoa + 1} · ` : ''}${NOME_FORMA[p.forma]}${p.parcelas > 1 ? ` ${p.parcelas}x de ${brl(p.parcela)}` : ''}${p.forma === 'fiado' && st.cliente ? ` · ${esc(st.cliente.nome)}` : ''}</span><span class="num">${brl(p.valor)} <button class="bt-ic" data-rmp="${i}">${ic('x')}</button></span></div>`).join('');
    $$('[data-rmp]', el).forEach(b => b.onclick = () => { const [p] = st.pags.splice(+b.dataset.rmp, 1); st.troco = null; if (st.div && p?.pessoa != null) st.div.atual = p.pessoa; render(); sugerir(); });
    const cb = $('#cliBox', el);
    if (st.forma === 'fiado' || st.pags.some(p => p.forma === 'fiado')) {
      if (st.cliente) {
        const c = st.cliente, disp = +c.limite > 0 ? r2(c.limite - c.saldo) : null;
        cb.innerHTML = `<div class="cli-sel"><div><b>${esc(c.nome)}</b><br><small>Deve ${brl(c.saldo)}${disp != null ? ` · limite disponível ${brl(disp)}` : ' · sem limite'}</small></div><button class="link" id="trocaCli">trocar</button></div>`;
        $('#trocaCli', el).onclick = escolherCli;
      } else cb.innerHTML = `<button class="bt bloco" id="escCli" style="margin-bottom:12px">${ic('fiado')} Escolher cliente do fiado</button>`, $('#escCli', el).onclick = escolherCli;
    } else cb.innerHTML = '';
    // dinheiro: notas que o cliente costuma dar (um toque e já lança)
    $('#btAddPg', el).innerHTML = `${st.forma === 'pix' && f > 0 ? (jeitoPix() === 'papel' && st.pixImp !== (num(inp.value) > 0 ? Math.min(num(inp.value), fl0()) : fl0()) ? 'Imprimir o QR' : 'Recebi o Pix') : 'Lançar pagamento'} <kbd>Enter</kbd>`; $('#btAddPg', el).classList.toggle('pri', st.forma === 'pix' && f > 0);
    const nt = $('#notas', el), fl = agora();
    if (st.forma === 'dinheiro' && fl > 0) {
      const ops = [fl, ...[2, 5, 10, 20, 50, 100, 200].map(n => Math.ceil(fl / n) * n)].map(r2).filter((v, i, a) => a.indexOf(v) === i && v >= fl && v <= 500).sort((a, b) => a - b).slice(0, 5);
      nt.innerHTML = ops.map((v, i) => `<button class="nota${i ? '' : ' exato'}" data-nota="${v}">${i ? brl(v) : 'Exato'}</button>`).join('');
      $$('[data-nota]', nt).forEach(b => b.onclick = () => { inp.value = fmtN(+b.dataset.nota); lancar(); });
    } else nt.innerHTML = '';
    // Pix: o jeito da loja já está escolhido (uma vez); aqui só aparece o que fazer agora
    const pb = $('#pixBox', el), px = pixDaLoja(), jeito = jeitoPix(), jp = JEITOS_PIX[jeito];
    if (st.forma === 'pix' && fl > 0) {
      const vPix = num(inp.value) > 0 ? Math.min(num(inp.value), fl) : fl, payload = px ? pixPayload(px.chave, px.nome, px.cidade, vPix) : '';
      let svg = ''; if (px) try { svg = qrSvg(payload, { margem: 2 }); } catch (e) { console.warn(e); }
      avisarCliente(svg && jeito !== 'maquina' ? { pix: svg, valorPix: brl(vPix) } : { pagando: true, falta: brl(fl) });
      st.pixV = vPix; st.imprimePix = () => imprimir(`${cabecalhoCupom()}<div class="cp-sep"></div><div class="cp-c"><b>PAGUE COM PIX</b><div class="cp-tot">${brl(vPix)}</div><div class="cp-qr">${svg}</div><div>Abra o app do banco → Pix → Ler QR Code</div></div><div class="cp-c cp-mini">Sistema HR Smart</div>`);
      pb.innerHTML = `<div class="pix-b"><div class="pix-c"><span class="pix-ic">${ic(jp.ic)}</span><div><b>${jp.t}</b><p>${jp.faz(brl(vPix), st.pixImp === vPix)}</p></div></div>
        ${jeito === 'aqui' ? `<div class="pix-img">${svg}</div>` : ''}
        <div class="pix-l">${jeito === 'tela' ? '<button class="link" data-px="tela">Abrir a tela do cliente</button>' : ''}${jeito === 'papel' ? (st.pixImp === vPix ? '<button class="link" data-px="imp">Imprimir de novo</button>' : '<button class="link" data-px="ja">Já recebi, sem imprimir</button>') : ''}${px && jeito !== 'maquina' ? '<button class="link" data-px="zap">Mandar no WhatsApp</button>' : ''}<button class="link" data-px="muda">Mudar o jeito</button></div></div>`;
      $$('[data-px]', pb).forEach(b => b.onclick = async () => {
        const q = b.dataset.px;
        if (q === 'imp') st.imprimePix();
        else if (q === 'ja') { st.pixImp = vPix; lancar(); }
        else if (q === 'tela') { abrirTelaCliente(); setTimeout(() => el.isConnected && render(), 1300); }   // a tela nova já abre com o QR
        else if (q === 'muda') { await escolherJeitoPix(); render(); sugerir(); }
        else { const r = await formulario({ titulo: 'Mandar o Pix no WhatsApp', ok: 'Abrir WhatsApp', campos: [{ id: 'tel', label: 'WhatsApp do cliente (DDD + número)', valor: st.cliente?.telefone || '', obrig: true, auto: true }] }); if (!r) return;
          window.open(`https://wa.me/${zapNum(r.tel)}?text=${encodeURIComponent(`Pix de ${brl(vPix)} para ${S.loja.nome}.\nCopie o código abaixo e cole no app do banco (Pix → Copia e Cola):`)}`, '_blank');
          setTimeout(() => window.open(`https://wa.me/${zapNum(r.tel)}?text=${encodeURIComponent(payload)}`, '_blank'), 900); }
      });
    } else { pb.innerHTML = ''; avisarCliente({ pagando: true, falta: fl > 0 ? brl(fl) : '' }); }
  };
  const sugerir = () => { const f = agora(); inp.value = f > 0 ? fmtN(f) : ''; setTimeout(() => { inp.focus(); inp.select(); }, 10); };
  const escolherForma = f => { st.forma = f; render(); sugerir(); if (f === 'fiado' && !st.cliente) escolherCli(); };
  async function escolherCli() {
    const c = await escolherCliente(); if (c) { st.cliente = c; } render(); sugerir();
  }
  const lancar = async () => {
    let v = r2(num(inp.value)); const f = agora(), pes = st.div ? { pessoa: st.div.atual } : {};
    if (v <= 0) { if (f <= 0) return concluir(); return; }
    if (f <= 0) return concluir();
    if (st.forma === 'pix' && jeitoPix() === 'papel' && st.pixImp !== Math.min(v, f)) { render(); st.imprimePix(); st.pixImp = st.pixV; render(); inp.focus(); return; }   // 1º Enter imprime, 2º confirma
    st.troco = null;
    if (st.div && st.forma === 'dinheiro' && v > f) { st.troco = { k: st.div.atual, v: r2(v - f) }; v = f; }   // o troco é de cada pessoa; na venda entra só a parte dela
    if (st.forma !== 'dinheiro') v = Math.min(v, f);
    if (st.div && st.forma === 'fiado' && st.pags.some(p => p.forma === 'fiado' && p.pessoa !== st.div.atual)) return toast('Só uma pessoa pode ficar no fiado em cada conta', 'erro', 3500);
    if (st.forma === 'credito' && st.parc > 1) { const c = condCartao(v, st.parc); st.pags.push({ forma: 'credito', valor: c.cobrado, juros: c.juros, parcelas: c.n, parcela: c.parcela, ...pes }); st.parc = 1; proxima(); render(); if (falta() > 0) sugerir(); else { inp.value = ''; $('#btConf', el).focus(); } return; }
    if (st.forma === 'fiado') {
      if (!st.cliente) return escolherCli();
      const ja = soma(st.pags.filter(p => p.forma === 'fiado'), p => p.valor);
      const c = st.cliente;
      if (+c.limite > 0 && r2(+c.saldo + ja + v) > +c.limite && !await autorizarDono(`${c.nome} vai passar do limite do fiado (${brl(c.limite)}).`)) return;
    }
    const igual = st.pags.find(p => p.forma === st.forma && !p.parcelas && p.pessoa === pes.pessoa);
    if (igual) igual.valor = r2(igual.valor + v); else st.pags.push({ forma: st.forma, valor: v, ...pes });
    const direto = st.forma === 'pix' && !st.div; proxima(); render();
    if (falta() > 0) sugerir(); else { inp.value = ''; $('#btConf', el).focus(); if (direto) return concluir(); }   // Pix que fecha a conta: um toque só
  };
  async function concluir() {
    if (falta() > 0) return;
    const temDin = st.pags.some(p => p.forma === 'dinheiro');
    const troco = r2(-falta());
    if (troco > 0 && !temDin) return toast('Só dá troco em pagamento com dinheiro', 'erro');
    const temFiado = st.pags.some(p => p.forma === 'fiado');
    const pags = []; for (const p of st.pags) { const j = !p.parcelas && pags.find(x => x.forma === p.forma && !x.parcelas); if (j) j.valor = r2(j.valor + p.valor); else pags.push({ ...p }); }   // conta dividida: junta por forma
    const venda = {
      id: uid(), loja_id: S.loja.id, caixa_id: S.caixa.id, operador_nome: S.op.nome,
      cliente_id: st.cliente && temFiado ? st.cliente.id : null, cliente_nome: st.cliente && temFiado ? st.cliente.nome : null,
      itens: S.carrinho.map(({ k, ...r }) => r), subtotal: sub, desconto: st.desconto, total: total(),
      ...(st.div ? { dividida: st.div.n } : {}), pagamentos: pags.map(p => ({ forma: p.forma, valor: r2(p.valor), ...(p.parcelas ? { parcelas: p.parcelas, parcela: p.parcela, juros: p.juros } : {}) })), troco, criado_em: agoraISO(), status: 'ok', ...(S.correcoes?.length ? { correcoes: S.correcoes } : {}),
    };
    $('#btConf', el).disabled = true;
    try { await comFila('registrarVenda', venda); }
    catch (e) { console.error(e); toast('Erro ao salvar a venda: ' + (e.message || e), 'erro', 5000); $('#btConf', el).disabled = false; return; }
    guardarCache();
    // a comanda só fecha quando a venda com os itens dela é feita (os itens levam o id da comanda, até na venda em espera)
    for (const id of new Set(S.carrinho.map(i => i.comanda_id).filter(Boolean))) API.salvar('comandas', { id, status: 'paga', venda_id: venda.id, paga_em: agoraISO() }).catch(e => console.warn('comanda', e));
    S.ultimaVenda = venda; S.carrinho = []; S.destaque = null; S.correcoes = []; LS.removeItem(chave('correcoes')); renderCarrinho();
    m.fechar(); window.HREfeitos?.vitoria('Venda feita', { sub: brl(venda.total ?? 0), tempo: 1400, leve: 1 }); vendaConcluida(venda);
  }
  inp.addEventListener('keydown', e => {
    const letra = FORMAS.find(f => f[2].toLowerCase() === e.key.toLowerCase());
    if (letra && !e.ctrlKey) { e.preventDefault(); return escolherForma(letra[0]); }
    if (e.key === 'Enter') { e.preventDefault(); lancar(); }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && pilha.at(-1)?.el === el) { e.stopPropagation(); m.fechar(); } });
  $$('.forma', el).forEach(b => b.onclick = () => escolherForma(b.dataset.f));
  $('#btAddPg', el).onclick = lancar;
  $('#btConf', el).onclick = e => { const r = concluir(); window.HRBotao?.espera(e.currentTarget, r); };
  $('#btVolta', el).onclick = () => m.fechar();
  $('#btDesc', el).onclick = async () => {
    if (st.div && st.pags.length) return toast('Alguém já pagou a parte dele. Para dar desconto, tire os pagamentos primeiro.', 'aviso', 4000);
    const r = await formulario({ titulo: 'Desconto', ok: 'Aplicar', campos: [{ id: 'd', label: 'Valor em R$ ou porcentagem (ex.: 5,00 ou 10%)', auto: true, grande: true, valor: st.desconto ? fmtN(st.desconto) : '' }] });
    if (!r) return sugerir();
    let d = r.d.includes('%') ? r2(sub * num(r.d.replace('%', '')) / 100) : r2(num(r.d));
    d = Math.max(0, Math.min(d, sub));
    const pct = sub ? d / sub * 100 : 0;
    if (pct > cfg().descontoCaixaPct + 0.001 && !await autorizarDono(`Desconto de ${fmtN(pct, 1)}% (o caixa pode dar até ${cfg().descontoCaixaPct}%)`)) return sugerir();
    st.desconto = d; if (pago() > total()) st.pags = st.pags.filter(p => p.forma === 'dinheiro');
    render(); sugerir();
  };
  render(); sugerir();
}
function escolherCliente() {
  return new Promise(res => {
    const m = abrirModal({
      titulo: 'Cliente do fiado', aoFechar: r => res(r || null),
      corpo: `<div class="campo"><input id="ecB" class="inp" placeholder="Buscar pelo nome ou telefone" autofocus></div><div id="ecL" class="tabela" style="max-height:50vh;overflow:auto"></div>`,
      rodape: `<button class="bt" id="ecNovo">${ic('mais')} Novo cliente</button>`,
    });
    const lista = () => {
      const t = semAcento($('#ecB', m.el).value);
      const cs = S.clientes.filter(c => semAcento(c.nome + ' ' + (c.telefone || '')).includes(t)).sort((a, b) => a.nome.localeCompare(b.nome)).slice(0, 50);
      $('#ecL', m.el).innerHTML = cs.length ? cs.map(c => `<div class="tl clic" style="grid-template-columns:1fr auto" data-id="${c.id}"><div><div class="t1">${esc(c.nome)}</div><div class="t2">${esc(c.telefone || '')}</div></div><b class="num ${+c.saldo > 0 ? 'verm' : ''}">${brl(c.saldo)}</b></div>`).join('') : '<div class="mais-linhas">Nenhum cliente encontrado</div>';
      $$('[data-id]', m.el).forEach(r => r.onclick = () => m.fechar(S.clientes.find(c => c.id === r.dataset.id)));
    };
    $('#ecB', m.el).oninput = lista;
    $('#ecB', m.el).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('[data-id]', m.el)?.click(); } };
    $('#ecNovo', m.el).onclick = async () => { const c = await editarCliente(null, { nome: $('#ecB', m.el).value }); if (c) m.fechar(c); };
    lista();
  });
}
function vendaConcluida(v) {
  avisarCliente({ fim: { total: brl(v.total), troco: v.troco > 0 ? brl(v.troco) : '' } }); setTimeout(() => { if (!S.carrinho.length) avisarCliente(); }, 8000);
  if (cfg().cupom.auto) imprimir(cupomHTML(v));
  const m = abrirModal({
    titulo: 'Venda concluída',
    corpo: `<div class="fim-venda"><div class="ok">${ic('ok', 'ic-grande')}</div>
      ${+v.troco > 0 ? `<div class="suave" style="font-weight:700">TROCO</div><div class="troco-gr num">${brl(v.troco)}</div>` : `<div style="font-size:28px;font-weight:800" class="num">${brl(v.total)}</div>`}
      <p class="suave">${numVenda(v) ? `Venda ${numVenda(v)} · ` : ''}${v.pagamentos.map(p => `${NOME_FORMA[p.forma]} ${brl(p.valor)}`).join(' · ')}${v.cliente_nome ? ` · ${esc(v.cliente_nome)}` : ''}</p>
      ${cfg().cupom.auto ? '<p class="suave">Cupom impresso.</p>' : '<div class="imp-perg">Imprimir o cupom?</div>'}</div>`,
    rodape: cfg().cupom.auto ? `<button class="bt pri grande bloco" data-nao autofocus>Nova venda <kbd>Enter</kbd></button>`
      : `<div class="imp-bts"><button class="bt grande" data-nao>Não imprimir <kbd>N</kbd> <kbd>Enter</kbd></button><button class="bt pri grande" data-imp>${ic('imprimir')} Imprimir <kbd>S</kbd></button></div>`,
  });
  const imp = () => { m.fechar(); imprimir(cupomHTML(v)); };
  $('[data-imp]', m.el)?.addEventListener('click', imp);
  $('[data-nao]', m.el).onclick = () => m.fechar();
  setTimeout(() => $('[data-nao]', m.el)?.focus(), 30);
  m.el.addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (!cfg().cupom.auto && (k === 's' || k === 'p' || k === 'i')) { e.preventDefault(); imp(); }
    else if (k === 'n') { e.preventDefault(); m.fechar(); }
  });
}

/* ---------------- abrir caixa ---------------- */
function telaAbrirCaixa() {
  const outros = (S.caixasAbertos || []).filter(c => c.id !== S.caixa?.id);
  $('#main').innerHTML = `<div class="abrir-cx card"><h3 style="font-size:20px">Caixa fechado</h3>
    <p class="suave" style="margin-top:0">Para começar a vender, abra o caixa informando o dinheiro de troco que está na gaveta.</p>
    <form id="fcx">${campoHTML({ id: 'ini', label: 'Troco inicial (R$)', tipo: 'dinheiro', valor: 0, grande: true })}
    <button class="bt pri grande bloco" type="submit">Abrir caixa</button></form>
    ${outros.length ? `<div style="margin-top:18px"><p class="suave" style="font-weight:600">Ou continue um caixa que já está aberto:</p>${outros.map(c => `<button class="bt bloco" data-cont="${c.id}" style="margin-bottom:8px">Continuar caixa de ${esc(c.operador_nome)} · aberto ${dataHora(c.aberto_em)}</button>`).join('')}</div>` : ''}</div>`;
  setTimeout(() => { $('#f_ini')?.focus(); $('#f_ini')?.select(); }, 30);
  $('#fcx').onsubmit = async e => {
    e.preventDefault();
    const c = { id: uid(), loja_id: S.loja.id, operador_id: S.op.id, operador_nome: S.op.nome, aberto_em: agoraISO(), valor_inicial: r2(num($('#f_ini').value)), status: 'aberto' };
    try { await comFila('abrirCaixa', c); } catch (err) { return toast('Erro ao abrir o caixa: ' + err.message, 'erro'); }
    lembrarCaixa(c); S.caixasAbertos.push(c); toast('Caixa aberto. Boas vendas!'); PG[S.pagina]();
  };
  $$('[data-cont]').forEach(b => b.onclick = () => { lembrarCaixa(outros.find(c => c.id === b.dataset.cont)); PG[S.pagina](); });
}

/* =====================================================================
   PRODUTOS
   ===================================================================== */
const prodFiltro = { t: '', f: 'todos' };
function situacaoProd(p) {
  const dv = diasAte(p.validade);
  return {
    semEst: (+p.estoque || 0) <= 0,
    baixo: +p.estoque_min > 0 && (+p.estoque || 0) <= +p.estoque_min,
    vence: dv != null && dv <= cfg().validadeDias, vencido: dv != null && dv < 0, dv,
  };
}
PG.produtos = () => {
  const ps = S.produtos, sit = ps.map(p => [p, situacaoProd(p)]);
  const cont = { todos: ps.length, baixo: sit.filter(([, s]) => s.baixo || s.semEst).length, vence: sit.filter(([, s]) => s.vence).length, semcod: ps.filter(p => !p.codigo && !p.codigo_balanca).length, sempreco: ps.filter(p => !(+p.preco_venda > 0)).length, completar: ps.filter(p => p.a_completar).length, off: (S.inativos || []).length };
  if (prodFiltro.f === 'off' && !cont.off) prodFiltro.f = 'todos';
  $('#main').innerHTML = `<div class="barra-ferr">
      <div class="busca">${ic('busca')}<input id="pB" class="inp" placeholder="Buscar por nome, categoria ou bipar o código" value="${esc(prodFiltro.t)}" autocomplete="off"></div>
      ${ehDono() && S.produtos.some(p => p.codigo && !p.foto && !p.foto_buscada) ? `<button class="bt" id="pFotos">${ic('camera')} Buscar fotos</button>` : ''}
      <button class="bt ${ehDono() ? '' : 'pri'}" id="pEnt">${ic('entrada')} Chegou mercadoria</button>${ehDono() ? `<label class="bt" title="O XML que o fornecedor manda por e-mail ou WhatsApp">${ic('entrada')} Importar nota (XML)<input type="file" id="pNfe" accept=".xml,text/xml,application/xml" hidden></label><button class="bt" id="pEtq">${ic('imprimir')} Etiquetas de preço</button><button class="bt pri" id="pNovo">${ic('mais')} Novo produto</button>` : ''}
    </div>
    <div class="chips" style="margin-bottom:14px">
      ${[['todos', 'Todos'], ...(cont.completar ? [['completar', 'Para completar']] : []), ...(cont.sempreco ? [['sempreco', 'Sem preço']] : []), ['baixo', 'Repor estoque'], ['vence', 'Vencendo'], ['semcod', 'Sem código'], ...(cont.off ? [['off', 'Desativados']] : [])].map(([k, l]) => `<button class="chip ${prodFiltro.f === k ? 'ativo' : ''}" data-f="${k}">${l}<b>${cont[k]}</b></button>`).join('')}
    </div><div id="pLista"></div>`;
  const lista = () => {
    let r = prodFiltro.f === 'off' ? S.inativos.map(p => [p, situacaoProd(p)]) : sit;
    if (prodFiltro.f === 'baixo') r = r.filter(([, s]) => s.baixo || s.semEst);
    if (prodFiltro.f === 'vence') r = r.filter(([, s]) => s.vence).sort((a, b) => a[1].dv - b[1].dv);
    if (prodFiltro.f === 'semcod') r = r.filter(([p]) => !p.codigo && !p.codigo_balanca);
    if (prodFiltro.f === 'sempreco') r = r.filter(([p]) => !(+p.preco_venda > 0));
    if (prodFiltro.f === 'completar') r = r.filter(([p]) => p.a_completar);
    if (prodFiltro.t) { const ids = new Set(buscarProdutos(prodFiltro.t).map(p => p.id)); r = prodFiltro.f === 'off' ? r.filter(([p]) => semAcento(p.nome + ' ' + (p.codigo || '')).includes(semAcento(prodFiltro.t))) : r.filter(([p]) => ids.has(p.id)); }
    if (prodFiltro.f !== 'vence') r = [...r].sort((a, b) => a[0].nome.localeCompare(b[0].nome));
    const tot = r.length; r = r.slice(0, 300);
    $('#pLista').innerHTML = !tot ? `<div class="card vazio">${ic('produtos', 'ic-grande')}<b>Nenhum produto aqui</b>${ehDono() && !S.produtos.length ? '<span>Cadastre um por um ou importe sua planilha em Ajustes.</span>' : ''}</div>` :
      `<div class="tabela"><div class="tl tl-prod cab"><span>Código</span><span>Produto</span><span class="dir">Preço</span><span class="dir">Estoque</span><span>Validade</span></div>
      ${r.map(([p, s]) => `<div class="tl tl-prod clic" data-id="${p.id}"${prodFiltro.f === 'off' ? '' : puxa(['Chegou', 'pxChegou', { id: p.id }], ehDono() ? ['Editar', 'pxVer', { id: p.id }] : null)}>
        <span class="t2 num so-pc">${esc(p.codigo || (p.codigo_balanca ? 'Balança ' + p.codigo_balanca : '—'))}</span>
        <div class="it-n">${mini(p.foto)}<div style="min-width:0"><div class="t1">${esc(p.nome)}</div><div class="t2">${esc(p.categoria || '')}${ehDono() && +p.preco_custo ? ` · custo ${brl(p.preco_custo)} · margem ${fmtN(margem(p), 0)}%` : ''}</div></div></div>
        <b class="dir num">${brl(p.preco_venda)}${p.unidade === 'kg' ? '<small class="suave">/kg</small>' : ''}${doisModos(p) ? `<small class="suave"> · ${brl(p.preco_alt)}${p.unidade === 'kg' ? ' un' : '/kg'}</small>` : ''}${+p.preco_dz > 0 ? `<small class="suave"> · dz ${brl(p.preco_dz)}</small>` : ''}</b>
        <span class="dir num so-pc">${s.semEst ? '<span class="tag verm">' : s.baixo ? '<span class="tag amb">' : '<span>'}${fmtEst(p.estoque, p.unidade)}</span></span>
        <span class="so-pc">${p.validade ? `<span class="tag ${s.vencido ? 'verm' : s.vence ? 'amb' : ''}">${new Date(p.validade + 'T12:00').toLocaleDateString('pt-BR')}</span>` : ''}</span></div>`).join('')}
      ${tot > 300 ? `<div class="mais-linhas">Mostrando 300 de ${tot}. Refine a busca.</div>` : ''}</div>`;
    $$('[data-id]', $('#pLista')).forEach(el => el.onclick = () => verProduto(S.produtos.find(p => p.id === el.dataset.id) || S.inativos.find(p => p.id === el.dataset.id)));
  };
  $('#pB').oninput = e => { prodFiltro.t = e.target.value.trim(); lista(); };
  $('#pB').onkeydown = e => {
    if (e.key !== 'Enter') return; const t = e.target.value.trim(); const p = S.porCodigo.get(t);
    if (p) { e.target.value = ''; prodFiltro.t = ''; lista(); verProduto(p); }
    else if (/^\d{6,}$/.test(t) && ehDono()) { e.target.value = ''; prodFiltro.t = ''; editarProduto(null, { codigo: t }).then(() => PG.produtos()); }
  };
  $$('[data-f]').forEach(b => b.onclick = () => { prodFiltro.f = b.dataset.f; PG.produtos(); });
  $('#pNovo')?.addEventListener('click', () => editarProduto(null).then(p => p && PG.produtos()));
  $('#pFotos')?.addEventListener('click', buscarFotos);
  $('#pEnt')?.addEventListener('click', () => entradaMercadoria()); // direto, sem mandar o clique como se fosse um produto
  $('#pNfe')?.addEventListener('change', e => { importarNFe(e.target.files[0]); e.target.value = ''; });
  $('#pEtq')?.addEventListener('click', etiquetasPreco);
  lista();
};
const margem = p => +p.preco_venda > 0 ? (p.preco_venda - p.preco_custo) / p.preco_venda * 100 : 0;
function verProduto(p) {
  if (ehDono()) return editarProduto(p).then(r => r !== null && S.pagina === 'produtos' && PG.produtos());
  abrirModal({
    titulo: esc(p.nome), corpo: `<div class="res"><span class="suave">${esc(p.codigo || '')}</span><div style="font-size:36px;font-weight:800" class="num bom">${brl(p.preco_venda)}${p.unidade === 'kg' ? '/kg' : ''}</div>${doisModos(p) ? `<div class="num" style="font-size:20px;font-weight:700">${p.unidade === 'kg' ? 'Unidade ' + brl(p.preco_alt) : brl(p.preco_alt) + ' /kg'}</div>` : ''}
    <span>Estoque: <b>${fmtEst(p.estoque, p.unidade)}</b></span>${p.validade ? `<span>Validade: ${new Date(p.validade + 'T12:00').toLocaleDateString('pt-BR')}</span>` : ''}</div>`,
  });
}
/* ---------------- dados do produto pelo código de barras ----------------
   1) catálogo compartilhado da HR Smart (/catalogo_ean: o que um mercadinho cadastra ajuda os outros)
   2) catálogos abertos: Open Food Facts, Open Beauty Facts e Open Products Facts (gratuitos)
   Preço nunca vem de fora: cada loja tem o seu. */
const CAT_TAGS = [[/beverage|bebida|drink|soda|refrigerante|juice|suco|water|agua|beer|cerveja|wine|vinho|coffee|cafe/, 'Bebidas'],
  [/dair|milk|leite|cheese|queijo|yogurt|iogurte|butter|manteiga/, 'Laticínios'], [/meat|carne|sausage|linguica|frango|chicken/, 'Açougue'],
  [/biscuit|cookie|biscoito|chocolate|candy|doce|snack|salgadinho/, 'Doces e biscoitos'], [/bread|pao|bakery|padaria/, 'Padaria'],
  [/fruit|vegetable|fruta|verdura|legume/, 'Hortifruti'], [/clean|limpeza|detergent|sabao|soap/, 'Limpeza'],
  [/hygiene|higiene|shampoo|toothpaste|creme-dental|deodorant|desodorante|beauty|cosmetic|papel-higienico/, 'Higiene'],
  [/./, 'Mercearia']];
async function buscarEAN(cod) {
  cod = String(cod || '').replace(/\D/g, '');
  if (cod.length < 8) return null;
  try { const c = await DB.get('/catalogo_ean', cod); if (c?.nome) return { ...c, fonte: 'catálogo HR Smart' }; } catch { }
  if (DEMO && !navigator.onLine) return null;
  const pega = async host => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 5000);
    try {
      const r = await fetch(`https://${host}/api/v2/product/${cod}.json?fields=product_name,product_name_pt,generic_name_pt,brands,quantity,categories_tags,image_front_url,image_front_small_url,image_url`, { signal: ctl.signal });
      const j = await r.json(); const p = j?.product; if (j?.status !== 1 || !p) return null;
      let nome = (p.product_name_pt || p.product_name || p.generic_name_pt || '').trim(); if (!nome) return null;
      const marca = String(p.brands || '').split(',')[0].trim();
      if (marca && !semAcento(nome).includes(semAcento(marca))) nome += ' ' + marca;
      if (p.quantity && !semAcento(nome).includes(semAcento(String(p.quantity)).replace(/\s/g, ''))) nome += ' ' + String(p.quantity).replace(/\s+/g, '');
      const tags = (p.categories_tags || []).join(' ');
      const foto = String(p.image_front_url || p.image_url || p.image_front_small_url || '');
      return { nome: nome.slice(0, 100), marca, foto: /^https:\/\//.test(foto) && foto.length < 400 ? foto : '', categoria: CAT_TAGS.find(([re]) => re.test(tags))[1], fonte: { openfoodfacts: 'Open Food Facts', openbeautyfacts: 'Open Beauty Facts', openproductsfacts: 'Open Products Facts' }[host.split('.')[1]] };
    } catch { return null; } finally { clearTimeout(t); }
  };
  const tempo = (pr, ms = 6000) => Promise.race([pr.catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
  // livros, cadernos com ISBN (978/979): Open Library
  const livro = async () => {
    if (!/^97[89]/.test(cod)) return null;
    const r = await fetch(`https://openlibrary.org/isbn/${cod}.json`); if (!r.ok) return null; const j = await r.json(); if (!j?.title) return null;
    return { nome: String(j.title).slice(0, 100), foto: j.covers?.[0] ? `https://covers.openlibrary.org/b/id/${j.covers[0]}-M.jpg` : '', categoria: 'Papelaria', fonte: 'Open Library' };
  };
  // Bluesoft Cosmos (maior base de produtos do Brasil) — precisa do token grátis em Ajustes
  const cosmos = async () => {
    const tk = (LS.getItem('mc_cosmos_token') || '').trim(); if (!tk) return null;
    const r = await fetch(`https://api.cosmos.bluesoft.com.br/gtins/${cod}.json`, { headers: { 'X-Cosmos-Token': tk, 'Content-Type': 'application/json' } });
    if (!r.ok) return null; const j = await r.json(); if (!j?.description) return null;
    const cat = [j.gpc?.description, j.ncm?.full_description, j.description].join(' ').toLowerCase();
    return { nome: String(j.description).slice(0, 100), marca: j.brand?.name || '', foto: /^https:/.test(j.thumbnail || '') ? j.thumbnail : '', categoria: (CAT_TAGS.find(([re]) => re.test(cat)) || [0, ''])[1], fonte: 'Cosmos' };
  };
  const rs = await Promise.all([
    ...['world.openfoodfacts.org', 'world.openbeautyfacts.org', 'world.openproductsfacts.org', 'world.openpetfoodfacts.org'].map(h => tempo(pega(h))),
    tempo(livro()), tempo(cosmos()),
  ]);
  const achou = rs.find(Boolean); if (achou) return achou;
  // Internet: 1º o servidor da HR Smart (uma chave só, guarda cada código pesquisado); 2º chave própria da loja (Groq/Google), se tiver
  const sv = await tempo(buscarServidor(cod), 20000); if (sv) return sv;
  if (erroServidor === 'nao-achou') return null;
  // Groq (grátis) primeiro; o Google só entra sem chave da Groq e se não falhou na última hora (sem faturamento ele só recusa)
  if (LS.getItem('mc_groq_chave')) return await tempo(buscarGroq(cod), 15000) || null;
  if (Date.now() - +(LS.getItem('mc_gemini_falhou') || 0) < 3600e3) return null;
  const g = await tempo(buscarNaWeb(cod), 12000); if (!g && erroWeb && erroWeb !== 'sem-chave') LS.setItem('mc_gemini_falhou', Date.now()); return g || null;
}
// Último recurso: a IA grátis do Google (Gemini) pesquisa o código na internet. Precisa da chave grátis em Ajustes.
let erroWeb = '';
const BUSCA_HR = 'https://hrsmart-busca.giliardhangel18.workers.dev';
let erroServidor = '';
async function buscarServidor(cod) {
  erroServidor = '';
  try {
    const r = await fetch(`${BUSCA_HR}/ean?c=${encodeURIComponent(cod)}`); const j = await r.json().catch(() => ({}));
    if (j.ok && j.nome) return { nome: String(j.nome).slice(0, 100), categoria: j.categoria || '', foto: j.foto || '', fonte: j.fonte || 'pesquisa na internet (HR Smart) · confira' };
    erroServidor = r.status === 200 ? 'nao-achou' : (j.erro || 'servidor ' + r.status);
  } catch { erroServidor = 'sem conexão com o servidor da HR Smart'; }
  return null;
}
// Pesquisa na internet pela Groq (grátis, sem cartão): modelo GPT-OSS com a ferramenta browser_search
let erroGroq = '';
async function buscarGroq(cod) {
  erroGroq = '';
  const k = (LS.getItem('mc_groq_chave') || '').trim(); if (!k) { erroGroq = 'sem-chave'; return null; }
  if (!/^gsk_\w{20,}$/.test(k)) { erroGroq = 'A chave da Groq começa com "gsk_". Pegue em console.groq.com/keys.'; return null; }
  const pede = `Pesquise na internet o produto com código de barras (GTIN/EAN) ${cod}, vendido no Brasil. Responda SÓ um JSON, sem mais nada: {"nome":"nome do produto como na embalagem, com marca e tamanho","categoria":"uma destas: Bebidas, Laticínios, Açougue, Doces e biscoitos, Padaria, Hortifruti, Limpeza, Higiene, Papelaria, Utilidades, Mercearia","foto":"link https direto de uma imagem do produto, ou vazio"}. Se não achar com certeza, responda {"nome":""}.`;
  for (const modelo of ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']) {
    const corpo = { model: modelo, messages: [{ role: 'user', content: pede }], tools: [{ type: 'browser_search' }], tool_choice: 'required', temperature: 0.2, max_completion_tokens: 1500, reasoning_effort: 'low' };
    try {
      let st = 0, txt = '';
      try {
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + k }, body: JSON.stringify(corpo) });
        st = r.status; txt = await r.text();
      } catch (e) {   // navegador bloqueou (CORS): no programa do Windows, a chamada vai por dentro do programa
        if (!window.desktop?.groq) throw e;
        const r = await window.desktop.groq({ chave: k, corpo }); st = r.status; txt = r.texto || '';
      }
      let j = {}; try { j = JSON.parse(txt); } catch { }
      if (st !== 200) { const det = String(j?.error?.message || '').slice(0, 140); erroGroq = st === 401 ? 'A Groq recusou a chave. Confira se copiou ela inteira.' : st === 429 ? `Limite grátis da Groq atingido agora (${det}). Tente daqui a pouco.` : `A Groq respondeu erro ${st}${det ? ' (' + det + ')' : ''}.`; continue; }
      const m = String(j.choices?.[0]?.message?.content || '').match(/\{[\s\S]*\}/); if (!m) { erroGroq = 'A Groq não devolveu o produto.'; continue; }
      const d = JSON.parse(m[0]); if (!d?.nome || String(d.nome).length < 3) { erroGroq = 'Pesquisei na internet (Groq) e não achei esse código.'; return null; }
      const foto = /^https:\/\/\S+\.(jpe?g|png|webp)(\?\S*)?$/i.test(d.foto || '') && d.foto.length < 400 ? d.foto : '';
      return { nome: String(d.nome).slice(0, 100), categoria: d.categoria || '', foto, fonte: 'pesquisa na internet (IA) · confira' };
    } catch (e) { erroGroq = 'Sem internet ou a Groq não respondeu' + (window.desktop && !window.desktop.groq ? ' (instale o programa novo)' : '') + '.'; }
  }
  return null;
}
const chaveGoogleOk = k => /^AIza[\w-]{30,}$/.test(k) || /^AQ\.[\w.-]{20,}$/.test(k); // motivo da última pesquisa na internet que falhou (mostrado no cadastro)
async function buscarNaWeb(cod) {
  erroWeb = '';
  const k = (LS.getItem('mc_ia_chave') || LS.getItem('bb_ia_chave') || '').trim(); if (!k) { erroWeb = 'sem-chave'; return null; }
  if (!chaveGoogleOk(k)) { erroWeb = 'A chave salva não parece do Google (começa com "AIza" ou "AQ."). Pegue em aistudio.google.com/apikey.'; return null; }
  const pede = `Pesquise na internet o produto com código de barras (GTIN/EAN) ${cod}, vendido no Brasil. Responda SÓ um JSON, sem mais nada: {"nome":"nome do produto como na embalagem, com marca e tamanho","categoria":"uma destas: ${[...new Set(CAT_TAGS.map(c => c[1]))].join(', ')}","foto":"link https direto de uma foto do produto ou vazio"}. Se não tiver certeza de qual produto é, responda {"nome":""}.`;
  // Chave "AIza…" (AI Studio) usa a API do Gemini; chave nova "AQ.…" tenta a API do Gemini e depois a do Vertex AI (modo express)
  const tentativas = ['gemini-flash-latest', 'gemini-2.5-flash-lite'].map(m => [m, 'gl']); // cada modelo tem a sua cota grátis
  if (k.startsWith('AQ.')) tentativas.push(['gemini-2.5-flash', 'vx'], ['gemini-2.5-flash-lite', 'vx']);
  for (const [modelo, api] of tentativas) {
    try {
      const url = api === 'vx' ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${modelo}:generateContent?key=${encodeURIComponent(k)}` : `https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`;
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': k },
        body: JSON.stringify({ contents: [{ parts: [{ text: pede }] }], tools: [{ google_search: {} }], generationConfig: { temperature: 0.1 } }) });
      if (!r.ok) { const msg = await r.text().catch(() => ''); let det = ''; try { det = JSON.parse(msg).error.message || ''; } catch { } det = det.slice(0, 160);
        const e1 = r.status === 429 ? `O Google não liberou cota grátis para a pesquisa${det ? ' (' + det.slice(0, 120) + ')' : ''}.` : /API.?key|API_KEY|PERMISSION_DENIED|UNAUTHENTICATED/i.test(msg) ? `O Google recusou a chave${det ? ' (' + det + ')' : ''}.` : `O Google respondeu erro ${r.status}${det ? ' (' + det + ')' : ''}.`;
        if (api === 'gl' || !erroWeb) erroWeb = erroWeb && api === 'gl' ? erroWeb : e1; // o erro da API do Gemini (a principal) é o que vale mostrar
        continue; }
      const j = await r.json(); const txt = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      const m = txt.match(/\{[\s\S]*\}/); if (!m) continue;
      const d = JSON.parse(m[0]); if (!d?.nome || String(d.nome).length < 3) { erroWeb = 'Pesquisei na internet e não achei esse código.'; return null; }
      const foto = /^https:\/\/\S+\.(jpe?g|png|webp)(\?\S*)?$/i.test(d.foto || '') && d.foto.length < 400 ? d.foto : '';
      return { nome: String(d.nome).slice(0, 100), categoria: d.categoria || '', foto, fonte: 'pesquisa na internet (IA) · confira' };
    } catch { erroWeb = erroWeb || 'Sem internet ou o Google não respondeu.'; }
  }
  return null;
}
async function buscarFotos() {
  const lista = S.produtos.filter(p => p.codigo && !p.foto && !p.foto_buscada);
  if (!lista.length) return toast('Todos os produtos com código já foram procurados');
  if (!await confirmar(`Procurar a foto de ${lista.length} produto${lista.length > 1 ? 's' : ''} pelo código de barras? Leva alguns segundos.`, 'Buscar fotos')) return;
  let achou = 0, i = 0;
  const m = abrirModal({ titulo: 'Buscando fotos', corpo: '<p id="bfTxt" class="suave">Começando…</p><i class="sp-barra"></i>' });
  for (const p of lista) {
    if (!document.body.contains(m.el)) break;
    i++; $('#bfTxt', m.el).textContent = `${i} de ${lista.length} · ${achou} encontradas · ${p.nome}`;
    const d = await buscarEAN(p.codigo);
    if (d?.foto) { achou++; await API.salvar('produtos', { id: p.id, foto: d.foto }); guardarNoCatalogo({ ...p, foto: d.foto }); }
    else await API.salvar('produtos', { id: p.id, foto_buscada: agoraISO() });
  }
  m.fechar(); toast(`${achou} foto${achou === 1 ? '' : 's'} encontrada${achou === 1 ? '' : 's'}. Nas outras, dá pra escolher a foto no produto.`, 'ok', 5000); PG.produtos();
}
function guardarNoCatalogo(p) {
  const cod = String(p.codigo || '').replace(/\D/g, ''); if (cod.length < 8 || !p.nome) return;
  DB.set('/catalogo_ean', cod, { nome: String(p.nome).slice(0, 120), categoria: p.categoria || '', unidade: p.unidade || 'un', ...(/^https:\/\//.test(p.foto || '') && p.foto.length < 400 ? { foto: p.foto } : {}), atualizado_em: agoraISO() }, true).catch(() => { });
}
async function editarProduto(p, pre = {}) {
  const novo = !p; p = p || { unidade: 'un', ...pre };
  const base0 = p.unidade || 'un', dois0 = doisModos(p);
  const lerModos = el => { const un = $('#mvUn', el).checked, kg = $('#mvKg', el).checked, dois = un && kg;
    return { dois, base: dois ? base0 : kg ? 'kg' : 'un', pesoUn: g => /[.,]/.test(g) && num(g) < 10 ? r3(num(g)) : r3(num(g) / 1000) }; };
  const cats = [...new Set(S.produtos.map(x => x.categoria).filter(Boolean))].sort();
  const r = await formulario({
    titulo: novo ? 'Novo produto' : 'Editar produto', grade: true, larg: true, ok: 'Salvar produto',
    campos: [
      { tipo: 'html', id: 'foto', full: true, html: `<div class="foto-ed"><div class="foto-box" id="fotoBox"></div><div><b>Foto do produto</b><p class="suave" style="margin:2px 0 8px;font-size:13px">Vem sozinha do catálogo quando o código é encontrado. Também dá pra escolher uma.</p><label class="bt peq pri">${ic('camera')} Tirar foto<input type="file" accept="image/*" capture="environment" id="fotoCam" hidden></label> <label class="bt peq">Escolher foto<input type="file" accept="image/*" id="fotoArq" hidden></label> <button type="button" class="bt peq" id="fotoBusca">Buscar pelo código</button> <button type="button" class="bt peq perigo" id="fotoTira">Tirar</button></div></div>` },
      { id: 'codigo', label: 'Código de barras', valor: p.codigo || '', ph: 'Bipe aqui', auto: !p.codigo, tipo: 'numero', ajuda: novo ? 'Bipe e o sistema busca o nome e a foto sozinho.' : '' },
      { id: 'nome', label: 'Nome do produto', valor: p.nome || '', obrig: true, auto: !!p.codigo },
      { id: 'categoria', label: 'Categoria', valor: p.categoria || '', lista: cats, ph: 'Ex.: Mercearia, Bebidas, Limpeza' },
      { tipo: 'html', id: 'modos', full: true, html: `<div class="modo-v" role="group" aria-label="Como vende"><b>Como vende</b>
        <label class="hr-chave-l"><span>Por unidade</span><input type="checkbox" class="hr-chave" id="mvUn" ${base0 === 'un' || dois0 ? 'checked' : ''}></label>
        <label class="hr-chave-l"><span>Por peso (quilo)</span><input type="checkbox" class="hr-chave" id="mvKg" ${base0 === 'kg' || dois0 ? 'checked' : ''}></label>
        <p class="suave" id="mvTx" aria-live="polite"></p></div>` },
      { id: 'preco_un', label: 'Preço da unidade (R$)', tipo: 'dinheiro', valor: (base0 === 'un' ? p.preco_venda : p.preco_alt) ?? '', ajuda: ' ' },
      { id: 'preco_kg', label: 'Preço do quilo (R$)', tipo: 'dinheiro', valor: (base0 === 'kg' ? p.preco_venda : p.preco_alt) ?? '', ajuda: ' ' },
      { id: 'kg_un', label: 'Quanto pesa 1 unidade, mais ou menos (gramas)', tipo: 'decimal', valor: +p.kg_un > 0 ? String(Math.round(p.kg_un * 1000)) : '', ph: 'Ex.: 50', ajuda: 'Serve para o estoque baixar certo nos dois jeitos.' },
      { id: 'preco_custo', label: 'Preço de custo (R$)', tipo: 'dinheiro', valor: p.preco_custo ?? '' },
      { id: 'preco_dz', label: 'Também vende por dúzia? Preço da dúzia (R$)', tipo: 'dinheiro', valor: p.preco_dz || '', ph: 'Deixe vazio se não vende', ajuda: 'Ovos, bananas, laranjas… Na hora da venda o caixa escolhe: dúzia ou ' + (p.unidade === 'kg' ? 'quilo' : 'unidade') + '.' },
      { id: 'kg_dz', label: 'Quanto pesa uma dúzia, mais ou menos (kg)', tipo: 'decimal', valor: p.kg_dz ? fmtN(p.kg_dz, 3) : '', ph: 'Ex.: 1,500', ajuda: 'Só pra produto de quilo: serve pra baixar o estoque certo.' },
      { id: 'estoque', label: 'Estoque atual', tipo: 'decimal', valor: novo ? '' : fmtN(p.estoque, p.unidade === 'kg' ? 3 : Number.isInteger(+p.estoque) ? 0 : 3) },
      { id: 'estoque_min', label: 'Avisar quando o estoque chegar a', tipo: 'decimal', valor: p.estoque_min ? fmtN(p.estoque_min, Number.isInteger(+p.estoque_min) ? 0 : 3) : '' },
      { id: 'validade', label: 'Validade (lote atual)', tipo: 'data', valor: p.validade || '' },
      { id: 'codigo_balanca', label: 'Código na balança (PLU)', tipo: 'numero', valor: p.codigo_balanca || '', ajuda: 'Só para produtos com etiqueta da balança.' },
    ],
    extraRodape: novo ? '' : p.desativado ? '<button class="bt" type="button" id="btVolta">Reativar</button>' : '<button class="bt perigo" type="button" id="btExcl">Excluir</button>',
    montar: (el, m) => {
      $('#btVolta', el)?.addEventListener('click', async () => { if (await reativar(p)) m.fechar(false); });
      const atual = ev => {
        const cu = $('#mvUn', el), ck = $('#mvKg', el);
        if (!cu.checked && !ck.checked) (ev?.target === cu ? ck : cu).checked = true;   // sempre fica um jeito ligado
        const { dois, base } = lerModos(el), troca = !novo && base !== base0, g = lerModos(el).pesoUn($('#f_kg_un', el).value), mostra = (id, sim) => { $('#f_' + id, el).closest('.campo').hidden = !sim; };
        mostra('preco_un', cu.checked); mostra('preco_kg', ck.checked); mostra('kg_un', dois || troca); mostra('kg_dz', ck.checked);
        $('label[for=f_preco_custo]', el).textContent = `Preço de custo ${base0 === 'kg' && !novo || novo && base === 'kg' ? 'do quilo' : 'da unidade'} (R$)`;
        $('label[for=f_estoque]', el).textContent = `Estoque atual (${(novo ? base : base0) === 'kg' ? 'kg' : 'unidades'})`;
        const e = num($('#f_estoque', el).value), conv = troca && g > 0 && e ? ` O estoque passa sozinho de ${fmtQtd(e, base0)} para ${base === 'un' ? fmtQtd(Math.round(e / g), 'un') : fmtQtd(r3(e * g), 'kg')}.` : '';
        $('#mvTx', el).textContent = (dois ? 'No caixa, a pessoa escolhe na hora: quantidade, valor da balança ou peso.' : base === 'kg' ? 'No caixa, digita o valor da balança ou o peso.' : 'No caixa, o sistema lança por unidade.') + conv;
        const c = num($('#f_preco_custo', el).value), cb = novo ? base : base0, mg = (id, u) => { const v = num($('#f_' + id, el).value), cc = u === cb ? c : g > 0 ? (u === 'un' ? c * g : c / g) : 0;
          $('#aj_' + id, el).textContent = cc > 0 && v > 0 ? `Margem ${fmtN((v - cc) / v * 100, 1)}% · lucro ${brl(v - cc)} por ${u === 'kg' ? 'kg' : 'unidade'}` : ' '; };
        mg('preco_un', 'un'); mg('preco_kg', 'kg');
      };
      ['#f_preco_custo', '#f_preco_un', '#f_preco_kg', '#f_kg_un', '#f_estoque', '#mvUn', '#mvKg'].forEach(s => $(s, el).addEventListener('input', atual)); atual();
      let foto = p.foto || '';
      const pintaFoto = () => { $('#fotoBox', el).innerHTML = foto ? `<img src="${esc(foto)}" alt="" onerror="this.remove()">` : ic('produtos'); $('#fotoTira', el).hidden = !foto; };
      pintaFoto(); el._foto = () => foto;
      $('#fotoTira', el).onclick = () => { foto = ''; pintaFoto(); };
      // Foto de vitrine: produto sem código (pão, bolo, salgado) vira foto em pé 3:4, recortada e com cor mais viva (é a que gira na tela do cliente).
      // Produto com código (embalagem) continua inteiro no fundo branco.
      const lerFoto = ev => {
        const f = ev.target.files?.[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image(), vitrine = !$('#f_codigo', el)?.value.trim();
        im.onload = () => {
          const cv = document.createElement('canvas'), x = cv.getContext('2d');
          if (vitrine) { const W = 600, H = 800, k = Math.max(W / im.width, H / im.height); cv.width = W; cv.height = H;
            try { x.filter = 'saturate(1.18) contrast(1.06) brightness(1.04)'; } catch { }
            x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); x.filter = 'none';
            const g = x.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = g; x.fillRect(0, 0, W, H); // vinheta de vitrine
            foto = cv.toDataURL('image/jpeg', 0.8); }
          else { const n = 320, k = Math.min(n / im.width, n / im.height); cv.width = cv.height = n; x.fillStyle = '#fff'; x.fillRect(0, 0, n, n); x.drawImage(im, (n - im.width * k) / 2, (n - im.height * k) / 2, im.width * k, im.height * k); foto = cv.toDataURL('image/jpeg', 0.82); }
          URL.revokeObjectURL(url); pintaFoto(); };
        im.src = url;
      };
      $('#fotoArq', el).onchange = lerFoto; $('#fotoCam', el).onchange = lerFoto;
      $('#fotoBusca', el).onclick = async ev => {
        const cod = $('#f_codigo', el).value.trim(); if (cod.length < 8) return toast('Bipe ou digite o código de barras primeiro', 'aviso');
        ev.target.disabled = true; const d = await buscarEAN(cod); ev.target.disabled = false;
        if (d?.foto) { foto = d.foto; pintaFoto(); toast('Foto encontrada'); } else toast('Não achei foto desse código. Escolha uma foto.', 'aviso');
      };
      const aj = $('#aj_codigo', el); let ultimo = '';
      const busca = async () => {
        const cod = $('#f_codigo', el).value.trim(); if (!novo || cod === ultimo || cod.length < 8) return; ultimo = cod;
        aj.innerHTML = '<span class="suave">Buscando os dados do produto… (pode ir digitando o nome, se souber)</span>';
        const d = await buscarEAN(cod); if ($('#f_codigo', el)?.value.trim() !== cod) return;
        if (!d) { aj.innerHTML = '<span class="suave">Não achei esse código nos catálogos. Digite o nome uma vez: as próximas lojas já recebem pronto.</span>' + (erroServidor === 'nao-achou' ? '<br><b style="color:var(--ambar-tx)">Pesquisei na internet e não achei esse código. Digite o nome uma vez.</b>' : erroGroq && erroGroq !== 'sem-chave' ? `<br><b style="color:var(--ambar-tx)">${esc(erroGroq)}</b>` : erroWeb === 'sem-chave' && erroGroq === 'sem-chave' ? '<span class="suave"> Para pesquisar na internet, coloque a chave grátis da Groq em Ajustes.</span>' : erroWeb && erroWeb !== 'sem-chave' ? `<br><b style="color:var(--ambar-tx)">${esc(erroWeb)}</b>` : ''); $('#f_nome', el).focus(); return; }
        const n = $('#f_nome', el), c = $('#f_categoria', el);
        if (!n.value.trim()) n.value = d.nome; if (!c.value.trim() && d.categoria) c.value = d.categoria;
        if (d.foto && !foto) { foto = d.foto; pintaFoto(); }
        aj.innerHTML = `<b class="verde-tx">✓ Achei: ${esc(d.nome)}</b> <span class="suave">(${esc(d.fonte)}). Confira o nome e coloque o preço.</span>`;
        bip(true); $('#f_preco_custo', el).focus();
      };
      $('#f_codigo', el).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); busca(); $('#f_nome', el).focus(); } });
      $('#f_codigo', el).addEventListener('change', busca);
      if (novo && p.codigo) busca();
      $('#btExcl', el)?.addEventListener('click', async () => {
        const q = await new Promise(res => {
          const d = abrirModal({ titulo: `Tirar ${esc(p.nome)}?`, aoFechar: r => res(r || ''), corpo: '<p style="margin:0">Desativado some da venda, da busca e da vitrine, e volta com um toque. As vendas antigas continuam nos relatórios dos dois jeitos.</p>', rodape: '<button class="bt perigo" data-q="del">Excluir de vez</button><button class="bt pri" data-q="off">Só desativar</button>' });
          $$('[data-q]', d.el).forEach(b => b.onclick = () => d.fechar(b.dataset.q));
        });
        if (!q) return;
        if (q === 'off') { await API.salvar('produtos', { id: p.id, desativado: true }); if (!S.inativos.some(x => x.id === p.id)) S.inativos.push({ ...p, desativado: true }); }
        else { if (!await confirmar(`Excluir "${esc(p.nome)}" de vez?`, 'Excluir', true)) return; await API.excluir('produtos', p.id); }
        S.produtos = S.produtos.filter(x => x.id !== p.id); indexar(); guardarCache(); m.fechar(false); toast(q === 'off' ? 'Desativado. Para voltar: Produtos, Desativados' : 'Produto excluído');
      });
    },
    validar: (v, el) => {
      v.foto = el._foto ? el._foto() : '';
      const dup = v.codigo && S.porCodigo.get(v.codigo); if (dup && dup.id !== p.id) return `Esse código já é do produto "${dup.nome}"`;
      const off = v.codigo && S.porCodigoOff?.get(v.codigo); if (off && off.id !== p.id) return `Esse código é de "${off.nome}", que está desativado. Reative em Produtos, Desativados.`;
      const mo = lerModos(el), un = $('#mvUn', el).checked, kg = $('#mvKg', el).checked; v.modo = mo; v.peso1 = mo.pesoUn(v.kg_un);
      if (un && num(v.preco_un) <= 0) return 'Informe o preço da unidade';
      if (kg && num(v.preco_kg) <= 0) return 'Informe o preço do quilo';
      if (!(v.peso1 > 0) && (mo.dois || !novo && mo.base !== base0 && (num(v.estoque) || num(v.preco_custo) || num(v.estoque_min)))) return 'Informe quanto pesa 1 unidade, em gramas';
      if (v.codigo_balanca) { const db = S.porBalanca.get(String(+v.codigo_balanca)); if (db && db.id !== p.id) return `Esse código de balança já é de "${db.nome}"`; }
      return null;
    },
  });
  if (r === false) return false;
  if (!r) return null;
  // Desligou o jeito em que o estoque era contado: estoque, mínimo e custo passam juntos para o outro (nada é zerado)
  const base = r.modo.base, troca = !novo && base !== base0 && r.peso1 > 0, fx = troca ? (base === 'un' ? 1 / r.peso1 : r.peso1) : 1;
  const pun = r2(num(r.preco_un)), pkg = r2(num(r.preco_kg)), pb = base === 'kg' ? pkg : pun, pa = base === 'kg' ? pun : pkg;
  const row = {
    id: p.id, codigo: r.codigo || null, nome: r.nome, categoria: r.categoria || null, unidade: base, dois_modos: r.modo.dois,
    preco_custo: r2(num(r.preco_custo) * (troca ? 1 / fx : 1)), preco_venda: pb > 0 ? pb : 0, preco_alt: pa > 0 ? pa : null, kg_un: r.peso1 > 0 ? r.peso1 : null, preco_dz: num(r.preco_dz) > 0 ? r2(num(r.preco_dz)) : null, kg_dz: num(r.kg_dz) > 0 ? r3(num(r.kg_dz)) : null, estoque_min: r3(num(r.estoque_min) * (troca ? fx : 1)),
    validade: r.validade || null, codigo_balanca: r.codigo_balanca || null, foto: r.foto || '', ativo: true, preco_pendente: false, a_completar: false,
  };
  // na troca de jeito, o que outro caixa vendeu com esta janela aberta também conta
  const agora = S.produtos.find(x => x.id === p.id), lido = troca && agora && r3(num(r.estoque)) === r3(+p.estoque || 0) ? +agora.estoque || 0 : num(r.estoque);
  const est = troca && base === 'un' ? Math.round(lido * fx) : r3(lido * fx);
  if (novo || troca || est !== r3(+p.estoque || 0)) row.estoque = est; // só manda o estoque se mudou (não apaga vendas de outros caixas)
  if (!row.id) delete row.id;
  try {
    const salvo = await API.salvar('produtos', row);
    if (row.codigo && (novo || row.nome !== p.nome || row.foto !== p.foto)) guardarNoCatalogo(salvo);
    const i = S.produtos.findIndex(x => x.id === salvo.id); if (i >= 0) S.produtos[i] = salvo; else if (!p.desativado) S.produtos.push(salvo);
    indexar(); guardarCache(); toast(novo ? 'Produto cadastrado' : 'Produto salvo'); return salvo;
  } catch (e) { toast('Erro ao salvar: ' + (e.message || e), 'erro', 5000); return null; }
}
/* Chegou mercadoria: a funcionária digita a quantidade, * e bipe (ex.: 30* e bipa o arroz).
   Produto que já existe: soma no estoque na hora. Código novo: o sistema busca nome, categoria e foto pelo código
   e só pede o preço; se ela não souber o preço, o produto fica "sem preço" pro dono colocar. */
function entradaMercadoria(ja) {
  const feitas = []; let prox = null;
  const m = abrirModal({
    titulo: 'Chegou mercadoria', larg: true,
    corpo: `<div class="em-dica"><b>Digite quantas chegaram, depois <span class="em-ast">*</span> e bipe uma unidade.</b><span>Ex.: chegou uma caixa com 30 arroz → digite <b>30*</b> e bipe um pacote. Produto novo é cadastrado sozinho.</span></div>
      <div class="campo em-campo"><span class="em-qtd" id="emQtd" hidden></span><input id="emB" class="inp inp-grande" placeholder="30* e bipe o código" autocomplete="off" autofocus></div>
      <div id="emP"></div><div id="emL" style="margin-top:14px"></div>`,
    rodape: `<span class="suave" id="emTot" style="margin-right:auto"></span><button class="bt pri" data-fim>Concluir</button>`,
  });
  const inp = $('#emB', m.el);
  $('[data-fim]', m.el).onclick = () => { m.fechar(); if (['produtos', 'vender'].includes(S.pagina)) PG[S.pagina](); };
  const lista = () => {
    $('#emL', m.el).innerHTML = feitas.length ? `<div class="tabela">${feitas.map(f => `<div class="tl em-l" style="grid-template-columns:auto 1fr auto"><span>${mini(f.foto)}</span><span><b>${esc(f.nome)}</b>${f.novo ? ' <span class="tag verde">novo</span>' : ''}${f.semPreco ? ' <span class="tag amb">sem preço</span>' : ''}<br><small class="suave">agora tem ${fmtEst(f.estoque, f.unidade)}</small></span><b class="num bom">+ ${fmtEst(f.qtd, f.unidade)}</b></div>`).join('')}</div>` : '';
    $('#emTot', m.el).textContent = feitas.length ? `${feitas.length} lançamento${feitas.length > 1 ? 's' : ''}` : '';
  };
  const qtdBadge = () => { const b = $('#emQtd', m.el); b.hidden = prox == null; b.textContent = prox != null ? `${fmtN(prox, Number.isInteger(prox) ? 0 : 3)} ×` : ''; };
  const lancar = async (p, qtd, extra = {}) => {
    await comFila('entradaEstoque', { id: uid(), loja_id: S.loja.id, produto_id: p.id, qtd, custo: extra.custo ?? null, obs: 'Entrada de mercadoria', operador_nome: S.op.nome, criado_em: agoraISO() });
    const est = r3((+p.estoque || 0) + qtd);
    feitas.unshift({ nome: p.nome, foto: p.foto, qtd, unidade: p.unidade, estoque: est, novo: !!extra.novo, semPreco: !(+p.preco_venda > 0) });
    guardarCache(); lista(); bip(true);
  };
  // sem a quantidade antes: pergunta (o dono também pode mudar custo e preço aqui)
  const detalhar = p => new Promise(res => {
    $('#emP', m.el).innerHTML = `<div class="res">${p.foto ? `<img class="foto-gr" src="${esc(p.foto)}" alt="" style="width:64px;height:64px">` : ''}<b style="font-size:18px">${esc(p.nome)}</b><span class="suave">Tem ${fmtEst(p.estoque, p.unidade)}${ehDono() ? ` · custo ${brl(p.preco_custo)} · venda ${brl(p.preco_venda)}` : ''}</span>
      <div class="grade" style="margin-top:8px">${campoHTML({ id: 'emQ', label: p.unidade === 'kg' ? 'Quantos kg chegaram' : 'Quantas chegaram', tipo: 'decimal', grande: true })}
      ${ehDono() ? campoHTML({ id: 'emC', label: 'Novo custo unitário (opcional)', tipo: 'dinheiro', ph: fmtN(p.preco_custo) }) + campoHTML({ id: 'emV', label: 'Novo preço de venda (opcional)', tipo: 'dinheiro', ph: fmtN(p.preco_venda) }) : ''}
      ${campoHTML({ id: 'emVal', label: 'Validade do lote (opcional)', tipo: 'data' })}</div>
      <button class="bt pri" id="emOk">Lançar</button></div>`;
    $('#f_emQ', m.el).focus();
    const ok = async () => {
      const qtd = r3(num($('#f_emQ', m.el).value)); if (qtd <= 0) return toast('Informe a quantidade', 'erro');
      const vl = id => { const e = $('#f_' + id, m.el); return e && e.value.trim() ? r2(num(e.value)) : null; };
      const custo = vl('emC'), venda = vl('emV'), val = $('#f_emVal', m.el).value || null;
      try {
        if (venda != null || val) { const sv = await API.salvar('produtos', { id: p.id, ...(venda != null ? { preco_venda: venda } : {}), ...(val ? { validade: val } : {}) }); Object.assign(p, { preco_venda: sv.preco_venda, validade: sv.validade }); }
        await lancar(p, qtd, { custo }); $('#emP', m.el).innerHTML = ''; inp.focus(); res();
      } catch (e) { toast('Erro: ' + (e.message || e), 'erro'); }
    };
    $('#emOk', m.el).onclick = ok;
    $$('#emP input', m.el).forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }));
  });
  // código que ainda não existe: cadastra sozinho
  const cadastrar = async (cod, qtd) => {
    $('#emP', m.el).innerHTML = `<div class="res em-novo"><i class="sp"></i><b>Produto novo · procurando pelo código ${esc(cod)}…</b></div>`;
    const d = await buscarEAN(cod).catch(() => null);
    $('#emP', m.el).innerHTML = '';
    const r = await formulario({
      titulo: 'Produto novo', ok: 'Cadastrar e lançar', larg: true,
      campos: [
        { tipo: 'html', id: 'h', full: true, html: `<div class="em-achou">${d?.foto ? `<img src="${esc(d.foto)}" alt="" onerror="this.remove()">` : `<span class="mini gr">${ic('produtos')}</span>`}<div>${d ? `<b class="bom">✓ Achei pelo código</b><span class="suave">${esc(d.fonte)} · confira o nome</span>` : '<b>Não achei esse código nos catálogos</b><span class="suave">Escreva o nome uma vez: os próximos já vêm prontos.</span>'}<small class="suave">Código ${esc(cod)} · chegaram <b>${fmtN(qtd ?? 0, Number.isInteger(qtd ?? 0) ? 0 : 3)}</b></small></div></div>` },
        { id: 'nome', label: 'Nome do produto', valor: d?.nome || '', obrig: true, auto: !d },
        { id: 'preco_venda', label: 'Preço de venda (R$)', tipo: 'dinheiro', auto: !!d, ajuda: ehDono() ? '' : 'Não sabe o preço? Deixe em branco: o dono coloca depois.' },
        ...(qtd == null ? [{ id: 'qtd', label: 'Quantas chegaram', tipo: 'decimal', obrig: true }] : []),
        ...(ehDono() ? [{ id: 'preco_custo', label: 'Preço de custo (R$)', tipo: 'dinheiro' }] : []),
        { id: 'categoria', label: 'Categoria', valor: d?.categoria || '', lista: [...new Set(S.produtos.map(x => x.categoria).filter(Boolean))].sort() },
      ],
      validar: v => ehDono() && !(num(v.preco_venda) > 0) ? 'Informe o preço de venda' : null,
    });
    if (!r) { inp.focus(); return; }
    const q = qtd ?? r3(num(r.qtd)); if (!(q > 0)) return toast('Informe a quantidade', 'erro');
    const pv = r2(num(r.preco_venda));
    try {
      const salvo = await API.salvar('produtos', { codigo: cod, nome: r.nome.trim(), categoria: r.categoria || d?.categoria || null, unidade: 'un', preco_venda: pv > 0 ? pv : 0, preco_custo: r2(num(r.preco_custo)), estoque: 0, estoque_min: 0, foto: d?.foto || '', ...(pv > 0 ? {} : { preco_pendente: true }), ativo: true });
      S.produtos.push(salvo); indexar(); guardarNoCatalogo(salvo);
      await lancar(salvo, q, { novo: true, custo: num(r.preco_custo) > 0 ? r2(num(r.preco_custo)) : null });
      if (!(pv > 0)) toast('Cadastrado sem preço: o dono coloca o preço antes de vender', 'aviso', 5000);
    } catch (e) { toast('Erro ao cadastrar: ' + (e.message || e), 'erro', 5000); }
    inp.focus();
  };
  inp.addEventListener('input', () => {
    const mm = inp.value.match(/^(\d+(?:[.,]\d+)?)\s*[*xX]$/);
    if (mm) { prox = num(mm[1]); inp.value = ''; qtdBadge(); }
  });
  inp.addEventListener('keydown', async e => {
    if (e.key === 'Backspace' && !inp.value && prox != null) { prox = null; qtdBadge(); return; }
    if (e.key !== 'Enter') return; e.preventDefault();
    let t = inp.value.trim(); inp.value = ''; if (!t) return;
    const mm = t.match(/^(\d+(?:[.,]\d+)?)\s*[*xX]\s*(.+)$/); if (mm) { prox = num(mm[1]); t = mm[2].trim(); }
    const qtd = prox; prox = null; qtdBadge();
    let p = S.porCodigo.get(t) || (!/^\d+$/.test(t) && buscarProdutos(t)[0]);
    if (!p && S.porCodigoOff?.get(t)) p = await reativar(S.porCodigoOff.get(t)); // chegou de novo: volta para a venda
    try {
      if (p) { if (qtd != null && qtd > 0) await lancar(p, qtd); else { bip(true); await detalhar(p); } }
      else if (/^\d{6,}$/.test(t)) await cadastrar(t, qtd);
      else { bip(false); toast('Produto não encontrado', 'erro'); }
    } catch (er) { toast('Erro: ' + (er.message || er), 'erro'); }
  });
  if (ja?.id && ja.nome) setTimeout(() => detalhar(ja), 80);
}

/* =====================================================================
   FIADO
   ===================================================================== */
const cliFiltro = { t: '', f: 'devendo' };
PG.fiado = () => {
  const cs = S.clientes;
  const devendo = cs.filter(c => +c.saldo > 0.004);
  const acima = cs.filter(c => +c.limite > 0 && +c.saldo > +c.limite);
  $('#main').innerHTML = `<div class="kpis" style="margin-bottom:16px">
      <button class="kpi destaque" data-kpi="devendo"><small>Total a receber</small><b class="num">${brl(soma(devendo, c => c.saldo))}</b><span>${devendo.length} clientes devendo</span></button>
      <button class="kpi" data-kpi="todos"><small>Clientes na caderneta</small><b class="num">${cs.length}</b></button>
      <button class="kpi" data-kpi="acima"><small>Acima do limite</small><b class="num ${acima.length ? 'verm' : ''}">${acima.length}</b></button>
    </div>
    <div class="barra-ferr"><div class="busca">${ic('busca')}<input id="cB" class="inp" placeholder="Buscar cliente pelo nome ou telefone" value="${esc(cliFiltro.t)}"></div>
      <button class="bt pri" id="cNovo">${ic('mais')} Novo cliente</button></div>
    <div class="chips" style="margin-bottom:14px">${[['devendo', 'Devendo'], ['todos', 'Todos'], ...(acima.length || cliFiltro.f === 'acima' ? [['acima', 'Acima do limite']] : [])].map(([k, l]) => `<button class="chip ${cliFiltro.f === k ? 'ativo' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
    <div id="cLista"></div>`;
  const lista = () => {
    let r = cliFiltro.f === 'devendo' ? devendo : cliFiltro.f === 'acima' ? acima : cs;
    if (cliFiltro.t) { const t = semAcento(cliFiltro.t); r = r.filter(c => semAcento(c.nome + ' ' + (c.telefone || '')).includes(t)); }
    r = [...r].sort((a, b) => cliFiltro.f === 'devendo' ? b.saldo - a.saldo : a.nome.localeCompare(b.nome));
    $('#cLista').innerHTML = !r.length ? `<div class="card vazio">${ic('fiado', 'ic-grande')}<b>${cliFiltro.f === 'devendo' ? 'Ninguém devendo' : cliFiltro.f === 'acima' ? 'Ninguém passou do limite' : 'Nenhum cliente'}</b></div>` :
      `<div class="tabela"><div class="tl tl-cli cab"><span>Cliente</span><span>Telefone</span><span>Limite</span><span class="dir">Deve</span></div>
      ${r.map(c => { const pct = +c.limite > 0 ? Math.min(100, c.saldo / c.limite * 100) : 0; return `<div class="tl tl-cli clic" data-id="${c.id}"${puxa(+c.saldo > 0.004 ? ['Receber', 'pxReceber', { id: c.id }] : null, c.telefone && +c.saldo > 0.004 ? ['Cobrar', 'pxCobrar', { id: c.id }] : null)}>
        <div><div class="t1">${esc(c.nome)}</div>${c.endereco ? `<div class="t2">${esc(c.endereco)}</div>` : ''}</div>
        <span class="t2 so-pc">${esc(c.telefone || '—')}</span>
        <div class="so-pc">${+c.limite > 0 ? `<span class="t2 num">${brl(c.limite)}</span><div class="lim"><i class="${pct >= 100 ? 'estour' : pct >= 80 ? 'alto' : ''}" style="width:${pct}%"></i></div>` : '<span class="t2">Sem limite</span>'}</div>
        <b class="dir num ${+c.saldo > 0 ? 'verm' : 'suave'}">${brl(c.saldo)}</b></div>`; }).join('')}</div>`;
    $$('[data-id]', $('#cLista')).forEach(el => el.onclick = () => fichaCliente(S.clientes.find(c => c.id === el.dataset.id)));
  };
  $('#cB').oninput = e => { cliFiltro.t = e.target.value.trim(); lista(); };
  $$('[data-f]').forEach(b => b.onclick = () => { cliFiltro.f = b.dataset.f; PG.fiado(); });
  ligarKpis(k => { cliFiltro.f = k; PG.fiado(); $('#cLista')?.scrollIntoView({ block: 'nearest' }); });
  $('#cNovo').onclick = () => editarCliente(null).then(c => c && PG.fiado());
  lista();
};
async function editarCliente(c, pre = {}) {
  const novo = !c; c = c || pre;
  const r = await formulario({
    titulo: novo ? 'Novo cliente do fiado' : 'Editar cliente', ok: 'Salvar',
    campos: [
      { id: 'nome', label: 'Nome', valor: c.nome || '', obrig: true, auto: true },
      { id: 'telefone', label: 'WhatsApp / telefone', tipo: 'tel', valor: c.telefone || '', ph: '(74) 9 9999-9999' },
      { id: 'endereco', label: 'Endereço ou referência', valor: c.endereco || '' },
      { id: 'limite', label: 'Limite do fiado (R$, deixe 0 para sem limite)', tipo: 'dinheiro', valor: c.limite ?? 0 },
      ...(c.consentimento_em ? [{ tipo: 'html', id: 'hc', html: `<p class="suave" style="margin:4px 0 0;font-size:14px">Autorizou guardar os dados em ${dataHora(c.consentimento_em)}.</p>` }]
        : [{ id: 'consent', tipo: 'check', valor: false, label: '<b>O cliente autorizou</b> a loja guardar nome, telefone e endereço para a caderneta do fiado e para avisos de cobrança. Ele pode pedir para ver, corrigir ou apagar quando quiser.' }]),
    ],
    validar: v => !c.consentimento_em && novo && !v.consent ? 'Pergunte ao cliente e marque que ele autorizou guardar os dados' : null,
    extraRodape: !novo && ehDono() && !(+c.saldo > 0) ? '<button class="bt perigo" type="button" id="btExcl">Excluir</button>' : '',
    montar: (el, m) => $('#btExcl', el)?.addEventListener('click', async () => {
      if (!await confirmar(`Excluir ${esc(c.nome)}? Nome, telefone e endereço são apagados de vez. As vendas continuam nos relatórios como “Cliente removido”.`, 'Excluir de vez', true)) return;
      try { const n = await anonimizarCliente(c); m.fechar(); toast(`Cliente excluído · ${n} venda${n === 1 ? ' ficou' : 's ficaram'} como “Cliente removido”`); }
      catch (e) { toast('Não consegui excluir: ' + (e.message || e), 'erro'); }
    }),
  });
  if (!r) return null;
  if (!novo && num(r.limite) !== +c.limite && !await autorizarDono('Alterar o limite do fiado')) return null;
  const row = { id: c.id, nome: r.nome, telefone: r.telefone || null, endereco: r.endereco || null, limite: r2(num(r.limite)), ativo: true };
  if (r.consent && !c.consentimento_em) Object.assign(row, { consentimento_em: agoraISO(), consentimento_por: S.op?.nome || '' });
  if (!row.id) delete row.id;
  try {
    const s = await API.salvar('clientes', row);
    const i = S.clientes.findIndex(x => x.id === s.id); if (i >= 0) S.clientes[i] = s; else S.clientes.push(s);
    guardarCache(); toast(novo ? 'Cliente cadastrado' : 'Cliente salvo'); return s;
  } catch (e) { toast('Erro: ' + (e.message || e), 'erro'); return null; }
}
// LGPD: apaga os dados pessoais e mantém as vendas e o fiado (sem o nome), para os relatórios não mudarem
async function anonimizarCliente(c) {
  const REM = 'Cliente removido', em = agoraISO();
  const vendas = await DB.query('vendas', { campo: 'cliente_id', eq: c.id });
  const ops = vendas.filter(v => v.cliente_nome).map(v => ({ op: 'set', col: 'vendas', id: v.id, merge: true, data: { cliente_nome: REM } }));
  ops.push({ op: 'set', col: 'clientes', id: c.id, merge: false, data: { id: c.id, loja_id: S.loja.id, nome: REM, telefone: null, endereco: null, limite: 0, saldo: 0, ativo: false, removido: true, removido_em: em, atualizado_em: em } });
  ops.push({ op: 'set', col: 'registros', id: uid(), data: { acao: 'cliente_excluido_lgpd', cliente_id: c.id, vendas_anonimizadas: ops.length - 1, por: S.op?.nome || '', em } });
  for (let i = 0; i < ops.length; i += 400) await DB.batch(ops.slice(i, i + 400));
  S.clientes = S.clientes.filter(x => x.id !== c.id); guardarCache();
  return ops.length - 2;
}
function cobrarWA(c) {
  const tel = String(c.telefone || '').replace(/\D/g, ''); const fone = tel.length <= 11 ? '55' + tel : tel;
  const msg = `Olá, ${c.nome.split(' ')[0]}! Aqui é do ${S.loja.nome}. Passando para lembrar que o seu saldo na caderneta está em ${brl(c.saldo)}. Quando puder, passe aqui para acertar. Obrigado pela preferência!`;
  window.open(`https://wa.me/${fone}?text=${encodeURIComponent(msg)}`, '_blank');
}
async function fichaCliente(c) {
  const m = abrirModal({
    titulo: esc(c.nome), larg: true,
    corpo: `<div class="kpis" style="margin-bottom:14px">
        <div class="kpi destaque"><small>Deve hoje</small><b class="num">${brl(c.saldo)}</b>${+c.limite > 0 ? `<span>limite ${brl(c.limite)}</span>` : '<span>sem limite</span>'}</div>
        <div class="kpi"><small>Telefone</small><b style="font-size:17px">${esc(c.telefone || '—')}</b><span>${esc(c.endereco || '')}</span></div></div>
      <div class="barra-ferr"><button class="bt pri" data-rec>${ic('caixa')} Receber pagamento</button>
        <button class="bt" data-wa ${c.telefone ? '' : 'disabled data-porque="Cadastre o WhatsApp deste cliente"'}>${ic('whats')} Cobrar no WhatsApp</button>
        <button class="bt" data-ext>${ic('imprimir')} Extrato</button><button class="bt" data-ed>Editar</button></div>
      <h3 style="font-size:15px;margin:6px 0 10px">Movimentos</h3><div id="fmL"><div class="mais-linhas">Carregando…</div></div>`,
  });
  let movs = [];
  try { movs = await API.fiadoMovs(c.id); } catch (e) { if (!ehRede(e)) toast('Erro ao carregar: ' + e.message, 'erro'); }
    const NM = { compra: 'Compra', pagamento: 'Pagamento', estorno: 'Estorno (venda cancelada)' };
  $('#fmL', m.el).innerHTML = movs.length ? `<div class="tabela">${movs.map(x => `<div class="tl tl-mov"><span class="t2 num">${dataHora(x.criado_em)}</span>
    <span>${NM[x.tipo]}${x.forma ? ` · ${NOME_FORMA[x.forma]}` : ''}${x.operador_nome ? ` <span class="t2">· ${esc(x.operador_nome)}</span>` : ''}</span>
    <b class="dir num ${x.tipo === 'compra' ? 'verm' : 'bom'}">${x.tipo === 'compra' ? '+' : '−'} ${brl(x.valor)}</b></div>`).join('')}</div>` : '<div class="card vazio"><span>Nenhum movimento ainda.</span></div>';
  $('[data-rec]', m.el).onclick = async () => { m.fechar(); await receberFiado(c); };
  $('[data-ed]', m.el).onclick = async () => { m.fechar(); await editarCliente(c); if (S.pagina === 'fiado') PG.fiado(); };
  $('[data-wa]', m.el).onclick = () => cobrarWA(c);
  $('[data-ext]', m.el).onclick = () => imprimir(`${cabecalhoCupom()}<div class="cp-c"><b>EXTRATO DO FIADO</b></div><div>Cliente: ${esc(c.nome)}</div><div>${dataHora(agoraISO())}</div><div class="cp-sep"></div>
    ${movs.slice(0, 40).reverse().map(x => `<div class="cp-l"><span>${dataCurta(x.criado_em)} ${x.tipo === 'compra' ? 'Compra' : x.tipo === 'pagamento' ? 'Pagto' : 'Estorno'}</span><span>${x.tipo === 'compra' ? '' : '-'}${fmtN(x.valor)}</span></div>`).join('')}
    <div class="cp-sep"></div><div class="cp-l cp-tot"><span>SALDO DEVEDOR</span><span>${brl(c.saldo)}</span></div><div class="cp-c cp-mini">Sistema HR Smart</div>`);
}
async function receberFiado(c) {
  const r = await formulario({
    titulo: `Receber de ${esc(c.nome)}`, ok: 'Confirmar recebimento',
    campos: [
      { tipo: 'html', id: 'h', html: `<p style="margin:0 0 12px">Deve <b class="verm num">${brl(c.saldo)}</b></p>` },
      { id: 'valor', label: 'Valor recebido (R$)', tipo: 'dinheiro', valor: Math.max(0, c.saldo), grande: true, auto: true },
      { id: 'forma', label: 'Forma', tipo: 'select', opcoes: [['dinheiro', 'Dinheiro'], ['pix', 'Pix'], ['debito', 'Cartão débito'], ['credito', 'Cartão crédito']] },
      { id: 'imp', label: 'Imprimir comprovante', tipo: 'check', valor: false },
    ],
    validar: v => num(v.valor) <= 0 ? 'Informe o valor' : null,
  });
  if (!r) return;
  const valor = r2(num(r.valor));
  if (valor > +c.saldo + 0.004 && !await confirmar(`O valor é maior que a dívida (${brl(c.saldo)}). O cliente vai ficar com crédito de ${brl(valor - c.saldo)}. Continuar?`)) return;
  const mv = { id: uid(), loja_id: S.loja.id, cliente_id: c.id, valor, forma: r.forma, caixa_id: S.caixa?.id || null, operador_nome: S.op.nome, criado_em: agoraISO() };
  const resta = r2(c.saldo - valor);
  try { await comFila('pagarFiado', mv); } catch (e) { return toast('Erro: ' + (e.message || e), 'erro'); }
  toast(`Recebido ${brl(valor)} de ${c.nome}`);
  if (r.imp) imprimir(`${cabecalhoCupom()}<div class="cp-c"><b>COMPROVANTE DE PAGAMENTO</b></div><div>${dataHora(mv.criado_em)}</div><div>Cliente: ${esc(c.nome)}</div><div class="cp-sep"></div>
    <div class="cp-l cp-tot"><span>PAGO</span><span>${brl(valor)}</span></div><div class="cp-l"><span>Forma</span><span>${NOME_FORMA[r.forma]}</span></div>
    <div class="cp-l"><span>Saldo restante</span><span>${brl(resta)}</span></div><div class="cp-sep"></div><div>Recebido por: ${esc(S.op.nome)}</div><div class="cp-c cp-mini">Sistema HR Smart</div>`);
  if (S.pagina === 'fiado') PG.fiado();
  if (!S.caixa && r.forma === 'dinheiro') toast('Obs.: não há caixa aberto, então este dinheiro não entra no fechamento.', 'aviso', 4500);
}

/* =====================================================================
   CAIXA (abertura, sangria, fechamento)
   ===================================================================== */
function calcularCaixa(c, d) {
  const ok = d.vendas.filter(v => v.status !== 'cancelada');
  const por = { dinheiro: 0, pix: 0, debito: 0, credito: 0, fiado: 0 };
  for (const v of ok) for (const p of v.pagamentos) por[p.forma] = r2((por[p.forma] || 0) + +p.valor);
  const troco = r2(soma(ok, v => v.troco));
  const rec = { dinheiro: 0, pix: 0, debito: 0, credito: 0 };
  for (const x of d.fiado) rec[x.forma] = r2((rec[x.forma] || 0) + +x.valor);
  const sang = r2(soma(d.movs.filter(x => x.tipo === 'sangria'), x => x.valor));
  const sup = r2(soma(d.movs.filter(x => x.tipo === 'suprimento'), x => x.valor));
  const dinVendas = r2(por.dinheiro - troco);
  const esperado = r2(+c.valor_inicial + dinVendas + rec.dinheiro + sup - sang);
  return { n: ok.length, canceladas: d.vendas.length - ok.length, total: r2(soma(ok, v => v.total)), por, troco, dinVendas, rec, sang, sup, esperado };
}
async function dadosCaixaCompleto(id) {
  let d = { vendas: [], movs: [], fiado: [] };
  try { d = await API.dadosCaixa(id); } catch (e) { if (!ehRede(e)) throw e; toast('Sem internet: mostrando só o que foi feito neste aparelho.', 'aviso'); }
  const junta = (a, b) => { const ids = new Set(a.map(x => x.id)); return [...a, ...b.filter(x => !ids.has(x.id))]; };
  d.vendas = junta(d.vendas, daFila('registrarVenda', v => v.caixa_id === id));
  d.movs = junta(d.movs, daFila('movCaixa', x => x.caixa_id === id));
  d.fiado = junta(d.fiado, daFila('pagarFiado', x => x.caixa_id === id));
  d.vendas.sort((a, b) => b.criado_em.localeCompare(a.criado_em));
  return d;
}
/* =====================================================================
   ENCOMENDAS (padaria): bolos, salgados para festa, pedidos com sinal
   ===================================================================== */
const ST_ENC = { aberta: ['A fazer', 'amb'], pronta: ['Pronta', 'verde'], entregue: ['Entregue', ''], cancelada: ['Cancelada', 'verm'] };
let encFiltro = 'proximas';

// ---------- Produção da padaria: fornadas, sobras e quanto fazer amanhã ----------
const DESTINO_SOBRA = [['lixo', 'Jogou fora'], ['doacao', 'Doou'], ['farinha', 'Virou farinha de rosca / torrada'], ['equipe', 'Consumo da equipe']];
const prodPadaria = () => S.produtos.filter(p => p.ativo !== false && !/bebida|lanchonete|frios|latic|mercearia|limpeza/i.test(p.categoria || '') && (!p.codigo || /p[ãa]o|bolo|salgad|biscoit|rosca|sonho|broa|torta|coxinha|esfiha|pastel/i.test(p.nome + ' ' + (p.categoria || '')))).sort((a, b) => a.nome.localeCompare(b.nome));
PG.producao = async () => {
  $('#main').innerHTML = '<div class="card vazio"><b>Carregando a produção…</b></div>';
  const hj = hojeStr(), d0 = new Date(); d0.setDate(d0.getDate() - 7);
  const ini7 = ymd(d0) + 'T00:00', [movs, vendas] = await Promise.all([DB.query('estoque_movs', { campo: 'criado_em', de: hj + 'T00:00', ate: hj + 'T23:59:59' }), API.vendasPeriodo(ini7, hj + 'T23:59:59')]);
  if (S.pagina !== 'producao') return;
  const ms = movs.filter(m => ['producao', 'perda'].includes(m.tipo)).sort((a, b) => b.criado_em.localeCompare(a.criado_em));
  const vendido = {}, porDia = {}; // vendido hoje e soma por dia (7 dias antes de hoje)
  for (const v of vendas) { if (v.status === 'cancelada') continue; const dia = v.criado_em.slice(0, 10);
    for (const [pid, q] of Object.entries(somaPorProduto(v.itens, 1))) { if (dia === hj) vendido[pid] = (vendido[pid] || 0) + q; else (porDia[pid] = porDia[pid] || {})[dia] = ((porDia[pid] || {})[dia] || 0) + q; } }
  const lin = prodPadaria().map(p => { const fez = ms.filter(m => m.produto_id === p.id && m.tipo === 'producao').reduce((t, m) => t + m.qtd, 0), perdeu = ms.filter(m => m.produto_id === p.id && m.tipo === 'perda').reduce((t, m) => t + m.qtd, 0);
    const dias = Object.values(porDia[p.id] || {}), media = dias.length ? dias.reduce((t, x) => t + x, 0) / 7 : 0;
    const sug = p.unidade === 'kg' ? Math.ceil(media * 1.05 * 2) / 2 : Math.ceil(media * 1.05);
    return { p, fez: r3(fez), perdeu: r3(perdeu), vend: r3(vendido[p.id] || 0), sug }; }).filter(l => l.fez || l.perdeu || l.vend || l.sug);
  const fornadas = ms.filter(m => m.tipo === 'producao').length, perdaR = lin.reduce((t, l) => t + l.perdeu * (+l.p.preco_custo || 0), 0);
  const fezTot = lin.reduce((t, l) => t + l.fez * (+l.p.preco_venda || 0), 0), perdaVenda = lin.reduce((t, l) => t + l.perdeu * (+l.p.preco_venda || 0), 0);
  const pct = fezTot ? Math.round(perdaVenda / fezTot * 100) : 0;
  $('#main').innerHTML = `<div class="kpis">
      <button class="kpi" data-kpi="fez"><small>Fornadas hoje</small><b>${fornadas}</b><span>${(n => n + (n === 1 ? ' produto' : ' produtos'))(lin.filter(l => l.fez).length)}</span></button>
      <button class="kpi" data-kpi="fez"><small>Produção em vendas</small><b class="num">${brl(fezTot)}</b><span>se vender tudo</span></button>
      <button data-kpi="perda" class="kpi ${pct > 8 ? 'alerta' : ''}"><small>Sobra / perda hoje</small><b class="num ${pct > 8 ? 'verm' : ''}">${pct}%</b><span>${brl(perdaR)} de custo jogado fora</span></button>
      <button class="kpi" data-kpi="sug"><small>Pra amanhã</small><b>${lin.filter(l => l.sug).length}</b><span>produtos com sugestão</span></button></div>
    <div class="barra-ferr"><span class="suave">Sugestão = média vendida nos últimos 7 dias + 5%</span><span style="flex:1"></span>
      <button class="bt" id="prPromo">${ic('promo')} Promoção do fim do dia</button><button class="bt" id="prPerda">${ic('alerta')} Sobra / perda</button><button class="bt pri" id="prFornada">${ic('producao')} Saiu fornada</button></div>
    <div class="pd-duo">${fornoHTML()}${separarHTML(lin).html}</div>
    <div class="tabela"><div class="tl tl-prd cab"><span>Produto</span><span class="dir">Fez hoje</span><span class="dir">Vendeu hoje</span><span class="dir">Sobra / perda</span><span class="dir">Fazer amanhã</span></div>
      ${lin.map(l => `<div class="tl tl-prd"><span><b>${esc(l.p.nome)}</b></span><span data-l="Fez" class="num dir">${l.fez ? fmtEst(l.fez, l.p.unidade) : '—'}</span><span data-l="Vendeu" class="num dir">${l.vend ? fmtEst(l.vend, l.p.unidade) : '—'}</span><span data-l="Sobra" class="num dir ${l.perdeu ? 'verm' : ''}">${l.perdeu ? fmtEst(l.perdeu, l.p.unidade) : '—'}</span><span data-l="Amanhã" class="num dir"><b class="bom">${l.sug ? fmtEst(l.sug, l.p.unidade) : '—'}</b></span></div>`).join('') || '<div class="tl"><span class="suave">Nenhuma fornada ainda hoje. Toque em <b>Saiu fornada</b>.</span></div>'}</div>
    ${ms.length ? `<h3 class="sec-t" style="margin:22px 0 10px">Lançamentos de hoje</h3><div class="tabela">${ms.map(m => { const p = S.produtos.find(x => x.id === m.produto_id); return `<div class="tl" style="grid-template-columns:70px 1.6fr 1fr 1.4fr;align-items:center"><span class="num suave">${hora(m.criado_em)}</span><span>${esc(p?.nome || m.nome || '')}</span><span class="num ${m.tipo === 'perda' ? 'verm' : 'bom'}">${m.tipo === 'perda' ? '−' : '+'}${fmtEst(m.qtd, p?.unidade)}</span><span class="suave">${m.tipo === 'perda' ? esc((DESTINO_SOBRA.find(d => d[0] === m.destino) || [, 'Sobra'])[1]) : 'Fornada'} · ${esc(m.operador_nome || '')}</span></div>`; }).join('')}</div>` : ''}`;
  const lancar = async tipo => {
    const ps = prodPadaria(); if (!ps.length) return toast('Cadastre os pães e salgados em Produtos primeiro', 'aviso');
    const r = await formulario({ titulo: tipo === 'perda' ? 'Sobra / perda' : 'Saiu fornada', ok: 'Lançar', campos: [
      { id: 'pid', label: 'Produto', tipo: 'select', opcoes: ps.map(p => [p.id, p.nome + (p.unidade === 'kg' ? ' (kg)' : '')]) },
      { id: 'qtd', label: 'Quantidade (unidades, ou kg nos de quilo)', valor: '', obrig: true, auto: true },
      ...(tipo === 'perda' ? [{ id: 'destino', label: 'O que aconteceu', tipo: 'select', opcoes: DESTINO_SOBRA }] : []),
    ] }); if (!r) return;
    const p = ps.find(x => x.id === r.pid), q = r3(num(r.qtd)); if (!(q > 0)) return toast('Quantidade inválida', 'erro');
    await comFila('movProducao', { id: uid(), loja_id: S.loja.id, produto_id: p.id, nome: p.nome, qtd: q, tipo, ...(tipo === 'perda' ? { destino: r.destino } : {}), operador_nome: S.op.nome, criado_em: agoraISO() });
    toast(tipo === 'perda' ? 'Sobra lançada: estoque baixou' : `Fornada lançada: +${fmtEst(q, p.unidade)} de ${p.nome}`); if (tipo !== 'perda') marcarQuente(p.id); PG.producao();
    if (tipo !== 'perda') avisarFornada(p);
  };
  $('#prFornada').onclick = () => lancar('producao'); $('#prPerda').onclick = () => lancar('perda');
  $('#prPromo').onclick = promoSobras; $('#prRec') && ($('#prRec').onclick = editarReceita); ligarForno();
  ligarKpis(k => k === 'fez' ? listaNum('Fornadas de hoje', lin.filter(l => l.fez).map(l => [l.p.nome, `vendeu ${fmtEst(l.vend, l.p.unidade)}`, fmtEst(l.fez, l.p.unidade)]), ['Se vender tudo', brl(fezTot)], 'Nenhuma fornada lançada hoje.')
    : k === 'perda' ? listaNum('Sobra e perda de hoje', lin.filter(l => l.perdeu).map(l => [l.p.nome, `custo ${brl(l.perdeu * (+l.p.preco_custo || 0))}`, fmtEst(l.perdeu, l.p.unidade)]), ['Custo jogado fora', brl(perdaR)], 'Nenhuma sobra lançada hoje.')
      : listaNum('O que fazer amanhã', lin.filter(l => l.sug).map(l => [l.p.nome, 'média dos últimos 7 dias mais 5%', fmtEst(l.sug, l.p.unidade)]), null, 'Ainda não tem vendas para sugerir.'));
};
// Saiu fornada → oferece avisar os clientes no WhatsApp (status, grupo do bairro ou lista de transmissão). Pode desligar por hoje.
function avisarFornada(p) {
  const k = 'mc_avisofornada_' + hojeStr(); if (LS.getItem(k) === 'nao') return;
  const loja = S.loja?.nome || 'padaria', cid = S.loja?.cidade ? ` (${S.loja.cidade})` : '';
  const msg = `Saindo agora, quentinho: ${p.nome}!\nVem buscar na ${loja}${cid}.${S.loja?.telefone ? '\nEncomendas: ' + S.loja.telefone : ''}`;
  const m = abrirModal({ titulo: 'Avisar os clientes?', corpo: `<p style="margin:0 0 10px">Pão quentinho vende mais quando o povo fica sabendo. Mande no <b>status</b> ou no <b>grupo</b> do WhatsApp:</p>
    <div class="enc-i" style="white-space:pre-line">${esc(msg)}</div>
    <label class="chk" style="margin-top:12px"><input type="checkbox" class="hr-chave3d" id="avNao"> Não perguntar mais hoje</label>`,
    rodape: `<button class="bt" data-av="nao">Agora não</button><a class="bt pri" data-av="zap" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Mandar no WhatsApp</a>` });
  const fim = () => { if ($('#avNao', m.el)?.checked) LS.setItem(k, 'nao'); m.fechar(); };
  $$('[data-av]', m.el).forEach(b => b.addEventListener('click', fim));
}
/* =====================================================================
   PADARIA — funções do dia a dia (Biblioteca HR: uma ação principal por tela, espera/sucesso/falha, sem duplicidade)
   1. Comandas do balcão  2. Forno com timer  3. Receitas e o que separar pra amanhã  4. Promoção das sobras  5. Contar a gaveta
   ===================================================================== */
// ---------- 1. Comandas: a atendente anota no número do cartão; o caixa puxa e recebe ----------
const totalCmd = c => r2((c?.itens || []).reduce((t, i) => t + (+i.total || 0), 0));
const cmdAbertas = () => (S.comandas || []).filter(c => c.status === 'aberta').sort((a, b) => a.numero - b.numero);
const minDesde = iso => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
const qtdItens = c => (c.itens || []).reduce((t, i) => t + (i.unidade === 'kg' ? 1 : +i.qtd || 0), 0);
const ESQUENTA = /coxinha|pastel|esfiha|torta|empada|kibe|quibe|enroladinho|p[aã]o de queijo|misto/i;   // a atendente pega na vitrine e esquenta
PG.comandas = () => {
  const ls = cmdAbertas(), tot = ls.reduce((t, c) => t + totalCmd(c), 0);
  $('#main').innerHTML = `<div class="kpis">
      <div class="kpi"><small>Comandas abertas</small><b>${ls.length}</b><span>esperando o caixa</span></div>
      <div class="kpi"><small>Em aberto</small><b class="num">${brl(tot)}</b><span>a receber no caixa</span></div></div>
    <div class="barra-ferr"><span class="suave">A atendente anota; no caixa é só digitar o número.</span><span style="flex:1"></span>
      ${modOn('tv') ? '<button class="bt" id="cmdTv" title="Abrir a TV do salão">' + ic('tv') + ' TV do salão</button>' : ''}<button class="bt pri" id="cmdNova">${ic('mais')} Nova comanda</button></div>
    ${(() => { const fila = ls.filter(c => c.preparo && c.preparo !== 'entregue').sort((a, b) => a.criado_em.localeCompare(b.criado_em)); return fila.length ? `<div class="card fila-ped"><h3>Levar na cadeira</h3>${fila.map(c => `<div class="fp-l ${c.preparo}">
        <span class="fp-n">${esc(c.nome || 'Comanda ' + c.numero)}</span><span class="fp-i">${c.itens.slice(0, 4).map(i => `${i.unidade === 'kg' ? '' : i.qtd + ' '}${esc(i.nome)}${ESQUENTA.test(i.nome) ? ' <i class="fp-q">esquentar</i>' : ''}`).join(', ')}${c.itens.length > 4 ? '…' : ''}</span>
        <span class="fp-s">há ${minDesde(c.criado_em)} min</span>
        <button class="bt peq pri" data-prep="${c.id}">${ic('ok')} Entreguei</button></div>`).join('')}</div>` : ''; })()}
    ${ls.length ? `<div class="cmd-l">${ls.map(c => `<button class="cmd-c" data-cmd="${c.id}"><span class="cmd-n">${c.numero}</span>
        <span class="cmd-t"><b>${esc(c.nome || 'Comanda ' + c.numero)}</b><small>${qtdItens(c)} ${qtdItens(c) === 1 ? 'item' : 'itens'} · há ${minDesde(c.criado_em)} min${c.preparo && c.preparo !== 'entregue' ? ' · levar na cadeira' : ''}</small></span>
        <b class="num cmd-v">${brl(totalCmd(c))}</b></button>`).join('')}</div>`
      : `<div class="card vazio"><b>Nenhuma comanda aberta</b><span class="suave">Cliente vai tomar café ou pegar várias coisas? Toque em <b>Nova comanda</b>.</span></div>`}`;
  $('#cmdNova').onclick = novaComanda; $('#cmdTv')?.addEventListener('click', abrirTv);
  $$('[data-cmd]').forEach(b => b.onclick = () => abrirComanda(b.dataset.cmd));
  $$('[data-prep]').forEach(b => b.onclick = async () => { const c = (S.comandas || []).find(x => x.id === b.dataset.prep); if (!c) return;
    c.preparo = 'entregue'; PG.comandas(); await API.salvar('comandas', { id: c.id, preparo: c.preparo }).catch(() => { }); });
};
async function novaComanda() {
  const usados = new Set(cmdAbertas().map(c => +c.numero)); let livre = 1; while (usados.has(livre)) livre++;
  const r = await formulario({ titulo: 'Nova comanda', ok: 'Abrir comanda', campos: [
    { id: 'n', label: 'Número do cartão da comanda', tipo: 'decimal', valor: String(livre), grande: true, auto: true },
    { id: 'nome', label: 'Nome, mesa ou cadeira (opcional)', ph: 'Ex.: Seu João, cadeira 3' }],
    validar: v => { const n = Math.round(num(v.n)); return !(n > 0) ? 'Digite o número da comanda' : usados.has(n) ? `A comanda ${n} já está aberta` : null; } });
  if (!r) return;
  const c = { id: uid(), numero: Math.round(num(r.n)), nome: (r.nome || '').trim(), itens: [], status: 'aberta', preparo: 'levar', operador_nome: S.op?.nome || '', criado_em: agoraISO() };
  S.comandas = [...(S.comandas || []), c];
  try { await API.salvar('comandas', c); } catch (e) { toast('Não deu pra abrir a comanda: ' + (e.message || e), 'erro'); return; }
  abrirComanda(c.id);
}
let cmdAberta = null;
function pintarComandaAberta() { if (cmdAberta) cmdAberta.pintar(); }
function abrirComanda(id) {
  const pega = () => (S.comandas || []).find(c => c.id === id);
  if (!pega()) return;
  const ct = contRapidos();
  const rap = S.produtos.filter(p => p.ativo !== false && !p.codigo).sort((a, b) => (ct[b.id] || 0) - (ct[a.id] || 0) || a.nome.localeCompare(b.nome)).slice(0, 16);
  const m = abrirModal({ titulo: `Comanda ${pega().numero}${pega().nome ? ' · ' + esc(pega().nome) : ''}`, larg: true,
    corpo: `<div class="cmd-busca"><input class="inp" id="cmdB" placeholder="Digite o nome ou bipe o código" autocomplete="off"><div id="cmdS" class="sugest" hidden></div></div>
      <div class="rap-l cmd-rap">${rap.map(p => `<button class="rap" data-cr="${p.id}">${mini(p.foto)}<span>${esc(p.nome)}</span><small class="num">${precoTxt(p).join('')}</small></button>`).join('')}</div>
      <div id="cmdI" class="cmd-itens"></div>`,
    rodape: `<button class="bt" id="cmdX">${ic('x')} Cancelar comanda</button><span style="flex:1"></span><b class="num cmd-tot" id="cmdT"></b><button class="bt pri" id="cmdOk">Pronto</button>`,
    aoFechar: () => { cmdAberta = null; if (S.pagina === 'comandas') PG.comandas(); } });
  let salvando = Promise.resolve();
  const grava = itens => { const c = pega(); if (!c) return; c.itens = itens; pintar(); salvando = salvando.then(() => API.salvar('comandas', { id, itens })).catch(e => toast('Não salvou a comanda: ' + (e.message || e), 'erro')); };
  const pintar = () => {
    const c = pega(); if (!c) return m.fechar();
    $('#cmdI', m.el).innerHTML = c.itens.length ? c.itens.map(i => `<div class="cmd-i"><span><b>${esc(i.nome)}</b><small class="num">${i.unidade === 'kg' ? fmtEst(i.qtd, 'kg') : ''} ${brl(i.preco)}${i.unidade === 'kg' ? '/kg' : ''}</small></span>
        ${i.unidade === 'kg' ? '' : `<button class="bt-ic" data-menos="${i.k}" aria-label="Tirar um">−</button><b class="num cmd-q">${i.qtd}</b><button class="bt-ic" data-mais="${i.k}" aria-label="Mais um">+</button>`}
        <b class="num cmd-it">${brl(i.total)}</b>${i.unidade === 'kg' ? `<button class="bt-ic" data-tira="${i.k}" aria-label="Tirar">${ic('x')}</button>` : ''}</div>`).join('')
      : '<div class="vazio suave" style="padding:14px">Toque nos produtos ou digite o nome pra lançar.</div>';
    $('#cmdT', m.el).textContent = brl(totalCmd(c));
    $$('[data-mais]', m.el).forEach(b => b.onclick = () => muda(b.dataset.mais, 1));
    $$('[data-menos]', m.el).forEach(b => b.onclick = () => muda(b.dataset.menos, -1));
    $$('[data-tira]', m.el).forEach(b => b.onclick = () => muda(b.dataset.tira, -1e9));
  };
  const muda = (k, d) => { const its = pega().itens.map(i => ({ ...i })), i = its.find(x => x.k === k); if (!i) return;
    i.qtd = r3(i.qtd + d); i.total = r2(i.qtd * i.preco); grava(its.filter(x => x.qtd > 0)); };
  const poe = async p => {
    let q = 1, valor = null;
    if (doisModos(p)) { const r = await escolherModo({ ...p, preco_dz: null }); if (!r) return; p = noModo(p, r.u); q = r.qtd; valor = r.valor ?? null; }
    else if (p.unidade === 'kg') { const r = await pedirPeso(p); if (!r) return; q = r.qtd; valor = r.valor ?? null; }
    const its = pega().itens.map(i => ({ ...i })), pr = precoHoje(p), ex = p.unidade !== 'kg' && its.find(i => i.produto_id === p.id && i.unidade !== 'kg');
    if (ex) { ex.qtd = r3(ex.qtd + q); ex.total = r2(ex.qtd * ex.preco); }
    else its.push({ k: uid(), produto_id: p.id, codigo: p.codigo || '', nome: p.nome, unidade: p.unidade || 'un', qtd: r3(q), preco: pr, custo: +p.preco_custo || 0, total: valor ?? r2(q * pr), ...(valor != null ? { por_valor: true } : {}), ...(p.fator ? { fator: p.fator } : {}), ...(pr !== +p.preco_venda ? { promo: p.promo.pct } : {}) });
    grava(its); window.HREfeitos?.pula?.($('#cmdT', m.el));
  };
  $$('[data-cr]', m.el).forEach(b => b.onclick = () => { const p = S.produtos.find(x => x.id === b.dataset.cr); if (p) poe(p); });
  const inp = $('#cmdB', m.el), sug = $('#cmdS', m.el); let achados = [];
  const busca = () => { const t = semAcento(inp.value.trim().toLowerCase()); if (!t) { sug.hidden = true; achados = []; return; }
    achados = S.produtos.filter(p => p.ativo !== false && (p.codigo === inp.value.trim() || semAcento(p.nome.toLowerCase()).includes(t))).slice(0, 8);
    sug.hidden = !achados.length; sug.innerHTML = achados.map((p, i) => `<button data-sg="${i}"><span>${esc(p.nome)}</span><b class="num">${precoTxt(p).join('')}</b></button>`).join('');
    $$('[data-sg]', sug).forEach(b => b.onclick = () => { poe(achados[+b.dataset.sg]); inp.value = ''; busca(); inp.focus(); }); };
  inp.addEventListener('input', busca);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (achados[0]) { poe(achados[0]); inp.value = ''; busca(); } } });
  $('#cmdOk', m.el).onclick = () => m.fechar();
  $('#cmdX', m.el).onclick = async () => { const c = pega(); if (c.itens.length && !await confirmar(`Cancelar a comanda ${c.numero} com ${brl(totalCmd(c))} em itens?`, 'Cancelar comanda', true)) return;
    await salvando; await API.salvar('comandas', { id, status: 'cancelada', cancelada_em: agoraISO(), cancelada_por: S.op?.nome || '' }); S.comandas = (S.comandas || []).filter(x => x.id !== id); m.fechar(); toast('Comanda cancelada'); };
  cmdAberta = { pintar }; pintar(); setTimeout(() => inp.focus(), 60);
}
// no caixa: digita o número e os itens da comanda entram na venda (a comanda só fecha quando a venda é feita)
async function puxarComanda() {
  const ls = cmdAbertas(); if (!ls.length) return toast('Nenhuma comanda aberta agora', 'aviso');
  const r = await formulario({ titulo: 'Puxar comanda', ok: 'Puxar', campos: [{ tipo: 'html', id: 'h', html: `<div class="cmd-mini">${ls.map(c => `<button type="button" class="chip" data-pn="${c.numero}"><b>${c.numero}</b> ${brl(totalCmd(c))}</button>`).join('')}</div>` },
    { id: 'n', label: 'Número da comanda', tipo: 'decimal', grande: true, auto: true }],
    montar: el => $$('[data-pn]', el).forEach(b => b.onclick = () => { const i = $('#f_n', el); i.value = b.dataset.pn; $('[data-ok]', el)?.click(); }),
    validar: v => ls.some(c => c.numero === Math.round(num(v.n))) ? null : 'Essa comanda não está aberta' });
  if (!r) return;
  const c = ls.find(x => x.numero === Math.round(num(r.n)));
  if (S.carrinho.some(i => i.comanda_id === c.id)) return toast(`A comanda ${c.numero} já está nesta venda`, 'aviso');
  if (!c.itens.length) return toast(`A comanda ${c.numero} está vazia`, 'aviso');
  // sem duplicidade: se outro caixa já puxou há pouco, confirma antes
  if (c.no_caixa_em && Date.now() - new Date(c.no_caixa_em).getTime() < 60 * 60000 && !await confirmar(`A comanda ${c.numero} já foi puxada num caixa às ${new Date(c.no_caixa_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} e ainda não foi paga. Puxar aqui mesmo assim?`, 'Puxar mesmo assim')) return;
  for (const i of c.itens) S.carrinho.push({ ...i, k: uid(), em: Date.now(), comanda: c.numero, comanda_id: c.id });
  API.salvar('comandas', { id: c.id, no_caixa_em: agoraISO() }).catch(() => { });
  S.destaque = S.carrinho.at(-1)?.k; bip(true); renderCarrinho();
  toast(`Comanda ${c.numero} no caixa: ${brl(totalCmd(c))}`);
}

// ---------- 2. Forno com timer: põe a fornada, o sistema avisa na hora de tirar e lança a produção ----------
const fornoLer = () => { try { return JSON.parse(LS.getItem(chave('forno')) || '[]'); } catch { return []; } };
const fornoGrava = l => { try { LS.setItem(chave('forno'), JSON.stringify(l)); } catch { } };
const mmss = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function fornoHTML() {
  const l = fornoLer(), ag = Date.now();
  return `<div class="card forno"><div class="forno-top"><b>${ic('forno')} No forno</b><span style="flex:1"></span><button class="bt pri" id="frPor">${ic('relogio')} Pôr no forno</button></div>
    ${l.length ? `<div class="forno-l">${l.map(f => { const falta = f.ate - ag, pronto = falta <= 0, pct = Math.min(100, Math.round((1 - falta / (f.min * 60000)) * 100));
      return `<div class="forno-i ${pronto ? 'pronto' : ''}" data-fi="${f.id}"><span class="forno-n"><b>${esc(f.nome)}</b><small>${fmtEst(f.qtd, f.un)} · ${f.min} min</small></span>
        <span class="forno-b"><i style="width:${pct}%"></i></span><b class="num forno-t" data-ft="${f.id}">${pronto ? 'Pronto!' : mmss(falta)}</b>
        <button class="bt ${pronto ? 'pri' : ''}" data-tirei="${f.id}">${pronto ? 'Tirei do forno' : 'Tirar'}</button></div>`; }).join('')}</div>`
      : '<p class="suave" style="margin:6px 0 0">Nenhuma fornada no forno. Toque em <b>Pôr no forno</b> e o sistema avisa com som na hora de tirar.</p>'}</div>`;
}
function ligarForno() {
  $('#frPor') && ($('#frPor').onclick = async () => {
    const ps = prodPadaria(); if (!ps.length) return toast('Cadastre os pães e salgados em Produtos primeiro', 'aviso');
    const r = await formulario({ titulo: 'Pôr no forno', ok: 'Começar o tempo', campos: [
      { id: 'pid', label: 'Produto', tipo: 'select', opcoes: ps.map(p => [p.id, p.nome]) },
      { id: 'qtd', label: 'Quantidade (unidades, ou kg nos de quilo)', obrig: true, auto: true },
      { id: 'min', label: 'Tempo de forno (minutos)', tipo: 'decimal', valor: String(ps[0].tempo_forno || 18) }],
      montar: el => { const sel = $('#f_pid', el), mi = $('#f_min', el); sel.addEventListener('change', () => { const p = ps.find(x => x.id === sel.value); mi.value = String(p?.tempo_forno || 18); }); } });
    if (!r) return;
    const p = ps.find(x => x.id === r.pid), q = r3(num(r.qtd)), min = Math.max(1, Math.round(num(r.min)));
    if (!(q > 0)) return toast('Quantidade inválida', 'erro');
    if (+p.tempo_forno !== min) API.salvar('produtos', { id: p.id, tempo_forno: min }).catch(() => { }); // lembra o tempo deste produto
    fornoGrava([...fornoLer(), { id: uid(), pid: p.id, nome: p.nome, un: p.unidade || 'un', qtd: q, min, ate: Date.now() + min * 60000 }]);
    pedirAvisoForno(); toast(`${p.nome} no forno: aviso em ${min} min`); PG.producao();
  });
  $$('[data-tirei]').forEach(b => b.onclick = async () => {
    const f = fornoLer().find(x => x.id === b.dataset.tirei); if (!f) return;
    const p = S.produtos.find(x => x.id === f.pid);
    const r = await formulario({ titulo: `Tirou: ${esc(f.nome)}`, ok: 'Lançar fornada', campos: [{ id: 'qtd', label: 'Quanto saiu (bom pra vender)', valor: String(f.qtd), auto: true, grande: true }] });
    if (!r) return; const q = r3(num(r.qtd));
    fornoGrava(fornoLer().filter(x => x.id !== f.id)); pararAlarme();
    if (q > 0 && p) { await comFila('movProducao', { id: uid(), loja_id: S.loja.id, produto_id: p.id, nome: p.nome, qtd: q, tipo: 'producao', operador_nome: S.op.nome, criado_em: agoraISO() });
      toast(`Fornada lançada: +${fmtEst(q, p.unidade)} de ${p.nome}`); marcarQuente(p.id); avisarFornada(p); }
    PG.producao();
  });
}
function pedirAvisoForno() { try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch { } }
let _alarme = null;
function tocarAlarme() {
  if (_alarme) return;
  const bip3 = () => { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, .25, .5].forEach(t => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 988; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.25, a.currentTime + t); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + t + .2); o.start(a.currentTime + t); o.stop(a.currentTime + t + .22); }); } catch { } try { navigator.vibrate?.([200, 100, 200]); } catch { } };
  bip3(); _alarme = setInterval(bip3, 4000); setTimeout(pararAlarme, 90000); // toca por até 1 min e meio
}
function pararAlarme() { clearInterval(_alarme); _alarme = null; }
// confere o forno a cada segundo: atualiza o relógio na tela e avisa quando dá o tempo (em qualquer tela)
setInterval(() => {
  const l = fornoLer(); if (!l.length) return;
  const ag = Date.now(); let mudou = false;
  for (const f of l) {
    const el = document.querySelector(`[data-ft="${f.id}"]`); if (el) el.textContent = f.ate - ag <= 0 ? 'Pronto!' : mmss(f.ate - ag);
    if (f.ate <= ag && !f.avisou) { f.avisou = true; mudou = true; tocarAlarme(); toast(`Hora de tirar do forno: ${f.nome}`, 'aviso', 8000);
      try { if (Notification.permission === 'granted') new Notification('Hora de tirar do forno', { body: `${f.nome} · ${fmtEst(f.qtd, f.un)}`, tag: 'forno-' + f.id, requireInteraction: true }); } catch { }
      if (S.pagina === 'producao') PG.producao(); }
  }
  if (mudou) fornoGrava(l);
}, 1000);

// ---------- 3. Receitas: quanto rende e o que separar pra produção de amanhã ----------
const UN_INS = { g: ['kg', .001], kg: ['kg', 1], ml: ['l', .001], l: ['l', 1], un: ['un', 1] };
function lerReceita(txt) { // "Farinha de trigo 1 kg" · "Ovos 6" · "Fermento 20 g"
  return String(txt || '').split(/\n+/).map(l => l.trim()).filter(Boolean).map(l => {
    const m = l.match(/^(.*?)[\s:–-]+([\d]+(?:[.,]\d+)?)\s*(kg|g|l|ml|un|unid|unidades?)?\.?$/i);
    if (!m) return null; const u = (m[3] || 'un').toLowerCase().replace(/^unid.*/, 'un');
    return { nome: m[1].trim(), qtd: num(m[2]), un: u };
  }).filter(x => x && x.nome && x.qtd > 0);
}
const receitaTxt = r => (r?.itens || []).map(i => `${i.nome} ${String(i.qtd).replace('.', ',')} ${i.un}`).join('\n');
async function editarReceita() {
  const ps = prodPadaria(); if (!ps.length) return toast('Cadastre os pães e salgados em Produtos primeiro', 'aviso');
  const r = await formulario({ titulo: 'Receita do produto', ok: 'Salvar receita', larg: true, campos: [
    { id: 'pid', label: 'Produto', tipo: 'select', opcoes: ps.map(p => [p.id, p.nome + (p.receita?.itens?.length ? ' ✓' : '')]) },
    { id: 'rende', label: 'Uma receita rende (unidades, ou kg nos de quilo)', tipo: 'decimal', valor: String(ps[0].receita?.rende || '') },
    { id: 'ing', label: 'Ingredientes, um por linha (nome, quantidade e unidade)', tipo: 'textarea', linhas: 7, valor: receitaTxt(ps[0].receita), ph: 'Farinha de trigo 5 kg\nÁgua 3 l\nSal 100 g\nFermento 150 g' }],
    montar: el => { const sel = $('#f_pid', el); sel.addEventListener('change', () => { const p = ps.find(x => x.id === sel.value); $('#f_rende', el).value = p?.receita?.rende || ''; $('#f_ing', el).value = receitaTxt(p?.receita); }); },
    validar: v => !(num(v.rende) > 0) ? 'Diga quanto uma receita rende' : !lerReceita(v.ing).length ? 'Escreva pelo menos um ingrediente com a quantidade (ex.: Farinha 5 kg)' : null });
  if (!r) return;
  await API.salvar('produtos', { id: r.pid, receita: { rende: num(r.rende), itens: lerReceita(r.ing) } });
  toast('Receita salva'); PG.producao();
}
function separarHTML(lin) {
  const tot = {}, sem = [];
  for (const l of lin) { if (!(l.sug > 0)) continue; const rc = l.p.receita; if (!rc?.itens?.length || !(rc.rende > 0)) { sem.push(l.p.nome); continue; }
    const f = l.sug / rc.rende; for (const i of rc.itens) { const [u, k] = UN_INS[i.un] || ['un', 1], ch = semAcento(i.nome.toLowerCase()) + '|' + u; (tot[ch] = tot[ch] || { nome: i.nome, un: u, qtd: 0 }).qtd += i.qtd * k * f; } }
  const itens = Object.values(tot).sort((a, b) => a.nome.localeCompare(b.nome));
  const fmt = i => i.un === 'un' ? `${Math.ceil(i.qtd)}` : i.qtd < 1 ? `${Math.ceil(i.qtd * 1000 / 5) * 5} ${i.un === 'kg' ? 'g' : 'ml'}` : `${(Math.ceil(i.qtd * 10) / 10).toLocaleString('pt-BR')} ${i.un}`; // pouco: em gramas/ml, arredondado pra cima
  const txt = `Separar pra produção de amanhã (${S.loja?.nome || 'padaria'}):\n` + itens.map(i => `• ${i.nome}: ${fmt(i)}`).join('\n');
  return { txt, html: `<div class="card separar"><div class="forno-top"><b>${ic('producao')} Separar pra amanhã</b><span style="flex:1"></span><button class="bt" id="prRec">Receitas</button>${itens.length ? `<a class="bt" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt)}">${ic('whats')} Mandar</a>` : ''}</div>
    ${itens.length ? `<div class="sep-l">${itens.map(i => `<div class="sep-i"><span>${esc(i.nome)}</span><b class="num">${fmt(i)}</b></div>`).join('')}</div>` : '<p class="suave" style="margin:6px 0 0">Cadastre a receita dos pães (toque em <b>Receitas</b>) e o sistema calcula a farinha e o resto pra produção sugerida de amanhã.</p>'}
    ${sem.length && itens.length ? `<p class="suave" style="margin:8px 0 0;font-size:13px">Sem receita: ${esc(sem.slice(0, 6).join(', '))}${sem.length > 6 ? '…' : ''}</p>` : ''}</div>` };
}

// ---------- 4. Promoção das sobras: no fim do dia o que sobrou sai mais barato (vende mais, joga menos fora) ----------
const promoHoje = p => p?.promo && p.promo.dia === hojeStr() && +p.promo.pct > 0;
const precoHoje = p => promoHoje(p) ? r2(+p.preco_venda * (1 - p.promo.pct / 100)) : +p.preco_venda;
async function promoSobras() {
  const ps = prodPadaria().filter(p => (+p.estoque || 0) > 0 || promoHoje(p)); if (!ps.length) return toast('Nenhum pão ou salgado com estoque agora', 'aviso');
  const m = abrirModal({ titulo: 'Promoção do fim do dia', larg: true,
    corpo: `<p style="margin:0 0 10px">Marque o que sobrou. O desconto vale só hoje e sai sozinho amanhã.</p>
      <div class="seg-pct" id="pcts">${[10, 20, 30, 50].map(v => `<button type="button" class="chip ${v === 30 ? 'ativo' : ''}" data-pct="${v}">${v}%</button>`).join('')}</div>
      <div class="promo-l">${ps.map(p => `<label class="promo-i"><input type="checkbox" class="hr-chave3d" value="${p.id}" ${promoHoje(p) ? 'checked' : ''}><span><b>${esc(p.nome)}</b><small>${fmtEst(+p.estoque || 0, p.unidade)} em estoque · ${brl(p.preco_venda)}</small></span></label>`).join('')}</div>`,
    rodape: `${ps.some(promoHoje) ? '<button class="bt" id="prTira">Tirar promoção</button>' : ''}<span style="flex:1"></span><button class="bt pri" id="prOk">Ligar promoção</button>` });
  let pct = 30;
  $$('[data-pct]', m.el).forEach(b => b.onclick = () => { pct = +b.dataset.pct; $$('[data-pct]', m.el).forEach(x => x.classList.toggle('ativo', x === b)); });
  const salva = async (ids, pc) => { $('#prOk', m.el).disabled = true;
    try { await API.salvarVarios('produtos', ps.map(p => ({ id: p.id, promo: ids.includes(p.id) && pc ? { pct: pc, dia: hojeStr() } : null }))); }
    catch (e) { $('#prOk', m.el).disabled = false; return toast('Não salvou a promoção: ' + (e.message || e), 'erro'); }
    m.fechar(); PG.producao(); return true; };
  $('#prTira', m.el) && ($('#prTira', m.el).onclick = async () => { if (await salva([], 0)) toast('Promoção desligada'); });
  $('#prOk', m.el).onclick = async () => {
    const ids = $$('input[type=checkbox]:checked', m.el).map(i => i.value); if (!ids.length) return toast('Marque pelo menos um produto', 'aviso');
    if (!await salva(ids, pct)) return;
    const nomes = ps.filter(p => ids.includes(p.id)).map(p => `• ${p.nome}: de ${brl(p.preco_venda)} por ${brl(r2(p.preco_venda * (1 - pct / 100)))}`).join('\n');
    const msg = `Fim de tarde na ${S.loja?.nome || 'padaria'}: ${pct}% de desconto até acabar!\n${nomes}`;
    const a = abrirModal({ titulo: 'Promoção ligada', corpo: `<p style="margin:0 0 10px">O caixa já cobra o preço novo. Quer avisar os clientes no status ou no grupo do WhatsApp?</p><div class="enc-i" style="white-space:pre-line">${esc(msg)}</div>`,
      rodape: `<button class="bt" data-pf>Agora não</button><a class="bt pri" data-pf target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Mandar no WhatsApp</a>` });
    $$('[data-pf]', a.el).forEach(b => b.addEventListener('click', () => a.fechar()));
  };
}

// ---------- 5. Contar a gaveta nota por nota (fechar caixa) ----------
const NOTAS = [200, 100, 50, 20, 10, 5, 2, 1, .5, .25, .1, .05];
const gavetaHTML = () => `<details class="gaveta"><summary>${ic('caixa')} Contar nota por nota</summary><div class="gav-l">${NOTAS.map(v => `<label class="gav-i"><span>${v >= 2 ? 'Nota' : 'Moeda'} <b>${brl(v).replace(',00', '')}</b></span><input class="inp num" inputmode="numeric" data-nota="${v}" placeholder="0"></label>`).join('')}</div><p class="gav-tot">Total contado: <b class="num" id="gavTot">${brl(0)}</b></p></details>`;
function ligarGaveta(el, alvo) {
  const ins = $$('[data-nota]', el); if (!ins.length) return;
  const soma = () => { const t = r2(ins.reduce((s, i) => s + (Math.max(0, Math.floor(num(i.value))) || 0) * +i.dataset.nota, 0)); $('#gavTot', el).textContent = brl(t);
    alvo.value = t ? t.toFixed(2).replace('.', ',') : ''; alvo.dispatchEvent(new Event('input', { bubbles: true })); };
  ins.forEach(i => i.addEventListener('input', soma));
}

PG.encomendas = () => {
  const hj = hojeStr(), es = (S.encomendas || []).slice();
  const ativas = es.filter(e => ['aberta', 'pronta'].includes(e.status));
  const deHoje = ativas.filter(e => e.data === hj), atras = ativas.filter(e => e.data < hj);
  let lista = encFiltro === 'proximas' ? ativas : encFiltro === 'hoje' ? deHoje : es.filter(e => ['entregue', 'cancelada'].includes(e.status));
  lista.sort((a, b) => encFiltro === 'feitas' ? String(b.data + b.hora).localeCompare(a.data + a.hora) : String(a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')));
  const aReceber = ativas.reduce((t, e) => t + Math.max(0, (+e.valor || 0) - (+e.sinal || 0)), 0);
  $('#main').innerHTML = `<div class="kpis">
      <div class="kpi"><small>Pra entregar hoje</small><b>${deHoje.length}</b><span>${(n => n + (n === 1 ? ' pronta' : ' prontas'))(deHoje.filter(e => e.status === 'pronta').length)}</span></div>
      <div class="kpi ${atras.length ? 'alerta' : ''}"><small>Atrasadas</small><b class="${atras.length ? 'verm' : ''}">${atras.length}</b><span>passaram do dia</span></div>
      <div class="kpi"><small>Em aberto</small><b>${ativas.length}</b><span>encomendas</span></div>
      <div class="kpi"><small>Falta receber</small><b class="num">${brl(aReceber)}</b><span>já descontado o sinal</span></div></div>
    <div class="barra-ferr"><div class="chips">${[['proximas', 'Próximas'], ['hoje', 'Hoje'], ['feitas', 'Entregues']].map(([k, l]) => `<button class="chip ${encFiltro === k ? 'ativo' : ''}" data-ef="${k}">${l}</button>`).join('')}</div>
      <span style="flex:1"></span><button class="bt pri" id="encNova">${ic('mais')} Nova encomenda</button></div>
    <div class="enc-l">${lista.map(e => { const [st, cor] = ST_ENC[e.status] || ST_ENC.aberta, falta = Math.max(0, (+e.valor || 0) - (+e.sinal || 0)), atr = e.data < hj && ['aberta', 'pronta'].includes(e.status);
      return `<div class="card enc ${atr ? 'atr' : ''}"><div class="enc-h"><div><b>${esc(e.cliente)}</b><small class="suave">${e.data === hj ? 'Hoje' : dataCurta(e.data + 'T12:00')}${e.hora ? ' às ' + esc(e.hora) : ''}${atr ? ' · atrasada' : ''}</small></div><span class="tag ${cor}">${st}</span></div>
        <div class="enc-i">${esc(e.itens).replace(/\n/g, '<br>')}</div>
        <div class="enc-v"><span>Total <b class="num">${brl(e.valor)}</b></span><span>Sinal <b class="num">${brl(e.sinal || 0)}</b></span><span>Falta <b class="num ${falta ? 'amb-tx' : 'bom'}">${brl(falta)}</b></span></div>
        <div class="barra-ferr" style="margin:0">${e.status === 'aberta' ? `<button class="bt" data-ep="${e.id}">${ic('ok')} Pronta</button>` : ''}${['aberta', 'pronta'].includes(e.status) ? `<button class="bt pri" data-ee="${e.id}">Entregar${falta ? ' e receber ' + brl(falta) : ''}</button>` : ''}
          ${e.telefone ? `<a class="bt" target="_blank" rel="noopener" href="https://wa.me/${zapNum(e.telefone)}?text=${encodeURIComponent(e.status === 'pronta' ? `Olá, ${e.cliente.split(' ')[0]}! Sua encomenda da ${S.loja.nome} está pronta${falta ? ` Falta pagar ${brl(falta)}.` : ''}` : `Olá, ${e.cliente.split(' ')[0]}! Aqui é da ${S.loja.nome}, sobre a sua encomenda para ${dataCurta(e.data + 'T12:00')}.`)}">WhatsApp</a>` : ''}
          <button class="bt" data-ed="${e.id}">Editar</button></div></div>`; }).join('') || `<div class="card vazio">${ic('caixa', 'ic-grande')}<b>Nenhuma encomenda aqui</b><span>Toque em Nova encomenda quando um cliente pedir um bolo ou salgados.</span></div>`}</div>`;
  $$('[data-ef]').forEach(b => b.onclick = () => { encFiltro = b.dataset.ef; PG.encomendas(); });
  $('#encNova').onclick = () => editarEncomenda();
  $$('[data-ed]').forEach(b => b.onclick = () => editarEncomenda(es.find(x => x.id === b.dataset.ed)));
  $$('[data-ep]').forEach(b => b.onclick = async () => { await API.salvar('encomendas', { id: b.dataset.ep, status: 'pronta', pronta_em: agoraISO() }); toast('Marcada como pronta'); });
  $$('[data-ee]').forEach(b => b.onclick = async () => {
    const e = es.find(x => x.id === b.dataset.ee), falta = Math.max(0, (+e.valor || 0) - (+e.sinal || 0));
    if (falta && !await confirmar(`Receber ${brl(falta)} de ${esc(e.cliente)} e marcar como entregue?`, 'Entregue')) return;
    await API.salvar('encomendas', { id: e.id, status: 'entregue', entregue_em: agoraISO(), recebido: (+e.sinal || 0) + falta }); toast('Encomenda entregue'); });
};
const zapNum = t => { t = String(t || '').replace(/\D/g, ''); return t.length <= 11 ? '55' + t : t; };
async function editarEncomenda(e) {
  const r = await formulario({ titulo: e ? 'Editar encomenda' : 'Nova encomenda', grade: true, larg: true, ok: 'Salvar encomenda',
    campos: [
      { id: 'cliente', label: 'Cliente', valor: e?.cliente || '', obrig: true, auto: true },
      { id: 'telefone', label: 'WhatsApp', tipo: 'tel', valor: e?.telefone || '' },
      { id: 'data', label: 'Entregar no dia', tipo: 'data', valor: e?.data || hojeStr(), obrig: true },
      { id: 'hora', label: 'Horário', valor: e?.hora || '', ph: 'Ex.: 15:00' },
      { id: 'itens', label: 'O que foi pedido', tipo: 'textarea', valor: e?.itens || '', ph: 'Ex.: Bolo de chocolate 2 kg com morango\n100 salgados (coxinha e esfiha)', obrig: true, full: true },
      { id: 'valor', label: 'Valor total (R$)', tipo: 'dinheiro', valor: e?.valor ?? '', obrig: true },
      { id: 'sinal', label: 'Sinal pago (R$)', tipo: 'dinheiro', valor: e?.sinal ?? '' },
      ...(e ? [{ id: 'status', label: 'Situação', tipo: 'select', valor: e.status, opcoes: Object.entries(ST_ENC).map(([k, [n]]) => [k, n]) }] : []),
    ], validar: v => num(v.valor) <= 0 ? 'Coloque o valor total' : null });
  if (!r) return;
  const sinal = r2(num(r.sinal)), novo = !e;
  await API.salvar('encomendas', { id: e?.id, cliente: r.cliente.trim(), telefone: r.telefone || '', data: r.data, hora: r.hora || '', itens: r.itens.trim(), valor: r2(num(r.valor)), sinal, status: r.status || e?.status || 'aberta', operador_nome: S.op.nome });
  toast(novo ? 'Encomenda anotada' : 'Encomenda salva');
}

PG.caixa = async () => {
  const main = $('#main');
  if (!S.caixa) {
    main.innerHTML = `<div class="card vazio" style="margin-bottom:16px">${ic('caixa', 'ic-grande')}<b>Nenhum caixa aberto neste aparelho</b><span>Abra o caixa para começar a vender.</span><button class="bt pri" id="abrirAgora" style="margin-top:10px">Abrir caixa</button></div><div id="hist"></div>`;
    $('#abrirAgora').onclick = () => ir('vender');
    return historicoCaixas();
  }
  main.innerHTML = '<div class="mais-linhas">Carregando…</div>';
  const c = S.caixa, d = await dadosCaixaCompleto(c.id), r = calcularCaixa(c, d);
  if (S.pagina !== 'caixa') return;
  main.innerHTML = `<div class="pilha">
    <div class="barra-ferr" style="margin:0"><div style="flex:1"><b style="font-size:17px">Caixa aberto por ${esc(c.operador_nome)}</b><div class="suave">desde ${dataHora(c.aberto_em)}</div></div>
      <button class="bt" id="bLoc">${ic('busca')} Localizar venda</button><button class="bt" id="bSang">Sangria (retirada)</button><button class="bt" id="bSup">Suprimento (reforço)</button><button class="bt pri" id="bFech">Fechar caixa</button></div>
    <div class="kpis">
      <button class="kpi destaque" data-kpi="todas"><small>Vendido neste caixa</small><b class="num">${brl(r.total)}</b><span>${r.n} vendas${r.canceladas ? ` · ${r.canceladas} canceladas` : ''}</span></button>
      <button class="kpi" data-kpi="dinheiro"><small>Dinheiro na gaveta (esperado)</small><b class="num">${brl(r.esperado)}</b></button>
      <button class="kpi" data-kpi="pix"><small>Pix</small><b class="num">${brl(r.por.pix + r.rec.pix)}</b></button>
      <button class="kpi" data-kpi="cartao"><small>Cartões</small><b class="num">${brl(r.por.debito + r.por.credito + r.rec.debito + r.rec.credito)}</b><span>débito ${brl(r.por.debito + r.rec.debito)} · crédito ${brl(r.por.credito + r.rec.credito)}</span></button>
      <button class="kpi" data-kpi="fiado"><small>Vendido no fiado</small><b class="num">${brl(r.por.fiado)}</b><span>recebido de fiado: ${brl(soma(Object.values(r.rec), x => x))}</span></button>
    </div>
    <div class="duas">
      <div class="card dinheiro-conta"><h3>Conta do dinheiro</h3>
        <div class="res-l"><span>Troco inicial</span><b class="num">${brl(c.valor_inicial)}</b></div>
        <div class="res-l"><span>Vendas em dinheiro (já tirado o troco)</span><b class="num">+ ${brl(r.dinVendas)}</b></div>
        <div class="res-l"><span>Fiado recebido em dinheiro</span><b class="num">+ ${brl(r.rec.dinheiro)}</b></div>
        <div class="res-l"><span>Suprimentos</span><b class="num">+ ${brl(r.sup)}</b></div>
        <div class="res-l"><span>Sangrias</span><b class="num">− ${brl(r.sang)}</b></div>
        <div class="res-l tot"><span>Deve ter na gaveta</span><b class="num">${brl(r.esperado)}</b></div></div>
      <div class="card"><h3>Sangrias e suprimentos</h3>${d.movs.length ? d.movs.map(x => `<div class="res-l" style="padding:4px 0"><span>${hora(x.criado_em)} · ${x.tipo === 'sangria' ? 'Sangria' : 'Suprimento'}${x.motivo ? ` · ${esc(x.motivo)}` : ''}</span><b class="num">${x.tipo === 'sangria' ? '−' : '+'} ${brl(x.valor)}</b></div>`).join('') : '<p class="suave">Nenhuma ainda.</p>'}</div>
    </div>
    <div><h3 style="font-size:16px;margin-bottom:10px">Vendas deste caixa</h3>${tabelaVendas(d.vendas)}</div>
    ${ehDono() ? '<div id="hist"></div>' : ''}</div>`;
  ligarTabelaVendas(d.vendas); ligarKpis(k => { const rf = k === 'cartao' ? r.rec.debito + r.rec.credito : r.rec[k] || 0; numVendas(k, d.vendas, k === 'dinheiro' ? 'O troco inicial, os reforços, as retiradas e o fiado recebido estão em Conta do dinheiro.' : k !== 'fiado' && rf > 0 ? `Mais ${brl(rf)} de fiado recebido.` : ''); });
  $('#bLoc').onclick = localizarVenda;
  $('#bSang').onclick = () => movimentoCaixa('sangria');
  $('#bSup').onclick = () => movimentoCaixa('suprimento');
  $('#bFech').onclick = () => fecharCaixa(c, r);
  if (ehDono()) historicoCaixas();
  rolaCaixa(c.id);
};
// número do caixa que mudou desde a última vez: rola depois que a janela fecha
const VCX = {};
function rolaCaixa(id) {
  const es = $$('#main .kpi b'), agora = es.map(e => e.textContent), antes = VCX[id]; VCX[id] = agora;
  if (!antes || !GS) return;
  const vai = () => { if (pilha.length) return setTimeout(vai, 250); es.forEach((e, i) => { if (e.isConnected && antes[i] !== agora[i]) GS.rola(e, antes[i]); }); };
  setTimeout(vai, 200);
}
function tabelaVendas(vs) {
  if (!vs.length) return '<div class="card vazio"><span>Nenhuma venda ainda.</span></div>';
  return `<div class="tabela"><div class="tl tl-vnd cab"><span>Hora</span><span>Itens</span><span>Pagamento</span><span class="dir">Total</span><span></span></div>
    ${vs.slice(0, 200).map(v => `<div class="tl tl-vnd clic" data-v="${v.id}" style="${v.status === 'cancelada' ? 'opacity:.55' : ''}">
      <span class="t2 num">${hora(v.criado_em)}</span>
      <div style="min-width:0"><div class="t1" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(v.itens.map(i => i.nome).join(', '))}</div><div class="t2">${v.itens.length} ${v.itens.length === 1 ? 'item' : 'itens'}${numVenda(v) ? ' · nº ' + numVenda(v) : ''} · ${esc(v.operador_nome || '')}${v.cliente_nome ? ` · ${esc(v.cliente_nome)}` : ''}</div></div>
      <span class="t2 so-pc">${v.pagamentos.map(p => NOME_FORMA[p.forma]).join(' + ')}</span>
      <b class="dir num">${v.status === 'cancelada' ? '<span class="tag verm">Cancelada</span>' : brl(v.total)}</b><span class="so-pc dir t2">ver</span></div>`).join('')}</div>`;
}
function ligarTabelaVendas(vs) { $$('[data-v]').forEach(el => el.onclick = () => verVenda(vs.find(v => v.id === el.dataset.v))); }
/* Localizar venda (modelo: painel do Belo): período, número, cliente, produto, forma e só canceladas.
   No caixa mostra até 7 dias e sem o total vendido, que é número do dono. */
async function localizarVenda() {
  if (pilha.length) return;
  if (pdvAtivo() && !await autorizarDono('Localizar uma venda')) return;
  const dono = ehDono(), dia0 = n => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n); return d; }; let vs = [], vez = 0;
  const m = abrirModal({ titulo: 'Localizar venda', larg: true, corpo: `<div class="lv-f"><input id="lvT" class="inp" type="search" placeholder="Número, cliente, produto ou código" autocomplete="off" autofocus aria-label="O que procurar">
      <select id="lvP" class="inp" aria-label="Período"><option value="0">Hoje</option><option value="6" selected>Últimos 7 dias</option>${dono ? '<option value="29">Últimos 30 dias</option><option value="89">Últimos 90 dias</option><option value="d">Escolher o dia</option>' : ''}</select>
      <select id="lvF" class="inp" aria-label="Forma de pagamento"><option value="">Todas as formas</option>${['dinheiro', 'pix', 'debito', 'credito', 'fiado'].map(f => `<option value="${f}">${NOME_FORMA[f]}</option>`).join('')}</select>
      <input id="lvD" class="inp" type="date" value="${ymd(new Date())}" max="${ymd(new Date())}" hidden aria-label="Dia">
      <label class="chk lv-c"><input type="checkbox" id="lvC"> <span>Só canceladas</span></label></div><div id="lvR" aria-live="polite"></div>` });
  const q = s => $(s, m.el), res = q('#lvR');
  const pinta = () => {
    const t = semAcento(q('#lvT').value.trim()), ps = t.split(/\s+/).filter(Boolean), nro = t.match(/^(?:(\d+)-)?0*(\d+)$/), f = q('#lvF').value, c = q('#lvC').checked;
    const l = vs.filter(v => (!f || v.pagamentos.some(p => p.forma === f)) && (!c || v.status === 'cancelada') && (!t || (nro && +v.numero === +nro[2] && (!nro[1] || +v.serie === +nro[1])) || v.id.slice(0, 6).toLowerCase() === t
      || (/^\d+$/.test(t) ? v.itens.some(i => { const c = String(i.codigo || S.produtos.find(p => p.id === i.produto_id)?.codigo || ''); return c === t || (t.length > 5 && c.startsWith(t)); }) : (a => ps.every(p => a.includes(p)))(semAcento([v.cliente_nome, v.operador_nome, ...v.itens.map(i => i.nome + ' ' + (i.codigo || S.produtos.find(p => p.id === i.produto_id)?.codigo || ''))].join(' '))))));
    const ok = l.filter(v => v.status !== 'cancelada');
    res.innerHTML = l.length ? `<p class="suave lv-n">${l.length} ${l.length === 1 ? 'venda' : 'vendas'}${dono && !c ? ` · ${brl(soma(ok, v => +v.total))}` : ''}${l.length > 200 ? ' · mostrando as 200 mais novas' : ''}</p>${lvTabela(l)}` : `<div class="vazio lv-v">${ic('busca', 'ic-grande')}<b>Nenhuma venda encontrada</b><span>${vs.length ? 'Mude o que está procurando ou a forma de pagamento.' : 'Não houve venda nesse período.'}</span></div>`;
    $$('[data-v]', res).forEach(e => e.onclick = () => verVenda(vs.find(v => v.id === e.dataset.v), pinta));
  };
  const busca = async () => {
    const p = q('#lvP').value, n = ++vez; q('#lvD').hidden = p !== 'd'; let a, b = new Date(); b.setHours(24, 0, 0, 0);
    if (p === 'd') { if (!q('#lvD').value) return; a = new Date(q('#lvD').value + 'T00:00:00'); b = new Date(a); b.setDate(b.getDate() + 1); } else a = dia0(+p);
    res.innerHTML = '<div class="vazio lv-v"><span>Procurando…</span></div>';
    try { const r = await API.vendasPeriodo(a.toISOString(), b.toISOString()); if (n !== vez) return; vs = r.sort((x, y) => String(y.criado_em).localeCompare(String(x.criado_em))); pinta(); }
    catch (e) { if (n !== vez) return; console.error(e); res.innerHTML = '<div class="vazio lv-v"><b>Não consegui carregar as vendas</b><span>Confira a internet e tente de novo.</span><button class="bt" id="lvDeNovo">Tentar de novo</button></div>'; q('#lvDeNovo').onclick = busca; }
  };
  q('#lvP').onchange = busca; q('#lvD').onchange = busca; q('#lvT').oninput = pinta; q('#lvF').onchange = pinta; q('#lvC').onchange = pinta;
  busca();
}
const lvTabela = l => { let dia = ''; return `<div class="tabela">${l.slice(0, 200).map(v => { const d = ymd(new Date(v.criado_em)), cab = d !== dia ? `<div class="lv-dia">${d === ymd(new Date()) ? 'Hoje' : new Date(v.criado_em).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' })}</div>` : ''; dia = d;
  return `${cab}<button type="button" class="tl clic lv-l" data-v="${v.id}"><span class="num">${hora(v.criado_em)}</span><span class="lv-i"><b>${esc(v.itens.map(i => i.nome).join(', '))}</b><small>${[numVenda(v) && 'nº ' + numVenda(v), v.pagamentos.map(p => NOME_FORMA[p.forma]).join(' + '), v.cliente_nome].filter(Boolean).map(esc).join(' · ')}</small></span>${v.status === 'cancelada' ? '<span class="tag verm">Cancelada</span>' : `<b class="num">${brl(v.total)}</b>`}</button>`; }).join('')}</div>`; };
addEventListener('online', () => { if (S.loja) prepararSerie(); });
// ---- "Ir para" (Ctrl+K, kit/irpara): telas e ações que a pessoa pode usar agora ----
function itensIrPara() {
  const T = { ...Object.fromEntries(PAGINAS.map(p => [p.id, p.tecla])) }, telas = PAGINAS.filter(p => (!p.dono || ehDono()) && (!p.padaria || ehPadaria()) && (!p.mod || modOn(p.mod))).map(p => ({ g: 'Telas', t: p.titulo, p: p.nome, ic: ic(p.id), tk: T[p.id], f: () => ir(p.id) }));
  const A = (t, p, i, f, tk) => ({ g: 'Ações', t, p, ic: ic(i), f, tk }), pdv = a => () => { ir('vender'); acaoPdv(a); };
  return [A('Localizar venda', 'procurar venda numero cancelar reimprimir cupom', 'busca', localizarVenda, 'Ctrl F'), A('Consultar preço', 'quanto custa valor', 'busca', pdv('preco'), 'F6'), A('Último cupom', 'reimprimir imprimir', 'imprimir', pdv('reimprimir'), 'F9'),
    A('Chegou mercadoria', 'entrada estoque repor nota', 'entrada', GA.atChegou, 'F10'), ...(ehDono() ? [A('Novo produto', 'cadastrar item preco', 'mais', GA.atNovoProd), A('Produtos acabando', 'estoque baixo repor falta', 'alerta', GA.atAcabando)] : []),
    ...(modOn('fiado') ? [A('Novo cliente do fiado', 'cadastrar caderneta', 'mais', GA.atNovoCli), A('Quem está devendo', 'fiado cobrar receber', 'fiado', GA.atDevendo)] : []),
    ...(S.caixa ? [A('Sangria', 'retirar dinheiro gaveta', 'caixa', GA.atSangria)] : []), ...(balcao() && travado() ? [A('Modo administrador', 'senha dono ajustes relatorios', 'cadeado', entrarAdmin)] : []), ...telas];
}
const podeIrPara = () => !!(S.op && S._montado && !pilha.length && !pdvAtivo() && S.tour == null);
window.HRIrPara?.liga(itensIrPara, { pode: podeIrPara });
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'f' && S.op && S._montado && !pilha.length && !window.HRIrPara?.aberto()) { e.preventDefault(); localizarVenda(); } });
// Todo número do resumo abre a lista do que ele soma (PADRAO-LOJA-HR, regra 10)
const ligarKpis = f => $$('#main [data-kpi]').forEach(b => b.onclick = () => f(b.dataset.kpi));
function numVendas(k, vs, nota = '') {
  vs = [...vs].sort((a, b) => String(b.criado_em).localeCompare(String(a.criado_em)));
  const ok = vs.filter(v => v.status !== 'cancelada'), F = { pix: ['pix'], dinheiro: ['dinheiro'], cartao: ['debito', 'credito'], fiado: ['fiado'], debito: ['debito'], credito: ['credito'] }[k];
  const T = { todas: 'Vendas', maior: 'Vendas, da maior para a menor', desc: 'Vendas com desconto', pix: 'Vendas no Pix', dinheiro: 'Vendas em dinheiro', cartao: 'Vendas no cartão', fiado: 'Vendas no fiado', debito: 'Vendas no débito', credito: 'Vendas no crédito' }[k];
  const l = F ? ok.filter(v => v.pagamentos.some(p => F.includes(p.forma))) : k === 'desc' ? ok.filter(v => +v.desconto > 0) : k === 'maior' ? [...ok].sort((a, b) => b.total - a.total) : vs;
  const val = v => F ? soma(v.pagamentos.filter(p => F.includes(p.forma)), p => +p.valor) - (k === 'dinheiro' ? +v.troco || 0 : 0) : k === 'desc' ? +v.desconto : v.status === 'cancelada' ? 0 : +v.total, tot = r2(soma(l, val));
  const m = abrirModal({ titulo: T, larg: true, corpo: `${nota ? `<p class="suave" style="margin:0 0 10px">${nota}</p>` : ''}${l.length ? `<div class="res" style="margin-bottom:12px"><div class="res-l tot"><span>${k === 'maior' ? 'Média por venda' : k === 'desc' ? 'Total de desconto' : `${l.length} ${l.length === 1 ? 'venda' : 'vendas'}`}</span><b class="num">${brl(k === 'maior' ? tot / l.length : tot)}</b></div></div>` : ''}${tabelaVendas(l)}${l.length > 200 ? `<div class="mais-linhas">Mostrando 200 de ${l.length}.</div>` : ''}` });
  $$('[data-v]', m.el).forEach(el => el.onclick = () => verVenda(vs.find(v => v.id === el.dataset.v)));
}
const listaNum = (t, ls, tot, vazio) => abrirModal({ titulo: t, larg: true, corpo: ls.length ? `<div class="tabela">${ls.map(([a, b, v]) => `<div class="tl" style="grid-template-columns:1fr auto"><div><div class="t1">${esc(a)}</div>${b ? `<div class="t2">${esc(b)}</div>` : ''}</div><b class="num">${v}</b></div>`).join('')}</div>${tot ? `<div class="res" style="margin-top:12px"><div class="res-l tot"><span>${tot[0]}</span><b class="num">${tot[1]}</b></div></div>` : ''}` : `<div class="card vazio"><span>${vazio}</span></div>` });
function verVenda(v, aoCancelar) {
  const m = abrirModal({
    titulo: `Venda ${numVenda(v) ? numVenda(v) + ' · ' : 'das '}${ymd(new Date(v.criado_em)) === ymd(new Date()) ? '' : new Date(v.criado_em).toLocaleDateString('pt-BR') + ' '}${hora(v.criado_em)}`,
    corpo: `<div class="tabela" style="margin-bottom:12px">${v.itens.map(i => `<div class="tl" style="grid-template-columns:1fr auto"><div><div class="t1">${esc(i.nome)}</div><div class="t2">${fmtQtd(i.qtd, i.unidade)} × ${brl(i.preco)}</div></div><b class="num">${brl(i.total)}</b></div>`).join('')}</div>
      <div class="res">${+v.desconto ? `<div class="res-l"><span>Desconto</span><b class="num">− ${brl(v.desconto)}</b></div>` : ''}<div class="res-l tot"><span>Total</span><b class="num">${brl(v.total)}</b></div>
      ${v.pagamentos.map(p => `<div class="res-l"><span>${NOME_FORMA[p.forma]}</span><span class="num">${brl(p.valor)}</span></div>`).join('')}${+v.troco ? `<div class="res-l"><span>Troco</span><span class="num">${brl(v.troco)}</span></div>` : ''}
      ${v.cliente_nome ? `<div class="res-l"><span>Cliente</span><span>${esc(v.cliente_nome)}</span></div>` : ''}<div class="res-l"><span>Operador</span><span>${esc(v.operador_nome || '')}</span></div>
      ${v.status === 'cancelada' ? `<div class="res-falta falta">Cancelada${v.cancelada_por ? ` por ${esc(v.cancelada_por)}` : ''}</div>` : ''}</div>`,
    rodape: `${v.status !== 'cancelada' ? '<button class="bt perigo" data-can>Cancelar venda</button>' : ''}<button class="bt" data-imp>${ic('imprimir')} Imprimir cupom</button>`,
  });
  $('[data-imp]', m.el).onclick = () => imprimir(cupomHTML(v));
  $('[data-can]', m.el)?.addEventListener('click', async () => {
    if (!await autorizarDono('Cancelar uma venda já concluída')) return;
    if (!await confirmar(`Cancelar esta venda de ${brl(v.total)}? Os produtos voltam para o estoque${v.cliente_nome ? ' e o fiado é estornado' : ''}.`, 'Cancelar venda', true)) return;
    try { await comFila('cancelarVenda', { id: v.id, operador: S.op.nome }); } catch (e) { return toast('Erro: ' + (e.message || e), 'erro'); }
    v.status = 'cancelada'; guardarCache(); m.fechar(); toast('Venda cancelada'); if (aoCancelar) aoCancelar(); PG[S.pagina]();
  });
}
async function movimentoCaixa(tipo) {
  const r = await formulario({
    titulo: tipo === 'sangria' ? 'Sangria: tirar dinheiro do caixa' : 'Suprimento: colocar dinheiro no caixa', ok: 'Lançar',
    campos: [{ id: 'valor', label: 'Valor (R$)', tipo: 'dinheiro', grande: true, auto: true }, { id: 'motivo', label: 'Motivo', ph: tipo === 'sangria' ? 'Ex.: pagamento do fornecedor, depósito' : 'Ex.: mais troco' }],
    validar: v => num(v.valor) <= 0 ? 'Informe o valor' : null,
  });
  if (!r) return;
  if (tipo === 'sangria' && !await autorizarDono('Retirar dinheiro do caixa')) return;
  const mv = { id: uid(), loja_id: S.loja.id, caixa_id: S.caixa.id, tipo, valor: r2(num(r.valor)), motivo: r.motivo || null, operador_nome: S.op.nome, criado_em: agoraISO() };
  try { await comFila('movCaixa', mv); } catch (e) { return toast('Erro: ' + (e.message || e), 'erro'); }
  toast(tipo === 'sangria' ? 'Sangria lançada' : 'Suprimento lançado');
  imprimir(`${cabecalhoCupom()}<div class="cp-c"><b>${tipo.toUpperCase()}</b></div><div>${dataHora(mv.criado_em)}</div><div class="cp-l cp-tot"><span>Valor</span><span>${brl(mv.valor)}</span></div>${mv.motivo ? `<div>Motivo: ${esc(mv.motivo)}</div>` : ''}<div>Operador: ${esc(S.op.nome)}</div><div class="cp-ass">Assinatura</div>`);
  PG.caixa();
}
async function fecharCaixa(c, r) {
  const esp = esperaLer().length; if (esp && !await confirmar(`Ainda tem <b>${esp} ${esp === 1 ? 'venda' : 'vendas'} em espera</b>. Se fechar o caixa agora, elas continuam guardadas neste computador. Fechar mesmo assim?`, 'Fechar mesmo assim')) return;
  const f = await formulario({
    titulo: 'Fechar caixa', ok: 'Fechar caixa', arrasta: 'Arraste para fechar o caixa',
    campos: [
      { tipo: 'html', id: 'h', html: `<p style="margin:0 0 12px">Conte o dinheiro da gaveta e digite abaixo. O sistema compara com o esperado.</p>${gavetaHTML()}` },
      { id: 'contado', label: 'Dinheiro contado na gaveta (R$)', tipo: 'dinheiro', grande: true, auto: true, ajuda: ' ' },
      { id: 'obs', label: 'Observação (opcional)' },
    ],
    montar: el => {
      const i = $('#f_contado', el), aj = $('#aj_contado', el); ligarGaveta(el, i);
      i.addEventListener('input', () => { if (!i.value.trim()) { aj.textContent = ' '; return; } const dif = r2(num(i.value) - r.esperado); aj.innerHTML = dif === 0 ? '<b class="verde-tx">Bateu certinho!</b>' : dif > 0 ? `<b class="verde-tx">Sobrando ${brl(dif)}</b>` : `<b class="verm">Faltando ${brl(-dif)}</b>`; });
    },
    validar: v => v.contado === '' ? 'Informe o valor contado' : null,
  });
  if (!f) return;
  if (!ehDono() && !await autorizarDono('Fechar o caixa')) return;
  const contado = r2(num(f.contado));
  const fech = { id: c.id, fechado_em: agoraISO(), fechado_por: S.op.nome, esperado_dinheiro: r.esperado, valor_contado: contado, obs: f.obs || null, resumo: { ...r }, status: 'fechado' };
  try { await comFila('fecharCaixa', fech); } catch (e) { return toast('Erro: ' + (e.message || e), 'erro'); }
  imprimir(relatorioFechamentoHTML({ ...c, ...fech }, r));
  lembrarCaixa(null); S.caixasAbertos = S.caixasAbertos.filter(x => x.id !== c.id);
  toast('Caixa fechado'); PG.caixa();
}
function relatorioFechamentoHTML(c, r) {
  const dif = r2(c.valor_contado - c.esperado_dinheiro);
  const l = (a, b) => `<div class="cp-l"><span>${a}</span><span>${b}</span></div>`;
  return `${cabecalhoCupom()}<div class="cp-c"><b>FECHAMENTO DE CAIXA</b></div>${l('Abertura', dataHora(c.aberto_em))}${l('Fechamento', dataHora(c.fechado_em))}<div>Operador: ${esc(c.operador_nome)}</div><div class="cp-sep"></div>
  ${l('Vendas', r.n)}${r.canceladas ? l('Canceladas', r.canceladas) : ''}${l('<b>Total vendido</b>', '<b>' + fmtN(r.total) + '</b>')}<div class="cp-sep"></div>
  ${l('Dinheiro (líquido)', fmtN(r.dinVendas))}${l('Pix', fmtN(r.por.pix))}${l('Débito', fmtN(r.por.debito))}${l('Crédito', fmtN(r.por.credito))}${l('Fiado', fmtN(r.por.fiado))}<div class="cp-sep"></div>
  <div>Recebido de fiado</div>${l('Dinheiro', fmtN(r.rec.dinheiro))}${l('Pix/cartão', fmtN(r.rec.pix + r.rec.debito + r.rec.credito))}<div class="cp-sep"></div>
  ${l('Troco inicial', fmtN(c.valor_inicial))}${l('Suprimentos', fmtN(r.sup))}${l('Sangrias', '-' + fmtN(r.sang))}${l('<b>Esperado</b>', '<b>' + fmtN(c.esperado_dinheiro) + '</b>')}${l('<b>Contado</b>', '<b>' + fmtN(c.valor_contado) + '</b>')}
  ${l('<b>Diferença</b>', '<b>' + (dif > 0 ? '+' : '') + fmtN(dif) + '</b>')}${c.obs ? `<div>Obs.: ${esc(c.obs)}</div>` : ''}<div class="cp-ass">Assinatura do operador</div><div class="cp-c cp-mini">Sistema HR Smart</div>`;
}
async function historicoCaixas() {
  const el = $('#hist'); if (!el || !ehDono()) return;
  let hs = [];
  try { hs = await API.caixasHist(); } catch (e) { if (!ehRede(e)) toast(e.message, 'erro'); }
  if (!$('#hist')) return;
  el.innerHTML = `<h3 style="font-size:16px;margin:4px 0 10px">Caixas fechados</h3>${hs.length ? `<div class="tabela"><div class="tl tl-cxf cab"><span>Abertura</span><span>Operador</span><span class="dir">Vendido</span><span class="dir">Diferença</span></div>
    ${hs.map(h => { const dif = r2((+h.valor_contado || 0) - (+h.esperado_dinheiro || 0)); return `<div class="tl tl-cxf clic" data-h="${h.id}"><span class="num">${dataHora(h.aberto_em)}</span><span>${esc(h.operador_nome)}</span><b class="dir num">${brl(h.resumo?.total)}</b><b data-l="Diferença" class="dir num ${dif < 0 ? 'verm' : dif > 0 ? 'bom' : 'suave'}">${dif > 0 ? '+' : ''}${brl(dif)}</b></div>`; }).join('')}</div>` : '<div class="card vazio"><span>Nenhum caixa fechado ainda.</span></div>'}`;
  $$('[data-h]', el).forEach(r => r.onclick = () => { const h = hs.find(x => x.id === r.dataset.h); if (h.resumo) imprimir(relatorioFechamentoHTML(h, h.resumo)); });
}

/* =====================================================================
   RELATÓRIOS (só dono)
   ===================================================================== */
const relFiltro = { p: 'hoje', ini: hojeStr(), fim: hojeStr() };
function intervalo() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const add = (x, n) => { const y = new Date(x); y.setDate(y.getDate() + n); return y; };
  switch (relFiltro.p) {
    case 'hoje': return [d, add(d, 1)];
    case 'ontem': return [add(d, -1), d];
    case '7': return [add(d, -6), add(d, 1)];
    case '30': return [add(d, -29), add(d, 1)];
    case 'mes': return [new Date(d.getFullYear(), d.getMonth(), 1), add(d, 1)];
    default: return [new Date(relFiltro.ini + 'T00:00:00'), add(new Date(relFiltro.fim + 'T00:00:00'), 1)];
  }
}
PG.relatorios = async () => {
  const main = $('#main');
  main.innerHTML = `<div class="barra-ferr"><div class="chips">${[['hoje', 'Hoje'], ['ontem', 'Ontem'], ['7', '7 dias'], ['30', '30 dias'], ['mes', 'Este mês'], ['per', 'Escolher datas']].map(([k, l]) => `<button class="chip ${relFiltro.p === k ? 'ativo' : ''}" data-p="${k}">${l}</button>`).join('')}</div>
    ${relFiltro.p === 'per' ? `<input type="date" class="inp" id="rIni" value="${relFiltro.ini}" style="width:auto"><input type="date" class="inp" id="rFim" value="${relFiltro.fim}" style="width:auto">` : ''}
    <span style="flex:1"></span><button class="bt" id="rCsv">Baixar planilha</button></div><div id="rel"><div class="mais-linhas">Carregando…</div></div>`;
  $$('[data-p]').forEach(b => b.onclick = () => { relFiltro.p = b.dataset.p; PG.relatorios(); });
  ['#rIni', '#rFim'].forEach(s => $(s)?.addEventListener('change', () => { relFiltro.ini = $('#rIni').value; relFiltro.fim = $('#rFim').value; PG.relatorios(); }));
  const [ini, fim] = intervalo();
  let vs;
  try { vs = await API.vendasPeriodo(ini.toISOString(), fim.toISOString()); }
  catch (e) { $('#rel').innerHTML = `<div class="card vazio"><b>Não foi possível carregar</b><span>${ehRede(e) ? 'Sem internet no momento.' : esc(e.message)}</span></div>`; return; }
  if (S.pagina !== 'relatorios') return;
  const extra = daFila('registrarVenda', v => v.criado_em >= ini.toISOString() && v.criado_em < fim.toISOString());
  const ids = new Set(vs.map(v => v.id)); vs = [...vs, ...extra.filter(v => !ids.has(v.id))];
  const ok = vs.filter(v => v.status !== 'cancelada');
  $('#rCsv').onclick = () => baixarCSV(`vendas_${ymd(ini)}_a_${ymd(new Date(fim - 1))}.csv`,
    [['Data', 'Hora', 'Operador', 'Cliente', 'Itens', 'Subtotal', 'Desconto', 'Total', 'Pagamentos', 'Situação'],
    ...vs.map(v => [new Date(v.criado_em).toLocaleDateString('pt-BR'), hora(v.criado_em), v.operador_nome, v.cliente_nome || '', v.itens.map(i => `${fmtN(i.qtd, i.unidade === 'kg' ? 3 : 0)} ${i.nome}`).join(' | '), fmtN(v.subtotal), fmtN(v.desconto), fmtN(v.total), v.pagamentos.map(p => `${NOME_FORMA[p.forma]} ${fmtN(p.valor)}`).join(' + '), v.status === 'cancelada' ? 'Cancelada' : 'OK'])]);

  let gastos = [];
  try { gastos = (await DB.query('despesas', { campo: 'data', de: ymd(ini), ate: ymd(fim) })).filter(g => !g.apagado); } catch (e) { console.warn('gastos', e); }
  const gastoTotal = r2(soma(gastos.filter(g => g.categoria !== 'Compra de mercadoria'), g => g.valor));
  const fat = r2(soma(ok, v => v.total));
  const custo = r2(soma(ok, v => soma(v.itens, i => (+i.custo || 0) * i.qtd)));
  const desc = r2(soma(ok, v => v.desconto));
  const lucro = r2(fat - custo);
  const semCusto = ok.some(v => v.itens.some(i => !+i.custo));
  const por = { dinheiro: 0, pix: 0, debito: 0, credito: 0, fiado: 0 };
  for (const v of ok) { for (const p of v.pagamentos) por[p.forma] += +p.valor; por.dinheiro -= +v.troco || 0; }
  const maxF = Math.max(1, ...Object.values(por));
  const top = new Map();
  for (const v of ok) for (const i of v.itens) {
    const k = (i.produto_id || 'av:' + i.nome) + '|' + (i.unidade || 'un'); const t = top.get(k) || { nome: i.nome, unidade: i.unidade, qtd: 0, valor: 0, lucro: 0 };
    t.qtd += i.qtd; t.valor += i.total; t.lucro += i.total - (+i.custo || 0) * i.qtd; top.set(k, t);
  }
  const todosP = [...top.values()].sort((a, b) => b.valor - a.valor), tops = todosP.slice(0, 15);
  const dias = Math.round((fim - ini) / 864e5);
  let colunas;
  if (dias <= 1) {
    const h = Array(24).fill(0); for (const v of ok) h[new Date(v.criado_em).getHours()] += +v.total;
    const a = Math.max(6, h.findIndex(x => x > 0) === -1 ? 6 : h.findIndex(x => x > 0)), b = Math.min(22, Math.max(20, 23 - [...h].reverse().findIndex(x => x > 0)));
    colunas = h.slice(a, b + 1).map((x, i) => [String(a + i).padStart(2, '0') + 'h', x]);
  } else {
    colunas = []; for (let i = 0; i < dias; i++) { const d0 = new Date(ini); d0.setDate(d0.getDate() + i); colunas.push([d0, 0]); }
    for (const v of ok) { const i = Math.floor((new Date(v.criado_em) - ini) / 864e5); if (colunas[i]) colunas[i][1] += +v.total; }
    colunas = colunas.map(([d0, x]) => [dias > 10 ? String(d0.getDate()) : d0.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }), x]);
  }
  const maxC = Math.max(1, ...colunas.map(c => c[1]));
  const baixos = S.produtos.filter(p => { const s = situacaoProd(p); return s.baixo || s.semEst; }).sort((a, b) => a.estoque - b.estoque).slice(0, 12);
  const vencem = S.produtos.filter(p => situacaoProd(p).vence).sort((a, b) => a.validade.localeCompare(b.validade)).slice(0, 12);
  const receber = soma(S.clientes, c => Math.max(0, c.saldo));
  $('#rel').innerHTML = `<div class="pilha">
    <div class="kpis">
      <button class="kpi destaque" data-kpi="todas"><small>Faturamento</small><b class="num">${brl(fat)}</b><span>${ok.length} vendas${vs.length - ok.length ? ` · ${vs.length - ok.length} canceladas` : ''}</span></button>
      <button class="kpi" data-kpi="lucro"><small>Lucro bruto</small><b class="num bom">${brl(lucro)}</b><span>margem ${fat ? fmtN(lucro / fat * 100, 1) : '0'}%${semCusto ? ' · há itens sem custo' : ''}</span></button>
      <button class="kpi" data-kpi="maior"><small>Ticket médio</small><b class="num">${brl(ok.length ? fat / ok.length : 0)}</b><span>por venda</span></button>
      <button class="kpi" data-kpi="gastos"><small>Gastos do período</small><b class="num">${brl(gastoTotal)}</b><span>${gastos.length} lançamentos · sem compras de mercadoria</span></button>
      <button class="kpi" data-kpi="liq"><small>Lucro líquido</small><b class="num ${lucro - gastoTotal < 0 ? 'verm' : 'bom'}">${brl(lucro - gastoTotal)}</b><span>lucro bruto menos gastos</span></button>
      <button class="kpi" data-kpi="desc"><small>Descontos dados</small><b class="num">${brl(desc)}</b></button>
      <button class="kpi" data-kpi="fiadoHoje"><small>Fiado a receber (hoje)</small><b class="num verm">${brl(receber)}</b><span>${S.clientes.filter(c => c.saldo > 0).length} clientes</span></button>
    </div>
    <div class="duas">
      <div class="card"><h3>${dias <= 1 ? 'Vendas por hora' : 'Vendas por dia'}</h3><div class="colunas">${colunas.map(([l, x]) => `<div class="cl" title="${l}: ${brl(x)}"><i style="height:${x / maxC * 100}%"></i><span>${l}</span></div>`).join('')}</div></div>
      <div class="card barras"><h3>Formas de pagamento</h3>${Object.entries(por).map(([f, x]) => `<div class="br" role="button" tabindex="0" data-kpi="${f}" style="cursor:pointer"><span>${{ dinheiro: 'Dinheiro', pix: 'Pix', debito: 'Débito', credito: 'Crédito', fiado: 'Fiado' }[f]}</span><div class="trilho"><i style="width:${Math.max(0, x) / maxF * 100}%"></i></div><b class="dir num">${brl(x)}</b></div>`).join('')}
        <p class="suave" style="font-size:12px;margin:6px 0 0">Dinheiro já descontado o troco.</p></div>
    </div>
    <div class="card"><h3>Mais vendidos</h3>${tops.length ? `<div class="tabela" style="box-shadow:none"><div class="tl tl-top cab"><span>#</span><span>Produto</span><span class="dir">Qtd</span><span class="dir">Vendido</span><span class="dir">Lucro</span></div>
      ${tops.map((t, i) => `<div class="tl tl-top"><span class="suave">${i + 1}</span><span class="t1">${esc(t.nome)}</span><span class="dir num">${fmtQtd(r3(t.qtd), t.unidade)}</span><b class="dir num">${brl(t.valor)}</b><span data-l="Lucro" class="dir num bom">${brl(t.lucro)}</span></div>`).join('')}</div>` : '<p class="suave">Sem vendas no período.</p>'}</div>
    ${(() => { const cs = ok.flatMap(v => (v.correcoes || []).map(c => ({ ...c, n: v.id.slice(0, 6).toUpperCase() }))); return cs.length ? `<div class="card"><h3>Itens tirados ou diminuídos no caixa <small class="suave">${cs.length} · ${brl(cs.reduce((t, c) => t + (+c.valor || 0), 0))}</small></h3><p class="suave" style="margin:0 0 8px;font-size:13px">Correções feitas antes de fechar a venda. Normal quando é erro de digitação; fique de olho se for muito.</p>${cs.slice(0, 40).map(c => `<div class="res-l" style="padding:5px 0;border-bottom:1px solid var(--linha)"><span>${dataHora(c.em)} · <b>${esc(c.nome)}</b> ${fmtQtd(c.de, c.unidade)} → ${c.para ? fmtQtd(c.para, c.unidade) : 'tirado'} <small class="suave">· ${esc(c.por)} · venda ${c.n}</small></span><b class="num">${brl(c.valor)}</b></div>`).join('')}</div>` : ''; })()}
    <div class="duas">
      <div class="card"><h3>Repor estoque <button class="link" data-kpi="repor">ver todos</button></h3>${baixos.length ? baixos.map(p => `<div class="res-l" style="padding:5px 0;border-bottom:1px solid var(--linha)"><span>${esc(p.nome)}</span><span class="tag ${+p.estoque <= 0 ? 'verm' : 'amb'}">${fmtEst(p.estoque, p.unidade)}${+p.estoque_min ? ` / mín. ${fmtEst(p.estoque_min, p.unidade)}` : ''}</span></div>`).join('') : '<p class="suave">Tudo abastecido.</p>'}</div>
      <div class="card"><h3>Vencendo em até ${cfg().validadeDias} dias <button class="link" data-kpi="vence">ver todos</button></h3>${vencem.length ? vencem.map(p => { const dv = diasAte(p.validade); return `<div class="res-l" style="padding:5px 0;border-bottom:1px solid var(--linha)"><span>${esc(p.nome)}</span><span class="tag ${dv < 0 ? 'verm' : 'amb'}">${dv < 0 ? 'vencido' : dv === 0 ? 'vence hoje' : `em ${dv} dia${dv > 1 ? 's' : ''}`}</span></div>`; }).join('') : '<p class="suave">Nada vencendo.</p>'}</div>
    </div></div>`;
  $$('#rel .br[role=button]').forEach(b => b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  ligarKpis(k => {
    if (k === 'repor' || k === 'vence') { prodFiltro.f = k === 'repor' ? 'baixo' : 'vence'; prodFiltro.t = ''; return ir('produtos'); }
    if (k === 'fiadoHoje') { cliFiltro.f = 'devendo'; cliFiltro.t = ''; return ir('fiado'); }
    if (k === 'lucro') return listaNum('Lucro por produto', [...todosP].sort((a, b) => b.lucro - a.lucro).slice(0, 300).map(t => [t.nome, `${fmtQtd(r3(t.qtd), t.unidade)} · vendeu ${brl(t.valor)}`, brl(t.lucro)]), ['Descontos dados', '− ' + brl(desc)], 'Sem vendas no período.');
    if (k === 'gastos') return listaNum('Gastos do período', [...gastos].sort((a, b) => (b.data || '').localeCompare(a.data || '')).map(g => [g.descricao || g.desc || g.categoria || 'Gasto', `${(g.data || '').split('-').reverse().slice(0, 2).join('/')} · ${g.categoria || 'Outros'}`, brl(g.valor)]), ['Sem contar compra de mercadoria', brl(gastoTotal)], 'Nenhum gasto anotado no período.');
    if (k === 'liq') return listaNum('Como chega no lucro líquido', [['Vendas', `${ok.length} vendas`, brl(fat)], ['Custo dos produtos', '', '− ' + brl(custo)], ['Gastos do período', '', '− ' + brl(gastoTotal)]], ['Lucro líquido', brl(lucro - gastoTotal)], '');
    numVendas(k, vs);
  });
};
async function baixarBackup() {
  if (!ehDono()) return toast('Só o dono baixa a cópia de tudo', 'aviso');
  toast('Juntando os dados…');
  const cols = ['produtos', 'clientes', 'vendas', 'fiado_movs', 'caixas', 'caixa_movs', 'estoque_movs', 'despesas'], dados = {};
  for (const c of cols) { try { dados[c] = await DB.query(c); } catch (e) { dados[c] = { erro: String(e.code || e.message || e) }; } }
  const { pinDono, ...loja } = S.loja;   // a senha (mesmo embaralhada) não sai do sistema
  const json = JSON.stringify({ sistema: 'HR Smart Mercado', versao: VERSAO, gerado_em: agoraISO(), por: S.op?.nome || '', loja, ...dados }, null, 1);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = `copia_${semAcento(S.loja.nome || 'loja').replace(/[^a-z0-9]+/g, '_')}_${hojeStr()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast(`Cópia baixada: ${cols.reduce((n, c) => n + (Array.isArray(dados[c]) ? dados[c].length : 0), 0)} registros`);
}
function baixarCSV(nome, linhas) {
  const csv = '﻿' + linhas.map(l => l.map(c => { const s = String(c ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* =====================================================================
   AJUSTES (só dono)
   ===================================================================== */
/* ---------- Card de novidade (Padrão HR 49/51): "Tá resolvido" e "Novidades da atualização" ----------
   Aparece uma vez, com animação de check, e diz o que mudou e onde achar. */
const NOVIDADES = [   // a mais nova primeiro; o dono vê uma vez depois que o sistema atualiza
  { id: 'v71', t: 'Novidades no seu sistema', itens: [[ic('ajustes'), 'Funções do sistema', 'Em Ajustes você liga só o que usa. O resto fica escondido.'], [ic('balao'), 'Pedir à HR Smart', 'Não gostou de algo? Mande pelo sistema que a gente resolve.'], [ic('tv'), 'TV do salão', 'Vitrine com fotos e cardápio com preços pra quem está sentado.']], ir: 'ajustes' },
];
function cardNovidade({ titulo, sub, pedido, texto, itens, ir: irPara, aoFechar }) {
  document.querySelector('.nov-fundo')?.remove();
  const el = document.createElement('div'); el.className = 'nov-fundo';
  el.innerHTML = `<div class="nov" role="dialog" aria-modal="true" aria-labelledby="novT">
    <div class="nov-selo"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>${'<i></i>'.repeat(10)}</div>
    <small class="nov-marca">HR Smart · suporte</small>
    <h2 id="novT">${titulo}</h2><p class="nov-sub">${sub}</p>
    ${pedido ? `<blockquote>Você pediu: “${esc(pedido)}”</blockquote>` : ''}${texto ? `<p class="nov-x">${esc(texto)}</p>` : ''}
    ${itens ? `<ul class="nov-l">${itens.map(([e, t, x], i) => `<li style="--i:${i}"><span>${e}</span><div><b>${t}</b><small>${x}</small></div></li>`).join('')}</ul>` : ''}
    <div class="nov-bts">${irPara ? '<button class="bt" data-nv="ir">Ver agora</button>' : ''}<button class="bt pri" data-nv="ok">Entendi</button></div></div>`;
  document.body.append(el); requestAnimationFrame(() => el.classList.add('on'));
  const fecha = destino => { el.classList.remove('on'); setTimeout(() => el.remove(), 260); aoFechar?.(); if (destino) { if (PAGINAS.find(x => x.id === destino)?.dono && !ehDono()) return; ir(destino); } };
  el.querySelector('[data-nv=ok]').onclick = () => fecha(); el.querySelector('[data-nv=ir]')?.addEventListener('click', () => fecha(irPara));
  el.querySelector('[data-nv=ok]').focus();
}
// pedidos que a HR Smart resolveu: o dono vê o card uma vez
let filaRes = [], mostrandoRes = false;
function mostrarResolvidos(arr) {
  S.pedHR = arr; confereNovas(); if (S.pagina === 'novas' && !document.querySelector('.hrn textarea')) PG.novas();
  const vistos = new Set(JSON.parse(LS.getItem('mc_res_vistos') || '[]'));
  filaRes = arr.filter(x => x.status === 'resolvido' && !x.visto && !vistos.has(x.id)).sort((a, b) => (a.resolvidoEm || '').localeCompare(b.resolvidoEm || ''));
  proximoRes(); window.HRPedido?.fazendo(arr, S.loja?.id);
}
function proximoRes() {
  if (mostrandoRes || !filaRes.length || pilha.length || S.tour != null) return;
  const x = filaRes.shift(); mostrandoRes = true;
  const visto = () => { mostrandoRes = false; const v = new Set(JSON.parse(LS.getItem('mc_res_vistos') || '[]')); v.add(x.id); LS.setItem('mc_res_vistos', JSON.stringify([...v].slice(-50)));
      if (!DEMO) DB.set('/hrsm_pedidos', x.id, { visto: true, vistoEm: agoraISO() }, true).catch(() => { }); setTimeout(proximoRes, 600); }, ver = x.ir && PAGINAS.some(p => p.id === x.ir) ? () => { if (PAGINAS.find(p => p.id === x.ir)?.dono && !ehDono()) return; ir(x.ir); } : null;
  window.HRPedido && window.HRAviso ? HRPedido.atendeu(x, ver, visto) : cardNovidade({ titulo: esc(x.respostaTitulo || 'Atendemos seu pedido'), sub: 'A HR Smart nunca te deixa na mão.', pedido: x.texto, texto: x.resposta, ir: x.ir || '', aoFechar: visto });
}
function verNovidades() {
  if (DEMO || !ehDono() || !S.loja?.id) return;
  const n = NOVIDADES[0], k = 'mc_novidade_' + S.loja.id;
  if (!n) return;
  const visto = LS.getItem(k); if (visto === n.id) return;
  if (!visto) { LS.setItem(k, n.id); return; }   // primeira vez neste aparelho: não mostra novidade velha
  setTimeout(() => { if (pilha.length || S.tour != null) return; cardNovidade({ titulo: n.t, sub: 'O sistema atualizou sozinho. Veja o que tem de novo:', itens: n.itens, ir: n.ir, aoFechar: () => LS.setItem(k, n.id) }); }, 1500);
}
function ouvirResolvidos() {
  if (S._ouvRes || !S.loja?.id || !ehDono()) return; S._ouvRes = true;
  if (DEMO) return;
  try { unsubs.res = DB.listen('/hrsm_pedidos', arr => mostrarResolvidos(arr), { campo: 'bid', eq: S.loja.id }); } catch (e) { console.warn(e); }
}
// Pedido com fotos e legendas: kit/pedido (igual em todos os sistemas da HR Smart)
const cfgPedido = () => ({ bid: S.loja.id, loja: S.loja.nome || '', sistema: ehPadaria() ? 'padaria' : 'mercadinho', nome: DB.user?.nome || S.op?.nome || '', email: DB.user?.email || '', whatsapp: S.loja.whatsapp || '', demo: DEMO,
  grava: (col, id, d, junta) => DB.set(col, id, d, junta, { esperar: true }), token: () => DB.token(),
  enviado: (ped, id) => { if (DEMO) setTimeout(() => { filaRes.push({ ...ped, id, status: 'resolvido', resposta: ped.tipo === 'desligar' ? 'Pronto! Agora você liga e desliga isso em Ajustes › Funções do sistema.' : 'Pronto! Ajustamos do jeito que você pediu.', ir: ped.tipo === 'desligar' ? 'ajustes' : '' }); proximoRes(); }, 9000); } });
const pedirHR = () => window.HRPedido ? HRPedido.abrir(cfgPedido()) : toast('Confira a internet e abra de novo', 'erro');
if (window.HRAviso) HRAviso.espera = () => pilha.length || S.tour != null || pdvAtivo() || window.HRPedido?.aberto() || !!document.querySelector('.nov-fundo');
function detalhesApp() {
  abrirModal({ titulo: 'Detalhes do aplicativo', corpo: HRDetalhes.html({ marca: () => { const c = cfg(), cor = c.cor || '#3ecf8e'; return { nome: S.loja.nome, logo: S.loja.logo, cor, amb: HRAbertura.escura(cor), tema: HRModelo.tema, som: c.somAb, anim: c.animAb }; }, salva: async d => { await API.salvarLoja({ config: mesclar(S.loja.config || {}, d) }); aplicarMarca(); }, erro: () => toast('Não salvou. Confira a internet.', 'erro') }) });
}
// ---- Funções novas: o dono pede, confere as fotos e responde (kit/novas). Função feita a pedido liga sozinha só na loja que pediu
const novasDaqui = () => NOVAS.filter(f => !f.so || (f.so === 'padaria') === ehPadaria());
const ligaNova = async (k, v) => { const f = NOVAS.find(x => x.k === k); if (!f) return; await API.salvarLoja({ config: mesclar(S.loja.config || {}, { [k]: v ? f.liga ?? true : f.desliga ?? false }) }); aplicarMarca(); };
const EX_NOVAS = () => [{ id: 'pexemplonovo01', tipo: 'funcao', status: 'novo', em: '2026-12-30T10:00', fazendo: '1', texto: 'Queria os botões de vender maiores, minha mãe não enxerga bem.', sit: { est: 'pronto', arvore: 'x', resumo: 'Os botões com a foto do produto ganharam um tamanho grande: foto, nome e preço maiores.', onde: 'Ajustes › Botões de vender', prints: ['Tela de venda no celular', 'Tela de venda no computador'], antes: [1, 1] } }, { id: 'pexemplonovo02', tipo: 'funcao', status: 'novo', em: '2026-12-29T10:00', fazendo: '1', texto: 'Ver quanto vendi de cada bolo no mês.' }];
const cfgNovas = () => ({ demo: DEMO, token: () => DB.token(), pedidos: DEMO ? S.exNovas ||= EX_NOVAS() : S.pedHR || [], pedir: pedirHR, erro: x => toast(x, 'erro'), catalogo: novasDaqui().map(f => ({ ...f, ligada: S.loja.config?.[f.k] === (f.liga ?? true) })), liga: ligaNova,
  respondeu: (ped, ok) => { toast(ok ? 'Obrigado! A HR Smart vai colocar no ar' : 'Mandamos o seu ajuste', 'ok'); if (!DEMO) DB.token().then(t => fetch('https://hrsmart-avisos.hrmarmoresegranitos5.workers.dev/hr/cliente', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ped, idToken: t }) })).catch(() => { }); } });
PG.novas = () => { const m = $('#main'); m.innerHTML = '<div id="nvs"></div>'; window.HRNovas ? HRNovas.pagina($('#nvs'), cfgNovas()) : m.innerHTML = '<p>Confira a internet e abra de novo.</p>'; };
let confereN = 0; async function confereNovas() {   // ao abrir o sistema: avisa que tem foto para conferir e liga o que já foi publicado
  if (DEMO || !window.HRNovas || !ehDono() || !(S.pedHR || []).some(p => p.fazendo) || Date.now() - confereN < 6e4) return; confereN = Date.now(); const sit = await HRNovas.confere(cfgNovas()).catch(() => ({}));
  for (const p of S.pedHR) { const x = sit[p.id]; if (!x) continue; const fez = JSON.parse(LS.getItem('mc_novas_ok') || '{}'), k = p.id + (x.est === 'publicado' ? 'P' : x.arvore); if (fez[k]) continue; const marca = () => { fez[k] = 1; LS.setItem('mc_novas_ok', JSON.stringify(Object.fromEntries(Object.entries(fez).slice(-40)))); };
    if (x.est === 'pronto' && !x.apro) { marca(); window.HRAviso?.mostra({ id: 'novas', tipo: 'info', titulo: 'Seu pedido está pronto para conferir', cita: p.texto, tempo: 0, acoes: [{ t: 'Ver as fotos', pri: 1, faz: () => ir('novas') }, { t: 'Depois' }] }); }
    if (x.est === 'publicado' && x.chave && NOVAS.some(f => f.k === x.chave) && !S.loja.config?.novasDe?.[p.id]) { try { await ligaNova(x.chave, true); await API.salvarLoja({ config: mesclar(S.loja.config || {}, { novasDe: { [p.id]: 1 } }) }); marca(); } catch (e) { console.warn('função nova', e); } } }
}
PG.ajustes = () => {
  const c = cfg(), l = S.loja;
  $('#main').innerHTML = `<div class="pilha" style="max-width:900px">
    <div class="card mods"><h3>Funções do sistema</h3><p class="suave" style="margin-top:0">Ligue só o que ${doRamo('o mercadinho')} usa. Pode ligar e desligar quando quiser: desligar só esconde, nada é apagado.</p>
      <div class="mod-basico"><span>Sempre ligado</span>${BASICO.map(b => `<i>${b}</i>`).join('')}</div>
      <div class="mod-l">${modulosDaLoja().map(m => `<label class="mod ${modOn(m.id) ? 'on' : ''}"><span class="mod-ic">${ic(m.ic)}</span><span class="mod-t"><b>${m.nome}</b><small>${m.x}</small></span>
        <input type="checkbox" class="sw-in" data-mod="${m.id}" ${modOn(m.id) ? 'checked' : ''} aria-label="${esc(m.nome)}"><span class="sw" aria-hidden="true"><i></i></span></label>`).join('')}</div>
      ${window.HRDetalhes ? `<button class="mod-pedir" id="aDet"><span>${ic('play')}</span><span><b>Detalhes do aplicativo</b><small>Som e animação de quando abre.</small></span>${ic('seta')}</button>` : ''}
      <button class="mod-pedir" id="aPedir"><span>${ic('balao')}</span><span><b>Não gostou de algo ou sentiu falta de um botão?</b><small>Mande a foto da tela com a legenda: a gente ajusta pra você.</small></span>${ic('seta')}</button></div>
    <div class="card"><h3>${doRamo('Marca do mercadinho')}</h3><p class="suave" style="margin-top:0">A logo e a cor aparecem no sistema, no programa do computador, no app do dono e no cupom.</p>
      <div class="marca-ed"><div class="marca-logo">${l.logo ? `<img src="${esc(l.logo)}" alt="">` : `<span>${esc(iniciais(l.nome))}</span>`}</div>
        <div><label class="bt">${ic('mais')} ${l.logo ? 'Trocar a logo' : 'Colocar a logo'}<input type="file" id="aLogo" accept="image/*" hidden></label>${l.logo ? ' <button class="bt" id="aSemLogo">Tirar</button>' : ''}
        <p class="suave" style="margin:10px 0 6px;font-size:13px">Cor do fundo</p><div class="cores">${CORES.map(([h, n]) => `<button class="cor ${corFundo() === h ? 'sel' : ''}" data-cor="${h}" title="${n}" style="--c:${h}"></button>`).join('')}</div></div></div>
      <p class="apa-l">Fundo</p><div class="apa" role="radiogroup" aria-label="Fundo">${[['vidro', 'Vidro jateado'], ['logo', 'Com a logo'], ['liso', 'Liso']].map(([v, n]) => `<button role="radio" data-fundo="${v}" aria-checked="${(c.fundo || 'vidro') === v}" ${v === 'logo' && !l.logo ? 'disabled title="Coloque a logo primeiro"' : ''}>${n}</button>`).join('')}</div>
      ${(c.fundo || 'vidro') === 'liso' ? '' : `<p class="apa-l">Transparência</p><div class="apa" role="radiogroup" aria-label="Transparência">${[30, 50, 70].map(v => `<button role="radio" data-transp="${v}" aria-checked="${(c.transp || 50) === v}">${v}%</button>`).join('')}</div>`}</div>

    <div class="card"><h3>Botões de vender</h3><p class="suave" style="margin-top:0">Os botões com a foto do produto, em "Toque para vender". No grande, a foto, o nome e o preço aumentam e cabem menos produtos de cada vez na tela.</p>
      <div class="apa bv-tam" role="radiogroup" aria-label="Tamanho dos botões de vender">${[['normal', 'Normal'], ['grande', 'Grande']].map(([v, n]) => `<button type="button" role="radio" data-bv="${v}" aria-checked="${(c.botoesVenda === 'grande' ? 'grande' : 'normal') === v}">${n}</button>`).join('')}</div></div>

    <div class="card"><h3>App do dono no celular</h3><p class="suave" style="margin-top:0">Um app simples só pra você: quanto vendeu, lucro, gastos, estoque e fiado, de qualquer lugar. Abra no celular e toque em <b>Instalar</b> (ou "Adicionar à tela inicial").</p>
      <div class="ent"><div class="ent-qr">${qrSvg(linkDono(), { margem: 2 })}</div><div><code class="link-dono">${esc(linkDono())}</code><div class="barra-ferr" style="margin-top:10px"><button class="bt" id="aCopDono">${ic('copiar')} Copiar link</button><a class="bt pri" target="_blank" rel="noopener" href="${waLink(S.loja.whatsapp || '', 'App do dono · ' + l.nome + ': ' + linkDono())}">${ic('whats')} Mandar pro meu WhatsApp</a></div></div></div></div>

    ${window.desktop?.impressoras ? `<div class="card"><h3>Impressora deste computador</h3><p class="suave" style="margin-top:0">O cupom sai direto nela, sem abrir janela. Vale só para este computador.</p><div class="linha"><select class="inp" id="aImpr"><option value="">Impressora padrão do Windows</option></select><button class="bt" id="aTesteImpr">${ic('imprimir')} Testar</button></div></div>` : ''}

    <div class="card"><h3>Balança e produtos por quilo</h3><p class="suave" style="margin-top:0">Pode só digitar o valor que a balança mostra. Quando quiser, veja como passar para a etiqueta e só bipar.</p><button class="bt" type="button" id="aRapido">${ic('lampada')} Deixar o caixa mais rápido</button></div>

    <div class="card"><h3>Leitor de código e impressora</h3><p class="suave" style="margin-top:0">Ligue os dois no USB do computador do caixa e teste aqui.</p>
      <div class="eq-g"><div class="eq"><b>${ic('barras')} Leitor de código de barras</b><span class="suave">Clique no campo e bipe qualquer produto.</span>
        <input id="aLeitor" class="inp inp-grande" placeholder="Bipe aqui" autocomplete="off"><div id="aLeitorR" class="eq-r"></div></div>
      <div class="eq"><b>${ic('imprimir')} Impressora térmica de cupom</b><span class="suave">Escolha a largura do papel em "Caixa e cupom" e imprima um teste.</span>
        <button class="bt" type="button" id="aTesteImpr2">${ic('imprimir')} Imprimir cupom de teste</button>
        ${window.desktop ? '<span class="tag verde">Programa do Windows: o cupom sai direto, sem janela</span>' : `<span class="suave" style="font-size:13px">Para o cupom sair direto, sem a janela de impressão, instale o programa do Windows no computador do caixa:</span><a class="bt" href="https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/mercadinho-app/Mercadinho-HR-Smart-Instalador.exe">${ic('entrada')} Baixar o programa do Windows</a>`}</div></div></div>

    <div class="card"><h3>Busca de produtos pelo código</h3><p class="suave" style="margin-top:0">Quando chega um produto novo, o sistema procura o nome e a foto pelo código de barras em vários catálogos. Se não achar, pesquisa na internet pelo servidor da HR Smart (já vem ligado, não precisa de chave). As chaves abaixo são opcionais: servem de reserva e ficam só neste aparelho.</p>
      <div class="grade">${campoHTML({ id: 'aIa', label: 'Chave grátis do Google Gemini (pesquisa na internet)', valor: LS.getItem('mc_ia_chave') || '', ph: 'Pegue em aistudio.google.com → Get API key' })}
      ${campoHTML({ id: 'aGroq', label: 'Chave grátis da Groq (pesquisa na internet, sem cartão)', valor: LS.getItem('mc_groq_chave') || '', ph: 'Pegue em console.groq.com/keys (começa com gsk_)' })}
      <div class="full"><button class="bt pri" type="button" id="aBuscaOk">Salvar chaves</button> <span class="suave" style="font-size:13px">Sem chave, continua buscando nos catálogos grátis (comida, bebida, higiene, beleza, pet e livros).</span></div></div></div>

    <div class="card"><h3>Dados do mercadinho (saem no cupom)</h3><form id="aLoja" class="grade">
      ${campoHTML({ id: 'nome', label: 'Nome', valor: l.nome, obrig: true })}${campoHTML({ id: 'cnpj', label: 'CNPJ (opcional)', valor: l.cnpj || '' })}
      ${campoHTML({ id: 'telefone', label: 'Telefone / WhatsApp', valor: l.telefone || '' })}${campoHTML({ id: 'endereco', label: 'Endereço', valor: l.endereco || '' })}
      ${campoHTML({ id: 'cidade', label: 'Cidade', valor: l.cidade || '', ph: 'Ex.: Pilão Arcado - BA' })}${campoHTML({ id: 'pix', label: 'Chave Pix da loja', valor: l.pix || '', ph: 'CNPJ, CPF, celular, e-mail ou chave aleatória', ajuda: 'Serve para a placa do balcão e para o QR com o valor.' })}
      ${campoHTML({ id: 'pix_nome', label: 'Nome de quem recebe o Pix', valor: l.pix_nome || '', ph: 'Como aparece no banco' })}
      <div class="full"><button class="bt pri" type="submit">Salvar dados</button>${l.pix ? ` <button class="bt" type="button" id="aPlaca">${ic('imprimir')} Placa do Pix para o balcão</button>` : ''} <button class="bt" type="button" id="aJeito">Como o cliente paga no Pix</button></div></form></div>

    <div class="card"><h3>Caixa e cupom</h3><form id="aCfg" class="grade">
      ${campoHTML({ id: 'seg', label: 'Tipo do negócio', tipo: 'select', valor: c.segmento || 'mercadinho', opcoes: [['mercadinho', 'Mercadinho / mercearia'], ['padaria', 'Padaria (liga as encomendas)']] })}
      ${campoHTML({ id: 'largura', label: 'Largura da impressora térmica', tipo: 'select', valor: c.cupom.largura, opcoes: [[58, '58 mm'], [80, '80 mm']] })}
      ${campoHTML({ id: 'desc', label: 'Desconto que o caixa pode dar sem o dono (%)', tipo: 'decimal', valor: c.descontoCaixaPct })}
      ${campoHTML({ id: 'msg', label: 'Mensagem no fim do cupom', valor: c.cupom.msg, full: true })}
      ${campoHTML({ id: 'vdias', label: 'Avisar validade com quantos dias de antecedência', tipo: 'numero', valor: c.validadeDias })}
      <div>${campoHTML({ id: 'auto', label: 'Imprimir o cupom automaticamente em toda venda', tipo: 'check', valor: c.cupom.auto })}${campoHTML({ id: 'cplogo', label: 'Logo no topo do cupom', tipo: 'check', valor: c.cupom.logo })}</div>
      <h3 class="full" style="margin-top:8px">Etiqueta da balança</h3>
      <div class="full">${campoHTML({ id: 'bal', label: 'Ler etiquetas da balança (código que começa com 2)', tipo: 'check', valor: c.balanca.ativa })}</div>
      ${campoHTML({ id: 'bdig', label: 'Dígitos do código do produto na etiqueta', tipo: 'select', valor: c.balanca.digitos, opcoes: [[4, '4 dígitos'], [5, '5 dígitos']] })}
      ${campoHTML({ id: 'btipo', label: 'A etiqueta traz', tipo: 'select', valor: c.balanca.tipo, opcoes: [['preco', 'O preço total'], ['peso', 'O peso']] })}
      <div class="full"><button class="bt pri" type="submit">Salvar ajustes</button> <button class="bt" type="button" id="aTeste">Imprimir cupom de teste</button></div></form></div>

    <div class="card"><h3>Equipe</h3><p class="suave" style="margin-top:0">Cada pessoa entra com o próprio Gmail. Pra quem vai trabalhar no caixa, gere um código: vale 15 minutos e uma vez só.</p><div id="aEq"><p class="suave">Carregando…</p></div>
      <button class="bt pri" id="aNovoAc" style="margin-top:12px">${ic('mais')} Gerar acesso para um caixa</button></div>

    <div class="card"><h3>Senha do dono</h3><p class="suave" style="margin-top:0">No computador do caixa, autoriza cancelar venda, tirar item, desconto acima do limite, sangria, fechar o caixa e fiado acima do limite.</p>
      <button class="bt" id="aPin">${ic('cadeado')} ${l.pinDono ? 'Trocar a senha do dono' : 'Criar a senha do dono'}</button>${l.pinDono ? '' : ' <span class="tag amb">Ainda não criada</span>'}</div>

    <div class="card"><h3>Produtos em planilha</h3>
      <p class="suave" style="margin-top:0">Importe de uma planilha (CSV separado por ponto e vírgula) com as colunas: <b>codigo; nome; preco_venda; preco_custo; estoque; unidade; categoria</b>. Produtos com o mesmo código são atualizados.</p>
      <div class="barra-ferr" style="margin:0"><label class="bt">Importar planilha<input type="file" id="aImp" accept=".csv,text/csv" hidden></label><button class="bt" id="aExp">Exportar produtos</button><button class="bt" id="aModelo">Baixar modelo</button></div></div>

    <div class="card"><h3>Cópia de segurança e dados dos clientes</h3>
      <p class="suave" style="margin-top:0">Baixe tudo o que o sistema guarda da loja (produtos, clientes, vendas, fiado, caixa) para guardar no computador ou no pen drive. Faça uma vez por mês. A caderneta do fiado também sai em planilha.</p>
      <div class="barra-ferr" style="margin:0"><button class="bt" id="aBackup">${ic('baixar')} Baixar cópia de tudo</button><button class="bt" id="aExpCli">Clientes do fiado (planilha)</button><a class="bt" href="privacidade.html?loja=${encodeURIComponent(S.loja.nome || '')}" target="_blank" rel="noopener">Privacidade e termos</a><button class="bt" id="aTermos">${S.termos?.em ? `Termos aceitos em ${termosQuando(S.termos)}` : 'Termos de uso da HR Smart'}</button></div></div>

    <div class="card"><h3>Sistema</h3><div style="margin:0 0 8px -8px">${window.HRLoja?.selo?.() || ''}</div><p class="suave" style="margin-top:0">Atualiza sozinho quando ninguém está usando. Para conferir agora, toque na versão. · ${DEMO ? 'modo demonstração (dados só neste aparelho)' : 'conectado à nuvem HR Smart (Firebase)'} · plano: ${esc(S.loja.plano || '—')}${S.loja.vence_em ? ` até ${new Date(S.loja.vence_em + 'T12:00').toLocaleDateString('pt-BR')}` : ''}</p>
      <div class="barra-ferr" style="margin:0">${DEMO ? '<button class="bt perigo" id="aReset">Apagar e recriar a demonstração</button><a class="bt" href="demo/padaria/creditos.html">Créditos das fotos</a>' : `<button class="bt perigo" id="aSair">${ic('sair')} Sair da conta da loja</button>`}</div></div>
    ${NT.linha()}
  </div>`;
  $('#aLogo').onchange = e => {
    const f = e.target.files?.[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image();
    im.onload = async () => {
      const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), k = Math.max(n / im.width, n / im.height);
      x.drawImage(im, (n - im.width * k) / 2, (n - im.height * k) / 2, im.width * k, im.height * k); URL.revokeObjectURL(url);
      const png = cv.toDataURL('image/png'), logo = png.length < 140000 ? png : cv.toDataURL('image/jpeg', 0.88);
      try { await API.salvarLoja({ logo }); aplicarMarca(); toast('Logo salva'); montarShell(); } catch (err) { toast('Erro: ' + err.message, 'erro'); }
    };
    im.src = url;
  };
  $('#aSemLogo')?.addEventListener('click', async () => { await API.salvarLoja({ logo: '' }); aplicarMarca(); montarShell(); });
  $('#aPedir').onclick = pedirHR; $('#aDet')?.addEventListener('click', detalhesApp);
  $$('[data-mod]').forEach(inp => inp.onchange = async () => {
    const id = inp.dataset.mod, liga = inp.checked, m = MODULOS.find(x => x.id === id), lab = inp.closest('.mod');
    if (!liga && id === 'fiado') { const dev = S.clientes.reduce((t, c) => t + (+c.saldo > 0 ? +c.saldo : 0), 0);
      if (dev > 0 && !await confirmar(`Ainda tem <b>${brl(dev)}</b> de fiado a receber.<br><br>Desligar só esconde o Fiado; as fichas continuam guardadas.`, 'Desligar mesmo')) { inp.checked = true; return; } }
    lab.classList.toggle('on', liga); lab.classList.remove('liga'); void lab.offsetWidth; if (liga) lab.classList.add('liga');
    const atual = Object.fromEntries(modulosDaLoja().map(x => [x.id, modOn(x.id)])); atual[id] = liga;
    try { await API.salvarLoja({ config: mesclar(S.loja.config || {}, { modulos: atual }) }); }
    catch (e) { inp.checked = !liga; lab.classList.toggle('on', !liga); return toast('Não salvou: ' + (e.message || e), 'erro'); }
    toast(liga ? `${m.nome}: ligado` : `${m.nome}: desligado`, 'ok', 2200);
    clearTimeout(S._modT); S._modT = setTimeout(() => { const y = $('#main')?.scrollTop || 0; montarShell(); requestAnimationFrame(() => { const mm = $('#main'); if (mm) mm.scrollTop = y; }); }, 900);
  });
  const aparencia = async p => { const y = $('#main')?.scrollTop || 0; try { await API.salvarLoja({ config: mesclar(S.loja.config || {}, p) }); } catch (e) { return toast('Não salvou: ' + (e.message || e), 'erro'); } aplicarMarca(); await PG.ajustes(); const mm = $('#main'); if (mm) mm.scrollTop = y; };
  $$('[data-cor]').forEach(b => b.onclick = () => aparencia({ cor: b.dataset.cor, corFundo: b.dataset.cor }));
  $$('[data-fundo]').forEach(b => b.onclick = () => aparencia({ fundo: b.dataset.fundo }));
  $$('[data-transp]').forEach(b => b.onclick = () => aparencia({ transp: +b.dataset.transp }));
  $$('[data-bv]').forEach(b => b.onclick = () => aparencia({ botoesVenda: b.dataset.bv }));
  $('#aCopDono').onclick = async () => { try { await navigator.clipboard.writeText(linkDono()); toast('Link copiado'); } catch { prompt('Copie o link:', linkDono()); } };
  if (window.desktop?.impressoras) window.desktop.impressoras().then(ps => {
    const sel = $('#aImpr'); if (!sel) return; const atual = LS.getItem('mc_impressora') || '';
    sel.innerHTML = '<option value="">Impressora padrão do Windows</option>' + (ps || []).map(p => `<option value="${esc(p.name)}" ${p.name === atual ? 'selected' : ''}>${esc(p.displayName || p.name)}${p.isDefault ? ' (padrão)' : ''}</option>`).join('');
    // Mini impressoras Bluetooth/USB (ex.: MPT-II) aparecem como porta COM: imprime direto, sem driver
    const avisoCom = h => { $('#aImprCom')?.remove(); sel.insertAdjacentHTML('afterend', `<p id="aImprCom" class="suave" style="font-size:13px;margin:8px 0 0">${h}</p>`); };
    if (!window.desktop.portasCom) avisoCom(`<b style="color:var(--ambar-tx)">Este programa é a versão ${esc(window.desktop.versao || 'antiga')}.</b> Para usar mini impressora Bluetooth (ex.: MPT-II), baixe e instale a versão nova por cima: <a href="https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/mercadinho-app/Padaria-HR-Smart-Demonstracao-Instalador.exe" target="_blank" rel="noopener">baixar o programa novo</a>.`);
    else avisoCom('Procurando impressora Bluetooth/USB…');
    window.desktop.portasCom?.().then(cs => {
      if (!cs?.length) return avisoCom('Nenhuma impressora Bluetooth/USB encontrada. Ligue a impressora, pareie no Bluetooth do Windows e abra esta tela de novo.');
      sel.insertAdjacentHTML('beforeend', `<optgroup label="Mini impressora Bluetooth / USB (sem driver)">${cs.map(c => `<option value="COM:${esc(c.porta)}" ${'COM:' + c.porta === atual ? 'selected' : ''}>${esc(c.porta)} · ${esc(c.nome.replace(/\s*\(COM\d+\)/i, ''))}</option>`).join('')}</optgroup>`);
      $('#aImprCom')?.remove();
      sel.insertAdjacentHTML('afterend', '<p id="aImprCom" class="suave" style="font-size:13px;margin:8px 0 0">Impressora pelo Bluetooth tem duas portas COM. Escolha uma e imprima o teste; se não sair papel em uns 20 segundos, escolha a outra.</p>');
    });
    sel.onchange = () => { LS.setItem('mc_impressora', sel.value); toast('Impressora salva neste computador'); };
    $('#aTesteImpr').onclick = () => $('#aTeste').click();

  }).catch(() => { });
  $('#aLoja').onsubmit = async e => {
    e.preventDefault(); const g = id => $('#f_' + id).value.trim();
    if (!g('nome')) return toast('Informe o nome', 'erro');
    try { await API.salvarLoja({ nome: g('nome'), cnpj: g('cnpj') || null, telefone: g('telefone') || null, endereco: g('endereco') || null, cidade: g('cidade') || null, pix: g('pix') || null, pix_nome: g('pix_nome') || null }); delete AJ.d.aLoja; toast('Dados salvos'); montarShell(); }
    catch (err) { toast('Erro: ' + err.message, 'erro'); }
  };
  $('#aCfg').onsubmit = async e => {
    e.preventDefault();
    const nc = mesclar(S.loja.config || {}, {
      cupom: { largura: +$('#f_largura').value, auto: $('#f_auto').checked, logo: $('#f_cplogo').checked, msg: $('#f_msg').value.trim() },
      balanca: { ativa: $('#f_bal').checked, prefixo: '2', digitos: +$('#f_bdig').value, tipo: $('#f_btipo').value },
      descontoCaixaPct: num($('#f_desc').value), validadeDias: Math.max(1, parseInt($('#f_vdias').value) || 15), segmento: $('#f_seg').value,
    });
    try { await API.salvarLoja({ config: nc }); delete AJ.d.aCfg; toast('Ajustes salvos'); montarShell(); } catch (err) { toast('Erro: ' + err.message, 'erro'); }
  };
  ajLiga();
  $('#aTesteImpr2').onclick = () => $('#aTeste').click();
  { // teste do leitor: mostra o que leu, se foi rápido (leitor) e se mandou o Enter
    const li = $('#aLeitor'), lr = $('#aLeitorR'); let t0 = 0, n = 0;
    li.addEventListener('keydown', e => {
      if (!li.value) { t0 = Date.now(); n = 0; } n++;
      if (e.key !== 'Enter' && e.key !== 'Tab') return; e.preventDefault();
      const cod = li.value.trim(), ms = (Date.now() - t0) / Math.max(1, n - 1); li.value = ''; if (!cod) return;
      const p = S.porCodigo.get(cod) || S.porCodigo.get(cod.replace(/^0+/, ''));
      bip(!!p);
      lr.innerHTML = `<div class="eq-ok">${ic('ok')} Leitor funcionando${ms < 60 ? '' : ' <small class="suave">(parece digitação; com o leitor fica mais rápido)</small>'}</div><div>Leu <b class="num">${esc(cod)}</b> (${cod.length} dígitos) · ${e.key === 'Tab' ? 'termina com Tab (funciona também)' : 'termina com Enter ✓'}</div><div>${p ? `${mini(p.foto)} <b>${esc(p.nome)}</b> · ${brl(p.preco_venda)}` : '<span class="suave">Esse código ainda não está cadastrado. No caixa, use Chegou mercadoria (F10) pra cadastrar.</span>'}</div>`;
    });
  }
  $('#aTeste').onclick = () => imprimir(`${cabecalhoCupom()}<div class="cp-c"><b>CUPOM DE TESTE</b></div><div class="cp-c">${dataHora(agoraISO())}</div><div class="cp-sep"></div><div class="cp-l"><span>Se você está lendo</span><span>OK</span></div><div class="cp-sep"></div><div class="cp-c">${esc(cfg().cupom.msg)}</div>`);
  pintaEquipe();
  $('#aNovoAc').onclick = () => gerarAcesso();
  $('#aPin').onclick = trocarSenhaDono;
  $('#aImp').onchange = e => importarProdutos(e.target.files[0]);
  $('#aBackup').onclick = baixarBackup;
  $('#aTermos').onclick = async () => { if (!S.termos?.em) S.termos = await TERMOS.le(termosDe()); telaTermos(); };
  $('#aExpCli').onclick = () => baixarCSV('clientes_fiado.csv', [['nome', 'telefone', 'endereco', 'limite', 'saldo', 'autorizou_dados_em', 'cadastrado_em'], ...S.clientes.map(c => [c.nome, c.telefone || '', c.endereco || '', fmtN(+c.limite || 0), fmtN(+c.saldo || 0), c.consentimento_em || '', c.criado_em || ''])]);
  $('#aRapido').onclick = caixaRapido; $('#aPlaca')?.addEventListener('click', placaPix); $('#aJeito').onclick = escolherJeitoPix;
  $('#aExp').onclick = () => baixarCSV('produtos.csv', [['codigo', 'nome', 'preco_venda', 'preco_custo', 'estoque', 'unidade', 'categoria', 'estoque_min', 'validade', 'codigo_balanca'],
    ...S.produtos.map(p => [p.codigo || '', p.nome, fmtN(p.preco_venda), fmtN(p.preco_custo), fmtN(p.estoque, 3), p.unidade, p.categoria || '', fmtN(p.estoque_min, 3), p.validade || '', p.codigo_balanca || ''])]);
  $('#aModelo').onclick = () => baixarCSV('modelo_produtos.csv', [['codigo', 'nome', 'preco_venda', 'preco_custo', 'estoque', 'unidade', 'categoria'], ['7891234567895', 'Arroz tipo 1 5kg', '27,90', '22,50', '20', 'un', 'Mercearia'], ['', 'Pão francês', '16,90', '9,00', '0', 'kg', 'Padaria']]);
  $('#aBuscaOk')?.addEventListener('click', () => { const v = id => ($('#f_' + id)?.value || '').trim(); if (v('aIa') && !chaveGoogleOk(v('aIa'))) toast('Essa chave não parece do Google: ela começa com "AIza" ou "AQ.". Pegue em aistudio.google.com/apikey', 'aviso', 7000); try { v('aIa') ? LS.setItem('mc_ia_chave', v('aIa')) : LS.removeItem('mc_ia_chave'); v('aGroq') ? LS.setItem('mc_groq_chave', v('aGroq')) : LS.removeItem('mc_groq_chave'); } catch { } LS.removeItem('mc_gemini_falhou'); toast('Chaves salvas neste aparelho');
    // Testa a chave na hora com um produto conhecido (Coca-Cola lata) e diz se funcionou ou por que não
    if (v('aGroq')) {
      const b = $('#aBuscaOk'); b.disabled = true; b.textContent = 'Testando a chave da Groq…';
      buscarGroq('7894900010015').then(d => {
        if (d) toast('Chave da Groq funcionando ✓ Pesquisei um código de teste e achei: ' + d.nome, 'ok', 8000);
        else toast('A chave da Groq NÃO funcionou: ' + (erroGroq || 'sem resposta.'), 'erro', 15000);
      }).finally(() => { b.disabled = false; b.textContent = 'Salvar chaves'; });
    } else if (v('aIa') && chaveGoogleOk(v('aIa'))) {
      const b = $('#aBuscaOk'); b.disabled = true; b.textContent = 'Testando a chave…';
      buscarNaWeb('7894900010015').then(d => {
        if (d) toast('Chave funcionando ✓ Pesquisei um código de teste e achei: ' + d.nome, 'ok', 8000);
        else toast('A chave NÃO funcionou: ' + (erroWeb && erroWeb !== 'sem-chave' ? erroWeb : 'o Google não respondeu.'), 'erro', 15000);
      }).finally(() => { b.disabled = false; b.textContent = 'Salvar chaves'; });
    } });
  $('#aReset')?.addEventListener('click', async () => { if (await confirmar('Apagar todos os dados da demonstração e começar de novo?', 'Apagar', true)) { const ks = []; for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.startsWith('mc_') && k !== 'mc_demo_user') ks.push(k); } ks.forEach(k => LS.removeItem(k)); location.reload(); } });
  $('#aSair')?.addEventListener('click', sairConta);
};
// ---------- Equipe (cada pessoa entra com o próprio Gmail; o dono gera um código de 15 min) ----------
const COD_LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo = () => [...crypto.getRandomValues(new Uint32Array(6))].map(n => COD_LETRAS[n % COD_LETRAS.length]).join('');
const linkEntrada = c => location.origin + location.pathname.replace(/index\.html$/, '') + '?entrar=' + c;
async function pintaEquipe() {
  const el = $('#aEq'); if (!el) return;
  let acs = [];
  try { acs = await DB.query('/acessos', { campo: 'bid', eq: DB.bid }); } catch (e) { el.innerHTML = `<p class="suave">${ehRede(e) ? 'Sem internet para carregar a equipe agora.' : 'Não foi possível carregar a equipe.'}</p>`; return; }
  if (!$('#aEq')) return;
  acs.sort((a, b) => (a.papel === 'dono' ? 0 : 1) - (b.papel === 'dono' ? 0 : 1) || (a.nome || '').localeCompare(b.nome || ''));
  el.innerHTML = `<div class="tabela">${acs.map(a => `<div class="tl" style="grid-template-columns:44px minmax(0,1fr) auto"><span class="av">${esc(iniciais(a.nome || a.id))}</span>
    <div style="min-width:0"><div class="t1">${esc(a.nome || '—')}${a.id === DB.user.email ? ' <span class="tag">você</span>' : ''}</div><div class="t2">${esc(a.id)} · ${a.papel === 'dono' ? 'Dono: acesso a tudo' : 'Caixa: vende, fiado e caixa'}</div></div>
    ${a.id !== DB.user.email && a.papel !== 'dono' ? `<button class="bt peq perigo" data-tira="${esc(a.id)}">Tirar acesso</button>` : '<span></span>'}</div>`).join('')}</div>
    ${(() => { const tem = new Set(acs.map(a => semAcento(prim(a.nome)))); const falta = (S.loja.equipePrevista || []).filter(n => !tem.has(semAcento(prim(n))));
      return falta.length ? `<p class="suave" style="margin:12px 0 6px">Combinado com a HR Smart, ainda sem acesso:</p><div class="chips">${falta.map(n => `<button class="chip" data-prev="${esc(n)}">${ic('mais')} ${esc(n)}</button>`).join('')}</div>` : ''; })()}`;
  $$('[data-prev]', el).forEach(b => b.onclick = () => gerarAcesso(b.dataset.prev));
  $$('[data-tira]', el).forEach(b => b.onclick = async () => {
    if (!await confirmar(`Tirar o acesso de ${esc(b.dataset.tira)}? Ele não entra mais no sistema.`, 'Tirar acesso', true)) return;
    try { await DB.del('/acessos', b.dataset.tira, { esperar: !DEMO }); toast('Acesso retirado'); pintaEquipe(); } catch (e) { toast('Erro: ' + (e.code || e.message), 'erro'); }
  });
}
async function gerarAcesso(pre) {
  const r = await formulario({ titulo: 'Acesso para um caixa', ok: 'Gerar código', campos: [
    { tipo: 'html', id: 'h', html: '<p class="suave" style="margin:0 0 12px">Ele vai entrar com o Gmail dele. O código vale 15 minutos e uma vez só.</p>' },
    { id: 'nome', label: 'Nome de quem vai usar o caixa', obrig: true, auto: true, ph: 'Ex.: Ana Paula', valor: typeof pre === 'string' ? pre : '' }] });
  if (!r) return;
  const cod = novoCodigo();
  const e = { bid: DB.bid, papel: 'atendente', nome: r.nome, empresa: S.loja.nome, barbearia: S.loja.nome, sistema: 'mercadinho', logo: '', expiraMs: Date.now() + 15 * 60e3, criadoPor: DB.user.email, criadoEm: agoraISO() };
  try { await DB.set('/entradas', cod, e, false, { esperar: !DEMO }); } catch (err) { console.error(err); return toast('Não deu pra gerar o código agora. Confira a internet.', 'erro'); }
  const url = linkEntrada(cod), msg = `Oi, ${prim(r.nome)}! Seu acesso ao caixa do ${S.loja.nome}\n\nAbra no celular ou no computador e entre com o seu Gmail (vale 15 minutos):\n${url}\n\nOu toque em "Tenho um código de acesso" e digite: ${cod}`;
  const m = abrirModal({
    titulo: `Acesso de ${esc(prim(r.nome))}`,
    corpo: `<div class="ent"><div class="ent-qr">${qrSvg(url, { margem: 2 })}</div>
      <div class="ent-cod"><small>Código</small><b>${cod.slice(0, 3)} ${cod.slice(3)}</b><span id="entCont" class="suave"></span></div></div>
      <ol class="passos"><li>Mande o link no WhatsApp (ou peça pra apontar a câmera pro QR)</li><li>A pessoa toca em <b>Entrar com Google</b> com o Gmail dela</li><li>Pronto: ela entra como caixa. No computador do caixa, é só abrir o link uma vez</li></ol>`,
    rodape: `<button class="bt" id="copEnt">${ic('copiar')} Copiar</button><a class="bt pri" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">${ic('whats')} Mandar no WhatsApp</a>`,
    aoFechar: () => { clearInterval(t); pintaEquipe(); },
  });
  $('#copEnt', m.el).onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Copiado: é só colar no WhatsApp'); } catch { prompt('Copie o link:', url); } };
  const tic = () => { const c = $('#entCont', m.el); if (!c) return; const rs = e.expiraMs - Date.now(); c.textContent = rs > 0 ? `vale por mais ${Math.floor(rs / 60e3)}:${String(Math.floor(rs / 1e3) % 60).padStart(2, '0')}` : 'venceu · gere outro'; };
  tic(); const t = setInterval(tic, 1000);
}
async function trocarSenhaDono() {
  const r = await formulario({ titulo: S.loja.pinDono ? 'Trocar a senha do dono' : 'Criar a senha do dono', ok: 'Salvar senha', campos: [
    { tipo: 'html', id: 'h', html: '<p class="suave" style="margin:0 0 12px">No computador do caixa, ela autoriza: cancelar venda, tirar item, desconto acima do limite, sangria, fechar o caixa e fiado acima do limite.</p>' },
    { id: 'pin', label: 'Senha (4 a 6 números)', tipo: 'pin', obrig: true, max: 6, auto: true },
    { id: 'pin2', label: 'Repita a senha', tipo: 'pin', obrig: true, max: 6 }],
    validar: v => !/^\d{4,6}$/.test(v.pin) ? 'Use de 4 a 6 números' : v.pin !== v.pin2 ? 'As senhas não são iguais' : null });
  if (!r) return false;
  try { const h = await criarHashPin(r.pin); await API.salvarLoja({ pinDono: h }); S.loja.pinDono = h; toast('Senha do dono salva'); if (S.pagina === 'ajustes') PG.ajustes(); return true; } catch (e) { toast('Erro: ' + (e.message || e), 'erro'); return false; }
}

async function importarProdutos(arq) {
  if (!arq) return;
  let txt = await arq.text(); txt = txt.replace(/^﻿/, '');
  const linhas = txt.split(/\r?\n/).filter(l => l.trim());
  if (!linhas.length) return toast('Planilha vazia', 'erro');
  const sep = (linhas[0].match(/;/g) || []).length >= (linhas[0].match(/,/g) || []).length ? ';' : ',';
  const parse = l => { const out = []; let cur = '', q = false; for (let i = 0; i < l.length; i++) { const ch = l[i]; if (q) { if (ch === '"' && l[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === sep) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(s => s.trim()); };
  let cab = parse(linhas[0]).map(semAcento);
  const temCab = cab.some(c => c.includes('nome'));
  const col = n => cab.findIndex(c => c.replace(/\s/g, '_').includes(n));
  const idx = temCab ? { codigo: col('codigo'), nome: col('nome'), preco_venda: col('venda') >= 0 ? col('venda') : col('preco'), preco_custo: col('custo'), estoque: col('estoque'), unidade: col('unid'), categoria: col('categ') } :
    { codigo: 0, nome: 1, preco_venda: 2, preco_custo: 3, estoque: 4, unidade: 5, categoria: 6 };
  const rows = [];
  for (const l of linhas.slice(temCab ? 1 : 0)) {
    const c = parse(l), g = k => idx[k] >= 0 ? (c[idx[k]] ?? '') : '';
    if (!g('nome')) continue;
    const codigo = g('codigo').replace(/\D/g, '') || null;
    const ex = codigo && S.porCodigo.get(codigo);
    const row = { id: ex?.id, codigo, nome: g('nome'), preco_venda: r2(num(g('preco_venda'))), ativo: true };
    if (g('preco_custo')) row.preco_custo = r2(num(g('preco_custo')));
    if (g('estoque')) row.estoque = r3(num(g('estoque')));
    const u = semAcento(g('unidade')); row.unidade = u.startsWith('k') ? 'kg' : (ex?.unidade || 'un');
    if (g('categoria')) row.categoria = g('categoria');
    if (!row.id) delete row.id;
    rows.push(row);
  }
  if (!rows.length) return toast('Nenhum produto encontrado na planilha', 'erro');
  const novos = rows.filter(r => !r.id).length;
  if (!await confirmar(`Importar ${rows.length} produtos? (${novos} novos, ${rows.length - novos} atualizados)`, 'Importar')) return;
  try { await API.salvarVarios('produtos', rows); toast(`${rows.length} produtos importados`); }
  catch (e) { toast('Erro na importação: ' + (e.message || e), 'erro', 6000); }
}

// ---------- Importar nota fiscal do fornecedor (XML da NF-e): cadastra os novos e soma o estoque ----------
const gtinOk = c => /^\d{8,14}$/.test(c || '') && !/^0+$/.test(c);
const precoSugerido = (custo, mg) => custo > 0 ? Math.max(0.01, Math.ceil(custo * (1 + mg / 100) * 10) / 10 - 0.01) : 0;
async function importarNFe(arq) {
  if (!arq) return;
  let doc = null; try { doc = new DOMParser().parseFromString(await arq.text(), 'application/xml'); } catch { }
  const tg = (el, n) => el?.getElementsByTagName(n)[0]?.textContent?.trim() || '', fl = s => parseFloat(s) || 0;
  const dets = doc ? [...doc.getElementsByTagName('det')] : [];
  if (!dets.length) return toast('Esse arquivo não é o XML de uma nota fiscal (NF-e)', 'erro', 5000);
  const chNF = (doc.getElementsByTagName('infNFe')[0]?.getAttribute('Id') || '').replace(/\D/g, '');
  const emit = doc.getElementsByTagName('emit')[0], forn = tg(emit, 'xFant') || tg(emit, 'xNome') || 'fornecedor', cnpj = tg(emit, 'CNPJ') || tg(emit, 'CPF'), nNF = tg(doc.getElementsByTagName('ide')[0], 'nNF');
  let feitas = []; try { feitas = JSON.parse(LS.getItem(chave('nfes')) || '[]'); } catch { }
  if (chNF && feitas.includes(chNF) && !await confirmar(`A nota ${nNF} de ${forn} já foi importada neste aparelho. Importar de novo vai somar o estoque outra vez.`, 'Importar mesmo assim', true)) return;
  let mg = num(LS.getItem('mc_margem_padrao') || '30') || 30;
  const itens = dets.map(d => {
    const p = d.getElementsByTagName('prod')[0], eT = tg(p, 'cEANTrib'), e = tg(p, 'cEAN');
    const codigo = gtinOk(eT) ? eT : gtinOk(e) ? e : null;
    const qtd = fl(tg(p, 'qTrib')) || fl(tg(p, 'qCom')), uT = tg(p, 'uTrib') || tg(p, 'uCom');
    const custo = qtd > 0 ? r2(fl(tg(p, 'vProd')) / qtd) : 0, ref = cnpj + ':' + tg(p, 'cProd');
    const ex = (codigo && (S.porCodigo.get(codigo) || S.porCodigo.get(codigo.replace(/^0+/, '')) || S.porCodigoOff?.get(codigo))) || [...S.produtos, ...(S.inativos || [])].find(x => x.ref_fornecedor === ref);
    const nome = tg(p, 'xProd').replace(/\s+/g, ' ');
    return { codigo, nome, qtd: r3(qtd), unidade: /^k/i.test(uT) ? 'kg' : 'un', custo, ref, ex, pv: ex && +ex.preco_venda > 0 ? +ex.preco_venda : precoSugerido(custo, mg), mexeu: false };
  }).filter(i => i.nome && i.qtd > 0);
  const m = abrirModal({
    titulo: `Nota ${nNF || ''} · ${forn}`, larg: true,
    corpo: `<div class="em-dica"><b>${itens.length} produtos na nota · ${itens.filter(i => !i.ex).length} novos</b><span>Confira o preço de venda. Os novos já entram cadastrados e o estoque de todos soma sozinho.</span></div>
      <div class="campo" style="max-width:260px"><label>Acréscimo sobre o custo para os novos (%)</label><input id="nfMg" class="inp" inputmode="decimal" value="${fmtN(mg, 0)}"></div>
      <div class="tabela" id="nfL"></div>`,
    rodape: `<span class="suave" style="margin-right:auto">Custo = valor do item na nota ÷ quantidade</span><button class="bt" data-x>Cancelar</button><button class="bt pri" data-ok>Importar nota</button>`,
  });
  const pinta = () => { $('#nfL', m.el).innerHTML = `<div class="tl cab" style="grid-template-columns:1fr auto auto 110px"><span>Produto</span><span class="dir">Qtd</span><span class="dir">Custo</span><span class="dir">Venda (R$)</span></div>` + itens.map((i, k) => `<div class="tl" style="grid-template-columns:1fr auto auto 110px;align-items:center"><span><b>${esc(i.ex ? i.ex.nome : i.nome)}</b> ${i.ex ? '' : '<span class="tag verde">novo</span>'}<br><small class="suave num">${esc(i.codigo || 'sem código de barras')}</small></span><span class="num dir">${fmtEst(i.qtd, i.unidade)}</span><span class="num dir">${brl(i.custo)}</span><input class="inp num" data-k="${k}" inputmode="decimal" value="${i.pv ? fmtN(i.pv) : ''}"></div>`).join(''); };
  pinta();
  $('#nfL', m.el).addEventListener('input', e => { const k = e.target.dataset.k; if (k != null) { itens[k].pv = r2(num(e.target.value)); itens[k].mexeu = true; } });
  $('#nfMg', m.el).addEventListener('change', e => { mg = num(e.target.value) || 0; try { LS.setItem('mc_margem_padrao', String(mg)); } catch { } itens.forEach(i => { if (!i.ex && !i.mexeu) i.pv = precoSugerido(i.custo, mg); }); pinta(); });
  $('[data-x]', m.el).onclick = () => m.fechar();
  $('[data-ok]', m.el).onclick = async e => {
    const bt = e.currentTarget; bt.disabled = true;
    try {
      for (const i of itens) {
        let p = i.ex;
        if (!p) {
          p = await API.salvar('produtos', { codigo: i.codigo, nome: i.nome, unidade: i.unidade, preco_venda: i.pv > 0 ? i.pv : 0, preco_custo: i.custo, estoque: 0, estoque_min: 0, foto: '', ref_fornecedor: i.ref, ...(i.pv > 0 ? {} : { preco_pendente: true }), ativo: true });
          if (!S.produtos.some(x => x.id === p.id)) S.produtos.push(p); indexar(); if (p.codigo) guardarNoCatalogo(p);
        } else if (i.mexeu && i.pv > 0 && i.pv !== +p.preco_venda) await API.salvar('produtos', { id: p.id, preco_venda: i.pv, preco_pendente: false });
        if (p.desativado) await API.salvar('produtos', { id: p.id, desativado: false });
        await comFila('entradaEstoque', { id: uid(), loja_id: S.loja.id, produto_id: p.id, qtd: i.qtd, custo: i.custo > 0 ? i.custo : null, obs: `Nota ${nNF} · ${forn}`, nfe: chNF || null, operador_nome: S.op.nome, criado_em: agoraISO() });
      }
      if (chNF) try { LS.setItem(chave('nfes'), JSON.stringify([...feitas, chNF].slice(-300))); } catch { }
      m.fechar(); toast(`Nota importada: ${itens.length} produtos no estoque`);
      if (S.pagina === 'produtos') PG.produtos();
    } catch (er) { bt.disabled = false; toast('Erro ao importar: ' + (er.message || er), 'erro', 6000); }
  };
}

/* =====================================================================
   TECLADO GLOBAL
   ===================================================================== */
// Leitor de código bipado fora do caixa (em Produtos, Fiado, Caixa...): vai pro caixa e lança o produto
let bufLeitor = '', ultTecla = 0;
document.addEventListener('keydown', e => {
  const a = document.activeElement, emCampo = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if (!S.op || pilha.length || emCampo || S.pagina === 'vender') { bufLeitor = ''; return; }
  const ag = Date.now(); if (ag - ultTecla > 80) bufLeitor = ''; ultTecla = ag;
  if (/^\d$/.test(e.key)) { bufLeitor += e.key; return; }
  if ((e.key === 'Enter' || e.key === 'Tab') && bufLeitor.length >= 6) {
    e.preventDefault(); const cod = bufLeitor; bufLeitor = '';
    const p = S.porCodigo.get(cod) || S.porCodigo.get(cod.replace(/^0+/, ''));
    if (!S.caixa) { if (p) { toast(`${p.nome} · ${brl(p.preco_venda)} · tem ${fmtEst(p.estoque, p.unidade)}`, 'ok', 4000); bip(true); return; } if (ehDono()) { bip(false); editarProduto(null, { codigo: cod }); } else toast('Código não cadastrado: ' + cod + '. Peça ao dono para cadastrar.', 'aviso', 5000); return; }
    ir('vender'); setTimeout(() => processarCodigo(cod), 50);
  }
}, true);
document.addEventListener('keydown', e => {
  // No PDV o F12 é sempre do Fiscal: com uma janela aberta não faz nada, mas também não abre as ferramentas do navegador
  if (e.key === 'F12' && pdvAtivo()) e.preventDefault();
  if (e.key === 'Escape' && pilha.length) { const t = pilha.at(-1); if (!t.fixo) { e.preventDefault(); t.fechar(); } return; }
  if (!S.op || pilha.length) return;
  if (e.key === 'F12' && pdvAtivo()) return menuFiscal();
  if (e.key === 'F1') { e.preventDefault(); return ir('vender'); }
  if (S.pagina !== 'vender' || !$('#scan')) return;
  const mapa = { F2: 'fin', F3: 'espera', F4: 'qtd', F6: 'preco', F7: 'avulso', F8: 'remover', F9: 'reimprimir', F10: 'chegou', Escape: 'cancelar' };
  if (mapa[e.key]) { e.preventDefault(); return acaoPdv(mapa[e.key]); }
  const a = document.activeElement;
  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) $('#scan').focus();
});

/* =====================================================================
   DEMONSTRAÇÃO: dados de exemplo
   ===================================================================== */
// fotos reais (Wikimedia Commons, licença livre — autores em demo/padaria/CREDITOS.txt e, na tela, creditos.html)
const FOTOS_REAIS = [[/p[aã]o franc/i, 'pao-frances'], [/p[aã]o doce/i, 'pao-doce'], [/p[aã]o de queijo/i, 'pao-de-queijo'], [/p[aã]o de forma/i, 'pao-de-forma'], [/rosca/i, 'rosca-de-coco'],
  [/sonho/i, 'sonho'], [/bolo de chocolate/i, 'bolo-chocolate'], [/bolo de milho/i, 'bolo-milho'], [/torta/i, 'torta-frango'], [/coxinha/i, 'coxinha'], [/pastel/i, 'pastel'], [/esfiha/i, 'esfiha'],
  [/caf[eé] expresso/i, 'cafe-expresso'], [/caf[eé] com leite/i, 'cafe-com-leite'], [/suco de laranja/i, 'suco-laranja'], [/^leite/i, 'leite'], [/manteiga/i, 'manteiga'], [/requeij/i, 'requeijao'],
  [/refrigerante/i, 'refrigerante'], [/mortadela/i, 'mortadela'], [/mussarela|mu[cç]arela/i, 'mussarela'], [/biscoito caseiro/i, 'biscoito']];
const fotoReal = nome => { const f = FOTOS_REAIS.find(([re]) => re.test(nome)); return f ? new URL(`demo/padaria/${f[1]}.jpg`, location.href.replace(/[?#].*$/, '')).href : ''; };
async function semearDemo() {
  const lojaId = 'mercadinho-bom-preco';
  DB.bid = lojaId; S.loja = { id: lojaId };
  const ean = base => { const s = base.split('').reduce((a, n, i) => a + (+n) * (i % 2 ? 3 : 1), 0); return base + ((10 - s % 10) % 10); };
  const hoje = new Date();
  const dv = n => { const d = new Date(hoje); d.setDate(d.getDate() + n); return ymd(d); };
  const P = DEMO_TIPO === 'padaria' ? [
    ['Pão francês', 0.8, 0.35, 250, 60, 'Pães'], ['Pão doce', 1.2, .45, 60, 20, 'Pães'], ['Pão de queijo', 39.9, 22, 4, 1, 'Pães', 'kg', '2'],
    ['Pão de forma 500g', 9.9, 6.8, 14, 5, 'Pães'], ['Rosca de coco', 12, 5.5, 8, 3, 'Doces'], ['Sonho de creme', 4.5, 1.8, 18, 6, 'Doces'],
    ['Bolo de chocolate (fatia)', 6, 2.2, 16, 4, 'Bolos'], ['Bolo de milho inteiro', 25, 11, 3, 1, 'Bolos'], ['Torta de frango (fatia)', 9, 3.8, 10, 3, 'Salgados'],
    ['Coxinha', 5, 1.9, 30, 10, 'Salgados'], ['Pastel de carne', 6, 2.3, 20, 8, 'Salgados'], ['Esfiha de carne', 5, 1.8, 18, 6, 'Salgados'],
    ['Café expresso', 4, 1, 99, 0, 'Lanchonete'], ['Café com leite', 5, 1.4, 99, 0, 'Lanchonete'], ['Suco de laranja 300ml', 7, 2.5, 40, 0, 'Lanchonete'],
    ['Leite integral 1L', 5.49, 4.2, 30, 12, 'Laticínios', null, null, 20], ['Manteiga com sal 200g', 12.9, 9.5, 10, 4, 'Laticínios', null, null, 5], ['Requeijão 200g', 8.9, 6.2, 9, 4, 'Laticínios', null, null, 12],
    ['Refrigerante lata 350ml', 5, 3.2, 48, 24, 'Bebidas'], ['Mortadela fatiada', 24.9, 16.5, 4.5, 1, 'Frios', 'kg', '5', 20], ['Queijo mussarela fatiado', 49.9, 34, 3.2, 1, 'Frios', 'kg', '6', 25], ['Biscoito caseiro', 32, 15, 5, 1, 'Doces', 'kg', '7'],
  ] : [
    ['Arroz branco tipo 1 5kg', 27.9, 22.5, 24, 10, 'Mercearia'], ['Feijão carioca 1kg', 8.49, 6.4, 40, 15, 'Mercearia'],
    ['Açúcar cristal 1kg', 4.99, 3.7, 30, 12, 'Mercearia'], ['Café torrado e moído 250g', 16.9, 12.8, 18, 8, 'Mercearia'],
    ['Óleo de soja 900ml', 7.29, 5.6, 36, 12, 'Mercearia'], ['Leite integral 1L', 5.49, 4.2, 48, 24, 'Laticínios', null, null, 20],
    ['Macarrão espaguete 500g', 4.29, 2.9, 25, 10, 'Mercearia'], ['Farinha de mandioca 1kg', 6.99, 4.8, 3, 10, 'Mercearia'],
    ['Refrigerante cola 2L', 9.99, 7.1, 20, 12, 'Bebidas'], ['Sabão em barra 5 un.', 11.9, 8.4, 12, 6, 'Limpeza'],
    ['Biscoito cream cracker 400g', 5.79, 3.95, 4, 8, 'Mercearia'], ['Manteiga com sal 200g', 12.9, 9.5, 10, 4, 'Laticínios', null, null, 5],
    ['Ovos brancos', 0.9, 0.6, 180, 72, 'Hortifruti', null, null, 12], ['Detergente 500ml', 2.79, 1.85, 30, 12, 'Limpeza'],
    ['Papel higiênico 12 rolos', 19.9, 14.5, 9, 6, 'Higiene'], ['Cerveja lata 350ml', 4.49, 3.2, 72, 24, 'Bebidas'],
    ['Água mineral 1,5L', 3.49, 1.9, 0, 12, 'Bebidas'], ['Iogurte morango 170g', 2.99, 1.95, 14, 6, 'Laticínios', null, null, -1],
    ['Pão francês', 16.9, 9, 20, 0, 'Padaria', 'kg', '1'], ['Queijo coalho', 42.9, 30, 6.5, 2, 'Frios', 'kg', '2', 25],
    ['Banana prata', 6.99, 4, 18, 5, 'Hortifruti', 'kg', '3'], ['Carne moída de 1ª', 39.9, 29, 8.2, 3, 'Açougue', 'kg', '4', 3],
    ['Mortadela fatiada', 24.9, 16.5, 4.5, 1, 'Frios', 'kg', '5', 20], ['Presunto fatiado', 39.9, 27, 3.2, 1, 'Frios', 'kg', '6', 18], ['Tomate', 8.99, 5.2, 12, 3, 'Hortifruti', 'kg', '7'],
  ];
  const produtos = P.map((x, i) => ({
    id: uid(), loja_id: lojaId, codigo: x[6] === 'kg' || (DEMO_TIPO === 'padaria' && !/Laticínios|Bebidas/.test(x[5]) && !/forma/i.test(x[0])) ? null : ean('789' + String(100000000 + i * 7919 + 4321).slice(-9)), nome: x[0],
    preco_venda: x[1], preco_custo: x[2], estoque: x[3], estoque_min: x[4], categoria: x[5], unidade: x[6] || 'un', codigo_balanca: x[7] ? String(x[7]).padStart(5, '0') : null,
    validade: x[8] != null ? dv(x[8]) : null, ativo: true, criado_em: agoraISO(), foto: fotoReal(x[0]) || fotoDemo(x[0], i),
    ...(x[0] === 'Ovos brancos' ? { preco_dz: 9.9 } : x[0] === 'Banana prata' ? { preco_dz: 5, kg_dz: 1.4 } : DEMO_TIPO === 'padaria' && x[0] === 'Pão de queijo' ? { dois_modos: true, preco_alt: 2.5, kg_un: .05 } : {}),
  }));
  const C = [['Maria do Carmo', '(74) 99812-3344', 'Rua da Igreja, 45', 300, 86.4], ['João da Oficina', '(74) 99901-2211', 'Av. Beira Rio', 250, 241.1], ['Antônia Ribeiro', '(74) 99777-5566', '', 150, 0], ['Raimundo Nonato', '(74) 98855-0101', 'Povoado Brejo', 0, 37.8], ['Francisca Lima', '(74) 99620-7788', '', 200, 152.35]];
  const clientes = C.map(x => ({ id: uid(), loja_id: lojaId, nome: x[0], telefone: x[1], endereco: x[2] || null, limite: x[3], saldo: x[4], ativo: true, criado_em: agoraISO() }));
  const fiado_movs = [];
  for (const c of clientes) if (c.saldo > 0) {
    let resto = c.saldo, n = 0;
    while (resto > 0.01) { const v = n < 2 ? r2(Math.min(resto, 20 + Math.random() * 60)) : r2(resto); const d = new Date(hoje); d.setDate(d.getDate() - (12 - n * 4)); d.setHours(9 + n * 3, 15); fiado_movs.push({ id: uid(), loja_id: lojaId, cliente_id: c.id, tipo: 'compra', valor: v, operador_nome: 'Caixa 1', criado_em: d.toISOString() }); resto = r2(resto - v); n++; }
  }
  // histórico de 30 dias (um caixa por dia, fechado à noite) para os relatórios e o app do dono parecerem de um mercado de verdade
  const vendas = [], caixas = [], pesos = [['dinheiro', .38], ['pix', .4], ['debito', .14], ['credito', .08]];
  const sorteiaForma = () => { let r = Math.random(); for (const [f, p] of pesos) { if ((r -= p) <= 0) return f; } return 'dinheiro'; };
  // os que mais saem num mercadinho (peso maior = sai mais)
  const POP = [[/pão francês/i, 9], [/cerveja/i, 7], [/refrigerante/i, 5], [/arroz/i, 4], [/feijão/i, 4], [/açúcar/i, 4], [/leite/i, 5], [/óleo/i, 3], [/café/i, 4], [/ovos/i, 3], [/macarrão/i, 3], [/banana|tomate/i, 3], [/mortadela|presunto|queijo/i, 3], [/biscoito/i, 3], [/coxinha|pastel|esfiha|salgado/i, 6], [/bolo|sonho|rosca|pão doce/i, 4]];
  const pesoP = produtos.map(p => (POP.find(([re]) => re.test(p.nome)) || [, 1.5])[1]), somaP = pesoP.reduce((a, b) => a + b, 0);
  const sorteiaP = () => { let r = Math.random() * somaP; for (let k = 0; k < produtos.length; k++) { if ((r -= pesoP[k]) <= 0) return produtos[k]; } return produtos[0]; };
  const hora = () => { const r = Math.random(); return r < .3 ? 7 + Math.floor(Math.random() * 3) : r < .55 ? 10 + Math.floor(Math.random() * 3) : r < .7 ? 13 + Math.floor(Math.random() * 3) : 16 + Math.floor(Math.random() * 5); };
  const operadores = ['Ana Paula', 'Ana Paula', 'Ana Paula', MARCA_DEMO?.dono || 'José Carlos (dono)'];
  for (let d = 30; d >= 0; d--) {
    const dia = new Date(hoje); dia.setDate(dia.getDate() - d); const dow = dia.getDay(), dm0 = dia.getDate();
    let n = Math.round((26 + Math.random() * 10) * (dow === 6 ? 1.35 : dow === 0 ? .8 : dow === 5 ? 1.15 : 1) * (dm0 <= 10 ? 1.18 : 1) * (1 + (30 - d) * .004));
    const op = operadores[d % operadores.length], cx = d > 0 ? { id: uid(), loja_id: lojaId, operador_id: 'demo', operador_nome: op, aberto_em: new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 6, 55).toISOString(), valor_inicial: 100, status: 'fechado' } : { id: uid(), loja_id: lojaId, operador_id: DB.user?.email || 'demo', operador_nome: MARCA_DEMO?.dono || op, aberto_em: new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 6, 55).toISOString(), valor_inicial: 100, status: 'aberto' };
    const doDia = [];
    for (let k = 0; k < n; k++) {
      const quando = new Date(dia); quando.setHours(hora(), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));
      if (quando > hoje) continue;
      const itens = [], ni = 1 + Math.floor(Math.random() * (Math.random() < .2 ? 9 : 4));
      for (let j = 0; j < ni; j++) {
        const p = sorteiaP(), ja = itens.find(x => x.produto_id === p.id);
        if (+p.preco_dz > 0 && Math.random() < .65) { if (ja) continue; const dzq = Math.random() < .25 ? .5 : 1 + Math.floor(Math.random() * 2), f = p.unidade === 'kg' ? p.kg_dz : 12; itens.push({ produto_id: p.id, codigo: p.codigo || '', nome: p.nome, unidade: 'dz', fator: f, qtd: dzq, preco: p.preco_dz, custo: r2(p.preco_custo * f), total: r2(dzq * p.preco_dz) }); continue; }
        const qtd = p.unidade === 'kg' ? r3(0.15 + Math.random() * (/pão/i.test(p.nome) ? .6 : 1.2)) : 1 + Math.floor(Math.random() * (Math.random() < .25 ? 4 : 2));
        if (ja) { ja.qtd = r3(ja.qtd + qtd); ja.total = r2(ja.qtd * ja.preco); continue; }
        itens.push({ produto_id: p.id, codigo: p.codigo || '', nome: p.nome, unidade: p.unidade, qtd, preco: p.preco_venda, custo: p.preco_custo, total: r2(qtd * p.preco_venda) });
      }
      const total = r2(soma(itens, i => i.total)), forma = sorteiaForma();
      const pago = forma === 'dinheiro' ? (Math.random() < .35 ? total : Math.ceil(total / (total > 40 ? 50 : 10)) * (total > 40 ? 50 : 10)) : total;
      const v = { id: uid(), loja_id: lojaId, caixa_id: cx?.id || null, operador_nome: op, cliente_id: null, cliente_nome: null, itens, subtotal: total, desconto: 0, total, pagamentos: [{ forma, valor: pago }], troco: r2(pago - total), status: 'ok', criado_em: quando.toISOString() };
      vendas.push(v); doDia.push(v);
    }
    if (cx.status === 'aberto') { caixas.push(cx); try { LS.setItem(`mc_caixa_${lojaId}`, cx.id); } catch { } } else { const r = calcularCaixa(cx, { vendas: doDia, movs: [], fiado: [] }), erro = Math.random() < .2 ? r2((Math.random() - .5) * 6) : 0;
      caixas.push({ ...cx, fechado_em: new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), 20, 35).toISOString(), fechado_por: op, esperado_dinheiro: r.esperado, valor_contado: r2(r.esperado + erro), obs: null, resumo: r }); }
  }
  const grava = (col, arr) => DB._lwrite(col, Object.fromEntries(arr.map(x => [x.id, x])));
  if (DEMO_TIPO === 'padaria') { const dd = n => { const d = new Date(hoje); d.setDate(d.getDate() + n); return ymd(d); };
    grava('encomendas', [['Maria do Carmo', '74998123344', 0, '16:00', 'Bolo de chocolate 2 kg com recheio de morango\nEscrever: Parabéns Ana 15 anos', 120, 60, 'pronta'], ['João da Oficina', '74999012211', 0, '18:30', '100 salgados fritos (coxinha, kibe e bolinha de queijo)', 85, 40, 'aberta'],
      ['Antônia Ribeiro', '74997775566', 1, '09:00', 'Bolo de milho inteiro + 2 roscas de coco', 49, 0, 'aberta'], ['Escola Municipal', '', 2, '07:30', '200 pães de queijo pequenos pro café da manhã', 140, 70, 'aberta']]
      .map(([cliente, telefone, n, hora, itens, valor, sinal, status]) => ({ id: uid(), cliente, telefone, data: dd(n), hora, itens, valor, sinal, status, ativo: true, criado_em: agoraISO() })));
    // produção de hoje (fornadas e uma sobra) pra tela Produção
    const pp = n => produtos.find(x => x.nome === n), hoj = h => { const d = new Date(hoje); d.setHours(+h.split(':')[0], +h.split(':')[1], 0, 0); return d.toISOString(); };
    const fm = [['Pão francês', 150, '05:30'], ['Pão de queijo', 2.5, '06:10'], ['Pão doce', 40, '06:20'], ['Coxinha', 30, '08:40'], ['Pão francês', 100, '10:30'], ['Esfiha de carne', 24, '11:00'], ['Pão francês', 120, '15:30']]
      .filter(([n, , h]) => pp(n) && hoj(h) <= hoje.toISOString()).map(([n, q, h]) => ({ id: uid(), loja_id: lojaId, produto_id: pp(n).id, nome: n, qtd: q, tipo: 'producao', operador_nome: 'Seu Zé (forneiro)', criado_em: hoj(h) }));
    if (pp('Pão doce') && hoj('07:00') <= hoje.toISOString()) fm.push({ id: uid(), loja_id: lojaId, produto_id: pp('Pão doce').id, nome: 'Pão doce', qtd: 6, tipo: 'perda', destino: 'farinha', operador_nome: 'Ana Paula', criado_em: hoj('07:00') });
    grava('estoque_movs', fm); }
  grava('produtos', produtos); grava('clientes', clientes); grava('fiado_movs', fiado_movs); grava('vendas', vendas); grava('caixas', caixas);
  const dm = n => { const d = new Date(hoje); d.setDate(d.getDate() - n); return ymd(d); };
  const desp = [['Aluguel', 'Aluguel do ponto', 1200, 25], ['Salários', 'Ana Paula (quinzena)', 750, 25], ['Energia', 'Conta de luz (Coelba)', 386.4, 20], ['Água', 'Embasa', 92.3, 18], ['Internet e telefone', 'Internet', 99.9, 15],
    ['Compra de mercadoria', 'Atacadão (mercearia)', 2140, 27], ['Compra de mercadoria', 'Distribuidora de bebidas', 1380, 20], ['Compra de mercadoria', 'Frios e laticínios', 690, 13], ['Compra de mercadoria', 'Atacadão (mercearia)', 1960, 6],
    ['Salários', 'Ana Paula (quinzena)', 750, 10], ['Maquininha e banco', 'Taxas da maquininha', 164.8, 2], ['Embalagens e limpeza', 'Sacolas e produtos de limpeza', 58, 8], ['Gás e combustível', 'Gasolina da moto (entregas)', 120, 4], ['Manutenção', 'Conserto do freezer', 180, 16]];
  grava('despesas', desp.map(([categoria, descricao, valor, n]) => ({ id: uid(), categoria, descricao, valor, data: dm(n), forma: 'Pix', criado_em: agoraISO() })));
  // contas em aberto: sem o campo "data", por isso só viram gasto quando o dono toca em "Paguei"
  const cts = DEMO_TIPO === 'padaria' ? [['Compra de mercadoria', 'Farinha de trigo (moinho)', 840, 1, ''], ['Gás e combustível', 'Gás do forno', 260, 0, ''], ['Energia', 'Conta de luz', 612.4, 4, 'mes'], ['Aluguel', 'Aluguel do ponto', 1200, 9, 'mes'], ['Internet e telefone', 'Internet', 99.9, -2, 'mes']]
    : [['Compra de mercadoria', 'Distribuidora de bebidas', 1290, 1, ''], ['Energia', 'Conta de luz', 386.4, 4, 'mes'], ['Aluguel', 'Aluguel do ponto', 1200, 9, 'mes'], ['Internet e telefone', 'Internet', 99.9, -2, 'mes']];
  grava('despesas', cts.map(([categoria, descricao, valor, n, repete]) => { const venc = dm(-n), serie = uid(); return { id: serie + '_' + venc, serie, categoria, descricao, valor, venc, dia: +venc.slice(8), repete, aberta: true, criado_em: agoraISO() }; }));
  await DB.set('/mercadinhos', lojaId, { ...(DEMO_LOJA || DEMO_TIPO ? { logo: LOGO_DEMO() } : { logo: '' }), nome: DEMO_LOJA || (DEMO_TIPO === 'padaria' ? 'Padaria Modelo' : 'Mercadinho HR'), telefone: '(74) 99999-0000', whatsapp: '5574999990000', cidade: 'Pilão Arcado - BA', pix: '74999990000', pix_nome: DEMO_LOJA || (DEMO_TIPO === 'padaria' ? 'Padaria Modelo' : 'Mercadinho Bom Preço'), endereco: 'Rua Principal, 100, Centro', cnpj: '', config: { ...(DEMO_LOJA || DEMO_TIPO ? { cor: COR_DEMO, ...(window.HRCara ? { corFundo: HRCara.amb } : {}) } : {}), ...(DEMO_TIPO === 'padaria' ? { segmento: 'padaria' } : {}) }, pinDono: await criarHashPin('1234'), donoEmail: DB.user.email, criadoEm: agoraISO() }, false);
  await DB.set('/acessos', DB.user.email, { bid: lojaId, papel: 'dono', nome: DB.user.nome, sistema: 'mercadinho' }, false);
  await DB.set('/acessos', 'ana.caixa@gmail.com', { bid: lojaId, papel: 'atendente', nome: 'Ana Paula', sistema: 'mercadinho' }, false);
}


/* =====================================================================
   DEMONSTRAÇÃO AO VIVO — "dia agitado": a Ana Paula atende sozinha no caixa
   Só na demonstração. Clientes chegam o tempo todo (mais no pico), o que sai muda com a hora
   (manhã: pão e café; almoço: salgado e refri; tarde: bolo e café; noite: pão, leite e frios),
   fornadas saem pelo relógio, comandas abrem e fecham, encomenda chega, fiado anda — e
   relatórios, caixa, produção e tela do cliente vão se atualizando sozinhos.
   Se a pessoa mexer, o robô espera 20 s parado pra não atrapalhar.
   ===================================================================== */
const VIVO = { on: false, t: 0, mexeu: 0, ocupado: false, n: 0, total: 0, ultForno: 0, ultRepinta: 0 };
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => addEventListener(ev, e => { if (e.isTrusted && !e.target?.closest?.('#vivoChip')) VIVO.mexeu = Date.now(); }, { passive: true, capture: true }));
const vivoQuieto = () => { const a = document.activeElement; return Date.now() - VIVO.mexeu > 20000 && !pilha.length && S.tour == null && !document.hidden && !(a && a.id !== 'scan' && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); };
const sorteio = arr => { const s = arr.reduce((a, x) => a + x[1], 0); let r = Math.random() * s; for (const x of arr) if ((r -= x[1]) <= 0) return x[0]; return arr[0][0]; };
// o que mais sai em cada hora do dia
function pesoHora(p, h) {
  const n = semAcento(p.nome || '').toLowerCase(), pad = ehPadaria();
  const manha = h < 10, almoco = h >= 10 && h < 14, tarde = h >= 14 && h < 18, noite = h >= 18;
  if (/pao frances/.test(n)) return manha ? 14 : noite ? 12 : tarde ? 7 : 4;
  if (/cafe/.test(n)) return manha ? 9 : tarde ? 7 : 2;
  if (/pao de queijo|pao doce/.test(n)) return manha ? 6 : tarde ? 5 : 2;
  if (/coxinha|pastel|esfiha|torta|salgad/.test(n)) return almoco ? 9 : tarde ? 6 : noite ? 3 : 1;
  if (/refrigerante|suco|cerveja/.test(n)) return almoco ? 7 : noite ? 6 : 3;
  if (/bolo|sonho|rosca|biscoito/.test(n)) return tarde ? 7 : manha ? 3 : 4;
  if (/leite|manteiga|requeij|mortadela|mussarela|queijo|presunto/.test(n)) return manha || noite ? 5 : 2;
  return pad ? 1.5 : 3;
}
const qtdPadrao = p => { const n = semAcento(p.nome || '').toLowerCase();
  if (p.unidade === 'kg') return r3(/pao de queijo|biscoito/.test(n) ? .2 + Math.random() * .4 : .15 + Math.random() * .35);
  if (/pao frances/.test(n)) return sorteio([[4, 3], [5, 3], [6, 4], [8, 2], [10, 3], [12, 1], [20, 1]]);
  if (/pao doce|coxinha|pastel|esfiha|sonho/.test(n)) return sorteio([[1, 5], [2, 4], [3, 2], [6, 1]]);
  return Math.random() < .8 ? 1 : 2; };
function montarCompra() {
  const h = new Date().getHours(), ps = S.produtos.filter(p => p.ativo !== false && +p.preco_venda > 0);
  if (!ps.length) return [];
  const pesos = ps.map(p => [p, pesoHora(p, h)]), its = [], n = sorteio([[1, 3], [2, 4], [3, 3], [4, 1.5], [6, .5]]);
  for (let i = 0; i < n; i++) {
    const p = sorteio(pesos); if (its.some(x => x.p.id === p.id)) continue;
    const q = qtdPadrao(p);
    if (p.unidade !== 'kg' && (+p.estoque || 0) - q < 2 && !/pao frances/i.test(semAcento(p.nome))) continue;   // sem estoque o robô não vende
    its.push({ p, q });
  }
  return its;
}
const itemDe = (p, q) => { const pr = precoHoje(p); return { k: uid(), produto_id: p.id, codigo: p.codigo || '', nome: p.nome, foto: p.foto || '', unidade: p.unidade || 'un', qtd: q, preco: pr, custo: +p.preco_custo || 0, total: r2(q * pr) }; };
function pagamentoDe(total) {
  const f = sorteio([['pix', 42], ['dinheiro', 30], ['debito', 16], ['credito', 7], ['fiado', modOn('fiado') ? (ehPadaria() ? 5 : 6) : 0]]);
  if (f === 'fiado') { const c = S.clientes.filter(c => +c.limite > 0 && (+c.saldo || 0) + total <= +c.limite); if (c.length) return { forma: 'fiado', cli: c[Math.floor(Math.random() * c.length)] }; return { forma: 'pix' }; }
  return { forma: f };
}
async function vivoVenda(itens, comandaId) {
  if (!itens.length || !S.caixa) return;
  const total = r2(soma(itens, i => i.total)), pg = pagamentoDe(total);
  const pago = pg.forma === 'dinheiro' ? (Math.random() < .4 ? total : Math.ceil(total / (total > 40 ? 50 : total > 15 ? 20 : 10)) * (total > 40 ? 50 : total > 15 ? 20 : 10)) : total;
  const v = { id: uid(), loja_id: S.loja.id, caixa_id: S.caixa.id, operador_nome: 'Ana Paula', cliente_id: pg.cli?.id || null, cliente_nome: pg.cli?.nome || null,
    itens: itens.map(({ k, em, ...r }) => r), subtotal: total, desconto: 0, total, pagamentos: [{ forma: pg.forma, valor: pago }], troco: r2(pago - total), status: 'ok', criado_em: agoraISO(), demo_vivo: true };
  await comFila('registrarVenda', v);
  if (comandaId) API.salvar('comandas', { id: comandaId, status: 'paga', venda_id: v.id, paga_em: agoraISO() }).catch(() => { });
  VIVO.n++; VIVO.total = r2(VIVO.total + total); try { LS.setItem('mc_vivo_n_' + ymd(new Date()), VIVO.n); } catch { }
  return v;
}
// venda que o cliente da demonstração VÊ: os itens entram no caixa um a um, depois paga
async function vivoVendaNaTela() {
  const compra = montarCompra(); if (!compra.length) return;
  for (const { p, q } of compra) { if (!vivoQuieto() || S.pagina !== 'vender') break; await adicionar(p, q); await espera(650 + Math.random() * 500); }
  if (!S.carrinho.length) return;
  if (!vivoQuieto() || S.pagina !== 'vender') return;   // a pessoa começou a mexer: deixa o carrinho com ela
  await espera(700);
  const v = await vivoVenda(S.carrinho.map(i => ({ ...i })));
  S.carrinho = []; S.destaque = null; renderCarrinho();
  if (v) { window.HREfeitos?.vitoria(NOME_FORMA[v.pagamentos[0].forma], { sub: brl(v.total), tempo: 1100, leve: 1 }); avisarCliente({ fim: { total: brl(v.total), troco: v.troco > 0 ? brl(v.troco) : '' } }); setTimeout(() => { if (!S.carrinho.length) avisarCliente(); }, 4000); }
}
// fornadas: no horário de cada uma (e quando o pão francês está acabando)
const FORNADAS = [['Pão francês', 150, 5.5], ['Pão de queijo', 2.5, 6.2], ['Pão doce', 40, 6.3], ['Coxinha', 30, 8.7], ['Pão francês', 100, 10.5], ['Esfiha de carne', 24, 11], ['Pastel de carne', 20, 11.5], ['Bolo de chocolate (fatia)', 16, 14], ['Pão francês', 120, 15.5], ['Sonho de creme', 18, 16], ['Pão francês', 100, 17.5]];
async function vivoForno() {
  if (!ehPadaria()) return false;
  const hoje = ymd(new Date()), agora = new Date(), hh = agora.getHours() + agora.getMinutes() / 60;
  // as fornadas que já passaram da hora vieram prontas na demonstração: conta só as próximas
  const feitas = JSON.parse(LS.getItem('mc_vivo_fornos_' + hoje) || 'null') ?? FORNADAS.map((x, i) => x[2] <= hh ? i : -1).filter(i => i >= 0);
  let f = FORNADAS.find((x, i) => x[2] <= hh && !feitas.includes(i));
  const pf = S.produtos.find(p => /p[aã]o franc/i.test(p.nome));
  if (!f && pf && (+pf.estoque || 0) < 40 && Date.now() - VIVO.ultForno > 60000) f = ['Pão francês', 120, -1];
  if (!f) return false;
  const p = S.produtos.find(x => x.nome === f[0]); if (!p) { feitas.push(FORNADAS.indexOf(f)); LS.setItem('mc_vivo_fornos_' + hoje, JSON.stringify(feitas)); return false; }
  if (f[2] >= 0) { feitas.push(FORNADAS.indexOf(f)); LS.setItem('mc_vivo_fornos_' + hoje, JSON.stringify(feitas)); }
  VIVO.ultForno = Date.now();
  await comFila('movProducao', { id: uid(), loja_id: S.loja.id, produto_id: p.id, nome: p.nome, qtd: f[1], tipo: 'producao', operador_nome: 'Seu Zé (forneiro)', criado_em: agoraISO() });
  marcarQuente(p.id); toast(`Saiu fornada: ${p.unidade === 'kg' ? fmtEst(f[1], 'kg') : f[1]} ${esc(p.nome)}`, 'ok', 3200);
  return true;
}
// comanda: cliente pega a comanda no balcão, consome e paga depois
async function vivoComanda() {
  if (!ehPadaria()) return false;
  const abertas = cmdAbertas().filter(c => c.demo_vivo), idade = c => Date.now() - new Date(c.criado_em);
  // quem senta: pede no balcão → a atendente leva na cadeira (entregue) → paga na saída
  // a atendente pega na vitrine, esquenta o salgado e leva na cadeira (rápido)
  const levar = abertas.find(c => c.preparo && c.preparo !== 'entregue' && idade(c) > 12000);
  if (levar) { levar.preparo = 'entregue'; await API.salvar('comandas', { id: levar.id, preparo: 'entregue' }); toast(`Entregue na ${esc(String(levar.nome).split(' · ')[0])}`, 'ok', 2400); return true; }
  const velha = abertas.find(c => c.preparo === 'entregue' && idade(c) > 70000);
  if (velha?.itens?.length) { await vivoVenda(velha.itens.map(i => ({ ...i, comanda_id: velha.id })), velha.id); toast(`Comanda ${velha.numero} paga no caixa · ${brl(totalCmd(velha))}`, 'ok', 2600); return true; }
  if (abertas.length >= 6) return false;
  const usados = new Set(cmdAbertas().map(c => +c.numero)); let num = 1 + Math.floor(Math.random() * 30); while (usados.has(num)) num++;
  const ocup = new Set(abertas.map(c => c.cadeira)); let cad = 1 + Math.floor(Math.random() * 12); while (ocup.has(cad)) cad = cad % 12 + 1;
  const nomes = ['Seu João', 'Dona Rita', 'Pedro', 'Carla', 'Seu Zé', 'Mariana', 'Toinho', 'Lúcia', ''];
  const nm = nomes[Math.floor(Math.random() * nomes.length)];
  // quem senta pede de comer e beber: café/suco + salgado/bolo
  const ps = S.produtos.filter(p => p.ativo !== false && +p.preco_venda > 0), acha = re => { const l = ps.filter(p => re.test(semAcento(p.nome).toLowerCase())); return l[Math.floor(Math.random() * l.length)]; };
  const h = new Date().getHours(), beb = acha(h >= 10 && h < 15 ? /suco|refrigerante|cafe/ : /cafe|suco/), com = acha(Math.random() < .7 ? /coxinha|pastel|esfiha|torta|pao de queijo/ : /bolo|sonho|pao de queijo/);
  const its = [beb && itemDe(beb, 1), com && itemDe(com, com.unidade === 'kg' ? .15 : Math.random() < .3 ? 2 : 1), Math.random() < .25 && acha(/cafe|suco/) && itemDe(acha(/cafe|suco/), 1)].filter(Boolean);
  if (!its.length) return false;
  const c = { id: uid(), numero: num, cadeira: cad, nome: `Cadeira ${cad}${nm ? ' · ' + nm : ''}`, itens: its, status: 'aberta', preparo: 'levar', operador_nome: 'Ana Paula', criado_em: agoraISO(), demo_vivo: true };
  S.comandas = [...(S.comandas || []), c]; await API.salvar('comandas', c);
  if (!pilha.length) toast(`Pedido no balcão: ${esc(c.nome)}, ${its.map(i => esc(i.nome)).join(', ')}`, 'ok', 2600); // não cobre o pagamento nem outra janela aberta
  return true;
}
async function vivoEncomenda() {
  if (!ehPadaria() || Math.random() > .25) return false;
  const E = [['Lúcia', 'Bolo de milho inteiro pra amanhã cedo', 25, 1, '08:00'], ['Escola Pequeno Príncipe', '50 pães de queijo pro lanche', 35, 1, '09:30'], ['Seu Valdir', '30 salgados sortidos fritos', 45, 0, '17:30'], ['Marta', 'Bolo de chocolate 1 kg', 60, 2, '15:00'], ['Igreja', '100 pães franceses', 80, 0, '18:00']];
  const e = E[Math.floor(Math.random() * E.length)], d = new Date(); d.setDate(d.getDate() + e[3]);
  await API.salvar('encomendas', { id: uid(), cliente: e[0], telefone: '', data: ymd(d), hora: e[4], itens: e[1], valor: e[2], sinal: Math.random() < .5 ? r2(e[2] / 2) : 0, status: 'aberta', criado_em: agoraISO() });
  toast(`Nova encomenda: ${esc(e[0])}`, 'ok', 2600);
  return true;
}
async function vivoTique() {
  if (!VIVO.on || VIVO.ocupado || !S._montado || !S.caixa || pdvAtivo()) return;
  VIVO.ocupado = true;
  try {
    const r = Math.random();
    if (modOn('producao') && await vivoForno()) { }
    else if (r < .4 && modOn('comandas') && await vivoComanda()) { }
    else if (r < .43 && modOn('encomendas') && await vivoEncomenda()) { }
    else if (S.pagina === 'vender' && vivoQuieto() && !S.carrinho.length) await vivoVendaNaTela();
    else { const its = montarCompra().map(({ p, q }) => itemDe(p, q)); await vivoVenda(its); }
    pintarVivo();
    // as outras telas acompanham (relatórios e gráficos a cada ~10 s pra não piscar)
    const pg = S.pagina, lenta = pg === 'relatorios';
    if (pg !== 'vender' && vivoQuieto() && PG[pg] && Date.now() - VIVO.ultRepinta > (lenta ? 10000 : 8000)) { VIVO.ultRepinta = Date.now(); const y = $('#main')?.scrollTop || 0; await PG[pg](); requestAnimationFrame(() => { const m = $('#main'); if (m) m.scrollTop = y; }); }
  } catch (e) { console.warn('demo ao vivo', e); }
  finally { VIVO.ocupado = false; }
}
function agendarVivo() {
  clearTimeout(VIVO.t); if (!VIVO.on) return;
  const h = new Date().getHours(), pico = (h >= 6 && h < 9) || (h >= 11 && h < 13) || (h >= 16 && h < 19);
  VIVO.t = setTimeout(async () => { await vivoTique(); agendarVivo(); }, (pico ? 2200 : 3200) + Math.random() * 2200);
}
function pintarVivo() {
  const b = $('#vivoChip'); if (!b) return;
  b.classList.toggle('pausado', !VIVO.on);
  b.innerHTML = VIVO.on ? `<i class="vivo-p"></i><span>Ao vivo</span><small class="num">${VIVO.n} atendido${VIVO.n === 1 ? "" : "s"}</small>` : `<i class="vivo-p"></i><span>Pausado</span><small>tocar pra ligar</small>`;
  b.title = VIVO.on ? 'Dia agitado simulado: a Ana Paula está atendendo no caixa. Toque para pausar.' : 'Toque para o caixa voltar a atender sozinho';
}
function ligarVivo(on) {
  VIVO.on = on; try { LS.setItem('mc_vivo', on ? '1' : '0'); } catch { }
  pintarVivo(); agendarVivo();
  if (on) toast('Dia agitado ligado: o caixa atende sozinho. Se você mexer, ele espera.', 'ok', 3500);
}
function montarVivo() {
  if (!DEMO || window.top !== window) return;   // no app do dono (iframe) não roda
  if (!$('#vivoChip')) { const b = document.createElement('button'); b.id = 'vivoChip'; b.className = 'vivo-chip'; b.onclick = () => ligarVivo(!VIVO.on); ($('#btTour') || $('#status'))?.after(b); }
  if (!VIVO._ini) { VIVO._ini = true; VIVO.on = LS.getItem('mc_vivo') !== '0'; VIVO.n = +LS.getItem('mc_vivo_n_' + ymd(new Date())) || 0; VIVO.mexeu = Date.now() - 12000; agendarVivo(); }
  pintarVivo();
}

/* =====================================================================
   MODO APRESENTAÇÃO (só na demonstração) — passo a passo guiado pro dono
   ===================================================================== */
const espera = ms => new Promise(r => setTimeout(r, ms));
const prodCod = () => S.produtos.filter(p => p.codigo && +p.preco_venda > 0 && p.unidade !== 'kg' && +p.estoque > 6);
async function digitarScan(txt) {
  if (S.pagina !== 'vender') ir('vender');
  const i = $('#scan'); if (!i) return;
  i.focus(); i.value = '';
  for (const ch of txt) { i.value += ch; await espera(45); }
  await espera(220); i.value = ''; await processarCodigo(txt);
}
const linkDonoDemo = linkDono;
// a demonstração já abre convidando pra apresentação (uma vez por visita)
const conviteVisto = () => { try { return sessionStorage.getItem('mc_convite') === '1'; } catch { return true; } };
const visivel = q => [...$$(q)].find(e => e.getClientRects().length);
// "Me mostrar" de cada card: explica só a tela aberta, apontando cada botão
const PASSOS_TELA = {
  pdv: [
    { alvo: '.scan', t: 'Bipou, entrou', x: 'O leitor lança o produto com o preço certo. Sem código? Digite o começo do nome e aperte Enter.' },
    { alvo: '#rapidos', t: 'Sem código: um toque', x: 'Pão, fruta e o que é por quilo ficam em botões. No de quilo, digite o valor da balança ou o peso.' },
    { alvo: '#itens', t: 'A lista da venda', x: 'Cada item com quantidade e valor. Lançou errado? Corrija na hora; depois de 3 minutos pede a senha do dono.' },
    { alvo: '.totbox', t: 'Total que se lê de longe', x: 'Letra grande pra quem atende e pra quem compra. O total soma sozinho a cada item.' },
    { alvo: '#btFin', t: 'Receber', x: '<kbd>F2</kbd> abre o pagamento: dinheiro com troco calculado, cartão ou Pix, pela placa do balcão ou pela maquininha.' },
    { alvo: '.pdvk', t: 'Tudo pelo teclado', x: 'Quem está no caixa nem pega no mouse. Cada tecla mostra o que faz, e também dá pra tocar.' },
    { alvo: '#btFiscal', t: 'Fiscal: só com senha', x: 'Cancelar venda, mudar preço e sair desta tela pedem a senha do dono (<kbd>F12</kbd>). Ninguém mexe escondido.' },
  ],
  vender: [
    { alvo: '.scan', t: 'Comece por aqui', x: 'Bipe o código ou digite o nome. Vários iguais? Digite <b>3*</b> e bipe um só.' },
    { alvo: '#rapidos', t: 'Sem código: um toque', x: 'O que não tem código de barras fica em botões. No de quilo, digite o valor da balança ou o peso.' },
    { alvo: '#btFin', t: 'Receber', x: '<kbd>F2</kbd> fecha a venda e baixa o estoque sozinho. Aceita dinheiro, cartão e Pix.' },
    { alvo: '#btFin', t: 'Cada um paga a sua parte', x: 'Mesa de quatro? Em <b>Dividir a conta</b>, cada um paga do seu jeito: Pix, dinheiro ou cartão.', se: () => modOn('dividir') },
    { alvo: '#btEspera', t: 'Cliente esqueceu algo?', x: '<kbd>F3</kbd> guarda a venda e libera o caixa pro próximo da fila. Depois é só puxar de volta.' },
    { alvo: '[data-a=preco]', t: 'Quanto custa?', x: '<kbd>F6</kbd> mostra o preço sem lançar na venda.' },
    { alvo: '[data-a=comanda]', t: 'Puxar comanda', x: 'Quem comeu sentado paga na saída: digite o número e a conta entra pronta no caixa.', se: () => ehPadaria() && modOn('comandas') },
    { alvo: '[data-a=chegou]', t: 'Chegou mercadoria', x: '<kbd>F10</kbd>, a quantidade com <b>*</b> e bipe uma unidade. Ex.: <b>30*</b> soma 30 no estoque.' },
    { alvo: '#btPdv', t: 'Modo PDV', x: 'Pro computador fixo do caixa: a tela fica só com a venda, em letras grandes.' },
  ],
  produtos: [
    { alvo: '#pB', t: 'Ache qualquer produto', x: 'Digite o nome ou a categoria: aparece o preço e quanto tem no estoque.' },
    { alvo: '#main .chips', t: 'O que precisa de atenção', x: 'Os filtros separam o que está acabando e o que está perto de vencer.' },
    { alvo: '#pEnt', t: 'Entrada sem digitar tudo', x: 'Digite quantas chegaram, <b>*</b> e bipe uma unidade. Produto novo se cadastra na hora.' },
    { alvo: '#pEtq', t: 'Etiquetas de preço', x: 'Imprime as etiquetas da prateleira com o preço que está no sistema.' },
    { alvo: '#pLista', t: 'Estoque que baixa sozinho', x: 'Cada venda desconta daqui. Você vê o que tem sem contar prateleira.' },
  ],
  fiado: [
    { alvo: '#cNovo', t: 'Cadastre quem compra fiado', x: 'Nome, telefone e o limite combinado. O caixa avisa antes de passar do limite.' },
    { alvo: '#cB', t: 'Ache o cliente', x: 'Pelo nome ou telefone, sem folhear caderno.' },
    { alvo: '#cLista', t: 'Quanto cada um deve', x: 'Toque no cliente pra ver as compras, receber uma parte ou cobrar pelo WhatsApp.' },
  ],
  caixa: [
    { alvo: '#main .kpis', t: 'O dia num olhar', x: 'Quanto vendeu e quanto tem que ter de dinheiro na gaveta agora.' },
    { alvo: '#bSang', t: 'Tirou dinheiro? Anote', x: 'Pagou fornecedor ou fez depósito: a <b>sangria</b> guarda o valor e o motivo.' },
    { alvo: '#bSup', t: 'Colocou troco? Anote', x: 'O <b>suprimento</b> soma na gaveta, e a conta do fim do dia não fura.' },
    { alvo: '#bFech', t: 'Fechar sem dor de cabeça', x: 'Conte o dinheiro e digite: o sistema mostra se sobrou ou faltou.' },
  ],
  comandas: [
    { alvo: '#cmdNova', t: 'Pediu e sentou', x: 'Abra a comanda, escreva a cadeira e toque nos produtos. Fica salva em todos os aparelhos.' },
    { alvo: '.fila-ped', t: 'O que levar agora', x: 'Mostra o pedido, a cadeira e o que esquentar. Levou? Toque em <b>Entreguei</b>.' },
    { alvo: '#main .cmd-l', t: 'Quem ainda não pagou', x: 'Cada comanda aberta com o total. Toque pra lançar mais um café. Ninguém sai sem pagar.' },
    { alvo: '#cmdTv', t: 'TV do salão', x: 'Cardápio com preços e fotos da vitrine pra quem está sentado. Avisa quando sai pão do forno.' },
  ],
  encomendas: [
    { alvo: '#main .kpis', t: 'Nada passa do dia', x: 'Aqui você vê o que é pra hoje e o que ainda vem.' },
    { alvo: '#encNova', t: 'Anote a encomenda', x: 'Cliente, dia, hora, o pedido e o sinal pago. O sistema calcula o que falta.' },
    { alvo: '#main .enc', t: 'Do pedido à entrega', x: 'Ficou pronta? Avise pelo WhatsApp. Na entrega, receba o que falta.' },
  ],
  producao: [
    { alvo: '#prFornada', t: 'Saiu fornada', x: 'Diga quantos saíram: o estoque sobe e o caixa já pode vender.' },
    { alvo: '#frPor', t: 'Timer do forno', x: 'Pôs no forno, ligou o tempo. O sistema apita na hora de tirar.' },
    { alvo: '#prPerda', t: 'Sobrou ou perdeu?', x: 'Lance no fim do dia. Você descobre quanto dinheiro está indo pro lixo.' },
    { alvo: '#prPromo', t: 'Promoção do fim do dia', x: 'Desconto no que sobrou: o caixa já cobra o preço novo e a mensagem do WhatsApp sai pronta.' },
    { alvo: '#prRec', t: 'Separar pra amanhã', x: 'Com as receitas cadastradas, mostra os ingredientes pra deixar separados.' },
  ],
  relatorios: [
    { alvo: '#main .chips', t: 'Escolha o período', x: 'Hoje, a semana, o mês ou as datas que quiser.' },
    { alvo: '#rel .kpis', t: 'Vendeu quanto? Lucrou quanto?', x: 'Tudo sai das vendas, sem você somar nada.' },
    { alvo: '#rCsv', t: 'Leve pro contador', x: 'Baixa uma planilha com as vendas do período.' },
  ],
  ajustes: [
    { alvo: '#main .mod', t: 'Só o que você usa', x: 'Ligue e desligue cada função. O que está desligado some da tela, sem apagar nada.' },
    { alvo: '#aPedir', t: 'Sentiu falta de algo?', x: 'Peça direto por aqui: a mensagem chega na HR Smart.' },
    { alvo: '#aLeitor', t: 'Teste o leitor', x: 'Bipe aqui pra ver se o leitor de código está funcionando.' },
  ],
};
function tourTela(tela) {
  const l = (PASSOS_TELA[tela] || []).filter(p => (!p.se || p.se()) && visivel(p.alvo)).map(p => ({ ...p, t: doRamo(p.t), x: doRamo(p.x) }));
  if (!l.length) return tour(0);
  l[l.length - 1].fim = true; S.tourTela = tela; S._tourPassos = l; S._tourMin = false; tour(0);
}
const PASSOS_TOUR = () => S.tourTela ? S._tourPassos : (ehPadaria() ? PASSOS_PADARIA() : PASSOS_MERC()).filter(p => { const pg = PAGINAS.find(x => x.id === p.pg); return (!pg?.mod || modOn(pg.mod)) && (!p.mod || modOn(p.mod)) && !(p.pc && ehCelular()) && !(p.alvo === '#btCli' && !modOn('telaCliente')) && !(p.alvo === '#cmdTv' && !modOn('tv')) && !(/forno|fornada|Promoção/i.test(p.t) && !modOn('producao')); });
const PASSOS_MERC = () => [
  { pg: 'vender', t: `Olá${MARCA_DEMO?.dono ? ', ' + esc(MARCA_DEMO.dono.split(' ')[0]) : ''}!`, x: `Este é o caixa do <b>${esc(S.loja.nome)}</b>. Em 2 minutos eu mostro como fica o dia a dia. Prefere mexer sozinho? Toque em <b>Explorar</b>. Use <b>Próximo</b> ou a seta <kbd>→</kbd> do teclado.`, voz: 'Olá! Este é o sistema do seu mercadinho. Em dois minutinhos eu te mostro como fica o dia a dia. Vamos lá?' },
  { pg: 'vender', alvo: '.scan', t: 'Bipou, entrou', x: 'O atendente só bipa o código de barras. O produto entra com o preço certo e o total vai somando, sem digitar nada.', fazTxt: 'Bipar 2 produtos', faz: async () => { for (const p of prodCod().slice(0, 2)) await digitarScan(p.codigo); } },
  { pg: 'vender', alvo: '.scan', t: 'Vários iguais? Digita 6* e bipa', x: 'Cliente levou 6 refrigerantes? Digita <b>6*</b> e bipa um só: entram os 6 de uma vez.', fazTxt: 'Lançar 6 de uma vez', faz: async () => { const p = prodCod()[2]; if (p) await digitarScan('6*' + p.codigo); } },
  { pg: 'vender', alvo: '#rapidos', t: 'Pão, frios e fruta sem código', x: 'O que não tem código fica aqui em botões, os mais vendidos primeiro. Nos de quilo, digite o valor da balança ou o peso. Com balança etiquetadora, é só bipar a etiqueta dela.' },
  { pg: 'vender', alvo: '#btFin', t: 'Pagamento: Pix num toque', x: 'Aperta <kbd>F2</kbd> e escolhe Dinheiro (calcula o troco), Cartão, Pix ou Fiado. No Pix, o cliente lê a placa do balcão ou paga na maquininha. Recebeu? Um toque e a venda fecha.', fazTxt: 'Abrir o pagamento', faz: async () => { if (!S.carrinho.length) { const p = prodCod()[0]; if (p) await digitarScan(p.codigo); } finalizar(); await espera(450); [...$$('.fundo button')].find(b => /^Pix/.test(b.textContent.trim()))?.click(); } },
  { pc: true, pg: 'vender', alvo: '#btCli', t: 'Tela do cliente', x: 'Num segundo monitor virado pro cliente aparece cada produto, o total e o QR do Pix. Passa confiança e acaba discussão de preço.', fazTxt: 'Abrir a tela do cliente', faz: async () => abrirTelaCliente() },
  { pc: true, pg: 'vender', alvo: '[data-a=chegou]', t: 'Chegou mercadoria', x: 'Quando o fornecedor entrega, aperta <kbd>F10</kbd> e vai bipando: <b>30*</b> + código soma 30 no estoque. Produto novo se cadastra na hora, já com nome e foto.', fazTxt: 'Abrir a entrada', faz: async () => entradaMercadoria() },
  { pg: 'fiado', alvo: '#main', t: 'Fiado sem caderninho', x: 'Cada cliente tem sua ficha: quanto deve, desde quando e o limite. Recebe parcial e manda a cobrança pelo WhatsApp com um toque.' },
  { pg: 'caixa', alvo: '#main', t: 'Caixa que fecha certinho', x: 'O sistema sabe quanto tem que ter na gaveta: dinheiro, Pix, cartões, sangrias. No fechamento o atendente conta e aparece se sobrou ou faltou.' },
  { adm: true, pg: 'relatorios', alvo: '#main', t: 'Só o dono vê: relatórios', x: 'Relatórios, preços e ajustes ficam travados com a senha do dono. Aqui está o faturamento, o lucro, o que mais vende e o horário de pico, de hoje, 7 dias, 30 dias ou do mês.' },
  { adm: true, pg: 'relatorios', alvo: '#main', t: 'Conta nenhuma esquecida', x: 'No app do dono, luz, gás e fornecedor aparecem antes de vencer. Pagou? Um toque e já entra nos gastos.', mod: 'contas' },
  { pg: 'relatorios', t: 'No seu celular: o app do dono', x: `De casa você acompanha tudo: vendido hoje, lucro, gastos, estoque baixo e fiado. Aponte a câmera do celular:<div class="tour-qr">${qrSvg(linkDonoDemo(), { margem: 2 })}</div>` },
  { sairAdm: true, pg: 'vender', t: 'Funciona até sem internet', x: 'Se a internet cair, o caixa continua vendendo e manda tudo quando ela voltar. Pronto! Agora é só testar: bipe qualquer produto.', fim: true },
];
const PASSOS_PADARIA = () => [
  { pg: 'vender', t: `Olá${MARCA_DEMO?.dono ? ', ' + esc(MARCA_DEMO.dono.split(' ')[0]) : ''}!`, x: `Este é o sistema da <b>${esc(S.loja.nome)}</b>. Em 3 minutos eu mostro o dia a dia da padaria. Prefere mexer sozinho? Toque em <b>Explorar</b>.`, voz: 'Olá! Este é o sistema da sua padaria. Em três minutinhos eu te mostro o dia a dia. Vamos lá?' },
  { pg: 'vender', alvo: '#vivoChip', t: 'Um dia agitado, ao vivo', x: 'A Ana Paula está atendendo sozinha agora: veja as vendas entrando. Toque em <b>Ao vivo</b> pra pausar.' },
  { pg: 'vender', alvo: '.scan', t: 'Bipou, entrou', x: 'Leite, refrigerante, biscoito: o leitor lança com o preço certo. Digitar o começo do nome também acha.', fazTxt: 'Bipar 2 produtos', faz: async () => { for (const p of prodCod().slice(0, 2)) await digitarScan(p.codigo); } },
  { pg: 'vender', alvo: '#rapidos', t: 'Toca e vende', x: 'Pão, salgado e café ficam em botões, os mais vendidos primeiro. O pão pergunta <b>quantos</b>. No de quilo, é só digitar <b>o valor que a balança mostra</b>.' },
  { pg: 'vender', alvo: '#btFin', t: 'Pix num toque', x: '<kbd>F2</kbd> abre o pagamento: dinheiro com troco calculado, cartão, fiado ou Pix. No Pix, o cliente lê a placa do balcão ou paga na maquininha. Recebeu? Um toque e a venda fecha.' },
  { pg: 'vender', alvo: '#btFin', t: 'Cada um paga a sua parte', x: 'Mesa de quatro? Em <b>Dividir a conta</b>, cada um paga do seu jeito: Pix, dinheiro ou cartão.', mod: 'dividir' },
  { pc: true, pg: 'vender', alvo: '#btEspera', t: 'A fila não para', x: 'Cliente voltou pra pegar o leite? <kbd>F3</kbd> guarda a venda e você atende o próximo.' },
  { pc: true, pg: 'vender', alvo: '#btCli', t: 'Tela do cliente', x: 'Numa TV ou monitor virado pro balcão: cada produto com foto, o total e o QR do Pix.', fazTxt: 'Abrir', faz: async () => abrirTelaCliente() },
  { pg: 'comandas', alvo: '.fila-ped, #cmdNova', t: 'Pediu no balcão, senta e recebe', x: 'O pedido fica com a cadeira e mostra o que esquentar. A atendente leva, toca em <b>Entreguei</b> e o cliente paga na saída.' },
  { pg: 'comandas', alvo: '#cmdTv', t: 'TV do salão', x: 'Quem está sentado vê o cardápio com preços, a vitrine com fotos e o aviso quando sai pão do forno. Vende mais um café.', fazTxt: 'Abrir a TV', faz: async () => abrirTv() },
  { pc: true, pg: 'vender', alvo: '[data-a=comanda]', t: 'Paga na saída', x: 'No caixa, <b>Puxar comanda</b> e o número: a conta entra pronta. Ninguém soma papelzinho.', mod: 'comandas' },
  { pg: 'encomendas', alvo: '#encNova', t: 'Encomendas e bolos', x: 'Bolo de aniversário, cento de salgado: dia, hora e sinal pago. No dia aparece em <b>Hoje</b>.' },
  { pg: 'produtos', alvo: '#pLista', t: 'Estoque sempre em dia', x: 'Cada venda baixa sozinha. O que está acabando ou perto de vencer aparece separado.' },
  { pg: 'producao', alvo: '#prFornada', t: 'Fornada e sobras', x: '<b>Saiu fornada</b> soma no estoque. No fim do dia lança a sobra e o sistema diz quanto fazer amanhã.' },
  { pg: 'producao', alvo: '#frPor', t: 'Timer do forno', x: '<b>Pôr no forno</b>: o sistema apita na hora de tirar. Nada de pão queimado.' },
  { pg: 'producao', alvo: '#prPromo', t: 'Promoção do fim do dia', x: 'Sobrou pão às 18h? Liga um desconto e ele aparece na tela do cliente. Vende em vez de jogar fora.' },
  { pg: 'fiado', alvo: '#main', t: 'Fiado sem caderninho', x: 'Quanto cada um deve e o limite. Cobra pelo WhatsApp com um toque.' },
  { pg: 'caixa', alvo: '#main', t: 'Caixa que fecha certinho', x: 'O sistema sabe quanto tem que ter na gaveta. No fechamento aparece se sobrou ou faltou.' },
  { pg: 'vender', alvo: '#btPdv', t: 'Modo PDV: tela de caixa', x: 'No computador fixo a tela fica só com a venda, em letras grandes. Cancelar pede a senha do dono.', pc: true },
  { adm: true, pg: 'relatorios', alvo: '#main', t: 'Só o dono vê: relatórios', x: 'Faturamento, lucro, o que mais vende e o horário de pico, com senha do dono.' },
  { adm: true, pg: 'relatorios', alvo: '#main', t: 'Conta nenhuma esquecida', x: 'No app do dono, luz, gás e fornecedor aparecem antes de vencer. Pagou? Um toque e já entra nos gastos.', mod: 'contas' },
  { pg: 'relatorios', t: 'No seu celular: app do dono', x: `De casa você acompanha tudo. Aponte a câmera:<div class="tour-qr">${qrSvg(linkDonoDemo(), { margem: 2 })}</div>` },
  { sairAdm: true, pg: 'vender', t: 'Funciona até sem internet', x: 'Se a internet cair, o caixa continua vendendo e manda tudo quando voltar. Pronto!', fim: true },
];
// card da apresentação: pequeno, fica longe do que está mostrando e minimiza num toque
function posTour() {
  const el = $('#tour'); if (!el || el.classList.contains('compacto')) return;
  const a = $('.tour-alvo'); el.classList.remove('em-cima');
  if (!a) return;
  const r = a.getBoundingClientRect(), h = innerHeight;
  if (r.top + r.height / 2 > h * .5 && r.height < h * .7) el.classList.add('em-cima');   // o alvo está embaixo: o card sobe
}
addEventListener('resize', () => posTour()); addEventListener('scroll', () => posTour(), true);
// Voz da apresentação: kit/apresentacao (na demonstração já vem ligada; na loja de verdade a pessoa liga se quiser)
if (window.HRVoz) HRVoz.padrao = DEMO;
function tour(i = 0) {
  try { sessionStorage.setItem('mc_convite', '1'); } catch { }
  // no Modo PDV só existe a venda: a apresentação completa sai dele e volta no fim
  if (!S.tourTela && pdvAtivo()) { sessionStorage.setItem('mc_pdv_pausa', '1'); S._tourPdv = true; document.body.classList.remove('modo-pdv'); fecharTudo(); S.tour = null; S._tourAuto = true; montarShell(); }
  const P = PASSOS_TOUR(); i = Math.max(0, Math.min(P.length - 1, i));
  const p = P[i]; S.tour = i;
  pintarAvisos();
  $$('.tour-alvo').forEach(e => e.classList.remove('tour-alvo'));
  if (p.adm && ehCelular() === false && travado()) { sessionStorage.setItem('mc_admin', '1'); S.pagina = p.pg; montarShell(); }
  if (p.sairAdm && balcao() && !travado()) { sessionStorage.removeItem('mc_admin'); S.pagina = p.pg; montarShell(); }
  if (p.pg && !S.tourTela && S.pagina !== p.pg && (!PAGINAS.find(x => x.id === p.pg)?.dono || ehDono())) { fecharTudo(); ir(p.pg); }
  let el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; document.body.append(el); }
  el.className = S._tourMin ? 'compacto' : ''; el.innerHTML = `<div class="tour-cab"><span>Apresentação · ${i + 1}/${P.length}</span>${window.HRVoz ? HRVoz.botao() : ''}<button class="bt-ic" data-t="min" title="${S._tourMin ? 'Abrir' : 'Minimizar'}">${S._tourMin ? '▴' : '▾'}</button><button class="bt-ic" data-t="x" title="Fechar">${ic('x')}</button></div>
    <div class="tour-bar"><i style="width:${((i + 1) / P.length) * 100}%"></i></div>
    <h3>${p.t}</h3><div class="tour-x">${p.x}</div>
    <div class="tour-bts">${i ? '<button class="bt" data-t="ant">Voltar</button>' : S.tourTela ? '<span></span>' : '<button class="bt" data-t="so">Explorar</button>'}${p.faz ? `<button class="bt" data-t="faz">${ic('play')} ${p.fazTxt}</button>` : ''}<button class="bt pri" data-t="prox">${p.fim ? 'Terminar' : i || S.tourTela ? 'Próximo' : 'Começar'}</button></div>`;
  el.querySelector('[data-t=x]').onclick = fimTour;
  el.querySelector('[data-t=so]')?.addEventListener('click', fimTour);
  if (S._tourFalou !== i + p.t) { S._tourFalou = i + p.t; window.HRVoz?.dizer(p.voz || `${p.t}. ${p.x}`); }
  el.querySelector('[data-t=min]').onclick = () => { S._tourMin = !S._tourMin; tour(i); };
  el.querySelector('[data-t=prox]').onclick = () => p.fim ? fimTour() : (fecharTudo(), tour(i + 1));
  el.querySelector('[data-t=ant]')?.addEventListener('click', () => { fecharTudo(); tour(i - 1); });
  el.querySelector('[data-t=faz]')?.addEventListener('click', async e => { e.currentTarget.disabled = true; try { await p.faz(); } catch (er) { console.warn(er); } if (pilha.length) el.classList.add('compacto'); e.currentTarget && (e.currentTarget.disabled = false); });
  setTimeout(() => { const a = p.alvo && (visivel(p.alvo) || $(p.alvo)); if (a) { a.classList.add('tour-alvo'); a.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } posTour(); setTimeout(posTour, 450); }, 120);
}
function fimTour() { S.tour = null; S.tourTela = null; S._tourPassos = null; S._tourFalou = null; window.HRVoz?.parar(); $('#tour')?.remove(); $$('.tour-alvo').forEach(e => e.classList.remove('tour-alvo')); if (S._tourPdv) { S._tourPdv = false; return voltarPdv(); } pintarAvisos(); focarScan(); }
addEventListener('keydown', e => {
  if (S.tour == null || pilha.length || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); $('#tour [data-t=prox]')?.click(); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); $('#tour [data-t=ant]')?.click(); }
});

/* =====================================================================
   INÍCIO
   ===================================================================== */
async function boot() {
  try { sessionStorage.removeItem('mc_admin'); } catch { }   // toda vez que o sistema abre, começa na tela do caixa
  try { await DB.init(); } catch (e) { console.error(e); return telaErro('Não foi possível iniciar o sistema. Confira a internet e tente de novo.'); }
  DB.onAuth(async u => {
    if (!u) return telaLogin();
    let ac; try { ac = await DB.le('/acessos', u.email); } catch (e) { console.error(e); return HRLoja.semConexao(); } // falha de internet nunca vira "não tem conta"
    if (!ac && DEMO) { await semearDemo(); ac = await DB.get('/acessos', u.email); }
    if (DEMO && ac && ac.papel === 'dono' && MARCA_DEMO?.dono) ac = { ...ac, nome: MARCA_DEMO.dono };
    if (DEMO && ac && /[?&]como=caixa/.test(location.search)) ac = { ...ac, papel: 'atendente', nome: 'Ana Paula (caixa)' };
    if (codEntrada() && await telaEntrada(ac)) return;
    if (!ac) return telaCriar();
    DB.bid = ac.bid;
    let merc = null;
    try { merc = await DB.le('/mercadinhos', ac.bid); } catch (e) { console.warn(e); merc = JSON.parse(LS.getItem('mc_merc_' + ac.bid) || 'null'); if (!merc) return HRLoja.semConexao(); }
    if (!merc) return telaOutroSistema();
    if (DEMO && DEMO_LOJA && (merc.nome !== DEMO_LOJA || (MARCA_DEMO && (merc.logo !== LOGO_DEMO() || (merc.config || {}).cor !== COR_DEMO)))) { merc = { ...merc, pix: merc.pix || '74999990000', pix_nome: DEMO_LOJA, nome: DEMO_LOJA, logo: MARCA_DEMO ? LOGO_DEMO() : (merc.logo || LOGO_DEMO()), config: { ...(merc.config || {}), cor: MARCA_DEMO ? COR_DEMO : ((merc.config || {}).cor || COR_DEMO), ...(window.HRCara ? { corFundo: HRCara.amb } : {}) } }; try { await DB.set('/mercadinhos', ac.bid, merc, false); } catch (e) { console.warn(e); } }
    // demonstração geral (?demo sem loja): sempre com a cara do Sistema HR, nunca de um cliente
    if (DEMO && !DEMO_LOJA && !DEMO_TIPO && (merc.nome !== 'Mercadinho HR' || merc.logo)) { merc = { ...merc, nome: 'Mercadinho HR', pix_nome: 'Mercadinho HR', logo: '', config: { ...(merc.config || {}), cor: '' } }; try { await DB.set('/mercadinhos', ac.bid, merc, false); } catch (e) { console.warn(e); } }
    LS.setItem('mc_merc_' + ac.bid, JSON.stringify(merc));
    S.acesso = ac; S.loja = merc;
    S.op = { id: u.email, nome: ac.nome || u.nome, papel: ac.papel === 'dono' ? 'dono' : 'caixa' };
    try { S.carrinho = JSON.parse(LS.getItem(chave('carrinho')) || '[]'); } catch { S.carrinho = []; }
    try { S.correcoes = JSON.parse(LS.getItem(chave('correcoes')) || '[]'); } catch { S.correcoes = []; }
    S.destaque = S.carrinho.at(-1)?.k || null;
    if (!DEMO) registraAcesso({ sistema: ehPadaria() ? 'padaria' : 'mercadinho', token: () => DB.token() }); // Marco Civil, art. 15
    await carregarLicenca(); if (S.lic?.bloqueado) return;
    ouvirDados(); if (!DEMO) window.HRLoja?.lendo(() => S._montado);
    setInterval(carregarLicenca, 30 * 60e3); setTimeout(pedeTermos, 8000);
  });
}
if (DEMO) window.__S = S; // só na demonstração, pra testes
addEventListener('online', atualizarStatus);
addEventListener('offline', atualizarStatus);
try { if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { }); } catch { }
// versão nova entra sozinha com o caixa parado; com venda no carrinho, janela aberta ou gravação na fila, só avisa
// na demonstração também: é ela que fica aberta no computador de quem apresenta. A venda aberta fica guardada e volta igual
window.HRLoja?.atualiza({ ver: (import.meta.url.match(/[?&]v=(\d+)/) || [])[1], cache: 'mercadinho-', logo: 1500, ocupado: () => !!(pilha.length || S.tour != null || pendentes()), guardado: () => !!S.carrinho?.length });
boot();
