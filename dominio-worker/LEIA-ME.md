# hrsmart-dominio (Cloudflare Worker)

Endereços profissionais da HR Smart no domínio **hrsmart.app.br** (registrado no Registro.br, DNS na Cloudflare).

- `bittencourtt.hrsmart.app.br` → entrada de fidelidade da Bittencourtt Barbershop. Agendamento direto em `/agendar`.
- `hrsmart.app.br/bittencourtt` → redireciona pro endereço acima

Pra uma barbearia nova: acrescente o código dela em `BARBEARIAS` no worker.js, publique o worker e adicione o domínio personalizado `codigo.hrsmart.app.br` em Workers → hrsmart-dominio → Configurações → Domínios e rotas.

## Publicação (dez/2026)
- Roda como Cloudflare Pages **hrsmart-dominio** (modo `_worker.js`), conta Giliard. O GitHub Actions `publicar-dominio.yml` publica sozinho a cada mudança aqui.
- Domínios personalizados do projeto: `hrsmart.app.br`, `www.hrsmart.app.br`, `bittencourtt.hrsmart.app.br`.
- Raiz = site (pasta `site/`); `/mercadinho/`, `/celulares/`, `/barbearia/`, `/painel/` = os sistemas; `/italo/` = site do Arquiteto Ítalo Lopes (demo); atalhos `/demo-mercadinho`, `/demo-celulares`, `/demo-vitrine`, `/demo-barbearia`, `/demo-padaria`.

## Entrada pública de fidelidade, proposta v143

- O QR impresso e a gravação NFC (registro NDEF de URI) apontam ambos para https://bittencourtt.hrsmart.app.br/ . Não gravar o endereço do cartão individual. A raiz sem parâmetros abre a entrada. /agendar, /agendar.html e a raiz com parâmetros mantêm o agendamento.
- Antes de ativar, comparar as regras vigentes com a versão do repositório. A mudança em testes/placa/restringir.patch deve substituir as duas permissões amplas correspondentes após revisão do responsável no Console Firebase. Só adicionar uma regra restritiva não revoga uma permissão já concedida. Não sobrescrever outras mudanças do Console. O teste local usa uma cópia temporária.
- Em Pages → hrsmart-dominio, definir FID_CONTA como segredo contendo o JSON de uma conta de serviço exclusiva para o Firestore. Conceder somente leitura de documentos, consulta e criação (datastore.entities.get, list, create), sem alteração ou exclusão. Avaliar acesso no escopo do banco com o administrador. Nunca usar a conta da Carteira nem colocar credenciais em arquivos, logs ou no chat.
- Vincular FID_LIMITE a um namespace KV exclusivo. O controle por minuto é aproximado por causa da consistência do KV. Recomenda-se também limitação de POST em /api/fidelidade na borda. Sem os dois bindings o POST recusa a criação.
- Revalidar o slug e as configurações na data da publicação. O formulário não verifica posse do WhatsApp. Para clientes já cadastrados não devolve dados pessoais nem o token. O balcão deve conferir a identidade e emitir ou reenviar o cartão existente. O mesmo aparelho tem atalho para o último cartão salvo. A unicidade da entrada vale para o número normalizado por barbearia. Ações manuais do balcão em paralelo, números diferentes ou registros antigos fora do padrão precisam de reconciliação.
- Aguardar autorização antes de subir. O push em main dispara implantação. Publicar os arquivos estáticos antes da troca da rota. Conferir também hrsmart-carteira, atualizado separadamente. Testar um aparelho real com NFC, agendamento e inclusão na Carteira com uma conta habilitada antes de distribuir.
Depois de verificar as regras publicadas, definir FID_REGRAS_OK como sim. Até lá o cliente pode solicitar atendimento pelo WhatsApp ou balcão.
- 18/12: prévia do link (bolha do WhatsApp) das lojas do Pedido Certo: o worker coloca título, texto e imagem (og:*) em hrsmart.app.br/<loja>/ via HTMLRewriter; imagem 1200×630 em pedidocerto/lojas/<loja>-previa.jpg (Gomes pronta).
