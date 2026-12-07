#!/usr/bin/env python3
"""Build the static GitHub Pages site from the documentation sources."""

import csv
import json
import re
from html import escape
from pathlib import Path
from shutil import copy2, copytree, rmtree
from urllib.parse import quote, urlsplit

import yaml
from latex2mathml.converter import convert
from markdown_it import MarkdownIt
from mdit_py_plugins.dollarmath import dollarmath_plugin
from pybtex.database import parse_file
from pybtex.richtext import Text

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
KNOWLEDGE = DOCS / "knowledge"
OUTPUT = ROOT / "_site"

NAVIGATION = {
    "Intro": {
        "index.html": "Site",
        "project.html": "Project",
    },
    "Methods": {
        "theory.html": "Mathematical model",
        "metrics.html": "Metrics",
        "ngrams.html": "N-gram language models",
        "decoding.html": "ASR decoding",
        "alignment.html": "Alignment algorithms",
    },
    "Labs": {
        "metrics_page.html": "Assessment lab",
        "ngram-lab.html": "N-gram lab",
        "decoding-lab.html": "Decoding lab",
    },
    "Reference": {
        "bibliography.html": "Bibliography index",
        "knowledge.html": "Knowledge base",
    },
}

TOPICS = {
    "reader": "Reader",
    "annotator": "Human annotator",
    "asr": "Speech recognition",
    "measurement": "Measurement",
    "corpus": "Corpora",
    "alignment": "Alignment methods",
}

THEORY_ANCHORS = {
    "from-passage-to-observations": ("th-000-overview", "th-001-reference-text"),
    "how-the-reader-produces-words": ("th-002-reader-model",),
    "how-a-human-rater-scores-reading": ("th-003-human-annotator-manual-transcription-and-manual-correction",),
    "how-speech-recognition-changes-the-transcript": ("th-004-asr-channel-model",),
    "what-the-comparisons-measure": ("th-005-measures", "th-007-project-metrics-and-the-true-alignment"),
    "what-the-model-can-tell-us": ("th-006-invariants-tested", "calibration-status"),
}


def write_page(filename, title, body, *, active=None, stylesheet=None, script=None, module=None):
    active = active or filename
    nav = []
    for group, links in NAVIGATION.items():
        items = []
        for path, label in links.items():
            state = ' class="nav-active"' if path == active else ""
            current = ' aria-current="page"' if path == filename else ""
            items.append(f'<li><a href="{path}"{state}{current}>{label}</a></li>')
        nav.append(f'<div class="nav-group"><p>{group}</p><ul>{"".join(items)}</ul></div>')

    extra_css = f'<link rel="stylesheet" href="assets/{stylesheet}">' if stylesheet else ""
    script_tag = f'<script src="assets/{script}" defer></script>' if script else ""
    module_tag = f'<script type="module" src="assets/{module}"></script>' if module else ""

    (OUTPUT / filename).write_text(
        f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)} | Reading Fluency</title>
  <link rel="stylesheet" href="assets/site.css">
  <script src="assets/navigation.js" defer></script>
  {extra_css}
  {script_tag}
  {module_tag}
</head>
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <div class="site-layout">
    <aside class="site-rail">
      <div class="rail-header">
        <a class="brand" href="index.html"><span>LIAA</span> Reading Fluency</a>
        <button class="nav-toggle" type="button" aria-controls="site-navigation" aria-expanded="true"
                aria-label="Hide navigation" hidden><span aria-hidden="true">☰</span></button>
      </div>
      <nav id="site-navigation" aria-label="Main navigation">{"".join(nav)}</nav>
    </aside>
    <main class="site-main" id="content" tabindex="-1">
      {body}
    </main>
  </div>
</body>
</html>
""",
        encoding="utf-8",
    )


def render_math(source, options):
    display = "block" if options.get("display_mode") else "inline"
    return convert(source.strip(), display=display)


MARKDOWN = MarkdownIt("commonmark").enable("table").use(
    dollarmath_plugin, allow_labels=False, renderer=render_math
)
MARKDOWN.renderer.rules["table_open"] = (
    lambda *_: '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table"><table>\n'
)
MARKDOWN.renderer.rules["table_close"] = lambda *_: "</table></div>\n"


def write_markdown(
    path, page, title, *, active=None, links=None, contents=False, anchors=None,
    insertions=None, stylesheet=None, module=None,
):
    source = path.read_text(encoding="utf-8")
    tokens = MARKDOWN.parse(source)
    links = links or {}
    anchors = anchors or {}
    sections = []
    for index, token in enumerate(tokens):
        if contents and token.type == "heading_open" and token.tag in {"h2", "h3"}:
            label = tokens[index + 1].content.split(" $", 1)[0]
            anchor = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
            token.attrSet("id", anchor)
            if token.tag == "h2":
                sections.append(f'<li><a href="#{anchor}">{escape(label)}</a></li>')

        for child in token.children or []:
            if child.type == "link_open" and child.attrGet("href") in links:
                child.attrSet("href", links[child.attrGet("href")])

    body = MARKDOWN.renderer.render(tokens, MARKDOWN.options, {})
    for marker, markup in (insertions or {}).items():
        body = body.replace(f"<!-- {marker} -->", markup, 1)
    for anchor, aliases in anchors.items():
        markers = "".join(f'<span class="anchor-alias" id="{alias}"></span>' for alias in aliases)
        body = body.replace(f'<h2 id="{anchor}">', f'{markers}<h2 id="{anchor}">', 1)

    if sections:
        contents_html = (
            '<nav class="contents" aria-label="On this page"><p>On this page</p>'
            f'<ul>{"".join(sections)}</ul></nav>'
        )
        body = body.replace("</p>", "</p>" + contents_html, 1)

    write_page(
        page,
        title,
        f'<article class="prose">{body}</article>',
        active=active,
        stylesheet=stylesheet,
        module=module,
    )


def web_url(value):
    parts = urlsplit(value or "")
    if parts.scheme in {"https", "http"} and parts.netloc:
        return value
    return ""


def citation(key, entry, source, status, paper):
    fields = entry.fields
    title = escape(Text.from_latex(fields["title"]).render_as("plaintext"))
    people = entry.persons.get("author") or entry.persons.get("editor", [])
    authors = "; ".join(Text.from_latex(str(person)).render_as("plaintext") for person in people)
    venue_fields = ("journal", "booktitle", "institution", "organization", "publisher", "school", "howpublished")
    venue = next((fields[field] for field in venue_fields if field in fields), "")
    details = escape(" · ".join(filter(None, (authors, fields.get("year"), venue))))
    doi = fields.get("doi")
    primary = f"https://doi.org/{quote(doi, safe='/')}" if doi else web_url(fields.get("url"))
    access = status.get("access") or {}
    full_text = web_url(paper.get("url")) or web_url(access.get("oa_url"))
    topics = source["models"]
    topic_labels = [TOPICS[topic] for topic in topics]
    if source.get("core"):
        topic_labels.append("Core source")

    if primary:
        title = f'<a href="{escape(primary)}">{title}</a>'
    open_link = ""
    if full_text and full_text != primary:
        text = "Open PDF" if paper.get("status") == "downloaded" else "Open-access record"
        open_link = f'<p><a href="{escape(full_text)}">{text}</a></p>'

    note = fields.get("note", "")
    return f"""<li id="{escape(key)}" data-topics="{escape(' '.join(topics))}">
  <h2>{title}</h2>
  <p>{details}</p>
  <p class="citation-meta"><code>{escape(key)}</code> · {escape(' · '.join(topic_labels))}</p>
  {f'<p class="citation-meta">{escape(note)}</p>' if note else ''}
  {open_link}
</li>"""


def write_bibliography():
    entries = parse_file(str(KNOWLEDGE / "references.bib"), encoding="utf-8").entries
    registry = yaml.safe_load((KNOWLEDGE / "sources.yaml").read_text(encoding="utf-8"))
    sources = {source["key"]: source for source in registry["sources"]}
    statuses = json.loads((KNOWLEDGE / "sources_status.json").read_text(encoding="utf-8"))
    with (KNOWLEDGE / "papers_manifest.tsv").open(encoding="utf-8", newline="") as stream:
        papers = {row["key"]: row for row in csv.DictReader(stream, delimiter="\t")}

    citations = [
        citation(key, entry, sources[key], statuses.get(key, {}), papers.get(key, {}))
        for key, entry in sorted(entries.items(), key=lambda item: item[0].casefold())
    ]
    options = "".join(f'<option value="{key}">{label}</option>' for key, label in TOPICS.items())
    write_page(
        "bibliography.html",
        "Bibliography index",
        f"""<h1>Bibliography index</h1>
<p class="lead">Search the project’s reading science, educational assessment, and speech recognition sources, including methods for aligning transcripts.</p>
<p>Entries are ordered by citation key. The <a href="literature.html">evidence guide</a> explains what the source records establish and what still needs review.</p>
<p><a href="knowledge/references.bib" download>Download BibTeX</a></p>
<form class="filters" id="bibliography-filters" role="search" aria-label="Filter bibliography" hidden>
  <label for="citation-search">Search citations
    <input id="citation-search" type="search" placeholder="Title, author, or citation key">
  </label>
  <label for="citation-topic">Research area
    <select id="citation-topic"><option value="">All areas</option>{options}</select>
  </label>
</form>
<p id="citation-count" role="status">{len(citations)} references</p>
<ul class="citations" id="citations">{"".join(citations)}</ul>""",
        script="bibliography.js",
    )


def main():
    if OUTPUT.exists():
        rmtree(OUTPUT)
    copytree(DOCS / "assets", OUTPUT / "assets")
    (OUTPUT / "knowledge").mkdir()
    copy2(KNOWLEDGE / "references.bib", OUTPUT / "knowledge" / "references.bib")
    copy2(DOCS / "theory.md", OUTPUT / "theory.md")

    lab = (DOCS / "lab.html").read_text(encoding="utf-8")
    write_page("metrics_page.html", "Assessment lab", f"""<h1>Assessment lab</h1>
<p class="lead">Load an example or edit the passage and its two transcripts. The alignment and scores update as you work.</p>
<p id="definitions">See <a href="metrics.html">Metrics</a> for definitions and formulas.</p>
{lab}""", stylesheet="lab.css", script="lab.js")
    write_page("index.html", "Site summary", (DOCS / "index.html").read_text(encoding="utf-8"))
    write_markdown(DOCS / "project.md", "project.html", "Project summary", contents=True)
    write_markdown(
        DOCS / "theory.md",
        "theory.html",
        "Mathematical model",
        contents=True,
        anchors=THEORY_ANCHORS,
    )
    write_markdown(
        DOCS / "alignment.md",
        "alignment.html",
        "Alignment algorithms",
        contents=True,
        insertions={"alignment-workbench": (DOCS / "alignment-lab.html").read_text(encoding="utf-8")},
        stylesheet="alignment.css",
        module="alignment.js",
    )
    write_page(
        "ngram-lab.html", "N-gram lab", (DOCS / "ngram-lab.html").read_text(encoding="utf-8"),
        stylesheet="ngram-lab.css", module="ngram-lab.js",
    )
    write_markdown(DOCS / "ngrams.md", "ngrams.html", "N-gram language models", contents=True)
    write_markdown(DOCS / "decoding.md", "decoding.html", "ASR decoding", contents=True)
    write_page(
        "decoding-lab.html", "ASR decoding lab",
        (DOCS / "decoding-lab.html").read_text(encoding="utf-8"),
        stylesheet="decoding.css", module="decoding.js",
    )
    write_markdown(DOCS / "metrics.md", "metrics.html", "Metrics", contents=True)
    write_markdown(
        KNOWLEDGE / "index.md", "knowledge.html", "Knowledge base",
        links={
            "glossary.md": "glossary.html",
            "glossary.md#sequence-alignment-methods": "glossary.html#sequence-alignment-methods",
            "evidence.md": "literature.html",
        },
    )
    write_markdown(KNOWLEDGE / "glossary.md", "glossary.html", "Reading assessment glossary",
                   active="knowledge.html", contents=True)
    write_markdown(KNOWLEDGE / "evidence.md", "literature.html", "Evidence guide",
                   active="knowledge.html", contents=True)
    write_bibliography()
    print(f"Built {OUTPUT}")


if __name__ == "__main__":
    main()
