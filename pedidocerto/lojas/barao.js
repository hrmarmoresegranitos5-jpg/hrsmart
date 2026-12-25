/* Marca do Barão Chopp Bar (Pilão Arcado): hrsmart.app.br/barao. Demonstração: cardápio e preços de exemplo até o dono confirmar. */
/* ?sistema = sistema completo (dono, caixa, garçom, cozinha); sem ele = só o cardápio */
var PC_SIS=/[?&]sistema(=|&|$)/.test(location.search);
window.PC_RAMO='bar';window.PC_SO_CARDAPIO=!PC_SIS;window.PC_CHAVE=PC_SIS?'pc_barao_sis_v1':'pc_barao_v1';
window.MARCA_LOJA='Barão Chopp Bar';window.PC_MARCA_COR='#e0a030';
window.MARCA_IMG={logo:'lojas/barao-logo.jpg'};
window.MARCA_VIDEOS=[]; // ex.: ['lojas/barao-1.mp4']: passa no topo do cardápio
window.MARCA_DADOS={endereco:'Avenida Rodolfo de Queiroz, ao lado do Posto Cidade',cidade:'Pilão Arcado - BA'};
window.MARCA_AVISO='Preços, fotos, shows e produtos são exemplos para mostrar como o sistema funciona. Tudo é trocado pelo cardápio do Barão. Os pedidos feitos aqui não chegam ao bar.';
document.title=PC_SIS?'Sistema · Barão Chopp Bar':'Cardápio · Barão Chopp Bar';
/* abre rápido: fundo com a logo no primeiro instante e o filme da abertura já vindo, antes do sistema terminar de carregar */
(function(){var h=document.documentElement,c=navigator.connection||{};if(!PC_SIS&&!/2g/.test(c.effectiveType||'')&&!c.saveData){try{if(!sessionStorage.getItem('pc_bar_ab')){var l=document.createElement('link');l.rel='preload';l.as='fetch';l.crossOrigin='anonymous';l.href='fotos/bar/abre.mp4';document.head.appendChild(l);}}catch(e){}}
  var s=document.createElement('style');s.textContent='html.abrindo{background:#000 url(lojas/barao-logo.jpg) center/132px no-repeat!important}html.abrindo body{background:transparent!important}';document.head.appendChild(s);h.classList.add('abrindo');addEventListener('load',function(){setTimeout(function(){h.classList.remove('abrindo')},50)});setTimeout(function(){h.classList.remove('abrindo')},6000);})();
