#!/usr/bin/env python3
"""Build the static GitHub Pages site from the documentation sources."""

import csv
import json
import re
from html import escape
from pathlib import Path
from shutil import copy2, copytree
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
    "index.html": "Home",
    "metrics_page.html": "Metrics Lab",
    "theory.html": "Mathematical Model",
    "bibliography.html": "Bibliography",
    "knowledge.html": "Knowledge",
}

TOPICS = {
    "reader": "Reader",
    "annotator": "Human annotator",
    "asr": "Speech recognition",
    "measurement": "Measurement",
    "corpus": "Corpora",
    "standards": "Vocabulary standards",
}


def write_page(filename, title, body, *, active=None, scripts=""):
    active = active or filename
    nav = []
    for path, label in NAVIGATION.items():
        current = ' aria-current="page"' if path == active else ""
        nav.append(f'<a href="{path}"{current}>{label}</a>')

    (OUTPUT / filename).write_text(
        f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{escape(title)} | Reading Fluency</title>
  <link rel="stylesheet" href="assets/site.css">
  {scripts}
</head>
<body>
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="site-header">
    <div class="shell">
      <a class="brand" href="index.html">LIAA · Reading Fluency</a>
      <nav aria-label="Main navigation">{"".join(nav)}</nav>
    </div>
  </header>
  <main class="shell" id="content">
    {body}
  </main>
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


def write_markdown(path, page, title, *, links=None, contents=False, download=None):
    source = path.read_text(encoding="utf-8")
    tokens = MARKDOWN.parse(source)
    links = links or {}
    sections = []
    for index, token in enumerate(tokens):
        if contents and token.type == "heading_open" and token.tag == "h2":
            label = tokens[index + 1].content.split(" $", 1)[0]
            anchor = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
            token.attrSet("id", anchor)
            sections.append(f'<li><a href="#{anchor}">{escape(label)}</a></li>')

        for child in token.children or []:
            if child.type == "link_open" and child.attrGet("href") in links:
                child.attrSet("href", links[child.attrGet("href")])

    body = MARKDOWN.renderer.render(tokens, MARKDOWN.options, {})
    introduction = []
    if download:
        introduction.append(f'<p><a href="{escape(download)}" download>Download the Markdown source</a></p>')
    if sections:
        introduction.append(
            f'<nav class="contents" aria-label="On this page"><ul>{"".join(sections)}</ul></nav>'
        )
    body = body.replace("</h1>", "</h1>" + "".join(introduction), 1)

    write_page(
        page,
        title,
        f'<article class="prose">{body}</article>',
        active="theory.html" if page == "theory.html" else "knowledge.html",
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
    venue_fields = ("journal", "booktitle", "institution", "publisher", "school", "howpublished")
    venue = next((fields[field] for field in venue_fields if field in fields), "")
    details = escape(" · ".join(filter(None, (authors, fields.get("year"), venue))))
    doi = fields.get("doi")
    primary = f"https://doi.org/{quote(doi, safe='/')}" if doi else web_url(fields.get("url"))
    access = status.get("access") or {}
    full_text = web_url(paper.get("url")) or web_url(access.get("oa_url"))
    topics = source.get("models", ["standards"])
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
        citation(key, entry, sources.get(key, {}), statuses.get(key, {}), papers.get(key, {}))
        for key, entry in entries.items()
    ]
    options = "".join(f'<option value="{key}">{label}</option>' for key, label in TOPICS.items())
    write_page(
        "bibliography.html",
        "Bibliography",
        f"""<h1>Bibliography</h1>
<p>Browse citations for the reading fluency model. The <a href="literature.html">evidence ledger</a> records each source’s review level and full-text status.</p>
<p><a href="knowledge/references.bib" download>Download BibTeX</a></p>
<form class="filters" id="bibliography-filters" role="search" aria-label="Filter bibliography" hidden>
  <label for="citation-search">Search citations
    <input id="citation-search" type="search" placeholder="Title, author, or citation key">
  </label>
  <label for="citation-topic">Model area
    <select id="citation-topic"><option value="">All areas</option>{options}</select>
  </label>
</form>
<p id="citation-count" role="status">{len(citations)} references</p>
<ul class="citations" id="citations">{"".join(citations)}</ul>""",
        scripts='<script src="assets/bibliography.js" defer></script>',
    )


def main():
    OUTPUT.mkdir(exist_ok=True)
    copytree(DOCS / "assets", OUTPUT / "assets", dirs_exist_ok=True)
    # Publish only the source records linked from the site and the input reviews.
    (OUTPUT / "knowledge").mkdir(exist_ok=True)
    for name in ("vocabulary.ttl", "sources.yaml", "sources_status.json", "papers_manifest.tsv", "references.bib"):
        copy2(KNOWLEDGE / name, OUTPUT / "knowledge" / name)
    copytree(KNOWLEDGE / "reviews", OUTPUT / "knowledge" / "reviews", dirs_exist_ok=True)
    copy2(DOCS / "theory.md", OUTPUT / "theory.md")

    lab = (DOCS / "metrics_page.html").read_text(encoding="utf-8")
    home_link = '<nav aria-label="Documentation"><a href="index.html">Documentation home</a></nav>'
    lab = lab.replace("<body><main>", f"<body><main>{home_link}", 1)
    (OUTPUT / "metrics_page.html").write_text(lab, encoding="utf-8")
    write_page("index.html", "Documentation", (DOCS / "index.html").read_text(encoding="utf-8"))
    write_markdown(
        DOCS / "theory.md",
        "theory.html",
        "Mathematical model",
        contents=True,
        download="theory.md",
    )
    write_markdown(
        KNOWLEDGE / "index.md",
        "knowledge.html",
        "Knowledge base",
        links={
            "glossary.md": "glossary.html",
            "literature.md": "literature.html",
            "vocabulary.ttl": "knowledge/vocabulary.ttl",
            "sources.yaml": "knowledge/sources.yaml",
            "sources_status.json": "knowledge/sources_status.json",
            "papers_manifest.tsv": "knowledge/papers_manifest.tsv",
            "references.bib": "knowledge/references.bib",
            "reviews/claude.md": "knowledge/reviews/claude.md",
            "reviews/chatgpt.md": "knowledge/reviews/chatgpt.md",
        },
    )
    write_markdown(KNOWLEDGE / "glossary.md", "glossary.html", "Controlled vocabulary")
    write_markdown(KNOWLEDGE / "literature.md", "literature.html", "Evidence ledger", contents=True)
    write_bibliography()
    print(f"Built {OUTPUT}")


if __name__ == "__main__":
    main()
