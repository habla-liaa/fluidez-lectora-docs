# Data

Store raw and processed inputs outside Git. Record rights and immutable source IDs.

## data/literature/ (git-ignored)
- `pdf/<key>.pdf` contains open-access full texts fetched by the upstream literature tool.
  - Only legal open-access routes are used: publisher OA, arXiv, ISCA archive, ACL Anthology, Europe PMC, HAL and institutional repositories.
  - Each file must start with a PDF header and pass a title check on the first two pages.
  - Copyright stays with the publishers and authors; files are for private research use and must not be redistributed or committed.
  - The [paper manifest](../docs/knowledge/papers_manifest.tsv) records the source URL, size, SHA-256, open-access status, license, and title check.
- `cache/`: cached Crossref/OpenAlex/arXiv responses used by `verify`; safe to delete (the next run re-queries).

## Incorpore this in the future if not done already
- https://www.mlmi.eng.cam.ac.uk/files/2025-11/Pang-Automatic-2025-web.pdf
