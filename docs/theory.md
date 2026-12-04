# Theory: a minimal generative model of reading, scoring and recognition

Status: v0.8, matching `src/rfm` v0.8.0.
- v0.2 added the manual transcription (TH-003) and the project metrics (TH-007).
- v0.3 computes every measure with these metrics on the true alignment (ADR-0005).
- v0.4 adds the global controls and their formulas (TH-002), stops annotating unspoken words (TH-003), and adds ASR mispronunciation normalisation $p_N$ (TH-004, ADR-0006). The ASR defaults are the even point of the ASR global slider: $p_S = p_D = \lambda_I = p_N = 0.05$.
- v0.5 separates the human annotator into two layers (TH-003, ADR-0007): the manual transcription MT (verbatim) and the manual correction MC (C/I per word attempt). The metrics take the human's C/I from MC (TH-007); the `w#` token is gone. v0.5.1: MC labels unspoken words NS (not spoken).
- v0.6: $L_{pipeline}$ is the last passage word the ASR transcribed, not the last it got right (ADR-0008).
- v0.7: optional timed probe (`timed-probe-censoring`, ADR-0009): the reading stops at a time limit, e.g. a one-minute word reading test (TH-002).
- v0.8: the metrics follow the specification v2 (ADR-0010): labels only within the reference reading span, one CM label per annotated word, CD/DE wherever the reference differs from the passage (TH-007).
- Claims marked **[A]** are analytical results under the stated assumptions.
- Claims marked **[S]** are checked by Monte-Carlo tests in `tests/`. **[D]** marks definitions from the metrics specification.
- All numeric constants are uncalibrated defaults chosen to make the stages visible. They are not empirical estimates (see "Calibration status" at the end).

Concept notations from the [SKOS vocabulary](knowledge/vocabulary.ttl) are given in `code` style.

## TH-000 Overview

A `reference-text` of N words is read by a child, producing an `utterance` U. Two observers label U independently given U:

```
            ┌── human annotator ──→ manual transcription MT ──→ manual correction MC = H (C/I)
text T ──→ reader model ──→ utterance U
            └── ASR channel model ─→ hypothesis A (= AT)
true alignment of (T, spoken tokens, MT, MC, AT) ──→ project metrics (TH-007)
```

$$P(U, H, A \mid T) = P(U \mid T, \theta, \pi)\; P(H \mid U, T, \sigma_p, \sigma_f, \varepsilon)\; P(A \mid U, p_S, p_D, \lambda_I).$$

**Conditional independence assumption.** H and A are independent given U.
- This is the simplest choice. It deliberately excludes `correlated-label-error`, which is on hold (ADR-0003).
- Consequence **[A]**: any dependence between human and ASR errors in this model comes only through the shared utterance.

**Parameters exposed per model:**
- Reader: 2 per child.
- Annotator: 3 per rater.
- ASR: 3 per system.

Everything else is a documented constant.

## TH-001 Reference text

- **Words:** $T = (w_1,\dots,w_N)$ with abstract identities `w1`, `w2`, …. Default: all distinct.
- **Word properties:**
  - length $L_i$ (graphemes; default $L_i = 5$ for every word);
  - difficulty $b_i$ (default $b_i = 0$ for every word).
- **Equal difficulty:** in v0.1 all words are equally difficult. Grapheme-to-phoneme rules, language-dependent difficulty and sentence context are out of scope (P04).

## TH-002 Reader model $P(U \mid T, \theta, \pi)$

**Child parameters (sliders):**

| Symbol | Name | Range | Meaning |
|---|---|---|---|
| θ | `skill` | [−4, 5] | Decoding skill / automaticity on a logit scale (`latent-reading-accuracy`, `decoding-skill`) |
| π | `pace` | [−4, 6] | Tempo the child attempts, on the same scale (`latent-reading-speed`) |

**Derived per word:**
- Effective skill: $\eta_i = \theta - b_i$.
- Rushing: $r_i = \max(0,\ \pi - \eta_i)$, i.e. how much the attempted tempo exceeds what skill supports.
- Logistic function: $\sigma(x) = 1/(1+e^{-x})$; $s$ is a common slope.

**Word-level cascade.** Each word goes through a sequence of conditional decisions (a continuation-ratio model). The ordered thresholds $c_A < c_C < c_S$ produce the developmental cascade as θ grows.

1. **Sound production.** Attempt $A_i \sim \text{Bern}(\alpha_i)$, with $\alpha_i = \sigma(s(\eta_i - c_A))$. If $A_i = 0$, the outcome is a `non-response`: the child is stuck for $T_{NR}$ seconds, then moves on.
2. **Skipping from rushing.** Given an attempt, $K_i \sim \text{Bern}(\kappa_i)$, with $\kappa_i = \sigma(g_K r_i - c_K)$. If $K_i = 1$, the outcome is an `omission-miscue` (no sound, no time).
3. **Accurate decoding.** Given attempted and not skipped, $C_i \sim \text{Bern}(\rho_i)$, with $\rho_i = \sigma(s(\eta_i - c_C) - g_C r_i)$. Rushing lowers accuracy.
4. **Error branch** ($C_i = 0$):
   - *Self-repair:* with probability $\phi_i = \sigma(s(\eta_i - c_R))$, the child produces the wrong form as a `false-start` fragment and then the correct word (`self-correction`).
   - *Otherwise, the error stands:*
     - with probability ψ, a `substitution-miscue` (another word; identity changes);
     - otherwise a `mispronunciation` with $k_i = 1 + \text{Binom}(L_i - 1, \nu)$ phoneme deviations (identity kept).
5. **Serial decoding.** Every produced word has $B_i \sim \text{Binom}(L_i - 1, \beta_i)$ internal breaks, with $\beta_i = \sigma(s(c_S - \eta_i))$. This gives `sounding-out`:
   - $\beta \to 1$: letter-by-letter reading;
   - intermediate β: chunk (syllable-like) reading;
   - $\beta \to 0$: whole-word reading.

**Outcome classes** (mutually exclusive), with marginal probabilities **[A]**:

| Class | Probability |
|---|---|
| non-response (NR) | $1-\alpha$ |
| omission (OM) | $\alpha\kappa$ |
| correct (C) | $\alpha(1-\kappa)\rho$ |
| repaired, i.e. false start then correct (R) | $\alpha(1-\kappa)(1-\rho)\phi$ |
| substitution (SUB) | $\alpha(1-\kappa)(1-\rho)(1-\phi)\psi$ |
| mispronunciation (MIS) | $\alpha(1-\kappa)(1-\rho)(1-\phi)(1-\psi)$ |

These sum to 1. The *identity-correct* probability (the final production equals the target) is $q_i = \alpha(1-\kappa)\big(\rho + (1-\rho)\phi\big)$.

**Timing.** All durations are in seconds.
- Each noisy duration is multiplied by a mean-one log-normal factor $\Lambda = \exp(\sigma_{LN} Z - \sigma_{LN}^2/2)$, $Z \sim N(0,1)$.
- Pace scales tempo through $v = e^{-\omega\pi}$.

| Component | Duration |
|---|---|
| Pre-word gap | $G_i = g_0\, v\, e^{h \max(0,\ c_C - \eta_i)}\, \Lambda$ |
| Articulation | $L_i\, \delta_0\, v\, \Lambda$ |
| Each internal break | $\mu_B\, v\, \Lambda$ |
| False-start fragment | $\lceil L_i/2 \rceil\, \delta_0\, v\, \Lambda$ plus one break pause |
| Non-response | $G_i + T_{NR}$ |
| Omission | 0 |

The total reading time $D$ is the sum over words.

**Timed probe** (`timed-probe-censoring`, ADR-0009). With a time limit $T$ (`time_limit_s`, e.g. 60 s for a one-minute test) word $i$ is reached iff it ends within the limit, $\sum_{j \le i} (G_j + \text{duration}_j) \le T$.
- The word in progress at $T$ and every later word are *not reached* (`not_reached`): no sound, no MT token, MC label NS, no ASR token.
- Words are sampled in order and the sampling stops at the first unreached word, so the reached words are exactly those of the untimed reading with the same seed (INV-16).
- The reading time is $D = T$ if the reading was cut and the sum over words otherwise (a child who finishes early is timed to the last word). WCPM is then the number of correct words in the minute when $T = 60$.
- With no limit ($T = \infty$, the default) the whole text is read, as before.

**The cascade as a path through (θ, π).** These presets are in `rfm.reader.STAGES`. Probabilities are per word with L = 5 and b = 0, computed with `rfm.word_probs`. WCPM values are means over 30 simulated 60-word sessions (seeds 0–29) **[S]**, illustrative only.

| Stage | θ | π | Key probabilities | Outcome mix | True WCPM |
|---|---|---|---|---|---|
| S0 non-reader | −4 | −4 | α = 0.10 | 90% non-response | 0 |
| S1 slow decoder | 1 | −2 | ρ = 0.82, β = 0.82 | 80% correct, letter-by-letter, slow | 22 |
| S2 hurried decoder | 1 | 2 | ρ = 0.50, φ = 0.68 | 31% false starts then correct, 14% unrepaired errors, 8% skips | 33 |
| S3 rusher | 2.5 | 4.5 | κ = 0.27, β = 0.32 | 27% skips, fast | 87 |
| S4 fluent | 4 | 4 | ρ = 1.00, β = 0.05 | 98% correct, whole-word | 142 |

**Constants** (`ReaderConstants`, uncalibrated):

| Group | Values |
|---|---|
| Slope and thresholds | $s = 1.5$, $c_A = -2.5$, $c_C = 0$, $c_S = 2$, $c_R = 0.5$ |
| Rushing | $g_C = 1.5$, $g_K = 1.5$, $c_K = 4$ |
| Error branch | $\psi = 0.3$, $\nu = 0.25$ |
| Timing (s) | $\delta_0 = 0.09$, $\omega = 0.15$, $\mu_B = 0.35$, $g_0 = 0.25$, $h = 0.6$, $\sigma_{LN} = 0.3$, $T_{NR} = 3$ |

### Global and individual controls

The UI shows **both** a global slider and the individual sliders it sets (`rfm.params.GLOBAL_CONTROLS`, evaluated by `rfm.apply_global`).
- Moving a global slider overwrites the individual values it sets, by the formula below.
- Moving an individual slider afterwards leaves the global slider off its formula ("custom").

**Reader: development $t \in [0, 1]$** sets (θ, π). It is a piecewise-linear path through the five presets $S_0, \dots, S_4$ of the table above, $(\theta_j, \pi_j)$ for $j = 0..4$:

$$x = 4t, \quad j = \min(\lfloor x \rfloor, 3), \quad f = x - j, \quad (\theta, \pi) = (1-f)\,(\theta_j, \pi_j) + f\,(\theta_{j+1}, \pi_{j+1}).$$

- $t = 0, 0.25, 0.5, 0.75, 1$ gives S0, S1, S2, S3, S4.
- The default $t = 0.375$ gives (θ, π) = (1, 0), the individual defaults.
- Code: `rfm.reader.developmental_path(t)`.

**Annotator: severity $\sigma \in [0, 1]$** sets $\sigma_p = \sigma_f = \sigma$ (`AnnotatorParams.from_severity`). The lapse ε stays individual.

**ASR: error level $e \in [0, 0.5]$** sets the four ASR rates through weights $w = (w_S, w_D, w_I, w_N)$, which the UI can edit:

$$p_k = \operatorname{clip}_k(w_k\, e), \qquad k \in \{p_S, p_D, \lambda_I, p_N\},$$

where $\operatorname{clip}_k$ keeps the value in parameter $k$'s range.
- If $p_S + p_D > 1$, both are divided by $p_S + p_D$.
- The default weights are even, $w = (1, 1, 1, 1)$, so $p_S = p_D = \lambda_I = p_N = e$.
- The default $e = 0.05$ gives the individual defaults.
- Code: `rfm.apply_global("asr_error", e, weights)`.

## TH-003 Human annotator: manual transcription and manual correction

The human annotator has two layers (ADR-0007):
1. **Manual transcription** (`manual-transcription`, MT): writing down what was said.
2. **Manual correction** (`manual-correction`, MC): labelling every passage word: C (correct) or I (incorrect) for a word attempt, NS (not spoken) for a word the child did not say. The decision uses MT, the passage, and what MT does not record but the rater heard: internal breaks and pauses. This is $H$, the rater's policy, $P(H \mid U, T, \sigma_p, \sigma_f, \varepsilon)$.

**Manual transcription.** In this version MT is **verbatim**: exactly the spoken tokens, including false-start fragments (`wi-`), mispronunciations (`wi~k`) and substituted words. Transcription errors are a possible future extension; they would change MT without changing what was said.

**Manual correction.** The rest of this section defines the C/I decision rule for word attempts. Unspoken words are labelled NS without a decision; fragments are not words and get no label.

**Rater parameters (sliders; they act on MC only):**

| Symbol | Name | Range | Meaning |
|---|---|---|---|
| $\sigma_p$ | `pron_severity` | [0, 1] | Strictness on pronunciation deviations (`rater-severity`) |
| $\sigma_f$ | `fluency_severity` | [0, 1] | Strictness on pauses and serial decoding (`rater-severity`) |
| ε | `lapse` | [0, 0.5] | Probability of flipping a decision (`rater-consistency`) |

**Policy invariants** (every rater; `scoring-policy`): non-response, omission and substitution are always errors.

**Only the utterance is annotated.** An unspoken word (non-response, omission) has no token in MT, is labelled NS in MC and is never accepted, whatever the lapse. So the human's last word is the last word of the utterance.

**Per word, two features of the utterance:**
- Pronunciation deviation $k_i$: 0 if the final production is exact, otherwise the number of deviating phonemes.
- Disfluency count $d_i = B_i + F_i + \mathbb{1}[G_i > H]$, where $F_i$ marks a false start and $H$ is the hesitation limit (3 s).

**Tolerances:**
- $\tau_p = K_{\max}(1-\sigma_p)$
- $\tau_f = D_{\max}(1-\sigma_f)$

**Decision.** Accept iff no invariant applies and $k_i \le \tau_p$ and $d_i \le \tau_f$. The label is "correct" when accepted. For a spoken word, the decision is flipped with probability ε; an unspoken word is never flipped.

**The two extremes:**
- **Most severe** ($\sigma_p = \sigma_f = 1$): any phoneme deviation, any internal break, any false start and any hesitation over 3 s is an error. Letter-by-letter or syllable-by-syllable reading is scored wrong.
- **Most permissive** ($\sigma_p = \sigma_f = 0$, $K_{\max} = 2$, $D_{\max} = 10 > \max d$):
  - mispronunciations with up to 2 deviating phonemes are accepted (identity kept, meaning unchanged);
  - slow or interrupted decoding is ignored.

**Acceptance probability per word** **[A]**:
- Let $B \sim \text{Binom}(L-1, \beta)$, $X \sim \text{Bern}(h_p)$ with $h_p = P(G > H)$ (a log-normal tail), and $k = 1 + \text{Binom}(L-1, \nu)$.
- Then

  $$P(\text{acc}) = \alpha(1-\kappa)\Big[\rho\, P(B + X \le \tau_f) + (1-\rho)\phi\, P(B + 1 + X \le \tau_f) + (1-\rho)(1-\phi)(1-\psi)\, P(k \le \tau_p)\, P(B + X \le \tau_f)\Big].$$

- The probability of a "correct" label is $(1-\varepsilon)P(\text{acc}) + \varepsilon\,\big(\alpha(1-\kappa) - P(\text{acc})\big)$, where $\alpha(1-\kappa)$ is the probability that the word is spoken (INV-15).

**What changes between raters.** Severity is a *policy-like* criterion; lapse is *noise*. Two raters with ε = 0 who differ in severity disagree systematically, not randomly. Separating the two is the point of the model.

**The two layers together** (per passage word $i$):

| What happened | MT token (verbatim) | MC decision |
|---|---|---|
| word read correctly, within the rater's tolerances | $w_i$ | C |
| word read correctly, but disfluent beyond the tolerance (breaks, false start, long pause) | $w_i$ (after the fragment `wi-`, if any) | I |
| mispronunciation within the pronunciation tolerance | `wi~k` | C |
| mispronunciation beyond it | `wi~k` | I |
| another word | that word | I |
| nothing said (non-response, omission) | none (a gap) | NS (not spoken) |

- **Consequence [A]:** MT never changes between raters; MC carries every difference between raters (INV-10).
- **C/I in the metrics.** The metrics take the human's C/I from MC, not from comparing MT with the passage (TH-007). A disfluent but correct word therefore has MT = $w_i$ and C/I = I. NS counts as not correct ($c_m = 0$), exactly like a gap in the specification, so the metrics are unchanged; the specification's annotation $z$ stays C/I and shows I for an NS word.
- **Randomness.** MC uses one random draw per word (the lapse), so the annotator stream is the same for every parameter value. The draw is ignored for unspoken words; with ε = 0 the decisions are unchanged from v0.1. MT uses no randomness.

## TH-004 ASR channel model $P(A \mid U, p_S, p_D, \lambda_I, p_N)$

**System parameters (sliders):**

| Symbol | Name | Range | Meaning |
|---|---|---|---|
| $p_S$ | `p_sub` | [0, 1] | Per spoken token, probability of an `asr-substitution` |
| $p_D$ | `p_del` | [0, 1−p_S] | Per spoken token, probability of an `asr-deletion` |
| $\lambda_I$ | `ins_rate` | [0, 2] | Expected `asr-insertion` count per token slot |
| $p_N$ | `p_norm` | [0, 1] | Per kept mispronounced token, probability of writing the target spelling instead (`target-text-bias`; ADR-0006) |

**Spoken token stream** from U, per reference word in order:
- the false-start fragment, if any (token `wi-`);
- then the final production:
  - `wi` if correct;
  - `wi~k` if mispronounced with k deviations;
  - another word id if substituted;
  - nothing for non-response or omission.

Internal breaks do not split tokens in v0.1.

**Channel.** For each of the M spoken tokens, independently:
- keep it with probability $1 - p_S - p_D$;
- substitute it with probability $p_S$, by a uniform draw from the vocabulary $V$ minus the token;
- delete it with probability $p_D$.
- **Normalisation.** If a kept token is a mispronunciation `wi~k`, the ASR writes the target `wi` with probability $p_N$, and the token verbatim otherwise.
  - With $p_S = p_D = \lambda_I = p_N = 0$ the ASR transcribes the utterance verbatim, exactly as it was said (the perfect ASR, INV-6).
  - Larger $p_N$ is a worse ASR: it replaces more mispronunciations with the correct spelling, as a recogniser with a strong language model or a prompt with the target text would.
  - Only mispronunciations are normalised; substitutions (another word) and false-start fragments are not.
  - The normalisation draws use a fourth random stream, one draw per kept mispronounced token. So for a fixed seed, changing $p_N$ changes nothing else, and the normalised tokens at a smaller $p_N$ are a subset of those at a larger one.

Before each token and after the last, insert $\text{Poisson}(\lambda_I)$ tokens drawn uniformly from $V$. Here $V$ = the text's word types plus `n_distractors` extra ids (default 50).

**Expected counts** **[A]**: $E[|A|] = M(1-p_D) + (M+1)\lambda_I$. The expected edit rate relative to the spoken tokens is $p_S + p_D + \lambda_I (M+1)/M$. Minimum-edit alignment can find a cheaper edit path, so the *measured* WER can be lower than this.

**ASR word labels.**
- Read from the true alignment (TH-007): a passage word is "correct" for the ASR iff the ASR output for the word's own final spoken token equals the target.
- Fragments and ASR insertions occupy their own columns and never change word labels.

**Consequences under this channel** **[A]** (exact under the true alignment):
1. For an identity-correct word, $P(\text{ASR correct}) = 1 - p_S - p_D$.
2. *ASR false acceptance.*
   - A substituted spoken word (another id, in $V$) is marked correct only if a substitution produces exactly the target: probability $p_S/(|V|-1)$ (INV-13).
   - A mispronounced spoken word `wi~k` (not in $V$) is marked correct with probability $(1-p_S-p_D)\,p_N + p_S/|V|$ (INV-14). With $p_N = 0$ this is the accidental rate $p_S/|V|$.
   - An unspoken word is never marked correct.
   - $p_N$ is the only target-text bias in the model, and it acts only on mispronunciations (ADR-0006). Other forms of that bias (hallucinating unspoken target words, correcting substitutions) remain on hold (ADR-0003).
3. Insertions raise the automatic error count $E_A$ but leave the word labels unchanged. Substitutions and deletions turn correct words into errors.
   - So the error count alone does not determine the WCPM error (H-003).

## TH-005 Measures

All measures come from the project metrics of TH-007, computed on the true alignment (ADR-0005). The same metric family is applied to three (reference, candidate) comparisons:

Each side of a comparison is a **stream**: a token row of the true alignment and a C/I decision per passage word (`rfm.simulate.STREAMS`).

| Stream | Tokens | C/I decision |
|---|---|---|
| truth | spoken tokens | token = target (`true-event-label`, identity correct) |
| human | MT | MC |
| ASR | AT | token = target |

| Comparison | Reference | Candidate |
|---|---|---|
| `asr_vs_human` (standard; `Session.metrics`) | human | ASR |
| `asr_vs_truth` | truth | ASR |
| `human_vs_truth` | truth | human |

Since MT is verbatim, the human and truth streams have the same tokens. They differ only in their decisions, so `human_vs_truth` has no token errors ($E_A = 0$) and its CM measures the rater's policy.

**Word labels per passage word:**
- truth = $c_m$ of `asr_vs_truth`;
- human = $c_m$ of `asr_vs_human`, which is the MC decision (INV-10);
- ASR = $c_a$ of `asr_vs_truth`.

**WCPM** (`wcpm`) is $60 \cdot \text{count} / D$, using the same simulated duration $D$ for every stream:
- truth: count = $C_{ref}$ of `asr_vs_truth`;
- human: count = $C_{ref}$ of `asr_vs_human`;
- ASR: count = $P_{pipeline}$.

Notes:
- $D$ is the simulated reading time; with a time limit it is the limit when the reading was cut (TH-002, ADR-0009).
- Approximation **[A]** from the delta method: $E[\text{WCPM}] \approx 60\, E[\text{count}]/E[D]$.

**ASR error rate** = $E_A$(`asr_vs_truth`) / number of spoken tokens. Under the true alignment this is exactly the number of channel edits per spoken token.

**FA/FR always have a stated reference.** Against the human, a severe rater's policy creates FA for the ASR; against truth, it shows as FR of the human.

## TH-007 Project metrics and the true alignment

Source: the [metrics specification v2](metrics_page.html) (ADR-0010; v1 adopted in ADR-0004), with the project rules of ADR-0005, ADR-0007 and ADR-0008. Code: `rfm.alignment`, `rfm.metrics`, `rfm.simulate.true_alignment`.

**Alignment.** A comparison is a list of K columns $(r_k, m_k, a_k)$, with ∅ for a gap:
- $r$: the passage (RP);
- $m$: the reference transcription (MT in the standard comparison);
- $a$: the candidate transcription (AT in the standard comparison).

Each side also has a C/I decision at every passage word, $c_{m,k}$ and $c_{a,k}$ (below).

**True alignment** (`generative-alignment`; simulation). The simulator generates every token, so it builds columns of (RP, spoken, MT, MC, AT):
- one column per passage word: (target, final spoken token, MT token, MC label, ASR output for that spoken token). An unspoken word has no spoken, MT or AT token and MC label NS.
- one column per false-start fragment: (∅, `wi-`, MT fragment, ∅, ASR output for the fragment);
- one column per ASR insertion: (∅, ∅, ∅, ∅, inserted token).

A comparison takes the passage row and the two streams' token rows, and drops all-gap columns. The rows reproduce every sequence exactly (INV-10).

**Deferred.** Automatic alignment search, needed for real recordings, is deferred (TASK-023). A validated port of the specification's procedure is kept in `rfm.alignment_search`, unused by the model.

**Token equality.** Lower-casing, optionally ignoring diacritics; a gap never matches. No locale (ADR-0001).

**Decisions** (`word-annotation`). $c_{m,k}$ and $c_{a,k}$ are the reference's and the candidate's C/I at passage word $k$ (0 at insertion columns):
- **token rule** (the specification): $c_{m,k} = \mathbb 1[r_k \ne ∅ \wedge m_k = r_k]$, and likewise $c_{a,k}$ with $a_k$;
- **explicit decision** (project rule, ADR-0007): a side with a correction layer supplies its own $c$. The human uses MC: $c_{m,k} = \mathbb 1[\text{MC}_k = C]$. A word without a token can never be C.

The truth and ASR streams use the token rule; the human stream uses MC. With the token rule on both sides every definition below is exactly the specification's (parity check).

**Reading span** (`reading-span`, specification v2). The reference's reading span is the set of columns $\mathcal S = \{k : k_{first} \le k \le k_{last}\}$, where $k_{first}$ and $k_{last}$ are the first and last columns with $r_k \ne ∅$ and $m_k \ne ∅$. It is empty if there is no such column.
- It depends on RP and the reference tokens only, never on the candidate.
- Unread prefixes and suffixes are outside it; internal omissions are inside.
- For the human (MT) it runs from the first to the last spoken word. With a timed probe the unreached words are outside it.
- Columns outside $\mathcal S$ get no annotation and no CM, CA/OA/IA/SA or CD/DE label.

**Column labels** (within $\mathcal S$).
- **Annotation** (`word-annotation`): $z_k$ = C if $c_{m,k}$, I otherwise, at every passage word in $\mathcal S$. An internal reference omission is I (in MC it is NS). Insertions are not annotated. $N_C$ and $N_I$ count the C and I annotations, and $N_C + N_I = n_{ref}$ is the number of passage words in $\mathcal S$, independently of the candidate.
- **Confusion matrix** (`acceptance-confusion-matrix`): one label per annotation. A missing candidate token is a rejection, like a wrong one.

| Annotation | $c_a = 1$ | $c_a = 0$ |
|---|---|---|
| C | TA | FR |
| I | FA | TR |

So TA + FR = $N_C$ and FA + TR = $N_I$: both class denominators are fixed by the reference. FAR and FRR are defined for the same sessions across every ASR configuration.
- **Candidate against reference** (`automatic-transcription-error`): tokens only, never decisions; mutually exclusive, and they cover $\mathcal S$:
  - CA: $m_k = a_k$, including two gaps;
  - OA: $m_k \ne ∅$, $a_k = ∅$;
  - IA: $m_k = ∅$, $a_k \ne ∅$;
  - SA: both present and different.
- **Correct diagnosis / detection error** (`shared-error-agreement`): at every column of $\mathcal S$ where the reference token differs from the passage ($m_k \ne r_k$, two gaps agreeing), CD if $a_k = m_k$ (the candidate reproduces what the reference wrote, a gap included), DE otherwise. Tokens only; independent of the CM.

**Aggregates:**
- **Rates:** $\text{FAR} = \frac{FA}{FA+TR}$, $\text{FRR} = \frac{FR}{FR+TA}$, $\text{BER} = \frac{\text{FAR}+\text{FRR}}{2}$. Each is undefined when its denominator (or either rate) is undefined.
- **Coverage** = #(annotated passage words with $a_k \ne ∅$) / $n_{ref}$; internal reference omissions are included. Undefined for an empty span.
- **Counts:**
  - $E_A$ = OA + IA + SA;
  - $C_{ref} = \sum_k c_{m,k}$;
  - $P_{pipeline}$ = $\sum_k c_{a,k}$ over all columns ("matches" mode), or the number of bag-of-words matches ("bow" mode, `bag-of-words-match`), or a value supplied by a real pipeline. It is not restricted to the span: $P_{pipeline}$ = TA + FA + U, where U (`outside_matches`) counts candidate matches outside $\mathcal S$.
- **Count errors:** $AE_{CM} = |FA - FR|$, $AE_{pipeline} = |P_{pipeline} - C_{ref}|$.
- **Last-word error** (`last-word-error`):
  - $F_{ref}$ and $L_{ref}$ = the first and last passage positions with a reference token (0 for an empty span; positions, not column indices). For MT this is the last word of the utterance, since unspoken words are not annotated (TH-003);
  - $L_{pipeline}$ = the last passage position with a candidate token, $a_k \ne ∅$: the last passage word the candidate transcribed, correct or not. Candidate insertions never count (ADR-0008). In "bow" mode it is the last bag-of-words match;
  - $AE_{last} = |L_{pipeline} - L_{ref}|$.

**Identities [A]** (INV-9):
- CA + OA + IA + SA = $|\mathcal S| = k_{last} - k_{first} + 1$ (0 for an empty span).
- TA + FR = $C_{ref}$ (every correct reference word is in the span); TA + TR + FA + FR = $n_{ref}$.
- In "matches" mode, $P_{pipeline}$ = TA + FA + U, so $AE_{pipeline} = |FA - FR + U|$; it equals $AE_{CM}$ when U = 0. FA and FR can cancel in count errors.

**Consequences in this model** **[A]**:
1. *A severe rater produces FA for the ASR on disfluent but correct words.* MT is $w_i$ and MC is I, and the ASR outputs `wi` with probability $1-p_S-p_D$.
   - So `asr_vs_human` FAR grows with rater severity even with a perfect ASR; `asr_vs_truth` does not change.
2. *A permissive rater produces FR for a verbatim ASR on accepted mispronunciations.* MT is `wi~k` and MC is C, and with probability $(1-p_S-p_D)(1-p_N)$ the ASR outputs `wi~k`, which is not $w_i$. Normalisation ($p_N$) turns these into TA against the permissive human and into FA against truth.
3. *A perfect ASR has $AE_{last} = 0$.* It transcribes the last word spoken, so $L_{pipeline} = L_{ref}$ (INV-11). $AE_{last}$ moves only when the ASR deletes the final spoken words.
4. *Words the child skipped inside the reading span are I for the human (MC NS).* The ASR has no token there in the true alignment, so they are TR: they enter FAR's denominator and lower FAR. Words before the first or after the last spoken word (e.g. not reached in a timed probe) are outside the span and never counted.
5. *U = 0 in simulation.* In the true alignment the ASR has a token at a passage word only if the child spoke it, so outside the span the ASR has no passage-word token (ASR insertions are separate columns).

## TH-006 Invariants tested

| ID | Invariant | Evidence |
|---|---|---|
| INV-1 | Reader outcome probabilities sum to 1 and match Monte-Carlo frequencies | [S] |
| INV-2 | Probability of a non-response decreases and probability of a correct outcome increases with θ (π = θ) | [A] + test |
| INV-3 | Probability of an omission increases with π for fixed θ | [A] + test |
| INV-4 | Most severe rater rejects any word with a break; most permissive accepts a k ≤ 2 mispronunciation with breaks | test |
| INV-5 | Analytic acceptance probability matches Monte Carlo | [S] |
| INV-6 | ASR with $p_S = p_D = \lambda_I = p_N = 0$ returns the spoken stream exactly | test |
| INV-7 | Empirical ASR edit rates match $p_S, p_D, \lambda_I$ | [S] |
| INV-8 | Same seed gives an identical session; output is JSON-serialisable | test |
| INV-9 | Metric identities (TH-007) for every comparison: CA+OA+IA+SA = $\lvert \mathcal S\rvert$, TA+FR = $C_{ref}$, TA+TR+FA+FR = $n_{ref}$, $P_{pipeline}$ = TA+FA+U and $AE_{pipeline} = \lvert FA - FR + U\rvert$ in "matches" mode | [A] + test |
| INV-10 | The true alignment reproduces RP, spoken tokens, MT and AT; MT is verbatim (MT = spoken); the human-side annotation equals MC within the human reading span (NS → I) and is empty outside it; MC is defined exactly at word attempts; the spoken-token annotation equals identity correctness; `human_vs_truth` has $E_A = 0$ | [A] + test |
| INV-11 | Perfect ASR against truth: no FA, no FR, every column of the reading span CA, $P_{pipeline} = C_{ref}$ = number of correct words, $L_{pipeline} = L_{ref}$ = last spoken word, so $AE_{last} = 0$ (also against the human) | [A] + test |
| INV-12 | Permissive rater (lapse 0), perfect ASR: every identity-correct word is TA; an error-free reading gives MT = RP and MC all C | test |
| INV-13 | Against truth with $p_N = 0$, ASR false acceptance per misread spoken word has rate $p_S/(\lvert V\rvert-1)$ (substitution) or $p_S/\lvert V\rvert$ (mispronunciation); unspoken words are never FA | [A] + [S] |
| INV-14 | Normalisation: $p_N = 1$ with no other edits writes every `wi~k` as `wi`; changing $p_N$ leaves the utterance, MT and the edit stream unchanged and is monotone; P(ASR correct \| mispronounced) = $(1-p_S-p_D)p_N + p_S/\lvert V\rvert$ | [A] + [S] |
| INV-15 | Unspoken words have no MT token and MC label NS, at any lapse; $L_{ref}$ of `asr_vs_human` is the last word of the utterance; the labelled-correct probability with lapse matches Monte Carlo | [A] + [S] |
| INV-16 | Timed probe: every reached word ends within the limit, the unreached words are a suffix with no token and MC label NS, the reached words equal the untimed reading with the same seed, and $D = T$ when the reading was cut | test |
| — | Global controls: `apply_global` follows the stated formulas (ASR: even default weights, editable weights, clipping); their defaults reproduce the individual defaults | test |
| — | Specification parity: `rfm.metrics` equals the JavaScript of the specification v2 on its examples and on random cases, every field and every column label (`scripts/check_metrics_parity.py`, optional) | [D] |

## Calibration status

All constants in `rfm.reader.ReaderConstants`, `rfm.annotator.AnnotatorConstants` and `rfm.asr` are uncalibrated. They were chosen to make the five stages and the two annotator extremes visible. Calibrating them against norms and corpora is phase P05, which is on hold.
