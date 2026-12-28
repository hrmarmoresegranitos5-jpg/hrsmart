# Ouvido no navegador (kit/ouvido)
Reconhece "Sexta-feira" dentro do celular, sem apito, sem limite e sem mandar som para fora antes de ser chamado. O Chrome do celular apita a cada vez que liga o ouvido dele, por isso existe este.

- **Usar**: `criarOuvido({ aoChamar, aoPedido, aoNivel, aoNada })` em `sexta/js/ouvido.js`. A mesma conta do app Android (`OuvidoVosk.java`): certeza mínima 0,9 nas duas palavras.
- **Peso**: 37 MB, uma vez, guardado no aparelho (IndexedDB). Trocou o modelo? Mude o nome do arquivo, porque ele é guardado pelo endereço.
- **De onde veio**: `vosk.js` é o vosk-browser 0.0.8 (Apache-2.0); `pt.tar.gz` é o vosk-model-small-pt-0.3 (alphacephei.com/vosk/models), o mesmo do app.
- **Teste**: `testes/sexta-ouvido.py`.
