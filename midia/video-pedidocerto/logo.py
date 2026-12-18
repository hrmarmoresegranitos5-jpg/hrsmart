"""Logo da empresa fictícia "Brasa do Velho Chico Hamburgueria" (só para demonstração)."""
import cairocffi as cairo, math

def chama(c, cx, cy, s):
    # chama estilizada: externa laranja e interna amarela
    def forma(k):
        c.move_to(cx, cy - 1.00 * s * k)
        c.curve_to(cx + 0.18 * s * k, cy - 0.62 * s * k, cx + 0.62 * s * k, cy - 0.48 * s * k, cx + 0.50 * s * k, cy + 0.02 * s * k)
        c.curve_to(cx + 0.44 * s * k, cy + 0.34 * s * k, cx + 0.22 * s * k, cy + 0.52 * s * k, cx, cy + 0.54 * s * k)
        c.curve_to(cx - 0.22 * s * k, cy + 0.52 * s * k, cx - 0.46 * s * k, cy + 0.34 * s * k, cx - 0.50 * s * k, cy + 0.04 * s * k)
        c.curve_to(cx - 0.54 * s * k, cy - 0.28 * s * k, cx - 0.30 * s * k, cy - 0.40 * s * k, cx - 0.24 * s * k, cy - 0.62 * s * k)
        c.curve_to(cx - 0.10 * s * k, cy - 0.44 * s * k, cx - 0.04 * s * k, cy - 0.70 * s * k, cx, cy - 1.00 * s * k)
        c.close_path()
    g = cairo.LinearGradient(cx, cy - s, cx, cy + 0.6 * s)
    g.add_color_stop_rgb(0, 1.0, 0.78, 0.18); g.add_color_stop_rgb(0.55, 0.98, 0.42, 0.08); g.add_color_stop_rgb(1, 0.82, 0.16, 0.05)
    forma(1); c.set_source(g); c.fill()
    c.save(); c.translate(0, 0.18 * s)
    g2 = cairo.LinearGradient(cx, cy - 0.5 * s, cx, cy + 0.4 * s)
    g2.add_color_stop_rgb(0, 1.0, 0.95, 0.62); g2.add_color_stop_rgb(1, 1.0, 0.70, 0.15)
    forma(0.52); c.set_source(g2); c.fill(); c.restore()

def texto(c, t, fonte, tam, cx, y, cor, peso=cairo.FONT_WEIGHT_NORMAL, esp=0):
    c.select_font_face(fonte, cairo.FONT_SLANT_NORMAL, peso); c.set_font_size(tam)
    larg = sum(c.text_extents(ch)[4] for ch in t) + esp * (len(t) - 1)
    x = cx - larg / 2
    c.set_source_rgba(*cor)
    for ch in t:
        c.move_to(x, y); c.show_text(ch); x += c.text_extents(ch)[4] + esp

def logo(arq, S=1024, fundo=True):
    sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); c = cairo.Context(sf)
    cx = cy = S / 2; R = S * 0.47
    if fundo:
        g = cairo.RadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R)
        g.add_color_stop_rgb(0, 0.17, 0.12, 0.10); g.add_color_stop_rgb(1, 0.07, 0.05, 0.05)
        c.arc(cx, cy, R, 0, 2 * math.pi); c.set_source(g); c.fill()
        c.set_line_width(S * 0.012); c.set_source_rgb(0.96, 0.52, 0.12); c.arc(cx, cy, R - S * 0.012, 0, 2 * math.pi); c.stroke()
        c.set_line_width(S * 0.004); c.set_source_rgba(0.96, 0.52, 0.12, 0.6); c.arc(cx, cy, R - S * 0.045, 0, 2 * math.pi); c.stroke()
    chama(c, cx, cy - S * 0.20, S * 0.15)
    texto(c, 'BRASA', 'Bebas Neue', S * 0.25, cx, cy + S * 0.11, (1, 0.97, 0.92, 1), esp=S * 0.012)
    texto(c, 'do Velho Chico', 'Pacifico', S * 0.085, cx, cy + S * 0.215, (0.98, 0.62, 0.16, 1))
    # rio: duas ondas
    c.set_line_width(S * 0.008); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for k, a in ((0, 0.9), (1, 0.5)):
        y0 = cy + S * (0.265 + 0.028 * k); c.move_to(cx - S * 0.16, y0)
        for i in range(4):
            x = cx - S * 0.16 + i * S * 0.08
            c.curve_to(x + S * 0.02, y0 - S * 0.014, x + S * 0.06, y0 + S * 0.014, x + S * 0.08, y0)
        c.set_source_rgba(0.40, 0.75, 0.95, a); c.stroke()
    texto(c, 'HAMBURGUERIA', 'Oswald', S * 0.036, cx, cy + S * 0.36, (1, 0.97, 0.92, 0.8), cairo.FONT_WEIGHT_BOLD, esp=S * 0.012)
    sf.write_to_png(arq)

logo('/tmp/pv/logo-brasa.png')
logo('/tmp/pv/logo-brasa-512.png', 512)
