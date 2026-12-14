# BILVION Focus 30.0 — APEX

## Research and gap analysis

The existing Ultra Pro release already has real calendar/goal planning, PDF booklets, spaced review, AI-assisted oral practice and secure backup. New features fill gaps instead of reproducing these modules or copying another product's interface.

- Dunlosky et al., *Improving Students’ Learning With Effective Learning Techniques*, 2013: https://pubmed.ncbi.nlm.nih.gov/26173288/ — practice testing and distributed practice have strong supporting evidence; interleaving and self-explanation have more conditional evidence.
- Butler, Karpicke and Roediger, 2008: https://pubmed.ncbi.nlm.nih.gov/18605878/ — feedback benefits even correctly answered items when initial confidence is low. APEX distinguishes high-confidence errors from low-confidence correct answers.
- *The science of effective learning with spacing and retrieval practice*: https://www.nature.com/articles/s44159-022-00089-1 — informs retrieval/review design.
- Anki documentation: https://faqs.ankiweb.net/frequently-asked-questions-about-fsrs.html and https://github.com/ankitects/anki/blob/main/docs-site/manual/stats.mdx — observed retention and difficult-card visibility inspire the monitor; no claim of implementing FSRS or predicting retention.
- NotebookLM official update: https://blog.google/innovation-and-ai/models-and-research/google-labs/notebooklm-app-quizzes-flashcards/ — source selection and source-grounded practice inspire the independent local evidence workspace. No external service is connected and proprietary UI is not reproduced.

## Delivered

1. **Confidence-aware objective exams.** Explicit optional 25/50/75/95% probability estimate after an answer, on normal and immersive bank exams. Changing/clearing the answer clears its prior confidence; selecting the same answer preserves it. Submission persists the confidence with the existing assessment answer. Paper/optical exams do not claim confidence measurement. Confidence is independent of net scoring. Missing historical confidence stays unmeasured. Valid metadata travels in existing assessment backup and Nexus pipeline; no schema/key reset.
2. **Calibration and correction lab.** Actual correctness vs average confidence, difference in percentage points, four-bin reliability display, Brier score, sample counts, missing data and blanks. Latest high-confidence errors and low-confidence correct answers, with original evidence and a single-question retry. Dashboard distinguishes historical observations from current latest risk records; no official-grade or future success prediction.
3. **Interleaved diagnosis.** Deduplicated objective questions from live bank and past valid objective items; mixed, confidence-risk, wrong/blank, and unseen modes. Topic round-robin and risk prioritization. Preview shows actual count and distribution, never pads with invented questions, validates stale preferences before launching. Existing exam timer, immersive hall, results and recovery remain integrated. Ultra Pro can recommend APEX for current confidence risks.
4. **Retention monitor.** First recorded rating per card/day from existing manual review history, separate from objective results; recurring “again” flags and direct card access. New two-store atomic review transaction prevents phantom grades or changed due dates when storage fails.
5. **Source evidence search.** Explicit source selection, Turkish/English lexical terms, bounded exact excerpts/offsets, true page attribution only from indexed archived pages or explicit local PDF page scan. No model call or transmission. Saved aggregate text cannot claim page number. PDF scan accepts up to three original PDFs/120 pages and reports unreadable/textless/partial coverage. Source open, copy/download, editable source-backed card draft and Markdown excerpt report.
6. **Navigation.** 57 menu screens, two new entry points, APEX PWA shortcut, same private site and data. No billable membership change.

## Validation boundaries
- Actual Chrome: all 57 views open and no horizontal overflow at tested desktop size; actual test-only bank question, high-confidence wrong result, dashboard and library text evidence search exercised.
- Automated: strict confidence, answer-change reset, quota rollback, bank/immersive result, backup validation, topic mixing, actual PDF extraction/raster + verbatim page evidence, selected chapter/flat text, mocked PDF scan/cancellation resource release, real SQLite sync regression, existing 29.0 suite.
- No physical Android/iOS, microphone, cloud API key or GPU model test. No OCR. Search is lexical extraction, not generative answers or a clinical decision tool.
