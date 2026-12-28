package app.hrsmart.sexta;

import org.vosk.Model;
import org.vosk.Recognizer;
import org.vosk.SpeakerModel;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reconhece "Sexta-feira" dentro do celular com o Vosk (grátis, sem chave e sem internet).
 * Só escuta de verdade quando há voz: no silêncio fica parado, para poupar bateria.
 * Java puro, sem nada do Android: android-sexta/teste/ouvido testa este mesmo arquivo com gravações.
 */
final class OuvidoVosk implements AutoCloseable {
    static final int TAXA = 16000, QUADRO = 512;
    // os outros dias entram para o reconhecedor ter onde encaixar o que parece mas não é
    private static final String FRASES = "[\"sexta feira\", \"segunda feira\", \"terça feira\", \"quarta feira\", \"quinta feira\", \"sexta\", \"feira\", \"[unk]\"]";
    private static final Pattern PALAVRA = Pattern.compile("\"conf\"\\s*:\\s*([0-9.]+)[^}]*?\"word\"\\s*:\\s*\"([^\"]+)\"");
    private static final int ANTES = TAXA / 2 / QUADRO, DEPOIS = TAXA * 9 / 10 / QUADRO;   // meio segundo antes da voz e 0,9 s depois

    private final Recognizer rec;
    private final short[][] anel = new short[ANTES][];
    private int pos, resta;
    private double ruido = 200;
    float minimo = 0.9f;   // medido em teste/ouvido (28/12/2026): 81 de 90 chamadas ouvidas e nenhum engano em 421 falas
    float ultima;   // certeza da última vez que ouviu

    OuvidoVosk(Model m) throws java.io.IOException { rec = new Recognizer(m, TAXA, FRASES); rec.setWords(true); rec.acceptWaveForm(new short[TAXA / 2], TAXA / 2); rec.reset(); }   // esquenta: a primeira vez é mais lenta

    /** Recebe 512 amostras; devolve true quando acabou de ouvir "Sexta-feira". */
    boolean ouviu(short[] f) {
        double s = 0; for (short x : f) s += (double) x * x;
        double r = Math.sqrt(s / f.length);
        ruido = r < ruido ? ruido * 0.9 + r * 0.1 : ruido * 0.998 + Math.min(r, 3000) * 0.002;
        boolean voz = r > Math.max(120, ruido * 2.2);
        if (voz) {
            if (resta == 0) for (int i = 0; i < ANTES; i++) { short[] a = anel[(pos + i) % ANTES]; if (a != null) rec.acceptWaveForm(a, a.length); }
            resta = DEPOIS;
        }
        anel[pos] = f.clone(); pos = (pos + 1) % ANTES;
        if (resta == 0) return false;
        resta--;
        boolean fim = rec.acceptWaveForm(f, f.length);
        if (fim) return certo(rec.getResult());
        if (resta == 0) { boolean ok = certo(rec.getFinalResult()); rec.reset(); return ok; }
        // já apareceu no meio da frase: confere na hora, para o "bip" não demorar
        if (rec.getPartialResult().contains("sexta feira")) { boolean ok = certo(rec.getFinalResult()); rec.reset(); resta = ok ? 0 : resta; return ok; }
        return false;
    }

    /** "sexta" seguida de "feira", as duas com certeza alta. */
    private boolean certo(String json) {
        Matcher m = PALAVRA.matcher(json); String antes = ""; float c0 = 0;
        while (m.find()) {
            float c = Float.parseFloat(m.group(1)); String w = m.group(2);
            if (w.equals("feira") && antes.equals("sexta")) { ultima = Math.min(c, c0); if (ultima >= minimo) return true; }
            antes = w; c0 = c;
        }
        return false;
    }

    void zerar() { rec.reset(); resta = 0; java.util.Arrays.fill(anel, null); }
    @Override public void close() { rec.close(); }

    // ---------- de quem é a voz ----------
    /** Voz média, descontada na comparação para sobrar só o que é da pessoa (medida com 9 vozes em teste/ouvido). */
    static final double[] CENTRO = {-0.0446, -0.0414, 0.053, 0.021, 0.0081, 0.0839, 0.1047, -0.0013, 0.0473, 0.0037, 0.0528, -0.0566, -0.0355, 0.0321, -0.0101, 0.0641, -0.0042, 0.0586, -0.0216, -0.0499, -0.056, 0.0363, 0.0419, -0.0633, 0.0532, 0.0257, -0.0894, -0.0488, 0.0644, 0.044, -0.0257, -0.0349, -0.0123, -0.0167, 0.0017, -0.0039, 0.0191, 0.107, -0.0618, -0.0633, -0.0396, 0.0834, 0.0908, -0.0372, -0.0514, -0.0412, -0.0199, -0.0016, 0.0417, -0.0013, 0.0272, 0.0473, -0.096, -0.0359, -0.023, -0.0361, 0.0346, -0.0241, -0.0039, -0.0145, 0.0326, -0.04, -0.0016, 0.0313, -0.0537, -0.1322, -0.0327, 0.0987, -0.0266, -0.0633, 0.0807, -0.0132, -0.0314, -0.0032, -0.017, 0.0697, -0.0412, -0.0712, 0.048, 0.0214, 0.0357, -0.0458, -0.0275, -0.0128, -0.0662, 0.019, 0.015, 0.0716, -0.0694, 0.0417, 0.0127, 0.019, 0.0345, -0.0261, -0.0765, -0.0363, 0.0124, -0.049, -0.0075, 0.0503, 0.0425, -0.1089, 0.0192, 0.0028, 0.0021, -0.0101, 0.0067, 0.005, -0.0509, -0.0397, -0.0499, 0.0164, 0.0094, -0.0532, 0.0137, 0.0248, -0.0144, -0.0023, -0.0589, 0.0383, 0.0058, -0.0147, -0.0425, -0.004, -0.0123, -0.019, 0.0147, -0.0356};
    /** Limite medido: aceita a voz certa em 97% das vezes e a de outra pessoa em 6%. É conforto, não é senha: mensagem e cobrança continuam pedindo o sim. */
    static final float LIMITE = 0.30f;
    static double nota(double[] cadastro, double[] fala) { return parecida(menos(cadastro, CENTRO), menos(norma(fala), CENTRO)); }
    static String escrever(double[] v) { StringBuilder s = new StringBuilder(); for (double x : v) s.append(s.length() == 0 ? "" : ",").append(Math.round(x * 1e5) / 1e5); return s.toString(); }
    static double[] ler(String s) { String[] p = s.split(","); if (p.length != CENTRO.length) return null; double[] v = new double[p.length]; for (int i = 0; i < p.length; i++) v[i] = Double.parseDouble(p[i]); return v; }

    private static final Pattern VOZ = Pattern.compile("\"spk\"\\s*:\\s*\\[([^\\]]+)\\]");

    /** Impressão da voz (128 números), ou null se a fala foi curta demais. */
    static double[] voz(Model m, SpeakerModel sm, short[] pcm) throws java.io.IOException {
        try (Recognizer r = new Recognizer(m, TAXA, sm)) {
            for (int i = 0; i < pcm.length; i += 4000) { int n = Math.min(4000, pcm.length - i); short[] c = new short[n]; System.arraycopy(pcm, i, c, 0, n); r.acceptWaveForm(c, n); }
            Matcher x = VOZ.matcher(r.getFinalResult()); if (!x.find()) return null;
            String[] p = x.group(1).split(","); double[] v = new double[p.length]; for (int i = 0; i < p.length; i++) v[i] = Double.parseDouble(p[i].trim());
            return v;
        }
    }
    static double[] norma(double[] a) { double s = 0; for (double x : a) s += x * x; s = Math.sqrt(s); double[] r = new double[a.length]; for (int i = 0; i < a.length; i++) r[i] = s == 0 ? 0 : a[i] / s; return r; }
    static double[] media(java.util.Collection<double[]> l) { double[] r = null; for (double[] a : l) { if (r == null) r = new double[a.length]; for (int i = 0; i < a.length; i++) r[i] += a[i] / l.size(); } return r; }
    static double[] menos(double[] a, double[] b) { double[] r = a.clone(); for (int i = 0; i < r.length; i++) r[i] -= b[i]; return r; }
    /** 1 = mesma voz, 0 = nada a ver. */
    static double parecida(double[] a, double[] b) {
        double s = 0, x = 0, y = 0; for (int i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }
        return x == 0 || y == 0 ? 0 : s / Math.sqrt(x * y);
    }
}
