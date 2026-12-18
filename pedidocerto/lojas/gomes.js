/* Marca da Churrascaria Gomes (Pilão Arcado) — abre em hrsmart.app.br/gomes. Só cardápio por enquanto. Preços a confirmar com o dono. */
window.PC_RAMO='churrascaria';window.PC_SO_CARDAPIO=true;window.PC_CHAVE='pc_gomes_v3';
window.MARCA_LOJA='Churrascaria Gomes';
window.MARCA_PRODS=function(G,P){
  const CARNE=()=>G('Qual carne?',1,1,[['Boi'],['Porco'],['Linguiça'],['Carneiro'],['Misto (um pouco de cada)']]);
  var C=function(c,f,o){o.custo=c;o.foto=f;return o;};
  var acomp='Acompanha arroz, feijão tropeiro, vinagrete, mandioca frita e salada (repolho, uva e mais).';
  var rem=['Arroz','Feijão tropeiro','Vinagrete','Mandioca frita','Salada'];
  return [
    C(30,'fotos/churr/c25.jpg',P('g1','Churrasco inteiro','Churrasco',70,'churrasqueira',{selo:'+ Pedido!',desc:'Serve 2 a 3 pessoas. '+acomp,rem:rem,gr:[CARNE()]})),
    C(16,'fotos/churr/c12.jpg',P('g2','Meio churrasco','Churrasco',38,'churrasqueira',{desc:'Serve 1 a 2 pessoas. '+acomp,rem:rem,gr:[CARNE()]})),
    C(1.5,'fotos/churr/c32.jpg',P('g10','Arroz','Porções extras',8,'cozinha',{desc:'Faltou arroz? Porção extra para o seu churrasco'})),
    Object.assign(C(3,'',P('g11','Feijão tropeiro','Porções extras',10,'cozinha',{desc:'Porção extra de feijão tropeiro'})),{ico:'🫘'}),
    C(1.5,'fotos/churr/c15.jpg',P('g12','Vinagrete','Porções extras',6,'cozinha',{desc:'Porção extra de vinagrete'})),
    C(4,'fotos/churr/c13.jpg',P('g13','Mandioca frita','Porções extras',12,'cozinha',{desc:'Porção extra de mandioca frita'})),
    C(3,'fotos/churr/c28.jpg',P('g14','Salada','Porções extras',8,'cozinha',{desc:'Porção extra de salada com repolho, uva e mais'})),
    C(7,'fotos/churr/c10.jpg',P('g3','Marmita P','Marmitas',16,'cozinha',{desc:'Arroz, feijão tropeiro, vinagrete, salada e carne do dia'})),
    C(9.5,'fotos/churr/c11.jpg',P('g4','Marmita G','Marmitas',22,'cozinha',{desc:'Arroz, feijão tropeiro, vinagrete, mandioca frita, salada e carne do dia'})),
    C(3.2,'fotos/churr/c16.jpg',P('g5','Refrigerante lata','Bebidas',6,'bar',{gr:[G('Qual?',1,1,[['Coca-Cola'],['Guaraná'],['Fanta']])]})),
    C(8.5,'fotos/churr/c17.jpg',P('g6','Refrigerante 2 L','Bebidas',14,'bar',{gr:[G('Qual?',1,1,[['Coca-Cola'],['Guaraná'],['Fanta']])]})),
    C(2.4,'fotos/churr/c18.jpg',P('g7','Suco natural 500 ml','Bebidas',8,'bar',{gr:[G('Sabor',1,1,[['Laranja'],['Maracujá'],['Acerola'],['Goiaba']])]})),
    C(1.1,'fotos/churr/c19.jpg',P('g8','Água mineral','Bebidas',3,'bar',{})),
    C(4.1,'fotos/churr/c20.jpg',P('g9','Cerveja lata','Bebidas',7,'bar',{}))];
};
window.MARCA_CALC=function(n,add){add('g1',Math.floor(n/2));add('g2',n%2);add('g6',Math.ceil(n/3));};
window.MARCA_IMG={logo:'lojas/gomes-logo.jpg'};
document.title='Cardápio · Churrascaria Gomes';
