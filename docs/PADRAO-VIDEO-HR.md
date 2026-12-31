# Padrão HR: vídeos (obrigatório)
Decisões do Hangel em 27/12/2026. Vale para todo vídeo da HR Smart, de cliente ou nosso. Resumo nos princípios visuais 66 e 67. Arquivos prontos para copiar: `midia/modelo-video/`.

## 1. Telas
- **Mostrar o celular E o notebook em todo vídeo de sistema.** Só celular não vale. Sistema que não tem tela de notebook: dizer isso ao Hangel antes de gravar.
- Logo depois da abertura, uma cena com os dois juntos: mexe em um e aparece no outro ("Mexeu num, aparece no outro na mesma hora!"). Só se o sistema fizer isso de verdade.
- Pelo menos 1 em cada 4 cenas com o notebook. Tela do dono (painel, caixa, rede, resultado) vai no notebook; cliente e equipe na rua vão no celular.
- No vídeo em pé a tela do notebook fica pequena: mostrar inteira por um instante e **aproximar** no ponto que a voz está falando (1,6 a 1,75 vez). Letra que não dá para ler no celular é erro.

## 2. Configuração
| Item | Valor |
|---|---|
| Tamanho | 1080 × 1920, em pé, 30 quadros por segundo, MP4 (H.264 + AAC 160 kb/s) |
| Duração | até 90 s o completo; partes de até 58 s para o Instagram |
| Voz | Francisca (`pt-BR-FranciscaNeural`), taxa +15%, tom +7Hz |
| Pausa | nenhuma acima de 0,1 s, e 0,1 s entre as cenas |
| Som | -15 LUFS, voz uns 14 dB acima da música, trilha e efeitos próprios (sem música dos outros) |
| Tela do celular | 390 px de largura; tela do notebook, 1100 px |
| Legenda | palavra por palavra, no máximo 39 letras por linha, uma linha |

## 3. Roteiro
- 20 a 26 cenas, uma função por cena, frases curtas com pergunta e exclamação. "HR" se escreve "Agá érre" para a voz ler certo.
- Ordem: abertura com a logo do cliente, os dois aparelhos juntos, o que o cliente dele vê, a equipe, o dinheiro, o resultado, "liga só o que usar", fechamento com a HR Smart.
- Só mostrar o que o sistema faz. Dados inventados levam "Dados de exemplo" na tela; Pix de exemplo leva "EXEMPLO" no código.

## 4. Animação
- O aparelho entra e sai em 3D, título que salta palavra por palavra, dedo no toque, selo com o resultado ("Estoque −1"), barra de progresso no alto e fundo com as cores do cliente.
- O selo não pode cobrir o botão nem o número que a voz está falando.

## 5. Conferir e entregar
1. `filma.py prev` e olhar 5 quadros de cada cena antes da gravação completa.
2. Medir o silêncio (`silencedetect`) e o volume. O Claude não ouve a voz: pedir ao Hangel para escutar.
3. Entregar o completo (WhatsApp) e as partes (Instagram).
- Voz: ramo próprio por vídeo, como `voz-<cliente>-pedido` com um `voz.yml` que grava em `voz-<cliente>-pronta`. Não usar o ramo `midia-voz` para isso, porque uma sessão apaga a voz da outra.

## 6. No `filma.py`
`ap='note'` notebook sozinho; `ap='alto'` com `r2='tela'` notebook e celular juntos; `cam=[(momento, zoom, seletor)]` aproxima; `tap2` toca no celular; `at2` atrasa a entrada do celular; `selo=(momento, texto, verde, altura, esquerda)`. Os momentos são frações da fala.

## 7. Recursos de edição (aprovados em 28/12/2026)
Escolher um ou dois por vídeo, no máximo. Continuam valendo as telas de celular e notebook, sem pausa e com dados de exemplo.
- **Recorte em camadas:** pessoa, objeto e fundo separados; a palavra passa por trás da pessoa e a câmera anda entre as camadas.
- **Uma palavra gigante:** só a que importa na frase, na cor de destaque.
- **Mostrar a prova:** falou de um lugar, aparece o mapa; falou de um número, aparece a conta. A prova tem que ser verdadeira.
- **Rabisco animado:** contorno, seta e círculo à mão que tremem de leve e apontam para o que importa. Uma cor principal.
- **Mascote próprio:** o mesmo personagem conta a história. Criar um da HR; não copiar o de outra pessoa ou marca.
- **Antes e depois na mesma câmera:** uma linha atravessa a tela e troca a versão antiga pela nova.
- **Do rascunho ao pronto** (30/12/2026): a tela do sistema aparece só em linhas e vai se completando até virar o sistema de verdade. O final é sempre a tela real.
- **Lista que se completa** (31/12/2026): os números ficam no alto e cada item ganha um visto quando termina; no fim, a lista inteira parada na tela para a pessoa salvar. Até 10 itens, um assunto por cena.
- **Dois personagens conversando** (31/12/2026): um pergunta ou erra, o outro responde. Uma voz e uma cor de legenda para cada um, com o nome escrito em cima da fala. Personagens nossos, nunca os de outra pessoa.
- Os vídeos de referência usam laranja, fundo creme ou serifa em alguns pontos: aproveitar a ideia, não as cores (princípio 57).
- Gravação da tela do celular: ligar o "não perturbe" antes e conferir se não apareceu mensagem ou dado de alguém.
