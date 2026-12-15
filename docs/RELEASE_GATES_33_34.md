# BILVION Focus 33.0 / 34.0 Release Gates

This checklist is an acceptance contract. A source file or unit test alone does not mean a feature is production-ready.

## Branch and release policy

- Keep `main` protected; do not commit feature work directly to it.
- Complete 33.0 through the reviewed integration chain before tagging a stable release.
- Continue 34.0 on `feature/34-multi-exam` and merge only through reviewed pull requests.
- Do not publish a stable tag while required checks are pending, failing, or skipped.

## 33.0 stable acceptance

- [ ] Required CI and startup integration pass on the exact release candidate SHA.
- [ ] Authenticated account identity is verified server-side; guest sessions cannot access account APIs.
- [ ] Account data is isolated across users; CSRF, request-size, rate-limit and security-header checks pass.
- [ ] Backup/restore round-trip and conflict handling are verified.
- [ ] D1 migrations apply to a clean database and an existing database without data loss.
- [ ] Production deployment configuration, secrets, domain and rollback procedure are reviewed.
- [ ] Manual desktop and mobile smoke tests pass.
- [ ] Release notes, version metadata and rollback artifact are prepared.

## 34.0 feature acceptance

### Exam engine and question banks
- [ ] All supported exam families have a reviewed blueprint, timing, question count, option count and scoring rule.
- [ ] Question authoring supports validation, duplicate detection, edit, delete, import/export and moderation.
- [ ] AI-generated questions remain drafts until reviewed; source attribution and copyright checks are enforced.
- [ ] Timed sessions survive refresh/reconnect safely; expiry, autosave and finalization are tested.
- [ ] Scores distinguish verified official formulas from provisional estimates.

### IELTS / TOEFL four skills
- [ ] Reading and Listening have task-specific exercises, answer validation and timed sessions.
- [ ] Writing has task-specific prompts, word counts, rubric feedback and revision history.
- [ ] Speaking has consent-based capture, transcript editing and rubric feedback.
- [ ] Pronunciation/acoustic scoring is not claimed unless an audio-capable evaluation pipeline is implemented and validated.
- [ ] IELTS/TOEFL scale versions are explicitly distinguished; score conversions are source- and date-verified.

### Roles, sync and analytics
- [ ] Student, instructor and admin permissions are enforced on the server for every privileged route.
- [ ] Instructor group ownership, membership changes and admin override are tested.
- [ ] Sync is account-scoped, conflict-safe, encrypted in transit and recoverable after offline use.
- [ ] Analytics use measured attempts and study sessions; unmeasured skills are not represented as measured.
- [ ] Study plans expose their inputs, assumptions and user override controls.

### PDF / AI / devices
- [ ] PDF import preserves page references and supports OCR correction before bank insertion.
- [ ] AI output is schema-validated, rate-limited and subject to human review.
- [ ] Mobile layouts pass real-device tests at supported viewport sizes.
- [ ] Keyboard navigation, focus, contrast and screen-reader labels are checked.
- [ ] No deployment or real-user test is marked passed without recorded evidence.

## Required release evidence

For every release candidate, attach:
1. Commit SHA and PR links.
2. CI run URLs and final conclusions.
3. Migration/preflight report.
4. Security and authorization test report.
5. Desktop/mobile manual test record.
6. Known limitations and rollback instructions.

**Release rule:** Any unchecked required gate means the version remains a candidate, not a stable release.
