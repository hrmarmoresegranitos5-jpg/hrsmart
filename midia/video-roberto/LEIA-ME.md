# Vídeo do Armazém Roberto (33 cenas, 3 min)
Mesmo processo de `midia/modelo-video/`. Novidade: `cliente.html` é o celular do cliente. Ele usa a atendente de verdade do sistema (`roberto/rede.js`), então as respostas do vídeo são as que ela dá.
Voz e fotos: ramos `video-roberto-pedido` (roteiro e lista) e `video-roberto-pronta`. Fotos de banco livre (Unsplash e Pexels), com nomes inventados e "cliente de exemplo" na tela. O sistema não mostra a foto do cliente: ela é só do vídeo.
Pedido do Hangel em 28/12: este vídeo é calmo, com pausas de verdade (só ele; o Padrão HR 66 continua valendo para os outros). O celular do cliente é uma conversa comum de WhatsApp, porque o cliente não tem aplicativo do mercado.
`logo.py` desenha a logo em vetor a partir do print do Instagram (`roberto/img/marca.svg` e os PNG). Se o Roberto mandar a original, trocar.
`caixa.py` fotografa o caixa da demonstração do mercadinho para `pdv.html` (cena "mercado"). Refilmar só o final: `RESTO=<total antigo> python3 filma.py cheio mercado,etapas,fim`.
