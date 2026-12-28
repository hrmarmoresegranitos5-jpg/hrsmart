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

/** O que o Sexta-feira faz no celular: abrir links e apps (com a tela apagada vira um aviso pra tocar). */
final class Acoes {
    // github.io: domínio autorizado no login do Google (Firebase)
    static final String SITE = "https://hrmarmoresegranitos5-jpg.github.io/hrsmart/sexta/";
    static final String CANAL_ESCUTA = "escuta", CANAL_AVISO = "avisos";
    private static int idAviso = 100;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sexta", Context.MODE_PRIVATE); }

    static void canais(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CANAL_ESCUTA, "Sexta-feira ouvindo", NotificationManager.IMPORTANCE_LOW));
        NotificationChannel av = new NotificationChannel(CANAL_AVISO, "Pedidos do Sexta-feira", NotificationManager.IMPORTANCE_HIGH);
        av.setDescription("Quando ele prepara algo com a tela apagada (WhatsApp, apps)");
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

    static String celular(Context c, String acao, String valor) {
        android.media.AudioManager am = c.getSystemService(android.media.AudioManager.class);
        String v = valor == null ? "" : valor.trim();
        try {
            switch (acao == null ? "" : acao) {
                case "lanterna_ligar": return lanterna(c, true) ? "Lanterna ligada." : "Este celular não tem lanterna.";
                case "lanterna_desligar": return lanterna(c, false) ? "Lanterna desligada." : "Este celular não tem lanterna.";
                case "volume_mais": case "volume_menos":
                    for (int i = 0; i < 3; i++) am.adjustStreamVolume(android.media.AudioManager.STREAM_MUSIC, acao.equals("volume_mais") ? android.media.AudioManager.ADJUST_RAISE : android.media.AudioManager.ADJUST_LOWER, android.media.AudioManager.FLAG_SHOW_UI);
                    return acao.equals("volume_mais") ? "Aumentei." : "Baixei.";
                case "silenciar": am.adjustStreamVolume(android.media.AudioManager.STREAM_MUSIC, android.media.AudioManager.ADJUST_MUTE, 0); return "Som desligado.";
                case "tocar_pausar": return midia(am, android.view.KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE);
                case "proxima": return midia(am, android.view.KeyEvent.KEYCODE_MEDIA_NEXT);
                case "anterior": return midia(am, android.view.KeyEvent.KEYCODE_MEDIA_PREVIOUS);
                case "bateria": {
                    int n = c.getSystemService(android.os.BatteryManager.class).getIntProperty(android.os.BatteryManager.BATTERY_PROPERTY_CAPACITY);
                    return "Seu celular está com " + n + " por cento de bateria.";
                }
                case "alarme": {
                    java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d{1,2})\\D+(\\d{2})").matcher(v);
                    int h, min = 0;
                    if (m.find()) { h = Integer.parseInt(m.group(1)); min = Integer.parseInt(m.group(2)); } else h = Integer.parseInt(v.replaceAll("\\D", ""));
                    if (h > 23 || min > 59) return "Não entendi a hora do alarme.";
                    return relogio(c, new Intent(android.provider.AlarmClock.ACTION_SET_ALARM).putExtra(android.provider.AlarmClock.EXTRA_HOUR, h).putExtra(android.provider.AlarmClock.EXTRA_MINUTES, min),
                            "alarme para " + h + (min == 0 ? " horas" : " e " + min));
                }
                case "timer": {
                    int min = Integer.parseInt(v.replaceAll("\\D", ""));
                    if (min < 1 || min > 1440) return "Diga o tempo em minutos.";
                    return relogio(c, new Intent(android.provider.AlarmClock.ACTION_SET_TIMER).putExtra(android.provider.AlarmClock.EXTRA_LENGTH, min * 60), "timer de " + min + (min == 1 ? " minuto" : " minutos"));
                }
                default: return "";
            }
        } catch (NumberFormatException e) { return "Não entendi o tempo.";
        } catch (Exception e) { android.util.Log.e("Sexta", "celular " + acao, e); return ""; }
    }

    private static String midia(android.media.AudioManager am, int tecla) {
        am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_DOWN, tecla));
        am.dispatchMediaKeyEvent(new android.view.KeyEvent(android.view.KeyEvent.ACTION_UP, tecla));
        return "Feito.";
    }

    private static boolean lanterna(Context c, boolean ligar) throws Exception {
        android.hardware.camera2.CameraManager cm = c.getSystemService(android.hardware.camera2.CameraManager.class);
        for (String id : cm.getCameraIdList()) {
            if (Boolean.TRUE.equals(cm.getCameraCharacteristics(id).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE))) { cm.setTorchMode(id, ligar); return true; }
        }
        return false;
    }

    /** Alarme e timer usam o relógio do celular. Com a tela apagada, o Android exige um toque no aviso. */
    private static String relogio(Context c, Intent i, String oque) {
        i.putExtra(android.provider.AlarmClock.EXTRA_MESSAGE, "Sexta-feira").putExtra(android.provider.AlarmClock.EXTRA_SKIP_UI, true).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        boolean naTela = MainActivity.visivel;
        if (!lancar(c, i, "Toque para confirmar o " + oque)) return "Não consegui abrir o relógio do celular.";
        return naTela ? "Pronto, " + oque + "." : "Deixei o " + oque + " num aviso. Toque nele para confirmar.";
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
