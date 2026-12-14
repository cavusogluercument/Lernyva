# Source-grounded AI study generation

## Current capability

The device AI core prepares a short study task from a selected text excerpt. It splits the excerpt into source segments with stable IDs, sends the segments as untrusted source data, and requests concise summaries and open questions in a strict JSON schema.

## Evidence contract

- Every generated summary item and question must refer to a source ID issued by the application.
- Validation resolves that ID back to the exact original source segment; model-supplied evidence text is never trusted.
- Unknown source IDs, malformed JSON, empty output, unsupported model identifiers and out-of-range source input are rejected.
- A valid source mapping proves traceability, not factual correctness or complete coverage. The learner should verify the output against the original material.
- The engine rejects out-of-range text rather than silently truncating it.

## Privacy and safety

The local study builder prepares a prompt payload and validates a model result; it does not itself upload documents or call a remote API. The selected inference engine determines whether processing is local or hosted. Hosted processing must remain behind explicit user consent and existing engine-selection controls. Do not place API keys or personal identifiers in prompts, logs, exports, or repository fixtures.

For medical education, generated questions are study aids only. They are not patient-specific clinical advice and must not replace the source, lecturer guidance, or current clinical references.

## Test coverage

The device AI study test covers input bounds, stable source IDs, exact evidence resolution, malformed output, unknown source IDs, and untrusted model metadata.
