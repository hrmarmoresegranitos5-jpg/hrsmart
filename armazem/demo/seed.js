/* seed.js: dados de exemplo. Fotos das polos: do próprio Instagram da loja. Preços, estoque, clientes e vendas são inventados. */
const PH = n => new URL(`../img/polo-${n}.jpg`, import.meta.url).href;
const CORPO = {
  camiseta: 'M130 70 170 55Q200 78 230 55L270 70 335 150 295 185 265 160V440H135V160L105 185 65 150Z',
  calca: 'M138 70H262L282 450H214L200 190 186 450H118Z', bermuda: 'M138 110H262L286 350H214L200 230 186 350H114Z' };
function desenho(t, c) {
  let g = '';
  if (CORPO[t]) { g = `<path d="${CORPO[t]}" fill="${c}" stroke="#0003" stroke-width="3" stroke-linejoin="round"/>`; const y = t === 'bermuda' ? 110 : 70;
    g += t === 'camiseta' ? '<path d="M170 55Q200 112 230 55Q200 82 170 55Z" fill="#0003"/>' : `<rect x="138" y="${y}" width="124" height="22" fill="#0003"/><path d="M200 ${y + 22}v98" stroke="#0004" stroke-width="3"/><path d="M146 ${y + 30}q22 4 26 30M254 ${y + 30}q-22 4-26 30" fill="none" stroke="#0004" stroke-width="3"/><circle cx="200" cy="${y + 11}" r="6" fill="#c9c9c9"/>`; }
  if (t === 'cinto') g = `<rect x="40" y="225" width="320" height="42" rx="6" fill="${c}"/><rect x="170" y="215" width="62" height="62" rx="8" fill="none" stroke="#a9a9ad" stroke-width="9"/><rect x="198" y="242" width="26" height="8" fill="#a9a9ad"/>`;
  if (t === 'bone') g = `<path d="M95 270C95 180 150 140 215 145 275 150 305 200 305 265L300 275C230 250 160 250 95 270Z" fill="${c}"/><path d="M95 268C70 280 50 300 48 318 95 300 170 285 250 268 210 252 150 250 95 268Z" fill="${c}" stroke="#0005" stroke-width="3"/><circle cx="212" cy="146" r="7" fill="#0005"/>`;
  if (t === 'tenis') g = `<path d="M60 300C70 250 92 220 120 212 140 240 172 238 190 210 220 250 270 270 325 280 346 285 350 305 348 322H60Z" fill="${c}" stroke="#0003" stroke-width="3"/><path d="M56 318H350Q352 346 332 346H72Q54 344 56 318Z" fill="#fafafa" stroke="#0003" stroke-width="3"/><path d="M196 226l-18 20M214 242l-18 20M234 256l-18 18" stroke="#fafafa" stroke-width="6" stroke-linecap="round"/>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#e6e6e7"/><ellipse cx="200" cy="462" rx="118" ry="10" fill="#0001"/>${g}</svg>`);
}
const PMG = 'P, M, G, GG', NUM = '38, 40, 42, 44, 46';
const L = [
  // id, nome, foto(s), preço a prazo, à vista, custo, categoria, tamanhos, cores, extras
  ['adg01', 'Polo Quadriculada Zíper', [PH(1)], 139.9, 129.9, 62, 'Polos', PMG, 'Verde-escuro, Preto, Vinho, Off-white', { featured: true, badge: 'Novo', d: 'Polo com trama quadriculada em relevo e gola encorpada. Boa para sair à noite ou para o trabalho.' }],
  ['adg02', 'Polo Lisa Meio Zíper', [PH(2)], 119.9, 109.9, 52, 'Polos', PMG, 'Azul-marinho, Preto, Vermelho, Marrom, Azul-royal', { featured: true, d: 'Polo lisa com fechamento em meio zíper. Seis cores para combinar com jeans, sarja ou bermuda.' }],
  ['adg03', 'Polo Textura Botão', [PH(3)], 139.9, 129.9, 60, 'Polos', PMG, 'Marrom, Off-white, Preto, Branco', { featured: true, d: 'Polo com textura aparente e botões perolados. Gola que fica no lugar.' }],
  ['adg04', 'Polo Tricot Canelada', [PH(4)], 159.9, 149.9, 72, 'Polos', PMG, 'Off-white, Grafite, Azul-marinho', { featured: true, badge: 'Novo', d: 'Polo de tricot canelada, com três botões e barra ajustada.' }],
  ['adg05', 'Polo Tricot Trançada', [PH(5)], 159.9, 149.9, 74, 'Polos', PMG, 'Marrom, Cinza, Azul-marinho', { sale: 139.9, d: 'Polo de tricot com trama trançada e barra canelada.' }],
  ['adg06', 'Polo Listras em Relevo', [PH(6)], 149.9, 139.9, 68, 'Polos', PMG, 'Branco, Marrom, Verde-claro, Preto', { featured: true, d: 'Polo com listras em relevo na vertical e quatro botões.' }],
  ['adg07', 'Camiseta Básica Premium', [desenho('camiseta', '#1f1f22')], 79.9, 74.9, 31, 'Camisetas', PMG, 'Preto, Branco, Off-white', {}],
  ['adg08', 'Calça Jeans Slim Escura', [desenho('calca', '#27324a')], 189.9, 179.9, 88, 'Calças', NUM, 'Jeans-escuro, Preto', { featured: true }],
  ['adg09', 'Calça Sarja Slim', [desenho('calca', '#7d6b58')], 179.9, 169.9, 82, 'Calças', NUM, 'Caqui, Preto', {}],
  ['adg10', 'Bermuda Sarja', [desenho('bermuda', '#3f4a3c')], 119.9, 112.9, 54, 'Bermudas', NUM, 'Verde-militar, Bege, Preto', {}],
  ['adg11', 'Tênis Casual', [desenho('tenis', '#2a2a2d')], 249.9, 234.9, 128, 'Calçados', '38, 39, 40, 41, 42, 43', 'Preto, Branco', { featured: true }],
  ['adg12', 'Cinto de Couro', [desenho('cinto', '#1a1a1c')], 79.9, 74.9, 33, 'Acessórios', '', 'Preto, Marrom', {}],
  ['adg13', 'Boné Aba Curva', [desenho('bone', '#1f1f22')], 89.9, 84.9, 38, 'Acessórios', '', 'Preto, Branco', { zero: true }]
];
const lst = s => s ? s.split(',').map(x => x.trim()) : [''];
const ean8 = n => { const b = '2' + String(n).padStart(6, '0'), s = [...b].reduce((a, c, i) => a + (+c) * (i % 2 ? 1 : 3), 0); return b + (10 - s % 10) % 10; };
export function semente(H) {
  let sd = 20261227; const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647, um = a => a[Math.floor(rnd() * a.length)], r2 = n => Math.round(n * 100) / 100;
  const dia = n => { const d = new Date(H + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }, em = (n, h, m) => new Date(`${dia(n)}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00-03:00`).toISOString();
  const agora = k => new Date(Math.max(Date.parse(em(0, 0, 1)), Date.now() - k * 47 * 6e4)).toISOString();
  const products = {}, p = {}, V = []; let cod = 4100;
  L.forEach(([id, name, images, price, vista, custo, category, sizes, colors, o], i) => {
    const variants = {}, barcodes = {}; lst(sizes).forEach((s, a) => lst(colors).forEach((c, b) => { const k = s + '|' + c; variants[k] = o.zero ? 0 : (a * 2 + b * 3 + i) % 7 === 0 ? 0 : 1 + (a + b * 2 + i) % 5; barcodes[k] = ean8(++cod); if (!o.zero && id !== 'adg12') V.push([id, k]); }));
    products[id] = { name, price, precoVista: vista, category, sizes, colors, variants, barcodes, codes: Object.values(barcodes), stock: Object.values(variants).reduce((a, b) => a + b, 0), images, image: images[0], active: true, featured: !!o.featured, badge: o.badge || '', onSale: !!o.sale, salePrice: o.sale || 0,
      description: o.d || 'Peça de exemplo. No sistema de verdade entram a foto e a descrição da loja.', createdAt: em(id === 'adg12' ? -95 : -2 - i, 9, 30), updatedAt: em(-1, 9, 0) };
    p[id] = { custo, markup: Math.round((price / custo - 1) * 100), fornecedor: i < 6 ? 'Malharia Exemplo' : 'Fornecedor Exemplo' };
  });
  const cli = [['João Pedro', 0, '1994'], ['Carlos Alberto', 4, '1988'], ['Lucas Santos', 11, '1999'], ['Marcos Vinícius', 40, '1985'], ['Rafael Lima', 75, '1992'], ['Diego Alves', 120, '1996'], ['Anderson Rocha', 160, '1990'], ['Felipe Souza', 210, '2000']];
  const clientes = {}; cli.forEach(([nome, d, a], i) => { const n = dia(d).slice(5); clientes['c' + (i + 1)] = { nome: nome, telefone: '7490000000' + (i + 1), nascimento: a + '-' + (n === '02-29' ? '02-28' : n), mmdd: n, endereco: '', consentimento: true, consentimentoEm: em(-60, 10, 0), createdAt: em(-60 + i, 10, 0), origem: 'loja', ...(i < 1 ? { cpf: '11144477735' } : {}) }; });
  const TX = { debito: 1.4, 1: 3.2, 2: 4.6, 3: 5.3, 4: 6, 5: 6.7, 6: 7.4, 7: 8.3, 8: 9, 9: 9.7, 10: 10.4, 11: 11.1, 12: 11.8 };
  const vendas = {}, caixa = {}; let num = 0;
  const vende = (n, h, m, forma) => {
    const its = Array.from({ length: rnd() < .35 ? 2 : 1 }, () => { const [pid, key] = um(V.slice(0, rnd() < .7 ? 84 : V.length)), q = products[pid], base = q.onSale ? q.salePrice : (forma === 'pix' || forma === 'dinheiro') ? q.precoVista : q.price; return { pid, key, nome: q.name, label: key.split('|').filter(Boolean).join(' · '), code: q.barcodes[key], preco: base, qtd: 1, custo: p[pid].custo }; });
    const t = r2(its.reduce((a, x) => a + x.preco, 0)), v = { itens: its, subtotal: t, desconto: 0, total: t, descontoVista: 0, forma, cliente: '', clienteId: '', em: em(n, h, m), data: dia(n), por: 'loja@armazemdagrife.demo', status: 'ok', numero: ++num, vendedor: um(['Vendedor 1', 'Vendedor 2']) };
    if (rnd() < .3) { const k = 'c' + (1 + Math.floor(rnd() * 7)); v.clienteId = k; v.cliente = clientes[k].nome; }
    if (forma === 'credito') { const k = t > 200 ? 3 : um([1, 2, 3]); Object.assign(v, { parcelasCartao: k, valorParcela: r2(t / k), jurosCartao: 0, taxaMaquina: TX[k], liquidoMaquina: r2(t * (1 - TX[k] / 100)) }); }
    if (forma === 'debito') Object.assign(v, { taxaMaquina: 1.4, liquidoMaquina: r2(t * .986) });
    vendas['v' + String(num).padStart(4, '0')] = v; return v;
  };
  { const v = vende(-112, 16, 10, 'pix'); v.cliente = clientes.c8.nome; v.clienteId = 'c8'; }
  const F = ['pix', 'pix', 'pix', 'credito', 'credito', 'debito', 'dinheiro'];
  for (let n = -75; n < 0; n++) { const w = new Date(dia(n) + 'T12:00:00Z').getUTCDay(); if (!w) continue; const q = (w === 6 ? 5 : 2) + Math.floor(rnd() * 4); for (let k = 0; k < q; k++) vende(n, 8 + Math.floor(k * 9 / q), Math.floor(rnd() * 60), um(F)); }
  [['pix', 0, 1], ['credito', 0, 2], ['dinheiro', 0, 3], ['pix', 0, 4]].forEach(([f], i) => { vende(0, 0, i, f).em = agora(4 - i); });
  caixa.ab = { tipo: 'abertura', valor: 100, data: H, em: agora(6), por: 'loja@armazemdagrife.demo', desc: 'Troco inicial' };
  [['Aluguel', 'Aluguel do ponto', 900], ['Energia', 'Conta de luz', 260], ['Internet', 'Internet da loja', 100]].forEach(([categoria, desc, valor], i) => { caixa['d' + i] = { tipo: 'despesa', categoria, desc, valor, forma: 'pix', data: H.slice(0, 8) + '01', em: em(0, 0, 0).replace(H, H.slice(0, 8) + '01'), por: 'loja@armazemdagrife.demo' }; });
  const carne = (c, total, entrada, pri, pagas) => { const v = r2((total - entrada) / 3); return { clienteId: c, clienteNome: clientes[c].nome, telefone: clientes[c].telefone, total, entrada, numero: 0, status: 'aberto', data: dia(pri - 30), em: em(pri - 30, 15, 0), por: 'loja@armazemdagrife.demo', parcelas: [0, 1, 2].map(i => ({ n: i + 1, valor: v, venc: dia(pri + i * 30), pago: i < pagas, ...(i < pagas ? { pagoEm: em(pri + i * 30, 10, 0), forma: 'pix' } : {}) })) }; };
  const carnes = { k1: carne('c1', 299.8, 59.8, -8, 0), k2: carne('c2', 389.7, 89.7, 3, 0), k3: carne('c3', 249.9, 0, -20, 1) };
  const it = (id, size, color) => ({ productId: id, name: products[id].name, qty: 1, price: products[id].onSale ? products[id].salePrice : products[id].price, size, color });
  const ped = (i, items, payment, status, n, h) => ({ customer: { name: clientes[i].nome, phone: clientes[i].telefone, address: 'Retirada na loja' }, items, total: r2(items.reduce((a, x) => a + x.price, 0)), payment, status, createdAt: em(n, h, 20), source: 'site', code: 'AG-' + (1040 + h) });
  const orders = { o1: ped('c4', [it('adg04', 'M', 'Off-white')], 'Pix', 'Recebido', -1, 21), o2: ped('c6', [it('adg01', 'G', 'Verde-escuro'), it('adg08', '42', 'Jeans-escuro')], 'Cartão', 'Recebido', -1, 19), o3: ped('c5', [it('adg06', 'P', 'Marrom')], 'Pix', 'Concluído', -4, 11) };
  const avisos = { a1: { productId: 'adg13', productName: 'Boné Aba Curva', name: 'Felipe Souza', phone: '74900000008', size: '', color: 'Preto', status: 'novo', createdAt: em(-1, 18, 0) } };
  const rv = (stars, comment, n, approved = true) => ({ stars, name: 'Cliente de exemplo', comment, photo: '', approved, createdAt: { __ts: Date.parse(em(n, 16, 0)) } });
  const reviews = { r1: rv(5, 'Texto de exemplo: aqui aparece o que o cliente escreveu.', -3), r2: rv(5, 'Texto de exemplo de avaliação.', -9), r3: rv(4, 'Texto de exemplo de avaliação.', -15), r4: rv(5, 'Exemplo de avaliação esperando você aprovar.', -1, false) };
  const orcamentos = { q1: { itens: [{ pid: 'adg02', key: 'M|Preto', nome: products.adg02.name, label: 'M · Preto', preco: 119.9, vista: 109.9, qtd: 4, foto: products.adg02.image }], desconto: 0, vista: 439.6, cartao: 479.6, vezes: 6, parcela: 79.93, cliente: 'Anderson Rocha', clienteId: 'c7', telefone: '74900000007', obs: '', validade: dia(4), data: dia(-1), em: em(-1, 17, 0), por: 'loja@armazemdagrife.demo', status: 'aberto' } };
  const C = window.STORE_CONFIG.defaults;
  return { products, privado: { produtos: { p } }, clientes, vendas, caixa, carnes, orders, avisos, reviews, orcamentos, compras: {}, registros: {},
    settings: { store: { whatsapp: C.whatsapp, instagram: C.instagram, address: C.address, hours: C.hours, pixDiscount: 0, payPix: true, payCredit: true, payDebit: true, payCash: true, installments: 6, installmentMode: 'no_interest', shippingEnabled: true, shippingType: 'consult', pickupEnabled: true, shippingRegions: 'Enviamos para todo o Brasil', lowStock: 2, natal: false, natalPerguntado: true, returnPolicy: '', categories: ['Polos', 'Camisetas', 'Calças', 'Bermudas', 'Calçados', 'Acessórios'], updatedAt: em(-1, 9, 0) },
      vendas: { cartao: { max: 12, semJuros: 6, margem: 0, taxas: TX }, vendedores: [{ nome: 'Vendedor 1', pct: 3 }, { nome: 'Vendedor 2', pct: 3 }] }, contadores: { venda: num }, nfcPublic: { nfcMessage: 'Seja bem-vindo! Fique à vontade.', nfcLinks: [], nfcTheme: 'rosa' }, nfcPrivate: {}, aniversario: { ativo: true, tipo: 'desc', valor: 10, dias: 7, mensagem: 'Feliz aniversário! Um presente da Armazém da Grife para você.' } } };
}
export const FOTO_NOTA = { fornecedor: 'Malharia Exemplo', itens: ['P', 'M', 'G'].flatMap(tamanho => ['Preto', 'Azul-marinho'].map(cor => ({ produto: 'Polo Piquet Lisa', ref: '1027', cor, tamanho, qtd: 2, custo: 48.9, venda: 119.9 }))) };
export function descreve(t) { const n = (t.match(/\\"nome\\":\\"([^"\\]+)/) || [])[1] || 'Peça'; return `${n} com visual limpo e fácil de combinar. Vai bem com jeans, sarja ou bermuda, no dia a dia ou para sair.\n\nDestaques:\n• Fácil de combinar\n• Texto de exemplo: no sistema de verdade ele é escrito pela foto da peça`; }
