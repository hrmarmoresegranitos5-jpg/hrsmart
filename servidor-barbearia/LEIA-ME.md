# Barbearia 24 h — servidor na nuvem (Oracle Cloud grátis)

O mesmo programa do balcão (`desktop-barbearia/`) rodando 24 h num servidor Linux, com tela virtual.
A Bia atende a qualquer hora, todo dia, sem o notebook ligado. WhatsApp pelo QR (Baileys), sem Meta.

- O servidor avisa a cada 2 min no Firebase (`barbearias/<id>.zapServidor`). Com ele no ar, o programa do notebook
  **não conecta** o WhatsApp (senão respondia em dobro); o notebook e os celulares continuam usando o sistema normal.
- Em Ajustes → WhatsApp, ligar **"Atender 24 horas, todo dia"** (`assistente.sempre`), senão a Bia desliga à meia-noite.
- Tela pelo navegador (só pra 1ª vez: entrar com o Gmail e ler o QR): `http://IP:6080/vnc.html`, senha do VNC.

## Criar o servidor (uma vez)
1. Conta grátis em cloud.oracle.com (pede cartão só pra conferir; a máquina "Always Free" não cobra).
2. Instâncias → Criar instância: imagem **Ubuntu 24.04**, forma **VM.Standard.A1.Flex** (1 OCPU, 6 GB, grátis).
   Se der "sem capacidade", use **VM.Standard.E2.1.Micro** (também grátis).
3. Em **Opções avançadas → Script de inicialização (cloud-init)**, cole:
   ```
   #!/bin/bash
   export VNC_SENHA=Troque12
   curl -fsSL https://raw.githubusercontent.com/hrmarmoresegranitos5-jpg/hrsmart/main/servidor-barbearia/instalar.sh | bash
   ```
4. Depois de criada: Rede virtual (VCN) → Lista de segurança → Adicionar regra de entrada:
   origem `0.0.0.0/0`, TCP, porta de destino `6080`.
5. Espere uns 15 min (instala e monta tudo) e abra `http://IP-PÚBLICO:6080/vnc.html`, senha `Troque12`.
6. Entre com o Gmail da barbearia → Ajustes → WhatsApp → Conectar → leia o QR no celular da barbearia.
7. Ligue "Atender 24 horas". Pode fechar o navegador: o servidor continua.
8. Segurança: depois de conectado, apague a regra da porta 6080 (passo 4). Precisando de novo, recrie.

## Atualizar
O sistema (barbearia/) atualiza sozinho. Mudou algo em `desktop-barbearia/` ou aqui: no servidor, rode de novo
`sudo bash /opt/hrsmart/servidor-barbearia/instalar.sh`.
