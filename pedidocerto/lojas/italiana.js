/* Marca da Pizzaria Italiana (Pilão Arcado): apresentação do Pedido Certo em hrsmart.app.br/italiana/sistema. Cardápio, preços e pedidos são exemplo; nada chega à pizzaria. */
/* ?sistema = sistema completo com a apresentação guiada (mostra-pizza.js); sem ele = só o cardápio */
var PC_SIS=/[?&]sistema(=|&|$)/.test(location.search);
window.PC_RAMO='pizzaria';window.PC_SO_CARDAPIO=!PC_SIS;window.PC_CHAVE=PC_SIS?'pc_italiana_sis_v1':'pc_italiana_v1';
window.MARCA_LOJA='Pizzaria Italiana';window.PC_MARCA_COR='#c4161c';
window.MARCA_IMG={logo:'lojas/italiana-logo.jpg'};
window.MARCA_DADOS={cidade:'Pilão Arcado - BA'};
window.MARCA_AVISO='Preços, sabores, fotos, notas e vendas são exemplos para mostrar como o sistema funciona. Tudo é trocado pelo cardápio da Pizzaria Italiana. Os pedidos feitos aqui não chegam à loja.';
document.title=PC_SIS?'Sistema · Pizzaria Italiana':'Cardápio · Pizzaria Italiana';
