# Bilvion Focus 28.0 — Polaris

## Release intent
Improve all existing surfaces without changing the private site's audience, replacing saved study data, or adding duplicate modules. Core study controls take priority on the dashboard; advanced feature cards remain in the customizable discovery section. Viva Voice starts with the actual setup/active conversation and offers optional engine configuration separately. Empty question pools link directly to source creation.

## Regression coverage
- 54 navigation targets / 54 views: actual desktop Chrome navigation and rendered width checks; synthetic startup asserts single active view, nav selection, unique IDs and enabled button handlers.
- Planning: exact calendar dates and clock times; no cross-midnight new blocks, no collision with even legacy midnight-spanning records, edge-to-edge blocks allowed, atomic multi-block commit; failed local writes restore previous plan. Manual, quick, adaptive, mastery, Momentum and recovery routes use the same commit guard.
- Tasks, manual cards and notes: failed writes no longer clear input or show success; notes remain available in the current page for export.
- Exams: bank and paper are mutually exclusive, deadline freezes marking, failed marking restores prior choice, failed submission preserves the active form and does not create a phantom journal entry; successful retry persists once.
- Rooms: permission requests cannot overlap; leaving immediately stops active streams and stops any late-resolving media stream.
- Offline: app shell and health manifest parity, verified-generation cache, fallback for offline and temporary 5xx, no fallback for explicit 401/403, no cache writes for mismatched release.
- Existing Atlas, booklet, PDF parsing/rasterization, Viva, hybrid AI validation, Synapse, bulk import, Nexus/SQLite, and other module tests remain in the regression suite.

## Validation boundary
Physical Android/iOS hardware, real GPU model inference and actual cloud-key calls require a compatible user device/account. WebRTC uses peer-to-peer networking; a second authorized participant and a compatible network are needed to test end-to-end conversation. Membership remains an explicitly non-billing product preview. Native store publication is not represented as completed.
