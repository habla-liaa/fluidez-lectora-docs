// Index zero is the non-emitting CTC blank. Space is an ordinary character.
export const labels = ["blank", " ", "a", "c", "l", "n", "u"];
export const wordClasses = ["End", "la", "luna", "cuna", "Other"];
export const bigrams = [
  [0.04, 0.85, 0.06, 0.04, 0.01], // start
  [0.07, 0.02, 0.78, 0.12, 0.01], // la
  [0.89, 0.06, 0.02, 0.02, 0.01], // luna
  [0.89, 0.06, 0.02, 0.02, 0.01], // cuna
  [0.70, 0.10, 0.05, 0.05, 0.10], // other word
];

// A compact way to specify illustrative frames. Unlisted labels have zero mass.
function frame(percentages) {
  return labels.map(label => percentages[label] ?? 0);
}

export const examples = {
  ambiguity: {
    title: "One letter changes the word",
    rows: [
      {l: 98, blank: 2}, {a: 98, blank: 2}, {" ": 99, blank: 1},
      {l: 42, c: 56, blank: 2}, {u: 98, blank: 2}, {n: 98, blank: 2}, {a: 98, blank: 2},
    ].map(frame),
    question: "Frame 4 favours c over l. Raise the LM weight to 0.5 and compare la cuna with la luna.",
  },
  paths: {
    title: "Two frames, one letter",
    rows: [frame({blank: 60, a: 40}), frame({blank: 60, a: 40})],
    question: "Both frames favour blank. Compare the greedy transcript with the first hypothesis, then reduce the beam width to one.",
  },
  repetition: {
    title: "A double l in llana",
    rows: [
      {l: 100}, {blank: 75, l: 25}, {l: 100}, {a: 100}, {n: 100}, {a: 100},
    ].map(frame),
    question: "Inspect frame 2. Compare the trellises for llana and lana to see where a second l becomes possible.",
  },
};

// The LM reads completed words. Scoring the short prefix from scratch makes
// this independent of how many acoustic paths merged into the prefix.
function languageScore(text, final) {
  const words = text.split(" ");
  if (!final) words.pop();
  let history = 0;
  let lm = 0;
  let count = 0;
  for (const word of words) {
    if (!word) continue;
    const index = wordClasses.indexOf(word);
    const next = index < 0 ? wordClasses.length - 1 : index;
    lm += Math.log(bigrams[history][next]);
    history = next;
    count++;
  }
  if (final) lm += Math.log(bigrams[history][0]);
  return {lm, count};
}

export function greedy(rows) {
  const path = rows.map(row => row.indexOf(Math.max(...row)));
  const characters = path.filter((token, i) => token !== 0 && token !== path[i - 1]);
  return {path: path.map(token => labels[token]), text: characters.map(token => labels[token]).join("")};
}

// Add acoustic mass only. All paths into one prefix share its language score.
export function decode(rows, {width, alpha, beta}) {
  let beam = [{text: "", last: 0, blank: 1, emitting: 0}];
  const frames = [];
  for (const [t, row] of rows.entries()) {
    const merged = new Map();
    function add(prefix, ending, mass) {
      if (mass === 0) return;
      if (!merged.has(prefix.text)) merged.set(prefix.text, {...prefix, blank: 0, emitting: 0});
      merged.get(prefix.text)[ending] += mass;
    }
    for (const prefix of beam) {
      const total = prefix.blank + prefix.emitting;
      add(prefix, "blank", total * row[0]);
      for (let token = 1; token < row.length; token++) {
        const repeats = token === prefix.last;
        if (repeats) add(prefix, "emitting", prefix.emitting * row[token]);
        const extension = (repeats ? prefix.blank : total) * row[token];
        if (extension === 0) continue;
        add({
          text: prefix.text + labels[token],
          last: token,
        }, "emitting", extension);
      }
    }
    const candidates = Array.from(merged.values());
    for (const prefix of candidates) {
      prefix.acoustic = Math.log(prefix.blank + prefix.emitting);
      const {lm, count} = languageScore(prefix.text, t === rows.length - 1);
      prefix.weightedLM = alpha * lm;
      prefix.bonus = beta * count;
      prefix.score = prefix.acoustic + prefix.weightedLM + prefix.bonus;
    }
    candidates.sort((a, b) => b.score - a.score || a.text.localeCompare(b.text, "en"));
    beam = candidates.slice(0, width);
    frames.push({candidates, beam});
  }
  return frames;
}

// Exact forward probability for a fixed transcript, independent of the search.
export function trellis(rows, text) {
  const states = [0];
  for (const character of text) states.push(labels.indexOf(character), 0);
  const initial = states.map((_, s) => Number(s === 0));
  const columns = [initial];
  for (const row of rows) {
    const previous = columns.at(-1);
    columns.push(states.map((token, s) => {
      let incoming = previous[s];
      if (s >= 1) incoming += previous[s - 1];
      if (s >= 2 && token !== 0 && token !== states[s - 2]) incoming += previous[s - 2];
      return incoming * row[token];
    }));
  }
  const last = columns.at(-1);
  return {states, columns, total: last.at(-1) + (last.at(-2) ?? 0)};
}
