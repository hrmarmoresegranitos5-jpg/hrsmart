/* Marca do Barão Chopp Bar (Pilão Arcado): hrsmart.app.br/barao. A página do cardápio usa o cardápio dele (barao-cardapio.js); os pedidos só chegam ao bar quando a loja de verdade for criada. */
/* ?sistema = sistema completo (dono, caixa, garçom, cozinha); sem ele = só o cardápio */
var PC_SIS=/[?&]sistema(=|&|$)/.test(location.search);
window.PC_RAMO='bar';window.PC_SO_CARDAPIO=!PC_SIS;window.PC_CHAVE=PC_SIS?'pc_barao_sis_v2':'pc_barao_v3';
window.MARCA_LOJA='Barão Chopp Bar';window.PC_MARCA_COR='#141414';
window.MARCA_IMG={logo:'lojas/barao-logo.jpg'};
window.MARCA_NOMES={b1:{nome:'Chopp Brahma',desc:'Geladíssimo, tirado na hora'}}; // só na apresentação (?sistema)
window.MARCA_VIDEOS=[]; // ex.: ['lojas/barao-1.mp4']: passa no topo do cardápio
window.MARCA_DADOS={endereco:'Avenida Rodolfo de Queiroz, ao lado do Posto Cidade',cidade:'Pilão Arcado - BA'};
window.MARCA_AVISO=PC_SIS?'Preços, fotos, shows e produtos são exemplos para mostrar como o sistema funciona. Tudo é trocado pelo cardápio do Barão. Os pedidos feitos aqui não chegam ao bar.':'Os preços são os do bar. As fotos são ilustrativas, e os pedidos feitos aqui ainda não chegam lá.';
if(!PC_SIS&&!/[?&]exemplo(=|&|$)/.test(location.search)){/* ?exemplo = cardápio de exemplo, para os testes */window.MARCA_AVISO_T='Cardápio em teste';window.MARCA_NOMES=null;document.write('<script src="lojas/barao-cardapio.js"><\/script>');}
document.title=PC_SIS?'Sistema · Barão Chopp Bar':'Cardápio · Barão Chopp Bar';
/* abre rápido: fundo com a logo no primeiro instante e o filme da abertura já vindo, antes do sistema terminar de carregar */
(function(){var h=document.documentElement,c=navigator.connection||{};if(!PC_SIS&&!/2g/.test(c.effectiveType||'')&&!c.saveData){try{var d=new Date(Date.now()-216e5),n=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!sessionStorage.getItem('pc_bar_ab')&&localStorage.getItem('pc_bar_abd')!==n){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='anonymous';l.href='fotos/bar/abre.mp4';document.head.appendChild(l);}}catch(e){}}
  var s=document.createElement('style');s.textContent='html.abrindo{background:#000 url(lojas/barao-logo.jpg) center/132px no-repeat!important}html.abrindo body{background:transparent!important}';document.head.appendChild(s);h.classList.add('abrindo');addEventListener('load',function(){setTimeout(function(){h.classList.remove('abrindo')},50)});setTimeout(function(){h.classList.remove('abrindo')},6000);})();
