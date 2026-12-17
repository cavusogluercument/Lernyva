package com.bilvion.focus;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.*;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Writes user explicitly selected exports through Android SAF, without broad storage permission. */
@CapacitorPlugin(name = "WorkspaceExport")
public class WorkspaceExportPlugin extends Plugin {
    private static final int MAX = 96 * 1024 * 1024, CHUNK = 192 * 1024;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private File file;
    private String token, name, mime;
    private int expected, count;
    private boolean choosing;

    private File directory() { return new File(getContext().getCacheDir(), "bilvion-workspace-export"); }
    @Override public void load() {
        File dir = directory();
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) if (f.isFile() && f.getName().endsWith(".part")) f.delete();
    }
    private static String extension(String mime) {
        switch (mime) {
            case "application/pdf": return ".pdf";
            case "application/json": return ".json";
            case "image/png": return ".png";
            case "text/plain": return ".txt";
            case "audio/webm": case "video/webm": return ".webm";
            case "audio/mp4": case "audio/m4a": case "audio/x-m4a": return ".m4a";
            case "audio/mpeg": return ".mp3";
            case "audio/wav": case "audio/x-wav": return ".wav";
            case "audio/ogg": return ".ogg";
            default: return null;
        }
    }
    private synchronized void clear() {
        if (file != null) file.delete();
        file = null; token = null; name = null; mime = null; expected = 0; count = 0; choosing = false;
    }
    private boolean valid(PluginCall call) { return file != null && token != null && token.equals(call.getString("token")); }

    @PluginMethod public synchronized void begin(PluginCall call) {
        if (file != null || choosing) { call.reject("An export is already active"); return; }
        String type = call.getString("mime", ""), suffix = extension(type);
        int bytes = call.getInt("size", 0);
        if (suffix == null || bytes < 1 || bytes > MAX) { call.reject("Unsupported export type or size"); return; }
        String filename = call.getString("name", "Bilvion").replaceAll("[^\\p{L}\\p{N} ._\\-]", "_").trim();
        if (filename.length() > 100) filename = filename.substring(0, 100);
        if (filename.isEmpty() || filename.startsWith(".")) filename = "Bilvion";
        if (!filename.toLowerCase(java.util.Locale.ROOT).endsWith(suffix)) filename += suffix;
        try {
            File dir = directory();
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException();
            token = UUID.randomUUID().toString(); file = new File(dir, token + ".part");
            if (!file.createNewFile()) throw new IOException();
            name = filename; mime = type; expected = bytes; count = 0;
            JSObject out = new JSObject(); out.put("token", token); call.resolve(out);
        } catch (IOException | RuntimeException ex) { clear(); call.reject("Private export storage unavailable"); }
    }
    @PluginMethod public synchronized void append(PluginCall call) {
        if (!valid(call) || choosing) { call.reject("No valid export"); return; }
        String encoded = call.getString("data", "");
        if (encoded.length() > ((CHUNK + 2) / 3) * 4 || call.getInt("offset", -1) != count) {
            call.reject("Invalid export chunk"); return;
        }
        try {
            byte[] bytes = Base64.decode(encoded, Base64.NO_WRAP);
            if (bytes.length < 1 || bytes.length > CHUNK || count + bytes.length > expected) throw new IOException();
            try (FileOutputStream out = new FileOutputStream(file, true)) { out.write(bytes); }
            count += bytes.length;
            JSObject out = new JSObject(); out.put("offset", count); call.resolve(out);
        } catch (IOException | IllegalArgumentException ex) { clear(); call.reject("Export could not be prepared"); }
    }
    @PluginMethod public synchronized void abort(PluginCall call) {
        if (valid(call) && !choosing) clear();
        call.resolve();
    }
    @PluginMethod public synchronized void save(PluginCall call) {
        if (!valid(call) || choosing || count != expected || getActivity() == null) {
            call.reject("Export incomplete"); return;
        }
        choosing = true;
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(mime);
        intent.putExtra(Intent.EXTRA_TITLE, name);
        getActivity().runOnUiThread(() -> {
            try { startActivityForResult(call, intent, "destination"); }
            catch (RuntimeException ex) { clear(); call.reject("Android document picker unavailable"); }
        });
    }
    @ActivityCallback private void destination(PluginCall call, ActivityResult result) {
        if (call == null || result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            clear();
            if (call != null) { JSObject out = new JSObject(); out.put("saved", false); call.resolve(out); }
            return;
        }
        Uri uri = result.getData().getData();
        final File source;
        synchronized (this) { source = file; }
        if (source == null || uri == null || !"content".equals(uri.getScheme())) {
            clear(); call.reject("Invalid destination"); return;
        }
        // Never accept an arbitrary URI from the web; only the system picker returns the destination.
        io.execute(() -> {
            try (InputStream in = new FileInputStream(source);
                 OutputStream out = getContext().getContentResolver().openOutputStream(uri, "w")) {
                if (out == null) throw new IOException();
                byte[] buffer = new byte[64 * 1024]; int n;
                while ((n = in.read(buffer)) != -1) out.write(buffer, 0, n);
                out.flush();
            } catch (IOException | RuntimeException ex) {
                clear(); call.reject("File could not be saved; destination may be incomplete"); return;
            }
            clear(); JSObject out = new JSObject(); out.put("saved", true); call.resolve(out);
        });
    }
    @Override protected void handleOnDestroy() { io.shutdown(); clear(); }
}
