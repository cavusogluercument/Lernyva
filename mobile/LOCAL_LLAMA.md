# Optional local inference preview (Android)

The default build remains offline and does not require llama.cpp or an NDK. To
test the native runtime, use an ARM64 device running Android 9 (API 28) or later.
The native build is experimental: there is no verified APK or measured device
performance yet.

## Windows setup

Install SDK Platform 36, NDK (Side by side) 28.2.13676358, CMake 3.22.1 and JDK
21. A one-time internet connection is needed for dependencies and model files.
No service account, inference subscription or model download at app runtime is
required.

Get the pinned llama.cpp source in a directory outside BILVION:

```powershell
git clone --no-checkout https://github.com/ggml-org/llama.cpp.git C:\dev\llama.cpp
git -C C:\dev\llama.cpp checkout --detach 9a576d6078994d9aa1af51e33daaa3bba677a5b2
cd mobile
.\build-debug.ps1 -LlamaDir C:\dev\llama.cpp
```

The source checkout must be clean. The pin is upstream pre-release b13331; it
is deliberately fixed to make the native API reproducible. To build the
non-AI preview, omit `-LlamaDir`. The licensed source is obtained separately;
the upstream MIT notice is bundled in the Android assets.

## Device acceptance

1. Install the debug APK on an ARM64 device. Verify that it launches and
   `android.permission.INTERNET` is absent in the merged manifest.
2. Open the local model manager. A native build should report that a model or
   RAM is required until a valid GGUF is installed. Non-native builds report
   that the engine is not installed.
3. Use a trusted Qwen3-1.7B GGUF Q4_K_M (or smaller Qwen3-0.6B for fallback).
   Obtain the exact bytes and SHA-256 independently from its trusted publisher;
   the app does not download or bundle it. Import using the document picker.
4. With airplane mode on, enter a short Turkish prompt (e.g. "Fotosentezi bir
   cümleyle açıkla.") and choose **Yerel test** on the imported model's row.
   Expect actual nonempty model text, or a clear error; never simulated output.
5. Repeat after app restart, test a corrupt GGUF, more than one installed model,
   and low-memory behavior. Measure cold-load latency, tokens/sec, peak memory
   and thermal behavior. Inspect 16 KB ELF alignment and test on eligible devices.
6. Run `gradlew.bat testDebugUnitTest` from mobile/android for model-store tests.

## Preview limitations

- CPU-only ARM64, deterministic greedy sampling; 2048-token context,
  max 1024 generated tokens, up to four threads, and model size limit 2.5 GiB.
- Before generation, require at least model size + 1 GiB available RAM and a
  non-low-memory report. This is a conservative heuristic, not proof that
  Android cannot kill the process.
- Each request loads the model, runs generation, then releases model/context/
  sampler/batch. The backend is initialized once per process. No token streaming,
  cancellation, conversation persistence or GPU acceleration yet.
- The GGUF must include a llama.cpp-supported chat template. A matching hash
  verifies integrity against the supplied manifest, not publisher authenticity.
  A trusted GGUF file is essential because parsing happens in native code.
- This is a model-manager smoke-test interface, not a fully integrated tutor.
  Outputs must be reviewed and may be inaccurate, especially for medical study.

Upstream references:
- https://github.com/ggml-org/llama.cpp/releases/tag/b13331
- https://github.com/ggml-org/llama.cpp/blob/master/docs/android.md
- https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF
- https://developer.android.com/guide/practices/page-sizes
