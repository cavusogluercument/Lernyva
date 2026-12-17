package com.bilvion.focus;

import android.app.Activity;
import android.content.Intent;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Locale;

@CapacitorPlugin(name = "AssistantVoice")
public class AssistantVoicePlugin extends Plugin {
    private TextToSpeech tts;
    private boolean ready = false;
    private boolean listening = false;
    private int speechGeneration = 0;

    @PluginMethod
    public void dictate(PluginCall call) {
        if (getActivity() == null || listening) { call.reject("Voice is busy or unavailable"); return; }
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en".equals(call.getString("language")) ? "en-US" : "tr-TR");
        intent.putExtra(RecognizerIntent.EXTRA_PROMPT, "BILVION Assistant");
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        getActivity().runOnUiThread(() -> {
            if (listening) { call.reject("Voice is busy"); return; }
            try { listening = true; startActivityForResult(call, intent, "voiceResult"); }
            catch (RuntimeException ex) { listening = false; call.reject("Speech service unavailable"); }
        });
    }

    @ActivityCallback
    private void voiceResult(PluginCall call, ActivityResult result) {
        listening = false;
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Speech cancelled"); return;
        }
        ArrayList<String> values = result.getData().getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (values == null || values.isEmpty() || values.get(0).trim().isEmpty()) {
            call.reject("No speech recognized"); return;
        }
        JSObject data = new JSObject();
        data.put("text", values.get(0)); call.resolve(data);
    }

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "").trim();
        if (text.isEmpty() || text.length() > 6000 || getActivity() == null) {
            call.reject("Invalid speech text"); return;
        }
        Locale locale = Locale.forLanguageTag("en".equals(call.getString("language")) ? "en-US" : "tr-TR");
        getActivity().runOnUiThread(() -> {
            final int generation = ++speechGeneration;
            if (tts != null && ready) { play(call, text, locale); return; }
            if (tts != null) { call.reject("Voice is initializing"); return; }
            tts = new TextToSpeech(getContext(), status -> {
                if (getActivity() == null) { call.reject("Activity unavailable"); return; }
                getActivity().runOnUiThread(() -> {
                    ready = status == TextToSpeech.SUCCESS && tts != null;
                    if (ready && speechGeneration == generation) play(call, text, locale);
                    else if(ready) call.reject("Speech cancelled");
                    else { if (tts != null) tts.shutdown(); tts = null; call.reject("Voice unavailable"); }
                });
            });
        });
    }
    private void play(PluginCall call, String text, Locale locale) {
        if (tts.setLanguage(locale) < TextToSpeech.LANG_AVAILABLE) { call.reject("Voice language unavailable"); return; }
        int limit = Math.min(2000, TextToSpeech.getMaxSpeechInputLength());
        for (int start=0; start<text.length();) {
            int end=Math.min(start+limit,text.length());
            if(end<text.length()) { int split=text.lastIndexOf(' ',end); if(split>start+100)end=split+1; }
            if(end<text.length() && Character.isHighSurrogate(text.charAt(end-1)))end--;
            if(tts.speak(text.substring(start,end),start==0?TextToSpeech.QUEUE_FLUSH:TextToSpeech.QUEUE_ADD,null,"bilvion-assistant-"+start)==TextToSpeech.ERROR) {
                tts.stop(); call.reject("Could not speak"); return;
            }
            start=end;
        }
        call.resolve();
    }
    @PluginMethod
    public void stop(PluginCall call) { if(getActivity()!=null)getActivity().runOnUiThread(() -> {speechGeneration++;if(tts!=null)tts.stop();call.resolve();});else call.resolve(); }
    @Override protected void handleOnPause() { speechGeneration++;if(tts!=null)tts.stop(); }
    @Override protected void handleOnDestroy() { speechGeneration++;if(tts!=null){tts.shutdown();tts=null;}ready=false; }
}
