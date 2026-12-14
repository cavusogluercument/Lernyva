# Page-aware source-grounded study generation

The page-aware study builder accepts extracted PDF pages as explicit page-number/text pairs. Each source segment keeps the original page number through model-output validation. A generated summary or question can therefore be traced to the exact extracted page and original source text.

The model cannot choose arbitrary page numbers: the application creates source IDs and resolves each ID back to its original page and text. Unknown IDs and malformed output are rejected. This provides traceability, not a guarantee of factual correctness, OCR quality, or full document coverage.

The builder accepts at most 100 pages and 24 source segments per request to keep local-model prompts bounded. Scanned pages without extracted text need OCR or manual text input. The feature prepares a prompt only; the existing inference engine controls whether execution is local or hosted and must retain its consent boundary.

Validation: the page-aware test verifies that source page numbers survive generation and that malformed or oversized inputs are rejected.
