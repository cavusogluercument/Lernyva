# BILVION Focus hybrid AI — v26
The private web/PWA now has a separate on-device text inference provider with a bundled, pinned WebLLM runtime. The initial download of the selected model's weights, tokenizer, configuration and WebAssembly library uses the upstream MLC/Hugging Face artifact repositories. Download requires a user action. Supported browsers must expose usable WebGPU; the application performs a real short local-inference test before advertising readiness. Device support and cache retention vary; no APK/IPA is included in this web release.

## Provider contract
- Device: dedicated Web Worker. Qwen 2.5 0.5B or 1.5B quantized; select FP16 if supported, otherwise FP32. Source text and response sent to local worker only. Structured output and exact source-quote checks. Scores are experimental educational estimates.
- Cloud: existing authenticated same-origin Worker / OpenAI route, requires source/answer sharing consent. Prefer server runtime secret; temporary BYOK still available for owner. Never send keys to the device inference worker.
- Local source workshop: uses a bounded selected library/PDF text excerpt, produces a short draft summary and questions, displays exact supporting source chunks, and saves review cards only on an explicit user action.
- Rules: deterministic source-grounded review, no AI score. Explicitly labeled.
- Auto: choose locally ready device first; otherwise approved cloud if ready; otherwise rules. Lock effective provider for the round; change only at explicit user action. Do not transfer device data to cloud after a failure without consent.
- Speech: browser STT/TTS support is independent; API transcription only in cloud mode with consent. Do not promise offline microphone recognition based on local LLM availability.

## Reproducible bundle
`npm ci --ignore-scripts`; `npm run build-device`; `python3 scripts/build.py`. The generated worker is tracked and served same-origin. The service worker lazily caches it on first use, not during ordinary application startup. Model data is managed by WebLLM's model caches, not application backups.

## Native Android/iOS next adapter boundary
The device provider accepts source, turns, phase and style, returns validated structured response plus model ID. A later native client can implement this contract with an actual native inference runtime and opt-in model download, without changing the question, feedback, report or backup schema. Build device-specific runtime, model integrity verification, benchmark, background/thermal limits and permission handling before claiming Android or iOS native support. This release does not supply a tested native binary.
