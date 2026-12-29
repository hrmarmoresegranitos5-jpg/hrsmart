# Padrão HR: jogos (obrigatório em jogo da HR Smart)
Aprovado pelo Hangel em 28/12/2026, a partir de 9 vídeos que ele enviou. Primeiro uso: Sertão Bruto Rally. Os vídeos foram vistos pelas imagens e textos da tela, sem ouvir a fala. **Os itens abaixo são metas: cada jogo confere e mede o seu.**

## 1. Como pedir
"Deixa realista" não diz nada. Pedir **uma técnica por vez, pelo nome**, ver o print e só então ir para a próxima. Guardar o antes e o depois da mesma câmera.

## 2. Aparência, nesta ordem
| Etapa | O que fazer | Nome técnico |
|---|---|---|
| Forma | modelo com as peças reais (grade, cabo, retrovisor), sem cara de brinquedo | geometria detalhada |
| Cor | sujeira, desgaste e variação; nada de cor lisa | mapa de cor, ruído procedural |
| Relevo | marca de pneu, reboco e casca que a luz pega | mapa de normais |
| Brilho | um para cada material: borracha fosca, lataria e água brilham | mapa de rugosidade, PBR |
| Contato | sombra embaixo de carro, árvore e casa | oclusão de ambiente |
| Céu e sol | a luz da cena vem do céu usado | céu HDRI, sombras suaves |
| Ar | poeira ou névoa que aumenta com a distância; facho do farol | névoa de profundidade, luz volumétrica |
| Partículas | saem de cada roda, conforme o chão e a derrapagem | partículas |
| Velocidade | borrão só em velocidade alta, com chave para desligar | desfoque de movimento |
| Final | uma correção de cor para o jogo inteiro; brilho em volta só do que emite luz | correção de cor, bloom |

A textura se repete sem emenda e sem desenho visível. Conferir parede, chão e madeira de perto.

## 3. Física e regras
- Peso, suspensão e aderência por tipo de chão. O carro não desliza como sabonete.
- Colisão contínua (CCD) no que anda rápido, para não atravessar parede nem bicho.
- Povo, bichos e adversários com estados claros (parado, percebe, corre, volta), trocando por uma máquina de estados.

## 4. Leve no celular
- Objeto repetido (árvore, pedra, povo, cerca) usa instanciamento, a partir de poucas peças.
- Versão simples de longe (LOD), trocando sem salto visível.
- Casas montadas por peças combináveis; terreno e mato gerados com semente fixa, para sair sempre igual.
- Efeito pesado (reflexo, luz volumétrica, desfoque) tem nível baixo, médio e alto. O jogo baixa sozinho se travar.
- Meta: 30 quadros por segundo estáveis em celular comum. Só dizer que passou depois de medir em aparelho de verdade.

## 5. Som
- Todo jogo tem som: motor, chão, batida, ambiente e música, com volumes separados e botão de mudo. No navegador, começa depois do primeiro toque.
- Som em 3D: vem do lado e da distância certos.
- Ferramentas vistas nos vídeos, para avaliar antes de usar: jsfxr (efeitos curtos), Tone.js (música e efeitos no navegador), LMMS (compor), Steam Audio e miniaudio (mais para programa instalado). Conferir a licença de cada uma e de cada som.

## 6. O jogo confere a si mesmo
1. Piloto automático faz o percurso inteiro e grava quadros.
2. O Claude olha a corrida gravada e procura: árvore ou pedra na pista, objeto flutuando, câmera dentro da parede, emenda no chão.
3. Corrige a **regra** que gerou o erro, não só aquele objeto, e corre de novo.

## 7. Lugar real
- O lugar real manda na imagem de referência. Referência bonita não autoriza pôr rio, serra ou prédio que não existe no trecho.
- Marca, nome de piloto e personagem de terceiros: só com autorização para vender ou divulgar.

## 8. Ferramentas de terceiros vistas (não testadas)
Godogen (`github.com/htdt/godogen`), Claude Code Game Studios, MCP do Blender, plugin da Unreal, Audio2Face (boca acompanha a voz) e ACE-Step (música). Ler o código e a licença antes de instalar. Algumas pedem placa de vídeo NVIDIA. O Sertão Bruto Rally roda no navegador: não trocar de motor sem o Hangel decidir.
