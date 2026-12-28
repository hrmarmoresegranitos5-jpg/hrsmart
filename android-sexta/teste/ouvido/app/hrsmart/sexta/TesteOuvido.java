package app.hrsmart.sexta;

import org.vosk.*;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.file.*;
import java.util.*;

/** Passa gravações pelo mesmo código do app: conta acertos, enganos e compara vozes. Uso: TesteOuvido modelo modeloVoz pasta */
public class TesteOuvido {
    static short[] ler(Path p) throws Exception { byte[] b = Files.readAllBytes(p); short[] s = new short[b.length / 2]; ByteBuffer.wrap(b).order(ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(s); return s; }
    static List<Path> lista(String d) throws Exception { try (var s = Files.list(Path.of(d))) { return s.filter(x -> x.toString().endsWith(".raw")).sorted().toList(); } }
    public static void main(String[] a) throws Exception {
        LibVosk.setLogLevel(LogLevel.WARNINGS);
        try (Model m = new Model(a[0]); SpeakerModel sm = new SpeakerModel(a[1])) {
            for (String g : new String[]{"sim", "sim-ruido", "nao", "fala"}) {
                int deu = 0, tot = 0; double seg = 0; long t0 = System.nanoTime(); List<String> ex = new ArrayList<>(); List<Float> notas = new ArrayList<>();
                for (Path p : lista(a[2] + "/" + g)) {
                    short[] s = ler(p); tot++; seg += s.length / 16000.0; int n = 0; double quando = 0;
                    try (OuvidoVosk o = new OuvidoVosk(m)) {
                        o.minimo = 0;   // guarda a certeza, para escolher o limite
                        for (int i = 0; i + 512 <= s.length; i += 512) if (o.ouviu(Arrays.copyOfRange(s, i, i + 512))) { n++; notas.add(o.ultima); if (quando == 0) quando = i / 16000.0; }
                    }
                    if (n > 0) deu++; if ((n > 0) != g.startsWith("sim")) ex.add(p.getFileName().toString());
                }
                Collections.sort(notas);
                System.out.printf(Locale.US, "%s: ouviu em %d de %d (%.0f s de som, %.1f%% do processador). certezas %s. fora do esperado: %s%n", g, deu, tot, seg, (System.nanoTime() - t0) / 1e7 / Math.max(1, seg), notas.size() > 14 ? notas.subList(0, 14) : notas, ex.size() > 25 ? ex.subList(0, 25) + "… " + ex.size() : ex);
            }
            // vozes. Cadastro: fala longa + chamadas curtas (nunca a que está sendo testada). "centro" é a voz média, que se desconta para sobrar o que é da pessoa.
            Map<String, Map<String, double[]>> v = new TreeMap<>();
            for (String g : new String[]{"cadastro", "sim", "sim-ruido", "nao"}) for (Path p : lista(a[2] + "/" + g)) { double[] x = OuvidoVosk.voz(m, sm, ler(p)); if (x != null) v.computeIfAbsent(p.getFileName().toString().split("[_.]")[0], k -> new TreeMap<>()).put(g + "/" + p.getFileName(), OuvidoVosk.norma(x)); }
            double[] cg = new double[128]; for (var q : v.values()) { double[] md = OuvidoVosk.media(q.values()); for (int k = 0; k < 128; k++) cg[k] += md[k] / v.size(); }
            StringBuilder sb = new StringBuilder(); for (double x : cg) sb.append(String.format(Locale.US, "%.4f,", x)); System.out.println("centro " + sb);
            for (String modo : new String[]{"longa", "longa centro", "curtas", "curtas centro", "curtas max centro"}) {
                List<Double> mesma = new ArrayList<>(), outra = new ArrayList<>();
                for (var dono : v.entrySet()) {
                    double[] centro = new double[128]; if (modo.contains("centro")) { int n = 0; for (var q : v.entrySet()) if (!q.getKey().equals(dono.getKey())) { double[] md = OuvidoVosk.media(q.getValue().values()); for (int k = 0; k < 128; k++) centro[k] += md[k]; n++; } for (int k = 0; k < 128; k++) centro[k] /= n; }
                    for (var quem : v.entrySet()) for (var t : quem.getValue().entrySet()) {
                        if (!t.getKey().startsWith("sim")) continue; String frase = t.getKey().replaceAll(".*_", "");
                        List<double[]> cads = new ArrayList<>(); for (var c : dono.getValue().entrySet()) if (c.getKey().startsWith("cadastro") || modo.startsWith("curtas") && c.getKey().startsWith("sim/") && !c.getKey().endsWith("_" + frase)) cads.add(c.getValue());
                        double nota = modo.contains("max") ? cads.stream().mapToDouble(c -> OuvidoVosk.parecida(OuvidoVosk.menos(c, centro), OuvidoVosk.menos(t.getValue(), centro))).sorted().skip(Math.max(0, cads.size() - 2)).average().orElse(0)
                                : OuvidoVosk.parecida(OuvidoVosk.menos(OuvidoVosk.media(cads), centro), OuvidoVosk.menos(t.getValue(), centro));
                        (quem.getKey().equals(dono.getKey()) ? mesma : outra).add(nota);
                    }
                }
                StringBuilder o = new StringBuilder(modo + " → dono/outro:"); for (double l = 0; l < .85; l += .05) { double k = l; o.append(String.format(Locale.US, " %.2f:%.0f/%.0f", l, 100.0 * mesma.stream().filter(x -> x >= k).count() / mesma.size(), 100.0 * outra.stream().filter(x -> x >= k).count() / outra.size())); } System.out.println(o);
            }
        }
    }
}
