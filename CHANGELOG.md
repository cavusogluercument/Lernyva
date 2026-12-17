# Changelog

All notable changes to this repository. The web/PWA edition and the Android app are versioned separately.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Android 17.0.0-dev.1–dev.5 — development only
- PDF page ink and independent PDF export; pressure-aware notebook and stylus modes; native system-picker export.
- Foreground lecture recordings, resumable optional cloud transcription, editable notes and recall cards.
- Bilvi companion, adaptive coaching, source search, source-bound oral practice and objective learning evidence.
- Experimental Qwen3 1.7B CPU/WASM model option; native photo/PDF OCR and editable handwriting recognition; tablet layout and Study hub.
- Guided source-based recall, reinforcement and reflection; SHA-256 matched OCR backups.
- Main branch CI/lockfile and repository maintenance integrated into the development branch; no new Android build, physical-device or cloud QA performed. Reference preview remains 16.0.0.
- Added product roadmap and explicit release gates.

### Added
- MIT `LICENSE`.
- `CHANGELOG.md`, `CONTRIBUTING.md`, issue and pull request templates, `CODEOWNERS` and Dependabot configuration.
- Android section in `SECURITY.md`.

### Changed
- README rewritten: features, architecture, repository layout, test commands, deployment summary, AI providers and documentation index.
- Older Android audit notes (`UI_AUDIT_1.4` to `UI_AUDIT_7.0`, `ROADMAP_10`) moved to `mobile/archive/`.

### Fixed
- Android CI: replaced the failing `android-actions/setup-android@v3` step with the SDK preinstalled on the runner.
- `mobile/package-lock.json`: `wrap-ansi` pointed at a version that does not exist on npm (15.0.1); corrected to 7.0.0 as required by `@ionic/utils-terminal`, so `npm ci` works again.

## Android 16.0.0 (versionCode 28)

### Added
- Bilvion Technology branding and the Bilvion Assistant: five styles, on-device CPU model or explicit-consent central AI, conversation history, notes/cards and reports.
- Native Android speech: dictation (never sent automatically), read-aloud and stop.
- Optional photo questions: on-device JPEG re-encoding with a size limit, explicit consent, gateway moderation, global quota and a configuration flag. The default APK does not enable internet-based generative chat.

### Status
- 41/41 unit tests; bundled Chromium function tests; 94 visual captures, 24 routes, 0 errors, 0 horizontal overflow.
- Real physical-device voice service and a real cloud/vision provider are not verified yet. The production AAB is unsigned.

## Android 15.0.1

### Fixed
- Contextual primary button contrast in dark and light themes.
- Exam hall link moved to the first screen of Today.
- ADB screenshot capture retries (at most three reads, no restarts, no data deletion).

### Status
- 39/39 unit tests; emulator visual QA 100/100 captures (API 37). Physical-device checks pending.

## Web 32.0.0-rc.1

- Release candidate for the Cloudflare Workers + D1 deployment with owner-only Cloudflare Access sign-in.
- Automated checks pass in CI; Cloudflare deployment, real email OTP and physical-device checks are pending. See `docs/RELEASE_STATUS.md`.
