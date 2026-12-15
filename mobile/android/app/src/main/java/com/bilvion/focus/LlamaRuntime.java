package com.bilvion.focus;

import java.io.File;
import java.nio.charset.StandardCharsets;

/** Optional CPU runtime. Default builds have no native library and fail closed. */
public final class LlamaRuntime {
    private static final boolean AVAILABLE = load();
    private LlamaRuntime() {}
    private static boolean load() {
        try {
            System.loadLibrary("bilvion_llama");
            return nativeProbe();
        } catch (LinkageError | RuntimeException error) {
            return false;
        }
    }
    public static boolean available() { return AVAILABLE; }

    public static String generate(File model, String prompt, int maxTokens) {
        if (!AVAILABLE) throw new IllegalStateException("RUNTIME_NOT_INSTALLED");
        if (model == null || !model.isFile() || prompt == null || prompt.trim().isEmpty() ||
            prompt.length() > 12000 || prompt.indexOf(0) >= 0 || maxTokens < 1 || maxTokens > 1024)
            throw new IllegalArgumentException("INVALID_INPUT");
        int threads = Math.max(1, Math.min(4, Runtime.getRuntime().availableProcessors()));
        byte[] result = nativeGenerate(model.getAbsolutePath().getBytes(StandardCharsets.UTF_8),
            prompt.getBytes(StandardCharsets.UTF_8), maxTokens, threads);
        if (result == null) throw new IllegalStateException("LOCAL_GENERATION_FAILED");
        return new String(result, StandardCharsets.UTF_8);
    }
    private static native boolean nativeProbe();
    private static native byte[] nativeGenerate(byte[] modelPath, byte[] prompt, int maxTokens, int threads);
}
