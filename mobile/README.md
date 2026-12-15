# BILVION Focus — Android preview

Initial Android-first/offline-first development shell. This is a debug preview, not a production release. The existing web app remains the source of the shared UI; the web and Worker deployment are not changed.

## Requirements (Windows 11)

- Git, Node.js 22.13+ (Node 24 LTS recommended), npm.
- Android Studio 2025.2.1 or newer with SDK Platform 36, platform-tools and its bundled JDK 21.
- Internet is needed once for development dependencies; not intended to be needed for the installed preview.
- No paid hosting, Cloudflare account, Google Play enrollment, signing key or API token is needed for a local debug build.

Capacitor 8.7.1 is pinned in a separate npm lockfile. Native package identity for debug builds: `com.bilvion.focus.preview`. The release identity `com.bilvion.focus` is provisional. Native Gradle wrapper is included.

## Build and preview locally

From the repository root, after checking out `feature/android-platform`:

```powershell
cd mobile
npm ci
npm test
npm run android:sync
npm run android:open
```

In Android Studio, wait for Gradle sync, then select a connected Android phone or emulator and click Run. Alternatively, with the SDK and JDK configured:

```powershell
cd android
.\gradlew.bat assembleDebug
```

Debug APK path: `mobile/android/app/build/outputs/apk/debug/app-debug.apk` (relative to repository root). This path only exists after a successful local build. For Linux/macOS use `./gradlew assembleDebug`. The first debug build downloads Gradle and Android dependencies. Do not commit APKs, signing keys, SDK paths or user data.

## Preview behavior

- `npm run android:sync` stages the existing `web/` directory into ignored `mobile/dist/`, checks root-relative asset references, adds an offline-only runtime, removes the PWA service-worker registration and disables the existing model-download capability in the generated copy only.
- The offline runtime rejects API and remote fetches with an explicit 503 / OFFLINE_ONLY. The native app manifest removes INTERNET permission; native HTTP interception is not enabled. These are preview safeguards, not a fully audited security boundary. External links and operating-system services are separate.
- Existing features that use browser storage retain that implementation for now. **SQLite, migrations, native document export/import and native AI/OCR are not implemented.** WebView localStorage durability across app updates and force-stop must be checked on a physical device. Cloud controls may still appear; a cloud request returns an explicit failure rather than a fake success.
- Existing BILVION web icon reused for native launcher and splash resources.
- No account or cloud profile is created. Do not enter sensitive study material while using the debug prototype. Android automatic backup is disabled; explicit protected backup is a later release gate.
- Keep the generated `android/` project under version control. Never edit the generated `dist/` or copied public assets; edit the actual source or staging script, then sync again.

## Verification

Host-side tests: `npm test` (offline-policy, staging and configuration). On a physical Android device, after building:

1. Launch with airplane mode enabled from the first cold start. Check the offline preview banner and home navigation.
2. Create a task, save a note, use the timer and flashcards. Force-stop and relaunch; check what persisted. Record failures (not production persistence yet).
3. Verify the manifest of the assembled APK has no INTERNET permission. Verify cloud accounts, synchronization, study groups and model downloads cannot silently succeed.
4. Test PDF import, file selection, keyboard, back navigation, rotation, system scaling and accessibility. Test candidate backup and recovery paths only with disposable data.
5. Run the Android instrumentation test on a connected test device: `gradlew connectedDebugAndroidTest` (Windows: `.\gradlew.bat connectedDebugAndroidTest`).

The CLI scaffold was generated locally and npm lockfile installation and Node tests passed. The current environment has no Android SDK. No APK, Android Gradle build, instrumentation result, device preview or full offline runtime test has been produced yet. Full runtime testing of the existing shared web bundle is still pending.
