package app.hrsmart.sexta;

import android.content.Context;
import android.content.res.AssetManager;

import org.vosk.LibVosk;
import org.vosk.LogLevel;
import org.vosk.Model;
import org.vosk.SpeakerModel;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Modelos do Vosk (português e voz): vêm dentro do app e são copiados uma vez para a pasta dele. Ficam abertos enquanto o app vive. */
final class Modelos {
    private static final String VERSAO = "pt-0.3+spk-0.4";
    private static Model fala;
    private static SpeakerModel voz;

    static synchronized Model fala(Context c) throws IOException { if (fala == null) { LibVosk.setLogLevel(LogLevel.WARNINGS); fala = new Model(pasta(c, "vosk-pt")); } return fala; }
    static synchronized SpeakerModel voz(Context c) throws IOException { if (voz == null) voz = new SpeakerModel(pasta(c, "vosk-voz")); return voz; }

    private static String pasta(Context c, String nome) throws IOException {
        File d = new File(c.getFilesDir(), nome), ok = new File(d, "completo-" + VERSAO);
        if (!ok.exists()) { copiar(c.getAssets(), nome, d); if (!ok.createNewFile() && !ok.exists()) throw new IOException("sem espaço no celular"); }
        return d.getAbsolutePath();
    }
    private static void copiar(AssetManager a, String de, File para) throws IOException {
        String[] l = a.list(de);
        if (l != null && l.length > 0) { if (!para.isDirectory() && !para.mkdirs()) throw new IOException("sem espaço no celular"); for (String n : l) copiar(a, de + "/" + n, new File(para, n)); return; }
        try (InputStream in = a.open(de); OutputStream out = new FileOutputStream(para)) { byte[] b = new byte[64 * 1024]; int n; while ((n = in.read(b)) > 0) out.write(b, 0, n); }
    }
}
