// Apresentação da demonstração (Padrão HR 49 e 56): cards de 1 linha, passos guiados e voz. Só carrega na demonstração; motor em ../kit/apresentacao.
export function ligarApresentacao({ ir, redesenha, nome }) {
  const T = window.HRTour; if (!T) return null;
  const v = (tela, p) => ({ ...p, antes: () => ir(tela) });
  const TELAS = {
    balcao: { t: 'Balcão: o dia a dia', l: ['Cada coluna é um barbeiro: em cima quem está cortando, embaixo quem vem depois.', 'Chegou sem marcar? <b>Chegou cliente sem marcar</b>.', 'Terminou o corte? <b>Terminou · cobrar</b> e já entra no caixa.'], passos: [
      { alvo: '#view .btn.primary[data-act=chegou], #fab', t: 'Chegou sem marcar', x: 'Um toque e o cliente entra na fila do barbeiro, com a hora prevista.' },
      { alvo: '#view .bc-now-i', t: 'Quem está na cadeira', x: 'Mostra o cliente, o corte e quanto falta para acabar.' },
      { alvo: '#view .bc-fim', t: 'Terminou, cobrou', x: 'Escolha como ele pagou e pronto: entra no caixa e na comissão do barbeiro.' },
      { alvo: '#view .bc-avisa', t: 'Avise o próximo', x: 'O corte está acabando? Um toque chama o próximo pelo WhatsApp.' },
      { alvo: '#view [data-act=novaAus]', t: 'Pausa sem confusão', x: 'O barbeiro vai almoçar? A agenda respeita a pausa e ninguém marca em cima.' }] },
    agenda: { t: 'Agenda: horários marcados', l: ['Toque num horário vazio para marcar.', 'Quem agenda pelo link aparece tracejado até você confirmar.', 'Toque no cliente para remarcar ou avisar que chegou.'], passos: [
      { alvo: '#view .day.on', t: 'Escolha o dia', x: 'Cada dia mostra quantos clientes já estão marcados.' },
      { alvo: '#view [data-act=novoAg]', t: 'Marcar em segundos', x: 'Cliente, serviço e barbeiro. O sistema sabe quanto tempo cada corte leva.' },
      { alvo: '#view .chips', t: 'Um barbeiro ou todos', x: 'Filtre para ver só a agenda de quem você quer.' }] },
    caixa: { t: 'O caixa se monta sozinho', l: ['Tudo que é cobrado no balcão entra aqui na hora.', '<b>Na gaveta</b> mostra quanto tem que ter em dinheiro.', 'Vale e retirada ficam anotados com nome e motivo.'], passos: [
      { alvo: '#view .kpis', t: 'O dia num olhar', x: 'O que entrou, o que saiu, as comissões e o saldo.' },
      { alvo: '#view .cx-barb', t: 'Comissão calculada', x: 'Quanto cada barbeiro cortou e quanto tem a receber. Sem conta no papel.' },
      { alvo: '#view [data-act=venda]', t: 'Vendeu produto?', x: 'Perfume, bebida ou pomada: vende aqui e baixa o estoque.' },
      { alvo: '#view [data-act=retirada]', t: 'Vale anotado', x: 'Quem pegou, quanto e por quê. No dia do pagamento já vem descontado.' }] },
    clientes: { t: 'Clientes e fidelidade', l: ['Busque pelo nome ou telefone.', 'Cada ficha tem as visitas, o que gastou e os selos.', '<b>Sumidos</b> mostra quem faz tempo que não corta.'], passos: [
      { alvo: '#cliLista', t: 'Cada cliente com sua ficha', x: 'Quando veio, o que fez e quanto gastou. Ele entra aqui sozinho quando é atendido.' },
      { alvo: '#view .chips', t: 'Quem sumiu e quem faz aniversário', x: 'O sistema separa para você chamar de volta pelo WhatsApp.' },
      { alvo: '#view .chip[data-act=cliTab]:nth-child(2)', t: 'Cartão fidelidade no celular', x: 'Cortou e pagou, ganhou o selo. O cliente vê no próprio celular quanto falta para o prêmio.' }] },
    zap: { t: 'WhatsApp com assistente', l: ['As mensagens dos clientes chegam aqui.', 'Com a assistente ligada, ela responde preço e horário e marca.', 'Em cada conversa dá para ligar e desligar a assistente.'], passos: [
      { alvo: '#view .cv-i', t: 'Todas as conversas', x: 'Responda daqui mesmo: a mensagem sai pelo número da barbearia.' },
      { alvo: '#view .bia-tg', t: 'A Bia atende por você', x: 'Ela passa preço, vê horário vago e marca. Quer responder você? Um toque desliga.' }] },
    mais: { t: 'Ajustes: do seu jeito', l: ['Serviços, preços, produtos e links ficam aqui.', 'O que você muda vale no celular e no notebook.'], passos: [
      { alvo: '#view [data-act=cfgServ]', t: 'Serviços e preços', x: 'Mude o preço e os minutos de cada corte. A agenda se ajusta sozinha.' },
      { alvo: '#view [data-act=copiarLink]', t: 'Link de agendamento', x: 'Coloque na bio do Instagram: o cliente marca sozinho, a qualquer hora.' }] },
  };
  T.geral = () => [
    { t: 'Olá!', x: `Este é o sistema da <b>${nome}</b>. Em 2 minutos eu mostro o dia a dia. Prefere mexer sozinho? Toque em <b>Explorar</b>.`, voz: 'Olá! Este é o sistema da sua barbearia. Em dois minutinhos eu te mostro o dia a dia. Vamos lá?' },
    v('balcao', { alvo: '#view .bc-now-i', t: 'A barbearia ao vivo', x: 'Cada coluna é um barbeiro: quem está na cadeira, quem vem depois e a que horas.' }),
    v('balcao', { ...TELAS.balcao.passos[0] }), v('balcao', { ...TELAS.balcao.passos[2] }), v('balcao', { ...TELAS.balcao.passos[3] }),
    v('agenda', { alvo: '#view .day.on', t: 'Agenda que não bate', x: 'Marque num toque. Horário ocupado aparece na hora, antes de marcar em cima.' }),
    v('mais', { ...TELAS.mais.passos[1] }),
    v('caixa', { ...TELAS.caixa.passos[0], x: 'Tudo que foi cobrado já está aqui: entradas, saídas e saldo. Ninguém digita nada.' }), v('caixa', { ...TELAS.caixa.passos[1] }), v('caixa', { ...TELAS.caixa.passos[3] }),
    v('clientes', { ...TELAS.clientes.passos[0] }), v('clientes', { ...TELAS.clientes.passos[2] }), v('clientes', { ...TELAS.clientes.passos[1] }),
    v('zap', { ...TELAS.zap.passos[1] }),
    v('balcao', { t: 'Pronto!', x: 'No celular e no notebook, tudo junto. Agora é com você: toque em qualquer botão e teste à vontade.' }),
  ];
  T.op = { abriu: redesenha, fechou: redesenha };
  return { card: tela => TELAS[tela] ? T.card(tela, TELAS[tela], redesenha) : '', ajuda: tela => { T.voltar(tela); redesenha(); }, convite: () => T.convite(T.geral(), T.op), botao: T.botao };
}
