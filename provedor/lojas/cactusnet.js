// Marca do provedor. Para outro provedor: copie este arquivo, troque os dados e abra com ?loja=nome
window.LOJA = {
  id: 'cactusnet', nome: 'CactusNet', frase: 'Soluções em conectividade', cidade: 'Pilão Arcado, BA', cor: '#3fb618', luz: '#86b87a', logo: 'img/cactusnet.png',
  troncos: [[1], [2], [3], [4], [6, 5, 7], [8, 9, 10]], // por onde a fibra passa: a ordem das caixas em cada ramal
  sistema: 'IXC', // sistema que o provedor já usa; '' se não usar nenhum
  servidor: 'https://hrsmart-provedor.giliardhangel18.workers.dev', // liga os aparelhos ao vivo (provedor-worker); '' desliga
  bairros: ['Centro', 'Alta da Codorna', 'Farofa'],
};
