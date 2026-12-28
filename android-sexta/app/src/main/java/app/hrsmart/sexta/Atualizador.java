package app.hrsmart.sexta;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.util.Log;

import org.json.JSONObject;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Atualização sozinha: confere no GitHub se tem versão nova, baixa e instala.
 * A 1ª vez o Android pede um toque em "Atualizar"; depois (Android 12+) instala sem perguntar.
 */
final class Atualizador {
    private static final String BASE = "https://github.com/hrmarmoresegranitos5-jpg/hrsmart/releases/download/sexta-android/";
    private static final String TAG = "Sexta";
    private static volatile boolean rodando;

    /** Confere no máximo a cada {@code intervaloMin} minutos. */
    static void conferir(Context ctx, long intervaloMin) {
        Context c = ctx.getApplicationContext();
        long agora = System.currentTimeMillis(), ult = Acoes.prefs(c).getLong("atu_ult", 0);
        if (rodando || agora - ult < intervaloMin * 60_000L) return;
        rodando = true;
        Acoes.prefs(c).edit().putLong("atu_ult", agora).apply();
        new Thread(() -> {
            try { verificar(c); } catch (Exception e) { Log.w(TAG, "atualizar", e); } finally { rodando = false; }
        }, "sexta-atualiza").start();
    }

    private static void verificar(Context c) throws Exception {
        JSONObject v = new JSONObject(ler(BASE + "versao.json"));
        int nova = v.optInt("versao", 0);
        if (nova <= BuildConfig.VERSION_CODE) return;
        if (!c.getPackageManager().canRequestPackageInstalls()) {
            Acoes.prefs(c).edit().putBoolean("atu_permissao", true).apply();
            MainActivity.js("window.sextaAtualizar&&sextaAtualizar('permissao')");
            return;
        }
        android.net.ConnectivityManager cm = c.getSystemService(android.net.ConnectivityManager.class);
        if (cm != null && cm.isActiveNetworkMetered()) {   // o app é grande: nunca gasta o plano de dados
            Log.i(TAG, "versão " + nova + " espera o Wi-Fi");
            MainActivity.js("window.sextaAtualizar&&sextaAtualizar('wifi')");
            return;
        }
        Log.i(TAG, "baixando versão " + nova);
        MainActivity.js("window.sextaAtualizar&&sextaAtualizar('baixando')");
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        if (android.os.Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            HttpURLConnection h = abrir(BASE + "Sexta-feira.apk");
            try (InputStream in = h.getInputStream(); OutputStream out = s.openWrite("sexta.apk", 0, h.getContentLengthLong())) {
                byte[] b = new byte[64 * 1024]; int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
                s.fsync(out);
            }
            Intent i = new Intent(c, Resultado.class);
            PendingIntent r = PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_MUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
            s.commit(r.getIntentSender());
        }
    }

    private static HttpURLConnection abrir(String u) throws Exception {
        for (int i = 0; i < 5; i++) {
            HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
            h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setInstanceFollowRedirects(false);
            int code = h.getResponseCode();
            if (code >= 300 && code < 400) { u = h.getHeaderField("Location"); h.disconnect(); continue; }
            if (code != 200) throw new Exception("HTTP " + code);
            return h;
        }
        throw new Exception("redirecionamentos demais");
    }

    private static String ler(String u) throws Exception {
        HttpURLConnection h = abrir(u + "?t=" + System.currentTimeMillis());
        try (InputStream in = h.getInputStream()) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream(); byte[] b = new byte[4096]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            return o.toString("UTF-8");
        }
    }

    /** Resposta do Android ao pedido de instalar. */
    public static class Resultado extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, -999);
            if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirmar = i.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirmar == null) return;
                confirmar.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (MainActivity.visivel) { try { c.startActivity(confirmar); return; } catch (Exception ignored) { } }
                PendingIntent pi = PendingIntent.getActivity(c, 7, confirmar, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                avisar(c, "Versão nova pronta", "Toque para atualizar o Sexta-feira", pi);
            } else if (st != PackageInstaller.STATUS_SUCCESS) {
                Log.w(TAG, "atualização não instalou: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
            }
        }
    }

    /** Depois de atualizar: avisa e (se ela estava ouvindo) pede um toque pra voltar a ouvir. */
    public static class Atualizou extends BroadcastReceiver {
        @Override public void onReceive(Context c, Intent i) {
            Acoes.canais(c);
            if (Intent.ACTION_BOOT_COMPLETED.equals(i.getAction())) {   // o Android 14 não deixa o microfone ligar sozinho ao reiniciar
                if (Acoes.prefs(c).getBoolean("ouvir", false)) avisar(c, "Sexta-feira", "O celular reiniciou. Toque para eu voltar a ouvir", PendingIntent.getActivity(c, 8, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE));
                return;
            }
            if (!Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) return;
            boolean ouvia = Acoes.prefs(c).getBoolean("ouvir", false);
            PendingIntent pi = PendingIntent.getActivity(c, 8, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
            avisar(c, "Sexta-feira atualizado ✓", ouvia ? "Toque para ele voltar a ouvir" : "Versão " + BuildConfig.VERSION_NAME, pi);
        }
    }

    static void avisar(Context c, String titulo, String txt, PendingIntent pi) {
        Notification n = new Notification.Builder(c, Acoes.CANAL_AVISO)
                .setSmallIcon(android.R.drawable.stat_sys_download_done)
                .setContentTitle(titulo).setContentText(txt).setContentIntent(pi).setAutoCancel(true).build();
        try { c.getSystemService(NotificationManager.class).notify(9, n); } catch (SecurityException ignored) { }
    }
}
