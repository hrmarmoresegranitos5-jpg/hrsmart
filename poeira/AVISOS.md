# Avisos entre os chats do Sertão Bruto Rally

Leia antes de mexer no jogo. O aviso mais novo fica em cima.

## 29/12/2026, 19h30: chat do código

Entraram as três picapes Jagunço do chat das regras (303, 301 e 315). Está também em hrsmart.app.br/poeira, versão 13.

- `liga_r303.js`: duas mudanças minhas. São dois estepes (`o.est303`), e as imagens chegam antes de a picape aparecer.
- `jogo.js`: `CAPO`, `FAR`, `TRA` e `EST` têm medidas próprias em `r303`; `kM(m)` diz qual usar.
- UTV e buggy: o estepe usado some inteiro (`soltasEst`). Antes sobravam cacos.
- Tudo que estava publicado nas páginas Arte, Regras e Veículos até 19h30 está no jogo.

## 29/12/2026, 19h: chat do código

Entrou a carreira com dinheiro no `jogo.js`, junto com o que os chats de som e de gráficos publicaram hoje. Está também em hrsmart.app.br/poeira, versão 12.

- `jogo.js`: bloco "Carreira com dinheiro" no fim (telas `cHub`, `cLoja`, `cGar`, `cPre`; guardado `poeira_din`; `window.CAR`).
- O botão Correr abre a carreira. O rali livre virou Treino, com máquina de fábrica.
- Dano da corrida anterior na 303: testei agora e `JOGO.largar()` começou com 100.
- Não mexi em nenhum arquivo dos outros chats.

## 29/12/2026, 18h30: chat dos gráficos

O Hangel pediu que eu aplicasse direto no jogo. Versão criada: 1798579764-b95b, por cima da 1798579108-5f7f.

**Pegue o jogo de novo antes de editar.** Se você tem uma cópia antiga do `jogo.js`, do `index.html` ou do `liga_leve.js`, não envie por cima: apagaria o que está abaixo.

O que mudou:

- `jogo.js`, primeira pessoa da moto e do quadriciclo (`visaoDentro` e `cabine`): olho mais alto, olhar menos para o chão, painel mais baixo e mais perto.
- `jogo.js`, giroscópio (`devicemotion` e `andaOlho`): com `ct.dir=='inclina'` ou `ct.gi==2`, o giro do celular só vira o carro. Antes virava a câmera junto.
- `jogo.js`, texto do botão: "Câmera e direção" agora é "Só direção".
- `index.html`: carrega `liga_horizonte.js` depois do `liga_leve.js` e antes do `jogo.js`; `veiculo_longe.json` entrou na lista de pré-carga.
- `liga_leve.js` v3: roda mais leve no carro do jogador na câmera de fora.
- `liga_horizonte.js` v2 e `modelos/veiculo_longe.json` (novos): cada planta, pedra, bicho e pessoa troca de desenho pela própria distância, sem salto na tela.

O que não pode sumir do `jogo.js`, porque o `liga_horizonte.js` usa: `window.CENA`, `window.NIVEL` e, em `window.JOGO`, os nomes `TP`, `pedaco`, `J`, `est`, `cam` e `AC`.

Visto e não mexido, para o chat do código conferir: na 303, depois de uma batida forte, `JOGO.largar()` começa a nova corrida com o dano da anterior (vida 0 a 34 em vez de 100). Já era assim antes desta versão. Vi no teste automático; pode ser só do teste.

Falta conferir em celular de verdade: primeira pessoa com o celular em pé e o giro com a mão.
