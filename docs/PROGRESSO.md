# Progresso (estado em 12/12/2026)
- 16/12/2026: Pedido Certo fase 1 publicado em `pedidocerto/` (demonstração completa, padrão HR Smart aplicado no que não depende do Firebase).
- **Barbearia**: no ar (web v115+, programa Windows 1.3.0). Agenda, caixa, clientes, fidelidade, comissões, WhatsApp da Bia, avisos push, botão "Produto agindo", barbeiro vê só Início/Minha agenda/Mais, importação de planilhas de caixa (com correção de ano e "Tirar o histórico das planilhas").
- **Mercadinho**: no ar em demonstração (Doce Lar). PDV com leitor e balança, estoque, "Chegou mercadoria" (30* + bipe), fiado, caixa, relatórios, app do dono, programa Windows. Busca de produto por código em várias fontes (v23).
- **Painel**: clientes, mensalidades/bloqueio, convites, implantação (.xlsx de caixa), links de demonstração, botão de copiar regras.
- **Site HR Smart**: no ar com botões de teste de cada sistema.

## 2026-12-13 — Erro "INTERNAL ASSERTION FAILED" no painel
- Painel agora usa cache em memória (`window.FB_SEM_CACHE` no painel/index.html) e o db.js apaga o cache corrompido e recarrega sozinho (1x a cada 5 min). painel v52, db.js?v=72.

## 2026-12-13 — Boas-vindas na barbearia
- Apresentação guiada na 1ª vez de cada pessoa (dono/atendente/barbeiro) por aparelho (`boasVindas`, chave `bb_bv_<bid>_<papel>`); dono recebe passo a passo de serviços/minutos, horários/equipe, conectar WhatsApp + assistente e link. "Ver a apresentação de novo" em Ajustes. v117. Textos "Breno" fixos trocados por atendCurto().
- 2026-12-13: painel com a logo da HR Smart (SVG em partes, `logoHR()`), abertura animada (`tirarBoot` espera 1,6 s), login e app com entrada em cascata; menu do celular em 6 colunas. v56.
- 2026-12-13: abertura da barbearia refeita (intro.js/css): só anima quando sabe a marca (cache ou dados), nunca mostra logo genérica; sem logo usa monograma com as iniciais; lê a barbearia também pelo subdomínio. Ícone padrão novo (poste de barbeiro dourado, icons/icone-padrao.svg). v118.
- 2026-12-13: barbearia sem logo do cliente = marca HR Smart (abertura `.ehr` e ícones icons/hr-*.png); com logo, abertura e ícone do cliente (manifesto gerado com a logo em `marcaDaBarbearia`). Painel: ícones renomeados para hr-192/hr-512 (força o celular a atualizar o ícone). barbearia v119, painel v57.
- 2026-12-13: mercadinho v25: aviso "Limpar e abrir de novo" (com o erro) se a abertura passar de 10 s; abertura da demonstração mostra o nome certo (padaria) e não herda a loja de outra demo; autorreparo do cache do Firebase (só online e sem venda pendente). ATENÇÃO: `node --check` não pega erro de sintaxe destes módulos; conferir no navegador (Playwright + CDP Runtime.exceptionThrown).
- 2026-12-14: padaria v26: tela **Produção** (fornadas e sobras em estoque_movs tipo producao/perda via API.movProducao; sugestão "fazer amanhã" = média 7 dias +5%); Pix sem virar a tela (imprimir QR no cupom, mandar no WhatsApp, copiar código). Demo da padaria com fornadas de hoje.
- 2026-12-14: Barbearia/WhatsApp: cartão de conexão arrumado no celular; chave 'Bia atende/desligada' em cada conversa (o atendente escolhe quem a assistente responde). v120.
- 2026-12-14: Barbearia: ao pedir atendente a assistente diz só 'chamei um atendente' (sem nome). A assistente precisa ser ligada todo dia (assistente.ligadaDia) e desliga sozinha à meia-noite; demo segue ligada. v121.
- 2026-12-14: Barbearia: pelo celular da barbearia, '#assumir' desliga a assistente no cliente e '#bia' liga (comando apagado); resposta da equipe pelo celular entra no histórico e pausa a assistente. Programa do Windows 1.4.0 (zap:eu / zap:apagar). Site v122.
- 2026-12-14: Barbearia: chave 'Assumir conversa' junto do campo de resposta da conversa (liga = equipe atende e Bia para; desliga = Bia volta). Faixa do topo só informa. v123.
- 2026-12-14: Barbearia/WhatsApp no celular: conversa aberta em tela cheia (como o WhatsApp), cabeçalho e botões numa linha só, nada cortado. v124.
- 2026-12-14: Barbearia: fila automática pelo WhatsApp (avisosFila): aviso quando o barbeiro começa o corte de quem está na frente, aviso 10 min antes com hora limite (fim + tolerância), e passa a vez pra quem já está na barbearia se não chegar (fica logo atrás; na 2ª vez sai da fila). Respostas 1 Estou indo / 2 Cheguei / 3 Desisti. Botão Chegou na fila. Máx. 3 mensagens por vez, 6 no dia. v125.
- 2026-12-14: Barbearia: no computador do balcão o Caixa mostra só o dia (Mês/6 meses/Ano/Pagamentos só no celular do dono, mesmo com o administrador entrado). Barbeiro ganhou 'Seus ganhos' (Dia/Mês/Ano) só com a parte dele. v126.
- 2026-12-14: Barbearia: computador abre travado como balcão também no navegador (antes só no programa do Windows) quando a barbearia já tem senha do balcão; aviso 'Travar como balcão' em qualquer computador. v127.
- 2026-12-14: Barbearia: botão 'Sair do administrador' na barra lateral do computador (dono, fora do modo balcão): cria a senha se não tiver e trava na tela do atendente. v128.
- 2026-12-14: mercadinho v27: bipar um código não cadastrado fora do caixa abre o cadastro já com o código (e busca o nome); antes só mostrava aviso.
- 2026-12-14: mercadinho v28: demonstração geral (?demo) com a cara do Sistema HR (Mercadinho HR, sem logo/nome de cliente); trocar de apresentação recomeça os dados de exemplo. A do Jacob continua em ?demo&loja=Doce%20Lar.
- 2026-12-14: mercadinho v29: Modo PDV (frente de caixa): tela só de bipar, total gigante, barra de teclas F2–F12; F12 = Fiscal (senha do dono) com cadastrar, mudar preço, cancelar item/venda, abrir painel, desligar PDV; código não cadastrado no PDV: 'Chamar fiscal e cadastrar'. Senha da demo: 1234.
- 2026-12-14: mercadinho v30: venda em espera (F3): guarda a venda com nome/lembrete, libera o caixa, retoma depois (troca com a venda aberta), descartar pede fiscal; aviso ao fechar caixa com vendas em espera; selo '⏸ N em espera' no PDV.
- 15/12 Mercadinho v31: ajuda compacta no caixa (cabe em 1366×768).
- 15/12 Mercadinho v32: Padrão HR Smart (PIN PBKDF2 + bloqueio, consentimento no fiado, exclusão com anonimização, cópia de tudo).
- 15/12 Mercadinho v33: página de privacidade e termos (link na entrada e em Ajustes).
- 2026-12-16: mercadinho/padaria v26/v37 (sw v37): tema claro seguindo o celular (cor da loja com texto escuro no claro: `--verde-tx-l`), vidro claro na barra; barra do celular com no máximo 5 itens (padaria: Vender, Encomendas, Produção, Produtos + Mais); título curto no celular; total/Finalizar com fundo sólido (não mostra o "Caixa livre" por trás); demonstração não mostra a mensalidade vencida; ajuda e "Computador da padaria" no ramo certo. Varredura kit/contraste.js vazia nos dois temas, 390 e 1366, sem erro no console.
- 2026-12-16: mercadinho js v38: em "Produto não cadastrado" o caixa também vê "Cadastrar agora (senha do dono)" (antes só "Vender agora").
- 2026-12-16: v41: programa do Windows sem impressora escolhida usa a térmica que achar e nunca imprime no 'Print to PDF' (avisa para instalar o driver).
- 2026-12-16: v43 + programa Windows 1.0.2: mini impressora Bluetooth/USB (MPT-II) pela porta COM, sem driver (`portas-com`/`imprimir-com` no main.js, `cupomTexto` ESC/POS 32/48 colunas no app.js). Escolha em Ajustes → Impressora deste computador (valor `COM:COMx`).
- 2026-12-16: programa 1.0.4: impressão COM via PowerShell System.IO.Ports.SerialPort (fs.open em COM Bluetooth dava UNKNOWN). Busca na internet aceita chave AQ. e testa a chave ao salvar (v47/v48). Pendente: confirmar impressão na MPT-II do Hangel e a chave do Gemini (AQ. recusada na API Gemini? ver mensagem).
- 2026-12-16: CONFIRMADO pelo Hangel: impressão na MPT-II pelo Bluetooth (porta COM, programa 1.0.4) funcionou. Chave Gemini dele: aceita, mas sem cota (429) — pendente.
- 2026-12-16: v50 + programa 1.0.5: busca na internet pela Groq grátis (openai/gpt-oss-120b + browser_search; chave mc_groq_chave 'gsk_'; fallback via ipc 'groq' no main.js por CORS). Campo do Cosmos trocado pelo da Groq (Cosmos virou pago, R$ 499/mês). Gemini continua como reserva.
- 2026-12-16: programa 1.0.6: atualização automática (confere a release mercadinho-app ao abrir e a cada 4 h, baixa o instalador da marca (MARCA.instalador), pergunta 'Atualizar agora/Depois'; depois = instala ao fechar; NSIS /S --force-run).
- 2026-12-16: CONFIRMADO: chave da Groq do Hangel funcionando (teste achou Coca-Cola lata). Falta ver a caneta (7908704502864).
- 2026-12-16: servidor hrsmart-busca no ar (Cloudflare, KV 'HR Smart busca EAN', segredo GROQ_KEY colocado). App v53 usa ele depois dos catálogos. Pão francês por unidade com 'Quantos?' na padaria. Falta o Hangel confirmar a busca pelo servidor.

## Placa de fidelidade v143 em preparação
Entrada pública sem token, serviço de cadastro com criação atômica por telefone e agendamento em /agendar. Testes locais em testes/placa. Regras restritas propostas em patch separado. Ativação da emissão automática condicionada à revisão das regras e configuração dos bindings.
