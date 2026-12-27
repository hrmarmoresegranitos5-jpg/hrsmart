# Provedor de internet (demonstração, 27/12/2026)
Painel, técnico, aplicativo do cliente e site no mesmo endereço (`#/p`, `#/t`, `#/c`, `#/s`). Primeira marca: CactusNet (`lojas/cactusnet.js`; outra marca = copiar esse arquivo, trocar os dados e o script no `index.html`).
Tudo é exemplo e fica só no aparelho (`dados.js`, localStorage `prov-demo-*`). Regras que o teste confere: suspender só com 15 dias do aviso (Anatel, RGC), pagou = religa, confiança 3 dias 1 vez por mês, visita pronta baixa o estoque e cria o cliente.
**Falta para uso real:** login e banco na nuvem com regras; Pix do banco com baixa automática; ligação com o MikroTik/OLT para suspender e religar; nota fiscal (NFCom); envio dos avisos por WhatsApp; importar os clientes do sistema atual.
Teste: `python3 testes/provedor.py [pasta dos prints]`. Vídeo: `midia/video-cactusnet/`.
