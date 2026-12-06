import { defaults, solve, tokenize } from "./alignment-engine.js";

const methods = {
  lev: ["Levenshtein", "levenshtein", "Minimize the edit cost across both full sequences."],
  osa: ["Optimal string alignment (OSA)", "optimal-string-alignment", "Allow a restricted swap of adjacent words."],
  dl: ["Damerau–Levenshtein", "damerau-levenshtein", "Allow a swap with other edits between its endpoints."],
  nw: ["Needleman–Wunsch", "needleman-wunsch", "Find the highest score across both full sequences."],
  sw: ["Smith–Waterman", "smith-waterman", "Find the highest-scoring pair of spans."],
  gotoh: ["Gotoh (affine gaps)", "gotoh-affine-gap-alignment", "Score opening a gap separately from extending it."],
  lcs: ["Longest common subsequence", "longest-common-subsequence", "Keep as many identical words in order as possible."],
  blocks: ["Greedy matching blocks", "greedy-matching-blocks", "Anchor contiguous matches, starting with the longest block."],
  band: ["Banded Levenshtein", "banded-levenshtein", "Find the unit-cost edit distance if it fits within the threshold."],
};

const examples = {
  insertion: ["One inserted word", "la luna", "la nueva luna", "lev"],
  repeats: ["Two repeated words", "la niña lee en voz alta", "la la niña lee en en voz alta", "band"],
  substitution: ["One substituted word", "el gato duerme", "el pato duerme", "lev"],
  swap: ["Adjacent swap", "hoy sale el sol", "sale hoy el sol", "osa"],
  swapInsert: ["Swap and insertion", "tarde llegó", "llegó muy tarde", "dl"],
  local: ["A shared fragment", "ayer la niña lee en casa", "bueno la niña lee rápido", "sw"],
  blocks: ["Competing matching blocks", "el sol vuelve muy pronto", "muy pronto el gran sol ya vuelve", "blocks"],
  omission: ["One skipped phrase", "hoy leo un cuento de la biblioteca", "hoy leo la biblioteca", "gotoh"],
};

const parameters = {
  sub: ["Substitution cost", 0, 20], del: ["Deletion cost", 0, 20], ins: ["Insertion cost", 0, 20],
  trans: ["Swap cost", 0, 20], match: ["Match reward", 1, 20], mismatch: ["Mismatch score", -20, 0],
  gap: ["Gap score", -20, 0], open: ["Open score", -20, 0], extend: ["Extend score", -20, 0],
  k: ["Edit threshold", 0, 250],
};
const operationLabels = {
  eq: "Match", sub: "Substitution", del: "Deletion", ins: "Insertion", trans: "Swap", replace: "Unmatched block",
};
const pageSize = 12;
const tokenLimit = 250;
const format = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 1 });
const byId = (name) => document.getElementById("alignment-" + name);
const workbench = byId("workbench");
const method = byId("method");
const example = byId("example");
const referenceInput = byId("reference");
const observedInput = byId("observed");
const weightFields = byId("weight-inputs");
const rowPage = byId("row-page");
const columnPage = byId("column-page");
const stateSelect = byId("state");
const pathToggle = byId("path");
const results = workbench.querySelector(".alignment-results");
const matrix = workbench.querySelector(".alignment-matrix");
const operations = workbench.querySelector(".alignment-operations");
const savedWeights = Object.fromEntries(Object.entries(defaults).map(([id, weights]) => [id, { ...weights }]));
let reference = [];
let observed = [];
let result;
let selected = [0, 0];

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function heading(text, scope) {
  const node = element("th", text);
  node.scope = scope;
  return node;
}

function number(value) {
  if (value === Infinity) return "+∞";
  if (value === -Infinity) return "−∞";
  return format.format(value);
}

function operationName(operation) {
  if (operation.type === "trans" && (operation.i1 - operation.i0 > 2 || operation.j1 - operation.j0 > 2)) {
    return "Swap with intervening edits";
  }
  return operationLabels[operation.type];
}

function renderWeights() {
  const entries = Object.entries(savedWeights[method.value]);
  byId("weights").hidden = !entries.length;
  weightFields.replaceChildren(...entries.map(([key, value]) => {
    const [label, min, max] = parameters[key];
    const field = element("label", label);
    const input = element("input");
    Object.assign(input, { type: "number", name: key, min, max, step: 1, value, required: true });
    field.append(input);
    return field;
  }));
}

function configurePageControl(select, container, count) {
  const options = [];
  for (let start = 0; start < count; start += pageSize) {
    options.push(new Option(String(start) + "–" + Math.min(start + pageSize - 1, count - 1), start));
  }
  select.replaceChildren(...options);
  container.hidden = options.length <= 1;
}

function inspectCell(values, state) {
  const [i, j] = selected;
  const value = values[i][j];
  let explanation = "Cell (" + i + ", " + j + ") has value " + number(value) + ".";
  if (!Number.isFinite(value)) {
    explanation += method.value === "band" ? " This cell is outside the band." : " This state is unreachable.";
  } else if (method.value === "blocks") {
    explanation += " This is the length of the common contiguous suffix at these prefixes.";
  } else {
    const move = state === "combined" ? result.moves[i][j] : result.stateMoves[state][i][j];
    if (move) {
      const previous = move.state ? result.stateValues[move.state][move.i][move.j] : values[move.i][move.j];
      explanation += " " + operationLabels[move.operation] + " from (" + move.i + ", " + move.j + ")";
      if (move.state) explanation += " in state " + move.state;
      explanation += " changes the value by " + number(value - previous) + ".";
    } else if (i || j) {
      explanation += " Local alignment starts here or uses this empty-prefix boundary.";
    } else {
      explanation += " Both prefixes are empty.";
    }
  }
  byId("cell-info").textContent = explanation;
}

function renderMatrix(focusCell = false) {
  const state = stateSelect.value;
  const values = state === "combined" ? result.values : result.stateValues[state];
  const startRow = Number(rowPage.value);
  const startColumn = Number(columnPage.value);
  const endRow = Math.min(startRow + pageSize, values.length);
  const endColumn = Math.min(startColumn + pageSize, values[0].length);
  const path = new Set(result.path.filter((point) => state === "combined" || point[2] === state)
    .map(([i, j]) => i + "," + j));
  const table = element("table");
  const headers = table.createTHead().insertRow();
  headers.append(heading("A / B", "col"));
  for (let j = startColumn; j < endColumn; j++) headers.append(heading(j ? j + " · " + observed[j - 1] : "0 · ∅", "col"));

  const body = table.createTBody();
  let active;
  for (let i = startRow; i < endRow; i++) {
    const row = body.insertRow();
    row.append(heading(i ? i + " · " + reference[i - 1] : "0 · ∅", "row"));
    for (let j = startColumn; j < endColumn; j++) {
      const cell = row.insertCell();
      const value = number(values[i][j]);
      const button = element("button", value);
      button.type = "button";
      button.dataset.i = i;
      button.dataset.j = j;
      const current = i === selected[0] && j === selected[1];
      const onPath = pathToggle.checked && path.has(i + "," + j);
      button.tabIndex = current ? 0 : -1;
      button.setAttribute("aria-pressed", String(current));
      button.setAttribute("aria-label", "Row " + i + ", column " + j + ", value " + value + (onPath ? ", highlighted" : ""));
      cell.classList.toggle("on-path", onPath);
      cell.classList.toggle("unreachable", !Number.isFinite(values[i][j]));
      cell.append(button);
      if (current) active = button;
    }
  }
  matrix.replaceChildren(table);
  if (focusCell) active?.focus();
  inspectCell(values, state);
}

function renderOperations() {
  const note = byId("operations-note");
  const [first, last] = [result.path[0], result.path.at(-1)];
  if (method.value === "sw" && result.operations.length) {
    note.textContent = "Selected span is A " + (first[0] + 1) + "–" + last[0] + " and B " + (first[1] + 1) + "–" + last[1] + ".";
  } else if (method.value === "blocks") {
    note.textContent = result.matched + " matched words in each sequence. Unmatched regions appear between the blocks.";
  } else if (result.score === null) {
    note.textContent = "The distance exceeds the budget. Increase the threshold to recover a path.";
  } else if (!result.operations.length) {
    note.textContent = method.value === "sw" ? "No span earns a positive score." : "Both sequences are empty.";
  } else {
    note.textContent = "Operations follow the displayed path from the start to the end of the alignment.";
  }

  operations.hidden = !result.operations.length;
  if (!result.operations.length) return;
  const table = element("table");
  table.createTHead().insertRow().append(...["Operation", "A · Reference", "B · Observed"].map((text) => heading(text, "col")));
  const body = table.createTBody();
  for (const operation of result.operations) {
    const row = body.insertRow();
    row.insertCell().textContent = operationName(operation);
    row.insertCell().textContent = reference.slice(operation.i0, operation.i1).join(" ") || "—";
    row.insertCell().textContent = observed.slice(operation.j0, operation.j1).join(" ") || "—";
  }
  operations.replaceChildren(table);
}

function updateResults() {
  reference = tokenize(referenceInput.value);
  observed = tokenize(observedInput.value);
  const error = byId("error");
  try {
    if (reference.length > tokenLimit || observed.length > tokenLimit) {
      throw new RangeError("Use at most 250 words per sequence.");
    }
    const weights = {};
    for (const field of weightFields.querySelectorAll("input")) {
      if (!field.validity.valid) {
        const [label, min, max] = parameters[field.name];
        throw new RangeError(label + " must be a whole number between " + min + " and " + max + ".");
      }
      weights[field.name] = field.valueAsNumber;
    }
    result = solve(method.value, reference, observed, weights);
    savedWeights[method.value] = weights;
  } catch (issue) {
    if (!(issue instanceof RangeError)) throw issue;
    error.textContent = issue.message;
    error.hidden = false;
    results.hidden = true;
    return;
  }
  error.hidden = true;
  results.hidden = false;
  const [id, score] = [method.value, result.score];
  let scoreLabel;
  if (score === null) scoreLabel = "Distance greater than " + savedWeights[id].k;
  else if (id === "blocks") scoreLabel = "Similarity " + percent.format(score);
  else if (id === "lcs") scoreLabel = "Subsequence length " + score;
  else if (["nw", "sw", "gotoh"].includes(id)) scoreLabel = "Score " + number(score);
  else scoreLabel = "Edit cost " + number(score);
  byId("score").textContent = scoreLabel;
  byId("path-label").textContent = id === "blocks" ? "Highlight matching blocks" : "Highlight traceback";
  configurePageControl(rowPage, byId("row-control"), reference.length + 1);
  configurePageControl(columnPage, byId("column-control"), observed.length + 1);
  selected = [0, 0];
  renderMatrix();
  renderOperations();
}

function changeMethod() {
  const [, anchor, objective] = methods[method.value];
  byId("formula").href = "#" + anchor;
  byId("objective").textContent = objective;
  byId("state-control").hidden = method.value !== "gotoh";
  stateSelect.value = "combined";
  renderWeights();
  updateResults();
}

function selectCell(i, j) {
  selected = [i, j];
  rowPage.value = Math.floor(i / pageSize) * pageSize;
  columnPage.value = Math.floor(j / pageSize) * pageSize;
  renderMatrix(true);
}

method.replaceChildren(...Object.entries(methods).map(([id, [label]]) => new Option(label, id)));
example.replaceChildren(new Option("Choose a reading pair", ""), ...Object.entries(examples).map(([id, [label]]) => new Option(label, id)));
example.value = "insertion";
example.addEventListener("change", () => {
  if (!example.value) return;
  const [, a, b, nextMethod] = examples[example.value];
  referenceInput.value = a;
  observedInput.value = b;
  method.value = nextMethod;
  changeMethod();
});
method.addEventListener("change", changeMethod);
for (const input of [referenceInput, observedInput]) {
  input.addEventListener("input", () => {
    example.value = "";
    updateResults();
  });
}
weightFields.addEventListener("input", updateResults);
byId("reset").addEventListener("click", () => {
  savedWeights[method.value] = { ...defaults[method.value] };
  renderWeights();
  updateResults();
});
for (const control of [rowPage, columnPage]) {
  control.addEventListener("change", () => {
    selected = [Number(rowPage.value), Number(columnPage.value)];
    renderMatrix();
  });
}
for (const control of [pathToggle, stateSelect]) control.addEventListener("change", () => renderMatrix());
matrix.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-i]");
  if (button) selectCell(Number(button.dataset.i), Number(button.dataset.j));
});
matrix.addEventListener("keydown", (event) => {
  const movements = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
  const move = movements[event.key];
  if (!move || !event.target.matches("button[data-i]")) return;
  event.preventDefault();
  const [i, j] = selected;
  selectCell(Math.min(reference.length, Math.max(0, i + move[0])), Math.min(observed.length, Math.max(0, j + move[1])));
});
changeMethod();
workbench.hidden = false;
