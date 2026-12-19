# -*- coding: utf-8 -*-
"""Ajudante do PC da Sexta-feira (HR Smart) — Windows, só Python padrão (sem instalar nada além do Python).

Roda escondido no próprio computador e escuta só em 127.0.0.1:7457 (nada de fora do PC chega nele).
A Sexta-feira (site hrsmart.app.br/sexta) manda pedidos com o código secreto; ele abre programas e pastas
da lista, abre links (WhatsApp do PC), mexe no volume, bloqueia a tela e tira print.

    python sexta-ajudante.py            -> liga o ajudante
    python sexta-ajudante.py --codigo   -> mostra o código para colar na Sexta-feira
    python sexta-ajudante.py --novo-codigo -> troca o código (o antigo para de funcionar)

Lista de programas e pastas: %APPDATA%\\SextaAjudante\\config.json (dá pra editar no Bloco de Notas).
"""
import ctypes, datetime, hmac, json, os, re, secrets, subprocess, sys, unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORTA = 7457
ORIGENS = {"https://hrsmart.app.br", "https://www.hrsmart.app.br", "https://hrmarmoresegranitos5-jpg.github.io"}
PASTA = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), "SextaAjudante")
CFG = os.path.join(PASTA, "config.json")
LOG = os.path.join(PASTA, "registro.txt")
HOME = os.path.expanduser("~")

PADRAO = {
    "programas": {
        "bloco de notas": "notepad.exe",
        "calculadora": "calc.exe",
        "explorador de arquivos": "explorer.exe",
        "paint": "mspaint.exe",
        "configuracoes": "ms-settings:",
        "chrome": r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        "edge": "microsoft-edge:",
        "whatsapp": "whatsapp:",
        "vs code": os.path.join(os.environ.get("LOCALAPPDATA", ""), r"Programs\Microsoft VS Code\Code.exe"),
    },
    "pastas": {
        "downloads": os.path.join(HOME, "Downloads"),
        "documentos": os.path.join(HOME, "Documents"),
        "area de trabalho": os.path.join(HOME, "Desktop"),
        "imagens": os.path.join(HOME, "Pictures"),
        "videos": os.path.join(HOME, "Videos"),
        "prints": os.path.join(HOME, "Pictures", "Sexta-prints"),
    },
}


def sem_acento(s):
    return "".join(c for c in unicodedata.normalize("NFD", str(s)) if unicodedata.category(c) != "Mn").lower().strip()


def carregar():
    os.makedirs(PASTA, exist_ok=True)
    cfg = {}
    if os.path.exists(CFG):
        try:
            with open(CFG, encoding="utf-8") as f:
                cfg = json.load(f)
        except Exception:
            cfg = {}
    mudou = False
    if not cfg.get("codigo"):
        cfg["codigo"] = secrets.token_urlsafe(12); mudou = True
    for k in ("programas", "pastas"):
        if not isinstance(cfg.get(k), dict):
            cfg[k] = dict(PADRAO[k]); mudou = True
    if mudou:
        salvar(cfg)
    return cfg


def salvar(cfg):
    os.makedirs(PASTA, exist_ok=True)
    with open(CFG, "w", encoding="utf-8") as f:
        json.dump(cfg, f, ensure_ascii=False, indent=2)


def anotar(txt):
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(f"{datetime.datetime.now():%d/%m/%Y %H:%M:%S}  {txt}\n")
    except Exception:
        pass


def achar(nome, tabela):
    n = sem_acento(nome)
    n = re.sub(r"^(o|a|os|as|meu|minha|programa|pasta|app)\s+", "", n)
    if not n:
        return None
    itens = [(sem_acento(k), k, v) for k, v in tabela.items()]
    for nk, k, v in itens:
        if nk == n:
            return k, v
    for nk, k, v in itens:
        if n in nk or nk in n:
            return k, v
    return None


def abrir_alvo(alvo):
    if re.match(r"^[a-z][a-z0-9+.-]*:(?!\\)", alvo, re.I) and not re.match(r"^[a-z]:\\", alvo, re.I):
        os.startfile(alvo)  # protocolos (ms-settings:, whatsapp:, microsoft-edge:)
    elif os.path.exists(alvo):
        os.startfile(alvo)
    else:
        subprocess.Popen(alvo, shell=False)


VK = {"volume_mais": 0xAF, "volume_menos": 0xAE, "mudo": 0xAD, "tocar_pausar": 0xB3}


def tecla(vk, vezes=1):
    u = ctypes.windll.user32
    for _ in range(vezes):
        u.keybd_event(vk, 0, 0, 0)
        u.keybd_event(vk, 0, 2, 0)


def tirar_print():
    pasta = os.path.join(HOME, "Pictures", "Sexta-prints")
    os.makedirs(pasta, exist_ok=True)
    arq = os.path.join(pasta, f"print-{datetime.datetime.now():%Y-%m-%d_%H-%M-%S}.png")
    ps = ("Add-Type -AssemblyName System.Windows.Forms,System.Drawing;"
          "$b=[System.Windows.Forms.SystemInformation]::VirtualScreen;"
          "$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;"
          "$g=[System.Drawing.Graphics]::FromImage($i);"
          "$g.CopyFromScreen($b.Left,$b.Top,0,0,$i.Size);"
          f"$i.Save('{arq}',[System.Drawing.Imaging.ImageFormat]::Png)")
    subprocess.run(["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", ps], timeout=20, creationflags=0x08000000)
    return arq


class Ajudante(BaseHTTPRequestHandler):
    server_version = "SextaAjudante/1"

    def log_message(self, *a):
        pass

    def _cors(self):
        o = self.headers.get("Origin", "")
        if o in ORIGENS:
            self.send_header("Access-Control-Allow-Origin", o)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Sexta-Token")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            self.send_header("Access-Control-Allow-Private-Network", "true")
            self.send_header("Access-Control-Max-Age", "600")

    def _json(self, cod, obj):
        b = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(cod)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_OPTIONS(self):
        self.send_response(204 if self.headers.get("Origin", "") in ORIGENS else 403)
        self._cors()
        self.end_headers()

    def do_GET(self):
        self._json(404, {"ok": False})

    def do_POST(self):
        if self.headers.get("Origin", "") not in ORIGENS:
            return self._json(403, {"ok": False, "erro": "site não autorizado"})
        cfg = carregar()
        if not hmac.compare_digest(self.headers.get("X-Sexta-Token", ""), cfg["codigo"]):
            anotar("recusado: código errado")
            return self._json(401, {"ok": False, "erro": "código errado"})
        try:
            n = min(int(self.headers.get("Content-Length") or 0), 20000)
            dados = json.loads(self.rfile.read(n) or b"{}")
        except Exception:
            return self._json(400, {"ok": False, "erro": "pedido inválido"})
        acao = self.path.strip("/")
        try:
            return self._json(200, self.fazer(acao, dados, cfg))
        except Exception as e:
            anotar(f"erro em {acao}: {e}")
            return self._json(200, {"ok": False, "erro": str(e)[:200]})

    def fazer(self, acao, d, cfg):
        if acao == "lista":
            return {"ok": True, "pc": os.environ.get("COMPUTERNAME", "PC"), "programas": list(cfg["programas"]), "pastas": list(cfg["pastas"])}
        if acao == "abrir":
            nome = str(d.get("nome", ""))[:120]
            r = achar(nome, cfg["programas"])
            if r:
                abrir_alvo(r[1]); anotar(f"abriu programa {r[0]}"); return {"ok": True, "aberto": r[0]}
            r = achar(nome, cfg["pastas"])
            if r:
                os.makedirs(r[1], exist_ok=True); os.startfile(r[1]); anotar(f"abriu pasta {r[0]}"); return {"ok": True, "aberto": "a pasta " + r[0]}
            return {"ok": False, "erro": f"'{nome}' não está na lista (edite {CFG})"}
        if acao == "abrir_url":
            url = str(d.get("url", ""))[:8000]
            if not re.match(r"^(https://|whatsapp:)", url, re.I):
                return {"ok": False, "erro": "só abro links https ou do WhatsApp"}
            os.startfile(url); anotar("abriu link " + url[:80]); return {"ok": True}
        if acao == "controle":
            a = str(d.get("acao", ""))
            if a in VK:
                tecla(VK[a], 5 if a.startswith("volume") else 1); anotar(a); return {"ok": True}
            if a == "bloquear":
                anotar("bloqueou a tela"); ctypes.windll.user32.LockWorkStation(); return {"ok": True}
            if a == "print":
                arq = tirar_print(); anotar("print " + arq); return {"ok": True, "arquivo": "Imagens\\Sexta-prints"}
            return {"ok": False, "erro": "comando desconhecido"}
        return {"ok": False, "erro": "ação desconhecida"}


def main():
    cfg = carregar()
    if "--novo-codigo" in sys.argv:
        cfg["codigo"] = secrets.token_urlsafe(12); salvar(cfg); print("Código novo:", cfg["codigo"]); return
    if "--codigo" in sys.argv:
        print(cfg["codigo"]); return
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", PORTA), Ajudante)
    except OSError:
        print("O Ajudante já está ligado neste PC."); return
    anotar("ligado")
    print("Ajudante da Sexta-feira ligado. Código:", cfg["codigo"])
    srv.serve_forever()


if __name__ == "__main__":
    main()
