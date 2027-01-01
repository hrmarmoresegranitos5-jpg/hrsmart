# Ouvido no navegador (kit/ouvido)
Reconhece "Sexta-feira" dentro do celular, sem apito, sem limite e sem mandar som para fora antes de ser chamado. O Chrome do celular apita a cada vez que liga o ouvido dele, por isso existe este.

- **Usar**: `criarOuvido({ aoChamar, aoPedido, aoNivel, aoNada })` em `sexta/js/ouvido.js`. A mesma conta do app Android (`OuvidoVosk.java`): mas a certeza mínima aqui é 0,6 ou a da voz do dono (botão Ajustar à minha voz, `sx_limiar`). Medido em 01/01/2027 com 5 vozes sintéticas, sala e ruído: 0,9 ouvia 73% das chamadas, 0,6 ouve 89%; quase todo engano é "sexta tem feira" ou "cesta de frutas". Ainda sem medida com voz de gente.
- **Peso**: 37 MB, uma vez, guardado no aparelho (IndexedDB). Trocou o modelo? Mude o nome do arquivo, porque ele é guardado pelo endereço.
- **De onde veio**: `vosk.js` é o vosk-browser 0.0.8 (Apache-2.0); `pt.tar.gz` é o vosk-model-small-pt-0.3 (alphacephei.com/vosk/models), o mesmo do app.
- **Teste**: `testes/sexta-ouvido.py`.
