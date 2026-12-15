package com.bilvion.focus;

import android.app.ActivityManager;
import android.content.Context;
import android.os.Build;
import android.os.StatFs;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "LocalInference")
public class LocalInferencePlugin extends Plugin {
    @PluginMethod
    public void capabilities(PluginCall call) {
        try {
            Context context = getContext();
            ActivityManager manager = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
            if (manager == null) {
                call.reject("Memory service unavailable", "RESOURCE_UNAVAILABLE");
                return;
            }
            ActivityManager.MemoryInfo memory = new ActivityManager.MemoryInfo();
            manager.getMemoryInfo(memory);
            StatFs storage = new StatFs(context.getFilesDir().getAbsolutePath());
            JSObject result = new JSObject();
            result.put("local", true);
            result.put("ready", false);
            result.put("reason", "RUNTIME_NOT_INSTALLED");
            result.put("ramBytes", memory.totalMem);
            result.put("availableBytes", memory.availMem);
            result.put("storageBytes", storage.getAvailableBytes());
            result.put("lowMemory", memory.lowMemory);
            result.put("sdk", Build.VERSION.SDK_INT);
            result.put("abi", Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "unknown");
            call.resolve(result);
        } catch (RuntimeException error) {
            call.reject("Device resources unavailable", "RESOURCE_UNAVAILABLE");
        }
    }

    @PluginMethod
    public void generate(PluginCall call) {
        call.reject("Local inference runtime is not installed", "RUNTIME_NOT_INSTALLED");
    }

    private final java.util.concurrent.ExecutorService modelWorker = java.util.concurrent.Executors.newSingleThreadExecutor();

    @PluginMethod
    public void listModels(PluginCall call) {
        modelWorker.execute(() -> {
            try {
                LocalModelStore store = new LocalModelStore(getContext().getFilesDir());
                JSObject result = new JSObject();
                com.getcapacitor.JSArray models = new com.getcapacitor.JSArray();
                for (String name : store.list()) models.put(name.substring(0, name.length()-5));
                result.put("models", models);
                call.resolve(result);
            } catch (Exception e) { call.reject("Model listing failed", "MODEL_IO"); }
        });
    }

    @PluginMethod
    public void importModel(PluginCall call) {
        String id = call.getString("id");
        String hash = call.getString("sha256");
        String size = call.getString("expectedBytes");
        if (id == null || !id.matches("[a-zA-Z0-9_-]{1,80}") || hash == null || !hash.matches("[a-fA-F0-9]{64}") || size == null || !size.matches("[0-9]{1,12}")) {
            call.reject("Invalid model manifest", "INVALID_INPUT"); return;
        }
        android.content.Intent intent = new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(android.content.Intent.CATEGORY_OPENABLE);
        intent.setType("application/octet-stream");
        startActivityForResult(call, intent, "modelSelected");
    }

    @com.getcapacitor.annotation.ActivityCallback
    private void modelSelected(PluginCall call, androidx.activity.result.ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != android.app.Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.reject("Model selection cancelled", "CANCELLED"); return;
        }
        android.net.Uri uri = result.getData().getData();
        modelWorker.execute(() -> {
            try (java.io.InputStream stream = getContext().getContentResolver().openInputStream(uri)) {
                if (stream == null) throw new java.io.IOException("Missing stream");
                LocalModelStore store = new LocalModelStore(getContext().getFilesDir());
                store.install(call.getString("id"), stream, Long.parseLong(call.getString("expectedBytes")), call.getString("sha256"));
                JSObject response = new JSObject(); response.put("installed", true); call.resolve(response);
            } catch (Exception e) { call.reject("Model import or integrity verification failed", "MODEL_IO"); }
        });
    }

    @PluginMethod
    public void removeModel(PluginCall call) {
        modelWorker.execute(() -> {
            try {
                boolean removed = new LocalModelStore(getContext().getFilesDir()).remove(call.getString("id"));
                JSObject result = new JSObject(); result.put("removed", removed); call.resolve(result);
            } catch (Exception e) { call.reject("Model removal failed", "MODEL_IO"); }
        });
    }
}
