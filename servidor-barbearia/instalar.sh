#!/bin/bash
# Instala o programa da barbearia 24 h no servidor (Ubuntu). Pode rodar de novo pra atualizar.
# Uso: VNC_SENHA=suasenha bash instalar.sh   (senha com até 8 letras/números)
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y docker.io git curl
apt-get install -y docker-compose-v2 || apt-get install -y docker-compose-plugin || true
systemctl enable --now docker
DIR=/opt/hrsmart
if [ -d $DIR/.git ]; then git -C $DIR pull -q; else git clone -q --depth 1 https://github.com/hrmarmoresegranitos5-jpg/hrsmart $DIR; fi
cd $DIR/servidor-barbearia
if [ -n "$VNC_SENHA" ]; then echo "VNC_SENHA=$VNC_SENHA" > .env; fi
[ -f .env ] || echo "VNC_SENHA=$(tr -dc 'a-zA-Z0-9' </dev/urandom | head -c 8)" > .env
# a imagem Ubuntu da Oracle bloqueia portas no próprio servidor: libera a 6080 (tela pelo navegador)
iptables -C INPUT -p tcp --dport 6080 -j ACCEPT 2>/dev/null || iptables -I INPUT 5 -p tcp --dport 6080 -j ACCEPT
command -v netfilter-persistent >/dev/null && netfilter-persistent save || true
docker compose up -d --build
echo "Pronto. Abra http://$(curl -s ifconfig.me):6080/vnc.html  senha: $(cut -d= -f2 .env)"
