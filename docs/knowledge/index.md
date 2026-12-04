# Knowledge base

Use the controlled vocabulary to interpret model terms and the evidence ledger to see how each source was recorded and reviewed.

## Reference material

- [Controlled vocabulary](glossary.md) defines concepts and their broader and alternative labels.
- [Literature and evidence ledger](literature.md) records search methods, source verification, full-text status, and review levels.

## Source files

| File | Contents |
| --- | --- |
| [Vocabulary (Turtle)](vocabulary.ttl) | SKOS taxonomy and concept identifiers |
| [Source registry (YAML)](sources.yaml) | Curated literature candidates, model tags, and claimed roles |
| [Verification records (JSON)](sources_status.json) | Bibliographic matches and open-access information |
| [Paper manifest (TSV)](papers_manifest.tsv) | Full-text provenance, access routes, and checksums |
| [References (BibTeX)](references.bib) | Bibliographic export |

## Input reviews

The source registry draws on the [Claude review](reviews/claude.md) and [ChatGPT review](reviews/chatgpt.md). Both are AI-assisted discovery drafts. The evidence ledger records their disagreements and the current review level of each source.
