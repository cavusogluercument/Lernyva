# Lernyva 35.0 — Weekly learning report

## What it reports

The Android learning roadmap now includes a rolling seven-day summary derived from existing local records:

- Focus minutes and completed focus-session count from the existing session history.
- Number of active calendar days in the seven-day window.
- Distinct question count and the latest recorded result per question ID.
- Correct, wrong and blank counts, plus descriptive accuracy.
- Number of topics represented in the observed question set.
- Topic-by-topic accuracy and a review-needed signal when the topic has at least five distinct questions and falls below the learner's configured practice target. Topics with fewer than five questions remain explicitly marked as insufficient evidence.
- Topic keys are normalized for grouping while the first observed readable topic label is preserved for display.

## Measurement rules

- The window is inclusive: today and the six preceding local calendar dates.
- Focus sessions require a valid date in the window and a positive finite duration.
- Question results require a non-empty question ID and one of `correct`, `wrong` or `blank`.
- Repeated attempts on the same question do not inflate the denominator: only its latest result in the window is counted.
- Accuracy is shown as unavailable until at least five distinct questions have been observed. This is a sample-size guard, not a statistical confidence interval.
- The report is descriptive. It is not an exam score prediction, official grade, or proof of mastery.

## Privacy and compatibility

The report reads existing on-device study sessions and exam attempts. It creates no new user-data store, does not transmit records, and does not change backup formats, IDs, schemas or existing roadmap progress. If there are no qualifying records, it shows zero activity and unavailable accuracy rather than inventing a result.

## Verification

Automated tests cover the seven-day boundary, future/malformed dates, positive focus duration, duplicate question IDs, latest-result selection and insufficient samples. CI builds the Android bundle and runs the existing mobile test suite. Physical-device usability and production signing remain separate release checks.

## Lernyva 36.0 — Evidence-aware daily review plan

The Android roadmap can now prioritize daily study items using the existing topic self-rating, scheduled due date and latest distinct-question evidence. Topics marked difficult and topics below the configured accuracy target move ahead of routine due/new topics. A topic-level evidence signal is used only when at least five distinct questions are available; insufficient samples do not create an evidence-based warning. The daily queue respects the learner's existing daily minute budget and focus-session length. A seven-day preview shows upcoming scheduled reviews without changing stored roadmap progress. All computation is local and uses existing goal and attempt records; no new storage keys, data migration or network transfer is introduced.
