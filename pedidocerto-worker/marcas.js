// Lojas reais com a marca pronta: entram com logo, cor e endereço no primeiro acesso do dono (depois ele muda no painel).
// `lojas/<codigo>-logo.jpg` e os ícones vêm de pedidocerto/lojas (montar.js copia). Sem chave Pix, telefone ou senha aqui: o repositório é público.
import barao from '../pedidocerto/lojas/barao-cardapio.js'; // o cardápio impresso que o bar entrega ao cliente
export const MARCAS = {
  barao: { nome: 'Barão Chopp Bar', curto: 'Barão', cor: '#e0a030', logo: 'lojas/barao-logo.jpg', icone: 'lojas/barao-', previa: 'lojas/barao-previa.jpg', desc: 'Chopp gelado, drinks e petiscos em Pilão Arcado. Veja o cardápio e peça da mesa.',
    loja: { endereco: 'Avenida Rodolfo de Queiroz, ao lado do Posto Cidade', cidade: 'Pilão Arcado - BA' }, produtos: barao },
};
