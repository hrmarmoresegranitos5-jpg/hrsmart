#!/bin/sh
# Liga a tela virtual, o acesso pelo navegador e o programa. Se o programa fechar ou travar, abre de novo.
mkdir -p /data
rm -f /tmp/.X99-lock
Xvfb :99 -screen 0 1366x860x24 -nolisten tcp &
sleep 1
fluxbox >/dev/null 2>&1 &
[ -n "$VNC_SENHA" ] && x11vnc -storepasswd "$VNC_SENHA" /data/vnc.pass >/dev/null 2>&1
x11vnc -display :99 -forever -shared -rfbauth /data/vnc.pass -rfbport 5900 -localhost -quiet >/dev/null 2>&1 &
websockify --web /usr/share/novnc 6080 localhost:5900 >/dev/null 2>&1 &
cd /app
while true; do
  ./node_modules/.bin/electron . --no-sandbox --disable-gpu --disable-dev-shm-usage $OPCOES_TESTE || true
  echo "programa fechou, abrindo de novo em 5 s"; sleep 5
done
