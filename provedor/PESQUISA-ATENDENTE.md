# Como os sistemas de provedor trabalham (pesquisa de 27/12/2026)
Ler antes de construir a atendente do provedor. Preços e regras mudam: conferir na fonte antes de fechar com cliente.

## Decisões para a HR Smart
1. **Identificar antes de mostrar dado:** número já ligado ao cadastro passa; outro número informa CPF/CNPJ, com 3 tentativas. Para ação sensível, segundo fator e bloqueio crescente (5, 15, 45 min), como o Opa! Suite.
2. **A IA conversa, o código decide:** valor, Pix, prazo e bloqueio vêm do ERP. A permissão é conferida no código, fora da IA (OWASP).
3. **Pode sozinha:** segunda via, diagnóstico, abrir chamado, desbloqueio de confiança (quem aprova é o ERP). **Só vira pedido para a equipe:** trocar plano, cancelar, desconto, mudar cadastro.
4. **IXC:** usuário e grupo só para a integração, permissões mínimas, IP do servidor liberado. O token muda se o e-mail ou a senha do usuário mudar: avisar quando a API recusar.
5. **IP fixo:** o worker da Cloudflare não sai por IP fixo no plano comum. Prever um servidor pequeno com IP fixo só para falar com o IXC. (Conferir antes.)
6. **Registro** de cada ação: quem, o quê, quando, resposta do ERP.
7. **Pessoa sempre alcançável** e pedido de cancelamento nunca dificultado.
8. **Custo da Meta por conta do cliente**, na conta Meta dele.

## Custos da Meta no Brasil (desde 01/10/2026)
Resposta de atendimento R$ 0,035 depois de 1.000 grátis por mês por número; utilidade R$ 0,035 (também dentro das 24 h); marketing R$ 0,3217. Ex.: 9.000 respostas/mês = 8.000 x 0,035 = R$ 280. Agrupar a resposta em UMA mensagem reduz a conta.
**Rever o adicional de IA de todos os sistemas (PADRAO-ORCAMENTO-HR).**

## Anatel (confirmar com advogado do provedor; a Resolução 792/2026 revogou trechos da 765 desde 14/11/2026)
Até 5.000 acessos: valem direto só os arts. 4, 5 e 7; prazo de suspensão é o do contrato, sempre com aviso antes. Acima: 15 dias do aviso, telefone 8 h em dia útil, protocolo.

## Meta e LGPD
Robô de atendimento da própria empresa é permitido. Dado pessoal para IA fora do país: cláusulas-padrão da ANPD (Res. 19/2024). O provedor é o controlador.

## Concorrentes (IA + ERP)
Zapcel Pro R$ 249,90; UltraChat R$ 200 e R$ 270; James R$ 149,90 a R$ 249,90; ChatISP R$ 200 a R$ 1.200; Opa! Suite (da própria IXC).

## Corrigir na demonstração
A atendente troca o plano sozinha: passar a "pedido para a equipe". Incluir o passo do CPF.

Fontes: central-opasuite.ixcsoft.com.br (Funcionalidades com o ERP IXC Provedor), wiki-erp.ixcsoft.com.br (token da API), cheatsheetseries.owasp.org (AI Agent Security), scm.adv.br (guia do RGC), legisweb.com.br id 451747, chat2desk.com.br e connectweek.com.br (preços da Meta), sites dos concorrentes.
