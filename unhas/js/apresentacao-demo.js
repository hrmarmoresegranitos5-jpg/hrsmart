// Apresentação guiada com voz, só na demonstração (Padrão HR 49 e 56)
import { RM } from './ramos.js?v=55';
export function ligar({ ir, S }) {
  const T = window.HRTour; if (!T) return; const v = (tela, alvo, t, x) => ({ alvo, t, x, antes: () => S.v !== tela && ir(tela) });
  T.geral = () => [
    v('hoje', '.prox', 'Seu dia num olhar', 'Quem é a próxima, que horas e o que vai fazer. Toque em Começar: conta o tempo e abre a ficha técnica dela.'),
    v('hoje', '#rot', 'Nada fica para trás', 'A sua rotina para abrir e fechar o dia, do seu jeito. Recomeça sozinha toda manhã.'),
    v('hoje', '#enc', 'Buraco na agenda vira cliente', 'Desmarcou ou sobrou tempo? Aqui aparece quem cabe nesse horário, com o convite pronto para mandar.'),
    v('hoje', '.ped', 'Marcou pela internet?', 'O pedido chega aqui com preço, tempo e sinal calculados. Você só confirma.'),
    v('atendente', '.rec-a', 'A atendente lembra por você', 'Chegou a hora da manutenção, a mensagem já está escrita. Você confere e envia pelo seu WhatsApp.'),
    v('atendente', '#fResp', 'A cliente respondeu?', 'Cole a mensagem dela e receba uma resposta com os seus horários livres.'),
    v('agenda', '.semana', 'Agenda sem confusão', 'Cada serviço ocupa o tempo certo. Duas clientes nunca pegam o mesmo horário.'),
    v('clientes', '.lista', 'Cada cliente com a sua ficha', 'O que você usou em cada visita, alergias, fotos e tudo que ela já fez.'),
    ...(RM.areas ? [v('servicos', '[data-a=combo]', 'Três áreas, um sistema', 'Unhas, sobrancelhas e cílios na mesma agenda. Monte combos: a cliente vê quanto economiza e faz tudo na mesma visita.')] : []),
    v('caixa', '.numeros', 'O dinheiro se organiza sozinho', 'O que você recebe entra aqui. Anote os gastos e veja quanto sobrou.'),
    ...(RM.areas ? [v('numeros', '#porArea', 'O que sustenta o estúdio', 'Quanto vem de cada área e quanto cada uma rende por hora.')] : []),
    v('numeros', '#lucro', 'Quanto vale a sua hora', 'Preço menos material, pelo tempo que você leva de verdade. Assim você sabe o que compensa mais.'),
    v('suporte', '#supNovo', 'Quer mudar algo?', 'Mande a foto da tela com a legenda do que você quer. Chega na hora para a HR Smart, e um aviso mostra quando ficou pronto.'),
    v('ajustes', '.on-l', 'Uma página só sua', 'Ligue a agenda online, coloque o link na bio do Instagram e as clientes marcam sozinhas.'),
  ];
  document.getElementById('apBt').innerHTML = T.botao(); document.querySelector('#apBt button').setAttribute('aria-label', 'Abrir a apresentação');
  const vai = () => document.getElementById('abertura') ? setTimeout(vai, 150) : setTimeout(() => S.v === 'hoje' && document.getElementById('folha').hidden && T.convite(T.geral()), 700); vai(); // só depois que a abertura terminou
}
