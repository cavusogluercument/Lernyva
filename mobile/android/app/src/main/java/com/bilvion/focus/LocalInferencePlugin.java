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
}
