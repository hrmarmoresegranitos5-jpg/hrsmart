// Funções que a loja liga quando quiser (página Funções novas). Cada função nova feita a pedido entra aqui, desligada:
//   { k: 'nomeNoConfig', nome: 'Como o dono lê', texto: 'O que muda, em uma frase', liga: true, desliga: false, em: '2026-12-31', so: 'padaria' }
// `k` é a chave em S.loja.config; `liga` e `desliga` são os valores gravados. `so` é opcional ('padaria' ou 'mercadinho').
export const NOVAS = [
  { k: 'botoesVenda', nome: 'Botões de vender grandes', texto: 'Foto, nome e preço maiores em Toque para vender.', liga: 'grande', desliga: 'normal', em: '2026-12-31' },
];
