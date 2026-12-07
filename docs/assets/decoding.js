import {bigrams, decode, examples, greedy, labels, trellis, wordClasses} from "./decoding-engine.js";

const get = id => document.getElementById(id);
const transcript = text => text.replaceAll(" ", "∅") || "(empty)";
const score = value => value.toFixed(3);
function probability(value) {
  return value > 0 && value < 0.0001 ? value.toExponential(2) : Number(value.toFixed(5)).toString();
}

// Table markup contains only the fixed vocabulary and computed numeric values.
function table(headings, rows) {
  const header = headings.map(title => `<th scope="col">${title}</th>`).join("");
  return `<table><thead><tr>${header}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
}
function row(title, cells) {
  return `<tr><th scope="row">${title}</th>${cells.join("")}</tr>`;
}
function cells(values) {
  return values.map(value => `<td>${value}</td>`);
}
function heatCell(value, display, className = "") {
  return `<td class="${className}" style="background-color:rgba(78,128,199,${0.42 * Math.sqrt(value)})">${display}</td>`;
}

let rows;
let frames;
function renderTarget() {
  const target = get("target").value;
  const {states, columns, total} = trellis(rows, target);
  const stateRows = states.map((token, s) => row(`${s} · ${transcript(labels[token])}`, columns.map((column, t) => {
    const terminal = t === rows.length && s >= states.length - 2;
    return heatCell(column[s], probability(column[s]), terminal ? "terminal" : "");
  })));
  get("trellis").innerHTML = table(["State / frame", ...columns.map((_, t) => t)], stateRows);
  const retained = frames.at(-1).beam.find(prefix => prefix.text === target);
  get("mass-summary").textContent = `The outlined final ${states.length === 1 ? "cell gives" : "cells sum to"} the exact CTC probability for ${transcript(target)}: ${probability(total)}. Beam search retained ${probability(retained.blank + retained.emitting)} of that acoustic mass. Both values use acoustic evidence alone.`;
}

function renderFrame() {
  const t = Number(get("frame").value);
  const frame = frames[t - 1];
  get("posteriors").innerHTML = table(["Token / frame", ...rows.map((_, i) => i + 1)],
    labels.map((label, k) => row(transcript(label), rows.map((r, i) =>
      heatCell(r[k], Math.round(100 * r[k]) + "%", i + 1 === t ? "selected-frame" : "")))));
  const removed = frame.candidates.slice(frame.beam.length);
  get("beam-summary").textContent = `Frame ${t} produced ${frame.candidates.length} distinct prefixes after merging. The decoder kept ${frame.beam.length} and pruned ${removed.length}.`;
  const headings = ["Prefix", "Blank mass", "Nonblank mass", "α × LM log", "β × words", "Fused score"];
  function prefixRow(p) {
    return row(transcript(p.text), cells([probability(p.blank), probability(p.emitting), score(p.weightedLM), score(p.bonus), score(p.score)]));
  }
  get("beam-table").innerHTML = table(headings, frame.beam.map(prefixRow));
  get("pruned").innerHTML = removed.length ? `<div class="table-scroll" tabindex="0" role="region" aria-label="Pruned prefixes">${table(headings, removed.map(prefixRow))}</div>` : "All candidates survived this frame.";
}

function renderRanking() {
  const beam = frames.at(-1).beam;
  const shown = beam.slice(0, Number(get("nbest").value));
  get("ranking").innerHTML = table(["Rank", "Transcript", "Acoustic log", "α × LM log", "β × words", "Total"],
    shown.map((p, i) => row(i + 1, cells([transcript(p.text), score(p.acoustic), score(p.weightedLM), score(p.bonus), score(p.score)]))));
  get("rank-summary").textContent = `Showing ${shown.length} of ${beam.length} surviving hypotheses. First by fused score: ${transcript(beam[0].text)}.`;
}

function run() {
  frames = decode(rows, {
    width: Number(get("width").value),
    alpha: Number(get("alpha").value),
    beta: Number(get("beta").value),
  });
  const selected = get("target").value;
  const beam = frames.at(-1).beam;
  const keepSelection = get("target").options.length && beam.some(p => p.text === selected);
  get("target").replaceChildren(...beam.map(p => new Option(transcript(p.text), p.text)));
  if (keepSelection) get("target").value = selected;
  renderRanking();
  renderFrame();
  renderTarget();
}

function showValue(id) {
  document.querySelector(`output[for="${id}"]`).value = get(id).value;
}
function setMatrix(percentages) {
  rows = percentages.map(r => r.map(p => p / 100));
  get("frame").max = rows.length;
  showValue("frame");
  const best = greedy(rows);
  get("greedy").textContent = `Greedy path: ${best.path.map(transcript).join(" → ")}. Collapsed transcript: ${transcript(best.text)}.`;
  get("matrix-error").textContent = "";
  get("target").replaceChildren();
  run();
}
function loadExample() {
  const example = examples[get("example").value];
  get("question").textContent = example.question;
  get("matrix-input").value = example.rows.map(r => r.join(" ")).join("\n");
  get("frame").max = example.rows.length;
  for (const id of ["width", "alpha", "beta", "nbest", "frame"]) {
    get(id).value = get(id).defaultValue;
    showValue(id);
  }
  setMatrix(example.rows);
}
get("matrix-form").addEventListener("submit", event => {
  event.preventDefault();
  const lines = get("matrix-input").value.trim().split(/\n/);
  const percentages = lines.map(line => line.trim().split(/\s+/).map(item => /^\d+$/.test(item) ? Number(item) : NaN));
  const invalid = percentages.findIndex(r => r.length !== labels.length || r.reduce((a, b) => a + b, 0) !== 100);
  if (invalid >= 0 || lines.length > 12) {
    get("matrix-error").textContent = lines.length > 12 ? "Use at most 12 frames." :
      `Frame ${invalid + 1} needs ${labels.length} whole percentages totalling 100.`;
    return;
  }
  get("question").textContent = "Custom matrix. Compare the greedy path with the ranked transcripts below.";
  setMatrix(percentages);
});
for (const id of ["width", "alpha", "beta", "nbest", "frame"]) {
  get(id).addEventListener("input", () => {
    showValue(id);
    if (id === "frame") renderFrame();
    else if (id === "nbest") renderRanking();
    else run();
  });
}
get("example").replaceChildren(...Object.entries(examples).map(([id, example]) => new Option(example.title, id)));
const requested = new URLSearchParams(location.search).get("example");
if (Object.hasOwn(examples, requested)) get("example").value = requested;
get("example").addEventListener("change", loadExample);
get("target").addEventListener("change", renderTarget);
get("lm-table").innerHTML = table(["History", ...wordClasses],
  bigrams.map((r, i) => row(i === 0 ? "Start" : wordClasses[i], cells(r.map(p => p.toFixed(2))))));
loadExample();
