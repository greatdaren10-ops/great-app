package com.ohiole.drip;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class DripWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_ADD = "com.ohiole.drip.WIDGET_ADD";

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("drip_widget", Context.MODE_PRIVATE);
    }

    static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(c));
    }

    @Override
    public void onReceive(Context c, Intent i) {
        super.onReceive(c, i);
        if (ACTION_ADD.equals(i.getAction())) {
            SharedPreferences p = prefs(c);
            float add = p.getFloat("addOz", 8f);
            boolean sameDay = today().equals(p.getString("day", ""));
            float oz = (sameDay ? p.getFloat("oz", 0f) : 0f) + add;
            p.edit().putFloat("oz", oz).putString("day", today())
                    .putFloat("pending", p.getFloat("pending", 0f) + add).apply();
            refreshAll(c);
        }
    }

    static void refreshAll(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        int[] ids = m.getAppWidgetIds(new ComponentName(c, DripWidgetProvider.class));
        for (int id : ids) m.updateAppWidget(id, build(c));
    }

    static String fmt(float oz, String unit) {
        if ("ml".equals(unit)) return String.valueOf(Math.round(oz * 29.5735f));
        float r = Math.round(oz * 10f) / 10f;
        if (r == Math.floor(r)) return String.valueOf((int) r);
        return String.format(Locale.US, "%.1f", r);
    }

    static RemoteViews build(Context c) {
        SharedPreferences p = prefs(c);
        boolean sameDay = today().equals(p.getString("day", ""));
        float oz = sameDay ? p.getFloat("oz", 0f) : 0f;
        float goal = p.getFloat("goal", 64f);
        String unit = p.getString("unit", "oz");
        int streak = p.getInt("streak", 0);
        float addOz = p.getFloat("addOz", 8f);
        int pct = goal > 0 ? Math.min(100, Math.round(oz * 100f / goal)) : 0;

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.drip_widget);
        v.setTextViewText(R.id.w_amount, fmt(oz, unit));
        v.setTextViewText(R.id.w_goal, "of " + fmt(goal, unit) + " " + unit);
        v.setProgressBar(R.id.w_progress, 100, pct, false);
        String status = pct >= 100 ? "Goal hit! Drip is happy" : (oz <= 0 ? "Drip is thirsty" : pct + "% of today's goal");
        v.setTextViewText(R.id.w_status, status);
        v.setTextViewText(R.id.w_streak, streak > 0 ? "🔥 " + streak : "");
        v.setTextViewText(R.id.w_add, "+ " + fmt(addOz, unit) + " " + unit);

        Intent open = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (open != null) {
            PendingIntent po = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            v.setOnClickPendingIntent(R.id.w_root, po);
        }
        Intent add = new Intent(c, DripWidgetProvider.class).setAction(ACTION_ADD);
        PendingIntent pa = PendingIntent.getBroadcast(c, 1, add, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        v.setOnClickPendingIntent(R.id.w_add, pa);
        return v;
    }
}
