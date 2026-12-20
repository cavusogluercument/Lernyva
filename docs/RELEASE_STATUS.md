# Release candidate gates

| Gate | Status |
| --- | --- |
| 58-menu synthetic regression | Standalone RC rerun completed: 58/58 menus passed; included in CI |
| Independent JWT owner verification, CSRF, fake identity rejection | Automated tests passed locally |
| D1 schema / SQLite migrations | Automated tests passed locally |
| Worker bundle source and pinned dependencies | Included |
| Actual Cloudflare account deployment and OTP delivery | Pending |
| Android GPU adapter and local model | Retest pending; historical 31.0 had no adapter |
| Android browser STT | Retest pending; historical warning |
| Android mic / TTS / camera | Prior physical report passed |
| Windows RTX 4060 actual GPU and local model speed | Pending |
| Physical iOS | No device available |
| Public multi-user registration and account-specific browser isolation | Out of scope for owner-only RC |
| Android 15.0.1 mobile unit tests | 39/39 passed locally |
| Android 15.0.1 preview APK / unsigned AAB | Local Gradle build passed; production signing pending |
| Android 15.0.1 API 37 visual QA | 100/100 PNG captures, 0 errors, 0 horizontal overflow, 24 active and 34 retired routes |
| Android live exam hall and CPU model on real hardware | Pending |
| Android 16.0.0 general assistant | 41/41 unit tests; simulated cloud chat and JPEG input; real provider deployment pending |
| Android 16.0.0 voice | Native Android bridge compiled; simulated voice UI; actual phone test pending |
| Android 16.0.0 CPU model | Real 0.5B CPU inference/cache test passed; Turkish photosynthesis answer inaccurate |
| Native iOS | Not implemented |

Do not promote the RC to a final verified release before the applicable real-device and deployment tests pass.
