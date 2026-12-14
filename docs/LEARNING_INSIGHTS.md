# BILVION Focus — Learning Intelligence

## Purpose

The Synapse learning-insights panel turns existing study evidence into a transparent daily review plan. It does not claim to predict an official examination result.

## Evidence rules

- Objective question outcomes are reported separately from self-rated recall, oral self-assessment and AI-generated voice estimates.
- An unanswered or incorrect objective question remains unresolved until an objective review resolves it. A subjective rating cannot erase it.
- Topics with no objective responses display no objective accuracy percentage.
- Topic confidence uses the Wilson lower confidence bound (default one-sided z = 1.28). Small samples are explicitly labelled very limited or limited; the bound is not an exam pass probability.
- The daily plan prioritizes due reviews, weaker measured objective performance and low recall ratings. It is capped by the user's configured daily goal (15–720 minutes).

## Data and privacy

The analytics module accepts topic aggregates only. It does not need question text, answer text, PDF contents, email addresses, account identifiers, Cloudflare team domains, or authentication tokens. The output contains topic labels, aggregate counts, bounded scores, priorities and recommended actions.

All analytics run in the browser. No new API endpoint or remote telemetry is introduced by this module. Existing local study data remains under the application's existing storage and backup controls.

## Validation

The standard test command includes tests/learning-insights.test.mjs. The release preflight verifies that the analytics source is present, loaded by the application, documented and rendered by Synapse.

## Known limitations

- Topic statistics reflect available local history and are not a validated psychometric model.
- Wilson bounds describe uncertainty around observed objective accuracy; they do not correct for question difficulty, topic coverage, selection bias or repeated exposure.
- Recommendations are study aids, not clinical, academic or official examination decisions.
- Real-browser, accessibility, cross-device sync and production deployment checks remain separate release gates.
