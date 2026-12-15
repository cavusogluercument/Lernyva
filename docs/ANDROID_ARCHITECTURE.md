# Android-first architecture decision

Accepted product direction: Android first, offline first, zero paid infrastructure. Preserve existing web and worker code; main remains unchanged.

## Implementation sequence
1. Inventory browser APIs and server dependencies. Establish a Capacitor Android shell with pinned compatible dependencies and local Android SDK builds.
2. Define platform-independent repository interfaces for study records, exams, calendars, notes and backups. Implement Android SQLite storage and transactional migrations; retain web adapters. Local identity must be distinct from verified cloud identity.
3. Make core study workflows work in airplane mode, including cold start. Do not silently simulate successful cloud requests. Cloud accounts, groups and sync are optional and visibly unavailable offline.
4. Use Android document picker, scoped storage and explicit export/import; protect sensitive records and exclude secrets from backups. Preserve existing revision guards and backup checksums.
5. Evaluate on-device OCR and AI on real hardware; provide non-AI fallbacks. No paid inference or automatic model downloads.
6. Add accessibility, lifecycle, back navigation, notifications and device testing. Release only after offline persistence, migration, backup recovery and permission tests pass.

## Cost and release gates
No paid services, no automatic cloud CI, no Play registration until separately approved. Build APK locally, keep signing keys outside Git, verify signed release and update path. Android distribution requirements must be checked before public release. No production deployment or main merge in this phase.

## Status
Architecture accepted; Android shell, native persistence, device builds and tests are not yet implemented.
