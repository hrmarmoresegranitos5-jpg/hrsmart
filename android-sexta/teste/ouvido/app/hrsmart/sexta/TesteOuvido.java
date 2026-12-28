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
            // vozes: cadastro (fala longa) contra pedidos curtos
            Map<String, double[]> cad = new TreeMap<>(); for (Path p : lista(a[2] + "/cadastro")) { double[] v = OuvidoVosk.voz(m, sm, ler(p)); if (v != null) cad.put(p.getFileName().toString().replace(".raw", ""), v); }
            List<Double> mesma = new ArrayList<>(), outra = new ArrayList<>(); int curta = 0;
            for (String g : new String[]{"sim", "sim-ruido"}) for (Path p : lista(a[2] + "/" + g)) {
                double[] v = OuvidoVosk.voz(m, sm, ler(p)); if (v == null) { curta++; continue; } String dono = p.getFileName().toString().split("_")[0];
                for (var e : cad.entrySet()) (e.getKey().equals(dono) ? mesma : outra).add(OuvidoVosk.parecida(e.getValue(), v));
            }
            Collections.sort(mesma); Collections.sort(outra); System.out.println("vozes cadastradas " + cad.keySet() + ", curtas demais " + curta);
            for (double l = .1; l < .9; l += .05) { double k = l; System.out.printf(Locale.US, "limite %.2f: aceita o dono %.0f%%, aceita outra pessoa %.0f%%%n", l, 100.0 * mesma.stream().filter(x -> x >= k).count() / Math.max(1, mesma.size()), 100.0 * outra.stream().filter(x -> x >= k).count() / Math.max(1, outra.size())); }
        }
    }
}
