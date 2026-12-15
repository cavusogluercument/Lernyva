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

## Status — Android preview foundation
- Separate Capacitor 8.7.1 project, dependency lockfile, Android API 24 minimum / compile and target API 36, and generated Gradle wrapper in `mobile/`.
- Android-only staging reuses shared web source without modifying it. Preview configuration uses bundled assets, disables the legacy service worker and model downloads, and returns explicit offline errors for cloud API calls. The preview manifest removes internet permission and disables automatic backup.
- Host tests validate the staging, dependency/configuration and offline fetch policy. Root-relative static references in the existing index were checked against the repository web directory listing.
- Debug build and physical-device validation remain pending (current build environment lacks Android SDK). Native storage is still unimplemented; existing browser storage is temporary and must not be treated as SQLite durability.
- Next: native build on Android Studio, cold-start device tests, then Kotlin/SQLite repository and safe import/migrations. See `mobile/README.md`.
