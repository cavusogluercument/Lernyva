# BILVION Focus

**32.0.0-rc.1 · Private release candidate**

BILVION Focus is a Turkish-first study environment: 58 study menus, PDF/source-grounded practice, exam simulations, spaced review, voice viva, local WebLLM, optional explicitly authorized cloud inference, and PWA/offline features.

This repository targets independent Cloudflare Workers + D1 deployment. It does not require a ChatGPT account for app sign-in. Cloudflare Access email OTP is currently owner-only: public self-registration and multi-user local-browser isolation are intentionally not enabled.

## Quick start

Node.js 24 LTS recommended; Python 3 is needed for the synthetic browser/SQLite tests.

```sh
npm ci
npm run build-device
npm test
python tests/nexus-migration-v20.py
npm run test:integration
```

The bundled worker is included, with its original pinned build source and dependency lock. The tests use synthetic device events and fixed source answers; they must not be interpreted as physical GPU or microphone validation.

## Deployment

Read [Türkçe kurulum rehberi](README_TR.md). Copy `wrangler.example.jsonc` to the ignored local `wrangler.jsonc`; configure a fresh D1 database, Cloudflare Access policy and owner address. Never commit actual account settings, API keys, access tokens or user backups. CI runs tests only; it does not publish an endpoint.

## Release status

- Source/unit and synthetic workflow verification: see [validation](docs/RELEASE_STATUS.md).
- Independent deployment and real email OTP: pending deployment to the owner's Cloudflare account.
- Samsung A56: microphone, Turkish TTS and camera previously passed; standard WebGPU adapter unavailable and STT warning in prior report. Retest 32.0 is pending.
- RTX 4060 physical model benchmark: pending.
- iOS physical device: unavailable; not verified.
- Native Android/iOS application binaries are not included. This is the PWA/web application.
- No user data, account credentials, model weights or production database exports are included.

Private proprietary project. Third-party assets retain their respective licenses included in the web directory.

### AI request limits
The example Wrangler configuration binds `AI_RATE_LIMITER` with a proposed 10 requests per 60 seconds per authenticated account across the four hosted AI routes. Choose an unused namespace ID in your Cloudflare account and review the limit before deployment. Cloudflare rate limits are location-local and are not a strict global spending quota. Existing local configurations must be updated manually; without the binding the application does not enforce this limit. Local device inference is unaffected. CI mocks the binding and does not verify live enforcement.
