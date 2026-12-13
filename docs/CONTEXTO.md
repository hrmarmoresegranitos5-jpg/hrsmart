# Contexto
**HR Smart**: sistemas simples para pequenos negócios (Pilão Arcado-BA e região), cobrados por mensalidade. Dono: Giliarde Hangel.

## Sistemas e clientes
| Sistema | Cliente | Endereço |
|---|---|---|
| Barbearia (agenda, caixa, fidelidade, WhatsApp "Bia", comissões) | Bittencourtt Barbershop (Hugo; barbeiros Breno, Cassio) | `/hrsmart/barbearia/` + programa Windows |
| Mercadinho (PDV com leitor, estoque, fiado, caixa, balança) | Mercadinho Doce Lar (Jacob) — em apresentação | `/hrsmart/mercadinho/` + programa Windows |
| Painel interno (clientes, mensalidades, bloqueio, links de acesso, implantação) | uso do Hangel | `/hrsmart/painel/` |
| Site público com botões de teste (`?demo`) | — | `/hrsmart/site/` |

## Regras de negócio comuns
- Cada empresa tem um código `bid`; `/acessos/{email}` diz empresa e papel (dono, atendente, barbeiro…). Um Gmail = uma empresa.
- Mensalidade em `/licencas/{bid}`: atrasou → aviso com Pix pro dono; `bloqueado` → tela de sistema suspenso.
- Entrada de empresa nova só por convite do painel (`/convites/{codigo}`); funcionário entra com código de 15 min (`/entradas`).
- Todo sistema tem modo demonstração (`?demo`) com dados de exemplo, sem tocar no Firebase real.
