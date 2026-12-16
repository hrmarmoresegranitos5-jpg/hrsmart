# Mercadinho HR Smart — programa para Windows

Instalador (.exe) do sistema de mercadinho da HR Smart (Electron). O programa abre o sistema online numa janela própria.
Tudo que muda no sistema chega sozinho, sem reinstalar.

## O que o programa faz a mais que o navegador
- **Cupom direto na impressora térmica**, sem abrir a janela de impressão. A impressora é escolhida em Ajustes → Impressora deste computador (vale só para aquele computador).
- **Marca da loja**: depois do primeiro acesso, a janela, o ícone da barra de tarefas, a abertura e a tela "sem internet" usam a logo, o nome e a cor do mercadinho.
- Abre junto com o Windows (o computador do caixa já liga com o sistema aberto). F1 a F9 ficam livres para o caixa.

## Instaladores
A cada mudança nesta pasta, o GitHub Actions gera e publica na release **mercadinho-app** (link fixo, sem mexer na release da barbearia):
- `Mercadinho-HR-Smart-Instalador.exe` — o geral, serve pra qualquer mercadinho (vira a marca da loja no primeiro acesso)
  https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/mercadinho-app/Mercadinho-HR-Smart-Instalador.exe
- `<Cliente>-Instalador.exe` — com o nome e o ícone do cliente já no atalho da área de trabalho (um para cada arquivo em `marcas/`)

## Programa com a marca de um cliente (atalho com a logo dele)
1. Coloque a logo em `marcas/<codigo>.png` (512×512, quadrada)
2. Crie `marcas/<codigo>.json` igual ao `padrao.json`, por exemplo:
   `{ "productName": "Mercadinho do Zé", "shortcutName": "Mercadinho do Zé", "appId": "com.hrsmart.mercadinho-do-ze", "instalador": "Mercadinho-do-Ze-Instalador", "icone": "mercadinho-do-ze.png" }`
3. Aumente a `version` no `package.json` e envie. O instalador sai na release `mercadinho-app`.

Se o Windows avisar "O Windows protegeu o computador": **Mais informações → Executar assim mesmo**.

## Instalador de demonstração
Uma marca com `"demo": "padaria"` (ex.: `marcas/padaria-demo.json`) gera um programa que abre direto `?demo&tipo=padaria`, sem login. Bom para apresentar.
