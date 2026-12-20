# BILVION Focus — Professionalization Roadmap

> Planning document for turning the existing Android + web study workspace into a reliable, maintainable product. This roadmap is evidence-based and does not mark an item complete until its acceptance criteria have been verified.

## Product direction

**BILVION Focus** is a Turkish-first, local-first study workspace for learners who need one coherent workflow:

1. Capture learning material (PDFs, notes and question sources).
2. Turn material into source-grounded practice.
3. Plan focused study sessions.
4. Retrieve knowledge with spaced repetition and oral practice.
5. Measure progress without presenting estimates as guarantees.

The product should feel like one platform across Android and web while keeping platform-specific capabilities explicit.

## Current baseline

The repository already contains:
- A web/PWA application and a separate Capacitor Android application.
- A Cloudflare Worker + D1 backend for selected online capabilities.
- Local browser/device storage and optional, consent-gated cloud AI paths.
- Automated unit, integration, preflight, migration and Android build workflows.
- English and Turkish setup documentation, security notes, release checklists and historical QA records.

Known release constraints documented in the repository:
- Live Cloudflare deployment and real Access email OTP delivery are pending.
- Android 16 voice and cloud AI paths still require physical-device / real-provider validation.
- The local small language model has documented Turkish factual-quality limitations.
- Production Android signing and Play release gates remain pending.
- Physical iOS validation is not available; native iOS is not implemented.
- Synthetic and emulator tests do not prove real microphone, camera, GPU, notification or exam-hall behavior.

## Priority 0 — Release integrity and trust

**Goal:** make every published claim reproducible and every release gate visible.

- [ ] Review open dependency PRs against both web QA and Android build workflows before merging. In particular, validate major-version crypto dependency updates against the pinned Wllama/Capacitor stack. See [issue #20](https://github.com/cavusogluercument/bilvion-focus/issues/20): the Android offline CPU bundle intentionally checks exact Wllama/hash-library versions; an isolated version bump currently fails packaging tests.
- [ ] Keep CI checks required and consistent across `main` and pull requests.
- [ ] Add a release workflow that builds versioned artifacts, records checksums and publishes only after all required gates pass.
- [ ] Separate preview and production application IDs, signing credentials and configuration.
- [ ] Complete a Cloudflare staging deployment, Access policy test, real OTP test and D1 migration/restore drill.
- [ ] Verify privacy policy, data retention, backup/export, deletion and cloud-consent copy against actual behavior.
- [ ] Maintain a release evidence table: test name, environment, date, result, artifact or log link, and known limitation.

**Acceptance criteria**
- A clean checkout can reproduce the documented web tests and Android build.
- No production release is labelled verified while a required gate is pending.
- No secret, signing key, production database export or personal backup is committed.
- Release artifacts have version, build provenance and SHA-256 checksums.

## Priority 1 — Product experience and design system

**Goal:** make the app feel coherent, accessible and polished on phone, tablet and desktop.

- [ ] Establish design tokens for color, typography, spacing, elevation, radii, motion and focus states.
- [ ] Audit every primary route in light/dark themes and at narrow phone, large phone, tablet and desktop widths.
- [ ] Standardize page headers, navigation, empty states, loading states, error states, dialogs and toasts.
- [ ] Improve keyboard navigation, screen-reader labels, contrast and reduced-motion behavior.
- [ ] Ensure destructive actions have clear confirmation and reversible actions where appropriate.
- [ ] Add first-run onboarding that explains local storage, backup and optional cloud processing.
- [ ] Reduce visual and interaction differences between equivalent Android and PWA workflows.

**Acceptance criteria**
- No horizontal overflow on supported viewport sizes.
- All primary actions work by keyboard and touch.
- Every asynchronous workflow has visible loading, success and failure feedback.
- Core flows remain usable with reduced motion and screen-reader semantics.

## Priority 2 — Maintainability and engineering quality

**Goal:** reduce regression risk as the product grows.

- [ ] Inventory duplicate, legacy and versioned front-end modules; document ownership and dependencies before consolidating them.
- [ ] Define stable module boundaries for focus, tasks, library/PDF, question generation, exams, review, viva, AI and settings.
- [ ] Move shared state and persistence behind tested interfaces; introduce explicit schema versions and migrations.
- [ ] Add linting, formatting and static checks without mass-reformatting the existing codebase in one risky change.
- [ ] Add tests for real user journeys, not only isolated helper functions.
- [ ] Add dependency review rules and automated vulnerability/license reporting.
- [ ] Track bundle size and startup performance for web and Android.

**Acceptance criteria**
- Each core module has documented inputs, outputs, persistence and failure behavior.
- Data migrations are tested against both fresh and previous-version databases.
- CI catches broken imports, missing assets, unsafe configuration and regressions in critical journeys.
- Refactors preserve existing user data and have focused regression tests.

## Priority 3 — Learning outcomes and AI reliability

**Goal:** make the learning workflow useful even when AI is unavailable.

- [ ] Keep source-grounded retrieval, deterministic review and generative AI clearly distinguished in the interface.
- [ ] Attach source references (document, page or excerpt) to generated study material whenever possible.
- [ ] Add user feedback for incorrect, unsupported or low-quality generated answers.
- [ ] Add evaluation sets for Turkish medical, science and general study prompts; measure factuality, citation support and refusal when evidence is absent.
- [ ] Make model download size, device requirements, privacy behavior and quality limitations visible before activation.
- [ ] Add graceful fallback to deterministic tools when a model is unavailable or fails.
- [ ] Validate cloud provider timeouts, quotas, moderation, image limits and consent boundaries with a real staging provider.

**Acceptance criteria**
- The interface never describes a generated answer as verified solely because a model returned it.
- Source-based questions can say “not found in the supplied material”.
- Cloud processing is opt-in at the point of data transfer and can be disabled.
- AI failure does not silently move private material to another provider.

## Priority 4 — Data portability, resilience and operations

**Goal:** protect learner data and make the service supportable.

- [ ] Document exactly which data stays on device, in browser storage or in D1.
- [ ] Test backup export, import, merge, conflict resolution and recovery from corrupted/incomplete files.
- [ ] Add schema compatibility checks and safe rollback guidance for migrations.
- [ ] Add operational dashboards for service health, error rates and quota usage without collecting study content.
- [ ] Define support and incident-response procedures, including security disclosure handling.
- [ ] Test offline startup, interrupted uploads, low-storage conditions and network restoration.

**Acceptance criteria**
- A user can export and restore their core study data using documented steps.
- A failed sync or import cannot silently overwrite newer user data.
- Operational monitoring excludes document contents, prompts and personal notes by default.

## Delivery sequence

| Milestone | Scope | Exit condition |
| --- | --- | --- |
| M1 — Trust baseline | Dependency review, CI gates, staging and release evidence | Reproducible checks and no misleading release claims |
| M2 — Experience baseline | Design tokens, responsive/accessibility audit, onboarding | Critical flows pass the device/viewport matrix |
| M3 — Architecture baseline | Module inventory, state/persistence contracts, migration tests | Core modules have stable contracts and regression coverage |
| M4 — Learning quality | Source-grounded AI evaluation and fallbacks | Evaluation report and consent tests pass |
| M5 — Operational readiness | Backup/restore, observability and incident procedures | Recovery drill and operational checklist complete |

## Working rules

- Work in small, reviewable changes; avoid replacing the whole application in one commit.
- Preserve existing data formats unless a migration is included and tested.
- Do not add analytics that capture study content, prompts, PDFs or notes.
- Do not claim a feature is production-ready based on a mock, synthetic DOM or emulator-only test.
- Every feature change should include tests, documentation and screenshots when it changes the user interface.
- Record unresolved risks and the exact environment in which a result was observed.

## Immediate next engineering tasks

1. Review the open Android dependency update and resolve its Android CI failure before merging.
2. Run the current `main` QA and Android workflows from a clean checkout.
3. Create a route/viewport/theme screenshot baseline for the current PWA and Android preview.
4. Select one high-value user journey (PDF → source-grounded practice → flashcard → spaced review) and harden it end-to-end.
