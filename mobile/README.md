# BILVION Focus — Android (Capacitor)

This folder contains the native Android wrapper. The existing `/web` application remains the single source of truth; the Android web bundle is copied into `mobile/public/` before Capacitor sync and is intentionally not committed.

## Requirements

- Node.js 24+
- Android Studio 2026.1.4+
- Android SDK Platform 26+ and Android build tools
- A physical Android device or emulator for runtime testing

Capacitor 9.2.0 is pinned across the CLI, core runtime and Android platform.

## First-time setup (Windows PowerShell)

From the repository root:

```powershell
npm ci
npm run build-device
cd mobile
npm install
npm run prepare:web
npm run android:add
npm run android:sync
npm run android:open
```

In Android Studio, allow Gradle sync to finish, select an emulator or connected device, then run the app.

## Build outputs

After the Android platform has been added:

```powershell
npm run android:apk
npm run android:aab
```

- Debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`
- Release AAB: `android/app/build/outputs/bundle/release/app-release.aab`

The AAB produced by this initial pipeline is **unsigned**. It is a build-validation artifact, not ready for Google Play upload. Production distribution requires a protected upload keystore and Gradle signing configuration. Never commit keystores, passwords or signing secrets.

## Architecture notes

- Native package ID: `com.bilvion.focus`
- Display name: `BILVION Focus`
- The web UI and its study/AI/PDF modules are reused; they are not rewritten in Kotlin.
- The local Android bundle is built from the repository's `web/` directory.
- No remote `server.url` is configured: the app loads bundled assets rather than silently depending on a hosted page.
- Native camera, microphone, notifications, share sheet, file access and Android lifecycle integrations need device-level verification and dedicated plugin wiring before they are advertised as native capabilities.
- Cloudflare Worker/API authentication and the Android WebView origin/cookie flow must be validated separately before relying on account-backed features. Do not weaken Cloudflare Access or embed API keys to work around this.

## Troubleshooting

Run `npm run build-device` at the repository root before preparing Android assets. If the generated native project is missing, run `npm run android:add` from this folder once. If Android Studio reports an SDK or Gradle error, install the SDK version requested by the generated Gradle project and resync.
