# Programa do balcão da barbearia rodando 24 h num servidor Linux (Oracle Cloud grátis, ARM ou x86).
# Tela virtual (Xvfb) + acesso pelo navegador (noVNC) só pra entrar com o Gmail e ler o QR do WhatsApp na 1ª vez.
FROM node:22-bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive TZ=America/Bahia HOME=/data DISPLAY=:99 HRSMART_SERVIDOR=1
RUN apt-get update && apt-get install -y --no-install-recommends \
      xvfb x11vnc fluxbox novnc websockify tzdata ca-certificates fonts-dejavu fonts-noto-color-emoji \
      libnss3 libatk-bridge2.0-0 libgtk-3-0 libgbm1 libasound2 libxss1 libdrm2 libxkbcommon0 \
      libxcomposite1 libxdamage1 libxrandr2 libcups2 libxshmfence1 \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# desde o Electron 42 o npm não baixa mais o programa sozinho: por isso o install-electron
RUN npm install --no-audit --no-fund @whiskeysockets/baileys@7.2.1 pino@^9.6.0 qrcode@^1.5.4 electron@^45.8.2 && npx install-electron
COPY desktop-barbearia/main.js desktop-barbearia/preload.js desktop-barbearia/zap.js desktop-barbearia/offline.html desktop-barbearia/marca.json desktop-barbearia/package.json ./
COPY desktop-barbearia/build ./build
COPY servidor-barbearia/iniciar.sh /iniciar.sh
RUN chmod +x /iniciar.sh
EXPOSE 6080
CMD ["/iniciar.sh"]
