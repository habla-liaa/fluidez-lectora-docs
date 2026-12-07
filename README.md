# Reading Fluency Documentation

Documentation for the LIAA oral-reading assessment project, from reading science and classroom assessment to automatic scoring.

[Open the documentation site](https://habla-liaa.github.io/fluidez-lectora-docs/)

| Resource | What it covers |
| --- | --- |
| [Site summary](https://habla-liaa.github.io/fluidez-lectora-docs/) | An example and a guide to each section. |
| [Project summary](docs/project.md) | The reading science, pedagogical science, and automatic assessment research behind the project. |
| [Mathematical model](docs/theory.md) | A chapter on the probabilistic model of reading, human scoring, and recognition. |
| [Metrics](docs/metrics.md) | The alignment rules, error categories, and score formulas. |
| [N-gram language models](docs/ngrams.md) | Sequence probabilities, count estimation, backoff, and interpolation in a six-utterance example. |
| [ASR decoding](docs/decoding.md) | How greedy decoding, prefix beam search, and shallow fusion turn frame probabilities into transcripts. |
| [Alignment algorithms](docs/alignment.md) | Formulas and examples for nine methods, with an interactive matrix on the site. |
| [Assessment lab](https://habla-liaa.github.io/fluidez-lectora-docs/metrics_page.html) | An editable comparison of a reading passage and two transcripts. |
| [N-gram lab](https://habla-liaa.github.io/fluidez-lectora-docs/ngram-lab.html) | Build a word model, inspect its ARPA entries, and trace a sentence probability. |
| [Decoding lab](https://habla-liaa.github.io/fluidez-lectora-docs/decoding-lab.html) | An editable posterior matrix, ranked transcripts, frame-by-frame pruning, and a forward trellis. |
| [Bibliography index](docs/knowledge/references.bib) | Reading-assessment citations and bibliographic verification notes. |
| [Knowledge base](docs/knowledge/index.md) | A domain glossary and a guide to interpreting the evidence. |

The model uses illustrative parameters. The evidence guide explains what bibliographic verification and full-text access can establish.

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

Local paper PDFs and lookup caches live in `data/literature/`. The site links to source records and available full texts. The [provenance manifest](docs/knowledge/papers_manifest.tsv) documents the local research archive.
