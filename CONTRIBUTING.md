# Contributing

Thanks for your interest in BILVION Focus. This is a personal project, but issues and pull requests are welcome.

## Setup

Requirements: Node.js 24 (22.13+ works for the web edition), Python 3, and for Android Java 21 plus the Android SDK.

```sh
npm ci
npm run build-device
npm test
npm run preflight
python tests/nexus-migration-v20.py
npm run test:integration
```

Android (optional):

```sh
cd mobile
npm ci
npm test
npm run android:both
```

## Pull requests

1. Branch from `main` (`feat/...`, `fix/...`, `docs/...`).
2. Keep changes focused, and add or update tests for behavior changes.
3. Run the commands above. CI runs the same checks (`BILVION Focus QA` and `BILVION Focus Android`).
4. Describe what changed and how you checked it. Report test results honestly: a passing synthetic test is not a physical-device validation.

## Ground rules

- Never commit API keys, tokens, `wrangler.jsonc`, signing keystores, database backups or user data.
- Local and on-device processing is the default. Anything that sends user data to a cloud service needs explicit user consent.
- Do not add a second module that duplicates an existing one; extend the existing module.
- Report security problems privately, see [SECURITY.md](SECURITY.md).
