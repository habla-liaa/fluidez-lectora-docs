import {arpa, buildModel, scoreSequence} from "./ngram-engine.js";

const get = id => document.getElementById(id);
let model;
const number = value => String(Number(value.toPrecision(7)));
function product(log) {
  if (log === -Infinity) return "0";
  if (log > -6) return number(10 ** log);
  const exponent = Math.floor(log);
  return number(10 ** (log - exponent)) + " × 10^" + exponent;
}

function score() {
  const steps = scoreSequence(model, get("query").value);
  const body = get("steps");
  body.replaceChildren();
  for (const [i, step] of steps.entries()) {
    const row = body.insertRow();
    const route = step.trace.map(({gram, factor, type}) => `${type} “${gram}” × ${number(factor)}`).join("\n");
    for (const value of [i + 1, step.context.join(" ") || "∅", step.word, route, number(step.p), product(step.logTotal)]) {
      row.insertCell().textContent = value;
    }
  }
  const total = steps.at(-1).logTotal;
  get("query-result").textContent = `Sentence probability ${product(total)} · log₁₀ probability ${total === -Infinity ? "−∞" : number(total)}`;
}

function build() {
  try {
    model = buildModel(get("corpus").value, Number(get("order").value));
  } catch (error) {
    get("build-status").textContent = error.message;
    get("model-results").hidden = true;
    return;
  }
  get("build-status").textContent = `Built from ${model.sentences} sentences and ${model.tokens} word tokens.`;
  get("arpa").textContent = arpa(model);
  get("model-results").hidden = false;
  score();
}

get("training").addEventListener("input", () => {
  get("build-status").textContent = "Build the model to apply your changes.";
  get("model-results").hidden = true;
});
get("training").addEventListener("submit", event => {
  event.preventDefault();
  build();
});
get("query").addEventListener("input", () => {
  get("query-result").textContent = "Score the sentence to see its predictions.";
  get("steps").replaceChildren();
});
get("query-form").addEventListener("submit", event => {
  event.preventDefault();
  score();
});
build();
