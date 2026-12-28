package app.hrsmart.sexta;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import java.util.Locale;

/** Voz do Sexta-feira (texto → fala do Android), uma só para o app inteiro. */
final class Fala {
    interface Fim { void pronto(); }

    private static TextToSpeech tts;
    private static boolean ok;
    private static volatile boolean falando;
    private static Fim fimAtual;
    private static String pendente;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    static boolean falando() { return falando; }

    static void iniciar(Context c) {
        if (tts != null) return;
        tts = new TextToSpeech(c.getApplicationContext(), s -> {
            ok = s == TextToSpeech.SUCCESS;
            if (!ok) return;
            tts.setLanguage(new Locale("pt", "BR"));
            tts.setSpeechRate(1.06f);
            tts.setPitch(homem() ? 0.96f : 0.78f);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { acabou(); }
                @Override public void onError(String id) { acabou(); }
            });
            if (pendente != null) { String p = pendente; pendente = null; falar(c, p, fimAtual); }
        });
    }

    /** Escolhe uma voz de homem em português, se o celular disser qual é; senão fica a padrão, mais grave. */
    private static boolean homem() {
        try {
            for (android.speech.tts.Voice v : tts.getVoices()) {
                if (!"pt".equals(v.getLocale().getLanguage()) || !"BR".equals(v.getLocale().getCountry()) || v.isNetworkConnectionRequired()) continue;
                String n = v.getName().toLowerCase(Locale.ROOT);
                if (n.contains("male") && !n.contains("female") || n.contains("smtm") || n.contains("antonio")) return tts.setVoice(v) == TextToSpeech.SUCCESS;
            }
        } catch (Exception ignored) { }
        return false;
    }

    static void falar(Context c, String texto, Fim fim) {
        iniciar(c);
        fimAtual = fim;
        if (!ok) { pendente = texto; return; }
        falando = true;
        tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "sx" + System.nanoTime());
    }

    /** Para no meio sem avisar que acabou (trocar de tela na apresentação). */
    static void calar() { fimAtual = null; pendente = null; falando = false; if (tts != null) tts.stop(); }

    static void parar() { if (tts != null) tts.stop(); acabou(); }

    private static void acabou() {
        falando = false;
        Fim f = fimAtual; fimAtual = null;
        if (f != null) MAIN.postDelayed(f::pronto, 250);
    }
}
