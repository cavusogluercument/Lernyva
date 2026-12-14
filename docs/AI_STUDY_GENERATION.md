# Page-aware source-grounded study generation

The page-aware study builder accepts extracted PDF pages as explicit page-number/text pairs. Each source segment keeps the original page number through model-output validation. A generated summary or question can therefore be traced to the exact extracted page and original source text.

The model cannot choose arbitrary page numbers: the application creates source IDs and resolves each ID back to its original page and text. Unknown IDs and malformed output are rejected. This provides traceability, not a guarantee of factual correctness, OCR quality, or full document coverage.

The builder accepts at most 100 pages and 24 source segments per request to keep local-model prompts bounded. Scanned pages without extracted text need OCR or manual text input. The feature prepares a prompt only; the existing inference engine controls whether execution is local or hosted and must retain its consent boundary.

Validation: the page-aware test verifies that source page numbers survive generation and that malformed or oversized inputs are rejected.


## PDF UI integration

The existing local AI source workshop extracts up to 100 pages from a selected library PDF on-device, preserves each original page number when splitting into bounded text chunks, and uses the page-aware builder for an unchanged selected chunk. Editing the text intentionally removes the page citation because the edited text can no longer be guaranteed to match the original PDF page. The Atlas action imports the currently open page with its page number. Text-only resources continue through the source-grounded path without a fabricated PDF page number.


## Source-grounded clinical questions

The local study workshop can also generate one five-option clinical knowledge question from the selected source excerpt. The answer must match one of five distinct options, and the selected evidence sentence must resolve to an actual source ID. When a PDF page is selected and its text is unchanged, the page number is retained in the evidence. This is a study aid, not patient-specific clinical decision support; verify the item against the source before using it.


## On-device AI booklet generation

The booklet workspace includes a separate on-device AI action. It requires the already loaded and locally verified WebGPU model; it does not call the hosted AI endpoint. To bound latency and device memory, at most five source chunks of up to 1,400 characters, grouped to a maximum of 18 source segments each are processed sequentially. Each generated summary/question is mapped back to a validated source sentence and retains its original PDF page when available. The generated sections are merged into the existing booklet data model, preserving the existing editor, practice, PDF export, Markdown export, question-bank and flashcard workflows. If any chunk fails validation, the prior booklet remains unchanged. Scanned pages without extracted text still require OCR or manual transcription. The result is a study draft and must be checked against the original source.


## Academic booklet contents and source chapters

The booklet preview, Markdown export and A4 PDF now include a generated contents section. It lists the source summary, concept map, question bank, and answer/evidence section, then groups extracted summary items into source chapters. Original PDF page numbers are listed only when they were retained from the page-aware extraction pipeline; no estimated page numbers are invented. This is a navigational outline, not a claim that each source file is a complete textbook chapter.
