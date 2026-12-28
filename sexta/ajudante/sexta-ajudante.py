# -*- coding: utf-8 -*-
"""Ajudante do PC do Sexta-feira (HR Smart) — Windows, só Python padrão (sem instalar nada além do Python).

Roda escondido no próprio computador e escuta só em 127.0.0.1:7457 (nada de fora do PC chega nele).
O Sexta-feira (site hrsmart.app.br/sexta) manda pedidos com o código secreto; ele abre programas e pastas
da lista, abre links (WhatsApp do PC), mexe no som, no brilho, nas janelas e nos slides, procura arquivos,
digita texto, mostra a tela para o Sexta-feira ajudar, tira print, bloqueia e desliga.
Não roda comando livre: só as ações escritas aqui. As graves o Sexta-feira confirma antes com um "sim".

    python sexta-ajudante.py            -> liga o ajudante
    python sexta-ajudante.py --codigo   -> mostra o código para colar no Sexta-feira
    python sexta-ajudante.py --novo-codigo -> troca o código (o antigo para de funcionar)

Lista de programas e pastas: %APPDATA%\\SextaAjudante\\config.json (dá pra editar no Bloco de Notas).
"""
import base64, ctypes, datetime, hmac, json, os, re, secrets, subprocess, sys, time, unicodedata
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


VERSAO = 2
VK = {"volume_mais": 0xAF, "volume_menos": 0xAE, "mudo": 0xAD, "tocar_pausar": 0xB3, "proxima": 0xB0, "anterior": 0xB1,
      "tela_cheia": 0x7A, "proximo_slide": 0x22, "slide_anterior": 0x21, "rolar_baixo": 0x22, "rolar_cima": 0x21}
COMBO = {"mostrar_area_de_trabalho": (0x5B, 0x44), "trocar_janela": (0x12, 0x09), "fechar_janela": (0x12, 0x73)}
# documentos e mídia; programa, script e atalho nunca abrem por aqui
TIPOS = set("pdf doc docx odt txt rtf xls xlsx ods csv ppt pptx odp jpg jpeg png webp gif heic mp4 mov mkv avi mp3 wav m4a ogg zip dwg dxf".split())
ACHADOS = {}
SEM_JANELA = 0x08000000


def tecla(vk, vezes=1):
    u = ctypes.windll.user32
    for _ in range(vezes):
        u.keybd_event(vk, 0, 0, 0)
        u.keybd_event(vk, 0, 2, 0)


def combo(a, b):
    u = ctypes.windll.user32
    u.keybd_event(a, 0, 0, 0); u.keybd_event(b, 0, 0, 0); u.keybd_event(b, 0, 2, 0); u.keybd_event(a, 0, 2, 0)


def digitar(txt):
    """Escreve qualquer letra (acentos também) na janela da frente. Quebra de linha vira Shift+Enter, para não enviar sem querer."""
    U = ctypes.c_ushort; L = ctypes.c_ulong

    class KI(ctypes.Structure):
        _fields_ = [("vk", U), ("scan", U), ("flags", L), ("time", L), ("extra", ctypes.c_void_p)]

    class MI(ctypes.Structure):
        _fields_ = [("dx", ctypes.c_long), ("dy", ctypes.c_long), ("data", L), ("flags", L), ("time", L), ("extra", ctypes.c_void_p)]

    class UN(ctypes.Union):
        _fields_ = [("ki", KI), ("mi", MI)]

    class IN(ctypes.Structure):
        _fields_ = [("type", L), ("u", UN)]
    u = ctypes.windll.user32
    for linha_n, linha in enumerate(txt.replace("\r", "").split("\n")):
        if linha_n:
            combo(0x10, 0x0D)
        b = linha.encode("utf-16-le")
        for i in range(0, len(b), 2):
            cod = b[i] | b[i + 1] << 8
            for fl in (4, 6):
                e = IN(1, UN(ki=KI(0, cod, fl, 0, None)))
                u.SendInput(1, ctypes.byref(e), ctypes.sizeof(IN))
            time.sleep(0.004)


def powershell(ps, seg=15):
    return subprocess.run(["powershell", "-NoProfile", "-WindowStyle", "Hidden", "-Command", ps], timeout=seg, creationflags=SEM_JANELA, capture_output=True, text=True)


def brilho(dif):
    r = powershell("$m=Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness -ErrorAction Stop|Select -First 1;"
                   f"$n=[Math]::Max(5,[Math]::Min(100,$m.CurrentBrightness+({int(dif)})));"
                   "Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods|Select -First 1|Invoke-CimMethod -MethodName WmiSetBrightness -Arguments @{Timeout=[uint32]1;Brightness=[byte]$n}|Out-Null;$n")
    n = (r.stdout or "").strip()
    return {"ok": True, "fala": f"Brilho em {n} por cento."} if n.isdigit() else {"ok": False, "erro": "Esta tela não deixa mudar o brilho por programa."}


def estado_pc():
    class B(ctypes.Structure):
        _fields_ = [("ac", ctypes.c_ubyte), ("flag", ctypes.c_ubyte), ("pct", ctypes.c_ubyte), ("r", ctypes.c_ubyte), ("t", ctypes.c_ulong), ("tt", ctypes.c_ulong)]
    b = B(); partes = []
    if ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(b)) and b.pct <= 100:
        partes.append(f"bateria em {b.pct} por cento" + (", carregando" if b.ac == 1 else ""))
    import shutil
    d = shutil.disk_usage(HOME)
    partes.append(f"{d.free // 2**30} gigas livres no disco")
    return {"ok": True, "fala": "O notebook está com " + " e ".join(partes) + "."}


def procurar(nome, cfg):
    ps = [p for p in re.split(r"\W+", sem_acento(nome)) if p]
    if not ps:
        return []
    fim, achou, vistos = time.time() + 7, [], set()
    for raiz in cfg["pastas"].values():
        for pasta, subs, arqs in os.walk(raiz):
            if time.time() > fim:
                break
            subs[:] = [x for x in subs if not x.startswith((".", "$")) and x not in ("node_modules", "__pycache__", "AppData")]
            for a in arqs:
                cam = os.path.join(pasta, a)
                if a.rsplit(".", 1)[-1].lower() in TIPOS and cam not in vistos and all(p in sem_acento(a) for p in ps):
                    vistos.add(cam)
                    try:
                        achou.append((os.path.getmtime(cam), cam))
                    except OSError:
                        pass
    ACHADOS.clear(); saida = []
    for m, cam in sorted(achou, reverse=True)[:8]:
        i = secrets.token_hex(6); ACHADOS[i] = cam
        saida.append({"id": i, "nome": os.path.basename(cam), "pasta": os.path.basename(os.path.dirname(cam)), "data": f"{datetime.datetime.fromtimestamp(m):%d/%m/%Y}"})
    return saida


def ver_tela():
    """Foto da tela principal, reduzida, só na memória: o arquivo temporário é apagado logo em seguida."""
    arq = os.path.join(PASTA, f"tela-{secrets.token_hex(4)}.jpg")
    try:
        powershell("Add-Type -AssemblyName System.Windows.Forms,System.Drawing;$b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds;"
                   "$i=New-Object System.Drawing.Bitmap $b.Width,$b.Height;$g=[System.Drawing.Graphics]::FromImage($i);$g.CopyFromScreen($b.Left,$b.Top,0,0,$i.Size);"
                   "$e=[Math]::Min(1,1600/$b.Width);$p=New-Object System.Drawing.Bitmap $i,([int]($b.Width*$e)),([int]($b.Height*$e));"
                   f"$p.Save('{arq}',[System.Drawing.Imaging.ImageFormat]::Jpeg)", 20)
        with open(arq, "rb") as f:
            return base64.b64encode(f.read()).decode()
    finally:
        if os.path.exists(arq):
            os.remove(arq)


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
            return {"ok": True, "versao": VERSAO, "pc": os.environ.get("COMPUTERNAME", "PC"), "programas": list(cfg["programas"]), "pastas": list(cfg["pastas"])}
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
            if a in COMBO:
                combo(*COMBO[a]); anotar(a); return {"ok": True}
            if a in ("brilho_mais", "brilho_menos"):
                anotar(a); return brilho(20 if a == "brilho_mais" else -20)
            if a == "estado":
                return estado_pc()
            if a in ("desligar", "reiniciar"):
                subprocess.Popen(["shutdown", "/s" if a == "desligar" else "/r", "/t", "30"], creationflags=SEM_JANELA); anotar(a)
                return {"ok": True, "fala": f"O notebook vai {a} em 30 segundos. Diga cancelar para parar."}
            if a == "cancelar_desligar":
                subprocess.Popen(["shutdown", "/a"], creationflags=SEM_JANELA); anotar(a); return {"ok": True, "fala": "Cancelei. O notebook continua ligado."}
            if a == "suspender":
                anotar(a); ctypes.windll.powrprof.SetSuspendState(0, 0, 0); return {"ok": True}
            if a in VK:
                tecla(VK[a], 5 if a.startswith("volume") else 1); anotar(a); return {"ok": True}
            if a == "bloquear":
                anotar("bloqueou a tela"); ctypes.windll.user32.LockWorkStation(); return {"ok": True}
            if a == "print":
                arq = tirar_print(); anotar("print " + arq); return {"ok": True, "arquivo": "Imagens\\Sexta-prints"}
            return {"ok": False, "erro": "comando desconhecido"}
        if acao == "digitar":
            txt = str(d.get("texto", ""))[:4000]
            time.sleep(max(0, min(10, float(d.get("espera") or 0))))
            digitar(txt); anotar(f"digitou {len(txt)} letras"); return {"ok": True}
        if acao == "procurar":
            r = procurar(str(d.get("nome", ""))[:120], cfg); anotar(f"procurou arquivo, achou {len(r)}"); return {"ok": True, "arquivos": r}
        if acao == "abrir_arquivo":
            cam = ACHADOS.get(str(d.get("id", "")))
            if not cam or not os.path.isfile(cam):
                return {"ok": False, "erro": "Procure o arquivo de novo."}
            os.startfile(cam); anotar("abriu arquivo " + os.path.basename(cam)); return {"ok": True}
        if acao == "ver_tela":
            anotar("mostrou a tela"); return {"ok": True, "imagem": ver_tela()}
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
    print("Ajudante do Sexta-feira ligado. Código:", cfg["codigo"])
    srv.serve_forever()


if __name__ == "__main__":
    main()
