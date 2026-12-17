# Security

## Web / PWA (Cloudflare)

Owner-only Cloudflare Access is a required part of independent deployment. The production worker verifies signed Access assertions and rejects missing/invalid assertions and other email addresses. The integration test fixture is isolated under tests and must not be exposed. Only web/ is served as static assets.

Do not share API keys, passwords, real tokens, database backups or user course data in issues or commits. Configure Cloudflare secrets outside version control. Browser-local offline data survives logout; use a private device/profile and keep encrypted backups where appropriate.

Report security defects privately to the repository owner. This RC has not completed a third-party security audit or live Cloudflare validation.

## Android app

- The Android app is local-first. Study data, notes, PDFs and the optional on-device language model stay on the phone, and there is no account or API key requirement.
- Cloud AI (chat and photo questions) is off in the default APK. It needs a separately deployed gateway, explicit user consent, and is protected by moderation, a global quota and a configuration flag (see `mobile/MOBILE_AI_DEPLOY.md`).
- Photos are re-encoded on the device and size-limited before any consented upload.
- The debug/preview APK uses a preview signature and the release AAB is unsigned. Never commit signing keystores or upload keys; keep them outside version control.
- No third-party security audit and no physical-device validation of the voice service have been done yet.

