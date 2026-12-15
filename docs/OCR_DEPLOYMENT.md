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
