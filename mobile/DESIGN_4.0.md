# BILVION Focus 4.0 — Signature Design

Status: implemented in 4.0.0 preview, built and validated with Chromium and packaged asset checks; real Android 4.0 emulator and physical device verification remain pending. This document preserves the design intent. See UI_AUDIT_4.0.md for measured results. Existing 3.0 data, functionality and hosted PWA must remain intact.

## Navigation

- Phone: five bottom destinations, Today / Plan / AI / Resources / Review. AI is central but is a normal destination, not a floating control that covers content. Each has one recognizable, consistent icon and a text label.
- Tablet and wider layouts: the same five destinations in a left rail. Do not keep a second navigation catalog. The rail must remain usable in portrait and landscape.
- Top left: a small menu for Exams, Oral Practice, Settings. Contextual screens have a visible Back action, which follows the same routing as Android Back.
- In nested pages, the selected primary destination remains highlighted. In a modal, reading mode or full-screen focus, hide the shell as appropriate. Keyboard, drawer and system safe areas must never cover the active action.
- Drawer: one close control, accessible focus order, outside dismissal, Back and Escape handling, no focusable hidden content. Search is a single global search.

## Visual identity

- Original BILVION monogram: a geometric joined-page B and focus spark, in a deep forest green field. This is a proposed brand mark; validate launcher cropping, splash and store icon as a separate asset review.
- Palette: warm paper and ink in light theme; deep forest in dark theme; botanical accent for enabled primary actions. Contrast must be measured in both themes rather than inferred from swatches.
- Original consistent single-colour line icons, not mixed Unicode glyphs; accessible names, selected and disabled states.
- Clear type hierarchy, consistent spacing, 44–48 dp touch goals, readable long labels and reduced-motion behaviour. Keep the current Turkish/English localization.
- Each screen has one primary action; secondary controls are grouped by intent. Don't use decorative badges, repeated labels, unnecessary gradients or redundant descriptions.

## Priority screens

1. Today: compact heading and goal; real timer; immediate next-step action; quick tools; progress below. The first viewport should show the primary timer and the next-step interaction at common phone sizes, including actual native safe areas. Full-screen focus and settings are secondary timer controls.
2. Plan: visible current week and decisive next action; no duplicate add-block commands; AI suggestions are explicit and never alter the calendar without user confirmation.
3. AI: quick task choices (summary, grounded question, practice, plan, chat); offline source analysis first; model setup visible when relevant; source pick, input and primary generation action; clear output, note/card save, reporting and model state. The local LLM remains optional and requires real-device validation.
4. Resources: searchable collection, primary import, source preview, contextual PDF/notes/AI tools. No competing catalogs.
5. Review: show due cards, practice action and progress; empty state has one useful action instead of disabled buttons.
6. Settings: appearance, notifications, storage/backup and AI model management; clear local-data handling.

## QA gates

- Preserve existing task/plan/session/notes/PDF/card records when upgrading from 3.0. No automatic deletion.
- Test phone 320/360/412px and wider 600/768/1024px layouts, large text, landscape, TalkBack, keyboard, drawer and Back. Test both themes, selected states, safe areas, and contrast.
- Test actual interactions: every bottom tab, tablet rail, child Back, menu, source import, timer start/pause/resume, AI note/card actions, model setup and cancellation.
- Run mobile and browser tests, root checks, packaged asset hash verification; build signed preview APK and unsigned production AAB. Run the emulator capture on the actual new Android build and test real hardware where required.
- Keep 4.0 unverified until the tests above actually pass. A good-looking mock-up or Chromium capture is not evidence of Android runtime performance, local LLM inference, Google Play approval or an award.
