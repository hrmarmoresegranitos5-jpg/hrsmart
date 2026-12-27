# Provedor de internet (demonstração, 27/12/2026)
Painel, técnico, aplicativo do cliente e site no mesmo endereço (`#/p`, `#/t`, `#/c`, `#/s`). Primeira marca: CactusNet (`lojas/cactusnet.js`; outra marca = copiar esse arquivo, trocar os dados e o script no `index.html`).
Tudo é exemplo e fica só no aparelho (`dados.js`, localStorage `prov-demo-*`). Regras que o teste confere: suspender só com 15 dias do aviso (Anatel, RGC), pagou = religa, confiança 3 dias 1 vez por mês, visita pronta baixa o estoque e cria o cliente.
**Falta para uso real:** login e banco na nuvem com regras; Pix do banco com baixa automática; ligação com o MikroTik/OLT para suspender e religar; nota fiscal (NFCom); envio dos avisos por WhatsApp; importar os clientes do sistema atual.
Teste: `python3 testes/provedor.py [pasta dos prints]`. Vídeo: `midia/video-cactusnet/`.

**Telas novas (27/12, `extra.js` e `extra.css`), pensadas para quem já usa outro sistema**. A ideia é ficar por cima do IXC, não trocar: rede, NFCom e Anatel continuam lá (`sistema` em `lojas/cactusnet.js`; vazio esconde essa parte).
- **Pergunte ao sistema:** responde por regras com os dados do aparelho, escrito ou falado. **Atendente:** simulação por regras; o que ela faz (chamado, plano, prazo, passar para uma pessoa) muda o painel. Na instalação entram a IA e o WhatsApp de verdade.
- **Cuidar:** sinal de hoje contra 30 dias atrás (3 ou mais clientes da mesma caixa = problema na caixa) e quem pode cancelar. Precisa do histórico de sinal da OLT ou do IXC para funcionar de verdade.
- **Crescer:** portas livres, quem usa 90% do plano, chamar de volta. **Ligações:** divisão com o IXC e lista de clientes em CSV, só no aparelho, sem CPF, some no dia seguinte.

**Ao vivo e funções novas (27/12, `mais.js`, `vivo.js`, `vivo.css`).** Pesquisado em IXC (régua de cobrança, vendedor na rua, acesso remoto ao aparelho), Beesweb (tempo real, histórico de quem mexeu) e MK-Auth (central do assinante, velocímetro, hotspot).
- **Ao vivo (`#/v`):** a rede em movimento; "Simular fibra rompida" acha o ponto pela ordem das caixas (`troncos` em `lojas/*.js`), cria a queda e o chamado para o técnico mais perto. O movimento e o tempo são roteiro de demonstração.
- **Raio-X, turbo, senha e canal do Wi-Fi:** de verdade precisa de aparelho com TR-069 ou da OLT. **Cobrança automática:** precisa do WhatsApp oficial. **Vales de Wi-Fi:** precisa do MikroTik com hotspot.
- **Já funcionam só com os dados:** cobrar em sequência, organizar o dia, vender na rua (distâncias de exemplo, 1 ponto = 4 m), buscar aparelhos, "E se..." e histórico.
