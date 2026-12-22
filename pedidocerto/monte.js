/* Monte o seu — Pedido Certo (Biblioteca 301 e 306; função liga/desliga 'monte').
   O cliente toca no ingrediente, ele cai no prato e o preço muda no botão.
   Produto que usa esta tela: { monte:'pilha' | 'pizza' | 'tigela', grupos:[Tamanho (1 de 1), Ingredientes (várias)] }.
   Cada opção de Ingredientes tem `ing` (chave do desenho em ING), preço e `esg` (em falta).
   No carrinho vira item normal com `adics`: cozinha, caixa, estoque e relatórios não mudam.
   Desenhos próprios da HR Smart, sem foto de terceiros. Expõe window.PCMonte. */
(function () {
  'use strict';
  const MAX_IGUAL = 2;                       // a mesma coisa até 2 vezes
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (w, h, miolo, extra = '') => `<svg viewBox="0 0 ${w} ${h}" ${extra} aria-hidden="true">${miolo}</svg>`;

  /* ---------- desenhos: visto de cima (círculo do ingrediente e pedaços na pizza/açaí) ---------- */
  const D = {
    mussarela: '<path d="M7 14 30 7l4 15-9 12L8 29z" fill="#f7dc8b"/><path d="M8 29 25 34l9-12-1 5-8 11L8 33z" fill="#dcb352"/><path d="M12 16l14-4M12 22l16-3M13 27l10-1" stroke="#fff0bd" stroke-width="2" stroke-linecap="round"/>',
    calabresa: '<circle cx="20" cy="20" r="16" fill="#8f2219"/><circle cx="20" cy="20" r="14" fill="#c23c2b"/><g fill="#e8917d"><circle cx="14" cy="15" r="2"/><circle cx="25" cy="13" r="1.6"/><circle cx="27" cy="23" r="2.1"/><circle cx="17" cy="27" r="1.7"/><circle cx="20" cy="19" r="1.4"/><circle cx="11" cy="22" r="1.2"/></g><g fill="#8f2219"><circle cx="21" cy="25" r="1.1"/><circle cx="19" cy="12" r="1"/><circle cx="29" cy="18" r="1"/></g>',
    carnedesol: '<path d="M6 20c1-8 9-12 15-10 8 1 13 6 12 12-1 7-9 9-15 8C11 30 6 27 6 20z" fill="#6d3420"/><path d="M9 19c2-6 8-8 13-7 5 1 9 4 8 8-1 5-7 6-12 6-5-1-9-3-9-7z" fill="#94502f"/><path d="M12 18c4-3 9-3 14-1M12 22c5-2 10-1 14 1" stroke="#c98a5c" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    catupiry: '<path d="M8 22c-1-7 5-13 12-12 7 0 13 5 12 11 0 7-6 10-12 10S8 28 8 22z" fill="#fff6dd"/><path d="M12 22c0-5 4-8 8-7 4 0 7 3 6 6s-3 4-6 3" fill="none" stroke="#e6d3a1" stroke-width="2" stroke-linecap="round"/>',
    cebola: '<g fill="none"><circle cx="20" cy="20" r="15" stroke="#a24a86" stroke-width="2.6"/><circle cx="20" cy="20" r="12.6" stroke="#f3dcec" stroke-width="2.8"/><circle cx="20" cy="20" r="8.6" stroke="#c785b1" stroke-width="1.4"/><circle cx="20" cy="20" r="7" stroke="#f3dcec" stroke-width="2"/></g>',
    tomate: '<circle cx="20" cy="20" r="16" fill="#c3281d"/><circle cx="20" cy="20" r="13.8" fill="#e8513f"/><g fill="#f48f72"><path d="M20 18c-4-2-6-6-4-9 3-1 7-1 9 0 1 4-1 7-5 9z"/><path d="M22 21c4-3 8-3 10 0 0 4-2 6-5 8-3-1-5-4-5-8z"/><path d="M18 21c0 4-2 7-5 8-3-2-5-5-5-8 3-3 7-3 10 0z"/></g><g fill="#fbe3a2"><circle cx="19" cy="12" r="1"/><circle cx="22" cy="13" r="1"/><circle cx="27" cy="22" r="1"/><circle cx="26" cy="25" r="1"/><circle cx="12" cy="22" r="1"/><circle cx="13" cy="25" r="1"/></g>',
    azeitona: '<circle cx="20" cy="20" r="11" fill="none" stroke="#23241d" stroke-width="8"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#55573f" stroke-width="1.6" stroke-dasharray="16 62"/>',
    manjericao: '<path d="M20 4c10 5 14 14 10 23-2 5-6 8-10 9-4-1-8-4-10-9C6 18 10 9 20 4z" fill="#2f7d33"/><path d="M20 6v28M20 14l-6-3M20 14l6-3M20 21l-8-3M20 21l8-3M20 28l-6-2M20 28l6-2" stroke="#8cc774" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    queijo: '<path d="M5 13 21 6l14 10-16 9z" fill="#ffc83a"/><path d="M5 13l14 12v7L5 19z" fill="#e39c14"/><path d="M19 25l16-9v7l-16 9z" fill="#f4b126"/>',
    bacon: '<path d="M4 15c5-6 9 3 15-2s9-2 17-3v13c-7 1-11-2-16 3s-11-3-16 3z" fill="#a8322a"/><path d="M4 19c5-5 9 3 15-1s9-3 17-3v3c-8 0-11-1-16 3s-10-3-16 2z" fill="#f3c3a5"/><path d="M4 26c5-5 10 2 15-2s10-3 17-3" stroke="#d8735d" stroke-width="1.8" fill="none"/>',
    ovo: '<path d="M7 22c-3-7 3-14 11-15 6-1 9 3 13 6 5 5 3 14-3 17-7 4-18 2-21-8z" fill="#fffdf6" stroke="#e9e1cd" stroke-width="1.2"/><circle cx="20" cy="20" r="7" fill="#f8b11e"/><path d="M16 18c1-2 3-3 5-2" stroke="#ffe08a" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    alface: '<path d="M20 5c4-3 8 0 9 3 4 0 6 4 4 8 3 3 2 8-2 9 0 5-5 7-8 5-2 4-7 4-9 0-4 1-8-2-7-6-4-2-4-7-1-9-1-5 3-8 7-7 1-3 4-5 7-3z" fill="#62ad3b"/><path d="M20 33C19 24 20 15 21 9M20 24l-8-6M20 26l8-6M20 17l-5-5M21 18l6-5" stroke="#c9e8a4" stroke-width="1.7" fill="none" stroke-linecap="round"/>',
    picles: '<path d="M20 5c3 0 4 2 7 3s4 3 5 6 2 4 1 7-2 5-4 7-4 4-7 4-5 1-8-1-5-3-6-6-2-5 0-8 1-5 4-7 5-5 8-5z" fill="#4c7a22"/><circle cx="20" cy="19.500" r="11.500" fill="#a9c455"/><g fill="#dce79b"><ellipse cx="20" cy="13" rx="1.400" ry="2.400"/><ellipse cx="20" cy="26" rx="1.400" ry="2.400"/><ellipse cx="13.500" cy="19.500" rx="2.400" ry="1.400"/><ellipse cx="26.500" cy="19.500" rx="2.400" ry="1.400"/></g>',
    molho: '<path d="M7 17h26c0 9-5 15-13 15S7 26 7 17z" fill="#d9d9d6"/><ellipse cx="20" cy="17" rx="14" ry="6" fill="#f0f0ee"/><ellipse cx="20" cy="17" rx="11" ry="4.300" fill="#e58a4e"/><path d="M13 17c3-2 5 1 8-1s4 0 6 0" stroke="#f8c79f" stroke-width="1.400" fill="none" stroke-linecap="round"/>',
    banana: '<circle cx="20" cy="20" r="14.500" fill="#e8c65a"/><circle cx="20" cy="20" r="13" fill="#fbeeb6"/><g stroke="#d9b95d" stroke-width="1.500" stroke-linecap="round"><path d="M20 20v-6M20 20l5 4M20 20l-5 4"/></g><g fill="#7a5a28"><circle cx="18" cy="16" r=".9"/><circle cx="24" cy="21" r=".9"/><circle cx="18" cy="24" r=".9"/></g>',
    morango: '<path d="M20 35C11 30 6 22 8 14c3-5 9-5 12-2 3-3 9-3 12 2 2 8-3 16-12 21z" fill="#cf2535"/><path d="M20 31c-6-4-9-10-8-15 2-3 6-2 8 1 2-3 6-4 8-1 1 5-2 11-8 15z" fill="#f08387"/><path d="M20 28c-3-3-4-6-3-9 1 0 2 1 3 2 1-1 2-2 3-2 1 3 0 6-3 9z" fill="#fde1df"/>',
    uva: '<ellipse cx="20" cy="20" rx="13" ry="15" fill="#86a83a"/><ellipse cx="19" cy="19" rx="10.500" ry="12.500" fill="#b4cf62"/><path d="M14 13c1-3 4-4 6-4" stroke="#eef6c4" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M20 14v11" stroke="#d9e8a0" stroke-width="1.800" stroke-linecap="round"/>',
    granola: '<g><path d="M6 21l7-5 6 4-3 7-8 1z" fill="#b87832"/><path d="M19 12l8-3 6 5-5 6-8-1z" fill="#d39a4e"/><path d="M21 24l7-4 6 5-4 7-8-1z" fill="#a4652a"/><path d="M11 30l6-2 3 4-4 3z" fill="#e0b16a"/><path d="M8 12l5-3 3 3-3 3z" fill="#e6c389"/></g>',
    leiteempo: '<path d="M4 29c4-9 9-16 16-16s12 7 16 16c-8 4-24 4-32 0z" fill="#fffdf4"/><path d="M4 29c8 4 24 4 32 0-1 3-7 5-16 5S5 32 4 29z" fill="#e2dcc6"/><g fill="#e2dcc6"><circle cx="18" cy="21" r="1"/><circle cx="24" cy="24" r="1"/><circle cx="13" cy="26" r="1"/><circle cx="21" cy="17" r=".8"/></g>',
    condensado: '<path d="M5 14c6-7 9 6 15 0s9 5 15 0M5 22c6-7 9 6 15 0s9 5 15 0M5 30c6-7 9 6 15 0s9 5 15 0" fill="none" stroke="#d9c48c" stroke-width="5" stroke-linecap="round"/><path d="M5 13.500c6-7 9 6 15 0s9 5 15 0M5 21.500c6-7 9 6 15 0s9 5 15 0M5 29.500c6-7 9 6 15 0s9 5 15 0" fill="none" stroke="#fff3cf" stroke-width="3.400" stroke-linecap="round"/>',
    pacoca: '<path d="M9 15v11c0 3 5 6 11 6s11-3 11-6V15z" fill="#b98548"/><ellipse cx="20" cy="15" rx="11" ry="5.500" fill="#dcb179"/><g fill="#8f6230"><circle cx="16" cy="15" r="1"/><circle cx="22" cy="13" r="1"/><circle cx="25" cy="16" r=".9"/><circle cx="14" cy="23" r="1"/><circle cx="22" cy="26" r="1"/><circle cx="27" cy="22" r=".9"/></g>',
    confete: '<g stroke-width="4" stroke-linecap="round"><path d="M9 11l5 3" stroke="#e2483d"/><path d="M22 8l1 5" stroke="#3b82c4"/><path d="M30 14l-4 3" stroke="#f0b429"/><path d="M8 23l5-2" stroke="#4a9d4f"/><path d="M19 20l4 3" stroke="#e77fb0"/><path d="M30 25l1 5" stroke="#e2483d"/><path d="M14 31l5-2" stroke="#f0b429"/></g>'
  };
  const ic = k => svg(40, 40, D[k] || '<circle cx="20" cy="20" r="14" fill="#b9b9b5"/><path d="M20 13v14M13 20h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>');

  /* ---------- camadas do lanche, vistas de lado (largura 260): [altura do desenho, quanto ocupa na pilha, desenho] ---------- */
  const L = {
    paobaixo: [40, 32, '<path d="M14 3h232c4 0 6 3 5 8-2 17-14 26-34 26H43C23 37 11 28 9 11 8 6 10 3 14 3z" fill="#d18a3d"/><path d="M14 3h232c4 0 6 3 5 7H9c-1-4 1-7 5-7z" fill="#f3cf90"/><path d="M22 27c10 6 20 6 36 6h140" stroke="#b06e29" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>'],
    paocima: [84, 70, '<path d="M8 72C6 30 52 4 130 4s124 26 122 68c0 6-4 9-10 9H18c-6 0-10-3-10-9z" fill="#d58f3f"/><path d="M24 50C36 24 78 12 130 12c40 0 74 7 93 21-30-9-60-11-93-11-46 0-84 9-106 28z" fill="#eab163"/><path d="M9 73h242c-1 5-4 8-9 8H18c-5 0-8-3-9-8z" fill="#f3cf90"/><g fill="#fff3d3"><ellipse cx="78" cy="32" rx="6" ry="3.200" transform="rotate(-24 78 32)"/><ellipse cx="108" cy="22" rx="6" ry="3.200" transform="rotate(8 108 22)"/><ellipse cx="142" cy="28" rx="6" ry="3.200" transform="rotate(-10 142 28)"/><ellipse cx="172" cy="22" rx="6" ry="3.200" transform="rotate(20 172 22)"/><ellipse cx="200" cy="38" rx="6" ry="3.200" transform="rotate(30 200 38)"/><ellipse cx="120" cy="42" rx="6" ry="3.200" transform="rotate(-18 120 42)"/><ellipse cx="56" cy="48" rx="6" ry="3.200" transform="rotate(-30 56 48)"/><ellipse cx="168" cy="44" rx="6" ry="3.200" transform="rotate(6 168 44)"/><ellipse cx="90" cy="54" rx="6" ry="3.200" transform="rotate(14 90 54)"/></g>'],
    carne: [36, 28, '<path d="M12 10C18 3 34 5 48 3c28-2 50 2 82 0s60-2 86 1c16 1 28 1 32 8 4 9-2 20-14 21-30 3-68 1-104 2-34 0-70 1-98-2C16 32 6 20 12 10z" fill="#5c2f1c"/><path d="M18 12c10-5 30-4 52-5 40-1 90-1 130 0 18 1 36 1 42 6-60 5-160 4-224-1z" fill="#80452a"/><g fill="#3e1d10"><ellipse cx="50" cy="24" rx="9" ry="2.600"/><ellipse cx="96" cy="21" rx="11" ry="2.600"/><ellipse cx="150" cy="25" rx="10" ry="2.600"/><ellipse cx="206" cy="21" rx="10" ry="2.600"/></g><g fill="#a5653f"><circle cx="72" cy="17" r="2"/><circle cx="124" cy="16" r="2"/><circle cx="178" cy="17" r="2"/></g>'],
    queijo: [34, 9, '<path d="M6 2h248l-22 10-14 3c-3 14-12 17-16 2l-34 1-18 11c-6 5-13 3-15-2l-8-9-52 1c-4 11-14 12-17 0l-30-4z" fill="#ffc531"/><path d="M6 2h248l-9 4H20z" fill="#ffe08a"/>'],
    bacon: [24, 13, '<path d="M2 11c14-11 26 5 42-2s26 6 42-1 28 5 44-1 26 6 42-1 28 6 42-1 28 4 42-2v10c-14 7-28-4-42 3s-28-5-42 2-28-6-42 1-28-6-44 1-26-6-42 1-28-7-42 3z" fill="#a32e27"/><path d="M2 13c14-10 26 5 42-2s26 6 42-1 28 5 44-1 26 6 42-1 28 6 42-1 28 4 42-2v4c-14 6-28-4-42 2s-28-5-42 1-28-6-42 1-28-6-44 0-26-6-42 1-28-6-42 3z" fill="#f2bea0"/>'],
    ovo: [30, 15, '<path d="M8 15C20 6 60 9 90 7s70-3 104 1c26 1 50 1 58 8 2 6-12 6-20 5-8 9-18 7-24 1l-58 1c-8 7-20 7-26 0l-66-1c-8 7-20 6-24-1-14 2-30 0-26-6z" fill="#fffdf5"/><path d="M8 15c-3 6 12 8 26 6 4 7 16 8 24 1l66 1c6 7 18 7 26 0l58-1c6 6 16 8 24-1 8 1 22 1 20-5-20 4-230 5-244-1z" fill="#e8e0cb"/><path d="M96 9c4-9 60-10 66 0-14 4-50 4-66 0z" fill="#f7ab17"/>'],
    alface: [32, 13, '<path d="M2 10C40 2 220 2 258 10c2 7-8 9-13 6-3 10-15 11-19 2-5 11-18 11-22 0-5 12-19 12-23 1-5 12-19 12-23 0-5 12-19 12-24 0-5 12-19 12-23 0-5 11-19 11-23-1-5 11-18 11-23 0-5 9-17 8-20-2-6 5-16 1-13-6z" fill="#5fae38"/><path d="M2 10C40 2 220 2 258 10c-50 5-206 5-256 0z" fill="#93d060"/>'],
    tomate: [20, 14, '<rect x="12" y="3" width="116" height="14" rx="7" fill="#cb2f22"/><rect x="132" y="3" width="116" height="14" rx="7" fill="#cb2f22"/><rect x="18" y="5" width="104" height="5" rx="2.500" fill="#f07a62"/><rect x="138" y="5" width="104" height="5" rx="2.500" fill="#f07a62"/>'],
    cebola: [18, 11, '<g fill="#f5e3ef" stroke="#a24a86" stroke-width="2.400"><rect x="16" y="3" width="82" height="10" rx="5"/><rect x="88" y="5" width="86" height="10" rx="5"/><rect x="164" y="3" width="80" height="10" rx="5"/></g>'],
    picles: [16, 11, '<g fill="#a9c455" stroke="#4c7a22" stroke-width="2.600"><rect x="24" y="3" width="46" height="9" rx="4.500"/><rect x="78" y="4" width="46" height="9" rx="4.500"/><rect x="132" y="3" width="46" height="9" rx="4.500"/><rect x="188" y="4" width="46" height="9" rx="4.500"/></g>'],
    molho: [28, 7, '<path d="M14 6c30-6 200-6 232 0 6 6-6 8-16 7-2 12-12 14-15 1l-52 1c-3 14-13 14-16 0l-54 1c-2 9-10 10-13 0l-40-2c-3 9-12 8-14-1-10 0-18-2-12-7z" fill="#e2803f"/><path d="M24 6c40-4 170-4 210 0-40 3-170 3-210 0z" fill="#f5b181"/>']
  };

  /* ---------- pratos redondos ---------- */
  const blob = (cx, cy, r, n, v, s) => { let d = ''; n = 120; for (let i = 0; i <= n; i++) { const a = i % n / n * Math.PI * 2, k = r + v * Math.sin(a * 7 + s) + v * .6 * Math.cos(a * 12 + s * 2); d += (i ? 'L' : 'M') + (cx + Math.cos(a) * k).toFixed(1) + ' ' + (cy + Math.sin(a) * k).toFixed(1); } return d + 'z'; };
  const espalha = (n, r, f) => { let o = ''; for (let i = 0; i < n; i++) { const a = i * 2.39996, d = r * Math.sqrt((i + .5) / n); o += f(150 + Math.cos(a) * d, 150 + Math.sin(a) * d, i); } return o; };
  const PRATO = {
    pizza: svg(300, 300, `<path d="${blob(150, 150, 143, 64, 1.6, 1)}" fill="#c98035"/><path d="${blob(150, 149, 138, 64, 1.6, 2)}" fill="#e9b566"/><path d="${blob(150, 149, 130, 64, 1.4, 5)}" fill="#f0c784"/>
      <path d="${blob(150, 150, 118, 60, 2, 3)}" fill="#a32616"/><path d="${blob(150, 150, 114, 60, 2.2, 4)}" fill="#c93a20"/>
      <g fill="none" stroke="#e25d39" stroke-width="5" stroke-linecap="round" opacity=".75"><path d="M150 150c10-12 26 2 18 18s-40 16-50-4 12-52 42-50 58 32 48 66-54 50-90 34-54-62-34-96 66-46 98-32"/></g>
      <g class="assado" fill="#7b3f12">${espalha(1, 1, () => '')}${[...Array(22)].map((_, i) => { const a = i * .286 + (i % 3) * .05; return `<ellipse cx="${(150 + Math.cos(a) * 134).toFixed(1)}" cy="${(149 + Math.sin(a) * 134).toFixed(1)}" rx="${4 + i % 4 * 2}" ry="${3 + i % 3}" transform="rotate(${(a * 57.3 + 90).toFixed(0)} ${(150 + Math.cos(a) * 134).toFixed(1)} ${(149 + Math.sin(a) * 134).toFixed(1)})"/>`; }).join('')}</g>`),
    tigela: svg(300, 300, `<circle cx="150" cy="150" r="143" fill="#c9c9c4"/><circle cx="150" cy="149" r="140" fill="#f4f4f1"/><circle cx="150" cy="150" r="124" fill="#d9d9d4"/><path d="${blob(150, 151, 119, 60, 1, 3)}" fill="#3a1440"/><path d="${blob(150, 151, 113, 60, 1.6, 4)}" fill="#4f1d57"/>
      <g fill="none" stroke="#6d2f77" stroke-width="8" stroke-linecap="round"><path d="M150 150c8-10 24 0 18 16s-36 18-48 0 6-52 38-54 62 28 54 62-50 54-88 40"/></g>`)
  };
  /* ingrediente que cobre o prato inteiro em vez de cair em pedaços */
  const COBRE = {
    mussarela: () => svg(300, 300, `<path d="${blob(150, 150, 107, 44, 5, 2)}" fill="#f3d27a" opacity=".78"/><g stroke-linecap="round" stroke-width="4">${espalha(130, 106, (x, y, i) => { const a = i * 1.7; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}l${(Math.cos(a) * 15).toFixed(1)} ${(Math.sin(a) * 15).toFixed(1)}" stroke="${['#fff1bf', '#fbe29a', '#eec25c'][i % 3]}"/>`; })}</g>`),
    leiteempo: () => svg(300, 300, `<path d="${blob(150, 150, 62, 40, 9, 2)}" fill="#fffdf4" opacity=".9"/><g fill="#fffdf4">${espalha(150, 106, (x, y, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${1.4 + i % 4 * .8}"/>`)}</g>`),
    condensado: () => svg(300, 300, '<path d="M62 104c40-44 66 40 100-6s60 30 82-4M48 150c44-46 74 42 110-4s66 36 96-2M58 198c44-42 72 38 106-6s52 30 76 0" fill="none" stroke="#d6bf85" stroke-width="13" stroke-linecap="round"/><path d="M62 102c40-44 66 40 100-6s60 30 82-4M48 148c44-46 74 42 110-4s66 36 96-2M58 196c44-42 72 38 106-6s52 30 76 0" fill="none" stroke="#fff4d3" stroke-width="9" stroke-linecap="round"/>'),
    pacoca: () => svg(300, 300, `<g>${espalha(120, 108, (x, y, i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${2.2 + i % 4 * 1.1}" fill="${['#dcb179', '#c79556', '#a87439'][i % 3]}"/>`)}</g>`)
  };
  const PEDACOS = { calabresa: [9, 46], carnedesol: [9, 40], catupiry: [8, 40], cebola: [7, 44], tomate: [6, 50], azeitona: [10, 26], manjericao: [6, 40], banana: [7, 46], morango: [7, 42], uva: [8, 34], granola: [11, 34], confete: [10, 34] };

  /* ---------- estado da tela ---------- */
  let m = null, caixa = null, volta = null, tDemo = [];
  const gTam = p => p.grupos.findIndex(g => g.max === 1 && !g.opcoes.some(o => o.ing));
  const gIng = p => p.grupos.findIndex(g => g.opcoes.some(o => o.ing));
  const conta = i => m.seq.filter(x => x === i).length;
  const preco = () => { const p = m.p, t = gTam(p); return p.preco + (t >= 0 ? p.grupos[t].opcoes[m.tam].preco : 0) + m.seq.reduce((a, i) => a + p.grupos[gIng(p)].opcoes[i].preco, 0); };
  /* menor preço que dá para pagar de verdade (base + ingrediente obrigatório mais barato) */
  function aPartir(p) { const g = p.grupos[gIng(p)], t = gTam(p), min = l => Math.min(...l.map(o => o.preco)); return p.preco + (t >= 0 ? min(p.grupos[t].opcoes) : 0) + (g && g.min ? min(g.opcoes) * g.min : 0); }

  const seta = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>', vv = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

  function abrir(p) {
    fechar(true);
    if (!p || gIng(p) < 0) return false;
    m = { p, tam: 0, seq: [], abertas: false, estado: 'montando', ultimo: 0 };
    volta = document.activeElement;
    caixa = document.createElement('div'); caixa.className = 'mt'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-label', p.nome);
    const t = gTam(p), g = p.grupos[gIng(p)];
    caixa.innerHTML = `<header class="mt-cab"><button class="mt-v" data-mt="voltar" aria-label="Voltar ao cardápio">${seta}</button><h2 tabindex="-1">${esc(p.nome)}</h2></header>
      <div class="mt-meio"><section class="mt-palco-c">${t >= 0 ? `<div class="mt-tam" role="group" aria-label="${esc(p.grupos[t].nome)}">${p.grupos[t].opcoes.map((o, i) => `<button data-tam="${i}" aria-pressed="${!i}">${esc(o.nome)}</button>`).join('')}</div>` : ''}
        <div class="mt-palco ${p.monte}" aria-hidden="true"></div>
        <div class="mt-dica"><span role="status" aria-live="polite">Toque num ingrediente para colocar</span>${p.monte === 'pilha' ? '<button data-mt="camadas" aria-pressed="false">Ver camadas</button>' : ''}</div></section>
      <section class="mt-ings" aria-label="${esc(g.nome)}"><div class="mt-gt"><b>${esc(g.nome)}</b><span class="mt-cont"></span></div><div class="mt-grade">${g.opcoes.map((o, i) => `<div class="mt-i ${o.esg ? 'esg' : ''}" data-i="${i}"><button class="mt-p" data-mais="${i}" ${o.esg ? 'disabled' : ''}><span class="mt-d">${ic(o.ing)}</span><span class="mt-n">${esc(o.nome)}</span><span class="mt-r">${o.esg ? 'em falta' : o.preco ? '+ ' + brl(o.preco) : 'incluso'}</span></button><span class="mt-q" aria-hidden="true"></span><button class="mt-t" data-menos="${i}" aria-label="Tirar ${esc(o.nome)}" hidden>−</button></div>`).join('')}</div>
        <p class="mt-ilu">Desenho ilustrativo.</p></section></div>
      <footer class="mt-pe"></footer>`;
    document.body.append(caixa); document.body.classList.add('com-mt');
    ['app', 'demo'].forEach(i => { const e = document.getElementById(i); if (e) e.inert = true; });
    caixa.addEventListener('click', clique); addEventListener('keydown', tecla); addEventListener('popstate', saiuVoltando); addEventListener('resize', arruma);
    try { history.pushState({ mt: 1 }, ''); } catch (e) { }
    base(); pinta();
    if (!calmo()) caixa.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    caixa.querySelector('h2').focus({ preventScroll: true });
    return true;
  }
  function fechar(direto) {
    tDemo.forEach(clearTimeout); tDemo = [];
    if (!caixa) return;
    caixa.remove(); caixa = null; m = null; document.body.classList.remove('com-mt');
    ['app', 'demo'].forEach(i => { const e = document.getElementById(i); if (e) e.inert = false; });
    removeEventListener('keydown', tecla); removeEventListener('popstate', saiuVoltando); removeEventListener('resize', arruma);
    if (history.state && history.state.mt) { if (direto === true) { try { history.replaceState(null, ''); } catch (e) { } } else history.back(); }
    try { volta && volta.isConnected && volta.focus({ preventScroll: true }); } catch (e) { }
  }
  function saiuVoltando() { fechar(true); }
  function tecla(e) {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); }
    if (e.key === 'Tab') { const f = [...caixa.querySelectorAll('button:not([disabled]):not([hidden])')], a = document.activeElement; if (!f.length) return; if (e.shiftKey && (a === f[0] || !f.includes(a))) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  }
  function clique(e) {
    const b = e.target.closest('button'); if (!b || !m) return; const d = b.dataset;
    if (d.mt === 'voltar') return fechar();
    if (d.mt === 'ver') { fechar(true); return verCart('cli'); }
    if (d.mt === 'outro') { const p = produto(); return p ? abrir(p) : fechar(); }
    if (d.mt === 'camadas') { m.abertas = !m.abertas; return pinta(); }
    if (m.estado !== 'montando') return;
    if (d.tam != null) { m.tam = +d.tam; base(); return pinta(m.p.grupos[gTam(m.p)].nome + ': ' + b.textContent); }
    if (d.mais != null) return mais(+d.mais);
    if (d.menos != null) return menos(+d.menos);
    if (d.mt === 'por') return por();
  }
  const produto = () => S.produtos.find(x => x.id === m.p.id && !x.esgotado);

  function mais(i) {
    const g = m.p.grupos[gIng(m.p)], o = g.opcoes[i], n = conta(i);
    if (o.esg) return;
    if (n >= MAX_IGUAL) { treme(i); return diz(`${o.nome}: no máximo ${MAX_IGUAL} porções`); }
    if (m.seq.length >= g.max) { treme(i); return diz(`Cabem até ${g.max} porções`); }
    m.seq.push(i); m.ultimo = o.preco; poe(i, n); pinta(n ? o.nome + ' em dobro' : o.nome + ' no ponto');
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) { }
  }
  function menos(i) {
    const ix = m.seq.lastIndexOf(i); if (ix < 0) return;
    const o = m.p.grupos[gIng(m.p)].opcoes[i], n = conta(i) - 1; m.seq.splice(ix, 1); m.ultimo = 0;
    const els = [...caixa.querySelectorAll(`.mt-palco [data-ing="${i}"][data-n="${n}"]`)];
    els.forEach(el => { el.removeAttribute('data-ing'); el.classList.add('saiu'); if (calmo()) el.remove(); else { el.style.opacity = 0; setTimeout(() => el.remove(), 180); } });
    pinta(o.nome + (n ? ': uma porção' : ' saiu'));
    if (!n) { const b = caixa.querySelector(`[data-mais="${i}"]`); b && b.focus({ preventScroll: true }); }
  }
  function treme(i) { const el = caixa.querySelector(`[data-i="${i}"]`); if (!calmo()) el.animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], { duration: 220 }); }
  function diz(t) { caixa.querySelector('.mt-dica span').textContent = t; }

  /* ---------- palco ---------- */
  function camada(k, nome, i, n) { const [h, a, dz] = L[k] || L.molho, el = document.createElement('div'); el.className = 'mt-l'; el.dataset.a = a; el.dataset.h = h; el.style.setProperty('--m', a / 2 + 'px'); if (i != null) { el.dataset.ing = i; el.dataset.n = n; } else el.dataset.fixo = k; el.innerHTML = `${svg(260, h, dz)}<i>${esc(nome)}</i>`; return el; }
  function base() {
    const pal = caixa.querySelector('.mt-palco'), p = m.p;
    if (p.monte === 'pilha') {
      pal.querySelectorAll('[data-fixo]').forEach(e => e.remove());
      if (!pal.firstChild) pal.innerHTML = '<div class="mt-pilha"></div>';
      const pi = pal.firstChild; pi.prepend(camada('paobaixo', 'Pão'), ...[...Array(m.tam ? 2 : 1)].map(() => camada('carne', 'Carne'))); pi.append(camada('paocima', 'Pão'));
    } else {
      if (!pal.firstChild) pal.innerHTML = `<div class="mt-prato">${PRATO[p.monte === 'pizza' ? 'pizza' : 'tigela']}<div class="mt-cobre"></div><div class="mt-ped"></div></div>`;
      const n = p.grupos[gTam(p)] ? p.grupos[gTam(p)].opcoes.length : 1; pal.firstChild.style.setProperty('--tam', n > 1 ? .84 + .16 * m.tam / (n - 1) : 1);
    }
  }
  function poe(i, n) {
    const p = m.p, o = p.grupos[gIng(p)].opcoes[i], pal = caixa.querySelector('.mt-palco'), bt = caixa.querySelector(`[data-mais="${i}"] .mt-d`);
    if (p.monte === 'pilha') {
      const el = camada(o.ing, o.nome, i, n), topo = pal.querySelector('[data-fixo=paocima]'); topo.before(el); arruma();
      if (!calmo()) el.firstElementChild.animate([{ transform: 'translateY(-120px)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .7 }, { transform: 'scaleY(.8)', offset: .84 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.4,0,.6,1)' });
      return;
    }
    if (COBRE[o.ing]) {
      const el = document.createElement('div'); el.className = 'mt-c'; el.dataset.ing = i; el.dataset.n = n; el.innerHTML = COBRE[o.ing](); if (n) el.style.transform = 'rotate(74deg)';
      pal.querySelector('.mt-cobre').append(el); if (!calmo()) el.animate([{ opacity: 0, transform: (n ? 'rotate(74deg) ' : '') + 'scale(.2)' }, { opacity: 1, transform: n ? 'rotate(74deg)' : 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
      return;
    }
    const [q, tam] = PEDACOS[o.ing] || [7, 38], onde = pal.querySelector('.mt-ped'), r0 = onde.getBoundingClientRect(), rb = bt.getBoundingClientRect(), esc_ = r0.width / 300;
    for (let k = 0; k < q; k++) {
      const a = k * 2.39996 + i * 1.13 + n * .7, dd = 92 * Math.sqrt((k + .45) / q), x = 150 + Math.cos(a) * dd, y = 150 + Math.sin(a) * dd, gira = (k * 67 + i * 41) % 360, el = document.createElement('div');
      el.className = 'mt-s'; el.dataset.ing = i; el.dataset.n = n; el.style.cssText = `left:${x / 3}%;top:${y / 3}%;width:${tam / 3}%;transform:translate(-50%,-50%) rotate(${gira}deg)`; el.innerHTML = ic(o.ing); onde.append(el);
      if (!calmo()) { const dx = rb.left + rb.width / 2 - (r0.left + x * esc_), dy = rb.top + rb.height / 2 - (r0.top + y * esc_);
        el.animate([{ transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) scale(.7) rotate(${gira - 160}deg)`, opacity: 1 }, { transform: `translate(-50%,-50%) translate(${dx * .4}px,${dy * .4 - 46}px) scale(1.25) rotate(${gira - 60}deg)`, offset: .55 }, { transform: `translate(-50%,-50%) scale(.94) rotate(${gira}deg)`, offset: .9 }, { transform: `translate(-50%,-50%) rotate(${gira}deg)` }], { duration: 400, delay: k * 22, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'backwards' }); }
    }
  }
  /* empilha as camadas e encolhe a pilha quando ela fica alta */
  function arruma() {
    if (!caixa || m.p.monte !== 'pilha') return;
    caixa.classList.toggle('vendo', m.abertas); const pal = caixa.querySelector('.mt-palco'), pi = pal.firstChild, ls = [...pi.children].filter(e => !e.classList.contains('saiu')); let y = 0;
    ls.forEach((el, z) => { const h = +el.dataset.h, a = +el.dataset.a; el.style.zIndex = z; el.style.transform = `translateY(${-(y - (h - a))}px)`; y += m.abertas ? Math.max(32, a + 14) : a; });
    const alt = y + 18, leg = m.abertas ? 122 : 0, e = Math.min(1.25, (pal.clientHeight - 6) / alt, (pal.clientWidth - 4 - leg) / 268);
    pi.style.setProperty('--e', e); pi.style.transform = `translateX(${-leg / 2}px) scale(${e})`; pi.classList.toggle('abertas', m.abertas);
  }

  function pinta(txt) {
    const p = m.p, g = p.grupos[gIng(p)], ok = m.seq.length >= (g.min || 0);
    if (txt) diz(txt.replace(/ no ponto$/, ' colocado').replace(/^(.*) colocado$/, 'Colocou: $1'));
    caixa.querySelectorAll('[data-tam]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tam === m.tam));
    caixa.querySelectorAll('.mt-i').forEach(el => { const i = +el.dataset.i, n = conta(i), o = g.opcoes[i]; el.classList.toggle('on', n > 0); el.querySelector('.mt-q').innerHTML = n > 1 ? '×' + n : n ? vv : ''; el.querySelector('.mt-t').hidden = !n || m.estado !== 'montando'; el.querySelector('.mt-p').setAttribute('aria-label', `${o.nome}, ${o.esg ? 'em falta' : o.preco ? 'mais ' + brl(o.preco) : 'incluso'}${n ? `, ${n} no pedido` : ''}`); });
    caixa.querySelector('.mt-cont').textContent = `${m.seq.length} de ${g.max}`;
    const bc = caixa.querySelector('[data-mt=camadas]'); if (bc) { bc.setAttribute('aria-pressed', m.abertas); bc.textContent = m.abertas ? 'Fechar o lanche' : 'Ver camadas'; }
    caixa.classList.toggle('feito', m.estado !== 'montando');
    const pe = caixa.querySelector('.mt-pe');
    if (m.estado === 'montando') pe.innerHTML = `<button class="mt-bt ${ok ? '' : 'vazio'}" data-mt="por"><span>${ok ? 'Adicionar' : 'Escolha os ingredientes'}</span><span class="mt-val">${m.ultimo ? `<small>+ ${brl(m.ultimo)}</small>` : ''}<b>${brl(preco())}</b></span></button>`;
    else if (m.estado === 'pondo') pe.innerHTML = `<button class="mt-bt ok" disabled><span class="mt-ok">${vv} Adicionado</span><b>${brl(m.valor)}</b></button>`;
    else { const c = ui.cli.cart, t = c.reduce((a, i) => a + itemTotal(i), 0); pe.innerHTML = `<button class="mt-bt mt-sec" data-mt="outro">Montar outro</button><button class="mt-bt" data-mt="ver"><span class="mt-nq">Ver pedido</span><b>${brl(t)}</b></button>`; pe.lastElementChild.focus({ preventScroll: true }); }
    arruma();
  }

  function por() {
    const g0 = m.p.grupos[gIng(m.p)];
    if (m.seq.length < (g0.min || 0)) { diz('Escolha pelo menos ' + (g0.min > 1 ? g0.min + ' ingredientes' : '1 ingrediente')); if (!calmo()) caixa.querySelector('.mt-grade').animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 240 }); return; }
    /* confere de novo com o cardápio de agora: a loja pode ter mudado preço ou marcado em falta com a tela aberta */
    const p = produto(); if (!p || gIng(p) < 0) { fechar(true); return toast('Este item acabou de sair do cardápio'); }
    const gi = gIng(p), ti = gTam(p), antes = preco(), adics = [];
    if (ti >= 0) { const o = p.grupos[ti].opcoes[m.tam]; if (o) adics.push({ grupo: p.grupos[ti].nome, nome: o.nome, preco: o.preco }); }
    let falta = '';
    m.seq.forEach(i => { const nome = m.p.grupos[gIng(m.p)].opcoes[i].nome, o = p.grupos[gi].opcoes.find(x => x.nome === nome); if (!o || o.esg) falta = nome; else adics.push({ grupo: p.grupos[gi].nome, nome: o.nome, preco: o.preco }); });
    const item = { pid: p.id, nome: p.nomePed || p.nome, preco: p.preco, setor: p.setor, qtd: 1, adics, tirar: [], obs: '' };
    if (falta || Math.abs(itemTotal(item) - antes) > .009) { abrir(p); return diz(falta ? falta + ' acabou agora. Monte de novo, por favor.' : 'A loja mudou o preço agora. Confira antes de adicionar.'); }
    const fe = faltaEstoque([...ui.cli.cart, item]); if (fe) return diz(fe);
    m.estado = 'pondo'; m.abertas = false; m.valor = itemTotal(item); ui.cli.cart.push(item); render(); pinta('Pronto, foi para o seu pedido');
    const pal = caixa.querySelector('.mt-palco'); pal.classList.add('pronto');
    if (!calmo()) pal.firstChild.animate([{ filter: 'none', scale: 1 }, { scale: p.monte === 'pilha' ? '1.05 .93' : 1.05, offset: .4 }, { scale: 1 }], { duration: 620, easing: 'cubic-bezier(.3,1.300,.5,1)' });
    try { navigator.vibrate && navigator.vibrate([14, 40, 14]); } catch (e) { }
    const eu = m; tDemo.push(setTimeout(() => { if (m === eu) { m.estado = 'feito'; pinta('Foi para o seu pedido'); } }, calmo() ? 350 : 950));
  }

  /* apresentação: monta sozinho, sem colocar no pedido */
  function mostrar(p, nomes) {
    if (!abrir(p)) return; const ops = p.grupos[gIng(p)].opcoes;
    nomes.forEach((n, k) => tDemo.push(setTimeout(() => { const i = ops.findIndex(o => o.ing === n); if (m && i >= 0) mais(i); }, 500 + k * 620)));
    if (p.monte === 'pilha') tDemo.push(setTimeout(() => { if (m) { m.abertas = true; pinta('Cada camada com o nome'); } }, 900 + nomes.length * 620));
  }
  const CAPA = { pilha: ['alface', 'tomate', 'queijo', 'bacon'], pizza: ['mussarela', 'calabresa', 'azeitona', 'manjericao'], tigela: ['banana', 'morango', 'granola'] };
  /* desenho do cartão no cardápio */
  function capa(p) {
    if (p.monte === 'pilha') { const k = ['paobaixo', 'carne', ...CAPA.pilha, 'paocima']; let y = 0, o = ''; k.forEach(n => { const [h, a, dz] = L[n]; o += `<g transform="translate(0 ${176 - y - a})">${dz}</g>`; y += a; }); return svg(260, 190, o, 'class="mt-capa"'); }
    let o = ''; CAPA[p.monte === 'pizza' ? 'pizza' : 'tigela'].forEach((n, i) => { if (COBRE[n]) { o += COBRE[n](); return; } const [q, t] = PEDACOS[n]; for (let k = 0; k < q; k++) { const a = k * 2.39996 + i * 1.13, d = 92 * Math.sqrt((k + .45) / q); o += `<g transform="translate(${(150 + Math.cos(a) * d).toFixed(1)} ${(150 + Math.sin(a) * d).toFixed(1)}) rotate(${(k * 67) % 360}) scale(${t / 40}) translate(-20 -20)">${D[n]}</g>`; } });
    return svg(300, 300, PRATO[p.monte === 'pizza' ? 'pizza' : 'tigela'] + o, 'class="mt-capa"');
  }

  /* ---------- painel do dono: preço e "em falta" de cada ingrediente ---------- */
  function painel() {
    const l = S.produtos.map((p, i) => [p, i]).filter(([p]) => p.monte && gIng(p) >= 0); if (!l.length) return '';
    return `<div class="card mt-dono"><h3>Monte o seu: ingredientes</h3><p class="mut small">Mude o preço ou desligue o que acabou. O cliente vê na hora. O preço base e o esgotado do produto ficam na tabela acima.</p>${l.map(([p, i]) => { const gi = gIng(p), ti = gTam(p); return `<details><summary><b>${esc(p.nome)}</b><span class="mut small">a partir de ${brl(aPartir(p))}</span></summary>
      ${ti >= 0 ? `<div class="mt-ln cab"><span>${esc(p.grupos[ti].nome)}</span><span>Acréscimo</span></div>${p.grupos[ti].opcoes.map((o, k) => `<div class="mt-ln"><span>${esc(o.nome)}</span><input type="number" inputmode="decimal" min="0" step="0.5" value="${o.preco}" aria-label="Acréscimo do tamanho ${esc(o.nome)}" onchange="PCMonte.preco(${i},${ti},${k},this.value)"></div>`).join('')}` : ''}
      <div class="mt-ln cab"><span>Ingrediente</span><span>Preço</span><span>Tem hoje</span></div>${p.grupos[gi].opcoes.map((o, k) => `<div class="mt-ln"><span>${esc(o.nome)}</span><input type="number" inputmode="decimal" min="0" step="0.5" value="${o.preco}" aria-label="Preço de ${esc(o.nome)}" onchange="PCMonte.preco(${i},${gi},${k},this.value)"><input type="checkbox" class="hr-chave3d" ${o.esg ? '' : 'checked'} aria-label="${esc(o.nome)} tem hoje" onchange="PCMonte.tem(${i},${gi},${k},this.checked)"></div>`).join('')}</details>`; }).join('')}</div>`;
  }
  function salvaDono(f) { const y = scrollY, ab = [...document.querySelectorAll('.mt-dono details')].map(d => d.open); f(); save(); document.querySelectorAll('.mt-dono details').forEach((d, i) => { d.open = !!ab[i]; }); scrollTo(0, y); }
  const mudaPreco = (i, g, k, v) => salvaDono(() => { const o = S.produtos[i].grupos[g].opcoes[k]; o.preco = Math.max(0, Math.min(500, Math.round((+String(v).replace(',', '.') || 0) * 100) / 100)); log(`Monte o seu: ${o.nome} ${brl(o.preco)}`); });
  const mudaTem = (i, g, k, on) => salvaDono(() => { const o = S.produtos[i].grupos[g].opcoes[k]; o.esg = !on; log(`Monte o seu: ${o.nome} ${on ? 'tem hoje' : 'em falta'}`); });

  /* ---------- produtos de exemplo (só na demonstração) ---------- */
  function exemplos() {
    const g = (nome, min, max, ops) => ({ nome, min, max, opcoes: ops.map(([n, v, k]) => k ? { nome: n, preco: v, ing: k } : { nome: n, preco: v }) });
    const p = (id, nome, nomePed, preco, setor, monte, desc, grupos) => ({ id, nome, nomePed, cat: 'Monte o seu', preco, setor, monte, desc, removiveis: [], grupos, esgotado: false, naoRemove: false, foto: '', precoDe: 0, selo: '', destaque: false, curto: '', acomp: [] });
    return [
      p('m1', 'Monte seu hambúrguer', 'Hambúrguer montado', 14, 'chapa', 'pilha', 'Pão e carne 150 g. O resto é com você', [g('Tamanho', 1, 1, [['Simples', 0], ['Duplo', 8]]), g('Ingredientes', 1, 10, [['Queijo', 3, 'queijo'], ['Bacon', 4, 'bacon'], ['Ovo', 2, 'ovo'], ['Alface', 0, 'alface'], ['Tomate', 0, 'tomate'], ['Cebola', 0, 'cebola'], ['Picles', 2, 'picles'], ['Molho da casa', 1.5, 'molho']])]),
      p('m2', 'Monte sua pizza', 'Pizza montada', 24, 'cozinha', 'pizza', 'Massa e molho de tomate. Escolha a cobertura', [g('Tamanho', 1, 1, [['P', 0], ['M', 10], ['G', 18]]), g('Ingredientes', 1, 8, [['Mussarela', 5, 'mussarela'], ['Calabresa', 5, 'calabresa'], ['Carne de sol', 8, 'carnedesol'], ['Catupiry', 5, 'catupiry'], ['Cebola', 0, 'cebola'], ['Tomate', 2, 'tomate'], ['Azeitona', 3, 'azeitona'], ['Manjericão', 0, 'manjericao']])]),
      p('m3', 'Monte seu açaí', 'Açaí montado', 12, 'bar', 'tigela', 'Açaí batido na hora. Escolha o que vai em cima', [g('Tamanho', 1, 1, [['300 ml', 0], ['500 ml', 5], ['700 ml', 9]]), g('Ingredientes', 1, 8, [['Banana', 0, 'banana'], ['Morango', 3, 'morango'], ['Uva', 3, 'uva'], ['Granola', 0, 'granola'], ['Leite em pó', 2, 'leiteempo'], ['Leite condensado', 2, 'condensado'], ['Paçoca', 1.5, 'pacoca'], ['Confete', 1.5, 'confete']])])
    ];
  }

  const css = document.createElement('style'); css.textContent = `
.com-mt{overflow:hidden}
.mt{position:fixed;inset:0;z-index:62;display:flex;flex-direction:column;background:var(--mtb,#f3f3f2);color:var(--mtt,#111);--l:rgba(0,0,0,.14);--c:#fff;--s:#5d5d5d;--bt:#111;--btt:#fff}
@media (prefers-color-scheme:dark){.mt{--mtb:#121212;--mtt:#f2f2f2;--l:rgba(255,255,255,.16);--c:#1d1d1d;--s:#a8a8a8;--bt:#f2f2f2;--btt:#111}}
.mt button{font:inherit;color:inherit;cursor:pointer}.mt button:focus-visible{outline:3px solid #1d6fe0;outline-offset:2px}
.mt h2:focus{outline:0}
.mt svg{display:block}.mt-cab svg,.mt-q svg,.mt-ok svg{fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.mt-cab{display:flex;align-items:center;gap:6px;padding:calc(6px + env(safe-area-inset-top,0px)) 14px 0 6px}.mt-cab h2{margin:0;font-size:20px;line-height:1.2}
.mt-v{width:48px;height:48px;border:0;background:none;display:grid;place-items:center;flex:none}.mt-v svg{width:26px;height:26px}
.mt-meio{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.mt-palco-c{overflow-x:clip;flex:1 1 auto;display:flex;flex-direction:column;min-height:230px;padding:4px 16px 0}
.mt-tam{align-self:center;display:flex;border:1px solid var(--l);border-radius:999px;background:var(--c);padding:3px}
.mt-tam button{min-width:64px;min-height:44px;border:0;background:none;border-radius:999px;padding:0 16px;font-weight:600;font-size:15px;transition:background .2s,color .2s}.mt-tam button[aria-pressed=true]{background:var(--bt);color:var(--btt)}
.mt-palco{position:relative;flex:1;min-height:150px;margin-top:8px;display:grid;place-items:center;container-type:size}
.mt-pilha{position:absolute;left:50%;bottom:4px;width:260px;height:0;margin-left:-130px;transform-origin:50% 100%;transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.mt-l{position:absolute;left:0;bottom:0;width:260px;transition:transform .32s cubic-bezier(.3,1.35,.5,1),opacity .18s}
.mt-l i{position:absolute;left:266px;top:var(--m,50%);translate:0 -50%;line-height:1;font-size:calc(13.5px / var(--e,1));font-style:normal;white-space:nowrap;opacity:0;transition:opacity .2s}.mt-l i::before{content:"";display:inline-block;width:1em;height:.08em;background:currentColor;vertical-align:middle;margin-right:.4em;opacity:.6}
.abertas .mt-l i{opacity:1}
.mt-prato{position:relative;width:min(100cqw,100cqh);aspect-ratio:1;transform:scale(var(--tam,1));transition:transform .32s cubic-bezier(.3,1.35,.5,1)}
.mt-prato>svg,.mt-cobre,.mt-ped,.mt-c{position:absolute;inset:0;width:100%;height:100%}.mt-c svg{width:100%;height:100%}.mt-s{position:absolute;transition:opacity .18s}.mt-c{transition:opacity .18s}.mt-s svg{width:100%}
.assado{opacity:0;transition:opacity .6s}.pronto .assado{opacity:.75}.pronto.pizza .mt-cobre,.pronto.pizza .mt-ped{filter:saturate(1.1) brightness(.93);transition:filter .6s}
.mt-dica{display:flex;align-items:center;justify-content:center;gap:10px;min-height:46px;font-size:15px;color:var(--s);text-align:center}.mt-dica button{flex:none;min-height:44px;border:0;background:none;text-decoration:underline;text-underline-offset:3px;font-weight:600;font-size:15px;color:var(--mtt,#111);padding:0 4px}
.mt-ings{flex:none;padding:10px 12px 8px;border-top:1px solid var(--l);background:var(--c)}
.mt-gt{display:flex;justify-content:space-between;align-items:baseline;padding:0 4px 8px;font-size:15px}.mt-cont{color:var(--s);font-size:14px;font-variant-numeric:tabular-nums}
.mt-grade{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 4px}
.mt-i{position:relative}.mt-p{width:100%;min-height:92px;border:0;background:none;padding:0 0 2px;display:grid;justify-items:center;align-content:start;gap:2px}
.mt-d{width:56px;height:56px;border-radius:50%;border:2px solid var(--l);background:#e4e4df;padding:5px;transition:border-color .15s,transform .15s}.mt-p:active .mt-d{transform:scale(.92)}.mt-i.on .mt-d{border-color:var(--bt)}
.mt-n{font-size:13px;font-weight:600;line-height:1.15;margin-top:3px;overflow-wrap:anywhere}.mt-r{font-size:12px;color:var(--s);white-space:nowrap}
.mt-i.esg .mt-d{opacity:.4;filter:grayscale(1)}.mt-i.esg .mt-n{color:var(--s)}.mt .mt-i.esg .mt-p{cursor:default}
.mt-q{position:absolute;left:calc(50% + 12px);top:-3px;min-width:24px;height:24px;border-radius:999px;background:var(--bt);color:var(--btt);font-size:13px;font-weight:700;display:grid;place-items:center;pointer-events:none}.mt-q:empty{display:none}.mt-q svg{width:15px;height:15px;stroke-width:3}
.mt-t{position:absolute;left:calc(50% - 46px);top:-10px;width:44px;height:44px;border:0;background:none;padding:0;font-size:0!important}.mt-t[hidden]{display:none}.mt-t::before{content:"";position:absolute;left:8px;top:8px;width:26px;height:26px;border-radius:50%;background:var(--c);border:1.5px solid var(--bt);box-sizing:border-box}.mt-t::after{content:"";position:absolute;left:15px;top:20px;width:12px;height:2px;background:var(--bt)}
.mt-ilu{margin:6px 4px 0;font-size:12px;color:var(--s)}
.mt-pe{display:flex;gap:8px;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--c)}
.mt .mt-bt{flex:1;min-width:0;min-height:56px;border-radius:14px;border:1px solid var(--bt);background:var(--bt);color:var(--btt);font-weight:700;font-size:17px;padding:0 18px;display:flex;align-items:center;justify-content:space-between;gap:10px;transition:background .25s,color .25s}
.mt .mt-bt b,.mt-val,.mt-nq{white-space:nowrap;font-variant-numeric:tabular-nums}.mt-val small{font-size:14px;font-weight:600;opacity:.8;margin-right:8px}
.mt .mt-bt.vazio{background:var(--mtb,#f3f3f2);color:var(--mtt,#111);border-color:var(--l)}.mt .mt-bt.ok{background:#15803d;border-color:#15803d;color:#fff;opacity:1}.mt .mt-bt.mt-sec{flex:0 1 auto;background:none;color:var(--mtt,#111);border-color:var(--l);justify-content:center;padding:0 14px;font-size:16px}
.mt-ok{display:flex;align-items:center;gap:8px}.mt-ok svg{width:22px;height:22px}
.mt.feito .mt-ings{pointer-events:none}.mt.feito .mt-grade,.mt.feito .mt-tam{opacity:.45}
@media (max-width:899px){.mt.vendo .mt-ings{display:none}}
@media (max-width:899px) and (max-height:700px){.mt-palco-c{min-height:200px}.mt-palco{min-height:120px;margin-top:4px}.mt-dica{min-height:44px}.mt-d{width:48px;height:48px;padding:4px}.mt-p{min-height:84px}.mt-ings{padding-top:8px}.mt-gt{padding-bottom:6px}.mt-ilu{display:none}}
@media (min-width:900px){.mt-cab{padding:14px 24px 0 16px}.mt-cab h2{font-size:26px}.mt-meio{flex-direction:row;gap:32px;padding:8px 40px 16px;overflow:hidden}.mt-palco-c{flex:1.1;padding:0}.mt-ings{flex:1;max-width:560px;align-self:center;max-height:100%;overflow:auto;border:1px solid var(--l);border-radius:22px;padding:22px}.mt-grade{gap:18px 8px}.mt-d{width:76px;height:76px;padding:8px}.mt-n{font-size:15px}.mt-r{font-size:14px}.mt-q{left:calc(50% + 20px)}.mt-t{left:calc(50% - 54px)}.mt-pe{justify-content:flex-end;padding:12px 40px 20px;border-top:1px solid var(--l)}.mt .mt-bt{flex:0 0 380px}.mt .mt-bt.mt-sec{flex:0 0 180px}}
@media (prefers-reduced-motion:reduce){.mt *{transition:none!important}}
.ph .mt-capa{width:88%;height:88%;margin:auto;display:block}.pc.mtc .ph,.mc.mtc .ph{background:#ececea!important}
@media (prefers-color-scheme:dark){.pc.mtc .ph,.mc.mtc .ph{background:#262626!important}}
.mt-dono details{border-top:1px solid var(--line)}.mt-dono summary{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;cursor:pointer;list-style:none}.mt-dono summary::after{content:"";width:9px;height:9px;border:solid currentColor;border-width:0 2px 2px 0;rotate:45deg;margin:0 6px 4px 0;order:3}.mt-dono summary .mut{margin-left:auto}.mt-dono details[open] summary::after{rotate:225deg;margin-bottom:-4px}
.mt-ln{display:grid;grid-template-columns:1fr 96px 68px;gap:10px;align-items:center;min-height:52px}.mt-ln input[type=number]{width:96px;min-height:44px}.mt-ln .hr-chave3d{justify-self:end}.mt-ln.cab{min-height:32px;font-size:13px;color:var(--mut)}.mt-ln.cab span:last-child:nth-child(3){text-align:right}
`; document.head.append(css);

  window.PCMonte = { abrir, fechar, mostrar, capa, aPartir, painel, preco: mudaPreco, tem: mudaTem, exemplos, aberto: () => !!caixa };
})();
