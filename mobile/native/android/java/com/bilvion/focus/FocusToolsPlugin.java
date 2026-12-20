package com.bilvion.focus;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.view.HapticFeedbackConstants;
import android.view.View;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "FocusTools")
public class FocusToolsPlugin extends Plugin {
    @PluginMethod
    public void syncWidget(PluginCall call) {
        FocusWidgetState state;
        try {
            state = FocusWidgetState.of(Boolean.TRUE.equals(call.getBoolean("enabled", false)),
                call.getString("day", ""), call.getInt("minutes", -1),
                call.getInt("goal", -1), call.getInt("sessions", -1));
        } catch (RuntimeException ex) {
            call.reject("Invalid widget snapshot");
            return;
        }
        Context context = getContext().getApplicationContext();
        if (!FocusWidgetProvider.save(context, state)) {
            call.reject("Widget storage unavailable");
            return;
        }
        try { FocusWidgetProvider.updateAll(context); call.resolve(); }
        catch (RuntimeException ex) { call.reject("Widget update failed"); }
    }

    @PluginMethod
    public void requestWidgetPin(PluginCall call) {
        try {
            Context c = getContext();
            AppWidgetManager manager = AppWidgetManager.getInstance(c);
            boolean supported = manager.isRequestPinAppWidgetSupported();
            boolean requested = supported && manager.requestPinAppWidget(
                new ComponentName(c, FocusWidgetProvider.class), null, null);
            JSObject result = new JSObject();
            result.put("supported", supported);
            result.put("requested", requested);
            call.resolve(result);
        } catch (RuntimeException ex) { call.reject("Widget request failed"); }
    }

    @PluginMethod
    public void setSystemBarTheme(PluginCall call) {
        String theme = call.getString("theme", "");
        if (!"light".equals(theme) && !"dark".equals(theme)) {
            call.reject("Invalid theme");
            return;
        }
        if (!(getActivity() instanceof MainActivity)) {
            call.reject("Activity unavailable");
            return;
        }
        MainActivity activity = (MainActivity) getActivity();
        activity.runOnUiThread(() -> {
            try {
                activity.applySystemBarTheme("light".equals(theme));
                call.resolve();
            } catch (RuntimeException ex) { call.reject("System bar theme unavailable"); }
        });
    }

    @PluginMethod
    public void touchFeedback(PluginCall call) {
        if (getActivity() == null) { call.resolve(); return; }
        getActivity().runOnUiThread(() -> {
            try {
                View decor = getActivity().getWindow().getDecorView();
                // No override flags: respect the user's system touch-feedback setting.
                decor.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
                call.resolve();
            } catch (RuntimeException ex) { call.reject("Touch feedback unavailable"); }
        });
    }
}
