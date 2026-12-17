# BILVION Focus — Product roadmap

Bilvion Technology · Updated 18 December 2026

## Product direction

An offline-first study workspace that helps students move from planning and source-based study to active recall, practice exams and reflection. Keep the five primary destinations (Today, Plan, Assistant, Study, Review); organize specialized tools contextually. Do not add tabs just to advertise features.

## Version and release status

| Track | Status | Source |
| --- | --- | --- |
| Android 16.0.0 | Reference preview; main QA and Android CI previously green, production signing and live-device gates remain | [Android guide](../mobile/README.md) |
| Android 17.0.0-dev.5 | Feature implementation and branch integration; no final build/device validation | [Development notes](../mobile/WORKSPACE_17_DEVELOPMENT.md) |
| Web 32.0.0-rc.1 | Separate owner-only PWA release candidate | [Web guide](../README_TR.md) |
| iOS | Planned; no native iOS build | Later milestone |

A green historical CI result is not evidence of a newly integrated Android build, real AI inference or the production service. Do not advertise exam-result guarantees, store ratings, or availability of an unlaunched service.

## Milestones

### 17.x — complete the study workspace

- [x] Implement annotated PDF copies and pressure-aware notebook, native file export.
- [x] Implement foreground lecture recording, editable transcript/notes, optional bounded cloud transcription protocol.
- [x] Implement configurable Bilvi, source search, guided study, adaptive review and source-grounded oral practice.
- [x] Implement native OCR/digital ink recognition and matched OCR backup.
- [x] Integrate main's repository maintenance and Android SDK/lockfile fixes while retaining the development source.
- [ ] Finish exam repair desk: actual incorrect/blank objective answers, learner-selected reason, source links, existing review queue and repeat practice; keep self/AI estimates separate.
- [ ] Finish consolidated study workspace UX; no duplicate navigation destinations or dead controls.
- [ ] Complete durable local data recovery/export coverage, including ink, source identifiers and recordings; clearly document what backups exclude.

### 18.x — Bilvion Intelligence and exam coaching

- [ ] Evaluate real CPU language-model quality in Turkish and English on low-, mid- and high-memory devices. Define minimum acceptable source-citation correctness, latency, memory and fallback behavior before promotion.
- [ ] Improve source-bounded explanations, question-solving, oral feedback and uncertainty handling; keep deterministic source-based mode distinguishable from a generative model.
- [ ] Deploy optional central cloud gateway only after operator-owned budget, server-side secrets, explicit per-content consent, authentication/abuse limits, monitoring and real provider validation are ready.
- [ ] Expand exam preparation journeys (e.g. YKS, LGS, KPSS, TUS) using original or licensed content; practice timing, objective errors, topic recommendations and user-controlled review.

### 19.x — platform hardening

- [ ] Validate physical-device offline operation, low-memory handling, power loss, backgrounding, large/invalid PDFs, permission denial, model/cache failure, restoration and migration.
- [ ] Verify phone/tablet portrait/landscape, large system font, TalkBack, stylus/palm behavior, keyboard, dark/light theme and system navigation.
- [ ] Security review: authorization, consent, source injection, server moderation, rate limits, private local records, dependency updates and third-party SDK data flows.
- [ ] Verify reproducible Android build and artifact checksums, preview signing and data-preserving upgrade strategy; production release key remains outside Git.
- [ ] Complete final automated and real-device QA after feature scope is complete. Document failures and re-test corrections; no release based only on screenshots.

### 20.x — publication candidate (not a promise of release date)

- [ ] Create verified Android preview GitHub Release with versioned APK, SHA-256 checksum, release notes, install/upgrade caveats; label it prerelease (not Google Play production).
- [ ] Prepare signed production AAB using developer-controlled upload key and internal distribution; use Play Console's applicable requirements at release time.
- [ ] Publish an accurate HTTPS privacy policy, support contact, real-data-flow declarations, accessibility-checked screenshots and honest TR/EN store text.
- [ ] Complete beta feedback and verified release gates; publish only after owner approval. No incentivized positive reviews or guaranteed rankings.

### 21.x and later — multi-platform

- [ ] Add native iOS with equivalent local-data and capability tests; do not claim local AI parity until proven.
- [ ] Design opt-in account sync, isolation, encryption, conflict recovery, export and deletion; keep offline use possible.
- [ ] Build official product landing/support page, then add only the real verified URL to repository About.

## Repository maintenance

- Keep `main` as the reference release branch while development work is unvalidated. Integrate fixes into `feature/bilvion-17-workspace`; review a pull request and all final checks before merging.
- Review old feature branches and existing PRs for unmerged useful work; do not delete or close them blindly.
- Review each Dependabot major update separately; keep supported pinned versions until compatibility is established.
- Track milestones and work in Issues. A task is complete only when its acceptance criteria and corresponding verification are recorded.
- Source and documentation are MIT-licensed; preserve third-party asset/model licenses. Do not commit API keys, credentials, private datasets, model weights, private backups, or signing keys.
- Use the [release checklist](../mobile/RELEASE_CHECKLIST.md), [security policy](../SECURITY.md), [contribution guide](../CONTRIBUTING.md) and [release status](RELEASE_STATUS.md).

## Definition of done

A feature is implemented only when its working source is committed. A release is ready only after compilation, automated and physical-device validations required by the feature, evidence of acceptance, truthful documentation, and safe distribution. Until then use development/preview labels and keep the current reference release available.
