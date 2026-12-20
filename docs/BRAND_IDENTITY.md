# Lernyva — Brand identity and safe migration

## Product identity

- Brand: **Lernyva**
- Product descriptor: **AI-powered learning workspace**
- Turkish positioning: **Öğren. Derinleş. İlerle.**
- English positioning: **Learn deeply. Grow continuously.**
- Pronunciation: **ler-nee-vah**
- Name construction: an original coined name combining the sound of *learn* with a forward-looking, open-ended ending. It is intended to cover learning, focus, assessment, AI assistance and personal knowledge management without locking the product into one subject or age group.

## Naming research status

A preliminary exact-name web search on 20 December 2026 returned no direct results for “Lernyva”, “Lernyva app”, “Lernyva.com” or “Lernyva.ai”. This is only a screening result, not legal clearance, proof of domain availability, trademark availability or a guarantee of global uniqueness. Before commercial launch, check WIPO Global Brand Database, EUIPO, USPTO, the Turkish Patent and Trademark Office, national company registers, app stores, domains and social handles. Obtain professional trademark advice before filing or investing in paid brand assets.

## Product architecture

Lernyva is the user-facing brand for the existing web/PWA and Android product. The following product areas remain part of one integrated workspace:

- Home and daily focus
- AI assistant and source-grounded learning
- Learning loop, flashcards and spaced repetition
- Exam simulation and question bank
- Planner, goals and calendar
- Library, PDF reading and notes
- Voice and oral practice
- Analytics and progress
- Sync, backup and recovery
- Settings, accessibility and privacy

Do not create separate apps or duplicate user stores for these areas.

## Non-negotiable data and compatibility rules

1. Keep the Android production application ID `com.bilvion.focus`. Changing it would make Google Play and Android treat the new brand as a different app, breaking in-place updates and access to the existing app's private data.
2. Keep the current debug/preview application ID suffix and signing arrangements unchanged.
3. Do not rename localStorage, IndexedDB, OPFS, SQLite/D1 tables, user IDs, backup formats, migration IDs, API routes, encryption keys or user-data cache namespaces as part of a cosmetic rebrand. A versioned service-worker shell cache may be rotated only after the new static asset set installs successfully; it must contain application assets only, never user records.
4. Do not clear browser storage, uninstall/reinstall Android, reset databases or run destructive migrations.
5. Keep existing export/import formats backward-compatible. Any future schema change must be additive, versioned, tested against old backups and provide a rollback/recovery path.
6. Keep the repository slug and existing public URLs stable until every workflow, badge, deployment and external integration has been migrated. A repository rename is not needed to change the customer-facing brand.
7. Keep the old app identity recognizable in internal migration notes where needed, but do not show the old brand in new user-facing screens once the new identity rollout is complete.

## Visual identity direction

- Original app symbol: geometric Lernyva monogram in a midnight-indigo rounded square, framed by a mint/violet orbit; source artwork lives at `web/lernyva-mark.svg` and PNG exports are the PWA and Android launcher assets.
- Release line: web `34.0.0-rc.1`; Android `17.0.0` / versionCode `29`.

- A calm, high-contrast, premium learning environment.
- Deep midnight/navy foundations with a restrained violet-to-cyan accent system.
- A simple original monogram/symbol that remains legible at 24 px, launcher-icon size and monochrome notification size.
- No copied competitor logos, wordmarks, screenshots or proprietary interface elements.
- Light and dark themes, reduced-motion support, keyboard navigation, screen-reader labels and large text must remain first-class.

## Release gates

- Verify every user-facing brand surface in web, PWA install prompts, Android launcher, splash screen, notifications, widgets, settings, backup/restore and store listing.
- Generate and test real icon assets at all required densities; do not ship the previous BILVION monogram under the new name.
- Run web QA, Android unit tests, browser smoke tests, debug APK/AAB build checks and a physical-device upgrade test.
- Verify that an existing signed installation upgrades in place and retains tasks, sessions, notes, PDFs, flashcards, exam results and backups.
- Keep production release blocked until signing, privacy policy, store disclosures, physical-device checks and accessibility checks are complete.
