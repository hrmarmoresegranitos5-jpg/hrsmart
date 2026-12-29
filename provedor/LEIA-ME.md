# Provedor de internet (demonstração, 27/12/2026)
Painel, técnico, aplicativo do cliente e site no mesmo endereço (`#/p`, `#/t`, `#/c`, `#/s`). Primeira marca: CactusNet (`lojas/cactusnet.js`; outra marca = copiar esse arquivo, trocar os dados e o script no `index.html`).
Tudo é exemplo e fica só no aparelho (`dados.js`, localStorage `prov-demo-*`). Regras que o teste confere: suspender só com 15 dias do aviso (Anatel, RGC), pagou = religa, confiança 3 dias 1 vez por mês, visita pronta baixa o estoque e cria o cliente.
**Falta para uso real:** login e banco na nuvem com regras; Pix do banco com baixa automática; ligação com o MikroTik/OLT para suspender e religar; nota fiscal (NFCom); envio dos avisos por WhatsApp; importar os clientes do sistema atual.
Teste: `python3 testes/provedor.py [pasta dos prints]`. Vídeo: `midia/video-cactusnet/`.

**Telas novas (27/12, `extra.js` e `extra.css`), pensadas para quem já usa outro sistema**. A ideia é ficar por cima do IXC, não trocar: rede, NFCom e Anatel continuam lá (`sistema` em `lojas/cactusnet.js`; vazio esconde essa parte).
- **Pergunte ao sistema:** responde por regras com os dados do aparelho, escrito ou falado. **Atendente:** simulação por regras; o que ela faz (chamado, prazo, passar para uma pessoa) muda o painel. **Troca de plano é pedido:** quem confirma é a equipe. **Outro número:** pede o CPF antes de qualquer dado, 3 tentativas, e o CPF não fica escrito. O porquê e os custos da Meta estão em `PESQUISA-ATENDENTE.md`. Na instalação entram a IA e o WhatsApp de verdade.
- **Cuidar:** sinal de hoje contra 30 dias atrás (3 ou mais clientes da mesma caixa = problema na caixa) e quem pode cancelar. Precisa do histórico de sinal da OLT ou do IXC para funcionar de verdade.
- **Crescer:** portas livres, quem usa 90% do plano, chamar de volta. **Ligações:** divisão com o IXC e lista de clientes em CSV, só no aparelho, sem CPF, some no dia seguinte.

**Ao vivo e funções novas (27/12, `mais.js`, `vivo.js`, `vivo.css`).** Pesquisado em IXC (régua de cobrança, vendedor na rua, acesso remoto ao aparelho), Beesweb (tempo real, histórico de quem mexeu) e MK-Auth (central do assinante, velocímetro, hotspot).
- **Ao vivo (`#/v`):** a rede em movimento; "Simular fibra rompida" acha o ponto pela ordem das caixas (`troncos` em `lojas/*.js`), cria a queda e o chamado para o técnico mais perto. O movimento e o tempo são roteiro de demonstração.
- **Raio-X, turbo, senha e canal do Wi-Fi:** de verdade precisa de aparelho com TR-069 ou da OLT. **Cobrança automática:** precisa do WhatsApp oficial. **Vales de Wi-Fi:** precisa do MikroTik com hotspot.
- **Já funcionam só com os dados:** cobrar em sequência, organizar o dia, vender na rua (distâncias de exemplo, 1 ponto = 4 m), buscar aparelhos, "E se..." e histórico.

**Tempo real de verdade e funções principais (27/12, `tempo.js`, `pro.js`, `tempo.css`, `qr.js`; servidor em `provedor-worker/`).**
- **Ligar outros aparelhos:** cria uma sala (código de 10 letras, 1 Durable Object) e mostra o QR para cliente, técnico, painel ou site. Cada mudança vai por registro; sem internet o aparelho guarda (`prov-sujo`) e manda ao voltar. O último que mexe no mesmo registro vale. Some 24 h depois do último uso ou em "Desligar todos".
- **Só dados de exemplo:** não tem login, por isso lista importada não entra na sala e a chave Pix fica só no aparelho. Sistema de cliente de verdade precisa de login e regras (PADRAO-HR-SMART), não deste servidor.
- **É de verdade:** quem está ligado, quem caiu (5 s sem responder; testar com modo avião), conversa cliente/escritório, velocidade medida (até 80 MB), GPS do técnico (só com a tela aberta, não é guardado), assinatura do contrato com código SHA-256, Pix copia e cola e QR com a chave do dono, carnê em A4, contas a pagar.
- **Ainda simulado:** luz da fibra, "Passando na rede", fibra rompida, sinal, Raio-X, canal, turbo e aparelhos da casa. **Equipe** esconde as telas, mas quem garante o acesso é o servidor da versão instalada.
- **MikroTik:** gera `.rsc` para PPPoE (perfis, clientes, bloqueio, vales). Nunca foi importado em um MikroTik real: testar fora da rede. A senha de cada cliente fica no aparelho (`prov-ppp`).
- **Contrato:** modelo de exemplo; o texto final é do advogado do provedor.
- Testes: `testes/provedor.py` e `WRANGLER=... python3 testes/provedor-aovivo.py` (3 aparelhos passando pelo servidor). Publicar o servidor: `.github/workflows/provedor-nuvem.yml`, sozinho ao mudar `provedor-worker/`.

**Padrão HR conferido (27/12, `padrao.js`, `padrao.css`, `privacidade.html`, `manifest.json`).** Teste: `python3 testes/provedor-padrao.py [pasta]` (robô em todos os botões, contraste 4,5:1 na tela pronta em claro, escuro, 30/50/70%, logo e liso, letra de 14 px, 360 px).
- Feito: abertura (55), ajuda de uma linha em toda tela (49), funções liga/desliga (50), vidro com 3 modos (59), Ir para (53), gestos (62), segurar para apagar (36), cliente lembrada (64), cantos (43), aviso que espera a janela fechar (61), CPF no carnê, número de resumo abre a lista, teclado do celular, cópia dos dados, Meus dados, apagar sem quebrar relatório, aceite com data, privacidade, instalar.
- Só na versão instalada: login e regras no servidor, PIN, sessões, avisos com o aplicativo fechado, pedido de melhoria para a HR Smart (51), CNPJ e endereço no rodapé, contrato com o provedor.

**Computador (27/12, `pc.js`, `pc.css`), a partir de 1100 px.** O Hangel avisou que o dono deve usar mais no notebook ou computador: tela nova do painel nasce pensando em 1366×768 e depois no celular.
- Clientes e atrasados em tabela (ordena no título), ficha ao lado da lista, quadro de visitas para arrastar (`EXTRA.poeVisita` escolhe a próxima hora livre), menu em grupos, F2/F4/F6/F7/F8/F9, setas e Enter, Ao vivo em outra janela, instalar pelo Chrome ou Edge.
- Teste: `python3 testes/provedor-pc.py [pasta]`.

**Dia a dia de dono e funcionário (27/12, `nucleo.js`, `nucleo.css`).** Não depende de equipamento nem de banco.
- Cadastrar e editar cliente (instalar ou já com internet), receber no balcão (Pix, dinheiro com troco, débito, crédito, multa 2% e juros 1% ao mês, desconto até 10% sem o dono), recibo de bobina ou WhatsApp, desfazer no mesmo dia.
- Caixa: abrir, retirar, colocar, fechar contando a gaveta (`cx`, `movs`, `cxs`). Dinheiro sem caixa aberto abre com zero.
- Faturas do mês em lote (id = ano, mês e cliente: não repete), cobrança avulsa, mudar vencimento, acordo com entrada e até 6x (as antigas saem de `faturas` e ficam em `acordos.orig`).
- Atendimento com protocolo, ficha em abas (Dados, Faturas, Histórico), observações, planos (aumento só para cliente novo cria outro plano e marca o velho com `velho`), técnicos, "Não deu para fazer", cancelamento com motivo, quatro relatórios com impressão e planilha.
- **Falta para uso real:** CPF no cadastro (só com login e regras), baixa automática, foto da instalação na nuvem.
- Teste: `python3 testes/provedor-nucleo.py [pasta]`, contas conferidas à parte. A atendente segue `PESQUISA-ATENDENTE.md`.

**Versão instalada (27/12, `sistema/`, servidor em `provedor-worker/empresa.js`, `regras.js`, `login.js`).** Endereço: `hrsmart.app.br/provedor/sistema/`. A demonstração continua igual em `/provedor/`.
- **Liberar um provedor:** a HR Smart abre `/provedor/sistema/?hr`, entra com o e-mail de administrador (`hrsm/config.admins`), escreve nome do provedor e e-mail do dono e manda o acesso no WhatsApp. No mesmo lugar dá para pausar.
- **Login:** Firebase Auth (Google ou e-mail e senha com e-mail confirmado). O dono libera a equipe pelo e-mail em Equipe. Tirou o acesso, a sessão cai e a cópia sai do aparelho.
- **Banco:** um Durable Object SQLite por provedor (`Empresa`) e um índice (`Registro`). Recuperação de até 30 dias pelo próprio Cloudflare (PITR), que ainda não foi treinada.
- **Regras no servidor (`regras.js`):** cada pessoa só recebe o que pode ver; baixa de fatura só com `cob`; fatura paga não se altera; desfazer só no dia ou o dono; desconto acima de 10% só dono ou `din`; caixa fechado não se reescreve; chave Pix e equipe só o dono. Histórico no servidor, sem apagar.
- **Menos trabalho** (28/12, `conta.js` faz as contas, `facil.js` é a tela): **colar dados** (a mensagem do cliente preenche o cadastro; CPF nunca é guardado por aqui); **mensagens** prontas com nome, valor e plano, mais as da equipe (`frases`); **desconto de queda** (`creds`, um por cliente e por queda, id fixo: não repete), mensalidade ÷ 43.200 × minutos, pelas quedas encerradas e pelos chamados "Sem internet" terminados, com prazo até o segundo mês (RGC, art. 66); uma pessoa confirma e entra ao gerar as faturas (`fatura.desc`); **pausa por viagem** (`cliente.pausa`, situação `pausado`), 30 a 120 dias, em dia, uma por ano (RGC, art. 81), fatura só pelos dias usados (`fatura.pro`), volta sozinha na data quando alguém com acesso abre o sistema. O servidor confere o valor do desconto. Confirmar as regras com o advogado do provedor. Testes: `testes/provedor-conta.mjs` e `testes/provedor-facil.py`.
- **Dinheiro que chegou** (`extrato.js` lê e compara, `chegou.js` é a tela; menu Pix recebidos): traz o extrato OFX ou CSV, sugere de quem é (nome e valor), e a pessoa confirma. Valor igual sozinho nunca vira baixa. Pagou por outra pessoa: escolhe uma vez e o sistema lembra (`cliente.pag`). O CPF do extrato não é guardado. No servidor, um Pix (`fatura.ch`) só paga a baixa dele, e `via: 'Banco'` só o servidor pode gravar. **Falta ligar:** banco direto (Pix com código por fatura, aviso do banco no servidor, depende da conta do cliente) e e-mail (um filtro no Gmail dele encaminha só os avisos do banco para um endereço da HR Smart; nunca ler o Gmail pela API, porque o Google exige auditoria anual). Na demonstração os dois aparecem marcados como Exemplo. Testes: `testes/provedor-extrato.mjs` e `testes/provedor-chegou.py`.
- **Cópia e volta:** Ajustes › Seus dados baixa tudo num arquivo e traz de volta o que falta (só o dono; `volta` em `empresa.js`). Nunca troca o que existe, não mexe em empresa, equipe nem ajustes, e o que foi apagado a pedido do cliente não volta (fica só o histórico, sem nome). As fotos não vão no arquivo.
- **Sem internet:** cópia no IndexedDB, mudanças vão por campo (duas pessoas no mesmo cadastro não se apagam), estoque soma e subtrai, acordo entra inteiro ou não entra. Ao voltar, chega só o que mudou.
- **Reaproveita** `app.js`, `extra.js`, `mais.js`, `pro.js`, `nucleo.js`, `padrao.js`, `pc.js` com `window.REAL`. `ponte.js` troca as frases que seriam mentira (religou, avisou); `real.js` tira o que é simulado e põe primeiros passos, equipe, trazer clientes, caixas, cortar e religar, histórico. Mudou um arquivo da demonstração: rode também `testes/provedor-sistema.py` e suba `VER` em `base.js`, `?v=` do `index.html` e o cache dos dois `sw.js`.
- **Ainda não tem:** cortar e religar sozinho (IXC ou MikroTik), baixa automática do Pix, WhatsApp oficial com a atendente, NFCom, aviso com o aplicativo fechado.
- **Testes:** `node testes/provedor-regras.mjs` e `WRANGLER=... python3 testes/provedor-sistema.py [pasta]`. O login de teste só existe com `TESTE_LOGIN`, que nunca entra no `wrangler.toml`.
- **Página do cliente (`sistema/c/`):** link com 22 letras sorteadas, depois do `#` (não entra em registro de servidor). Vai junto na cobrança e em Página do cliente, na ficha. Mostra fatura com multa e juros, Pix com a chave do provedor, visita, queda no bairro e contrato. O servidor (`Empresa.cliente`) devolve só primeiro nome, plano e valores daquele cliente e aceita três coisas: avisar que pagou (`diz`), abrir um chamado por vez e assinar o contrato mandado (`pede`, CPF escondido em parte). "Já paguei" não dá baixa: alguém confere no banco. Trocar o link corta o antigo; a chave em Ajustes desliga todos.
- **Régua (`sistema/regua.js`):** diz qual aviso cada fatura recebe hoje (3 dias antes, no dia, 3, 7 e 12 depois) e escreve o texto. Cada aviso sai uma vez (`av` na fatura), nunca dois no dia, e fica de fora quem pagou, disse que pagou (`diz`), pediu prazo (`prom`) ou foi liberado na confiança. O de 7 dias começa a contar os 15 dias (Anatel). Hoje a equipe toca em enviar, um por cliente. **Envio sozinho ainda não existe:** com o WhatsApp oficial, o servidor importa este mesmo arquivo num agendamento e manda por modelo aprovado pela Meta. Fatura vencida leva só o link, porque lá o valor com multa está sempre certo.
- **Site (`sistema/site/?p=provedor`):** desligado até o dono ligar em Ajustes. Mostra planos e se chega no bairro, sem número de portas nem cliente. O pedido vira chamado de instalação com data do aceite. Proteção: campo escondido, 6 pedidos por hora por conexão, 100 por dia por provedor, um pedido aberto por telefone.
- **Nota da visita (`notas/`):** o cliente dá na página dele até 15 dias depois, uma vez. Ninguém da equipe muda, e o técnico não recebe. De 1 a 3, o escritório é avisado.
- **Fotos da visita:** o técnico tira até 8 por visita, mesmo sem internet (IndexedDB `provrf-*`, sobe depois). Reduz para 1280 px e refaz a imagem, o que tira a localização escondida. No servidor a imagem fica na tabela `foto`, fora da sincronia, e só desce ao abrir; o registro `fotos/<id>` sincroniza. Só dono ou Ajustes apaga; apagar os dados do cliente apaga as fotos.
- **Quem pode sair (`P.segurar`):** soma nota baixa sem resolver, "Quer cancelar" no atendimento, chamados em 90 dias, atraso e sinal fraco. A partir de 3 pontos entra na lista. "Já falei" tira por 15 dias.
- **Indique e ganhe:** desligado até o dono ligar (precisa também do site). O link leva um código que não mostra quem indicou. O prêmio só aparece depois que o amigo paga a primeira fatura, e quem dá é o dono ou Ajustes.
- **Regra nova no servidor:** só dono, `aj` ou `din` muda o valor de fatura; atendente só apaga fatura dentro de um acordo, e o acordo não pode ficar mais de 10% abaixo do que era devido.
- **Avisos (`sistema/avisos.js`, `provedor-worker/avisar.js`):** flutuante com selo do tipo, toca e abre o assunto, "mais 2" quando há fila; sino que lê dos próprios dados (4 dias); som opcional; e Web Push com o sistema fechado, uma chave VAPID por provedor, criada e guardada no servidor. Cada aparelho escolhe o que quer, e o servidor confere a permissão na hora de mandar. Na tela bloqueada nunca vai nome, telefone, endereço nem comentário. Às 8h (menos domingo) avisa quantas cobranças estão prontas, com a mesma `regua.js`. iPhone: só com o sistema instalado na tela de início.

**Cuidado do sistema (28/12, v22).** Vale na demonstração e na versão instalada.
- **Versão e atualização sozinha** (`E.selo` e `E.ocupado` em `padrao.js`, peça `kit/loja`): selo da HR no menu, em Mais, em Ajustes e na tela do técnico. Entra na versão nova só com o sistema parado. Não atualiza com janela aberta, câmera ou escolha de arquivo, planilha sendo conferida, assinatura, apresentação ou campo escrito. A página do cliente e o site não têm selo (abrem sempre da internet).
- **Aviso de erros** (`kit/erros/erros.js`, com `data-v` porque aqui não há módulo): painel, página do cliente e site. Precisa do `avisos-worker` publicado com `provedor` na lista; antes disso o servidor recusa e nada aparece no painel.
- Mudou a versão: além de `VER`, `?v=` e os dois `sw.js`, suba `VERSAO` em `padrao.js` e o `data-v` das quatro páginas. `testes/provedor-versao.py` confere se estão iguais.

**Teste grátis automático (29/12, v23).** Pedido do Hangel: a pessoa se cadastra e entra na hora, por 7 dias.
- `telaTeste` em `sistema/base.js` › `POST /teste` (`worker.js`, `Registro.testa`). Um por e-mail e um por WhatsApp, 3 por dia por internet, 40 por dia no total. O prazo (`ate`, em `Empresa.info`) é contado no servidor (`vale()`): acabou, derruba quem está ligado e fecha página do cliente, site e avisos. Os dados ficam.
- `/provedor/sistema/?hr`: Mais 7 dias, Virou cliente (tira o prazo), Pausar. Provedor criado ali não tem prazo.
- Aviso no celular do Hangel: `/hr/provedor` no `avisos-worker`, que confere com `/minhas` antes de avisar.
- **Instalar a demonstração:** sem `hr_instala` no aparelho não há manifest nem botão; quem liga é o botão em `?hr`. O navegador ainda deixa criar atalho pelo menu: a trava de verdade é o login do sistema instalado.
- **Falta:** assinatura no cartão (Mercado Pago, conta pessoa física). Pix automático só com CNPJ. Testes: `testes/provedor-sistema.py`, `testes/provedor-aviso-teste.mjs`.

**Convite e aparelhos autorizados (29/12, também na v23).** Decisão do Hangel: um link só para instalar, e a segurança no acesso, não no ícone.
- **Convite:** `?hr` › Novo cliente (nome, dono, WhatsApp, logo, 7 dias ou já cliente) › link `#convite=<22 letras>`. Um uso, 7 dias, dá para cancelar. Sem login só mostra nome e logo; a pessoa confirma com qual e-mail vai ficar dono. Sem convite, cai no teste grátis.
- **Instalar:** `vaiAbrir` em `base.js` mostra a tela de instalar no primeiro acesso pelo navegador, antes de ligar no servidor, porque no iPhone o ícone e o Safari contam como dois aparelhos.
- **Aparelhos** (`disp` e `aparelho()` em `empresa.js`): até 3 por pessoa (muda no painel, 1 a 10); parado 60 dias sai da conta. No limite, a pessoa tira um dos dela. O dono vê e desconecta em Equipe; o aparelho apaga a cópia e sai da conta assim que tiver internet. Aparelho novo avisa o dono na tela e no celular.
- Quem tem a senha entra de novo depois de desconectado: celular perdido pede também troca de senha.
- Teste: `WRANGLER=... python3 testes/provedor-convite.py [pasta]`.

**Demonstração completa (29/12, v24).** Pedido do Hangel: tudo funcionando para mostrar ao Anderson. `mostra.js` e `mostra.css` só carregam na demonstração (o sistema instalado não tem).
- **Veja funcionando** (`p/mostra`): atraso, cobrança, corte aos 15 dias, Pix, baixa, internet de volta e nota, com o celular do cliente ao lado. Muda os dados da demonstração de verdade.
- **Cortar e religar** (`p/corte`) e **Notas fiscais** (`p/notas`). Todas dizem "Exemplo"; a nota sai "SEM VALOR FISCAL". Não tirar esses avisos.
- Teste: `testes/provedor-mostra.py`.

## Baixa automática pelo Mercado Pago (v25)
- Código: `provedor-worker/banco.js`. O dono liga a própria conta em Ajustes (OAuth com PKCE). O dinheiro cai na conta dele.
- Um Pix por fatura, com valor calculado no servidor. O aviso assinado só acorda o servidor, que confere o pagamento na API antes da baixa. Repetição não duplica. Se o aviso falhar: a página do cliente, o botão Conferir agora e a rotina das 8h conferem.
- Fatura já paga, valor diferente ou fatura mudada: o Pix entra em Pix recebidos para uma pessoa decidir.
- Religar muda só o sistema; o equipamento continua em Cortar e religar.
- Fica escondido até existirem os três segredos no GitHub (`PROV_MP_APP`, `PROV_MP_SEGREDO`, `PROV_MP_AVISO`) e a Action "Publicar provedor ao vivo" rodar de novo. No aplicativo do Mercado Pago: URL de volta `https://hrsmart-provedor.giliardhangel18.workers.dev/mp/volta`, PKCE ligado, webhook `https://hrsmart-provedor.giliardhangel18.workers.dev/mp/aviso`, evento Pagamentos. Trocar `PROV_MP_SEGREDO` obriga cada provedor a ligar de novo.
- Teste: `testes/provedor-banco.py` usa um Mercado Pago de mentira. A conta real ainda não foi testada.

## Apresentação completa com voz (v26, só na demonstração)
- `provedor/palestra.js` e `palestra.css`. Menu › Apresentação, ou direto em `#/apresentar`. Completa (4 min) ou Rápida (2 min). Usa as telas de verdade e, ao sair, devolve os dados de exemplo.
- Falas em `CENAS`. Mudou uma fala: `python3 testes/provedor-palestra.py --roteiro`, rode a Action "Gerar voz dos videos" com `roteiro=provedor`, copie os mp3 do ramo `midia-voz-provedor` para `kit/apresentacao/voz/` e inclua os códigos em `lista.json`.
- As falas avisam que corte no equipamento e nota fiscal são ligados na instalação. Não tirar.

## Ao vivo por satélite (v26, só na demonstração)
- `provedor/satelite.js` e `satelite.css`; ruas e caixas de exemplo em `lojas/ruas-cactusnet.js` (traçado © OpenStreetMap). Botão Satélite no Ao vivo, só no aparelho liberado para instalar.
- Imagem: Google Maps. A chave é colada na tela e fica só no aparelho (`hr_mapa`), nunca no repositório. Para testar: Maps Demo Key, grátis, sem cartão, com limite por dia e só para protótipo. Cliente de verdade precisa de chave comum, com faturamento e limite de uso.
- Lugar da casa: `cliente.geo`, marcado em Mudar de casa. Sem isso, um lote de exemplo. No sistema de verdade ainda falta: marcar o lugar na instalação, pelo GPS do técnico, e guardar no servidor.
- Teste: `testes/provedor-satelite.py` usa um Google de mentira. A foto real ainda não foi testada.
