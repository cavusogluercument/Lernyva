# OCR deployment contract

Current native TextDetector support is optional and device-dependent. Manual transcription remains available.

## Independent engine acceptance criteria
- Pin the Tesseract.js dependency and regenerate package-lock.json with npm, never hand-edit integrity hashes.
- Bundle or copy the matching worker and WASM assets into the application deployment; use same-origin URLs.
- Provide verified eng and tur traineddata assets, with upstream license notices and recorded hashes.
- Do not transmit question images to external services. Explicitly disclose model downloads and storage requirements.
- Start OCR only on user action; report real worker progress, terminate workers on cancel and release resources on navigation.
- Reject stale results after image changes; preserve manual text on failure.
- Test English and Turkish fixture images, unsupported browsers, offline cache behavior, cancellation, and repeated recognition.
- Verify the production CSP and authenticated asset routing permit the worker and WASM without broadening policy unnecessarily.

This document is an implementation gate, not a claim that Tesseract is installed or deployed.

## Model provisioning and release gate

The build requires `web/ocr-assets/lang/tur.traineddata.gz`, `eng.traineddata.gz` and `sha256.json` when invoked with `npm run build-ocr -- --require-models`.

Obtain compatible compressed traineddata from a reviewed upstream release. Record the upstream repository, immutable release or commit, license, and independently verified SHA-256 for each exact compressed artifact. The manifest maps each filename to its lowercase 64-character SHA-256 digest. Do not generate a trusted manifest from unverified downloads.

Run `node --test tests/ocr-model-verification.test.mjs` before the build. Synthetic fixtures test integrity checks only; they do not establish OCR accuracy. Release requires actual Turkish and English recognition fixtures and same-origin asset loading in the deployed browser. Do not mark OCR production-ready until these checks pass.
