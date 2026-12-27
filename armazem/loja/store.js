import {initializeApp} from '../demo/fb.js?v=1';
import { corHex } from './cores.js?v=1';
import {getFirestore,initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,getDoc as _getDoc,addDoc as _addDoc,onSnapshot as _onSnapshot,query,orderBy,where,limit,getDocs as _getDocs,getAggregateFromServer,average,count,serverTimestamp} from '../demo/fb.js?v=1';
document.addEventListener('error', event => {
  const img = event.target;
  if (img instanceof HTMLImageElement && img.hasAttribute('data-remover-se-falhar')) img.remove();
}, true);
const C=window.STORE_CONFIG,firebaseConfig=C.firebase;
const app=initializeApp(firebaseConfig),db=(()=>{try{return initializeFirestore(app,{experimentalAutoDetectLongPolling:true,localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})},window.STORE_CONFIG.firestoreDatabase||'(default)')}catch(e){return getFirestore(app,window.STORE_CONFIG.firestoreDatabase||'(default)')}})(),$=s=>document.querySelector(s);
/* MODO DEMONSTRAÇÃO: sem Firebase real (config "CONFIGURAR_..."), a loja roda com produtos de exemplo de demo-data.js */
const DEMO=/CONFIGURAR/i.test(String(firebaseConfig&&firebaseConfig.apiKey));window.__BC_DEMO=DEMO;
const onSnapshot=(r,ok,er)=>DEMO?(setTimeout(()=>{if(r&&r.path==='products')ok({docs:(window.DEMO_PRODUCTS||[]).map(p=>({id:p.id,data:()=>p}))})},700),()=>{}):_onSnapshot(r,ok,er);
const getDoc=r=>DEMO?Promise.resolve({exists:()=>!!(r&&r.path==='settings/store'),data:()=>window.DEMO_SETTINGS||{}}):_getDoc(r);
const getDocs=q=>DEMO?Promise.resolve({docs:[],size:0,empty:true,forEach(){}}):_getDocs(q);
const addDoc=(r,d)=>DEMO?Promise.resolve({id:'demo'}):_addDoc(r,d);
let products=[],settings={},category='Todas',cart=[],lastFocus=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const price=p=>p.onSale&&Number(p.salePrice)>0?Number(p.salePrice):Number(p.price||0);
const opts=v=>String(v||'').split(',').map(s=>s.trim()).filter(Boolean).slice(0,20);
const hasVar=p=>p&&p.variants&&typeof p.variants==='object'&&Object.keys(p.variants).length>0;
const vKey=(s,c)=>[s||'',c||''].join('|');
const stockOf=p=>{if(hasVar(p))return Object.values(p.variants).reduce((a,b)=>a+(Number(b)||0),0);const n=Number(p?.stock);return Number.isFinite(n)?n:Infinity};
const stockFor=(p,s,c)=>{if(hasVar(p)){const n=Number(p.variants[vKey(s,c)]);return Number.isFinite(n)?n:0}return stockOf(p)};
const usedVar=(id,s,c)=>cart.filter(x=>x.id===id&&(x.size||'')===(s||'')&&(x.color||'')===(c||'')).reduce((n,x)=>n+x.qty,0);
const DEFAULT_WA=C.defaults.whatsapp;
const colorPh=p=>Array.isArray(p.colorPhotos)?p.colorPhotos.filter(x=>x&&x.color&&((Array.isArray(x.images)&&x.images.length)||x.video)):[];
const colorGallery=(p,c)=>{const f=colorPh(p).find(x=>x.color===c);return f&&Array.isArray(f.images)?f.images.slice(0,4):[]};
// Cloudinary: a foto e o vídeo ficam guardados no original; aqui pedimos a melhor versão pra cada aparelho
// (WebP/AVIF em qualidade alta; vídeo do iPhone em formato que toca em qualquer celular/computador, Full HD)
const cldT=(u,kind,t)=>{const re=new RegExp('(res\\.cloudinary\\.com\\/[^/]+\\/'+kind+'\\/upload\\/)(?:[a-z]{1,3}_[^/]*\\/)*');return re.test(u||'')?u.replace(re,'$1'+t+'/'):u};
const cldI=(u,w)=>cldT(u,'image',`f_auto,q_auto:best,c_limit,w_${w}`);
const cldV=u=>cldT(u,'video','f_auto,q_auto:best,c_limit,w_1920');
// Se a versão otimizada falhar (vídeo grande ainda sendo convertido, por exemplo), cai no arquivo original
document.addEventListener('error',e=>{const t=e.target;if(!t||!/^(IMG|VIDEO)$/.test(t.tagName))return;const u=t.getAttribute('src')||'';if(/\/(image|video)\/upload\/f_auto[^/]*\//.test(u)){e.stopImmediatePropagation();t.src=u.replace(/\/(image|video)\/upload\/f_auto[^/]*\//,'/$1/upload/')}},true);
const videoOf=(p,c)=>{const f=c?colorPh(p).find(x=>x.color===c):null;return cldV((f&&f.video)||p.video||'')};
const gallery0=(p,c)=>{const cg=c?colorGallery(p,c):[];if(cg.length)return cg;if(Array.isArray(p.images)&&p.images.length)return p.images.slice(0,4);const cp=colorPh(p).map(x=>(x.images||[])[0]).filter(Boolean).slice(0,4);if(cp.length)return cp;return p.image?[p.image]:[]};
const gallery=(p,c)=>gallery0(p,c).map(u=>cldI(u,2400));
const imgFor=(p,c)=>gallery(p,c)[0]||p.image||'';
// cores: o mesmo banco do painel (cores.js) + os tons que a loja escolheu à mão (settings.colorHex)
const hexOf=n=>corHex(n,settings.colorHex)||(String(n||'').trim()?'linear-gradient(135deg,#d9d9d9,#7d7d7d)':'');
const colorHasStock=(p,c)=>!hasVar(p)||Object.entries(p.variants).some(([k,v])=>k.split('|')[1]===c&&Number(v)>0);
const chips=p=>{const l=opts(p.colors);if(!l.length)return '';return `<div class="swatches" role="radiogroup" aria-label="Cor">${l.map(c=>{const h=hexOf(c),off=!colorHasStock(p,c);return `<button type="button" class="sw${off?' off':''}" data-color="${esc(c)}" role="radio" aria-checked="false" aria-label="${esc(c)}${off?' (esgotada)':''}"><i${h?` style="background:${h}"`:''}></i>${esc(c)}</button>`}).join('')}</div>`};
const photoHtml=(p,c)=>{const g=gallery(p,c),v=videoOf(p,c);if(!g.length&&!v)return `<div class="placeholder">${esc(C.monogram)}</div>`;const n=g.length+(v?1:0),lbl=[g.length?`${g.length} ${g.length>1?'fotos':'foto'}`:'',v?'vídeo':''].filter(Boolean).join(' · ');return `<div class="gal">${g.map(s=>`<img loading="lazy" src="${esc(s)}" alt="${esc(p.name)}" data-remover-se-falhar>`).join('')}${v?`<video src="${esc(v)}#t=0.1" controls playsinline preload="metadata"></video>`:''}</div>${n>1?`<span class="count">${lbl}</span>`:''}`};
const photoBlock=(p,c)=>`${photoHtml(p,c)}${p.onSale&&p.salePrice?'<span class="badge">OFERTA</span>':''}`;
const gridPhoto=p=>{const g=gallery(p),v=videoOf(p),n=g.length+(v?1:0);const lbl=[g.length?`${g.length} ${g.length>1?'fotos':'foto'}`:'',v?'vídeo':''].filter(Boolean).join(' · ');const g0=cldI(gallery0(p)[0],900);return `${g[0]?`<img loading="lazy" src="${esc(g0)}" alt="${esc(p.name)}" data-remover-se-falhar>`:`<div class="placeholder">${esc(C.monogram)}</div>`}${(p.badge||(p.onSale&&p.salePrice?'OFERTA':''))?`<span class="badge${/mais vendid/i.test(p.badge||'')?' dark':''}">${esc(p.badge||'OFERTA')}</span>`:''}${n>1?`<span class="count">${lbl}</span>`:''}`};
const waNumber=()=>String(settings.whatsapp||DEFAULT_WA).replace(/\D/g,'');
const disc=()=>{const d=Number(settings.pixDiscount);return d>0&&d<=50?d:0};
const aVista=v=>Math.round(v*(1-disc()/100)*100)/100;
/* preço à vista da peça: o que o dono colocou na peça (se tiver e não estiver em promoção) ou o desconto da loja */
const vistaDe=(p,cur)=>(+p.precoVista>0&&!(p.onSale&&+p.salePrice>0)&&+p.precoVista<cur)?+p.precoVista:aVista(cur);
const temVista=p=>disc()>0||(+p.precoVista>0&&!(p.onSale&&+p.salePrice>0));
const vistaItem=x=>(x.vista>0?x.vista:aVista(x.price));
const temVistaCart=()=>disc()>0||cart.some(x=>x.vista>0);
const usedQty=id=>cart.filter(x=>x.id===id).reduce((n,x)=>n+x.qty,0);

const normCat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
/* Ordem dos botões = ordem definida no painel (Categorias). Categorias fora da lista vão para o fim. */
/* chave do painel "Ocultar peças esgotadas": some da vitrine, mas o link direto da peça ainda abre (com Avise-me) */
let ocultaEsg=false;try{ocultaEsg=localStorage.getItem('bc-oculta-esg')==='1'}catch(_){}
const naVitrine=()=>ocultaEsg?products.filter(p=>stockOf(p)>0):products;
function orderedCategories(){
  const used=[...new Set(naVitrine().map(p=>p.category||'Outros'))],order=Array.isArray(settings.categories)?settings.categories.map(normCat):[];
  const pos=c=>{const i=order.indexOf(normCat(c));return i<0?order.length:i};
  return used.map((c,i)=>({c,i})).sort((a,b)=>pos(a.c)-pos(b.c)||a.i-b.i).map(x=>x.c);
}
function renderFilters(){
  const cats=['Todas',...orderedCategories()];
  if(!cats.includes(category))category='Todas';
  $('#filters').innerHTML=cats.map(c=>`<button class="filter ${category===c?'active':''}" aria-pressed="${category===c}" data-category="${esc(c)}">${esc(c)}</button>`).join('');
}
const select=(kind,label,list)=>list.length?`<select class="opt" data-opt="${kind}" aria-label="${label}"><option value="">${label}</option>${list.map(o=>`<option>${esc(o)}</option>`).join('')}</select>`:'';

/* ===== Vitrine compacta (estilo marketplace) ===== */
/* entrega só aparece se a loja ligar no painel (Entrega e frete); sem configuração, não promete entrega */
const delivers=()=>settings.shippingEnabled===true;
const instInfo=v=>{const n=Number(settings.installments);if(!(n>1)||!settings.payCredit)return '';if(settings.installmentMode==='no_interest')return `em até ${n}x de ${money(v/n)} sem juros`;return `em até ${n}x no cartão`};
const freeShip=v=>delivers()&&(settings.shippingType==='free'||(Number(settings.freeShippingMin)>0&&v>=Number(settings.freeShippingMin)));
const cardHtml=p=>cardBase(p,false);
const gridCard=p=>cardBase(p,true);
const priceSup=v=>{const t=money(v),i=t.lastIndexOf(',');return i<0?t:`<span class="pv">${t.slice(0,i)}<sup>${t.slice(i+1)}</sup></span>`};
const dotsHtml=p=>{const l=opts(p.colors).slice(0,4);return l.length?`<span class="dots" aria-hidden="true">${l.map(c=>{const h=hexOf(c);return `<i${h?` style="background:${h}"`:''}></i>`}).join('')}</span>`:''};
const favGet=()=>{try{return JSON.parse(localStorage.getItem('bc-fav')||'[]')}catch(e){return []}};
const favSet=a=>{try{localStorage.setItem('bc-fav',JSON.stringify(a))}catch(e){}};
const favBtn=p=>{const on=favGet().includes(p.id);return `<button type="button" class="fav${on?' on':''}" data-fav aria-pressed="${on}" aria-label="${on?'Remover dos favoritos':'Favoritar'}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20.500S3.500 15.600 3.500 9.300A4.700 4.700 0 0 1 12 6.700a4.700 4.700 0 0 1 8.500 2.600C20.500 15.600 12 20.500 12 20.500Z"/></svg></button>`};
const soldTxt=p=>{const n=Number(p.sold);if(!(n>0))return '';return n>=100?'+100 vendidos':`${n} vendidos`};
const cardBase=(p,quick)=>{
  const stock=stockOf(p),out=stock<=0,sale=p.onSale&&p.salePrice,oldPrice=Number(p.price||0),cur=Number(price(p)||0),off=sale&&oldPrice>cur?Math.round((1-cur/oldPrice)*100):0;
  const low=!out&&Number.isFinite(stock)&&stock<=6,inst=instInfo(cur),ship=freeShip(cur);
  return `<article class="product${out?' is-out':''}" data-id="${esc(p.id)}" tabindex="0" role="link" aria-label="${esc(p.name||'Produto')}"><div class="photo">${gridPhoto(p)}${out?'<span class="soldout">Esgotado</span>':''}${dotsHtml(p)}${favBtn(p)}${quick&&!out?'<button type="button" class="quick-add" data-quick aria-label="Adicionar à sacola"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#151515" stroke-width="2" aria-hidden="true"><path d="M3 4h3l2 12h10l2-8H7M12 9v4M10 11h4"/></svg></button>':''}</div><div class="p-info"><h3>${esc(p.name||'Produto')}</h3>${off?`<div class="old">${money(oldPrice)}</div>`:''}<div class="price">${priceSup(cur)}${off?`<span class="off">${off}% OFF</span>`:''}</div>${inst?`<div class="ml-inst${settings.installmentMode==='no_interest'?' ok':''}">${inst}</div>`:''}${temVista(p)?`<div class="avista">${money(vistaDe(p,cur))} ${settings.payPix?'no Pix':'à vista'}</div>`:''}${ship?'<div class="ml-ship">Frete grátis</div>':''}${low?`<div class="ml-low">${stock===1?'Última unidade':`Últimas ${stock} unidades`}</div>`:''}${soldTxt(p)?`<div class="ml-sold">${soldTxt(p)}</div>`:''}${!out&&settings.pickupToday!==false?'<div class="ml-pick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.4 1.1 2.5 2.5 2.5S9 10.4 9 9c0 1.4 1.1 2.5 2.5 2.5S14 10.4 14 9c0 1.4 1.1 2.5 2.5 2.5S20 10.4 20 9M10 20v-5h4v5"/></svg>Retire hoje na loja</div>':''}</div></article>`
};
function shipBan(){
  const el=$('#mlBan');if(!el)return;
  const min=Number(settings.freeShippingMin),on=delivers()&&(settings.shippingType==='free'||min>0);
  if(!on){el.hidden=true;return}
  const t=settings.shippingType==='free'?'Frete grátis em todos os pedidos':`Frete grátis acima de ${money(min)}`;
  const sub=[settings.pickupEnabled?'Retire na loja ou receba em casa.':'Receba em casa ou combine pelo WhatsApp.',disc()?`${disc()}% off ${settings.payPix?'no Pix':'à vista'}.`:''].filter(Boolean).join(' ');
  el.innerHTML=`<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2.5 6.5h11v10h-11zM13.5 9.5h4l3 3.2v3.8h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></i><div><b>${esc(t)}</b><span>${esc(sub)}</span></div>`;
  el.hidden=false;
}
function applyDelivery(){
  document.querySelectorAll('.js-strip').forEach(e=>{e.textContent=delivers()?'Entrega online e atendimento pelo WhatsApp':'Atendimento pelo WhatsApp'});
  document.querySelectorAll('.js-deliv').forEach(e=>{e.hidden=!delivers()});
}
function rails(){
  const box=$('#homeRails');if(!box)return;
  const show=category==='Todas'&&!$('#search').value.trim();
  const comFoto=p=>imgFor(p)?0:1,av=products.filter(p=>stockOf(p)>0).sort((a,b)=>comFoto(a)-comFoto(b)),feat=av.filter(p=>p.featured===true).slice(0,8);
  const nov=av.filter(p=>!feat.includes(p)).slice(0,6);
  const blk=(t,l)=>l.length?`<section class="pdp-more home-rail"><h4>${t}</h4><div class="pdp-rail">${l.map(cardHtml).join('')}</div></section>`:'';
  box.innerHTML=show?blk('Destaques',feat)+blk('Novidades',nov):'';
}
function campBan(){
  const el=$('#campBan');if(!el)return;
  const t=String(settings.campaignText||'').trim(),now=new Date();
  const st=settings.campaignStart?new Date(settings.campaignStart+'T00:00:00'):null,en=settings.campaignEnd?new Date(settings.campaignEnd+'T23:59:59'):null;
  if(!t||(st&&now<st)||(en&&now>en)){el.hidden=true;return}
  const l=/^https:\/\//i.test(settings.campaignLink||'')?settings.campaignLink:'';
  el.innerHTML=l?`<a href="${esc(l)}" target="_blank" rel="noopener">${esc(t)}</a>`:`<span>${esc(t)}</span>`;el.hidden=false;
}
document.addEventListener('click',e=>{if(!e.target.closest('[data-limpa-busca]'))return;const s=$('#search');if(s)s.value='';const t=document.querySelector('[data-cat-tile="Todas"]');if(t)t.click();else render()});
function render(){
  const products=naVitrine();
  shipBan();applyDelivery();rails();
  const term=$('#search').value.trim().toLowerCase();
  const items=products.filter(p=>(category==='Todas'||(p.category||'Outros')===category)&&(`${p.name||''} ${p.model||''} ${p.collection||''} ${p.description||''} ${p.category||''}`).toLowerCase().includes(term));
  {const c=$('#pvCount');if(c)c.textContent=items.length+(items.length===1?' resultado':' resultados')}
  // início: TODAS as peças na tela, separadas por uma faixa de cada categoria (a escolha de categoria fica em cima)
  if(category==='Todas'&&!term&&products.length>8){
    const ord=(a,b)=>(stockOf(b)>0)-(stockOf(a)>0)||(imgFor(a)?0:1)-(imgFor(b)?0:1);
    const secs=orderedCategories().map(c=>({c,ps:products.filter(p=>(p.category||'Outros')===c).sort(ord)})).filter(x=>x.ps.length);
    {const c=$('#pvCount');if(c)c.textContent=products.length+' peças'}
    $('#products').classList.remove('cats-mode');
    $('#products').innerHTML=secs.map(x=>`<div class="cat-faixa" role="heading" aria-level="2"><span class="cf-nome">${esc(x.c)}</span><span class="cf-n">${x.ps.length} ${x.ps.length===1?'peça':'peças'}</span><button type="button" class="cf-ver" data-cat-tile="${esc(x.c)}">Ver só ${esc(x.c.toLowerCase())} →</button></div>`+x.ps.map(gridCard).join('')).join('');
    return;
  }
  $('#products').classList.remove('cats-mode');
  const voltar=category!=='Todas'&&products.length>8?`<button type="button" class="cat-back" data-cat-tile="Todas">← Todas as categorias <b>${esc(category)}</b></button>`:'';
  items.sort((a,b)=>(stockOf(b)>0)-(stockOf(a)>0)||(imgFor(a)?0:1)-(imgFor(b)?0:1));   // com estoque e com foto primeiro; esgotadas no fim
  $('#products').innerHTML=voltar+(items.map(gridCard).join('')||(products.length?`<div class="empty vazio-acao"><p>Não achamos peças com “${esc(term||category)}”.</p><div><button type="button" class="va-bt" data-limpa-busca>Ver todas as peças</button><a class="va-bt wa" href="https://wa.me/${waNumber()}?text=${encodeURIComponent('Olá! Vocês têm '+(term||category)+'?')}" target="_blank" rel="noopener">Perguntar no WhatsApp</a></div></div>`:'<div class="empty">Estamos preparando a vitrine com as novidades. Enquanto isso, chame a gente no WhatsApp ou no Instagram!</div>'));
}


let viewerImages=[],viewerIndex=0,detailProductId=null,detailMedia=[];
let detailMediaIndex=0;
let pdpIO=null;
const slideHtml=(m,name)=>`<div class="g-slide">${m.type==='video'?`<video class="detail-main-video" src="${esc(m.src)}" controls playsinline preload="metadata"></video>`:`<img class="detail-main-image" src="${esc(m.src)}" alt="${esc(name||'Produto')}" data-open-image draggable="false">`}</div>`;
function syncDetailUi(){
  const wrap=$('#detailMainMedia');
  $('#productDetailContent').querySelectorAll('.detail-thumb').forEach((b,i)=>b.classList.toggle('active',i===detailMediaIndex));
  const counter=wrap&&wrap.querySelector('.detail-image-count');
  if(counter)counter.textContent=`${detailMediaIndex+1} / ${detailMedia.length}`;
  wrap&&wrap.querySelectorAll('.g-slide video').forEach((v,i)=>{if(i!==detailMediaIndex)v.pause()});
}
function setDetailMediaIndex(index,instant){
  if(!detailMedia.length)return;
  detailMediaIndex=Math.max(0,Math.min(index,detailMedia.length-1));
  const tr=$('#detailMainMedia')?.querySelector('.g-track');
  if(tr)tr.scrollTo({left:detailMediaIndex*tr.clientWidth,behavior:instant?'auto':'smooth'});
  syncDetailUi();
}
function rebuildDetailThumbnails(){
  const gallery=$('#productDetailContent .detail-gallery');
  if(!gallery)return;
  let thumbs=gallery.querySelector('.detail-thumbnails');
  if(detailMedia.length>1){
    if(!thumbs){thumbs=document.createElement('div');thumbs.className='detail-thumbnails';thumbs.setAttribute('aria-label','Galeria do produto');gallery.insertBefore(thumbs,gallery.querySelector('.detail-gallery-note'));}
    thumbs.innerHTML=detailMedia.map((m,i)=>`<button type="button" class="detail-thumb ${i===detailMediaIndex?'active':''}" data-media-index="${i}" aria-label="Ver mídia ${i+1}">${m.type==='video'?'<span class="video-thumb">▶</span>':`<img src="${esc(m.src)}" alt="Miniatura ${i+1}">`}</button>`).join('');
  }else if(thumbs)thumbs.remove();
  const wrap=$('#detailMainMedia');
  if(wrap){
    wrap.querySelectorAll('[data-gallery-step]').forEach(b=>b.hidden=detailMedia.length<2);
    const counter=wrap.querySelector('.detail-image-count');if(counter)counter.textContent=detailMedia.length?`${detailMediaIndex+1} / ${detailMedia.length}`:'0 / 0';
  }
}

function mediaFor(p,c=''){
  const imgs=gallery(p,c);
  const v=videoOf(p,c);
  return [...imgs.map(src=>({type:'image',src})),...(v?[{type:'video',src:v}]:[])];
}

/* ===== Página do produto (estilo marketplace) ===== */
let sel={size:'',color:'',qty:1};
const sizesOf=p=>opts(p.sizes),colorsOf=p=>opts(p.colors);
const comboStock=(p,sz,c)=>{if(!hasVar(p))return stockOf(p);return Object.entries(p.variants).reduce((n,[k,v])=>{const [ks,kc]=k.split('|');return n+((!sz||ks===sz)&&(!c||kc===c)?(Number(v)||0):0)},0)};
const pickDone=p=>(!sizesOf(p).length||!!sel.size)&&(!colorsOf(p).length||!!sel.color);
const availNow=p=>{if(pickDone(p))return stockFor(p,sel.size,sel.color)-usedVar(p.id,sel.size,sel.color);const t=comboStock(p,sel.size,sel.color);return Number.isFinite(t)?t-usedQty(p.id):t};
const setMsg=(t,k)=>{const m=$('#pdpMsg');if(!m)return;m.textContent=t||'';m.className='pdp-msg'+(k?' '+k:'')};
const clearNeed=()=>{document.querySelectorAll('.pdp-group.need').forEach(x=>x.classList.remove('need'));setMsg('')};
const tabHtml=(p,t)=>{
  if(t==='c'){
    let f=Array.isArray(p.features)?p.features:String(p.features||'').split('\n');f=f.map(x=>String(x).trim()).filter(Boolean);
    if(!f.length){f=[];if(p.category)f.push('Categoria: '+p.category);if(p.model)f.push('Modelo: '+p.model);if(sizesOf(p).length)f.push('Tamanhos: '+sizesOf(p).join(', '));if(colorsOf(p).length)f.push('Cores: '+colorsOf(p).join(', '))}
    return '<b>Características</b><br>'+f.map(x=>'• '+esc(x)).join('<br>');
  }
  return (p.description?esc(p.description).replace(/\n/g,'<br>')+'<br><br>':'')+'';
};
const fillTab=(p,t)=>{const b=$('#pdpTab');if(b)b.innerHTML=tabHtml(p,t);document.querySelectorAll('[data-pdp-tab]').forEach(x=>x.classList.toggle('on',x.dataset.pdpTab===t))};
const revBlock=()=>{const l=(typeof revList!=='undefined'?revList:[]).filter(r=>r.comment).slice(0,3);return l.length?l.map(r=>`<div class="pv-rev"><span class="g">${'★'.repeat(Math.max(1,Math.min(5,Number(r.stars)||5)))}</span> ${esc(r.comment)}<em>${esc(r.name||'Cliente')}</em></div>`).join(''):'<div class="pv-rev">Ainda não há avaliações por aqui. Seja o primeiro a avaliar!</div>'};
const revSummary=()=>{if(typeof revN==='undefined'||!(revN>0))return '';const d=(typeof revDist!=='undefined'?revDist:[0,0,0,0,0,0]);return `<div class="ml-rsum"><div class="ml-ravg"><b>${fmtAvg(revAvg)}</b>${starsHtml(revAvg)}<span>${revN} ${revN===1?'avaliação':'avaliações'}</span></div><div class="ml-rbars">${[5,4,3,2,1].map(s=>`<div><span>${s}★</span><i><u style="width:${Math.round((d[s]||0)/revN*100)}%"></u></i><em>${d[s]||0}</em></div>`).join('')}</div></div>`};
const charsRows=p=>{
  let f=Array.isArray(p.features)?p.features:String(p.features||'').split('\n');f=f.map(x=>String(x).replace(/^[•\-\s]+/,'').trim()).filter(Boolean);
  if(!f.length){if(p.category)f.push('Categoria: '+p.category);if(p.model)f.push('Modelo: '+p.model);if(sizesOf(p).length)f.push('Tamanhos: '+sizesOf(p).join(', '));if(colorsOf(p).length)f.push('Cores: '+colorsOf(p).join(', '))}
  return f.map(x=>{const i=x.indexOf(':');return i>0&&i<40?`<tr><th>${esc(x.slice(0,i).trim())}</th><td>${esc(x.slice(i+1).trim())}</td></tr>`:`<tr><td colspan="2">${esc(x)}</td></tr>`}).join('');
};
const IC={
  truck:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 6.5h11v10h-11zM13.5 9.5h4l3 3.2v3.8h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  store:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 2.7 3S9.3 10.7 9.3 9c0 1.7 1.3 3 2.7 3s2.7-1.3 2.7-3c0 1.7 1.3 3 2.7 3S20 10.7 20 9M10 20v-5h4v5"/></svg>',
  crown:'<svg viewBox="0 0 32 26" aria-hidden="true"><ellipse cx="16" cy="19" rx="14" ry="3.5"/><path d="M8 19 9.500 4.500Q16 2.800 22.500 4.500L24 19"/><path d="M8.300 15Q16 17.800 23.700 15"/></svg>'
};
function pdpInfo(p){
  const sale=p.onSale&&p.salePrice,oldPrice=Number(p.price||0),cur=Number(price(p)||0),off=sale&&oldPrice>cur?Math.round((1-cur/oldPrice)*100):0;
  const inst=instInfo(cur),ship=freeShip(cur),sizes=sizesOf(p),colors=colorsOf(p),out=stockOf(p)<=0;
  const sizeG=sizes.length?`<div class="pdp-group" data-group="size"><div class="pdp-label">Tamanho: <b id="pdpSizeName"></b></div><div class="pdp-chips">${sizes.map(x=>`<button type="button" class="pdp-size" data-size="${esc(x)}" aria-pressed="false">${esc(x)}</button>`).join('')}</div></div>`:'';
  const colorG=colors.length?`<div class="pdp-group" data-group="color"><div class="pdp-label">Cor: <b id="pdpColorName"></b></div><div class="pdp-chips">${colors.map(c=>{const h=hexOf(c);const th=colorGallery(p,c)[0];if(th)return `<button type="button" class="pdp-sw has-photo" data-color="${esc(c)}" aria-pressed="false" aria-label="${esc(c)}" title="${esc(c)}"><img src="${esc(th)}" alt=""></button>`;
  return `<button type="button" class="pdp-sw" data-color="${esc(c)}" aria-pressed="false"><i${h?` style="background:${h}"`:''}></i><span>${esc(c)}</span></button>`}).join('')}</div></div>`:'';
  const rate=(typeof revN!=='undefined'&&revN>0)?`<button type="button" class="ml-rate" data-pdp-goto="pdpReviews" aria-label="Nota ${fmtAvg(revAvg)} de 5. Ver opiniões">${starsHtml(revAvg)}<span>${fmtAvg(revAvg)}</span><em>(${revN})</em></button>`:'';
  const rows=charsRows(p),addr=esc(settings.address||'Consulte pelo WhatsApp');
  const desc=(p.description?esc(p.description).replace(/\n/g,'<br>'):'')||'';
  return `<div class="pdp-info"><div class="ml-meta">${off?'<span class="ml-tag">Oferta</span>':''}<span class="pdp-cat">${esc(p.collection||p.category||'')}</span></div><h3 class="pdp-title">${esc(p.name||'Produto')}</h3>${p.model?`<div class="pdp-model">${esc(p.model)}</div>`:''}${rate}<div class="pdp-priceblock">${sale&&oldPrice>cur?`<s>${money(oldPrice)}</s>`:''}<div class="pdp-price">${money(cur)}${off?`<span class="market-discount">${off}% OFF</span>`:''}</div>${inst?`<div class="pdp-inst">${inst}</div>`:''}${temVista(p)?`<div class="pdp-pix">À vista: ${money(vistaDe(p,cur))} <span>(cartão ${money(cur)})</span></div>`:''}<button type="button" class="ml-link" data-pdp-goto="pdpPay">Ver os meios de pagamento</button></div>${colorG}${sizeG}${sizes.length?'<button type="button" class="ml-link pv-link" data-pdp-guide>Ver tabela de medidas</button>':''}<div class="ml-stock${out?' out':''}">${out?'Produto indisponível':'Estoque disponível'}</div>${out?'':`<div class="pdp-qty"><span class="pdp-label">Quantidade:</span><div class="pdp-step"><button type="button" data-pdp-qty="-1" aria-label="Diminuir">−</button><output id="pdpQty">1</output><button type="button" data-pdp-qty="1" aria-label="Aumentar">+</button></div><small id="pdpAvail"></small></div>`}<p class="pdp-msg" id="pdpMsg" role="status" aria-live="polite"></p><div class="pv-btns">${out?'<button type="button" class="pv-btn pv-b1" data-avise>Avise-me quando chegar</button>':'<button type="button" class="pv-btn pv-b1" data-pdp-buy>Comprar agora</button><button type="button" class="pv-btn pv-b2" data-pdp-add>Adicionar à sacola</button>'}<button type="button" class="pv-btn pv-b3" data-pdp-wa>Tirar dúvida no WhatsApp</button></div>${!out&&algumFalta(p)?'<button type="button" class="pdp-avise-lk" data-avise>Não achou seu tamanho ou cor? <b>Avise-me quando chegar</b></button>':''}<button type="button" class="ml-link pv-share" data-pdp-share>Compartilhar</button><div class="ml-deliv">${delivers()?`<div class="ml-drow">${IC.truck}<div>${ship?'<b class="g">Frete grátis</b>':'<b>Entrega presencial ou online</b>'}<span>Combine prazo e frete pelo WhatsApp</span></div></div>`:''}<div class="ml-drow">${IC.store}<div><b class="g">Provador disponível na loja</b><span>${addr}</span></div></div></div><div class="ml-seller"><span class="ml-seller-ic">${IC.crown}</span><div><small>Vendido por</small><b>${esc(C.name)}</b><span>Loja física em Pilão Arcado – BA</span></div></div><div id="pdpBenefits"></div>${rows?`<section class="ml-sec"><h3 class="pv-h3">Características do produto</h3><table class="ml-chars">${rows}</table></section>`:''}<section class="ml-sec"><h3 class="pv-h3">Descrição</h3><p class="ml-desc">${desc}</p></section><section class="ml-sec" id="pdpReviews"><h3 class="pv-h3">Opiniões das clientes</h3>${revSummary()}${revBlock()}<button type="button" class="pv-btn pv-b2" style="margin-top:12px" data-pdp-rate>Avaliar a loja</button></section></div>`;
}
const stickyHtml=p=>{const out=stockOf(p)<=0,cur=Number(price(p)||0),old=Number(p.price||0);return `<div class="pdp-sticky" id="pdpSticky"><div class="ps-p"><b>${money(cur)}</b>${(p.onSale&&p.salePrice&&old>cur)?`<s>${money(old)}</s>`:''}</div>${out?'<button type="button" class="ps-buy" data-avise>Avise-me quando chegar</button>':'<button type="button" class="ps-add" data-pdp-add>+ Sacola</button><button type="button" class="ps-buy" data-pdp-buy>Comprar agora</button>'}</div>`};
const moreHtml0=p=>{const same=products.filter(x=>x.id!==p.id&&stockOf(x)>0&&(x.category||'Outros')===(p.category||'Outros')).slice(0,8),list=same.length?same:products.filter(x=>x.id!==p.id&&stockOf(x)>0).slice(0,8);return list.length?`<section class="pdp-more"><h4>${same.length?'Peças parecidas':'Você também pode gostar'}</h4><div class="pdp-rail">${list.map(cardHtml).join('')}</div></section>`:''};
const matchHtml=p=>{
  const names=String(p.matchWith||'').split(/[,;\n]/).map(x=>x.trim().toLowerCase()).filter(Boolean);if(!names.length)return '';
  const l=products.filter(x=>x.id!==p.id&&stockOf(x)>0&&names.some(n=>String(x.name||'').toLowerCase().includes(n))).slice(0,6);
  return l.length?`<section class="pdp-more"><h4>Combina com</h4><div class="pdp-rail">${l.map(cardHtml).join('')}</div></section>`:'';
};
const moreHtml=p=>matchHtml(p)+lookHtml(p)+moreHtml0(p);
const algumFalta=p=>stockOf(p)<=0||(hasVar(p)&&Object.values(p.variants).some(v=>!(Number(v)>0)));
// "Avise-me quando chegar": guarda o pedido de aviso; o painel mostra quando a peça voltar
function aviseMe(p,quer=sel){
  let me={};try{const c=JSON.parse(localStorage.getItem('bc_cliente')||'null');me=c&&c.nome?{nome:c.nome,telefone:c.tel}:JSON.parse(localStorage.getItem('le_cadastro')||'{}')||{}}catch(_){} // Padrão HR 64: quem já escreveu não escreve de novo
  const sz=sizesOf(p),cs=colorsOf(p),ov=document.createElement('div');ov.className='av-ov';
  ov.innerHTML=`<form class="av-box"><h3>Avise-me quando chegar</h3><p>${esc(p.name||'Peça')}</p>${sz.length?`<label>Tamanho<select name="size"><option value="">Qualquer</option>${sz.map(x=>`<option${x===quer.size?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`:''}${cs.length?`<label>Cor<select name="color"><option value="">Qualquer</option>${cs.map(x=>`<option${x===quer.color?' selected':''}>${esc(x)}</option>`).join('')}</select></label>`:''}<label>Seu nome<input name="name" required maxlength="60" value="${esc(me.nome||'')}"></label><label>Seu WhatsApp<input name="phone" required inputmode="tel" maxlength="20" placeholder="(74) 9 9999-9999" value="${esc(me.telefone||'')}"></label><div class="av-a"><button type="button" data-x>Cancelar</button><button type="submit">Quero ser avisado</button><p class="nota-priv">Seu nome e WhatsApp ficam só com a loja, para avisar você. <a href="./privacidade.html#privacidade" target="_blank">Privacidade</a></p></div><small class="av-st"></small></form>`;
  document.body.appendChild(ov);const f=ov.querySelector('form'),st=ov.querySelector('.av-st');
  const fecha=()=>ov.remove();ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]'))fecha()});
  f.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(f));if(String(d.phone).replace(/\D/g,'').length<10){st.textContent='Confira o WhatsApp com DDD.';return}
    const base={productId:p.id,productName:p.name||'',size:d.size||'',color:d.color||'',name:String(d.name).trim().slice(0,60),phone:String(d.phone).trim().slice(0,20),createdAt:new Date().toISOString(),source:'site',status:'aberto'};
    f.querySelector('[type=submit]').disabled=true;st.textContent='Enviando…';
    try{await addDoc(collection(db,'avisos'),base)}catch(e1){
      try{await addDoc(collection(db,'orders'),{tipo:'aviso',customer:{name:base.name,phone:base.phone,address:''},items:[{productId:p.id,name:base.productName,qty:1,price:0,size:base.size,color:base.color}],total:0,payment:'Aviso',status:'Recebido',createdAt:base.createdAt,source:'site',code:newCode()})}
      catch(e2){const msg=`Olá! Quero ser avisado quando chegar: ${p.name}${base.size?' · '+base.size:''}${base.color?' · '+base.color:''}. Meu nome é ${base.name}.`;window.open(`https://wa.me/${waNumber()}?text=${encodeURIComponent(msg)}`,'_blank','noopener');fecha();return}}
    try{const c=JSON.parse(localStorage.getItem('bc_cliente')||'null')||{};if(!c.nome||!c.tel)localStorage.setItem('bc_cliente',JSON.stringify({...c,nome:base.name,tel:base.phone,end:c.end||''}))}catch(_){}
    f.innerHTML=`<h3>Pedido anotado</h3><p>Assim que <b>${esc(p.name||'a peça')}</b> chegar, a loja te avisa no WhatsApp.</p><div class="av-a"><button type="button" data-x>Fechar</button></div>`;
  };
}
// "Complete o look": peças de outras categorias que combinam (quando a dona não escolheu o "Combina com")
const LOOK=[[/camis|polo|camiset|blusa/,/cal[cç]a|bermuda|cinto|sapato|acess/],[/cal[cç]a|bermuda|short/,/camis|polo|cinto|sapato|acess/],[/blazer|terno|palet/,/camisa social|cal[cç]a social|gravata|sapato|acess/],[/cinto|acess|sapato|gravata|meia/,/camis|cal[cç]a|polo/]];
const lookHtml=p=>{
  if(String(p.matchWith||'').trim())return '';
  const c=(p.category||'').toLowerCase(),r=LOOK.find(([a])=>a.test(c));if(!r)return '';
  const l=products.filter(x=>x.id!==p.id&&stockOf(x)>0&&r[1].test((x.category||'').toLowerCase())&&!r[0].test((x.category||'').toLowerCase()));
  const porCat={};l.forEach(x=>{const k=x.category||'';(porCat[k]=porCat[k]||[]).push(x)});
  const pick=[];for(let i=0;pick.length<6&&i<6;i++)Object.values(porCat).forEach(a=>{if(a[i]&&pick.length<6)pick.push(a[i])});
  return pick.length?`<section class="pdp-more"><h4>Complete o look</h4><div class="pdp-rail">${pick.map(cardHtml).join('')}</div></section>`:'';
};
function refreshPdp(p){
  const root=$('#productDetailContent');if(!root)return;
  root.querySelectorAll('.pdp-size').forEach(b=>{const on=b.dataset.size===sel.size;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);b.classList.toggle('off',comboStock(p,b.dataset.size,sel.color)<=0)});
  root.querySelectorAll('.pdp-sw').forEach(b=>{const on=b.dataset.color===sel.color;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);b.classList.toggle('off',comboStock(p,sel.size,b.dataset.color)<=0)});
  const sn=$('#pdpSizeName');if(sn)sn.textContent=sel.size;const cn=$('#pdpColorName');if(cn)cn.textContent=sel.color;
  const av=availNow(p),max=Number.isFinite(av)?Math.max(1,av):20;
  sel.qty=Math.max(1,Math.min(sel.qty,max));
  const q=$('#pdpQty');if(q)q.textContent=sel.qty;
  const al=$('#pdpAvail');if(al)al.textContent=Number.isFinite(av)?(av<=0?'indisponível':`(${av} ${av===1?'disponível':'disponíveis'})`):'';
}
function applyColorMedia(p,c){
  detailMedia=mediaFor(p,c);detailMediaIndex=0;
  const wrap=$('#detailMainMedia');if(!wrap)return;
  wrap.querySelector('.g-track,.detail-no-image')?.remove();
  if(!detailMedia.length){const e=document.createElement('div');e.className='detail-no-image';e.textContent='Foto não disponível';wrap.prepend(e)}
  else{const tr=document.createElement('div');tr.className='g-track';tr.id='gTrack';tr.innerHTML=detailMedia.map(m=>slideHtml(m,p.name)).join('');wrap.prepend(tr)}
  syncDetailUi();
  rebuildDetailThumbnails();
}
function validatePick(p){
  const miss=sizesOf(p).length&&!sel.size?'size':(colorsOf(p).length&&!sel.color?'color':'');
  if(!miss){setMsg('');return true}
  document.querySelectorAll('.pdp-group.need').forEach(x=>x.classList.remove('need'));
  const g=document.querySelector(`#productDetailContent [data-group="${miss}"]`);
  if(g){g.classList.add('need');g.scrollIntoView({block:'center',behavior:'smooth'})}
  setMsg(miss==='size'?'Escolha o tamanho para continuar.':'Escolha a cor para continuar.','err');
  return false;
}
/* Padrão visual HR (movimento): guarda a foto tocada para a continuidade */
let hrUltFoto=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.product');hrUltFoto=c?c.querySelector('img'):null},true);
function addToBag(p){
  const total=stockFor(p,sel.size,sel.color),avail=total-usedVar(p.id,sel.size,sel.color);
  if(!(avail>0)){setMsg(total<=0?'Esgotado nesta combinação.':'Você já tem todas as unidades disponíveis na sacola.','err');return false}
  const n=Math.min(sel.qty,avail),key=[p.id,sel.size,sel.color].join('|'),item=cart.find(x=>x.key===key);
  if(item)item.qty+=n;else cart.push({key,id:p.id,name:p.name,image:imgFor(p,sel.color),price:price(p),vista:(+p.precoVista>0?vistaDe(p,price(p)):0),qty:n,size:sel.size,color:sel.color});
  cartRender();sel.qty=1;refreshPdp(p);return true;
}
async function shareProduct(p){
  const url=C.urls.loja+'#p='+p.id;
  try{if(navigator.share){await navigator.share({title:p.name,text:`${p.name} — ${C.name}`,url});return}await navigator.clipboard.writeText(url);setMsg('Link copiado.','ok')}catch(e){/* cancelado */}
}
function openProduct(id){
  const p=products.find(x=>x.id===id);
  if(!p)return;
  sel={size:'',color:'',qty:1};
  detailProductId=id;
  const media=mediaFor(p,'');
  detailMedia=media;detailMediaIndex=0;
  const mediaMarkup=media.length
    ? `<div class="g-track" id="gTrack">${media.map(m=>slideHtml(m,p.name)).join('')}</div>`
    : `<div class="detail-no-image">Foto não disponível</div>`;
  const galleryMarkup=`<div class="detail-gallery">
    <div class="detail-main-media" id="detailMainMedia">${mediaMarkup}<span class="detail-image-count">${media.length?`1 / ${media.length}`:'0 / 0'}</span></div>
    ${media.length>1?`<div class="detail-thumbnails" aria-label="Galeria do produto">${media.map((m,i)=>`<button type="button" class="detail-thumb ${i===0?'active':''}" data-media-index="${i}" aria-label="Ver mídia ${i+1}">${m.type==='video'?`<span class="video-thumb">▶</span>`:`<img src="${esc(m.src)}" alt="Miniatura ${i+1}">`}</button>`).join('')}</div>`:''}
    <div class="detail-gallery-note">Toque na imagem para ampliar</div>
  </div>`;
  const stock=stockOf(p);
  const stockLabel=stock<=0?'Produto indisponível':Number.isFinite(stock)?`${stock} ${stock===1?'unidade disponível':'unidades disponíveis'}`:'Disponível para compra';
  const top=`<div class="strip"><span class="js-open okt"></span><span>${delivers()?'Entrega online e atendimento pelo WhatsApp':'Atendimento pelo WhatsApp'}</span></div><div class="crumb"><button type="button" data-back>‹ Voltar</button><span class="okt">${stockLabel}</span></div>`;
  const layout=document.createElement('div');
  layout.className='detail-layout';
  const galleryWrap=document.createElement('div');galleryWrap.innerHTML=galleryMarkup;
  const infoWrap=document.createElement('div');infoWrap.className='detail-info';infoWrap.innerHTML=pdpInfo(p);
  layout.append(galleryWrap,infoWrap);
  $('#productDetailContent').replaceChildren();
  $('#productDetailContent').insertAdjacentHTML('beforeend',top);
  $('#productDetailContent').append(layout);
  const benefits=[];
  if(delivers()){
    let shipping='Consulte as condições de entrega pelo WhatsApp.';
    if(settings.shippingType==='free')shipping='Frete grátis.';
    else if(settings.shippingType==='fixed'&&Number(settings.shippingPrice)>0)shipping=`Frete a partir de ${money(settings.shippingPrice)}.`;
    if(Number(settings.freeShippingMin)>0)shipping+=` Frete grátis acima de ${money(settings.freeShippingMin)}.`;
    if(settings.shippingDeadline)shipping+=` Prazo estimado: ${settings.shippingDeadline}.`;
    if(settings.shippingRegions)shipping+=` Regiões: ${settings.shippingRegions}.`;
    benefits.push(`<div class="detail-benefit"><span class="benefit-icon">⌖</span><span><b>Frete e entrega</b><br>${esc(shipping)}</span></div>`);
  }
  if(settings.pickupEnabled)benefits.push(`<div class="detail-benefit"><span class="benefit-icon">⌂</span><span><b>Retirada na loja</b><br>${esc(settings.address||'Consulte o endereço com a loja.')}</span></div>`);
  const methods=[['Pix',settings.payPix],['Crédito',settings.payCredit],['Débito',settings.payDebit],['Dinheiro',settings.payCash]].filter(x=>x[1]).map(x=>x[0]);
  if(methods.length||settings.installments||settings.paymentNote){let pay=methods.length?`Aceitamos: ${methods.join(', ')}.`:'Consulte as formas de pagamento.';if(settings.installments)pay+=` Até ${settings.installments}x no cartão${settings.installmentMode==='no_interest'?' sem juros':settings.installmentMode==='with_interest'?' com juros':''}.`;if(settings.paymentNote)pay+=` ${settings.paymentNote}`;benefits.push(`<div class="detail-benefit" id="pdpPay"><span class="benefit-icon">▣</span><span><b>Formas de pagamento</b><br>${esc(pay)}</span></div>`)}
  if(settings.returnPolicy)benefits.push(`<div class="detail-benefit"><span class="benefit-icon">↩</span><span><b>Trocas e devoluções</b><br>${esc(settings.returnPolicy)}</span></div>`);
  if(settings.warrantyInfo)benefits.push(`<div class="detail-benefit"><span class="benefit-icon">✓</span><span><b>Garantia</b><br>${esc(settings.warrantyInfo)}</span></div>`);
  if(settings.purchaseNotice)benefits.push(`<div class="detail-benefit"><span class="benefit-icon">ⓘ</span><span><b>Informações importantes</b><br>${esc(settings.purchaseNotice)}</span></div>`);
  {const bh=$('#pdpBenefits');if(bh)bh.innerHTML=benefits.length?`<div class="detail-benefits">${benefits.join('')}</div>`:''}
  $('#productDetailContent').insertAdjacentHTML('beforeend',moreHtml(p));
  $('#productDetailContent').insertAdjacentHTML('beforeend',stickyHtml(p));
  if(!document.getElementById('pdpPay'))document.querySelector('[data-pdp-goto="pdpPay"]')?.remove();
  document.body.classList.add('pdp-open');
  if(pdpIO){pdpIO.disconnect();pdpIO=null}
  {const rt=document.querySelector('.product-detail'),tg=document.querySelector('.pv-btns'),bar=$('#pdpSticky');if(bar){if(rt&&tg&&'IntersectionObserver' in window){pdpIO=new IntersectionObserver(([en])=>bar.classList.toggle('show',!en.isIntersecting),{root:rt,threshold:0});pdpIO.observe(tg)}else bar.classList.add('show')}}
  refreshPdp(p);fillTab(p,'d');aberta();
  window.dispatchEvent(new CustomEvent('le:pdp',{detail:{p,validate:()=>validatePick(p),add:()=>addToBag(p)}}));
  document.documentElement.style.setProperty('--hh',(document.querySelector('.store-header')?.offsetHeight||112)+'px');
  {const pd=document.querySelector('.product-detail');if(pd)pd.scrollTop=0}
  $('#productModal').classList.add('open');{const m=$('#productModal');m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');clearTimeout(m._en);m._en=setTimeout(()=>m.classList.remove('enter'),1600)}$('#productModal').setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  $('#productModal').scrollTop=0;
  /* Padrão visual HR · continuidade: a foto tocada cresce e vira a foto da peça */
  try{if(window.HREfeitos&&hrUltFoto)HREfeitos.continua(hrUltFoto,document.querySelector('#productDetailContent .g-slide img'))}catch(_){}
}
function closeProduct(){
  document.body.classList.remove('pdp-open');if(pdpIO){pdpIO.disconnect();pdpIO=null}
  $('#productModal').classList.remove('open');$('#productModal').setAttribute('aria-hidden','true');
  if(!$('#imageViewer').classList.contains('open'))document.body.style.overflow='';
}
function openViewer(images,index=0){
  viewerImages=images.filter(Boolean);if(!viewerImages.length)return;
  viewerIndex=Math.max(0,Math.min(index,viewerImages.length-1));
  const v=$('#imageViewer');let tr=v.querySelector('.v-track');
  if(!tr){tr=document.createElement('div');tr.className='v-track';v.prepend(tr)}
  tr.innerHTML=viewerImages.map(src=>`<div class="v-slide"><img class="v-img" src="${esc(src)}" alt="Foto do produto" draggable="false"></div>`).join('');
  zoom.s=1;zoom.x=0;zoom.y=0;
  v.classList.add('open');v.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  renderViewer(true);
}
function renderViewer(instant){
  const tr=$('#imageViewer .v-track');
  if(tr)tr.scrollTo({left:viewerIndex*tr.clientWidth,behavior:instant?'auto':'smooth'});
  $('#viewerCounter').textContent=`${viewerIndex+1} / ${viewerImages.length}`;
}
function closeViewer(){
  $('#imageViewer').classList.remove('open');$('#imageViewer').setAttribute('aria-hidden','true');
  document.body.style.overflow=$('#productModal').classList.contains('open')?'hidden':'';
}
/* zoom por pinça, dois toques e arrastar; deslizar para baixo fecha */
const zoom={s:1,x:0,y:0};
const curImg=()=>$('#imageViewer .v-track')?.children[viewerIndex]?.querySelector('.v-img');
const applyZoom=(anim)=>{const im=curImg();if(!im)return;im.style.transition=anim?'transform .22s ease':'none';im.style.transform=zoom.s===1&&!zoom.x&&!zoom.y?'':`translate(${zoom.x}px,${zoom.y}px) scale(${zoom.s})`;$('#imageViewer').classList.toggle('zoomed',zoom.s>1.02)};
const clampPan=()=>{const tr=$('#imageViewer .v-track');if(!tr)return;const mx=tr.clientWidth*(zoom.s-1)/2,my=tr.clientHeight*(zoom.s-1)/2;zoom.x=Math.max(-mx,Math.min(mx,zoom.x));zoom.y=Math.max(-my,Math.min(my,zoom.y))};
const resetZoom=(anim)=>{zoom.s=1;zoom.x=0;zoom.y=0;applyZoom(anim)};
{
  const v=$('#imageViewer');let p0=null,pd=0,ps=1,last=0,sx=0,sy=0,moved=false,lastTap=0;
  const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
  v.addEventListener('touchstart',e=>{
    if(!e.target.closest('.v-track'))return;
    moved=false;
    if(e.touches.length===2){pd=dist(e.touches);ps=zoom.s;p0=null}
    else if(e.touches.length===1){const t=e.touches[0];sx=t.clientX;sy=t.clientY;p0={x:t.clientX,y:t.clientY,zx:zoom.x,zy:zoom.y}}
  },{passive:true});
  v.addEventListener('touchmove',e=>{
    if(!e.target.closest('.v-track'))return;
    if(e.touches.length===2&&pd){moved=true;zoom.s=Math.max(1,Math.min(4,ps*dist(e.touches)/pd));clampPan();applyZoom(false);e.preventDefault()}
    else if(e.touches.length===1&&zoom.s>1.02&&p0){moved=true;const t=e.touches[0];zoom.x=p0.zx+(t.clientX-p0.x);zoom.y=p0.zy+(t.clientY-p0.y);clampPan();applyZoom(false);e.preventDefault()}
  },{passive:false});
  v.addEventListener('touchend',e=>{
    if(!e.target.closest('.v-track'))return;
    if(e.touches.length>0)return;
    pd=0;
    if(zoom.s<1.05&&(zoom.s!==1||zoom.x||zoom.y))resetZoom(true);
    const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy,now=Date.now();
    if(!moved&&Math.abs(dx)<10&&Math.abs(dy)<10){
      if(now-lastTap<300){lastTap=0;if(zoom.s>1.02)resetZoom(true);else{zoom.s=2.5;zoom.x=(v.clientWidth/2-t.clientX)*1.5;zoom.y=(v.clientHeight/2-t.clientY)*1.5;clampPan();applyZoom(true)}}
      else lastTap=now;
    }else if(zoom.s<=1.02&&dy>110&&Math.abs(dx)<60){closeViewer()}
  },{passive:true});
  v.addEventListener('scroll',e=>{
    const tr=e.target;if(!tr.classList||!tr.classList.contains('v-track'))return;
    const i=Math.round(tr.scrollLeft/(tr.clientWidth||1));
    if(i!==viewerIndex&&i>=0&&i<viewerImages.length){const old=curImg();viewerIndex=i;if(old){old.style.transform='';old.style.transition='none'}zoom.s=1;zoom.x=0;zoom.y=0;$('#imageViewer').classList.remove('zoomed');$('#viewerCounter').textContent=`${viewerIndex+1} / ${viewerImages.length}`}
  },true);
}
$('#closeProduct').addEventListener('click',closeProduct);
$('#productModal').addEventListener('click',e=>{if(e.target===$('#productModal'))closeProduct()});
$('#closeViewer').addEventListener('click',closeViewer);
$('#viewerPrev').addEventListener('click',()=>{viewerIndex=Math.max(0,viewerIndex-1);renderViewer()});
$('#viewerNext').addEventListener('click',()=>{viewerIndex=Math.min(viewerImages.length-1,viewerIndex+1);renderViewer()});
$('#imageViewer').addEventListener('click',e=>{if(e.target===$('#imageViewer'))closeViewer()});
$('#productDetailContent').addEventListener('click',e=>{
  if(e.target.closest('[data-back]')){closeProduct();return}
  const more=e.target.closest('.pdp-more .product');if(more){openProduct(more.dataset.id);return}
  const step=e.target.closest('[data-gallery-step]');
  if(step){setDetailMediaIndex(detailMediaIndex+Number(step.dataset.galleryStep));return;}
  const thumb=e.target.closest('[data-media-index]');
  if(thumb){setDetailMediaIndex(Number(thumb.dataset.mediaIndex));return;}
  if(e.target.matches('[data-open-image]')){
    const images=detailMedia.filter(m=>m.type==='image');
    openViewer(images.map(m=>m.src),Math.max(0,images.indexOf(detailMedia[detailMediaIndex])));return;
  }
  const p=products.find(x=>x.id===detailProductId);if(!p)return;
  const gt=e.target.closest('[data-pdp-goto]');if(gt){document.getElementById(gt.dataset.pdpGoto)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  const tb=e.target.closest('[data-pdp-tab]');if(tb){fillTab(p,tb.dataset.pdpTab);return}
  if(e.target.closest('[data-pdp-rate]')){closeProduct();revFormView();return}
  if(e.target.closest('[data-pdp-guide]')){const g=settings.sizeGuide;const u=/^https:\/\//i.test(g||'')?g:`https://wa.me/${waNumber()}?text=${encodeURIComponent('Olá! Pode me passar a tabela de medidas de '+(p.name||'esta peça')+'?')}`;window.open(u,'_blank','noopener');return}
  const sz=e.target.closest('.pdp-size');
  if(sz){if(sz.classList.contains('off')){aviseMe(p,{size:sz.dataset.size,color:sel.color});return}sel.size=sel.size===sz.dataset.size?'':sz.dataset.size;sel.qty=1;clearNeed();refreshPdp(p);return}
  const sw=e.target.closest('.pdp-sw');
  if(sw){if(sw.classList.contains('off')){aviseMe(p,{size:sel.size,color:sw.dataset.color});return}sel.color=sel.color===sw.dataset.color?'':sw.dataset.color;sel.qty=1;clearNeed();applyColorMedia(p,sel.color);refreshPdp(p);return}
  const q=e.target.closest('[data-pdp-qty]');
  if(q){const av=availNow(p),max=Number.isFinite(av)?Math.max(1,av):20;sel.qty=Math.max(1,Math.min(max,sel.qty+Number(q.dataset.pdpQty)));refreshPdp(p);return}
  if(e.target.closest('[data-pdp-share]')){shareProduct(p);return}
  if(e.target.closest('[data-avise]')){aviseMe(p);return}
  const add=e.target.closest('[data-pdp-add]'),buy=e.target.closest('[data-pdp-buy]'),wa=e.target.closest('[data-pdp-wa]');
  if(!(add||buy||wa))return;
  if(!validatePick(p))return;
  if(wa){
    const msg=`Olá! Quero comprar esta peça da ${C.name}:\n${p.name}${sel.size?'\nTamanho: '+sel.size:''}${sel.color?'\nCor: '+sel.color:''}\nQuantidade: ${sel.qty}\nValor: ${money(price(p))}${temVista(p)?` (ou ${money(vistaDe(p,price(p)))} à vista)`:''}\nLink: ${C.urls.loja}#p=${p.id}`;
    window.open(`https://wa.me/${waNumber()}?text=${encodeURIComponent(msg)}`,'_blank','noopener');return;
  }
  const inBag=usedVar(p.id,sel.size,sel.color)>0&&stockFor(p,sel.size,sel.color)>0;
  if(!addToBag(p)){if(buy&&inBag){closeProduct();openCart()}return}
  if(buy){closeProduct();openCart();return}
  const t=add.textContent;add.textContent='Adicionada ✓';add.disabled=true;setTimeout(()=>{add.textContent=t;add.disabled=stockOf(p)<=0},1600);
});
// Galeria: o trilho .g-track desliza com o dedo (scroll-snap); aqui só sincronizamos contador e miniaturas.
$('#productDetailContent').addEventListener('scroll',e=>{
  const tr=e.target;if(!tr.classList||!tr.classList.contains('g-track'))return;
  const i=Math.round(tr.scrollLeft/(tr.clientWidth||1));
  if(i!==detailMediaIndex&&i>=0&&i<detailMedia.length){detailMediaIndex=i;syncDetailUi()}
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){if($('#imageViewer').classList.contains('open'))closeViewer();else if($('#productModal').classList.contains('open'))closeProduct()}
  if($('#imageViewer').classList.contains('open')&&e.key==='ArrowRight')$('#viewerNext').click();
  if($('#imageViewer').classList.contains('open')&&e.key==='ArrowLeft')$('#viewerPrev').click();
});

function cartRender(){
  try{payInfo()}catch(_){}
  {const n=cart.reduce((a,x)=>a+x.qty,0);const mudou=String(n)!==$('#cartCount').textContent;$('#cartCount').textContent=n;if(mudou&&n&&window.HREfeitos)HREfeitos.destaca($('#cartCount').closest('button')||$('#cartCount'));const b=$('#mobileCartCount');if(b){b.textContent=n;b.hidden=!n}}
  $('#cartItems').innerHTML=cart.map(x=>`<div class="cart-row"><img src="${esc(x.image||'./icon-192.png')}" alt=""><div><b>${esc(x.name)}</b>${x.size||x.color?`<small>${esc([x.size,x.color].filter(Boolean).join(' · '))}</small>`:''}<small>${money(x.price)} cada</small><div class="qty"><button type="button" aria-label="Diminuir quantidade" data-qty="${esc(x.key)}" data-delta="-1">−</button><span aria-live="polite">${x.qty}</span><button type="button" aria-label="Aumentar quantidade" data-qty="${esc(x.key)}" data-delta="1">+</button></div></div><b>${money(x.price*x.qty)}</b></div>`).join('')||'<p class="note">Sua sacola está vazia.</p>';
  const tot=cart.reduce((n,x)=>n+x.price*x.qty,0);
  if(window.HREfeitos)HREfeitos.rola($('#cartTotal'),tot,{formato:money});else $('#cartTotal').textContent=money(tot);   /* números rolando */
  {const tv=cart.reduce((n,x)=>n+vistaItem(x)*x.qty,0);$('#cartAvista').textContent=temVistaCart()&&tot>0&&tv<tot?`ou ${money(tv)} à vista`:'';}
}
function openCart(){lastFocus=document.activeElement;$('#cartModal').classList.add('open');try{window.HREfeitos&&HREfeitos.arremesso($('#cartModal').firstElementChild,closeCart,{alca:'.cart-top'})}catch(_){}try{window.HREfeitos&&HREfeitos.abrir($('#cartModal').firstElementChild)}catch(_){}$('#closeCart').focus()}
function closeCart(){$('#cartModal').classList.remove('open');if(lastFocus&&lastFocus.focus)lastFocus.focus()}

$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b){category=b.dataset.category;renderFilters();render()}});
{let _st;$('#search').addEventListener('input',()=>{clearTimeout(_st);_st=setTimeout(render,160)})}
$('#products').addEventListener('click',e=>{const t=e.target.closest('[data-cat-tile]');if(!t)return;e.stopPropagation();category=t.dataset.catTile;renderFilters();render();const f=$('#filters');(f||$('#products')).scrollIntoView({behavior:'smooth',block:'start'})},true);
$('#products').addEventListener('change',e=>{if(e.target.classList.contains('opt'))e.target.classList.remove('need')});
function quickAdd(id){
  const p=products.find(x=>x.id===id);if(!p)return;
  if(sizesOf(p).length||colorsOf(p).length){openProduct(id);return}
  const avail=stockOf(p)-usedVar(p.id,'','');
  if(!(avail>0)){openProduct(id);return}
  const key=[p.id,'',''].join('|'),item=cart.find(x=>x.key===key);
  if(item)item.qty+=1;else cart.push({key,id:p.id,name:p.name,image:imgFor(p,''),price:price(p),vista:(+p.precoVista>0?vistaDe(p,price(p)):0),qty:1,size:'',color:''});
  cartRender();openCart();
}
$('#products').addEventListener('click',e=>{const q=e.target.closest('[data-quick]');const c=e.target.closest('.product');const fv=e.target.closest('[data-fav]');if(fv&&c){e.stopPropagation();const a=favGet(),i=a.indexOf(c.dataset.id);if(i<0)a.push(c.dataset.id);else a.splice(i,1);favSet(a);const on=i<0;fv.classList.toggle('on',on);fv.setAttribute('aria-pressed',on);fv.setAttribute('aria-label',on?'Remover dos favoritos':'Favoritar');return}if(q){e.stopPropagation();if(c)quickAdd(c.dataset.id);return}if(c)openProduct(c.dataset.id)});
// Destaques e Novidades (no topo da loja) abrem a peça igual à vitrine
$('#homeRails')?.addEventListener('click',e=>{const c=e.target.closest('.product');if(!c)return;const fv=e.target.closest('[data-fav]');if(fv){e.stopPropagation();const a=favGet(),i=a.indexOf(c.dataset.id);if(i<0)a.push(c.dataset.id);else a.splice(i,1);favSet(a);const on=i<0;fv.classList.toggle('on',on);fv.setAttribute('aria-pressed',on);return}const q=e.target.closest('[data-quick]');if(q){e.stopPropagation();quickAdd(c.dataset.id);return}openProduct(c.dataset.id)});
$('#homeRails')?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.product');if(c){e.preventDefault();openProduct(c.dataset.id)}}});
$('#products').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const c=e.target.closest('.product');if(c){e.preventDefault();openProduct(c.dataset.id)}}});
$('#openCart').onclick=openCart;$('#closeCart').onclick=closeCart;
$('#mobileCart')?.addEventListener('click',openCart);
$('#clearSearch')?.addEventListener('click',()=>{$('#search').value='';render();$('#search').focus()});
$('#mobileWhats')?.addEventListener('click',e=>{e.currentTarget.href=`https://wa.me/${waNumber()}`});
$('#cartModal').addEventListener('click',e=>{if(e.target.id==='cartModal')closeCart()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#cartModal').classList.contains('open'))closeCart()});
$('#cartItems').addEventListener('click',e=>{
  const b=e.target.closest('[data-qty]');if(!b)return;
  const x=cart.find(i=>i.key===b.dataset.qty);if(!x)return;
  const d=Number(b.dataset.delta);
  if(d>0&&usedVar(x.id,x.size,x.color)>=stockFor(products.find(p=>p.id===x.id),x.size,x.color))return;
  x.qty+=d;if(x.qty<=0)cart=cart.filter(i=>i!==x);cartRender();
});

let hlDone=false;function highlight(){if(hlDone)return;const m=location.hash.match(/^#p=([\w-]+)/);if(!m)return;const el=document.querySelector(`.product[data-id="${m[1]}"]`);if(el){hlDone=true;el.classList.add('hl');el.scrollIntoView({block:'center'});openProduct(m[1])}}
const newCode=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=crypto.getRandomValues(new Uint8Array(7));return Array.from(r,x=>a[x%a.length]).join('')};
/* forma de pagamento: só o que a loja aceita, lembra a última escolha e mostra o valor à vista */
function payUi(){
  let on={Pix:settings.payPix!==false,'Cartão':!!(settings.payCredit||settings.payDebit),Dinheiro:!!settings.payCash};
  if(!on['Cartão']&&!on.Dinheiro)on={Pix:true,'Cartão':true,Dinheiro:true};/* loja ainda não marcou as formas no painel: mostra todas */
  document.querySelectorAll('input[name=payMethod]').forEach(r=>{r.closest('label').hidden=!on[r.value];if(!on[r.value])r.checked=false});
  let last='';try{last=localStorage.getItem('bc-pay')||''}catch(e){}
  if(!document.querySelector('input[name=payMethod]:checked')&&on[last]){const r=document.querySelector(`input[name=payMethod][value="${last}"]`);if(r)r.checked=true}
  payInfo();
}
function payInfo(){
  const el=$('#payInfo');if(!el)return;const v=(document.querySelector('input[name=payMethod]:checked')||{}).value||'';
  const vista=cart.reduce((n,x)=>n+vistaItem(x)*x.qty,0),cheio=cart.reduce((n,x)=>n+x.price*x.qty,0);
  let t='';
  if((v==='Pix'||v==='Dinheiro')&&temVistaCart()&&vista<cheio)t=`Pagando no ${v==='Pix'?'Pix':'dinheiro'}: <b>${money(vista)}</b> (você economiza ${money(cheio-vista)})`;
  if(v==='Pix'&&settings.pix)t+=(t?'<br>':'')+'A chave Pix aparece depois de enviar o pedido.';
  el.innerHTML=t;el.hidden=!t;
}
document.addEventListener('change',e=>{if(e.target.name==='payMethod'){try{localStorage.setItem('bc-pay',e.target.value)}catch(_){}payInfo()}});
$('#checkout').addEventListener('invalid',e=>{try{window.HREfeitos&&HREfeitos.sacode(e.target.closest('label')||e.target)}catch(_){}},true);
$('#checkout').addEventListener('submit',async e=>{
  e.preventDefault();
  const st=$('#checkoutStatus'),btn=e.target.querySelector('button[type=submit]');
  if(btn.disabled)return;
  if(!cart.length){st.textContent='Adicione produtos antes de finalizar.';return}
  const customer={name:$('#customerName').value.trim(),phone:$('#customerPhone').value.trim(),address:$('#customerAddress').value.trim()};
  const pay=(document.querySelector('input[name=payMethod]:checked')||{}).value||'';
  if(!pay){st.textContent='Escolha a forma de pagamento.';return}
  const items=cart.map(x=>({productId:x.id,name:x.name,qty:x.qty,price:x.price,size:x.size,color:x.color}));
  const total=Math.round(items.reduce((n,x)=>n+x.qty*x.price,0)*100)/100,createdAt=new Date().toISOString(),code=newCode();
  btn.disabled=true;
  try{
    st.textContent='Registrando seu pedido e separando as peças…';
    await addDoc(collection(db,'orders'),{customer,items,total,payment:pay,status:'Recebido',createdAt,source:'site',code});
    const lines=items.map(x=>`${x.qty}x ${x.name}${x.size?' · '+x.size:''}${x.color?' · '+x.color:''} — ${money(x.price*x.qty)}`).join('\n');
    const msg=`Olá! Quero confirmar este pedido na ${C.name}.\nPedido: ${code}\n${lines}\nTotal: ${money(total)}${temVistaCart()?`\nÀ vista: ${money(cart.reduce((n,x)=>n+vistaItem(x)*x.qty,0))}`:''}\nNome: ${customer.name}\nContato: ${customer.phone}\nPagamento: ${pay}\nEntrega/retirada: ${customer.address||'A combinar'}${settings.shippingDeadline?'\nPrazo informado: '+settings.shippingDeadline:''}${settings.paymentNote?'\nPagamento: '+settings.paymentNote:''}`;
    const url=`https://wa.me/${waNumber()}?text=${encodeURIComponent(msg)}`;
    cart=[];cartRender();st.textContent='';
    const ok=document.createElement('strong');ok.textContent=`Pedido ${code} registrado! `;
    try{window.HREfeitos&&HREfeitos.vitoria(`Pedido ${code} registrado!`,{sub:'Agora é só enviar pelo WhatsApp',confete:true,tempo:2200})}catch(_){}
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';a.textContent='Toque aqui para enviar os detalhes pelo WhatsApp';
    a.style.cssText='display:block;margin-top:10px;padding:14px;border-radius:12px;background:#25d366;color:#04361b;font-weight:800;text-align:center;text-decoration:none';
    st.append(ok,a);
    if(pay==='Pix'&&settings.pix){const b=document.createElement('button');b.type='button';b.textContent='Copiar chave Pix: '+settings.pix;b.style.cssText='display:block;width:100%;margin-top:8px;padding:14px;border-radius:12px;border:1.5px solid #151515;background:#fff;color:#151515;font-weight:800';b.onclick=async()=>{try{await navigator.clipboard.writeText(settings.pix);if(window.HREfeitos)HREfeitos.confirma(b,'Chave Pix copiada',2200);else b.textContent='Chave Pix copiada ✓'}catch(_){prompt('Copie a chave Pix:',settings.pix)}};st.append(b)}
  }catch(err){console.error(err);st.textContent='Não foi possível registrar o pedido. Tente novamente.'}
  finally{btn.disabled=false}
});

function applyBrand(){
  document.querySelectorAll('[data-c]').forEach(el=>{const v=C[el.dataset.c];if(v!=null)el.textContent=v});
  const t=C.theme||{},r=document.documentElement.style;
  if(t.rose)r.setProperty('--rose',t.rose);if(t.roseDark)r.setProperty('--rose-dark',t.roseDark);if(t.vinho)r.setProperty('--vinho',t.vinho);if(t.gold)r.setProperty('--gold',t.gold);
  const full=`${C.name} | ${C.description}`;document.title=full;
  document.querySelector('#heroArt').setAttribute('aria-label',`${C.name}, ${C.slogan}`);
  $('#perks').prepend(...C.perks.map(x=>{const li=document.createElement('li');li.textContent=x;return li}));
  $('#storeContact').textContent=C.defaults.address||'';$('#storeHours').textContent=C.defaults.hours||'';
  setInsta(C.defaults.instagram);
}
const setInsta=u=>{if(/^https:\/\//i.test(u||'')){const a=$('#instagramLink');a.href=u;a.hidden=false;const h=u.replace(/\/+$/,'').split('/').pop();a.textContent=h?`@${h} no Instagram`:'Instagram'}};
function applyWa(){['#heroWa','#footWa','#floatWa','#lhWa'].forEach(id=>{const a=$(id);a.href=`https://wa.me/${waNumber()}`;a.hidden=false})}
function aberta(){const h=(typeof settings==='object'&&settings&&settings.hours)||'';document.querySelectorAll('.js-open').forEach(e=>{e.textContent=h?'Atendimento: '+h:'';e.hidden=!h})}
applyBrand();applyWa();aberta();setInterval(aberta,60000);
/* Vitrine: lê a cópia em /api/vitrine (quase não gasta o banco). Sem ela, lê direto do banco, como antes. */
const VIT='/api/vitrine',VITK='vitrine-1';let vitEm=0,vitTag='',vitDireto=false,vitIndo=null;
function poeVitrine(l){products=l.filter(p=>p.active!==false).sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));renderFilters();render();highlight()}
const vitPega=async de=>{throw new Error('demonstração');const r=await fetch(VIT+(de?'?de='+de:''),{signal:AbortSignal.timeout?.(9000)});if(!r.ok||!/json/.test(r.headers.get('content-type')||''))throw new Error('vitrine '+r.status);return{tag:r.headers.get('etag')||'',idade:+r.headers.get('x-idade')||0,j:await r.json()}};
const buscaVitrine=()=>vitIndo||(vitIndo=(async()=>{const{tag,idade,j}=await vitPega();if(!Array.isArray(j.produtos))throw new Error('vitrine vazia');vitEm=Date.now();if(tag&&tag===vitTag)return idade;vitTag=tag;poeVitrine(j.produtos);try{localStorage.setItem(VITK,JSON.stringify({em:vitEm,tag,p:j.produtos}))}catch(_){}return idade})().finally(()=>{vitIndo=null}));
function vitrineDireta(temAlgo){if(vitDireto)return;vitDireto=true;onSnapshot(collection(db,'products'),snap=>poeVitrine(snap.docs.map(d=>({id:d.id,...d.data()}))),err=>{if(!temAlgo)$('#products').innerHTML='<div class="empty">Não foi possível carregar a vitrine. Tente novamente mais tarde.</div>';console.error(err)})}
const vitConfere=()=>{if(!vitDireto&&!document.hidden&&Date.now()-vitEm>60e3)buscaVitrine().catch(()=>{})};
(async()=>{
  return vitrineDireta();
  let tem=false;try{const g=JSON.parse(localStorage.getItem(VITK));if(g&&Array.isArray(g.p)&&Date.now()-g.em<864e5){tem=true;vitTag=g.tag;poeVitrine(g.p)}}catch(_){}   // abre na hora com a última visita e corrige em seguida
  try{if(await buscaVitrine()>60)setTimeout(()=>buscaVitrine().catch(()=>{}),3500)}catch(e){console.warn(e.message);vitrineDireta(tem)}
  document.addEventListener('visibilitychange',vitConfere);setInterval(vitConfere,120e3);$('#openCart')?.addEventListener('click',vitConfere);
})();
getDoc(doc(db,'settings','store')).then(s=>{
  if(s.exists())settings=s.data();
  ocultaEsg=settings.ocultarEsgotadas===true;try{localStorage.setItem('bc-oculta-esg',ocultaEsg?'1':'0')}catch(_){}
  const https=u=>/^https:\/\//i.test(u||'');
  payUi();
  if(settings.address)$('#storeContact').textContent=settings.address;
  try{window.BC_LEGAL={razaoSocial:settings.razaoSocial||'',documento:settings.documento||''};window.dispatchEvent(new Event('bc-legal'))}catch(_){}
  if(https(settings.instagram))setInsta(settings.instagram);
  if(settings.hours)$('#storeHours').textContent=settings.hours;
  aberta();campBan();
  try{window.hrNatal&&window.hrNatal.aplica(settings.natal===true,{logo:'./icon-192.png',nome:'Armazém da Grife',cor:'#8a8a8a',onde:'site',neve:true})}catch(_){}
  applyWa();
  if(https(settings.promoGroup)){$('#promoLink').href=settings.promoGroup;$('#promoLi').hidden=false}
  if(/^(https:\/\/|data:image\/)/i.test(settings.heroImage||'')){const art=$('#heroArt');art.style.backgroundImage=`url(${JSON.stringify(settings.heroImage)})`;art.classList.add('photo')}
  renderFilters();render();cartRender();
}).catch(console.error);


/* ===== Avaliações da loja: nota no topo + pedido de avaliação ao sair ===== */
const REV_KEY='le_review_state';
const revGet=()=>{try{return JSON.parse(localStorage.getItem(REV_KEY)||'{}')}catch(e){return{}}};
const revSet=o=>{try{localStorage.setItem(REV_KEY,JSON.stringify({...revGet(),...o}))}catch(e){}};
let revDist=[0,0,0,0,0,0],revList=[],revN=0,revAvg=0,revShown=false,revWasHidden=false,revFocus=null,revPick=0;
const revT0=Date.now();
const starsHtml=a=>`<span class="stars" style="--p:${Math.max(0,Math.min(100,a/5*100)).toFixed(0)}%" aria-hidden="true">★★★★★</span>`;
const fmtAvg=a=>a.toFixed(1).replace('.',',');

const revBar=document.createElement('div');
revBar.className='rating-bar';revBar.hidden=true;
const hdr=document.querySelector('.store-header');
if(hdr)hdr.insertAdjacentElement('afterend',revBar);
/* Topo: "Vestindo o homem moderno" primeiro, depois a barra preta com a marca e a pesquisa (rola junto, não fica presa) */
{const hero=document.querySelector('.lhero');if(hero&&hdr&&!document.querySelector('.topo-preto')){const t=document.createElement('div');t.className='topo-preto';hdr.before(t);t.append(hero)}}

const revBg=document.createElement('div');
revBg.className='rv-bg';revBg.id='rvModal';revBg.setAttribute('aria-hidden','true');
revBg.innerHTML='<div class="rv-box" role="dialog" aria-modal="true" aria-labelledby="rvTitle"><button type="button" class="rv-close" id="rvClose" aria-label="Fechar">×</button><div id="rvBody"></div></div>';
document.body.appendChild(revBg);

function renderRevBar(){
  if(revN>0){
    revBar.innerHTML=`<button type="button" class="rating-btn" id="rvOpenList" aria-label="Nota ${fmtAvg(revAvg)} de 5, ${revN} ${revN===1?'avaliação':'avaliações'}. Ver avaliações">${starsHtml(revAvg)}<b>${fmtAvg(revAvg)}</b><span>${revN} ${revN===1?'avaliação':'avaliações'}</span></button><button type="button" class="rating-link" id="rvOpenForm">Avaliar a loja</button>`;
  }else{
    revBar.innerHTML='<button type="button" class="rating-link" id="rvOpenForm">Seja o primeiro a avaliar a loja</button>';
  }
  revBar.hidden=false;
}
async function loadRatings(agora){
  try{
    const lidas=await(agora===true?Promise.reject():vitPega('avaliacoes')).then(x=>x.j.avaliacoes).catch(()=>null)||(await getDocs(query(collection(db,'reviews'),where('approved','==',true),limit(300)))).docs.map(d=>d.data());
    const all=lidas.filter(r=>r&&Number(r.stars)>=1);
    revN=all.length;revAvg=revN?all.reduce((a,r)=>a+Number(r.stars),0)/revN:0;revDist=[0,0,0,0,0,0];all.forEach(r=>{const s=Math.max(1,Math.min(5,Math.round(Number(r.stars))));revDist[s]++});
    renderRevBar();
    revList=all.filter(r=>r.comment||r.photo).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    renderClientPhotos();
  }catch(e){/* sem permissão ou sem internet: a faixa simplesmente não aparece */}
}
const thumb=u=>String(u||'').replace('/upload/','/upload/c_fill,w_480,h_480,q_auto,f_auto/');
function renderClientPhotos(){
  let sec=document.getElementById('clientPhotos');
  const ph=revList.filter(r=>r.photo).slice(0,12);
  if(!ph.length){if(sec)sec.remove();return}
  if(!sec){sec=document.createElement('section');sec.id='clientPhotos';sec.className='client-photos';const f=document.querySelector('footer');if(!f)return;f.parentNode.insertBefore(sec,f)}
  sec.innerHTML=`<h2>Clientes Armazém da Grife</h2><p>Fotos reais de quem já comprou.</p><div class="cp-rail">${ph.map(r=>`<figure><img loading="lazy" src="${esc(thumb(r.photo))}" alt="Cliente usando peça da loja"><figcaption>${starsHtml(Number(r.stars)||0)}<span>${esc(r.name||'Cliente')}</span></figcaption></figure>`).join('')}</div><button type="button" class="rating-link" id="cpSend">Envie sua foto usando a peça</button>`;
}
document.addEventListener('click',e=>{if(e.target.closest('#cpSend'))revFormView()});

function revOpen(html){
  revFocus=document.activeElement;
  $('#rvBody').innerHTML=html;
  revBg.classList.add('open');revBg.setAttribute('aria-hidden','false');
  const f=revBg.querySelector('button.rv-star,#rvClose');if(f)f.focus();
}
function revClose(snooze){
  revBg.classList.remove('open');revBg.setAttribute('aria-hidden','true');
  if(snooze)revSet({snooze:Date.now()+7*864e5});
  if(revFocus&&revFocus.focus)revFocus.focus();
}
let revFile=null,revPrevUrl='';
function revFormView(){
  revPick=0;revFile=null;
  revOpen(`<h3 id="rvTitle">Gostou da Armazém da Grife?</h3><p class="rv-sub">Sua avaliação ajuda outros clientes a confiar na loja.</p>
  <div class="rv-stars" role="radiogroup" aria-label="Sua nota">${[1,2,3,4,5].map(n=>`<button type="button" class="rv-star" role="radio" aria-checked="false" data-n="${n}" aria-label="${n} ${n===1?'estrela':'estrelas'}">★</button>`).join('')}</div>
  <label class="rv-f">Seu nome (opcional)<input id="rvName" maxlength="40" autocomplete="given-name"></label>
  <label class="rv-f">Comentário (opcional)<textarea id="rvText" rows="3" maxlength="300" placeholder="Conte como foi sua experiência"></textarea></label>
  <div class="rv-photo"><input type="file" id="rvPhoto" class="rv-vh" accept="image/*"><label for="rvPhoto" class="rv-photo-btn">Adicionar foto usando a peça (opcional)</label><div id="rvPrev"></div>
  <label class="rv-check" id="rvConsentWrap" hidden><input type="checkbox" id="rvConsent"><span>Autorizo a loja a mostrar minha foto neste site. Posso pedir a remoção pelo WhatsApp.</span></label></div>
  <button type="button" class="rv-send" id="rvSend" disabled>Enviar avaliação</button>
  <button type="button" class="rv-later" id="rvLater">Agora não</button>
  <p class="rv-msg" id="rvMsg" role="status"></p>`);
}
function revListView(){
  const items=revList.slice(0,10).map(r=>`<li><div>${starsHtml(Number(r.stars)||0)} <b>${esc(r.name||'Cliente')}</b></div>${r.photo?`<img class="rv-ph" loading="lazy" src="${esc(thumb(r.photo))}" alt="Cliente usando peça da loja">`:''}${r.comment?`<p>${esc(r.comment)}</p>`:''}</li>`).join('');
  revOpen(`<h3 id="rvTitle">Avaliações das clientes</h3><div class="rv-sum">${starsHtml(revAvg)} <b>${fmtAvg(revAvg)}</b> de 5 · ${revN} ${revN===1?'avaliação':'avaliações'}</div>${items?`<ul class="rv-list">${items}</ul>`:'<p class="rv-sub">Ainda não há comentários.</p>'}<button type="button" class="rv-send" id="rvOpenForm2">Avaliar a loja</button>`);
}
async function revResize(file){
  const bmp=await createImageBitmap(file);
  const k=Math.min(1,1200/Math.max(bmp.width,bmp.height));
  const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*k);cv.height=Math.round(bmp.height*k);
  cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
  return await new Promise(res=>cv.toBlob(res,'image/jpeg',.85));
}
async function revUpload(blob){
  const cl=C.cloudinary,fd=new FormData();
  fd.append('file',blob,'foto.jpg');fd.append('upload_preset',cl.uploadPreset);
  const r=await fetch(`https://api.cloudinary.com/v1_1/${cl.cloudName}/image/upload`,{method:'POST',body:fd});
  if(!r.ok)throw new Error('upload');
  const j=await r.json();return j.secure_url;
}
async function revSubmit(){
  const btn=$('#rvSend'),msg=$('#rvMsg');
  if(!revPick)return;
  if(revFile&&!$('#rvConsent').checked){msg.textContent='Marque a autorização para enviar a foto.';return}
  btn.disabled=true;msg.textContent=revFile?'Enviando foto...':'Enviando...';
  try{
    const photo=revFile?await revUpload(revFile):'';
    await addDoc(collection(db,'reviews'),{stars:revPick,name:($('#rvName').value||'').trim().slice(0,40),comment:($('#rvText').value||'').trim().slice(0,300),photo,approved:!photo,createdAt:serverTimestamp()});
    revSet({done:true});
    $('#rvBody').innerHTML=`<h3 id="rvTitle">Obrigado pela avaliação!</h3><p class="rv-sub">${photo?'Sua foto será publicada assim que a loja aprovar.':'Ela ajuda muito a nossa loja. Volte sempre.'}</p><button type="button" class="rv-send" id="rvOk">Fechar</button>`;
    loadRatings(true);
  }catch(e){
    msg.textContent='Não foi possível enviar agora. Tente de novo em instantes.';btn.disabled=false;
  }
}
revBg.addEventListener('change',async e=>{
  if(e.target.id!=='rvPhoto')return;
  const f=e.target.files&&e.target.files[0],msg=$('#rvMsg');
  if(!f)return;
  if(!/^image\//.test(f.type)||f.size>25*1024*1024){msg.textContent='Escolha uma foto (até 25 MB).';e.target.value='';return}
  try{
    revFile=await revResize(f);
    if(revPrevUrl)URL.revokeObjectURL(revPrevUrl);
    revPrevUrl=URL.createObjectURL(revFile);
    $('#rvPrev').innerHTML=`<img class="rv-prev" src="${revPrevUrl}" alt="Prévia da sua foto">`;
    $('#rvConsentWrap').hidden=false;msg.textContent='';
  }catch(err){revFile=null;msg.textContent='Não consegui ler essa foto. Tente outra.'}
});
revBar.addEventListener('click',e=>{
  if(e.target.closest('#rvOpenList'))revListView();
  else if(e.target.closest('#rvOpenForm'))revFormView();
});
revBg.addEventListener('click',e=>{
  const t=e.target;
  if(t===revBg||t.closest('#rvClose')||t.closest('#rvOk'))return revClose(false);
  if(t.closest('#rvLater'))return revClose(true);
  if(t.closest('#rvOpenForm2'))return revFormView();
  if(t.closest('#rvSend'))return revSubmit();
  const st=t.closest('.rv-star');
  if(st){
    revPick=Number(st.dataset.n);
    revBg.querySelectorAll('.rv-star').forEach(b=>{const on=Number(b.dataset.n)<=revPick;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(Number(b.dataset.n)===revPick))});
    $('#rvSend').disabled=false;
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&revBg.classList.contains('open'))revClose(false)});

/* Quando pedir: cliente que já ficou um tempo e está saindo (mouse sobe para fora da página)
   ou voltando de outro app (ex.: depois de enviar o pedido pelo WhatsApp). Só 1 vez por visita. */
function revCanAsk(){
  const s=revGet();
  if(s.done||revShown||revBg.classList.contains('open'))return false;
  if(s.snooze&&Date.now()<s.snooze)return false;
  return Date.now()-revT0>=30000;
}
document.addEventListener('mouseout',e=>{
  if(!e.relatedTarget&&e.clientY<=0&&!$('#cartModal').classList.contains('open')&&revCanAsk()){revShown=true;revFormView()}
});
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='hidden')revWasHidden=true;
  else if(revWasHidden){revWasHidden=false;if(revCanAsk()){revShown=true;revFormView()}}
});
loadRatings();


/* ===== Convite para instalar o app (tela inicial) ===== */
(function(){
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  if(standalone)return;
  const KEY='le_install_snooze',snoozed=()=>{try{return Date.now()<Number(localStorage.getItem(KEY)||0)}catch(e){return false}};
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/crios|fxios/i.test(navigator.userAgent);
  let deferred=null;
  const box=document.createElement('div');box.className='inst-bar';box.hidden=true;box.setAttribute('role','region');box.setAttribute('aria-label','Instalar o app');
  document.body.appendChild(box);
  const hide=()=>{box.hidden=true;try{localStorage.setItem(KEY,String(Date.now()+14*864e5))}catch(e){}};
  const show=()=>{
    if(snoozed()||!box.hidden||(document.querySelector('.rv-bg.open')))return;
    box.innerHTML=deferred
      ?'<span>Instale o app da Armazém da Grife e acompanhe as novidades.</span><button type="button" id="instGo">Instalar</button><button type="button" id="instNo" aria-label="Fechar">×</button>'
      :'<span>No iPhone: toque em Compartilhar e depois em “Adicionar à Tela de Início”.</span><button type="button" id="instNo" aria-label="Fechar">×</button>';
    box.hidden=false;
  };
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;setTimeout(show,20000)});
  if(ios)setTimeout(show,25000);
  box.addEventListener('click',async e=>{
    if(e.target.closest('#instNo'))return hide();
    if(e.target.closest('#instGo')&&deferred){deferred.prompt();try{await deferred.userChoice}catch(err){}deferred=null;hide()}
  });
  window.addEventListener('appinstalled',()=>{box.hidden=true});
})();


/* ===== Cadastro de entrada (uma vez) + parabéns de aniversário ===== */
(()=>{
  const KC='le_cadastro',KB='le_niver_dia';
  const ld=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
  const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const hoje=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
  const isB=n=>/^\d{4}-\d{2}-\d{2}$/.test(n||'')&&n.slice(5)===hoje().slice(5);
  const bg=document.createElement('div');bg.className='cad-bg';bg.id='cadModal';bg.hidden=true;
  document.body.appendChild(bg);
  const show=h=>{bg.innerHTML=h;bg.hidden=false;document.body.style.overflow='hidden'};
  const hide=()=>{bg.hidden=true;bg.innerHTML='';document.body.style.overflow=''};

  /* grava no Firestore (coleção "clientes"); se falhar, tenta de novo na próxima visita */
  async function enviar(me){
    try{
      if(!me.consentimentoEm)return false; /* cadastro antigo sem data do aceite: não envia */
      await addDoc(collection(db,'clientes'),{nome:me.nome,telefone:me.telefone,nascimento:me.nascimento,mmdd:me.nascimento.slice(5),endereco:me.endereco||'',consentimento:true,consentimentoEm:me.consentimentoEm,politicaVersao:me.politicaVersao||(window.BC_POLITICA_VERSAO||'2026-12-15'),createdAt:new Date().toISOString(),origem:'site'});
      me.enviado=true;sv(KC,me);return true;
    }catch(err){console.error(err);return false}
  }
  function prefill(me){
    const s=(id,v)=>{const el=document.getElementById(id);if(el&&v&&!el.value)el.value=v};
    s('customerName',me.nome);s('customerPhone',me.telefone);s('customerAddress',me.endereco);
  }

  function gate(){
    show(`<div class="cad-box" role="dialog" aria-modal="true" aria-labelledby="cadT"><div class="cad-crown" aria-hidden="true">◆</div><h2 id="cadT">Bem-vindo à ${esc(C.name)}</h2><p class="cad-sub">Conte um pouco sobre você para um atendimento mais especial. Você responde só uma vez.</p>
    <form id="cadForm"><label>Seu nome<input id="cadNome" required maxlength="80" autocomplete="name"></label>
    <label>WhatsApp para contato<input id="cadTel" required type="tel" inputmode="tel" minlength="8" maxlength="30" autocomplete="tel" placeholder="DDD + número"></label>
    <label>Data de nascimento <small>(para a oferta de aniversário)</small><input id="cadNasc" required type="date" min="1900-01-01" max="${hoje()}" autocomplete="bday"></label>
    <label>Endereço ou forma de retirada (opcional)<textarea id="cadEnd" rows="2" maxlength="300" autocomplete="street-address" placeholder="Informe endereço ou retirada na loja"></textarea></label>
    <label class="cad-ck"><input type="checkbox" id="cadOk" required><span>Li e aceito a <a href="./privacidade.html#privacidade" target="_blank">política de privacidade</a>. A loja usa meus dados para me atender e me mandar uma oferta no meu aniversário. Posso pedir para apagar quando quiser.</span></label>
    <button type="submit" class="cad-go">Entrar na loja</button><button type="button" class="cad-pula" id="cadPula">Agora não, só quero olhar</button><p class="cad-st" id="cadSt" role="status"></p></form></div>`);
    const f=document.getElementById('cadForm'),st=document.getElementById('cadSt');
    document.getElementById('cadPula').onclick=()=>{try{sessionStorage.setItem('le_cad_pulou','1')}catch(e){}hide()};
    f.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!f.cadOk.checked){st.textContent='Marque que aceita a política de privacidade.';return}
      const me={nome:f.cadNome.value.trim(),telefone:f.cadTel.value.trim(),nascimento:f.cadNasc.value,endereco:f.cadEnd.value.trim(),consentimentoEm:new Date().toISOString(),politicaVersao:(window.BC_POLITICA_VERSAO||'2026-12-15')};
      const dig=me.telefone.replace(/\D/g,'');
      if(me.nome.length<2){st.textContent='Informe seu nome.';return}
      if(dig.length<10||dig.length>13){st.textContent='Confira o WhatsApp com DDD.';return}
      if(!/^\d{4}-\d{2}-\d{2}$/.test(me.nascimento)||me.nascimento>hoje()||me.nascimento<'1900-01-01'){st.textContent='Confira a data de nascimento.';return}
      const btn=f.querySelector('.cad-go');btn.disabled=true;st.textContent='Salvando...';
      me.enviado=false;sv(KC,me);
      await enviar(me); /* se falhar, segue e tenta de novo depois */
      prefill(me);hide();parabens(me);
    });
  }

  const ofTxt=o=>({desc:`${Number(o.valor)||0}% de desconto em qualquer peça`,frete:'Frete grátis na sua compra',brinde:'Um brinde especial na sua compra'}[o.tipo]||'');
  async function parabens(me){
    if(!isB(me.nascimento)||ld(KB)===hoje())return;
    sv(KB,hoje());
    let o={};
    try{const s=await getDoc(doc(db,'settings','aniversario'));if(s.exists())o=s.data()}catch(e){console.error(e)}
    const t=o.ativo===false?'':ofTxt(o),nome=esc(me.nome.split(' ')[0]);
    const msg=`Olá! Hoje é meu aniversário e quero usar meu presente: ${t}. Meu nome é ${me.nome}.`;
    show(`<div class="cad-box cad-b" role="dialog" aria-modal="true" aria-labelledby="cadT"><div class="cad-big" aria-hidden="true">🎂🎉</div><h2 id="cadT">Parabéns, ${nome}!</h2><p class="cad-sub">${esc(o.mensagem||`Feliz aniversário! Um carinho da ${C.name} para você.`)}</p>
    ${t?`<div class="cad-of"><b>${esc(t)}</b><small>Presente de aniversário · válido por ${Number(o.dias)||7} dias</small></div><a class="cad-wa" target="_blank" rel="noopener" href="https://wa.me/${waNumber()}?text=${encodeURIComponent(msg)}">Aproveitar pelo WhatsApp</a>`:''}
    <button type="button" class="cad-go" id="cadFechar">Ver a coleção</button></div>`);
    document.getElementById('cadFechar').onclick=hide;
  }

  /* Cadastro de aniversariantes: DESLIGADO por padrão na Armazém da Grife (coleta nome, telefone, nascimento e endereço de todo visitante).
     Só liga com features.cadastroAniversario=true no config.js, depois de definir finalidade, texto de privacidade e consentimento. */
  if(!(C.features&&C.features.cadastroAniversario===true))return;
  const me=ld(KC);
  let pulou=false;try{pulou=sessionStorage.getItem('le_cad_pulou')==='1'}catch(e){}
  if(!me||!me.nome||!me.nascimento||!me.consentimentoEm){if(!pulou)gate()}
  else{prefill(me);if(!me.enviado)enviar(me);parabens(me)}
})();

;(()=>{const up=document.createElement('button');up.type='button';up.className='to-top';up.setAttribute('aria-label','Voltar ao topo');up.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 14l6-6 6 6"/></svg>';up.onclick=()=>window.scrollTo({top:0,behavior:'smooth'});document.body.appendChild(up);let t=false;const f=()=>{t=false;const y=window.scrollY||0;document.body.classList.toggle('scrolled',y>40);up.classList.toggle('show',y>700)};addEventListener('scroll',()=>{if(!t){t=true;requestAnimationFrame(f)}},{passive:true});f()})();
