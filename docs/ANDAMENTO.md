# Andamento dos sistemas (o Sexta-feira conta ao Hangel)
O Hangel pergunta "o que fizemos no sistema do fulano e o que falta?" e o Sexta-feira responde com `sexta/andamento.json`. Ele só sabe o que está nesse arquivo e o que foi pedido por dentro dele.

**Regra para todo Claude, em qualquer repositório da HR Smart:** terminou, publicou ou deixou algo esperando? Atualize o arquivo no `hrsmart` e publique junto (ou peça ao Hangel para publicar).
- `sistemas`: os que moram neste repositório. `aparte`: sistema feito só para um cliente, em outro repositório.
- A chave de `aparte` é um código do nome da loja, sem acento, espaço nem ponto: `node ferramentas/codigo-loja.mjs "Nome da Loja"`.
- `feito`: `["AAAA-MM-DD", "frase curta"]`, só o que já está no ar. Guardar os 6 mais novos. `falta`: o que depende do Hangel, do dono ou de nós, a mais importante primeiro. Resolveu? Tire.
- Português simples, frase de até 140 letras. **O arquivo é público:** sem nome de cliente, telefone, valor, senha, nem defeito de segurança.
- Conferir: `node testes/andamento.mjs`.
