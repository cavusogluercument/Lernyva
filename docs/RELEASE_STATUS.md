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
| Invite-only multi-user allowlist | Implemented in source; production Access policy and two-account isolation test pending |
| Native mobile signed builds | Not included |

A private source-control backup can be made now. Do not promote the RC to a final verified release before the applicable real-device and deployment tests pass.
