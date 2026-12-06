// Rows consume tokens from A (reference). Columns consume tokens from B (observed).
export const defaults = {
  lev: { sub: 1, del: 1, ins: 1 },
  osa: { sub: 1, del: 1, ins: 1, trans: 1 },
  dl: { sub: 1, del: 1, ins: 1, trans: 1 },
  nw: { match: 2, mismatch: -1, gap: -1 },
  sw: { match: 2, mismatch: -1, gap: -1 },
  lcs: {},
  blocks: {},
  gotoh: { match: 2, mismatch: -2, open: -3, extend: -1 },
  band: { k: 2 },
};

export function tokenize(text) {
  return text.normalize("NFC").trim().split(/\s+/u).filter(Boolean);
}

function grid(m, n, value) {
  return Array.from({ length: m + 1 }, () => Array(n + 1).fill(value));
}

function best(choices, maximize) {
  return choices.reduce((first, next) => {
    const improves = maximize ? next.value > first.value : next.value < first.value;
    return improves ? next : first;
  });
}

function step(value, i, j, operation, state) {
  return { value, i, j, operation, state };
}

function traceback(getMove, i, j, state) {
  const path = [[i, j, state]];
  const operations = [];
  let move = getMove(i, j, state);
  while (move) {
    operations.push({ i0: move.i, j0: move.j, i1: i, j1: j, type: move.operation, state });
    ({ i, j, state } = move);
    path.push([i, j, state]);
    move = getMove(i, j, state);
  }
  return { path: path.reverse(), operations: operations.reverse() };
}

export function solve(method, reference, observed, weights = {}) {
  const w = { ...defaults[method], ...weights };
  if (method === "blocks") return matchingBlocks(reference, observed);
  if (method === "gotoh") return affineAlignment(reference, observed, w);
  if (method === "dl" && 2 * w.trans < w.ins + w.del) {
    throw new RangeError("Damerau–Levenshtein requires twice the swap cost to be at least insertion plus deletion.");
  }

  const m = reference.length;
  const n = observed.length;
  const scoring = method === "nw" || method === "sw";
  const local = method === "sw";
  const subsequence = method === "lcs";
  const banded = method === "band";
  const maximize = scoring || subsequence;
  const { sub = 1, ins = 1, del = 1, trans = 1 } = w;

  const values = grid(m, n, Infinity);
  const moves = grid(m, n, null);
  values[0][0] = 0;
  for (let i = 1; i <= m && (!banded || i <= w.k); i++) {
    values[i][0] = local || subsequence ? 0 : i * (scoring ? w.gap : del);
    if (!local) moves[i][0] = step(values[i][0], i - 1, 0, "del");
  }
  for (let j = 1; j <= n && (!banded || j <= w.k); j++) {
    values[0][j] = local || subsequence ? 0 : j * (scoring ? w.gap : ins);
    if (!local) moves[0][j] = step(values[0][j], 0, j - 1, "ins");
  }

  const lastReference = new Map();
  let end = local ? [0, 0] : [m, n];
  for (let i = 1; i <= m; i++) {
    let lastObserved = 0;
    const startColumn = banded ? Math.max(1, i - w.k) : 1;
    const endColumn = banded ? Math.min(n, i + w.k) : n;
    for (let j = startColumn; j <= endColumn; j++) {
      const equal = reference[i - 1] === observed[j - 1];
      const pairScore = scoring ? (equal ? w.match : w.mismatch) : (equal ? 0 : sub);
      const diagonal = step(values[i - 1][j - 1] + (subsequence ? 1 : pairScore), i - 1, j - 1, equal ? "eq" : "sub");
      const up = step(values[i - 1][j] + (subsequence ? 0 : scoring ? w.gap : del), i - 1, j, "del");
      const left = step(values[i][j - 1] + (subsequence ? 0 : scoring ? w.gap : ins), i, j - 1, "ins");
      const choices = subsequence ? (equal ? [diagonal] : [up, left]) : [diagonal, up, left];

      if (method === "osa" && i >= 2 && j >= 2 &&
          reference[i - 1] === observed[j - 2] && reference[i - 2] === observed[j - 1]) {
        choices.push(step(values[i - 2][j - 2] + trans, i - 2, j - 2, "trans"));
      }
      if (method === "dl") {
        const p = lastReference.get(observed[j - 1]);
        const q = lastObserved;
        if (p && q) {
          const swap = values[p - 1][q - 1] + (i - p - 1) * del + trans + (j - q - 1) * ins;
          choices.push(step(swap, p - 1, q - 1, "trans"));
        }
        if (equal) lastObserved = j;
      }

      const chosen = best(choices, maximize);
      if (local && chosen.value <= 0) {
        values[i][j] = 0;
      } else {
        values[i][j] = chosen.value;
        moves[i][j] = chosen;
      }
      if (local && values[i][j] > values[end[0]][end[1]]) end = [i, j];
    }
    if (method === "dl") lastReference.set(reference[i - 1], i);
  }

  const score = values[end[0]][end[1]];
  if (banded && score > w.k) {
    return { values, moves, score: null, path: [], operations: [] };
  }
  return { values, moves, score, ...traceback((i, j) => moves[i][j], ...end) };
}

function affineAlignment(reference, observed, w) {
  const [m, n] = [reference.length, observed.length];
  const states = ["M", "X", "Y"];
  const stateValues = Object.fromEntries(states.map((state) => [state, grid(m, n, -Infinity)]));
  const stateMoves = Object.fromEntries(states.map((state) => [state, grid(m, n, null)]));
  const values = grid(m, n, -Infinity);
  const winners = grid(m, n, null);
  const moves = grid(m, n, null);
  stateValues.M[0][0] = values[0][0] = 0;
  winners[0][0] = "M";

  function fill(state, i, j, fromI, fromJ, operation, score) {
    const choices = states.map((previous) => {
      const points = score ?? (previous === state ? w.extend : w.open);
      return step(stateValues[previous][fromI][fromJ] + points, fromI, fromJ, operation, previous);
    });
    const chosen = best(choices, true);
    stateValues[state][i][j] = chosen.value;
    if (Number.isFinite(chosen.value)) stateMoves[state][i][j] = chosen;
  }

  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i === 0 && j === 0) continue;
      if (i && j) {
        const equal = reference[i - 1] === observed[j - 1];
        fill("M", i, j, i - 1, j - 1, equal ? "eq" : "sub", equal ? w.match : w.mismatch);
      }
      if (i) fill("X", i, j, i - 1, j, "del");
      if (j) fill("Y", i, j, i, j - 1, "ins");
      const winner = best(states.map((state) => ({ value: stateValues[state][i][j], state })), true);
      values[i][j] = winner.value;
      winners[i][j] = winner.state;
      moves[i][j] = stateMoves[winner.state][i][j];
    }
  }

  const trace = traceback((i, j, state) => stateMoves[state][i][j], m, n, winners[m][n]);
  return { values, moves, stateValues, stateMoves, winners, score: values[m][n], ...trace };
}

// The matrix gives the length of the common contiguous suffix at each prefix pair.
function matchingBlocks(reference, observed) {
  const [m, n] = [reference.length, observed.length];
  const values = grid(m, n, 0);
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (reference[i - 1] === observed[j - 1]) values[i][j] = values[i - 1][j - 1] + 1;
    }
  }

  const blocks = [];
  function findBlocks(startA, endA, startB, endB) {
    let [a, b, length] = [startA, startB, 0];
    for (let i = startA + 1; i <= endA; i++) {
      for (let j = startB + 1; j <= endB; j++) {
        const candidate = Math.min(values[i][j], i - startA, j - startB);
        if (candidate > length) [a, b, length] = [i - candidate, j - candidate, candidate];
      }
    }
    if (length === 0) return;
    findBlocks(startA, a, startB, b);
    blocks.push([a, b, length]);
    findBlocks(a + length, endA, b + length, endB);
  }
  findBlocks(0, m, 0, n);

  const operations = [];
  const path = [];
  let [i, j, matched] = [0, 0, 0];
  for (const [a, b, length] of [...blocks, [m, n, 0]]) {
    if (a > i || b > j) {
      const type = a > i && b > j ? "replace" : a > i ? "del" : "ins";
      operations.push({ i0: i, j0: j, i1: a, j1: b, type });
    }
    for (let k = 0; k < length; k++) {
      operations.push({ i0: a + k, j0: b + k, i1: a + k + 1, j1: b + k + 1, type: "eq" });
      path.push([a + k + 1, b + k + 1]);
    }
    matched += length;
    [i, j] = [a + length, b + length];
  }
  const score = m + n ? (2 * matched) / (m + n) : 1;
  return { values, matched, score, operations, path };
}
