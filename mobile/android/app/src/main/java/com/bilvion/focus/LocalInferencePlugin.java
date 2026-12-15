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
    private static final long MAX_MODEL_BYTES = 2560L * 1024 * 1024;
    private static final long MEMORY_RESERVE = 1024L * 1024 * 1024;
    private final java.util.concurrent.ExecutorService modelWorker = java.util.concurrent.Executors.newSingleThreadExecutor();
    private final java.util.concurrent.atomic.AtomicBoolean pickerActive = new java.util.concurrent.atomic.AtomicBoolean();

    private void enqueue(PluginCall call, Runnable task) {
        try { modelWorker.execute(task); }
        catch (java.util.concurrent.RejectedExecutionException e) {
            call.reject("Local inference unavailable", "RUNTIME_CLOSED");
        }
    }

    private ActivityManager.MemoryInfo memoryInfo() {
        ActivityManager manager = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
        if (manager == null) throw new IllegalStateException("Memory service unavailable");
        ActivityManager.MemoryInfo memory = new ActivityManager.MemoryInfo();
        manager.getMemoryInfo(memory);
        return memory;
    }

    private boolean eligible(java.io.File file, ActivityManager.MemoryInfo memory) {
        long bytes = file.length();
        return bytes >= 24 && bytes <= MAX_MODEL_BYTES && !memory.lowMemory &&
            memory.availMem >= bytes + MEMORY_RESERVE;
    }

    @PluginMethod
    public void capabilities(PluginCall call) {
        enqueue(call, () -> {
            try {
                Context context = getContext();
                ActivityManager.MemoryInfo memory = memoryInfo();
                StatFs storage = new StatFs(context.getFilesDir().getAbsolutePath());
                LocalModelStore store = new LocalModelStore(context.getFilesDir());
                String[] names = store.list();
                boolean runtime = LlamaRuntime.available();
                boolean canGenerate = false;
                for (String name : names) {
                    if (eligible(store.installed(name.substring(0, name.length()-5)), memory)) {
                        canGenerate = true;
                        break;
                    }
                }
                JSObject result = new JSObject();
                result.put("local", true);
                result.put("runtimeInstalled", runtime);
                result.put("ready", runtime && canGenerate);
                result.put("reason", !runtime ? "RUNTIME_NOT_INSTALLED" :
                    names.length == 0 ? "MODEL_NOT_INSTALLED" :
                    !canGenerate ? "RESOURCE_LIMIT" : "MODEL_LOAD_PENDING");
                result.put("ramBytes", memory.totalMem);
                result.put("availableBytes", memory.availMem);
                result.put("storageBytes", storage.getAvailableBytes());
                result.put("lowMemory", memory.lowMemory);
                result.put("sdk", Build.VERSION.SDK_INT);
                result.put("abi", Build.SUPPORTED_ABIS.length > 0 ? Build.SUPPORTED_ABIS[0] : "unknown");
                call.resolve(result);
            } catch (Exception e) { call.reject("Device resources unavailable", "RESOURCE_UNAVAILABLE"); }
        });
    }

    @PluginMethod
    public void generate(PluginCall call) {
        String prompt = call.getString("prompt");
        Integer maximum = call.getInt("maxTokens");
        String requestedId = call.getString("modelId");
        if (prompt == null || prompt.trim().isEmpty() || prompt.length() > 12000 || prompt.indexOf(0) >= 0 ||
            maximum == null || maximum < 1 || maximum > 1024 ||
            (requestedId != null && !requestedId.matches("[a-zA-Z0-9_-]{1,80}"))) {
            call.reject("Invalid generation request", "INVALID_INPUT"); return;
        }
        enqueue(call, () -> {
            try {
                if (!LlamaRuntime.available()) {
                    call.reject("Local inference runtime is not installed", "RUNTIME_NOT_INSTALLED"); return;
                }
                LocalModelStore store = new LocalModelStore(getContext().getFilesDir());
                String id = requestedId;
                if (id == null) {
                    String[] names = store.list();
                    if (names.length != 1) {
                        call.reject("Choose one installed model", "MODEL_SELECTION_REQUIRED"); return;
                    }
                    id = names[0].substring(0, names[0].length()-5);
                }
                java.io.File model = store.installed(id);
                if (!eligible(model, memoryInfo())) {
                    call.reject("Model exceeds the preview resource limits", "RESOURCE_LIMIT"); return;
                }
                String text = LlamaRuntime.generate(model, prompt, maximum);
                JSObject response = new JSObject();
                response.put("text", text);
                response.put("modelId", id);
                response.put("requiresReview", true);
                call.resolve(response);
            } catch (Exception | LinkageError e) {
                call.reject("Local model could not generate a response", "LOCAL_GENERATION_FAILED");
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        // Finish an in-progress call, but reject future work for this plugin instance.
        modelWorker.shutdown();
        super.handleOnDestroy();
    }

    @PluginMethod
    public void listModels(PluginCall call) {
        enqueue(call, () -> {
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
        intent.setType("*/*"); // GGUF MIME detection varies by file provider; verify file contents on import.
        if (!pickerActive.compareAndSet(false, true)) {
            call.reject("A model picker is already open", "BUSY"); return;
        }
        try { startActivityForResult(call, intent, "modelSelected"); }
        catch (RuntimeException e) {
            pickerActive.set(false);
            call.reject("Model picker unavailable", "MODEL_IO");
        }
    }

    @com.getcapacitor.annotation.ActivityCallback
    private void modelSelected(PluginCall call, androidx.activity.result.ActivityResult result) {
        pickerActive.set(false);
        if (call == null) return;
        if (result.getResultCode() != android.app.Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.reject("Model selection cancelled", "CANCELLED"); return;
        }
        android.net.Uri uri = result.getData().getData();
        enqueue(call, () -> {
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
        enqueue(call, () -> {
            try {
                boolean removed = new LocalModelStore(getContext().getFilesDir()).remove(call.getString("id"));
                JSObject result = new JSObject(); result.put("removed", removed); call.resolve(result);
            } catch (Exception e) { call.reject("Model removal failed", "MODEL_IO"); }
        });
    }
}
