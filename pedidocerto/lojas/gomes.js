/* Marca da Churrascaria Gomes (Pilão Arcado) — abre em hrsmart.app.br/gomes. Só cardápio por enquanto. Preços a confirmar com o dono. */
/* ?sistema = demonstração do sistema completo (dono, caixa, garçom, cozinha, entregador); sem ele = só o cardápio */
var PC_SIS=/[?&]sistema(=|&|$)/.test(location.search);
window.PC_RAMO='churrascaria';window.PC_SO_CARDAPIO=!PC_SIS;window.PC_CHAVE=PC_SIS?'pc_gomes_sis_v1':'pc_gomes_v4';
window.MARCA_LOJA='Churrascaria Gomes';
window.MARCA_PRODS=function(G,P){
  const CARNE=()=>G('Qual carne?',1,1,[['Boi'],['Porco'],['Linguiça'],['Carneiro'],['Misto (um pouco de cada)']]);
  var C=function(c,f,o){o.custo=c;o.foto=f;return o;};
  var lista=['Arroz','Feijão tropeiro','Vinagrete','Mandioca frita','Salada'];var acomp='Acompanha arroz, feijão tropeiro, vinagrete, mandioca frita e salada (repolho, uva e mais).';
  var rem=['Arroz','Feijão tropeiro','Vinagrete','Mandioca frita','Salada'];
  return [
    C(30,'fotos/churr/c25.jpg',P('g1','Churrasco inteiro','Churrasco',70,'churrasqueira',{selo:'+ Pedido!',curto:'Serve 2 a 3 pessoas · boi, porco, linguiça, carneiro ou misto',desc:'Serve 2 a 3 pessoas. Escolha a carne: boi, porco, linguiça, carneiro ou misto.',acomp:lista,rem:rem,gr:[CARNE()]})),
    C(16,'fotos/churr/c12.jpg',P('g2','Meio churrasco','Churrasco',38,'churrasqueira',{curto:'Serve 1 a 2 pessoas · boi, porco, linguiça, carneiro ou misto',desc:'Serve 1 a 2 pessoas. Escolha a carne: boi, porco, linguiça, carneiro ou misto.',acomp:lista,rem:rem,gr:[CARNE()]})),
    C(1.5,'fotos/churr/c32.jpg',P('g10','Arroz','Porções extras',8,'cozinha',{desc:'Porção extra para completar o churrasco'})),
    Object.assign(C(3,'',P('g11','Feijão tropeiro','Porções extras',10,'cozinha',{desc:'Porção extra para completar o churrasco'})),{ico:'🫘'}),
    C(1.5,'fotos/churr/c15.jpg',P('g12','Vinagrete','Porções extras',6,'cozinha',{desc:'Porção extra para completar o churrasco'})),
    C(4,'fotos/churr/c13.jpg',P('g13','Mandioca frita','Porções extras',12,'cozinha',{desc:'Porção extra, sequinha e crocante'})),
    C(3,'fotos/churr/c28.jpg',P('g14','Salada','Porções extras',8,'cozinha',{desc:'Repolho, uva e mais. Porção extra'})),
    C(7,'fotos/churr/c10.jpg',P('g3','Marmita P','Marmitas',16,'cozinha',{curto:'Arroz, tropeiro, vinagrete, salada e a carne que você escolher',desc:'Marmita pequena com a carne que você escolher.',acomp:['Arroz','Feijão tropeiro','Vinagrete','Salada'],gr:[CARNE()]})),
    C(9.5,'fotos/churr/c11.jpg',P('g4','Marmita G','Marmitas',22,'cozinha',{curto:'Com mandioca frita e a carne que você escolher',desc:'Marmita grande com a carne que você escolher.',acomp:lista,gr:[CARNE()]})),
    C(3.2,'fotos/churr/c16.jpg',P('g5','Refrigerante lata','Bebidas',6,'bar',{gr:[G('Qual?',1,1,[['Coca-Cola'],['Guaraná'],['Fanta']])]})),
    C(8.5,'fotos/churr/c17.jpg',P('g6','Refrigerante 2 L','Bebidas',14,'bar',{gr:[G('Qual?',1,1,[['Coca-Cola'],['Guaraná'],['Fanta']])]})),
    C(2.4,'fotos/churr/c18.jpg',P('g7','Suco natural 500 ml','Bebidas',8,'bar',{gr:[G('Sabor',1,1,[['Laranja'],['Maracujá'],['Acerola'],['Goiaba']])]})),
    C(1.1,'fotos/churr/c19.jpg',P('g8','Água mineral','Bebidas',3,'bar',{})),
    C(4.1,'fotos/churr/c20.jpg',P('g9','Cerveja lata','Bebidas',7,'bar',{desc:'Bem gelada'}))];
};
window.MARCA_CALC=function(n,add){add('g1',Math.floor(n/2));add('g2',n%2);add('g6',Math.ceil(n/3));};
window.MARCA_AVISO='Preços, fotos e produtos são só exemplos para mostrar como o sistema funciona. Tudo é ajustado com os valores e as fotos da Churrascaria Gomes. Os pedidos feitos aqui não chegam à loja.';
window.MARCA_IMG={logo:'lojas/gomes-logo.jpg'};
document.title='Cardápio · Churrascaria Gomes';
