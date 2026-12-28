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
# Ao desligar ou reiniciar o servidor, manda o programa fechar direito: morto à força, ele perde o que ainda não gravou
P=
fecha() { [ -n "$P" ] && kill -TERM "$P" 2>/dev/null && wait "$P"; exit 0; }
trap fecha TERM INT
while true; do
  ./node_modules/electron/dist/electron . --no-sandbox --disable-gpu --disable-dev-shm-usage $OPCOES_TESTE &
  P=$!; wait "$P" || true
  echo "programa fechou, abrindo de novo em 5 s"; sleep 5
done
