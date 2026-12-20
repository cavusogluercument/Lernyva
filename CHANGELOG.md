# Changelog

All notable changes to this repository. The web/PWA edition and the Android app are versioned separately.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Local missed-question review queue using the latest result per existing question ID; corrected answers leave the queue and wrong answers are prioritized over blanks.

### Added
- Lernyva Android smart daily review queue prioritizing self-rated weak topics, evidence-backed below-target topics, new topics and scheduled reviews; includes a seven-day due-date preview within the existing time budget.

### Fixed
- Preserve readable topic labels in weekly learning reports while grouping case-insensitively.

### Added
- Lernyva Android learning roadmap: privacy-preserving rolling seven-day report for focus minutes, sessions, active days and latest distinct-question outcomes, with topic-level review signals based on the learner's configured target. Accuracy stays unavailable below five distinct questions; no new storage or network transfer is introduced. See `docs/LEARNING_REPORT_35.md`.

### Brand
- Complete the Lernyva identity rollout with an original vector mark, matching PWA/Android launcher artwork, a mint/violet accessible accent palette, and the Lernyva v34 service-worker cache namespace.
- Bump the web workspace to `34.0.0-rc.1` and Android to `17.0.0` / versionCode `29`; preserve the Android application ID so existing installs can update in place.

### Fixed
- Align the PWA service worker asset-version gate and offline health check with the v34 asset marker so valid current assets can be cached and verified.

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


### 38.0 — Spaced recall
Existing question-bank answers are scheduled locally at 1, 3, 7, 14 and 30 day intervals. Incorrect or blank answers reset the schedule to one day. Early correct answers do not advance the interval. No new storage schema.
