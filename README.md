# BILVION Focus

> **17.0.0-dev.5 development:** Annotated PDF copy export, pressure-aware handwriting, lecture recording and contextual work modes, Bilvi companion, adaptive coach, experimental Qwen3 and tablet layouts. This development snapshot is not tested or released; 16.0.0 remains the preview baseline. [Development notes and deferred QA gates](mobile/WORKSPACE_17_DEVELOPMENT.md).
> Dev.3 adds local cross-source search, source-based oral practice, daily adaptive reviews and customizable Bilvi. Cloud oral service is implemented but disabled and not deployed.
> Dev.4: Native on-device photo/PDF OCR, editable handwriting recognition drafts, five-destination Study hub and evidence-based learning summary. Android compilation and runtime verification are pending.
> Dev.5: Guided source-based learning with hidden-answer recall, a reinforcement round, concept map, teach-back notes, resumable session and SHA-256 matched OCR backup/restore. Tests are written but deferred; cloud not deployed.

[![BILVION Focus QA](https://github.com/cavusogluercument/bilvion-focus/actions/workflows/qa.yml/badge.svg)](https://github.com/cavusogluercument/bilvion-focus/actions/workflows/qa.yml)

[![Android build](https://github.com/cavusogluercument/bilvion-focus/actions/workflows/android.yml/badge.svg)](https://github.com/cavusogluercument/bilvion-focus/actions/workflows/android.yml)

**Development branch: Android 17.0.0-dev.5 · Reference preview: Android 16.0.0 · Web 32.0.0-rc.1** · [Türkçe kurulum rehberi](README_TR.md) · [Product roadmap](docs/PRODUCT_ROADMAP.md)

**BILVION Focus by Bilvion Technology** is a Turkish-first, local-first study workspace for Android and web. It combines focus sessions, PDF-based learning, exam simulation, flashcards, spaced repetition and voice practice. On Android, deterministic study tools work without a model download; optional language-model inference uses CPU/WASM GGUF. The separate web/PWA edition uses WebLLM on supported devices. Cloud AI is optional, requires a configured service and explicit consent.

> **Status:** Android is a local-first preview, without account or API-key requirements. The separate web release candidate retains owner-only sign-in. Android 15.0.1 passed emulator visual QA (100/100 captures); the new 16.0.0 preview adds Bilvion Technology branding, a general assistant, turn-by-turn device speech and optional cloud photo questions; live exam and physical-device checks, production signing and Cloudflare deployment remain pending. See [Release status](#release-status).

## Contents

- [Android 16.0.0](#android-1600)
- [Features](#features)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Quick start](#quick-start)
- [Testing and CI](#testing-and-ci)
- [Deployment](#deployment)
- [AI providers and privacy](#ai-providers-and-privacy)
- [Security](#security)
- [Release status](#release-status)
- [Documentation index](#documentation-index)
- [License](#license)

## Android 16.0.0

- Five primary destinations: Today, Plan, AI, Resources and Review; 24 active routes, 34 legacy routes retired in the mobile interface.
- Focus timer, library ambience, offline PDF and notes, spaced repetition, exam preparation and a timed exam hall with optical answer sheet.
- Source-grounded offline study tools and an optional CPU/WASM GGUF language model; compatible devices can use it without WebGPU after model setup. Model quality and actual Android inference are not yet fully validated.
- Bilvion Assistant: general chat, step-by-step, guided learning, oral practice, writing/code/translation; native Android dictation, read-aloud and stop.
- Optional cloud AI gateway supports consent-based chat and question images; disabled by default. Real provider deployment is required. Small local models are not equivalent to ChatGPT; Turkish answer quality is still imperfect.
- [Competitor-inspired product roadmap](mobile/COMPETITIVE_ROADMAP_16.md) and [16.0.0 QA](mobile/UI_AUDIT_16.0.md).

```sh
npm ci
npm run build-device
cd mobile
npm ci
npm test
npm run android:both
```

Use Node.js 24, Java 21 and the Android SDK configured for the pinned Capacitor version. The build generates the Android project from source. The debug APK and unsigned AAB are build outputs, not committed files. See [Android setup](mobile/README.md), [release checklist](mobile/RELEASE_CHECKLIST.md), [emulator QA](mobile/UI_AUDIT_15.0.1.md) and [Play launch draft](mobile/PLAY_LAUNCH.md).

## Features

The following describes the separate web/PWA edition; the Android interface intentionally exposes fewer destinations.

58 study menus, grouped by module:

| Area | What it does |
| --- | --- |
| Focus and tasks | Pomodoro, tasks, sessions, daily and weekly statistics |
| Atlas | PDF and text reading, page progress, bookmarks, notes, source search |
| Booklet, Batch, Academic | Question booklet generation, question bank, batch processing |
| APEX and Exam | Exam simulation, optical answer sheet, result analysis |
| Synapse and Learning loop | Active recall, spaced repetition, evidence merging |
| Viva and Voice | Spoken exam with source-grounded feedback and follow-up questions |
| Voyager | Curriculum, goals, calendar and conflict-aware suggestions |
| Ultra Pro | Multi-module recommendations and planning |
| Nexus | Backup, restore and merge with conflict protection |
| Study groups | Group goals, friends and a WebRTC signaling room |
| Device Lab | Device and WebGPU diagnostics, Android recovery checks |
| Offline and PWA | Service worker caching and offline records kept in the browser |

## Architecture

```
Browser (PWA, web/)
 ├─ Feature modules (*-core.js, v*.js, *.mjs)
 ├─ Service worker (sw.js) + manifest
 ├─ Dedicated Web Worker: WebLLM on-device inference
 └─ Offline data in the browser
        │ same-origin /api/*
        ▼
Cloudflare Worker (worker/)
 ├─ access-auth.mjs  Cloudflare Access JWT verification
 ├─ backend.mjs      API routes
 └─ index.mjs        Entry point; static assets served from web/
        │
        ▼
Cloudflare D1 (migrations/)  backups, backup history, study groups, social data
```

Only `/api/*` runs the Worker first. Everything else is served as static assets from `web/`.

## Repository layout

| Path | Purpose |
| --- | --- |
| `mobile/` | Capacitor Android source overlays, build scripts, tests and release docs |
| `mobile-ai-migrations/` | Optional AI gateway quota schema |
| `.github/workflows/android.yml` | Android CI and build artifacts |
| `web/` | PWA front end and bundled third-party assets with their licenses |
| `worker/` | Cloudflare Worker: Access JWT verification and API |
| `migrations/` | D1 schema migrations (`0000`–`0003`) |
| `scripts/` | Device worker build, release preflight, test runner |
| `tests/` | Unit, backend and synthetic browser tests |
| `docs/` | Design notes, QA records, release status, roadmap |
| `.github/workflows/qa.yml` | CI pipeline |
| `wrangler.example.jsonc` | Template for the local, git-ignored `wrangler.jsonc` |

## Quick start

Requirements: Node.js 22.13 or newer (24 LTS recommended). Python 3 is needed for the synthetic browser and SQLite tests.

```sh
git clone https://github.com/cavusogluercument/bilvion-focus.git
cd bilvion-focus
npm ci
npm run build-device
npm test
```

## Testing and CI

| Command | What it checks |
| --- | --- |
| `npm test` | Unit and backend suite: Access JWT verification, CSRF, module regressions, PWA resources |
| `npm run preflight` | Required files, HTML script references, migration order, JWT security checks, security headers, secrets ignore, CI wiring |
| `python tests/nexus-migration-v20.py` | Migrations applied on SQLite, backup and merge flow |
| `npm run test:integration` | Startup check in a synthetic DOM |

CI runs `npm ci`, `build-device`, `test`, `preflight`, the Python migration test and the integration test on every push to `main` and on every pull request. It does not publish an endpoint.

The tests use synthetic device events and fixed source answers. A passing run does **not** validate physical GPU, microphone or camera behavior.

## Deployment

The full step-by-step guide (Windows 11 / PowerShell) is in [README_TR.md](README_TR.md). Summary:

1. Create a Cloudflare account (Workers Free and Zero Trust Free) and a **new, empty** D1 database named `bilvion-focus-db`.
2. Copy `wrangler.example.jsonc` to `wrangler.jsonc` (git-ignored) and fill in the placeholders:

   | Variable | Meaning |
   | --- | --- |
   | `database_id` | ID of the new D1 database |
   | `ACCESS_TEAM_DOMAIN` | `https://<team>.cloudflareaccess.com` |
   | `ACCESS_AUDIENCE` | 64-character Access application AUD tag |
   | `ACCESS_OWNER_EMAIL` | The one email address allowed to sign in |

3. Run:

   ```sh
   npx wrangler login
   npx wrangler d1 migrations apply bilvion-focus-db --remote
   npx wrangler deploy
   ```

4. Protect the `workers.dev` address with a Cloudflare Access application (One-time PIN, allow only your email), then redeploy.
5. Open the address in a private window and confirm Access asks for an email and PIN.

Never commit real account settings, API keys, tokens or user backups.

## AI providers and privacy

| Provider | Where it runs | Data leaves the device? |
| --- | --- | --- |
| Android device | Optional CPU/WASM GGUF (0.5B / 1.5B, experimental Qwen3 1.7B in development) | Prompts stay on-device. Model download requires explicit action; device compatibility and quality must be verified. |
| Web device | WebLLM in a dedicated Web Worker (Qwen 2.5 0.5B / 1.5B, quantized) | Prompts stay on-device. The first model download requires a user action and compatible WebGPU. |
| Cloud | Same-origin Worker to the OpenAI route | Yes, only after explicit source/answer sharing consent |
| Rules | Deterministic, source-grounded review | No. No AI score is given. |
| Auto | Ready device, then approved cloud, then rules | The provider is locked per round. A failure never moves data to the cloud without consent. |

Local model results are experimental educational estimates. Details: [docs/HYBRID_AI.md](docs/HYBRID_AI.md).

## Security

- Authentication uses Cloudflare Access one-time email PIN. Passwords are not stored.
- The Worker verifies the Access JWT signature, issuer, audience, expiry and expected owner email. Client-supplied identity headers are rejected.
- Without a valid token the API returns 403, even if the Access policy is misconfigured.
- Preview URLs are disabled and only `web/` is served as static assets.
- Offline records live in the browser and survive logout. Use a private device or profile.

This RC has had no third-party security audit and no live Cloudflare validation. Report vulnerabilities privately to the repository owner. See [SECURITY.md](SECURITY.md).

## Release status

| Area | Status |
| --- | --- |
| Source, unit and synthetic workflow tests | Passing in CI |
| Cloudflare deployment and real email OTP | Pending |
| Samsung A56 | Mic, Turkish TTS and camera passed earlier. No standard WebGPU adapter and an STT warning in the prior report. Retest pending. |
| RTX 4060 physical model benchmark | Pending |
| iOS physical device | Not verified |
| Android 17.0.0-dev.5 | Development only; integrates main's CI/lockfile/repository maintenance. The new workspace has not passed final build, emulator or hardware QA. |
| Android 16.0.0 | Assistant and vision protocol and UI tested with simulated provider; real Android voice, cloud deployment and production signing are pending. |
| Android 15.0.1 | 39/39 mobile unit tests, successful preview build, 100/100 emulator captures; production signing, physical-device AI and live exam pending. |
| Native iOS | Not implemented in this release. |
| Public multi-user registration | Out of scope for this RC |

No user data, credentials, model weights or production database exports are included. Full gate list: [docs/RELEASE_STATUS.md](docs/RELEASE_STATUS.md). Roadmap: [docs/PRODUCT_GAP_ANALYSIS_33.md](docs/PRODUCT_GAP_ANALYSIS_33.md).

## Documentation index

| Document | Topic |
| --- | --- |
| [mobile/README.md](mobile/README.md) | Android setup and feature guide |
| [mobile/UI_AUDIT_15.0.1.md](mobile/UI_AUDIT_15.0.1.md) | Actual emulator QA and limitations |
| [mobile/MOBILE_AI_DEPLOY.md](mobile/MOBILE_AI_DEPLOY.md) | Optional cloud AI deployment |
| [docs/PRODUCT_ROADMAP.md](docs/PRODUCT_ROADMAP.md) | Android roadmap, release gates and priorities |
| [mobile/WORKSPACE_17_DEVELOPMENT.md](mobile/WORKSPACE_17_DEVELOPMENT.md) | Development implementation and deferred acceptance gates |
| [CHANGELOG.md](CHANGELOG.md) | Notable changes per edition |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Setup, checks and pull request rules |
| [SECURITY.md](SECURITY.md) | Security model and reporting |
| [docs/RELEASE_STATUS.md](docs/RELEASE_STATUS.md) | Release gates and their status |
| [docs/PRODUCT_GAP_ANALYSIS_33.md](docs/PRODUCT_GAP_ANALYSIS_33.md) | Product gaps and the 33+ roadmap |
| [docs/HYBRID_AI.md](docs/HYBRID_AI.md) | Device, cloud and rules provider contract |
| [docs/AI_STUDY_GENERATION.md](docs/AI_STUDY_GENERATION.md) | AI study material generation |
| [docs/DEVICE_LAB_31.md](docs/DEVICE_LAB_31.md), [docs/DEVICE_LAB_32.md](docs/DEVICE_LAB_32.md) | Device Lab diagnostics |
| [docs/APEX_30.md](docs/APEX_30.md), [docs/ULTRA_PRO_29.md](docs/ULTRA_PRO_29.md) | APEX and Ultra Pro design notes |
| [docs/POLARIS_QA.md](docs/POLARIS_QA.md), [docs/LOCAL_QA.txt](docs/LOCAL_QA.txt) | QA records |

## License

Released under the [MIT License](LICENSE). Third-party assets keep their own licenses, included in `web/` (`pdf-license.txt`, `device-ai-licenses.txt`, `booklet-font-license.txt`).
