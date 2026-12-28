# Sexta-feira (assistente de voz da HR Smart)

Endereço: **hrsmart.app.br/sexta/** (demo: `?demo`). Helena continua sendo da HR Mármores; o Sexta-feira é só da HR Smart.

- **Ouvir**: reconhecimento de voz do Chrome/Edge (`webkitSpeechRecognition`, pt-BR, contínuo). Palavra de chamada "Sexta-feira" (`CHAMADA`); sem resto da frase, bipa e espera 9 s pelo comando.
- **Entender**: Gemini grátis com ferramentas (`FERR`); chave só no aparelho (`sx_ia_chave`). Sem chave, `semIA()` entende os pedidos principais.
- **Falar**: voz natural do Gemini (Charon), tocada conforme chega; acabou o limite ou a internet, entra a reserva de `kit/voz/`; voz do aparelho só se ele escolher. Falas curtas repetidas ficam guardadas.
- **Ouvir no navegador do celular**: `js/ouvido.js` + `kit/ouvido/`. Pedidos comuns (`COMANDOS`) são entendidos ali mesmo, em cerca de 0,1 s e sem internet; o resto vai para a IA. No computador segue o ouvido do Chrome, que lá não apita. Sons próprios em `js/sons.js`.
- **Dados**: os mesmos do painel (`/hrsm`, `/hrsm_clientes`, `/hrsm_cobrancas`, `/hrsm_pedidos`), login Google só para admins de `hrsm/config`. Grava pelas mesmas contas do painel (`painel/js/regras.js`), sempre depois do "sim".
- **O que ele faz no painel** (`js/acoes.js`): dar baixa (Pix, dinheiro, cartão, em parte, tudo, ou troca por produto), desfazer, consultar, cadastrar e mudar cliente, cobrança avulsa, mudar ou cancelar cobrança, recibo, responder pedido, prospecção, suspender ou liberar sistema e relatório do mês. Antes de gravar, relê a cobrança na nuvem para não lançar duas vezes.
- **Dia a dia**: `meu_dia` (cobrar, chamar, pedidos, lembretes), `cobrar_todos` (um sim por cliente; "não" pula, "para" encerra; quem já foi cobrado hoje fica fora) e lembretes em `/hrsm/config.lembretes`, os mesmos no celular e no notebook. O aviso na hora só toca com o Sexta-feira aberto; o botão leva para a Google Agenda. `ATALHOS` em `sexta.js`: pedidos comuns respondidos na hora, sem a IA.
- **Nome pelo som** (`js/nomes.js`): "Uber" e "Diogo" chegam no Hugo. Certo: segue. Parecido: mostra "Ouvi X e entendi Y". Em dúvida: botões com os nomes. O "sim" ensina a troca (`sx_apelidos`, só no aparelho).
- **IA**: o modelo forte primeiro, o leve quando o grátis do forte acaba. Erro no meio não estraga mais a conversa. Sem IA, diz o motivo (limite, internet, chave) e ainda entende pagamento. O último erro aparece em Ajustes.
- **Confirmação**: `cobrar_cliente` e `enviar_whatsapp` passam por `pedir()` → botões ou "sim/não" por voz → abre o WhatsApp com o texto; o Hangel ainda aperta enviar.
- **Ajudante do PC** (`ajudante/`): Python padrão, escuta só em 127.0.0.1:7457, aceita só as origens da HR Smart + código (`X-Sexta-Token`). Abre programas/pastas da lista (`%APPDATA%\SextaAjudante\config.json`), links https/whatsapp:, volume, bloquear, print. Registro em `registro.txt`. Instalação: `instalar-ajudante.bat` (instala Python pelo winget se faltar e liga junto com o Windows).

## Ouvir com a tela apagada, sem chave (28/12/2026)
- `OuvidoVosk.java` + `Modelos.java`: Vosk (grátis, dentro do celular). Os modelos entram no APK pelo workflow (app com uns 60 MB). A Picovoice ficou opcional: só é usada com chave e `.ppn`, e se falhar cai no Vosk.
- Medido em `android-sexta/teste/ouvido` (vozes sintéticas, resultado no Release `sexta-ouvido`): 81 de 90 chamadas ouvidas, nenhum engano em 421 falas, uns 2% do processador num computador. Voz do dono: aceita a certa em 97% e a de outra pessoa em 6%. Não é senha. Falta medir com a voz do Hangel no celular dele; o limite é `limiarV` (padrão 0,30).
- Cadastro: 20 s falando + 6 chamadas. Guarda só os números da voz, nunca a gravação.

## Conselheira, apresentações e controle (27/12/2026)
- **Apresentar**: `js/apresenta.js` + `js/apresenta-dados.js` (textos, fotos de `kit/telas` e preços iguais a `docs/PADRAO-ORCAMENTO-HR.md`). "Apresenta o sistema da padaria para a Loja X". Link para o cliente: `apresentar.html?s=padaria&loja=Nome&preco=1`. Só entra o que aparece nas fotos.
- **Conselheiro**: `js/manual.js` busca trechos de `docs/` e o Gemini responde com pesquisa no Google; mostra as fontes. Sem chave, mostra o trecho do manual.
- **Voz** (`js/voz.js`): de homem, por decisão do Hangel (27/12). Não imita ator nem dublador. 1) apresentação usa fala gravada (Antônio, `sexta/voz`; roteiro `midia/roteiro-sexta.json`; falas novas: `ferramentas/falas-sexta.py` → robô "Gerar voz" → copiar do ramo `midia-voz`, atualizar `lista.json`); 2) conversa usa a voz natural do Gemini com a chave dele (limite grátis); 3) senão, a do aparelho. Teste: `testes/sexta-voz.py`.
- **Memória**: `lembrar`/`esquecer`, só no aparelho (`sx_memoria`); não guarda senha, cartão nem CPF.
- **Notebook (Ajudante versão 2)**: brilho, janelas, slides, música, estado, procurar e abrir documento, digitar, ver a tela, suspender, reiniciar, desligar. Lista fechada, sem comando livre. Graves, digitar e ver a tela pedem o "sim". Quem tem a versão 1 precisa baixar de novo.
- **Celular**: `SextaNativo.celular(acao, valor)`: lanterna, som, música, alarme, timer, bateria. Não mexe dentro de outros aplicativos (exigiria a permissão de Acessibilidade, que bancos bloqueiam).
- O workflow Android só publica o APK a partir da `main`; outro ramo só monta e testa.

Falta: ler conversas do WhatsApp da HR Smart (precisa de número na Cloud API + worker), postar direto no Instagram (precisa de conta profissional ligada a página do Facebook + Graph API), controle do celular Android.

## App Android (`android-sexta/`, dez/2026)
- Java puro + Picovoice (`porcupine-android` 4.0.2 = palavra "Sexta-feira" dentro do celular; `eagle-android` 3.0.2 = só a voz do Hangel). APK gerado pelo workflow `sexta-android.yml` → Release `sexta-android` (`Sexta-feira.apk`). Chave de assinatura fica no cache do Actions (`sexta-assinatura-v1`); se o cache sumir, desinstalar e instalar de novo.
- `EscutaService` (serviço com microfone, tela apagada): Porcupine → grava até silêncio → Eagle confere a voz (limiar 0,55) → WAV em base64 → `sextaAudio()` numa página escondida (`?app=android&servico=1`), que transcreve com o Gemini e roda o mesmo cérebro. Fala pelo TTS do Android (`Fala`).
- `window.SextaNativo` (`Ponte`): falar, ouvirResposta (sim/não sem chamar), abrir, abrirApp, status, escuta, salvarChavePico, escolherPalavra, cadastrarVoz, soMinhaVoz, bateria. `window.desktop.abrirExterno` faz o login do Google pelo Chrome (igual aos programas de Windows).
- AccessKey e o arquivo `.ppn` ficam só no celular (nunca no repositório). Com a tela apagada, abrir app/WhatsApp vira aviso pra tocar (o Android não deixa abrir sozinho).
