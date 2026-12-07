# A probabilistic model of oral reading

A fluency score combines a child’s performance with the way that performance is observed and scored. This chapter builds a model of those stages and uses it to explain how the same reading can yield different scores.

## From passage to observations

Consider the sentence *The small bird sings*. Suppose the child begins *bird*, stops at *bir–*, and then says the whole word. The passage specifies the target. The **utterance** includes the false start, the final word, and the time taken. A human rater may accept the repair, while an automatic speech recognizer (ASR) may retain or drop the fragment. Each observation answers a different question about that same event.

Let $T=(w_1,\ldots,w_N)$ be the passage, $U$ the utterance, $H$ the human word decisions, and $A$ the automatic transcript. Each word has a length $L_i$ in graphemes and a difficulty $b_i$. In the default simulation, word identities are distinct, $L_i=5$, and $b_i=0$. These choices make the reader’s parameters easier to study.

For fixed parameter values the model factors as

$$\begin{array}{rl}P(U,H,A\mid T)&=P(U\mid T,\theta,\pi)\\ &\quad{}\times P(H\mid U,T,\sigma_p,\sigma_f,\varepsilon)\\ &\quad{}\times P(A\mid U,p_S,p_D,\lambda_I,p_N).\end{array}$$

First sample the reading. Then generate the human decisions and the automatic transcript from that reading. The last two stages are conditionally independent given the utterance and the specified passage and parameters. They can still show correlated errors across readings because both respond to the same utterance.

## How the reader produces words

The child has a decoding skill $\theta\in[-4,5]$ and an attempted pace $\pi\in[-4,6]$. Effective skill on word $i$ is $\eta_i=\theta-b_i$. Define rushing as the amount by which attempted pace exceeds effective skill,

$$r_i=\max(0,\pi-\eta_i).$$

This separation lets a child read slowly and accurately or move quickly while skipping words. We use the logistic function $\sigma(x)=1/(1+e^{-x})$ to turn each decision tendency into a probability.

### A sequence of decisions

1. **Attempt.** The child attempts a word with probability $\alpha_i=\sigma(s(\eta_i-c_A))$. A non-response consumes time without producing a token.
2. **Skip.** Given an attempt, the child skips the word with probability $\kappa_i=\sigma(g_Kr_i-c_K)$. A skipped word takes no time in this model.
3. **Decode.** Given an attempt that goes ahead, decoding succeeds with probability $\rho_i=\sigma(s(\eta_i-c_C)-g_Cr_i)$.
4. **Repair.** After a decoding error, a repair occurs with probability $\phi_i=\sigma(s(\eta_i-c_R))$. A repair produces a false-start fragment followed by the target. Otherwise the child substitutes another word with probability $\psi$, or mispronounces the target with $k_i=1+\mathrm{Binom}(L_i-1,\nu)$ phoneme deviations.

Each step is conditional on reaching it. Multiplying along the branches gives the six mutually exclusive outcomes. The table omits the word subscript $i$ for readability.

| Outcome | Probability |
| --- | --- |
| Non-response | $1-\alpha$ |
| Omission | $\alpha\kappa$ |
| Correct on first attempt | $\alpha(1-\kappa)\rho$ |
| Repaired to the target | $\alpha(1-\kappa)(1-\rho)\phi$ |
| Substitution | $\alpha(1-\kappa)(1-\rho)(1-\phi)\psi$ |
| Mispronunciation | $\alpha(1-\kappa)(1-\rho)(1-\phi)(1-\psi)$ |

The probabilities sum to one. The final production is exact when the first attempt succeeds or a repair returns to the target. Its probability is $\alpha(1-\kappa)[\rho+(1-\rho)\phi]$. In the *bird* example, we follow the repair branch. Treating every first-attempt error as a final error would miss that branch.

### Sounding out and elapsed time

For a produced word, the number of internal breaks is $B_i\sim\mathrm{Binom}(L_i-1,\beta_i)$, with $\beta_i=\sigma(s(c_S-\eta_i))$. A large $\beta_i$ produces many breaks, resembling letter-by-letter reading. A small value favours whole-word production. The ordered thresholds $c_A<c_C<c_S$ let successful attempts become more common before internal breaks become rare.

Let $v=e^{-\omega\pi}$ be the pace multiplier. Noisy durations use independent draws of a mean-one log-normal factor $\Lambda=\exp(\sigma_{LN}Z-\sigma_{LN}^2/2)$, where $Z\sim N(0,1)$.

| Component | Duration in seconds |
| --- | --- |
| Gap before the word | $G_i=g_0v\,e^{h\max(0,c_C-\eta_i)}\Lambda$ |
| Articulation | $L_i\delta_0v\Lambda$ |
| Each internal break | $\mu_Bv\Lambda$ |
| False start | $\lceil L_i/2\rceil\delta_0v\Lambda$ plus one break pause |
| Non-response | $G_i+T_{NR}$ |
| Omission | $0$ |

Let $d_i^{\mathrm{time}}$ be the total duration contributed by position $i$. With a time limit $T_{\max}$, the simulation reaches position $i$ only if $\sum_{j\le i}d_j^{\mathrm{time}}\le T_{\max}$. The first word over the limit and later words produce no tokens. The elapsed time $D$ is the limit for a cut-off reading and the sum of word durations for a completed reading.

### Illustrative reader settings

The example means below come from 30 simulated sessions of 60 words per setting. They illustrate the model’s behaviour under different skill and pace combinations.

| Setting | $\theta$ | $\pi$ | Characteristic behaviour | Mean true WCPM |
| --- | --- | --- | --- | --- |
| Non-reader | −4 | −4 | Mostly non-responses | 0 |
| Slow decoder | 1 | −2 | Accurate attempts with many breaks | 22 |
| Hurried decoder | 1 | 2 | More repairs and other errors | 33 |
| Fast, often skipping | 2.5 | 4.5 | High pace with frequent omissions | 87 |
| Fluent | 4 | 4 | Mostly correct whole words | 142 |

The model’s developmental control interpolates linearly between these five settings. For $t\in[0,1]$, set $x=4t$, $j=\min(\lfloor x\rfloor,3)$, and $f=x-j$. Interpolate the pairs of skill and pace using $(1-f)(\theta_j,\pi_j)+f(\theta_{j+1},\pi_{j+1})$. The default $t=0.375$ gives $(1,0)$.

## How a human rater scores reading

A **manual transcription** (MT) records the tokens in the utterance. In the model it is verbatim and includes fragments and mispronunciations. **Manual correction** (MC) supplies a separate label at each passage position. The rater marks a spoken attempt C (correct) or I (incorrect), and an unspoken word NS. A false-start fragment can influence the word’s label without receiving a label of its own.

Let $k_i$ be the number of phoneme deviations in the final production, $F_i$ indicate a false start, and $H_0=3$ seconds be the hesitation threshold. The disfluency count is

$$d_i=B_i+F_i+\mathbf{1}[G_i>H_0].$$

A rater has pronunciation severity $\sigma_p\in[0,1]$ and fluency severity $\sigma_f\in[0,1]$. The tolerances are $\tau_p=K_{\max}(1-\sigma_p)$ and $\tau_f=D_{\max}(1-\sigma_f)$, with $K_{\max}=2$ and $D_{\max}=10$. The policy accepts a target-word production if both $k_i\le\tau_p$ and $d_i\le\tau_f$. A substituted word fails the policy check. A lapse flips the decision on a spoken word with probability $\varepsilon\in[0,0.5]$. An unspoken word stays NS.

In the *bird* example, the rater hears an exact final production with one false start. With no other breaks or pauses, $k_i=0$ and $d_i=1$. At maximum fluency severity a rater rejects it. A rater whose tolerance is at least one accepts it. The two raters have the same manual transcript.

### Deriving the probability of acceptance

Let $X=\mathbf{1}[G_i>H_0]$, with $P(X=1)=P(G_i>H_0)$. Write $Q_j=P(B_i+j+X\le\tau_f)$ for the chance of meeting the fluency tolerance given $j$ false starts. There are three ways to pass the policy: an exact first attempt, an exact repair, or a tolerated mispronunciation.

$$\begin{array}{rl}P_{\mathrm{policy}}&=\alpha(1-\kappa)\big[\rho Q_0+(1-\rho)\phi Q_1\\ &\quad{}+(1-\rho)(1-\phi)(1-\psi)P(k_i\le\tau_p)Q_0\big].\end{array}$$

A spoken word can arrive at C either by passing the policy and avoiding a lapse or by failing the policy and experiencing a lapse. Therefore

$$P(H_i=C)=(1-\varepsilon)P_{\mathrm{policy}}+\varepsilon\,[\alpha(1-\kappa)-P_{\mathrm{policy}}].$$

This separates systematic differences in scoring policy from occasional reversals on otherwise identical attempts.

## How speech recognition changes the transcript

The recognition channel acts on the $M$ spoken tokens. A false start is its own token. Internal pauses leave a word as one token. The channel substitutes a token with probability $p_S$, deletes it with probability $p_D$, and keeps it with probability $1-p_S-p_D$, with $p_S,p_D\ge 0$ and $p_S+p_D\le 1$. A substitution is sampled uniformly from the vocabulary $V$ excluding the original token. The vocabulary contains the passage’s word types and 50 distractor identities by default.

Before each spoken token and after the last, the channel inserts a $\mathrm{Poisson}(\lambda_I)$ number of tokens drawn uniformly from $V$, with $\lambda_I\in[0,2]$. It also normalizes a retained mispronunciation to the target spelling with probability $p_N\in[0,1]$. This is how the model represents target-text bias. A retained substitution or false-start fragment does not undergo that normalization.

### What follows from the channel

- An exact final word stays correct with probability $1-p_S-p_D$.
- A substituted word in $V$ becomes an accidental target match with probability $p_S/(\lvert V\rvert-1)$.
- A mispronunciation outside $V$ becomes a target match with probability $(1-p_S-p_D)p_N+p_S/\lvert V\rvert$.

Increasing $p_N$ can make an automatic score look more accurate at the same time that the transcript loses evidence of a miscue. With all four error parameters set to zero, ASR reproduces the utterance verbatim.

The expected output length is $E[\lvert A\rvert]=M(1-p_D)+(M+1)\lambda_I$. For $M>0$, the expected substitution, deletion, and insertion edit rate on the generating alignment is $p_S+p_D+(M+1)\lambda_I/M$. A minimum-edit alignment can find a cheaper correspondence.

## What the comparisons measure

The simulator knows where each token came from. Its **true alignment** puts a final spoken token at its source passage position. False starts and automatic insertions get separate columns. In a real recording the origin of each token must be inferred. The [interactive lab](metrics_page.html) offers estimated and manual alignments for that purpose.

| Comparison | Reference | What the comparison can expose |
| --- | --- | --- |
| Automatic vs. human | MT tokens and the rater’s MC labels | Disagreement with a human scoring policy |
| Automatic vs. simulated truth | Spoken tokens and their target matches | Edits and word decisions introduced by recognition |
| Human vs. simulated truth | Spoken tokens and their target matches | Differences introduced by the rater’s decisions |

The human and truth streams have identical tokens by construction, so their transcription error count is zero. Their word-level scores can differ. In the *bird* example, a recognizer that preserves the exact final word agrees with the truth label. Against the severe rater, the same word becomes a false acceptance. Always identify which stream supplies the reference.

The [metric definitions](metrics.html) specify how to find the reading span, count transcript edits, and form the word-level confusion matrix. In the simulation, a human reference uses MC for C/I within that span. An internal unspoken word contributes I to the metrics and remains NS in the rater’s record. An insertion can add a transcript error without changing the decision at any passage word.

All streams use the same elapsed time $D$ when reporting $WCPM=60C/D$. For truth and human scores, $C$ is their respective correct-word count. For the automatic score, $C$ is the pipeline’s count. For a rough expectation across simulations, $E[WCPM]\approx 60E[C]/E[D]$ when fluctuations around those means are small.

## What the model can tell us

The model lets us change one part of the assessment while keeping the others fixed. Vary rater severity for an identical utterance to isolate scoring policy. Vary normalization to study what happens when the recognizer writes the expected word. Vary pace at a fixed skill level to see how rushing changes the balance of speed and accuracy.

Useful checks follow from the construction. The six reader probabilities sum to one. Zero ASR error reproduces the spoken tokens. The confusion matrix contains one decision per annotated passage word. Under a time cap, the reached portion agrees with the corresponding untimed reading at the same random seed.

The parameter values below are illustrative and uncalibrated. The model omits language-specific decoding rules, sentence context, and correlated observation errors conditional on the utterance. Claims about real pupils or assessment decisions require empirical validation.

| Component | Illustrative settings |
| --- | --- |
| Reader thresholds and slope | $s=1.5$, $c_A=-2.5$, $c_C=0$, $c_R=0.5$, $c_S=2$ |
| Rushing and error branches | $g_C=g_K=1.5$, $c_K=4$, $\psi=0.3$, $\nu=0.25$ |
| Reader timing | $\delta_0=0.09$, $\omega=0.15$, $\mu_B=0.35$, $g_0=0.25$, $h=0.6$, $\sigma_{LN}=0.3$, $T_{NR}=3$ |
| Rater tolerances | $K_{\max}=2$, $D_{\max}=10$, $H_0=3$ seconds. A shared severity control sets $\sigma_p=\sigma_f$. |
| ASR defaults | $p_S=p_D=\lambda_I=p_N=0.05$. A shared error level $e\in[0,0.5]$ multiplies the weight for each parameter and clips it to its range. If $p_S+p_D>1$, divide both probabilities by their sum. |

[Continue to Metrics](metrics.html) to see how the comparisons are calculated.
