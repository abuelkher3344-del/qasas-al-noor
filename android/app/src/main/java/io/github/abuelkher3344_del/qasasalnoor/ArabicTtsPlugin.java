package io.github.abuelkher3344_del.qasasalnoor;

import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@CapacitorPlugin(name = "ArabicTts")
public class ArabicTtsPlugin extends Plugin implements TextToSpeech.OnInitListener {

    private TextToSpeech tts;
    private volatile boolean ttsReady = false;
    private final List<PluginCall> pendingInitCalls = new ArrayList<>();

    @Override
    public void load() {
        super.load();
        initEngine();
    }

    private synchronized void initEngine() {
        if (tts != null) return;
        tts = new TextToSpeech(getContext().getApplicationContext(), this);
        tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
            @Override
            public void onStart(String utteranceId) {
                JSObject payload = new JSObject();
                payload.put("utteranceId", utteranceId != null ? utteranceId : "");
                notifyListeners("ttsStart", payload);
            }

            @Override
            public void onDone(String utteranceId) {
                JSObject payload = new JSObject();
                payload.put("utteranceId", utteranceId != null ? utteranceId : "");
                notifyListeners("ttsDone", payload);
            }

            @Override
            public void onError(String utteranceId) {
                JSObject payload = new JSObject();
                payload.put("utteranceId", utteranceId != null ? utteranceId : "");
                payload.put("error", "tts_error");
                notifyListeners("ttsError", payload);
            }

            @Override
            public void onError(String utteranceId, int errorCode) {
                JSObject payload = new JSObject();
                payload.put("utteranceId", utteranceId != null ? utteranceId : "");
                payload.put("error", "tts_error_" + errorCode);
                notifyListeners("ttsError", payload);
            }
        });
    }

    @Override
    public void onInit(int status) {
        synchronized (this) {
            ttsReady = (status == TextToSpeech.SUCCESS);
            if (ttsReady && tts != null) {
                Locale[] preferred = new Locale[] {
                    new Locale("ar", "SA"),
                    new Locale("ar", "EG"),
                    new Locale("ar")
                };
                for (Locale loc : preferred) {
                    int res = tts.isLanguageAvailable(loc);
                    if (res >= TextToSpeech.LANG_AVAILABLE) {
                        tts.setLanguage(loc);
                        break;
                    }
                }
            }
            for (PluginCall call : pendingInitCalls) {
                resolveVoicesCall(call);
            }
            pendingInitCalls.clear();
        }
    }

    private boolean isArabicLocale(Locale locale) {
        if (locale == null) return false;
        String lang = locale.getLanguage();
        return lang != null && lang.toLowerCase(Locale.ROOT).startsWith("ar");
    }

    private boolean hasArabicSupport() {
        if (!ttsReady || tts == null) return false;
        Locale[] checks = new Locale[] {
            new Locale("ar", "SA"),
            new Locale("ar", "EG"),
            new Locale("ar")
        };
        for (Locale loc : checks) {
            int res = tts.isLanguageAvailable(loc);
            if (res >= TextToSpeech.LANG_AVAILABLE) {
                return true;
            }
        }
        Set<Voice> voices = tts.getVoices();
        if (voices != null) {
            for (Voice v : voices) {
                if (v != null && isArabicLocale(v.getLocale())) {
                    return true;
                }
            }
        }
        return false;
    }

    private void resolveVoicesCall(PluginCall call) {
        JSObject ret = new JSObject();
        JSArray arr = new JSArray();
        boolean arabicAvailable = hasArabicSupport();
        if (ttsReady && tts != null) {
            Set<Voice> voices = tts.getVoices();
            if (voices != null) {
                for (Voice v : voices) {
                    if (v != null && isArabicLocale(v.getLocale())) {
                        JSObject obj = new JSObject();
                        obj.put("name", v.getName());
                        obj.put("lang", v.getLocale().toLanguageTag());
                        obj.put("networkRequired", v.isNetworkConnectionRequired());
                        arr.put(obj);
                    }
                }
            }
        }
        ret.put("available", arabicAvailable);
        ret.put("voices", arr);
        call.resolve(ret);
    }

    @PluginMethod
    public void getArabicVoices(PluginCall call) {
        synchronized (this) {
            if (!ttsReady) {
                initEngine();
                pendingInitCalls.add(call);
                return;
            }
            resolveVoicesCall(call);
        }
    }

    @PluginMethod
    public void speak(PluginCall call) {
        if (!ttsReady || tts == null || !hasArabicSupport()) {
            call.reject("ARABIC_TTS_UNAVAILABLE");
            return;
        }
        String text = call.getString("text", "");
        if (text == null || text.trim().isEmpty()) {
            call.reject("EMPTY_TEXT");
            return;
        }
        String voiceName = call.getString("voiceName", "");
        String langTag = call.getString("lang", "ar-SA");
        float rate = call.getFloat("rate", 1.0f);
        float pitch = call.getFloat("pitch", 1.0f);
        String utteranceId = call.getString("utteranceId", String.valueOf(System.currentTimeMillis()));

        Locale targetLocale = Locale.forLanguageTag(langTag != null && langTag.toLowerCase(Locale.ROOT).startsWith("ar") ? langTag : "ar-SA");
        if (tts.isLanguageAvailable(targetLocale) < TextToSpeech.LANG_AVAILABLE) {
            targetLocale = new Locale("ar");
        }
        tts.setLanguage(targetLocale);

        if (voiceName != null && !voiceName.isEmpty()) {
            Set<Voice> voices = tts.getVoices();
            if (voices != null) {
                for (Voice v : voices) {
                    if (v != null && isArabicLocale(v.getLocale()) && v.getName().equals(voiceName)) {
                        tts.setVoice(v);
                        break;
                    }
                }
            }
        }

        tts.setSpeechRate(Math.max(0.5f, Math.min(2.0f, rate)));
        tts.setPitch(Math.max(0.7f, Math.min(1.4f, pitch)));

        Bundle params = new Bundle();
        params.putString(TextToSpeech.Engine.KEY_PARAM_UTTERANCE_ID, utteranceId);
        int res = tts.speak(text, TextToSpeech.QUEUE_FLUSH, params, utteranceId);
        if (res == TextToSpeech.ERROR) {
            call.reject("SPEAK_FAILED");
            return;
        }
        JSObject ret = new JSObject();
        ret.put("utteranceId", utteranceId);
        call.resolve(ret);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (tts != null) {
            tts.stop();
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        if (tts != null) {
            tts.stop();
            tts.shutdown();
            tts = null;
        }
        super.handleOnDestroy();
    }
}
