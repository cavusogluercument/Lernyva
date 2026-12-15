package com.bilvion.focus;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LocalStudy")
public class LocalStudyPlugin extends Plugin {
    private LocalStudyStore store;
    @Override public void load() {
        store = new LocalStudyStore(getContext());
    }

    @PluginMethod public void read(PluginCall call) {
        try {
            LocalStudyStore.Record record = store.read(call.getString("namespace"), call.getString("key"));
            JSObject result = new JSObject();
            result.put("found", record != null);
            if (record != null) {
                result.put("payload", record.payload);
                result.put("revision", record.revision);
            }
            call.resolve(result);
        } catch (IllegalArgumentException e) {
            call.reject("Invalid record identity", "INVALID_INPUT");
        } catch (RuntimeException e) {
            call.reject("Local database read failed", "STORAGE_ERROR");
        }
    }

    @PluginMethod public void write(PluginCall call) {
        try {
            Object raw = call.getData().opt("expectedRevision");
            if (!(raw instanceof Number)) throw new IllegalArgumentException();
            double revision = ((Number) raw).doubleValue();
            if (!Double.isFinite(revision) || revision < 0 || revision >= 9007199254740991L || revision != Math.floor(revision))
                throw new IllegalArgumentException();
            long next = store.write(call.getString("namespace"), call.getString("key"),
                    call.getString("payload"), (long) revision);
            JSObject result = new JSObject();
            result.put("ok", next != 0);
            result.put("revision", next);
            call.resolve(result);
        } catch (IllegalArgumentException e) {
            call.reject("Invalid record or revision", "INVALID_INPUT");
        } catch (RuntimeException e) {
            call.reject("Local database write failed", "STORAGE_ERROR");
        }
    }
    @PluginMethod public void listKeys(PluginCall call) {
        try {
            String after = call.getString("after", "");
            org.json.JSONArray keys = store.listKeys(call.getString("namespace"), after);
            boolean more = keys.length() > 100;
            if (more) keys.remove(100);
            JSObject result = new JSObject();
            result.put("keys", keys);
            result.put("more", more);
            call.resolve(result);
        } catch (IllegalArgumentException e) {
            call.reject("Invalid listing parameters", "INVALID_INPUT");
        } catch (RuntimeException e) {
            call.reject("Local database listing failed", "STORAGE_ERROR");
        }
    }

    @Override protected void handleOnDestroy() {
        if (store != null) store.close();
        super.handleOnDestroy();
    }
}
