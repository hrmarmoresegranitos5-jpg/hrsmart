# Sexta-feira (assistente de voz da HR Smart)

Endereço: **hrsmart.app.br/sexta/** (demo: `?demo`). Helena continua sendo da HR Mármores; a Sexta-feira é só da HR Smart.

- **Ouvir**: reconhecimento de voz do Chrome/Edge (`webkitSpeechRecognition`, pt-BR, contínuo). Palavra de chamada "Sexta-feira" (`CHAMADA`); sem resto da frase, bipa e espera 9 s pelo comando.
- **Entender**: Gemini grátis com ferramentas (`FERR`); chave só no aparelho (`sx_ia_chave`). Sem chave, `semIA()` entende os pedidos principais.
- **Falar**: `speechSynthesis` (voz pt-BR escolhida em Ajustes). O microfone pausa enquanto ela fala.
- **Dados**: os mesmos do painel (`/hrsm`, `/hrsm_clientes`, `/hrsm_cobrancas`, `/hrsm_pedidos`), login Google só para admins de `hrsm/config`. Só grava `enviadoEm/envios` ao cobrar (igual ao painel). **Nunca marca pagamento.**
- **Confirmação**: `cobrar_cliente` e `enviar_whatsapp` passam por `pedir()` → botões ou "sim/não" por voz → abre o WhatsApp com o texto; o Hangel ainda aperta enviar.
- **Ajudante do PC** (`ajudante/`): Python padrão, escuta só em 127.0.0.1:7457, aceita só as origens da HR Smart + código (`X-Sexta-Token`). Abre programas/pastas da lista (`%APPDATA%\SextaAjudante\config.json`), links https/whatsapp:, volume, bloquear, print. Registro em `registro.txt`. Instalação: `instalar-ajudante.bat` (instala Python pelo winget se faltar e liga junto com o Windows).

Falta: ler conversas do WhatsApp da HR Smart (precisa de número na Cloud API + worker), postar direto no Instagram (precisa de conta profissional ligada a página do Facebook + Graph API), controle do celular Android.

## App Android (`android-sexta/`, dez/2026)
- Java puro + Picovoice (`porcupine-android` 4.0.2 = palavra "Sexta-feira" dentro do celular; `eagle-android` 3.0.2 = só a voz do Hangel). APK gerado pelo workflow `sexta-android.yml` → Release `sexta-android` (`Sexta-feira.apk`). Chave de assinatura fica no cache do Actions (`sexta-assinatura-v1`); se o cache sumir, desinstalar e instalar de novo.
- `EscutaService` (serviço com microfone, tela apagada): Porcupine → grava até silêncio → Eagle confere a voz (limiar 0,55) → WAV em base64 → `sextaAudio()` numa página escondida (`?app=android&servico=1`), que transcreve com o Gemini e roda o mesmo cérebro. Fala pelo TTS do Android (`Fala`).
- `window.SextaNativo` (`Ponte`): falar, ouvirResposta (sim/não sem chamar), abrir, abrirApp, status, escuta, salvarChavePico, escolherPalavra, cadastrarVoz, soMinhaVoz, bateria. `window.desktop.abrirExterno` faz o login do Google pelo Chrome (igual aos programas de Windows).
- AccessKey e o arquivo `.ppn` ficam só no celular (nunca no repositório). Com a tela apagada, abrir app/WhatsApp vira aviso pra tocar (o Android não deixa abrir sozinho).
