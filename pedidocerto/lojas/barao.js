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
