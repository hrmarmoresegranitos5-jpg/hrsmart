package app.hrsmart.sexta;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.util.function.Consumer;

import ai.picovoice.eagle.EagleProfile;
import ai.picovoice.eagle.EagleProfiler;

/** Tela da Sexta-feira: a mesma página do site, com o ouvido e a voz do celular. */
public class MainActivity extends Activity {
    static volatile boolean visivel;
    static volatile boolean cancelarCadastro;
    private static WeakReference<MainActivity> atual = new WeakReference<>(null);
    private static final Handler MAIN = new Handler(Looper.getMainLooper());
    private static final int PEDIDO_PERMISSAO = 1, PEDIDO_PALAVRA = 2;
    private WebView web;
    private boolean ligarDepoisDaPermissao;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        atual = new WeakReference<>(this);
        Acoes.canais(this);
        Fala.iniciar(this);
        web = criarWeb(this, false);
        setContentView(web);
        web.loadUrl(Acoes.SITE + "?app=android");
        if (Acoes.prefs(this).getBoolean("ouvir", false) && temMic()) iniciarServico();
    }

    @Override protected void onResume() { super.onResume(); visivel = true; js("window.sextaNativoMudou&&sextaNativoMudou()"); Atualizador.conferir(this, 30); }
    @Override protected void onPause() { visivel = false; super.onPause(); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else moveTaskToBack(true); }

    // ---------- página ----------
    @SuppressLint("SetJavaScriptEnabled")
    static WebView criarWeb(Context c, boolean servico) {
        WebView w = new WebView(c);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " SextaAndroid/" + BuildConfig.VERSION_NAME);
        w.setBackgroundColor(0xFF07080D);
        w.addJavascriptInterface(new Ponte(c, servico), "SextaNativo");
        w.addJavascriptInterface(new Externo(c), "desktop");
        WebView.setWebContentsDebuggingEnabled(true);
        w.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(android.webkit.ConsoleMessage m) {
                android.util.Log.i("SextaWeb", (servico ? "[servico] " : "") + m.messageLevel() + " " + m.message() + " @" + m.sourceId() + ":" + m.lineNumber());
                return true;
            }
        });
        w.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                String h = String.valueOf(u.getHost());
                if (h.equals("hrmarmoresegranitos5-jpg.github.io") || h.equals("hrsmart.app.br") || h.equals("www.hrsmart.app.br")) return false;
                Acoes.abrir(c, u.toString(), "Toque para abrir");
                return true;
            }
        });
        return w;
    }

    /** window.desktop.abrirExterno: o login do Google abre no Chrome e volta pro app sozinho. */
    static final class Externo {
        private final Context c;
        Externo(Context c) { this.c = c.getApplicationContext(); }
        @JavascriptInterface public void abrirExterno(String url) { Acoes.abrir(c, url, "Toque para entrar com o Google"); }
    }

    static void js(String codigo) {
        MAIN.post(() -> { MainActivity a = atual.get(); if (a != null && a.web != null) a.web.evaluateJavascript(codigo, null); });
    }

    static void acao(Consumer<MainActivity> f) { MAIN.post(() -> { MainActivity a = atual.get(); if (a != null) f.accept(a); }); }

    // ---------- ouvir com a tela apagada ----------
    private boolean temMic() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }

    void escuta(boolean ligar) {
        Acoes.prefs(this).edit().putBoolean("ouvir", ligar).apply();
        if (!ligar) { stopService(new Intent(this, EscutaService.class)); MAIN.postDelayed(() -> js("window.sextaNativoMudou&&sextaNativoMudou()"), 400); return; }
        if (!temMic() || (android.os.Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)) {
            ligarDepoisDaPermissao = true;
            requestPermissions(android.os.Build.VERSION.SDK_INT >= 33
                    ? new String[]{Manifest.permission.RECORD_AUDIO, Manifest.permission.POST_NOTIFICATIONS}
                    : new String[]{Manifest.permission.RECORD_AUDIO}, PEDIDO_PERMISSAO);
            return;
        }
        iniciarServico();
    }

    private void iniciarServico() {
        startForegroundService(new Intent(this, EscutaService.class));
        MAIN.postDelayed(() -> js("window.sextaNativoMudou&&sextaNativoMudou()"), 800);
    }

    void reiniciarEscuta() {
        if (EscutaService.inst == null) { js("window.sextaNativoMudou&&sextaNativoMudou()"); return; }
        stopService(new Intent(this, EscutaService.class));
        MAIN.postDelayed(this::iniciarServico, 900);
    }

    @Override public void onRequestPermissionsResult(int cod, String[] p, int[] r) {
        if (cod != PEDIDO_PERMISSAO) return;
        if (temMic() && ligarDepoisDaPermissao) iniciarServico();
        else if (!temMic()) js("window.sextaAviso&&sextaAviso('Sem o microfone eu não consigo te ouvir. Libere nas permissões do app.')");
        ligarDepoisDaPermissao = false;
    }

    void permitirAtualizar() {
        try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()))); }
        catch (Exception e) { startActivity(new Intent(Settings.ACTION_SECURITY_SETTINGS)); }
        Acoes.prefs(this).edit().putLong("atu_ult", 0).apply();
    }

    @SuppressLint("BatteryLife")
    void pedirBateria() {
        PowerManager pm = getSystemService(PowerManager.class);
        if (pm.isIgnoringBatteryOptimizations(getPackageName())) { js("window.sextaAviso&&sextaAviso('Já está liberado: o Android não vai desligar a Sexta-feira.')"); return; }
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
        catch (Exception e) { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); }
    }

    // ---------- arquivo da palavra "Sexta-feira" (.ppn da Picovoice) ----------
    void escolherPalavra() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        startActivityForResult(i, PEDIDO_PALAVRA);
    }

    @Override protected void onActivityResult(int cod, int res, Intent d) {
        super.onActivityResult(cod, res, d);
        if (cod != PEDIDO_PALAVRA || res != RESULT_OK || d == null || d.getData() == null) return;
        try (InputStream in = getContentResolver().openInputStream(d.getData());
             OutputStream out = new FileOutputStream(new File(getFilesDir(), "sexta.ppn"))) {
            byte[] buf = new byte[8192]; int n, total = 0;
            while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); total += n; }
            if (total < 1000) throw new Exception("arquivo pequeno demais");
            js("window.sextaAviso&&sextaAviso('Palavra “Sexta-feira” guardada ✓')");
            reiniciarEscuta();
        } catch (Exception e) {
            new File(getFilesDir(), "sexta.ppn").delete();
            js("window.sextaAviso&&sextaAviso('Esse arquivo não serviu. Escolha o .ppn baixado da Picovoice.')");
        }
    }

    // ---------- cadastrar a voz do Hangel (Eagle) ----------
    void cadastrarVoz() {
        String chave = Acoes.prefs(this).getString("pico", "");
        if (chave.isEmpty()) { js("window.sextaVozFim&&sextaVozFim(false,'Coloque a chave da Picovoice primeiro')"); return; }
        if (!temMic()) { ligarDepoisDaPermissao = false; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, PEDIDO_PERMISSAO); return; }
        final boolean voltar = EscutaService.inst != null;
        if (voltar) stopService(new Intent(this, EscutaService.class));
        cancelarCadastro = false;
        new Thread(() -> {
            EagleProfiler pr = null; AudioRecord ar = null; String erro = null; boolean ok = false;
            try {
                Thread.sleep(voltar ? 900 : 100);
                pr = new EagleProfiler.Builder().setAccessKey(chave).build(this);
                int sr = pr.getSampleRate(), fl = Math.max(pr.getFrameLength(), 512) * 4;
                ar = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT,
                        Math.max(AudioRecord.getMinBufferSize(sr, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), fl * 4));
                ar.startRecording();
                short[] f = new short[fl];
                long fim = System.currentTimeMillis() + 90_000;
                float pct = 0;
                while (!cancelarCadastro && pct < 100f && System.currentTimeMillis() < fim) {
                    int lido = 0;
                    while (lido < fl) { int r = ar.read(f, lido, fl - lido); if (r <= 0) break; lido += r; }
                    if (lido < fl) continue;
                    pct = pr.enroll(f);
                    final int p = Math.round(pct);
                    js("window.sextaVozProgresso&&sextaVozProgresso(" + p + ")");
                }
                if (pct >= 100f) {
                    try { pr.flush(); } catch (Exception ignored) { }
                    EagleProfile perfil = pr.export();
                    Acoes.prefs(this).edit().putString("perfil", Base64.encodeToString(perfil.getBytes(), Base64.NO_WRAP)).putBoolean("soMinha", true).apply();
                    perfil.delete();
                    ok = true;
                } else erro = cancelarCadastro ? "Cancelado" : "Não deu tempo. Fale mais perto do celular e tente de novo";
            } catch (Exception e) { erro = "Não consegui: " + e.getMessage(); }
            finally {
                if (ar != null) { try { ar.stop(); } catch (Exception ignored) { } ar.release(); }
                if (pr != null) pr.delete();
            }
            final boolean fOk = ok; final String fErro = erro == null ? "" : erro.replace("'", " ");
            js("window.sextaVozFim&&sextaVozFim(" + fOk + ",'" + fErro + "')");
            if (voltar || Acoes.prefs(this).getBoolean("ouvir", false)) MAIN.post(this::iniciarServico);
        }, "sexta-cadastro").start();
    }
}
