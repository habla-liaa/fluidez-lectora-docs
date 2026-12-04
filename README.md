# Reading Fluency Documentation

Documentation for the LIAA oral-reading assessment project. It brings together the interactive metrics specification, the probabilistic model of reading and scoring, and the sources behind the model.

[Open the documentation site](https://habla-liaa.github.io/fluidez-lectora-docs/)

| Resource | What it covers |
| --- | --- |
| [Metrics Lab](docs/metrics_page.html) | Interactive alignment of a reading passage, manual transcription, and automatic transcription, with scoring examples from specification v2. |
| [Mathematical model](docs/theory.md) | The reader, human annotator, and ASR channel, plus the alignment, metrics, and model invariants. |
| [Bibliography](docs/knowledge/references.bib) | BibTeX references with metadata verification notes. On the site, search by citation or filter by model area. |
| [Knowledge base](docs/knowledge/index.md) | Controlled vocabulary, SKOS taxonomy, evidence ledger, source registry, and input reviews. |

The theory describes simulation defaults. The evidence ledger records the review level of each source separately from bibliographic verification and full-text access.

## Build and preview

Use Python 3.12 from the repository root.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/build_site.py
python -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open [the local site](http://127.0.0.1:8000/). The build renders Markdown, converts the theory equations to MathML, and assembles the bibliography from the existing sources. Edit the sources under `docs/`. The generated site lives in the ignored `_site/` directory.

## GitHub Pages

The [GitHub Actions workflow](.github/workflows/static.yml) builds the static site and publishes it on pushes to `main`. To trigger a deployment manually, run **Build and deploy documentation** on `main` from the **Actions** tab. The Pages publishing source is set to **GitHub Actions**. [GitHub Pages publishing settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Local paper PDFs and lookup caches live in `data/literature/`. The site links to source records and open-access copies and publishes the [provenance manifest](docs/knowledge/papers_manifest.tsv).
