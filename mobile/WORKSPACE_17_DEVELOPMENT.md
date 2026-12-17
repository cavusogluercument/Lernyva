# BILVION Focus 17.0.0-dev.1 — Bilvion Technology
**Development snapshot — no new-version QA, Android build, emulator test or production release performed.**
Stable 16.0.0 remains the reference release. Feature work is isolated until the requested final test phase.

## Information architecture
Keep the five primary destinations from 16.0.0. No separate destinations for the seven features:
- PDF reader: page-specific ink (pen, highlight, whole-stroke eraser, width/colors, undo/redo, PNG export). Source PDFs remain unchanged.
- Notebook: numbered handwritten pages per existing notebook, blank/lined/grid/dot paper, ink backup/import without overwriting an existing page. PNG export, not flattened PDF.
- Lecture workspace: within notes, with a library shortcut. Record foreground-only for up to 60 minutes in independently decodable ~3-minute segments; import supported files up to 12 MiB each. Locally stored audio can be exported/deleted. Explicit consent for optional cloud speech-to-text; completed segment transcripts are cached; retry skips complete segments. Editable transcript; local extractive smart notes and cloze recall prompts; export or save to notebook. The transcript is not automatically verified; review it. No background recording or offline speech-to-text claim.
- Home: Bilvi, an original non-punitive virtual study companion based on completed focus minutes; optional hide. Live adaptive next-action card uses actual focus records, exam target/review due dates, and latest distinct question outcomes. Updates every five seconds in the foreground. No inferred exam mark, diagnosis, or guaranteed pass.
- AI: experimental Qwen3 1.7B Q4_K_M alongside the existing 0.5B/1.5B options. CPU/WASM, no WebGPU; SHA-256/size/GGUF checks and model-specific approval. Model/runtime compatibility, memory use and quality not validated yet. The 1.7B model may fail on constrained devices; use the lightweight local analysis or older model if needed. Source: https://huggingface.co/ggml-org/Qwen3-1.7B-GGUF/blob/daeb8e2/Qwen3-1.7B-Q4_K_M.gguf (Apache 2.0).
- Tablet: retains left navigation rail; two-column home/reader/notebook layout at wide widths, larger handwriting paper, full screen reader remains available. Stylus pressure, palm rejection and orientation persistence require device validation.

## Cloud prerequisites (not deployed)
The gateway accepts consented bounded audio via POST /transcribe; returns text from the OpenAI transcription API. The device never contains the provider key. Enable the existing shared AI gateway with a secret server-side key, D1 cap and edge rate limit; new audio feature requires AI_AUDIO_ENABLED=true and DAILY_AUDIO_LIMIT (1–100). Set a real provider spend budget and review anonymous access abuse controls before enabling. AI_CHAT_MODEL defaults to gpt-4.1-mini; gpt-6.2-sol is opt-in and requires project access. Keep all public services disabled until deployed and verified. No claim that the gateway is running. Study AI is local by default. Audio transfer is distinct from the local extraction feature.

## Deferred QA acceptance gates
1. Install upgrade from signed 16.0.0 without clearing storage; old notes, documents and focus sessions survive. Ink/audio use separate IndexedDB stores; exported ink is separate from legacy backup; audio can be exported individually.
2. PDF page changes/zoom/rotation and gesture conflicts; original PDF hash unchanged; multi-page ink persistence, export, undo/redo, wrong-file backup, storage failure, dark/light contrast.
3. Notebook touch/stylus, page templates, 100-page navigation, deletion/backup/reload; verify real Android save/export and tablet palm rejection.
4. Microphone permissions, Android WebView audio format; 60-minute foreground capture, pause/foreground/background transitions, segment decodability, interruption/quota/retry, provider failure, no consent no transfer; actual Turkish transcripts and source-based notes.
5. Companion/coach zero data, no-goal/expired/current goal, budget, insufficient sample size, repeated questions, active sessions, theme and translation.
6. Model download/import/hash mismatch, Qwen3 template and real generation, memory/thermal performance, downgrade fallback. Cloud live text/image/audio with provider/account budget; abuse prevention and privacy audit.
7. Full runtime/browser/Android emulator QA all visible screens in both themes, phone/tablet portrait/landscape, accessibility, back navigation, menu audit and release signing. Do not merge or publish before acceptance.
