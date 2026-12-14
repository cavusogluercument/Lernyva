# BILVION 32.0 — Android recovery and device validation

Migration: new measurements use a new 32.0 report. Previously saved reports remain in the local comparison list; imported 31.0 reports are supported.

- GPU diagnosis tries the high-performance preference, default request, then WebGPU compatibility feature level. Each attempt is time-bounded; request outcomes and the selected request mode are recorded. A compatibility compute success is NOT a WebLLM inference success or independent physical GPU identification.
- AI benchmark first requires the standard adapter used by the existing WebLLM runtime. No model is downloaded from the benchmark if the standard adapter is unavailable. Unsupported hardware is recorded as unsupported, not an inference timing. Existing model loads and smoke checks remain separate.
- Speech recognition prompts the user when the recognizer reports readiness. The report counts final words and speech/audio/start events, distinguishes intermediate from final results, and records a bounded error code rather than retaining spoken content. Recognition from keyboard dictation is an alternative, not a passing browser API test.
- On Android, the voice rehearsal uses single-utterance recognition rather than assuming continuous dictation works. Learners can restart the microphone or use keyboard dictation while preserving the written draft.
- No experimental browser security flags are required. No silent fallback to paid/cloud inference. Existing classic oral rehearsal and explicit-consent cloud options remain available.
- Test first on the physical Android device. The cloud browser does not prove phone GPU, Windows RTX 4060 inference, or iOS compatibility. Report standard and compatibility requests separately; retain the actual measured JSON.
