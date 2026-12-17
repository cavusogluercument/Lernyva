package com.bilvion.focus;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.util.Base64;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import com.google.mlkit.vision.digitalink.recognition.*;
import com.google.mlkit.vision.digitalink.common.RecognitionCandidate;
import org.json.JSONArray;
import java.util.concurrent.atomic.AtomicBoolean;

/** On-device recognition only. No photo or handwriting is submitted to a server. */
@CapacitorPlugin(name = "StudyVision")
public class StudyVisionPlugin extends Plugin {
    private final AtomicBoolean busy = new AtomicBoolean(false);

    @PluginMethod
    public void recognizeImage(PluginCall call) {
        if (!busy.compareAndSet(false, true)) { call.reject("Recognition is busy"); return; }
        Bitmap bitmap = null;
        TextRecognizer recognizer = null;
        try {
            String encoded = call.getString("image", "");
            if (encoded.isEmpty() || encoded.length() > 4_000_000) throw new IllegalArgumentException("Image size limit");
            byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(bytes, 0, bytes.length, bounds);
            if (bounds.outWidth < 1 || bounds.outHeight < 1 || bounds.outWidth > 2400 || bounds.outHeight > 2400)
                throw new IllegalArgumentException("Image dimensions limit");
            bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
            if (bitmap == null) throw new IllegalArgumentException("Invalid image");
            recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            final Bitmap image = bitmap;
            final TextRecognizer client = recognizer;
            client.process(InputImage.fromBitmap(image, 0)).addOnCompleteListener(task -> {
                try {
                    if (task.isSuccessful()) {
                        JSObject out = new JSObject();
                        out.put("text", task.getResult().getText());
                        call.resolve(out);
                    } else call.reject("Local image recognition failed", task.getException());
                } finally { client.close(); image.recycle(); busy.set(false); }
            });
        } catch (Exception e) {
            if (recognizer != null) recognizer.close();
            if (bitmap != null) bitmap.recycle();
            busy.set(false); call.reject("Invalid image or recognition unavailable", e);
        }
    }

    private DigitalInkRecognitionModel model(PluginCall call) throws Exception {
        String lang = call.getString("language", "tr-TR");
        if (!"tr-TR".equals(lang) && !"en-US".equals(lang)) throw new IllegalArgumentException("Unsupported language");
        DigitalInkRecognitionModelIdentifier identifier = DigitalInkRecognitionModelIdentifier.fromLanguageTag(lang);
        if (identifier == null) throw new IllegalArgumentException("Language model unavailable");
        return DigitalInkRecognitionModel.builder(identifier).build();
    }

    @PluginMethod
    public void inkStatus(PluginCall call) {
        try {
            RemoteModelManager.getInstance().isModelDownloaded(model(call))
                .addOnSuccessListener(ready -> { JSObject result = new JSObject(); result.put("ready", ready); call.resolve(result); })
                .addOnFailureListener(e -> call.reject("Model check failed", e));
        } catch (Exception e) { call.reject("Model unavailable", e); }
    }

    @PluginMethod
    public void downloadInk(PluginCall call) {
        if (!busy.compareAndSet(false, true)) { call.reject("Recognition is busy"); return; }
        try {
            RemoteModelManager.getInstance().download(model(call), new DownloadConditions.Builder().requireWifi().build())
                .addOnCompleteListener(task -> { busy.set(false); if (task.isSuccessful()) call.resolve(); else call.reject("Model download failed", task.getException()); });
        } catch (Exception e) { busy.set(false); call.reject("Model unavailable", e); }
    }

    @PluginMethod
    public void deleteInk(PluginCall call) {
        if (!busy.compareAndSet(false, true)) { call.reject("Recognition is busy"); return; }
        try {
            RemoteModelManager.getInstance().deleteDownloadedModel(model(call))
                .addOnCompleteListener(task -> { busy.set(false); if (task.isSuccessful()) call.resolve(); else call.reject("Model deletion failed", task.getException()); });
        } catch (Exception e) { busy.set(false); call.reject("Model unavailable", e); }
    }

    @PluginMethod
    public void recognizeInk(PluginCall call) {
        if (!busy.compareAndSet(false, true)) { call.reject("Recognition is busy"); return; }
        try {
            DigitalInkRecognitionModel m = model(call);
            JSArray strokes = call.getArray("strokes");
            if (strokes == null || strokes.length() < 1 || strokes.length() > 300) throw new IllegalArgumentException("Stroke limit");
            Ink.Builder builder = Ink.builder();
            int count = 0;
            for (int i = 0; i < strokes.length(); i++) {
                JSONArray points = strokes.getJSONArray(i);
                if (points.length() < 1 || (count += points.length()) > 15000) throw new IllegalArgumentException("Point limit");
                Ink.Stroke.Builder stroke = Ink.Stroke.builder();
                for (int j = 0; j < points.length(); j++) {
                    JSONArray p = points.getJSONArray(j);
                    double x = p.getDouble(0), y = p.getDouble(1);
                    if (!Double.isFinite(x) || !Double.isFinite(y) || x < 0 || y < 0 || x > 1100 || y > 1556)
                        throw new IllegalArgumentException("Invalid point");
                    stroke.addPoint(Ink.Point.create((float)x, (float)y));
                }
                builder.addStroke(stroke.build());
            }
            Ink ink = builder.build();
            RemoteModelManager.getInstance().isModelDownloaded(m).addOnCompleteListener(check -> {
                if (!check.isSuccessful() || !Boolean.TRUE.equals(check.getResult())) {
                    busy.set(false); call.reject("Download the handwriting model first"); return;
                }
                DigitalInkRecognizer client = null;
                try {
                    client = DigitalInkRecognition.getClient(DigitalInkRecognizerOptions.builder(m).build());
                    final DigitalInkRecognizer current = client;
                    current.recognize(ink).addOnCompleteListener(task -> {
                        try {
                            if (!task.isSuccessful()) { call.reject("Local handwriting recognition failed", task.getException()); return; }
                            JSArray candidates = new JSArray();
                            for (RecognitionCandidate candidate : task.getResult().getCandidates()) {
                                if (candidates.length() >= 5) break;
                                candidates.put(candidate.getText());
                            }
                            JSObject out = new JSObject(); out.put("candidates", candidates); call.resolve(out);
                        } finally { current.close(); busy.set(false); }
                    });
                } catch (Exception e) { if (client != null) client.close(); busy.set(false); call.reject("Recognizer unavailable", e); }
            });
        } catch (Exception e) { busy.set(false); call.reject("Invalid handwriting", e); }
    }
}
