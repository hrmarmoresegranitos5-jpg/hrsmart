/* Demonstração do Ponto 3 Gastrobar (Pilão Arcado): hrsmart.app.br/ponto3/sistema (sistema completo) e hrsmart.app.br/ponto3 (só o cardápio). Produtos, preços, fotos e shows são exemplos; nenhum pedido chega ao bar. */
var PC_SIS=/[?&]sistema(=|&|$)/.test(location.search);
window.PC_RAMO='bar';window.PC_SO_CARDAPIO=!PC_SIS;window.PC_CHAVE=PC_SIS?'pc_ponto3_sis_v1':'pc_ponto3_v1';
window.MARCA_LOJA='Ponto 3 Gastrobar';window.PC_MARCA_COR='#e0a030';
window.MARCA_IMG={logo:'lojas/ponto3-logo.jpg'};
window.MARCA_VIDEOS=['lojas/ponto3-hero.mp4']; // hambúrguer, pastel e bebida (fotos do Unsplash)
window.MARCA_DADOS={endereco:'Atrás do palco de eventos, Centro',cidade:'Pilão Arcado - BA'};
window.MARCA_AVISO='Produtos, preços, fotos e shows são exemplos para mostrar como o sistema funciona. Tudo é trocado pelo cardápio do Ponto 3. Os pedidos feitos aqui não chegam ao bar.';
/* pastéis e hambúrgueres na frente, depois as bebidas e os petiscos do bar */
window.MARCA_MISTURA=function(bar,R){
  var acha=function(l,id){return l.find(function(p){return p.id===id;});},pa=R.pastelaria.produtos(),hb=R.hamburgueria.produtos();
  var pastel=Object.assign(acha(pa,'s1'),{cat:'Pastéis',foto:'fotos/monte/pastel.webp',selo:'Monte o seu'}),ham=Object.assign(hb.find(function(p){return p.monte==='pilha';}),{cat:'Hambúrgueres',foto:'fotos/monte/capa-pilha.webp',selo:'Monte o seu'});
  return ['s2','s3','s4'].map(function(i){return acha(pa,i);}).concat(pastel,['h1','h2','h3','h4'].map(function(i){return acha(hb,i);}),ham)
    .map(function(p){return Object.assign(p,{setor:'cozinha'});}).concat(bar);
};
document.title=PC_SIS?'Sistema · Ponto 3 Gastrobar':'Cardápio · Ponto 3 Gastrobar';
(function(){var h=document.documentElement,s=document.createElement('style');s.textContent='html.abrindo{background:#000 url(lojas/ponto3-logo.jpg) center/150px no-repeat!important}html.abrindo body{background:transparent!important}';document.head.appendChild(s);h.classList.add('abrindo');addEventListener('load',function(){setTimeout(function(){h.classList.remove('abrindo')},50)});setTimeout(function(){h.classList.remove('abrindo')},6000);})();
