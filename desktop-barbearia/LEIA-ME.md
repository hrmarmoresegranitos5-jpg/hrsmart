# Barbearia HR Smart — programa para Windows

Instalador (.exe) do sistema de barbearia da HR Smart (Electron). O programa abre o sistema online numa
janela própria e mostra o nome e a logo da barbearia de quem entrou. Tudo que muda no sistema chega sozinho.

## Instaladores
A cada mudança nesta pasta, o GitHub Actions gera e publica em **Releases**:
- `Barbearia-HR-Smart-Instalador.exe` — o geral, serve pra qualquer barbearia
- `<Cliente>-Instalador.exe` — com o nome e o ícone do cliente (um para cada arquivo em `marcas/`)

## Programa com a marca de um cliente novo
1. Coloque o ícone em `marcas/<codigo>.png` (512×512)
2. Crie `marcas/<codigo>.json` igual ao `bittencourtt.json` (nome, atalho, appId, nome do instalador, ícone)
3. Aumente a `version` no `package.json` e envie. O instalador sai em Releases.

Se o Windows avisar "O Windows protegeu o computador": **Mais informações → Executar assim mesmo**.
