package app.hrsmart.sexta;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioFormat;
import android.media.AudioManager;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.media.ToneGenerator;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.util.Base64;
import android.util.Log;
import android.webkit.WebView;

import java.io.File;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;

import ai.picovoice.eagle.Eagle;
import ai.picovoice.eagle.EagleProfile;
import ai.picovoice.porcupine.Porcupine;

/**
 * Fica ouvindo "Sexta-feira" com a tela apagada (como o OK Google), dentro do celular.
 * Chamou → grava o pedido até a pessoa parar de falar → confere se é a voz do Hangel → manda pro cérebro (página).
 */
public class EscutaService extends Service {
    static volatile EscutaService inst;
    private static final String TAG = "Sexta";
    private static final int ESPERA = 0, GRAVANDO = 1, OCUPADO = 2, RESPOSTA = 3;

    private final Handler main = new Handler(Looper.getMainLooper());
    private volatile boolean rodando;
    private volatile int modo = ESPERA;
    volatile boolean ouvirDepoisDeFalar;
    private Thread laco;
    private PowerManager.WakeLock wl;
    private WebView cerebro;
    private ToneGenerator tom;

    @Override public IBinder onBind(Intent i) { return null; }

    @SuppressLint("WakelockTimeout")
    @Override public void onCreate() {
        super.onCreate();
        inst = this;
        Acoes.canais(this);
        Fala.iniciar(this);
        Notification n = aviso("Diga “Sexta-feira” · só a sua voz");
        try {
            if (android.os.Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            else startForeground(1, n);
        } catch (RuntimeException e) {   // o Android religou o serviço com o app fora da tela: sem microfone, pede um toque em vez de fechar com erro
            Log.w(TAG, "sem permissão para ouvir agora", e);
            Atualizador.avisar(this, "Sexta-feira", "Parei de ouvir. Toque para eu voltar", PendingIntent.getActivity(this, 8, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
            inst = null; stopSelf(); return;
        }
        wl = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "sexta:escuta");
        wl.acquire();
        try { tom = new ToneGenerator(AudioManager.STREAM_NOTIFICATION, 70); } catch (Exception ignored) { }
        cerebro = MainActivity.criarWeb(this, true);
        cerebro.loadUrl(Acoes.SITE + "?app=android&servico=1");
        rodando = true;
        main.post(new Runnable() { @Override public void run() { if (!rodando) return; if (modo == ESPERA) Atualizador.conferir(EscutaService.this, 360); main.postDelayed(this, 60 * 60_000L); } });
        laco = new Thread(this::ouvir, "sexta-escuta");
        laco.start();
    }

    @Override public int onStartCommand(Intent i, int f, int id) { return START_STICKY; }

    @Override public void onDestroy() {
        rodando = false;
        inst = null;
        try { if (laco != null) laco.join(1500); } catch (Exception ignored) { }
        if (wl != null && wl.isHeld()) wl.release();
        if (tom != null) tom.release();
        if (cerebro != null) cerebro.destroy();
        super.onDestroy();
    }

    private Notification aviso(String txt) {
        PendingIntent pi = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, Acoes.CANAL_ESCUTA)
                .setSmallIcon(android.R.drawable.ic_btn_speak_now)
                .setContentTitle("Sexta-feira ouvindo")
                .setContentText(txt).setContentIntent(pi).setOngoing(true).build();
    }

    private void mudarAviso(String txt) { getSystemService(NotificationManager.class).notify(1, aviso(txt)); }

    private void erro(String txt) {
        Acoes.prefs(this).edit().putString("erro", txt).apply();
        mudarAviso(txt);
        MainActivity.js("window.sextaNativoMudou&&sextaNativoMudou()");
    }

    // ---------- chamado pela fala ----------
    void ocupado() { modo = OCUPADO; }
    void livre() {
        if (ouvirDepoisDeFalar) { ouvirDepoisDeFalar = false; bip(); modo = RESPOSTA; }
        else modo = ESPERA;
    }

    private void bip() { if (tom != null) tom.startTone(ToneGenerator.TONE_PROP_BEEP2, 140); }

    // ---------- o ouvido ----------
    private void ouvir() {
        SharedPreferences p = Acoes.prefs(this);
        String chave = p.getString("pico", "");
        File palavra = new File(getFilesDir(), "sexta.ppn");
        Porcupine porc = null; Eagle eagle = null; EagleProfile perfil = null; AudioRecord ar = null; OuvidoVosk vosk = null;
        try {
            // Picovoice é opcional: só com chave e palavra, e se a chave ainda valer. Senão, o ouvido grátis (Vosk).
            if (!chave.isEmpty() && palavra.exists()) try {
                porc = new Porcupine.Builder().setAccessKey(chave).setKeywordPath(palavra.getAbsolutePath())
                        .setModelPath("porcupine_params_pt.pv").setSensitivity(0.65f).build(this);
            } catch (Exception e) { Log.w(TAG, "Picovoice não abriu, uso o Vosk", e); porc = null; }
            if (porc == null) { mudarAviso("Preparando o ouvido…"); vosk = new OuvidoVosk(Modelos.fala(this)); }
            boolean soMinha = p.getBoolean("soMinha", true);
            String pv = p.getString("perfilV", ""), pf = p.getString("perfil", "");
            final double[] minha = soMinha && !pv.isEmpty() ? OuvidoVosk.ler(pv) : null;
            if (minha != null) Modelos.voz(this);
            else if (porc != null && !pf.isEmpty() && soMinha) {
                perfil = new EagleProfile(Base64.decode(pf, Base64.NO_WRAP));
                eagle = new Eagle.Builder().setAccessKey(chave).build(this);
            }
            int fl = porc != null ? porc.getFrameLength() : OuvidoVosk.QUADRO, sr = porc != null ? porc.getSampleRate() : OuvidoVosk.TAXA;
            Log.i(TAG, "ouvido pronto: " + (porc != null ? "Picovoice" : "Vosk") + (minha != null || perfil != null ? ", só a voz dele" : ""));
            int min = AudioRecord.getMinBufferSize(sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            ar = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, Math.max(min, fl * 16));
            ar.startRecording();
            p.edit().remove("erro").apply();
            mudarAviso(perfil != null || minha != null ? "Diga “Sexta-feira” · só a sua voz" : "Diga “Sexta-feira”");
            MainActivity.js("window.sextaNativoMudou&&sextaNativoMudou()");

            short[] f = new short[fl];
            short[] anel = new short[sr * 2];          // últimos 2 s (a própria palavra "Sexta-feira")
            int pos = 0;
            short[] cmd = new short[sr * 10];          // até 10 s de pedido
            short[] chamada = null;
            int n = 0, quadrosVoz = 0, silencio = 0, quadros = 0;
            double ruido = 300;
            final int porSeg = sr / fl;
            while (rodando) {
                if (ar.read(f, 0, fl) != fl) continue;
                for (short s : f) { anel[pos] = s; pos = (pos + 1) % anel.length; }
                int m = modo;
                if (m == OCUPADO) continue;
                double r = rms(f);
                if (m == ESPERA) {
                    ruido = ruido * 0.98 + Math.min(r, 3000) * 0.02;
                    if (porc != null ? porc.process(f) >= 0 : vosk.ouviu(f)) {
                        bip();
                        chamada = new short[anel.length];
                        for (int i = 0; i < anel.length; i++) chamada[i] = anel[(pos + i) % anel.length];
                        modo = GRAVANDO; n = 0; quadrosVoz = 0; silencio = 0; quadros = 0;
                    }
                    continue;
                }
                if (m == RESPOSTA && quadros == 0 && n == 0) { chamada = null; quadrosVoz = 0; silencio = 0; }
                // GRAVANDO ou RESPOSTA: guarda até a pessoa parar de falar
                if (n + fl <= cmd.length) { System.arraycopy(f, 0, cmd, n, fl); n += fl; }
                quadros++;
                boolean voz = r > Math.max(450, ruido * 2.6);
                if (voz) { quadrosVoz++; silencio = 0; } else silencio++;
                boolean acabou = (quadrosVoz > porSeg / 3 && silencio > porSeg * 9 / 10) || n + fl > cmd.length;
                boolean desistiu = quadrosVoz < porSeg / 4 && quadros > porSeg * (m == RESPOSTA ? 7 : 5);
                if (desistiu) { modo = ESPERA; quadros = 0; n = 0; continue; }
                if (!acabou) continue;
                short[] pedido = new short[n];
                System.arraycopy(cmd, 0, pedido, 0, n);
                quadros = 0; n = 0;
                if (minha != null) {
                    double[] v = OuvidoVosk.voz(Modelos.fala(this), Modelos.voz(this), chamada == null ? pedido : juntar(chamada, pedido));
                    double nota = v == null ? 0 : OuvidoVosk.nota(minha, v);
                    Log.i(TAG, "voz conferida (Vosk): " + nota);
                    if (nota < p.getFloat("limiarV", OuvidoVosk.LIMITE)) { modo = ESPERA; if (tom != null) tom.startTone(ToneGenerator.TONE_PROP_NACK, 160); continue; }
                } else if (eagle != null && perfil != null) {
                    float nota = nota(eagle, perfil, chamada == null ? pedido : juntar(chamada, pedido));
                    Log.i(TAG, "voz conferida: " + nota);
                    if (nota < p.getFloat("limiar", 0.55f)) { modo = ESPERA; if (tom != null) tom.startTone(ToneGenerator.TONE_PROP_NACK, 160); continue; }
                }
                modo = OCUPADO;
                final String b64 = Base64.encodeToString(wav(pedido, sr), Base64.NO_WRAP);
                main.post(() -> cerebro.evaluateJavascript("window.sextaAudio&&sextaAudio('" + b64 + "')", null));
                main.postDelayed(() -> { if (modo == OCUPADO && !Fala.falando()) modo = ESPERA; }, 45000);
            }
        } catch (Exception | LinkageError e) {
            Log.e(TAG, "escuta", e);
            String msg = String.valueOf(e.getMessage());
            erro(msg.toLowerCase().contains("accesskey") || msg.toLowerCase().contains("activation") ? "A chave da Picovoice não funcionou" : "Erro ao ouvir: " + msg);
        } finally {
            if (ar != null) { try { ar.stop(); } catch (Exception ignored) { } ar.release(); }
            if (vosk != null) vosk.close();
            if (porc != null) porc.delete();
            if (eagle != null) eagle.delete();
            if (perfil != null) perfil.delete();
        }
    }

    private static float nota(Eagle eagle, EagleProfile perfil, short[] pcm) {
        try {
            float soma = 0; int k = 0;
            // pedaços de 1 s: a nota final é a média dos pedaços com voz
            for (int i = 0; i + 16000 <= pcm.length || (i == 0 && pcm.length > 0); i += 16000) {
                short[] c = new short[Math.min(16000, pcm.length - i)];
                System.arraycopy(pcm, i, c, 0, c.length);
                float[] r = eagle.process(c, new EagleProfile[]{perfil});
                if (r != null && r.length > 0) { soma += r[0]; k++; }
            }
            return k == 0 ? 0 : soma / k;
        } catch (Exception e) { Log.e(TAG, "eagle", e); return 0; }
    }

    private static double rms(short[] f) { double s = 0; for (short x : f) s += (double) x * x; return Math.sqrt(s / f.length); }

    private static short[] juntar(short[] a, short[] b) { short[] r = new short[a.length + b.length]; System.arraycopy(a, 0, r, 0, a.length); System.arraycopy(b, 0, r, a.length, b.length); return r; }

    static byte[] wav(short[] pcm, int sr) {
        ByteBuffer b = ByteBuffer.allocate(44 + pcm.length * 2).order(ByteOrder.LITTLE_ENDIAN);
        b.put("RIFF".getBytes()).putInt(36 + pcm.length * 2).put("WAVE".getBytes()).put("fmt ".getBytes())
                .putInt(16).putShort((short) 1).putShort((short) 1).putInt(sr).putInt(sr * 2).putShort((short) 2).putShort((short) 16)
                .put("data".getBytes()).putInt(pcm.length * 2);
        for (short s : pcm) b.putShort(s);
        return b.array();
    }
}
