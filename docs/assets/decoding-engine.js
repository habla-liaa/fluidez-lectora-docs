// The lab has a word-token alphabet. Index 0 is the acoustic blank.
// The same column in the bigram table represents the end of the utterance.
export const labels = ["blank", "la", "luna", "cuna"];
export const bigrams = [
  [0.05, 0.85, 0.06, 0.04], // start
  [0.08, 0.02, 0.78, 0.12], // after la
  [0.90, 0.06, 0.02, 0.02], // after luna
  [0.90, 0.06, 0.02, 0.02], // after cuna
];

export const examples = {
  ambiguity: {
    title: "An ambiguous final word",
    rows: [[6, 92, 1, 1], [86, 10, 2, 2], [8, 2, 42, 48], [11, 2, 39, 48], [92, 2, 3, 3]],
    question: "Start with acoustic evidence alone, then raise the LM weight to 0.5. Which final word changes rank?",
  },
  paths: {
    title: "Two frames, one word",
    rows: [[60, 40, 0, 0], [60, 40, 0, 0]],
    question: "Both frames favour blank. Compare the greedy transcript with the first hypothesis, then reduce the beam width to one.",
  },
  repetition: {
    title: "A repeated article",
    rows: [[3, 97, 0, 0], [91, 9, 0, 0], [22, 78, 0, 0], [3, 2, 95, 0]],
    question: "Inspect the trellis for “la la luna”. Which frame separates the two articles? Raise the LM weight and watch the repetition change rank.",
  },
};

export function greedy(rows) {
  const path = rows.map(row => row.indexOf(Math.max(...row)));
  const words = path.filter((token, i) => token !== 0 && token !== path[i - 1]);
  return {path: path.map(token => labels[token]), text: words.map(token => labels[token]).join(" ")};
}

// Add acoustic mass only. All paths into one prefix share its language score.
export function decode(rows, {width, alpha, beta}) {
  let beam = [{text: "", last: 0, count: 0, lm: 0, blank: 1, emitting: 0}];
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
          text: prefix.text ? prefix.text + " " + labels[token] : labels[token],
          last: token,
          count: prefix.count + 1,
          lm: prefix.lm + Math.log(bigrams[prefix.last][token]),
        }, "emitting", extension);
      }
    }
    const candidates = Array.from(merged.values());
    for (const prefix of candidates) {
      prefix.acoustic = Math.log(prefix.blank + prefix.emitting);
      const endScore = t === rows.length - 1 ? Math.log(bigrams[prefix.last][0]) : 0;
      prefix.weightedLM = alpha * (prefix.lm + endScore);
      prefix.bonus = beta * prefix.count;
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
  if (text) {
    for (const word of text.split(" ")) states.push(labels.indexOf(word), 0);
  }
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
