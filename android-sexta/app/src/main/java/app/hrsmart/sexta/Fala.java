package app.hrsmart.sexta;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;

import java.util.Locale;

/** Voz da Sexta-feira (texto → fala do Android), uma só para o app inteiro. */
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
            tts.setPitch(1.02f);
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { }
                @Override public void onDone(String id) { acabou(); }
                @Override public void onError(String id) { acabou(); }
            });
            if (pendente != null) { String p = pendente; pendente = null; falar(c, p, fimAtual); }
        });
    }

    static void falar(Context c, String texto, Fim fim) {
        iniciar(c);
        fimAtual = fim;
        if (!ok) { pendente = texto; return; }
        falando = true;
        tts.speak(texto, TextToSpeech.QUEUE_FLUSH, null, "sx" + System.nanoTime());
    }

    static void parar() { if (tts != null) tts.stop(); acabou(); }

    private static void acabou() {
        falando = false;
        Fim f = fimAtual; fimAtual = null;
        if (f != null) MAIN.postDelayed(f::pronto, 250);
    }
}
