const START = "<s>";
const END = "</s>";

export function tokenize(sentence) {
  return sentence.normalize("NFC").toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu) ?? [];
}

// Each history owns one distribution. Lookup and ARPA serialization both
// read these same probabilities and backoff weights.
export function lookup(model, history, word, trace) {
  for (let size = Math.min(history.length, model.order - 1), weight = 1; size >= 0; size--) {
    const key = history.slice(history.length - size).join(" ");
    const group = model.groups.get(key);
    const entry = group?.entries.get(word);
    if (entry) {
      trace?.push({gram: [key, word].filter(Boolean).join(" "), factor: entry.p, type: "match"});
      return weight * entry.p;
    }
    if (!size) {
      trace?.push({gram: word, factor: 0, type: "outside vocabulary"});
      return 0;
    }
    const factor = group?.backoff ?? 1;
    trace?.push({gram: key, factor, type: "back off"});
    weight *= factor;
  }
}

export function buildModel(corpus, order) {
  const groups = new Map();
  let sentences = 0;
  let tokens = 0;
  for (const line of corpus.split(/\r?\n/)) {
    const words = tokenize(line);
    if (!words.length) continue;
    sentences++;
    tokens += words.length;
    const sequence = [START, ...words, END];
    for (let i = 1; i < sequence.length; i++) {
      for (let size = 0; size <= Math.min(order - 1, i); size++) {
        const h = sequence.slice(i - size, i).join(" ");
        if (!groups.has(h)) groups.set(h, {size, total: 0, entries: new Map()});
        const group = groups.get(h);
        group.total++;
        const word = sequence[i];
        if (!group.entries.has(word)) group.entries.set(word, {count: 0});
        group.entries.get(word).count++;
      }
    }
  }
  if (!sentences) throw new Error("Enter at least one sentence containing a word.");
  const model = {order, groups, sentences, tokens};
  const vocabularySize = groups.get("").entries.size;
  for (let size = 0; size < order; size++) {
    for (const [history, group] of groups) {
      if (group.size !== size) continue;
      const discount = size && group.entries.size < vocabularySize ? 0.5 : 0;
      const suffix = history.split(" ").slice(1);
      let seenLowerMass = 0;
      for (const [word, entry] of group.entries) {
        entry.p = (entry.count - discount) / group.total;
        if (discount) seenLowerMass += lookup(model, suffix, word);
      }
      group.backoff = discount ? (discount * group.entries.size / group.total) / (1 - seenLowerMass) : 1;
    }
  }
  return model;
}

export function arpa(model) {
  const sections = Array.from({length: model.order}, () => []);
  function append(size, gram, logP) {
    const weight = model.groups.get(gram)?.backoff;
    const fields = [logP.toFixed(7), gram];
    if (size < model.order && weight !== undefined) fields.push(Math.log10(weight).toFixed(7));
    sections[size - 1].push(fields.join("\t"));
  }
  append(1, START, -99); // Conventional log-zero placeholder for the context-only start marker.
  for (const [history, group] of model.groups) {
    for (const [word, entry] of group.entries) {
      append(group.size + 1, history ? history + " " + word : word, Math.log10(entry.p));
    }
  }
  const lines = ["\\data\\", ...sections.map((rows, i) => `ngram ${i + 1}=${rows.length}`)];
  sections.forEach((rows, i) => {
    lines.push("", `\\${i + 1}-grams:`);
    for (const row of rows) lines.push(row);
  });
  return [...lines, "", "\\end\\", ""].join("\n");
}

export function scoreSequence(model, sentence) {
  const words = tokenize(sentence);
  const history = [START];
  let logTotal = 0;
  return [...words, END].map(word => {
    const trace = [];
    const context = history.slice(Math.max(0, history.length - model.order + 1));
    const p = lookup(model, context, word, trace);
    logTotal += Math.log10(p);
    history.push(word);
    return {word, context, trace, p, logTotal};
  });
}
