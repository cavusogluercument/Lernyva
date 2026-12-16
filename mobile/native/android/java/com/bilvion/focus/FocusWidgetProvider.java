package com.bilvion.focus;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.view.View;
import android.widget.RemoteViews;
import java.time.LocalDate;

public class FocusWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "bilvion_widget_v1";

    static boolean save(Context context, FocusWidgetState state) {
        SharedPreferences.Editor editor = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear();
        if (state.enabled) {
            editor.putBoolean("enabled", true).putString("day", state.day)
                .putInt("minutes", state.minutes).putInt("goal", state.goal).putInt("sessions", state.sessions);
        }
        return editor.commit();
    }

    static FocusWidgetState load(Context context) {
        SharedPreferences p = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            return FocusWidgetState.of(p.getBoolean("enabled", false), p.getString("day", ""),
                p.getInt("minutes", 0), p.getInt("goal", 120), p.getInt("sessions", 0));
        } catch (RuntimeException invalid) { return FocusWidgetState.disabled(); }
    }

    static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] ids = manager.getAppWidgetIds(new ComponentName(context, FocusWidgetProvider.class));
        update(context, manager, ids);
    }

    private static void update(Context context, AppWidgetManager manager, int[] ids) {
        FocusWidgetState state = load(context);
        boolean current = state.isCurrent(LocalDate.now());
        for (int id : ids) {
            // Explicit immutable activity intent: no externally supplied commands or data.
            Intent open = new Intent(context, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent launch = PendingIntent.getActivity(context, id, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.bilvion_focus_widget);
            views.setOnClickPendingIntent(R.id.widget_root, launch);
            views.setViewVisibility(R.id.widget_metrics, current ? View.VISIBLE : View.GONE);
            views.setViewVisibility(R.id.widget_message, current ? View.GONE : View.VISIBLE);
            views.setTextViewText(R.id.widget_message, context.getString(state.enabled
                ? R.string.widget_new_day : R.string.widget_disabled));
            if (current) {
                views.setTextViewText(R.id.widget_minutes,
                    context.getString(R.string.widget_minutes_value, state.minutes, state.goal));
                views.setTextViewText(R.id.widget_sessions, context.getString(R.string.widget_sessions_value, state.sessions));
                views.setProgressBar(R.id.widget_progress, state.goal, state.progress(), false);
                views.setContentDescription(R.id.widget_progress,
                    context.getString(R.string.widget_minutes_value, state.minutes, state.goal));
            }
            manager.updateAppWidget(id, views);
        }
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) { update(c, m, ids); }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, android.os.Bundle opts) {
        update(c, m, new int[]{id});
    }

    @Override
    public void onEnabled(Context c) { super.onEnabled(c); updateAll(c); }

    @Override
    public void onReceive(Context c, Intent intent) {
        super.onReceive(c, intent);
        String action = intent.getAction();
        if (Intent.ACTION_DATE_CHANGED.equals(action) || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)) updateAll(c);
    }
}
