package app.hrsmart.sexta;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.net.Uri;

import java.text.Normalizer;
import java.util.List;

/** O que a Sexta-feira faz no celular: abrir links e apps (com a tela apagada vira um aviso pra tocar). */
final class Acoes {
    // github.io: domínio autorizado no login do Google (Firebase)
    static final String SITE = "https://hrmarmoresegranitos5-jpg.github.io/hrsmart/sexta/";
    static final String CANAL_ESCUTA = "escuta", CANAL_AVISO = "avisos";
    private static int idAviso = 100;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sexta", Context.MODE_PRIVATE); }

    static void canais(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CANAL_ESCUTA, "Sexta-feira ouvindo", NotificationManager.IMPORTANCE_LOW));
        NotificationChannel av = new NotificationChannel(CANAL_AVISO, "Pedidos da Sexta-feira", NotificationManager.IMPORTANCE_HIGH);
        av.setDescription("Quando ela prepara algo com a tela apagada (WhatsApp, apps)");
        nm.createNotificationChannel(av);
    }

    static String sem(String s) {
        return Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "").toLowerCase().trim();
    }

    /** Abre o endereço. Se o app não estiver na tela, manda um aviso pra tocar (o Android não deixa abrir sozinho). */
    static boolean abrir(Context c, String url, String titulo) {
        if (url == null || !(url.startsWith("https://") || url.startsWith("tel:"))) return false;
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        return lancar(c, i, titulo == null ? "Toque para abrir" : titulo);
    }

    /** Acha um app instalado pelo nome falado ("WhatsApp", "câmera", "Instagram"). Devolve o nome achado ou "". */
    static String abrirApp(Context c, String nome) {
        String n = sem(nome).replaceAll("^(o|a|meu|minha|app|aplicativo)\\s+", "");
        if (n.isEmpty()) return "";
        PackageManager pm = c.getPackageManager();
        List<ResolveInfo> l = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
        ResolveInfo achou = null;
        for (ResolveInfo r : l) { if (sem(r.loadLabel(pm).toString()).equals(n)) { achou = r; break; } }
        if (achou == null) for (ResolveInfo r : l) { String lb = sem(r.loadLabel(pm).toString()); if (lb.contains(n) || n.contains(lb)) { achou = r; break; } }
        if (achou == null) return "";
        Intent i = pm.getLaunchIntentForPackage(achou.activityInfo.packageName);
        if (i == null) return "";
        String rot = achou.loadLabel(pm).toString();
        lancar(c, i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), "Toque para abrir " + rot);
        return rot;
    }

    private static boolean lancar(Context c, Intent i, String titulo) {
        android.util.Log.i("Sexta", "abrir " + i.getData() + " visivel=" + MainActivity.visivel);
        if (MainActivity.visivel) {
            try { c.startActivity(i); return true; } catch (Exception e) { android.util.Log.e("Sexta", "abrir", e); return false; }
        }
        PendingIntent pi = PendingIntent.getActivity(c, idAviso, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(c, CANAL_AVISO)
                .setSmallIcon(android.R.drawable.ic_btn_speak_now)
                .setContentTitle("Sexta-feira")
                .setContentText(titulo)
                .setContentIntent(pi).setAutoCancel(true)
                .setCategory(Notification.CATEGORY_REMINDER)
                .build();
        try { c.getSystemService(NotificationManager.class).notify(idAviso++, n); } catch (SecurityException e) { return false; }
        return true;
    }
}
