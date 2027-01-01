# Andamento dos sistemas (o Sexta-feira conta ao Hangel)
O Hangel pergunta "o que fizemos no sistema do fulano e o que falta?" e o Sexta-feira responde com `sexta/andamento.json`. Ele só sabe o que está nesse arquivo e o que foi pedido por dentro dele.

**Regra para todo Claude, em qualquer repositório da HR Smart:** terminou, publicou ou deixou algo esperando? Atualize o arquivo no `hrsmart` e publique junto (ou peça ao Hangel para publicar).
- `sistemas`: os que moram neste repositório. `aparte`: sistema feito só para um cliente, em outro repositório.
- A chave de `aparte` é um código do nome da loja, sem acento, espaço nem ponto: `node ferramentas/codigo-loja.mjs "Nome da Loja"`.
- `feito`: `["AAAA-MM-DD", "frase curta"]`, só o que já está no ar. Guardar os 6 mais novos. `falta`: o que depende do Hangel, do dono ou de nós, a mais importante primeiro. Resolveu? Tire.
- Português simples, frase de até 140 letras. **O arquivo é público:** sem nome de cliente, telefone, valor, senha, nem defeito de segurança.
- Conferir: `node testes/andamento.mjs`.

## Diário (o que ele fez em todas as conversas)
O Hangel quer que o Sexta-feira saiba **tudo** o que ele fez em outros chats (01/01/2027). O aplicativo não lê as conversas: **cada Claude escreve no diário ao terminar**, em qualquer repositório ou assunto de trabalho.
1. Crie um arquivo fora do repositório, com uma lista: `[{ "id": "belo-pagamento", "dia": "AAAA-MM-DD", "assunto": "Pagamento no site", "cliente": "Nome, loja", "feito": ["frase"], "falta": ["frase"], "decidiu": ["frase"] }]`. Um `id` por assunto: repetir o `id` troca a anotação antiga, então leve de novo o que continua valendo.
2. `node ferramentas/diario.mjs /tmp/diario.json`, no clone do `hrsmart`. Não precisa publicar nem pedir sim.
- Aqui **pode** nome de cliente: sai trancado com a chave pública (`ferramentas/diario-chave.txt`) e vai para o ramo `diario`. Só o servidor abre, e só com a sessão de admin do Hangel.
- **Não entra:** senha, documento, chave, cartão, saúde, dívida, empréstimo ou briga de família, nem dele nem de cliente. Quando ele pergunta, as notas passam pela IA grátis do Google, com os nomes dos clientes cadastrados escondidos.
- Frases de até 220 letras, português simples, só o que aconteceu de verdade.
Testes: `node testes/diario.mjs` e `python3 testes/diario-tela.py`.
