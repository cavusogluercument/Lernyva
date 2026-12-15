# BILVION Education OS — roadmap

Proposed scope; not a claim of implemented functionality. Main remains protected. Batch changes and run local tests before enabling CI.

| Version | Scope | Acceptance gate |
|---|---|---|
| 34 | Stability, account isolation, offline queue, Web Locks, JWT, D1 migrations | Full regression, real browser/device tests, backup/restore and staging validation |
| 35 | AI tutor, spaced repetition, mastery analytics, oral exams | Grounded answers, consent, calibrated feedback, offline fallback |
| 36 | TUS/DUS/YKS/KPSS/ALES/DGS/YDS/YOKDIL/IELTS/TOEFL | Verified original question banks, format-specific scoring and timed mocks |
| 37 | PDF/OCR, source-linked questions, flashcards, knowledge graph | OCR model integrity, page provenance, human review |
| 38 | Mobile, offline and notifications | Device compatibility, safe account switching, sync recovery |
| 39 | Instructor assignments, group reports, admin management | Role isolation, moderation, privacy and audit tests |
| 40 | Unified Education OS | All prior release gates, accessibility, performance and recovery |

## Cross-cutting requirements
- Account deletion/export, session management, MFA via identity provider, audit logs.
- OWASP threat review, WCAG 2.2 AA target, KVKK/GDPR assessment (not certification).
- No official exam score claims without validated scoring rules.
- No production release until migrations and recovery are tested.
- No paid CI or deployment without explicit approval.
