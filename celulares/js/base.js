// HR Smart · Loja de celulares — base compartilhada (sistema e vitrine). Demonstração: dados só neste aparelho.
export const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const brl0 = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const num = s => { if (typeof s === 'number') return s; s = String(s ?? '').trim().replace(/\s|R\$/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); const n = parseFloat(s); return isNaN(n) ? 0 : n; };
export const r2 = v => Math.round(Number(v) * 100 + 1e-6) / 100;
export const fmtN = v => (Number(v) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const ymd = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const hoje = () => ymd(new Date());
// Dia de um registro no horário daqui: "2026-12-29T01:00Z" é dia 28 na Bahia. Data já pronta (2026-12-28) passa direto. Nunca cortar a hora com slice(0, 10).
export const diaDe = s => !s ? '' : String(s).length > 10 ? ymd(new Date(s)) : String(s);
export const addMes = (d, n) => { const x = new Date(diaDe(d) + 'T12:00'); x.setMonth(x.getMonth() + n); return ymd(x); };
export const addDia = (d, n) => { const x = new Date(diaDe(d) + 'T12:00'); x.setDate(x.getDate() + n); return ymd(x); };
export const dias = (a, b = hoje()) => Math.round((new Date(diaDe(b) + 'T12:00') - new Date(diaDe(a) + 'T12:00')) / 864e5);
export const dataBr = d => d ? new Date(d.length === 10 ? d + 'T12:00' : d).toLocaleDateString('pt-BR') : '';
export const dataCurta = d => d ? new Date(d.length === 10 ? d + 'T12:00' : d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '';
export const zap = t => { t = String(t || '').replace(/\D/g, ''); return t.length <= 11 ? '55' + t : t; };
export const prim = n => String(n || '').trim().split(/\s+/)[0];
export const LS = (() => { try { localStorage.setItem('_t', '1'); return localStorage; } catch { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; } })();

// IMEI válido (dígito verificador de Luhn)
export const imeiOk = s => { s = String(s || '').replace(/\D/g, ''); if (s.length !== 15) return false; let t = 0; for (let i = 0; i < 15; i++) { let d = +s[i]; if (i % 2) { d *= 2; if (d > 9) d -= 9; } t += d; } return t % 10 === 0; };
const comLuhn = b => { for (let k = 0; k < 10; k++) if (imeiOk(b + k)) return b + k; return b + '0'; };

// ---------- marcas (lojas de demonstração) ----------
export const MARCAS = [
  [/maya/i, { nome: 'Maya Cell', cor: '#e30613', dono: 'Madson Soares', zap: '5574998125039', insta: 'mayacell_pilao', cidade: 'Pilão Arcado - BA', slogan: 'iPhone, Xiaomi e Realme · 100% original · até 18x no cartão · entregamos pra todo o Brasil', verso: 'Entrega o teu caminho ao Senhor — Salmo 37:5' }],
];
const SP = new URLSearchParams(location.search);
if (SP.get('loja')) LS.setItem('cel_loja', SP.get('loja'));
if (SP.get('cor')) LS.setItem('cel_cor', '#' + SP.get('cor').replace('#', ''));
const NOME_URL = LS.getItem('cel_loja') || 'Maya Cell';
export const MARCA = { nome: NOME_URL, cor: '#0a84ff', dono: 'Dono da loja', zap: '5574999990000', insta: '', cidade: 'Pilão Arcado - BA', slogan: 'Celulares e acessórios · parcelamos em até 18x', verso: '', ...((MARCAS.find(([re]) => re.test(NOME_URL)) || [])[1] || {}) };
if (window.HRCara) MARCA.cor = HRCara.cor; else if (LS.getItem('cel_cor')) MARCA.cor = LS.getItem('cel_cor');
export function aplicarCor(cor = MARCA.cor) {
  const r = document.documentElement.style;
  r.setProperty('--verde', cor); r.setProperty('--verde2', cor); r.setProperty('--verde-cl', cor + '22'); r.setProperty('--sobre-verde', '#fff');
  const [R, G, B] = [1, 3, 5].map(i => parseInt(cor.slice(i, i + 2), 16)); r.setProperty('--verde-tx', `rgb(${Math.min(255, R + 70)},${Math.min(255, G + 70)},${Math.min(255, B + 70)})`);
}
export const logoSvg = (cor = MARCA.cor) => window.HRCara ? `<img class="logo-svg" src="${HRCara.logo}" alt="" style="border-radius:12px;object-fit:cover">` : `<svg viewBox="0 0 48 48" class="logo-svg"><rect width="48" height="48" rx="12" fill="${cor}"/><rect x="15" y="8" width="18" height="32" rx="4" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M21 35.5h6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M19.5 16.5l4.5 6 4.5-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

// ---------- aparelhos: figura, nomes ----------
export const CORES_AP = { 'Preto': '#1c1c1e', 'Branco': '#f2f2f2', 'Azul': '#3d6ea8', 'Azul-céu': '#a9c7e8', 'Titânio natural': '#b9b2a6', 'Titânio preto': '#3a3a3c', 'Titânio deserto': '#c8a98a', 'Laranja cósmico': '#e8742f', 'Rosa': '#f4c6d0', 'Verde': '#8fae9a', 'Verde-alpino': '#576d5e', 'Roxo': '#b7a6d8', 'Vermelho': '#c8102e', 'Dourado': '#e6cfa0', 'Grafite': '#4a4a4c', 'Prata': '#d9d9db', 'Lavanda': '#c9b8e6', 'Amarelo': '#f2c230' };
export const MARCAS_AP = ['Apple', 'Xiaomi', 'Realme', 'Samsung', 'Motorola'];
export const marcaDe = m => /iphone/i.test(m) ? 'Apple' : /redmi|poco|xiaomi/i.test(m) ? 'Xiaomi' : /realme/i.test(m) ? 'Realme' : /galaxy|samsung/i.test(m) ? 'Samsung' : /moto/i.test(m) ? 'Motorola' : 'Outra';
// ---------- fotos reais ----------
// Cada aparelho pode ter até 4 fotos (a 1ª é a capa). Também dá pra salvar uma foto por modelo + cor,
// que aparece em todos os aparelhos iguais que ainda não têm foto própria.
let FM = {};
export const chaveFoto = a => `${String(a.modelo || '').toLowerCase()}|${String(a.cor || '').toLowerCase()}`;
export const fotoDe = a => (a.fotos && a.fotos[0]) || FM[chaveFoto(a)] || '';
export const figF = (a, cls = '') => { const f = fotoDe(a); return f ? `<img class="foto-ap ${cls}" src="${f}" alt="" loading="lazy" onerror="this.nextElementSibling.hidden=false;this.remove()"><span class="fig-rs" hidden>${fig(a)}</span>` : fig(a); };
export function reduzirFoto(arq, max = 1000, q = .84) {
  return new Promise((ok, erro) => { const u = URL.createObjectURL(arq), im = new Image();
    im.onload = () => { const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', q)); };
    im.onerror = () => { URL.revokeObjectURL(u); erro(new Error('Não deu pra abrir a foto')); }; im.src = u; });
}
export const nomeAp = a => `${a.modelo} ${a.gb >= 1024 ? '1 TB' : a.gb + ' GB'}`;
export const COND = { novo: ['Novo lacrado', 'verde'], seminovo: ['Seminovo', 'amb'], vitrine: ['Vitrine', 'azul'] };
export const fig = ap => {
  const c = CORES_AP[ap.cor] || '#888', iph = /iphone/i.test(ap.modelo), pro = /pro|ultra/i.test(ap.modelo), x = /xiaomi|redmi|poco/i.test(ap.modelo), rm = /realme/i.test(ap.modelo);
  const lente = (cx, cy, r = 3.2) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#15161a" stroke="#777" stroke-width=".8"/><circle cx="${cx}" cy="${cy}" r="${r * .45}" fill="#2b3a55"/>`;
  const cam = iph ? (pro ? `<rect x="12" y="7" width="20" height="20" rx="6" fill="#000" opacity=".18"/>${lente(18, 13)}${lente(18, 22)}${lente(26, 17.5)}` : `<rect x="12" y="7" width="13" height="20" rx="6" fill="#000" opacity=".15"/>${lente(18.5, 13)}${lente(18.5, 21.5)}`)
    : x ? `<rect x="11" y="7" width="16" height="22" rx="5" fill="#000" opacity=".22"/>${lente(19, 13)}${lente(19, 22)}<circle cx="24.5" cy="27" r="1.2" fill="#ddd"/>`
    : rm ? `<circle cx="24" cy="17" r="11" fill="#000" opacity=".22"/>${lente(19.5, 13)}${lente(28.5, 13)}${lente(24, 21)}` : `${lente(17, 12)}${lente(17, 20)}${lente(17, 28)}`;
  return `<svg viewBox="0 0 58 80"><defs><linearGradient id="g${c.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <rect x="6" y="2" width="46" height="76" rx="10" fill="${c}" stroke="#00000040"/><rect x="6" y="2" width="46" height="76" rx="10" fill="url(#g${c.slice(1)})"/>${cam}</svg>`;
};

// ---------- taxas da maquininha e parcelamento ----------
export const TAXAS_PADRAO = [1.39, 3.15, 4.59, 5.39, 6.19, 6.99, 7.79, 8.79, 9.59, 10.39, 11.19, 11.99, 12.79, 13.59, 14.39, 15.19, 15.99, 16.79, 17.59];
// taxa[0] = débito; taxa[n] = crédito em n vezes. Com repasse, o cliente paga o valor que faz a loja receber o líquido certinho.
export function parcela(D, liq, n, forma = 'credito') {
  const t = forma === 'debito' ? D.cfg.taxas[0] : (D.cfg.taxas[n] || 0);
  const repassa = D.cfg.repassa && (forma === 'credito') && n > (D.cfg.semJurosAte || 1);
  const tot = repassa ? r2(liq / (1 - t / 100)) : r2(liq);
  return { tot, cada: r2(tot / (forma === 'credito' ? n : 1)), taxa: t, taxaValor: r2(tot * t / 100), recebe: r2(tot - tot * t / 100), repassa };
}

// ---------- avaliação do usado na troca ----------
export const BASE_TROCA = { 'iPhone 11': 850, 'iPhone 11 Pro': 1050, 'iPhone 11 Pro Max': 1200, 'iPhone 12': 1250, 'iPhone 12 Pro': 1600, 'iPhone 12 Pro Max': 1850, 'iPhone 13': 1750, 'iPhone 13 Pro': 2300, 'iPhone 13 Pro Max': 2700, 'iPhone 14': 2200, 'iPhone 14 Plus': 2400, 'iPhone 14 Pro': 3000, 'iPhone 14 Pro Max': 3400, 'iPhone 15': 3000, 'iPhone 15 Plus': 3200, 'iPhone 15 Pro': 3800, 'iPhone 15 Pro Max': 4300, 'iPhone 16': 3800, 'iPhone 16 Pro': 4800, 'iPhone 16 Pro Max': 5400, 'iPhone XR': 550, 'iPhone SE 2022': 650, 'Redmi Note 13': 550, 'Redmi Note 14': 700, 'Poco X6 Pro': 900, 'Realme C61': 380, 'Realme Note 60': 350, 'Samsung Galaxy A15': 400, 'Samsung Galaxy A55': 900 };
export const DESC_TROCA = [['bat', 'Bateria abaixo de 85%', .08], ['bat2', 'Bateria abaixo de 80% (pede troca)', .12], ['risco', 'Tela com riscos', .07], ['trinc', 'Tela ou vidro trincado', .25], ['face', 'Face ID / biometria não funciona', .3], ['peca', 'Peça trocada fora (aviso de peça)', .15], ['cx', 'Sem caixa e sem nota', .04]];
export function avaliar(modelo, gb, marcados) {
  const k = Object.keys(BASE_TROCA).sort((a, b) => b.length - a.length).find(m => modelo.toLowerCase().includes(m.toLowerCase()));
  if (!k) return null;
  let v = BASE_TROCA[k] * (gb >= 512 ? 1.18 : gb >= 256 ? 1.1 : gb <= 64 ? .9 : 1);
  for (const [id, , p] of DESC_TROCA) if (marcados.includes(id)) v *= 1 - p;
  return { base: k, valor: Math.max(0, Math.round(v / 10) * 10) };
}

// ---------- fotos reais da demonstração ----------
// Fotos de aparelhos de verdade do Wikimedia Commons, com licença livre (créditos na vitrine).
// No sistema do cliente, o dono tira as fotos dos próprios aparelhos.
const WM = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=900`;
export const FOTOS_DEMO = {
  'iPhone 17 Pro Max|Laranja cósmico': ['IPhone 17 Pro Max (Cosmic Orange) - Backside.jpg', 'Cosmic Orange iPhone 17 Pro Max.jpg'],
  'iPhone 17 Pro|Prata': ['IPhone 17 Pro (Silver) - Backside.jpg'],
  'iPhone 17|Lavanda': ['IPhone 17 (Lavender) - Backside.jpg', 'Lavender iPhone 17 (cropped).jpg'],
  'iPhone 16 Pro Max|Titânio deserto': ['IPhone 16 Pro Max Desert Titanium Rear.png'],
  'iPhone 16|Azul': ['Back view of iPhone 16 Ultramarine.jpg', 'IPhone 16 Ultramarine Rear.png'],
  'iPhone 16 Plus|Preto': ['Back view of iPhone 16 Plus Black.jpg'],
  'iPhone 15 Pro Max|Titânio natural': ['Back view of iPhone 15 Pro Max Natural Titanium.jpg'],
  'iPhone 15 Pro|Titânio natural': ['Back view of iPhone 15 Pro Natural titanium.jpg'],
  'iPhone 15|Rosa': ['Apple iPhone 15 Pink - back view (November 1, 2024).jpg'],
  'iPhone 14 Pro Max|Roxo': ['Back view of iPhone 14 Pro Max Deep Purple.jpg'],
  'iPhone 14|Azul': ['Back view of iPhone 14 Blue.jpg'],
  'iPhone 13 Pro|Verde-alpino': ['Back of the iPhone 13 Pro.jpg'],
  'iPhone 13 Pro Max|Dourado': ['Back view of iPhone 13 Pro Max Gold.jpg'],
  'iPhone 12|Preto': ['IPhone 12 Black 256g.jpg'],
  'iPhone 11|Branco': ['Back view of iPhone 11 white.jpg'],
  'Redmi Note 14 Pro+|Branco': ['Redmi Note 14 ProPlus.jpg'],
  'Redmi Note 14|Preto': ['Redmi Note 14 - 2024-09-27 02.jpg'],
  'Poco X7 Pro|Amarelo': ['Poco X7 Phone.png'],
  'Redmi 14C|Preto': ['Redmi 14C back.jpg'],
  'Realme 12|Prata': ['Realme 12 back.jpg'],
  'Realme Note 60x|Preto': ['Realme note 60x.jpg'],
};
export const CREDITOS_DEMO = 'Fotos dos aparelhos: Wikimedia Commons — AzureSaturn, Ahmad Ali Karim, History012 (CC0); Padgriffin (CC BY 4.0); メイド理世, Hajoon0102, 茅野ふたば, Kcx36, Maksdroider (CC BY-SA 4.0); AbigailCav68 (WTFPL).';
const fotosDemo = (m, c) => (FOTOS_DEMO[`${m}|${c}`] || []).map(WM);

// ---------- dados ----------
export const CH = 'cel_demo_v3';
export function carregar() { let D = null; try { D = JSON.parse(LS.getItem(CH) || 'null'); } catch { } if (!D || !D.cfg || D.cfg.loja !== MARCA.nome || window.HRCara && D.cfg.cor !== HRCara.cor) { D = semear(); salvarD(D); } D.fotosModelo = D.fotosModelo || {}; if (D.demoFotos !== 1) { for (const k of Object.keys(FOTOS_DEMO)) { const [m, c] = k.split('|'); D.fotosModelo[chaveFoto({ modelo: m, cor: c })] = fotosDemo(m, c)[0]; } D.demoFotos = 1; salvarD(D); } FM = D.fotosModelo; return D; }
export function salvarD(D) { try { LS.setItem(CH, JSON.stringify(D)); return true; } catch { return false; } }

function semear() {
  const agora = new Date(), di = n => { const x = new Date(agora); x.setDate(x.getDate() - n); return x; };
  let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;   // aleatório fixo: a demo é sempre igual
  const pick = a => a[Math.floor(rnd() * a.length)];
  const A = [
    // modelo, gb, cor, cond, bateria, custo, preço, dias em estoque, fornecedor
    ['iPhone 17 Pro Max', 256, 'Laranja cósmico', 'novo', 100, 9150, 10499, 3, 'Distribuidora SP'], ['iPhone 17 Pro', 256, 'Prata', 'novo', 100, 8150, 9399, 6, 'Distribuidora SP'],
    ['iPhone 17', 256, 'Lavanda', 'novo', 100, 5900, 6799, 4, 'Distribuidora SP'], ['iPhone 16 Pro Max', 256, 'Titânio deserto', 'seminovo', 96, 6300, 7299, 9, 'Compra de cliente'],
    ['iPhone 16', 128, 'Azul', 'novo', 100, 4550, 5299, 12, 'Distribuidora SP'], ['iPhone 16 Plus', 128, 'Preto', 'vitrine', 100, 4900, 5699, 18, 'Distribuidora SP'],
    ['iPhone 15 Pro Max', 256, 'Titânio natural', 'seminovo', 91, 4700, 5599, 7, 'Compra de cliente'], ['iPhone 15 Pro', 128, 'Titânio natural', 'seminovo', 89, 3950, 4699, 15, 'Troca'],
    ['iPhone 15', 128, 'Rosa', 'seminovo', 93, 3300, 3999, 5, 'Compra de cliente'], ['iPhone 14 Pro Max', 256, 'Roxo', 'seminovo', 87, 3800, 4599, 21, 'Troca'],
    ['iPhone 14', 128, 'Azul', 'seminovo', 90, 2450, 2999, 11, 'Troca'], ['iPhone 13 Pro', 128, 'Verde-alpino', 'seminovo', 86, 2350, 2899, 8, 'Compra de cliente'],
    ['iPhone 13 Pro Max', 256, 'Dourado', 'seminovo', 85, 2950, 3599, 44, 'Troca'], ['iPhone 12', 128, 'Preto', 'seminovo', 84, 1400, 1799, 52, 'Troca'],
    ['iPhone 11', 64, 'Branco', 'seminovo', 83, 1050, 1399, 26, 'Troca'], ['Redmi Note 14 Pro+', 512, 'Branco', 'novo', 100, 1900, 2499, 10, 'Xiaomi atacado'],
    ['Redmi Note 14', 256, 'Preto', 'novo', 100, 1080, 1449, 6, 'Xiaomi atacado'], ['Poco X7 Pro', 512, 'Amarelo', 'novo', 100, 1850, 2399, 14, 'Xiaomi atacado'],
    ['Redmi 14C', 256, 'Preto', 'novo', 100, 690, 949, 9, 'Xiaomi atacado'], ['Realme 12', 256, 'Prata', 'novo', 100, 990, 1299, 2, 'Realme distribuidor'],
    ['Realme Note 60x', 128, 'Preto', 'novo', 100, 520, 699, 17, 'Realme distribuidor'],
  ];
  let ib = 352000000000000;
  const novoImei = () => comLuhn(String(ib += 7919 * 13).slice(0, 14));
  const ok = { tela: true, face: true, cam: true, som: true, mic: true, carga: true, wifi: true, botoes: true };
  const aps = A.map(([modelo, gb, cor, cond, bat, custo, preco, d, forn]) => ({ id: uid(), marca: marcaDe(modelo), modelo, gb, cor, cond, bat, custo, preco, imei: novoImei(), fornecedor: forn, entrada: ymd(di(d)), status: 'estoque', vitrine: true, fotos: fotosDemo(modelo, cor), teste: cond === 'novo' ? null : { ...ok }, acess: cond === 'novo' ? 'Caixa lacrada' : pick(['Caixa e cabo', 'Só o aparelho', 'Caixa, cabo e película']), garantiaApple: /iphone/i.test(modelo) && cond !== 'seminovo' ? addMes(ymd(di(d)), 12) : (/iphone 1[67]/i.test(modelo) ? addMes(ymd(di(d + 120)), 12) : null) }));
  aps[7].status = 'reservado'; aps[7].reserva = { cliente: 'Thaylanne Silva', tel: '74999120034', sinal: 300, ate: addDia(hoje(), 2) };

  const AC = [['Capinha MagSafe colorida', 'Capinhas', 18, 89.9, 85], ['Capinha silicone aveludada', 'Capinhas', 9, 59.9, 120], ['Película 3D vidro', 'Películas', 4.5, 39.9, 210], ['Película privacidade', 'Películas', 8, 59.9, 60],
    ['Carregador 20W USB-C', 'Carregadores', 32, 119.9, 35], ['Cabo USB-C / Lightning 1m', 'Cabos', 12, 49.9, 48], ['Cabo USB-C / USB-C 1m', 'Cabos', 11, 49.9, 40], ['Fone Bluetooth', 'Fones', 45, 129.9, 18],
    ['Power bank 10.000 mAh', 'Carregadores', 55, 159.9, 12], ['Suporte veicular magnético', 'Outros', 14, 49.9, 22], ['Capinha Xiaomi/Realme', 'Capinhas', 6, 39.9, 64], ['Lente da câmera (protetor)', 'Películas', 5, 29.9, 70]];
  const acess = AC.map(([nome, cat, custo, preco, qtd]) => ({ id: uid(), nome, cat, custo, preco, qtd, min: Math.round(qtd / 5) }));

  const NOMES = ['Thaylanne Silva', 'Crislei Cauanne', 'Pedro Henrique Lima', 'Maria Clara Souza', 'João Victor Rocha', 'Larissa Ribeiro', 'Antônio Carlos', 'Francisca Alves', 'Raimundo Nonato', 'Gabriel Santos', 'Ana Beatriz Costa', 'Lucas Ferreira', 'Edvaldo Pereira', 'Jéssica Moura', 'Wesley Araújo', 'Daiane Oliveira', 'Marcos Paulo', 'Rafaela Nunes'];
  const CID = ['Pilão Arcado - BA', 'Pilão Arcado - BA', 'Pilão Arcado - BA', 'Remanso - BA', 'Campo Alegre de Lourdes - BA', 'Xique-Xique - BA', 'Petrolina - PE', 'Juazeiro - BA', 'São Paulo - SP'];
  const clientes = NOMES.map((nome, i) => ({ id: uid(), nome, tel: '7499' + String(8100000 + i * 7331).slice(0, 7), cidade: pick(CID), cpf: '', desde: ymd(di(30 + i * 9)), nasc: '', video: rnd() < .5, obs: '' }));

  // vendas dos últimos 30 dias
  const VEND = [['iPhone 16 Pro Max', 256, 'Titânio preto', 'novo', 8400, 9599], ['iPhone 15', 128, 'Preto', 'seminovo', 3200, 3899], ['iPhone 13', 128, 'Rosa', 'seminovo', 1950, 2499], ['iPhone 14', 128, 'Roxo', 'seminovo', 2400, 2999],
    ['Realme 12', 256, 'Prata', 'novo', 990, 1299], ['Redmi Note 14', 256, 'Azul', 'novo', 1080, 1449], ['iPhone 16', 128, 'Rosa', 'novo', 4550, 5299], ['iPhone 12', 128, 'Branco', 'seminovo', 1400, 1799], ['iPhone 15 Pro Max', 256, 'Titânio natural', 'seminovo', 4700, 5599],
    ['Poco X7 Pro', 512, 'Preto', 'novo', 1850, 2399], ['iPhone 11', 64, 'Preto', 'seminovo', 1050, 1399], ['iPhone 17', 256, 'Azul-céu', 'novo', 5900, 6799], ['Realme Note 60x', 128, 'Preto', 'novo', 520, 699], ['iPhone 14 Pro', 256, 'Roxo', 'seminovo', 3500, 4299]];
  const TROCAS = [['iPhone 11', 64, 760], ['iPhone 12', 128, 1150], ['iPhone 13', 128, 1650], ['iPhone XR', 64, 480], ['Redmi Note 13', 128, 520]];
  const vendas = []; let nv = 1001;
  for (let d = 29; d >= 0; d--) {
    const n = (d % 7 === 0 ? 0 : rnd() < .35 ? 0 : 1) + (rnd() < .3 ? 1 : 0) + (d === 0 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const [modelo, gb, cor, cond, custo, preco] = pick(VEND), cli = pick(clientes), quando = di(d); quando.setHours(9 + Math.floor(rnd() * 9), Math.floor(rnd() * 60));
      if (quando > agora) quando.setTime(agora.getTime() - 3600e3);
      const itens = [{ tipo: 'ap', desc: `${modelo} ${gb} GB ${cor}`, modelo, gb, cor, cond, imei: novoImei(), preco, custo }];
      if (rnd() < .7) { const a = pick(acess.filter(x => /Capinha|Película/.test(x.nome))); itens.push({ tipo: 'ac', acId: a.id, desc: a.nome, qtd: 1, preco: a.preco, custo: a.custo }); }
      if (rnd() < .35 && !itens.some(i => i.acId === acess[2].id)) { const a = acess[2]; itens.push({ tipo: 'ac', acId: a.id, desc: a.nome, qtd: 1, preco: a.preco, custo: a.custo }); }
      const sub = itens.reduce((t, i) => t + i.preco * (i.qtd || 1), 0), custoT = itens.reduce((t, i) => t + i.custo * (i.qtd || 1), 0);
      const tr = /iphone 1[4-7]/i.test(modelo) && rnd() < .45 ? pick(TROCAS) : null, troca = tr ? { modelo: tr[0], gb: tr[1], valor: tr[2] } : null;
      const desconto = rnd() < .25 ? 50 : 0, liq = r2(sub - desconto - (troca?.valor || 0));
      const pagamentos = []; let resto = liq;
      if (liq > 2500 && rnd() < .55) { const e = Math.round(liq * (.2 + rnd() * .3) / 100) * 100; pagamentos.push({ forma: 'pix', valor: e }); resto = r2(liq - e); }
      const f = liq > 1200 ? (rnd() < .7 ? 'credito' : 'pix') : pick(['pix', 'pix', 'dinheiro', 'debito', 'credito']);
      if (f === 'credito') { const parc = pick([3, 6, 10, 12, 12, 18, 18]), D0 = { cfg: { taxas: TAXAS_PADRAO, repassa: true, semJurosAte: 1 } }, p = parcela(D0, resto, parc); pagamentos.push({ forma: 'credito', valor: resto, parcelas: parc, cobrado: p.tot, taxa: p.taxa, recebe: p.recebe }); }
      else if (f === 'debito') { const t = TAXAS_PADRAO[0]; pagamentos.push({ forma: 'debito', valor: resto, cobrado: resto, taxa: t, recebe: r2(resto * (1 - t / 100)) }); }
      else pagamentos.push({ forma: f, valor: resto });
      const recebe = pagamentos.reduce((t, p) => t + (p.recebe ?? p.valor), 0);
      const entrega = !/Pilão/.test(cli.cidade) && rnd() < .7 ? { tipo: 'envio', cidade: cli.cidade, frete: pick([35, 45, 60]), rastreio: d > 3 ? 'AB' + String(100000000 + Math.floor(rnd() * 899999999)) + 'BR' : '', status: d > 6 ? 'entregue' : d > 2 ? 'enviado' : 'separando' } : { tipo: 'retira' };
      vendas.push({ id: uid(), n: nv++, itens, desconto, cliente: { id: cli.id, nome: cli.nome, tel: cli.tel, cidade: cli.cidade }, troca, pagamentos, sub, total: liq, recebe: r2(recebe), custo: custoT, lucro: r2(recebe + (troca?.valor || 0) - custoT), garantia: cond === 'novo' ? 12 : 3, entrega, em: quando.toISOString(), vendedor: pick([MARCA.dono, 'Vendedor']) });
    }
  }
  // uma venda antiga: aniversário de compra (hora de oferecer troca)
  const velho = di(350); vendas.unshift({ id: uid(), n: 980, itens: [{ tipo: 'ap', desc: 'iPhone 13 128 GB Azul', modelo: 'iPhone 13', gb: 128, cor: 'Azul', cond: 'seminovo', imei: novoImei(), preco: 2999, custo: 2400 }], desconto: 0, cliente: { id: clientes[4].id, nome: clientes[4].nome, tel: clientes[4].tel, cidade: clientes[4].cidade }, troca: null, pagamentos: [{ forma: 'pix', valor: 2999 }], sub: 2999, total: 2999, recebe: 2999, custo: 2400, lucro: 599, garantia: 3, entrega: { tipo: 'retira' }, em: velho.toISOString(), vendedor: MARCA.dono });

  const espera = [
    { id: uid(), cliente: 'Wesley Araújo', tel: '74998123344', modelo: 'iPhone 15 Pro Max', gb: 256, cor: '', ate: 5500, troca: 'iPhone 12 128 GB', em: ymd(di(6)), status: 'aguardando' },
    { id: uid(), cliente: 'Daiane Oliveira', tel: '74999001122', modelo: 'iPhone 16 Pro', gb: 256, cor: 'Qualquer', ate: 7000, troca: '', em: ymd(di(3)), status: 'aguardando' },
    { id: uid(), cliente: 'Marcos Paulo', tel: '74988776611', modelo: 'iPhone 13 Pro', gb: 128, cor: 'Qualquer', ate: 2950, troca: 'Redmi Note 13', em: ymd(di(9)), status: 'aguardando' },
    { id: uid(), cliente: 'Rafaela Nunes', tel: '74997665544', modelo: 'Realme 12', gb: 256, cor: 'Prata', ate: 1350, troca: '', em: ymd(di(1)), status: 'aguardando' },
  ];
  const os = [
    { id: uid(), n: 301, cliente: 'José Antônio', tel: '74998885544', aparelho: 'iPhone 11', imei: '', defeito: 'Tela quebrada, touch funcionando', servico: 'Troca de tela', peca: 180, valor: 450, senha: '', status: 'conserto', em: di(1).toISOString(), prev: hoje(), checklist: ['Liga', 'Carrega'] },
    { id: uid(), n: 302, cliente: 'Ana Beatriz Costa', tel: '74999334455', aparelho: 'iPhone 12 Pro', imei: '', defeito: 'Bateria descarregando rápido (saúde 71%)', servico: 'Troca de bateria', peca: 150, valor: 380, senha: '', status: 'pronto', em: di(2).toISOString(), prev: hoje(), checklist: ['Liga', 'Carrega', 'Face ID'] },
    { id: uid(), n: 303, cliente: 'Carlos Eduardo', tel: '74988112200', aparelho: 'Redmi Note 13', imei: '', defeito: 'Não carrega', servico: 'Conector de carga', peca: 35, valor: 160, senha: '', status: 'recebido', em: agora.toISOString(), prev: addDia(hoje(), 1), checklist: ['Liga'] },
  ];
  return { cfg: { loja: MARCA.nome, cor: MARCA.cor, dono: MARCA.dono, zap: MARCA.zap, insta: MARCA.insta, cidade: MARCA.cidade, slogan: MARCA.slogan, verso: MARCA.verso, taxas: TAXAS_PADRAO.slice(), repassa: true, semJurosAte: 1, garantiaSemi: 3, metaMes: 120000, maxParc: 18 }, aps, acess, vendas, clientes, espera, os, proxVenda: nv, proxOs: 304 };
}
