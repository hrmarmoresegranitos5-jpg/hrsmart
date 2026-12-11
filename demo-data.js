/* demo-data.js — MODO DEMONSTRAÇÃO. Só vale enquanto o Firebase em config.js ainda for "CONFIGURAR_...".
   Quando o Firebase real for preenchido, nada daqui é usado. Produtos e preços são exemplos. */
(()=>{
const cfg=(window.STORE_CONFIG||{}).firebase||{};
if(!/CONFIGURAR/i.test(String(cfg.apiKey)))return;
const BODY={
 shirt:'M130 70 170 55Q200 85 230 55L270 70 350 330 305 345 265 190V440H135V190L95 345 50 330Z',
 polo:'M130 70 170 55Q200 80 230 55L270 70 335 150 295 185 265 160V440H135V160L105 185 65 150Z',
 tee:'M130 70 170 55Q200 78 230 55L270 70 335 150 295 185 265 160V440H135V160L105 185 65 150Z',
 pants:'M138 70H262L282 450H214L200 190 186 450H118Z',
 short:'M138 70H262L286 290H214L200 180 186 290H114Z',
 blazer:'M120 70 170 55 200 130 230 55 280 70 348 340 302 356 270 200V440H130V200L98 356 52 340Z'};
const art=(t,c,c2)=>{
 let g='';
 if(t==='belt')g=`<rect x="40" y="215" width="320" height="42" rx="6" fill="${c}"/><rect x="170" y="205" width="62" height="62" rx="8" fill="none" stroke="#b99a62" stroke-width="9"/><rect x="198" y="226" width="26" height="8" fill="#b99a62"/>`;
 else if(t==='tie')g=`<path d="M175 70H225L232 120 216 150 250 400 200 450 150 400 184 150 168 120Z" fill="${c}"/><path d="M175 70H225L232 120 168 120Z" fill="#00000030"/><circle cx="200" cy="230" r="9" fill="${c2||'#ffffff55'}"/><circle cx="200" cy="290" r="9" fill="${c2||'#ffffff55'}"/><circle cx="200" cy="350" r="9" fill="${c2||'#ffffff55'}"/>`;
 else{
  g=`<path d="${BODY[t]}" fill="${c}" stroke="#00000033" stroke-width="3" stroke-linejoin="round"/><path d="${BODY[t]}" fill="url(#h)"/>`;
  if(t==='shirt'||t==='polo')g+=`<path d="M172 54 200 108 228 54 214 46Q200 60 186 46Z" fill="#ffffff44" stroke="#00000033" stroke-width="2"/><path d="M200 108V${t==='polo'?'210':'430'}" stroke="#00000033" stroke-width="3"/>`+[140,185,230,275,320,365,410].filter(y=>t==='shirt'||y<215).map(y=>`<circle cx="200" cy="${y}" r="5" fill="#ffffffaa"/>`).join('');
  if(t==='tee')g+=`<path d="M170 55Q200 112 230 55Q200 82 170 55Z" fill="#00000030"/>`;
  if(t==='pants'||t==='short')g+=`<rect x="138" y="70" width="124" height="22" fill="#00000026"/><path d="M200 92V190" stroke="#00000040" stroke-width="3"/><circle cx="200" cy="82" r="6" fill="#b99a62"/>`;
  if(t==='blazer')g+=`<path d="M170 55 200 130 188 150 150 90Z M230 55 200 130 212 150 250 90Z" fill="#00000030"/><circle cx="200" cy="260" r="7" fill="#ffffff88"/><rect x="236" y="250" width="40" height="6" fill="#00000030"/>`;
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f0e8"/><stop offset="1" stop-color="#d9d0bd"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs><rect width="400" height="500" fill="url(#bg)"/><ellipse cx="200" cy="468" rx="120" ry="12" fill="#00000018"/>${g}</svg>`;
 return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
};
const mk=(id,name,type,color,price,cat,o={})=>{
 const sizes=o.sizes===undefined?'P, M, G, GG':o.sizes,colors=o.colors||'',v={};
 const sl=sizes?sizes.split(',').map(s=>s.trim()):[''],cl=colors?colors.split(',').map(s=>s.trim()):[''];
 sl.forEach((s,i)=>cl.forEach((c,j)=>{v[[s,c].join('|')]=(o.out?0:((i+j)%4===3?0:3+((i*2+j)%4)))}));
 return {id,name,price,category:cat,active:true,sizes,colors,variants:(sizes||colors)?v:undefined,stock:(sizes||colors)?undefined:(o.out?0:12),
  images:[art(type,color,o.c2)],description:o.d||'Peça de exemplo para demonstração. Cadastre os produtos reais pelo painel.',
  badge:o.badge||'',featured:!!o.f,onSale:!!o.sale,salePrice:o.sale||0,createdAt:'2026-11-0'+(9-id.length%9)+'T10:00:00'};
};
const P=[
 mk('p01','Camisa Social Slim Azul Clara','shirt','#9db4d6',149.9,'Camisas',{colors:'Azul, Branco',f:1,badge:'Novo',d:'Não amarrota e não precisa passar. Caimento slim e tecido leve.'}),
 mk('p02','Camisa Social Marinho','shirt','#1f2c52',189.9,'Camisas',{colors:'Marinho',sale:159.9,f:1}),
 mk('p03','Calça Chino Slim Marinho','pants','#1c2540',169.9,'Calças',{sizes:'38, 40, 42, 44, 46',colors:'Marinho, Preto',f:1}),
 mk('p04','Calça de Alfaiataria Preta','pants','#26262a',189.9,'Calças',{sizes:'38, 40, 42, 44, 46',colors:'Preto'}),
 mk('p05','Polo Tricot Vinho','polo','#6b2a33',119.9,'Polos',{colors:'Vinho, Marinho',badge:'Novo'}),
 mk('p06','Polo Piquet Branca','polo','#f2efe6',99.9,'Polos',{colors:'Branco'}),
 mk('p07','Camiseta Básica Off-white','tee','#ebe5d6',79.9,'Camisetas',{colors:'Off-white, Verde, Terracota'}),
 mk('p08','Camisa Manga Curta Café','shirt','#5a3b2e',109.9,'Camisas',{colors:'Café, Preto'}),
 mk('p09','Bermuda Linho Cordão Bege','short','#cdbb98',100,'Bermudas',{sizes:'38, 40, 42, 44',colors:'Bege, Marrom'}),
 mk('p10','Blazer Casual Preto','blazer','#222226',299.9,'Blazers',{sizes:'P, M, G, GG',colors:'Preto',badge:'Premium',f:1}),
 mk('p11','Cinto de Couro Preto','belt','#17171a',69.9,'Acessórios',{sizes:'',colors:'Preto'}),
 mk('p13','Camisa Social Marinho — Fardamento','shirt','#18244a',139.9,'Fardamento',{sizes:'P, M, G, GG, G1, G2',colors:'Marinho',badge:'Fardamento',d:'Camisa social padronizada para igrejas, ministérios e grupos. Peça orçamento para quantidade pelo WhatsApp.'}),
 mk('p12','Gravata Azul Floral','tie','#1f3f7a',59.9,'Acessórios',{sizes:'',colors:'Azul',c2:'#7fd0c8'})
];
window.DEMO_PRODUCTS=P;
window.DEMO_SETTINGS={whatsapp:(window.STORE_CONFIG.defaults||{}).whatsapp,pixDiscount:5,installments:6,payCredit:true,installmentMode:'no_interest',
 address:'Av. Principal, Centro (exemplo)',hours:'Seg a Sáb · 8h às 18h',instagram:(window.STORE_CONFIG.defaults||{}).instagram,categories:['Camisas','Fardamento','Calças','Polos','Camisetas','Bermudas','Blazers','Acessórios'],shippingEnabled:false};
})();
