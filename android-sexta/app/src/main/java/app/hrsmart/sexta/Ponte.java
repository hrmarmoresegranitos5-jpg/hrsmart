package app.hrsmart.sexta;

import android.content.Context;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;

import org.json.JSONObject;

import java.io.File;

/** window.SextaNativo: o que a página do Sexta-feira pode pedir ao celular. */
final class Ponte {
    private final Context c;
    private final boolean servico;

    Ponte(Context c, boolean servico) { this.c = c.getApplicationContext(); this.servico = servico; }

    @JavascriptInterface public void falar(String t) {
        EscutaService s = EscutaService.inst;
        if (s != null) s.ocupado();
        Fala.falar(c, t, () -> {
            if (!servico) MainActivity.js("window.sextaFalou&&sextaFalou()");
            EscutaService e = EscutaService.inst;
            if (e != null) e.livre();
        });
    }

    /** Depois da próxima fala, grava a resposta sem precisar dizer "Sexta-feira" (sim/não da confirmação). */
    @JavascriptInterface public void ouvirResposta() { EscutaService s = EscutaService.inst; if (s != null) s.ouvirDepoisDeFalar = true; }

    /** A página vai falar com a voz natural: a escuta espera até pronto(). */
    @JavascriptInterface public void ocupar() { EscutaService s = EscutaService.inst; if (s != null) s.ocupado(); }

    /** Avisa que terminou sem falar nada (libera o microfone). */
    @JavascriptInterface public void pronto() { EscutaService s = EscutaService.inst; if (s != null && !Fala.falando()) s.livre(); }

    /** Lê a área de transferência (o navegador do app não deixa a página ler sozinha). */
    @JavascriptInterface public String colar() {
        // lê na linha principal da tela (alguns celulares, como Xiaomi, só deixam assim)
        final String[] r = {""};
        final java.util.concurrent.CountDownLatch ok = new java.util.concurrent.CountDownLatch(1);
        new android.os.Handler(android.os.Looper.getMainLooper()).post(() -> {
            try {
                android.content.ClipboardManager cm = c.getSystemService(android.content.ClipboardManager.class);
                android.content.ClipData d = cm == null ? null : cm.getPrimaryClip();
                if (d != null && d.getItemCount() > 0) { CharSequence t = d.getItemAt(0).coerceToText(c); r[0] = t == null ? "" : t.toString(); }
            } catch (Exception ignored) { }
            ok.countDown();
        });
        try { ok.await(1500, java.util.concurrent.TimeUnit.MILLISECONDS); } catch (InterruptedException ignored) { }
        return r[0];
    }

    @JavascriptInterface public boolean abrir(String url) { return Acoes.abrir(c, url, null); }

    @JavascriptInterface public String abrirApp(String nome) { return Acoes.abrirApp(c, nome); }

    /** Lanterna, som, música, alarme, timer e bateria. Devolve a frase para falar, ou "". */
    @JavascriptInterface public String celular(String acao, String valor) { return Acoes.celular(c, acao, valor); }

    @JavascriptInterface public void calar() { Fala.calar(); EscutaService s = EscutaService.inst; if (s != null) s.livre(); }

    @JavascriptInterface public String status() {
        SharedPreferences p = Acoes.prefs(c);
        try {
            return new JSONObject()
                    .put("ouvindo", EscutaService.inst != null)
                    .put("querOuvir", p.getBoolean("ouvir", false))
                    .put("chave", !p.getString("pico", "").isEmpty())
                    .put("palavra", new File(c.getFilesDir(), "sexta.ppn").exists())
                    .put("gratis", true)
                    .put("voz", !p.getString("perfilV", "").isEmpty() || !p.getString("perfil", "").isEmpty() && !p.getString("pico", "").isEmpty())
                    .put("soMinhaVoz", p.getBoolean("soMinha", true))
                    .put("erro", p.getString("erro", ""))
                    .put("versao", BuildConfig.VERSION_NAME)
                    .put("podeAtualizar", c.getPackageManager().canRequestPackageInstalls())
                    .toString();
        } catch (Exception e) { return "{}"; }
    }

    // ---------- só na tela do app ----------
    @JavascriptInterface public void escuta(boolean ligar) { if (!servico) MainActivity.acao(a -> a.escuta(ligar)); }
    @JavascriptInterface public void salvarChavePico(String k) {
        Acoes.prefs(c).edit().putString("pico", k == null ? "" : k.trim()).remove("erro").apply();
        if (!servico) MainActivity.acao(MainActivity::reiniciarEscuta);
    }
    @JavascriptInterface public void escolherPalavra() { if (!servico) MainActivity.acao(MainActivity::escolherPalavra); }
    @JavascriptInterface public void cadastrarVoz() { if (!servico) MainActivity.acao(MainActivity::cadastrarVoz); }
    @JavascriptInterface public void cancelarVoz() { MainActivity.cancelarCadastro = true; }
    @JavascriptInterface public void apagarVoz() { Acoes.prefs(c).edit().remove("perfil").remove("perfilV").apply(); if (!servico) MainActivity.acao(MainActivity::reiniciarEscuta); }
    @JavascriptInterface public void soMinhaVoz(boolean s) { Acoes.prefs(c).edit().putBoolean("soMinha", s).apply(); if (!servico) MainActivity.acao(MainActivity::reiniciarEscuta); }
    @JavascriptInterface public void permitirAtualizar() { if (!servico) MainActivity.acao(MainActivity::permitirAtualizar); }
    @JavascriptInterface public void bateria() { if (!servico) MainActivity.acao(MainActivity::pedirBateria); }
}
