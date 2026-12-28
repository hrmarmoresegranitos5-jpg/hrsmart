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
- **Sem internet:** cópia no IndexedDB, mudanças vão por campo (duas pessoas no mesmo cadastro não se apagam), estoque soma e subtrai, acordo entra inteiro ou não entra. Ao voltar, chega só o que mudou.
- **Reaproveita** `app.js`, `extra.js`, `mais.js`, `pro.js`, `nucleo.js`, `padrao.js`, `pc.js` com `window.REAL`. `ponte.js` troca as frases que seriam mentira (religou, avisou); `real.js` tira o que é simulado e põe primeiros passos, equipe, trazer clientes, caixas, cortar e religar, histórico. Mudou um arquivo da demonstração: rode também `testes/provedor-sistema.py` e suba `VER` em `base.js`, `?v=` do `index.html` e o cache dos dois `sw.js`.
- **Ainda não tem:** cortar e religar sozinho (IXC ou MikroTik), baixa automática do Pix, WhatsApp oficial com a atendente, NFCom, foto na nuvem, aviso com o aplicativo fechado.
- **Testes:** `node testes/provedor-regras.mjs` e `WRANGLER=... python3 testes/provedor-sistema.py [pasta]`. O login de teste só existe com `TESTE_LOGIN`, que nunca entra no `wrangler.toml`.
- **Página do cliente (`sistema/c/`):** link com 22 letras sorteadas, depois do `#` (não entra em registro de servidor). Vai junto na cobrança e em Página do cliente, na ficha. Mostra fatura com multa e juros, Pix com a chave do provedor, visita, queda no bairro e contrato. O servidor (`Empresa.cliente`) devolve só primeiro nome, plano e valores daquele cliente e aceita três coisas: avisar que pagou (`diz`), abrir um chamado por vez e assinar o contrato mandado (`pede`, CPF escondido em parte). "Já paguei" não dá baixa: alguém confere no banco. Trocar o link corta o antigo; a chave em Ajustes desliga todos.
