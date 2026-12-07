
# **Shallow fusion for CTC ASR: mathematics,&#x20;**`pyctcdecode`**, and alternatives**

The central idea of **shallow fusion** is to combine the acoustic evidence from an ASR model with the linguistic plausibility estimated by an external language model, without retraining either model.

I inspected the source code of [kensho-technologies/pyctcdecode](https://github.com/kensho-technologies/pyctcdecode?utm_source=chatgpt.com), including `decoder.py`, `language_model.py`, and its default hyperparameters.

## **1. The mathematical formulation**

Given an audio signal \\(X\\) and a candidate transcription \\(Y=(w_1,\ldots,w_N)\\), the usual shallow-fusion objective is:

\\[ \boxed{ Y^\*=\arg\max_Y\left[ \log P\_{\mathrm{ASR}}(Y\mid X) +\alpha\log P\_{\mathrm{LM}}(Y) +\beta |Y| \right] } \\]

Where:

- \\(P\_{\mathrm{ASR}}(Y\mid X)\\): probability assigned by the acoustic/CTC model.
- \\(P\_{\mathrm{LM}}(Y)\\): probability assigned by an external language model.
- \\(\alpha\\): relative importance of the language model.
- \\(\beta\\): word insertion bonus.
- \\(|Y|\\): number of words in the transcription.

In `pyctcdecode`, there is also an additional contextual boosting term, so the practical objective is approximately:

\\[ \boxed{ S(Y)= \log P\_{\mathrm{CTC}}(Y\mid X) +\alpha\log P\_{\mathrm{LM}}(Y) +\beta |Y| +\gamma N_H(Y) } \\]

Here, \\(\gamma\\) is `hotword_weight`, and \\(N_H(Y)\\) counts matches of designated hotwords.

The implementation also applies out-of-vocabulary penalties, sentence-boundary scores, and partial-word heuristics during beam search. These make the actual procedure slightly more complicated than the clean formula. [Source: language_model.py](https://github.com/kensho-technologies/pyctcdecode/blob/main/pyctcdecode/language_model.py?utm_source=chatgpt.com)

### **1.1 The CTC probability**

The ASR network produces a matrix of per-frame probabilities:

\\[ p_t(k)=P(\pi_t=k\mid X) \\]

where \\(k\\) is a character, token, or CTC blank.

A CTC alignment \\(\pi=(\pi_1,\ldots,\pi_T)\\) has probability:

\\[ P(\pi\mid X)=\prod\_{t=1}^{T}p_t(\pi_t) \\]

Multiple frame-level alignments can produce the same transcription. If \\(\mathcal B\\) removes repeated tokens and blanks:

\\[ \boxed{ P\_{\mathrm{CTC}}(Y\mid X)= \sum\_{\pi:\mathcal B(\pi)=Y} \prod\_{t=1}^{T}p_t(\pi_t) } \\]

This distinction matters: we want the probability of a transcription, not just the probability of its best alignment.

`pyctcdecode` uses beam search, merging compatible hypotheses with a log-sum-exp operation:

\\[ \operatorname{LSE}(a,b) =\log(e^a+e^b) \\]

The search is approximate because hypotheses are pruned at each frame.

### **1.2 The external n-gram language model**

For a word-level n-gram LM:

\\[ P\_{\mathrm{LM}}(Y)= \prod\_{i=1}^{N}P(w_i\mid w\_{i-n+1},\ldots,w\_{i-1}) \\]

For a trigram:

\\[ \log P\_{\mathrm{LM}}(Y) =\sum\_{i=1}^{N}\log P(w_i\mid w\_{i-2},w\_{i-1}) \\]

The decoder adds the LM score when a word is completed, allowing the LM to influence which hypotheses survive while acoustic frames are still being processed.

A practical detail: KenLM returns base-10 log probabilities, whereas `pyctcdecode` converts them to natural logarithms:

\\[ \log P=\ln(10)\log\_{10}P \\]

Consequently, \\(\alpha\\), \\(\beta\\), and the acoustic scores operate in compatible log-score units.

**Important:** this is log-linear fusion, or a weighted product of scores:

\\[ P\_{\mathrm{CTC}}(Y\mid X) P\_{\mathrm{LM}}(Y)^\alpha e^{\beta |Y|} \\]

It is not a normalized probability distribution, and \\(\alpha\\) is not a conventional probability-mixture coefficient.

## **2. How&#x20;**`pyctcdecode`**&#x20;actually scores hypotheses**

The implementation separates completed words from the word currently being constructed.

For a partial hypothesis consisting of completed words \\(w_1,\ldots,w_m\\) and an unfinished word prefix \\(u\\), the ranking score can be expressed as:

\\[ \begin{aligned} S_t(w\_{1:m},u) ={}& A_t(w\_{1:m},u)\\\ &+\sum\_{i=1}^{m}\left[ \alpha \ln P\_{\mathrm{LM}}(w_i\mid h_i) +\beta+\alpha\ln(10)\\,o_i \right]\\\ &+\gamma N_H(w\_{1:m})+U(u) \end{aligned} \\]

Here:

- \\(A_t\\) is the accumulated CTC log score through frame \\(t\\).
- \\(h_i\\) is the n-gram history.
- \\(o_i\\) is `unk_score_offset` for an OOV word, otherwise zero.
- \\(U(u)\\) is a temporary partial-word score, described below.

At the end of an utterance, `pyctcdecode` also includes the LM's end-of-sentence probability when sentence-boundary scoring is enabled.

The scoring proceeds approximately as follows:

**CTC frame probabilities**

One distribution over tokens per acoustic frame

**Extend prefixes**

Blank, repeated, or new tokens

**Merge CTC paths**

Log-sum-exp for equivalent prefixes

Calculate fused beam scores

Acoustic

CTC log score

Language

KenLM + β

Context

Hotword bonus

**Prune and retain best beams**

Repeat for the next frame; finalize the last word at EOS

Crucially, **the LM influences beam pruning during the search**, not just the selection of the final transcript. This distinguishes shallow fusion from post-hoc rescoring.

## **3. Every important&#x20;**`pyctcdecode`**&#x20;hyperparameter**

I checked the actual defaults in [constants.py](https://github.com/kensho-technologies/pyctcdecode/blob/main/pyctcdecode/constants.py?utm_source=chatgpt.com) and the function signatures in `decoder.py`.

| Parameter           | Default   | Mathematical or practical effect                                                           |
| ------------------- | --------- | ------------------------------------------------------------------------------------------ |
| `alpha`             | 0.5       | Scales the LM log probability. Higher values favor linguistically probable transcriptions. |
| `beta`              | 1.5       | Adds a bonus per completed word. Positive values generally encourage more words.           |
| `unk_score_offset`  | -10.0     | Adds a penalty to a word's KenLM log10 score if it is OOV.                                 |
| `lm_score_boundary` | `True`    | Includes beginning-of-sentence context and end-of-sentence LM scoring.                     |
| `beam_width`        | 100       | Maximum number of retained beam hypotheses per frame.                                      |
| `beam_prune_logp`   | -10.0     | Prunes hypotheses more than 10 log-score units below the best.                             |
| `token_min_logp`    | -5.0      | Ignores tokens below this frame-level log-probability, except the frame's argmax token.    |
| `hotword_weight`    | 10.0      | Bonus added for each completed hotword match, also used to scale partial-prefix bonuses.   |
| `hotwords`          | `None`    | Context words to boost during decoding.                                                    |
| `prune_history`     | `False`\* | Removes beams sharing the same recent n-gram history, reducing diversity.                  |

\*`prune_history=False` is the default for `decode_beams()`, but `decode()` explicitly sets it to `True` because it returns only the best hypothesis.

The other configuration arguments are `labels` (the CTC vocabulary), `kenlm_model_path` (the external LM file), `unigrams` (known LM vocabulary for prefix checking), and `lm_start_state` (optional initial LM context for stateful decoding).

### **The interaction between alpha and beta**

Increasing \\(\alpha\\) multiplies the negative LM log probabilities by a larger number. Since every extra word normally contributes another negative log probability, the LM tends to penalize word-rich hypotheses.

The insertion bonus compensates for this.

Consider two hypothetical candidate transcriptions of the same audio, with the same number of words:

| Score component                                 | Candidate A | Candidate B |
| ----------------------------------------------- | ----------- | ----------- |
| CTC log score                                   | -10         | -11         |
| LM log score                                    | -6          | -2          |
| Fused, \\(\alpha=0.5\\), ignoring equal bonuses | -13         | -12         |

Candidate B wins despite having worse acoustic evidence, because the LM strongly prefers it.

This is precisely where shallow fusion can correct acoustically ambiguous words—or introduce a linguistic substitution not supported by the speech.

### **Pruning parameters**

`beam_prune_logp` and `token_min_logp` are different operations.

The former operates on complete hypotheses:

\\[ S(b)\geq S\_{\max}-10 \\]

The latter acts on individual tokens before expanding beams:

\\[ \log p_t(k)\geq -5 \\]

with the best token at each frame always retained.

Increasing `beam_width` cannot recover a token already eliminated by `token_min_logp`. Likewise, a beam removed by score pruning is gone even if the permitted beam width is larger.

### **OOV and unigram vocabulary behavior**

There is an additional implementation-specific heuristic for unfinished words:

\\[ U\_{\mathrm{OOV}}(u)= o\cdot \mathbf{1}[u\notin\mathrm{Prefixes}(V)] \max\left(1,\frac{|u|}{6}\right) \\]

where \\(o=\texttt{unk\\\_score\\\_offset}\\) and \\(V\\) is the known unigram vocabulary.

Notice that **this partial-prefix penalty is not multiplied by&#x20;**`alpha`**&#x20;in the source code**. Therefore, even `alpha=0`, with an LM still installed, is not necessarily equivalent to removing the LM entirely.

Another practical caveat: for `.arpa` files, the library attempts to extract unigrams automatically. With a binary KenLM file, you should supply `unigrams` explicitly; otherwise, useful prefix information is absent and the code can penalize every nonempty unfinished word.

## **4. How hotword boosting actually works**

The implementation uses two different mechanisms.

### **4.1 Completed-word bonus**

For a set of hotwords \\(H\\), it computes:

\\[ B\_{\mathrm{complete}}(Y) =\gamma N_H(Y) \\]

where \\(N_H(Y)\\) counts full word matches.

For example, with:

```
hotwords = ["mariposa"]hotword_weight = 10.0
```

A hypothesis containing `mariposa` receives an additional \\(+10\\) in its fused log score.

That is a substantial bias: relative to an otherwise identical score, adding \\(10\\) log units multiplies its unnormalized weight by \\(e^{10}\\), approximately 22,000.

### **4.2 Partial-word boosting**

Waiting until a word is complete can be too late. The word may already have disappeared from the beam.

So `pyctcdecode` builds a character trie containing all hotwords. If a partial word \\(u\\) is a prefix of a hotword, its temporary bonus is:

\\[ \boxed{ B\_{\mathrm{partial}}(u) =\gamma\frac{|u|} {\min\_{h\in H:\\,u\preceq h}|h|} } \\]

The denominator is the length of the shortest matching hotword.

For `mariposa`, with \\(\gamma=10\\):

| Partial word | Prefix bonus |
| ------------ | ------------ |
| `ma`         | 2.5          |
| `mari`       | 5.0          |
| `maripo`     | 7.5          |
| `mariposa`   | 10.0         |

These are temporary scores used to rank prefixes, not bonuses accumulated separately at every frame.

When the word is completed, it receives the full-word bonus instead. If a partial word is not a hotword prefix, the decoder uses its ordinary LM-vocabulary prefix heuristic.

This allows the bias to begin affecting the search early enough to preserve a candidate.

### **4.3 Important limitation: multiword phrases**

The implementation does something potentially surprising.

```
hotwords = ["buenos aires"]
```

Inside `HotwordScorer.build_scorer()`, it effectively does:

```
for phrase in hotwords:    for word in phrase.split():        hotword_unigrams.append(word)
```

Thus it boosts `buenos` and `aires` **independently**.

There is no mechanism requiring the exact phrase `buenos aires` in that order. A transcript containing only `aires` can receive a bonus, and a transcript containing both words in unrelated positions can receive two bonuses.

Additional limitations are that the matching is case-sensitive, whitespace-delimited, and does not automatically normalize accents. A hotword can be absent from the KenLM vocabulary, but the regular completed-word OOV penalty still applies.

Sources: [HotwordScorer implementation](https://github.com/kensho-technologies/pyctcdecode/blob/main/pyctcdecode/language_model.py?utm_source=chatgpt.com) and [Beam scoring implementation](https://github.com/kensho-technologies/pyctcdecode/blob/main/pyctcdecode/decoder.py?utm_source=chatgpt.com).

For genuine phrase-level contextual biasing, a trie or finite-state graph over complete token sequences is more appropriate.

## **5. Where did shallow fusion originate?**

There is no single first paper for all interpretations of the method. The general acoustic-plus-language decoding principle is older than CTC; the CTC formulation appeared in 2014; and the name *shallow fusion* appeared in 2015.

1975

[**Design of a Linguistic Statistical Decoder for the Recognition of Continuous Speech**](https://research.ibm.com/publications/design-of-a-linguistic-statistical-decoder-for-the-recognition-of-continuous-speech?utm_source=chatgpt.com)

Jelinek, Bahl & Mercer. A foundational statistical speech-decoding framework combining acoustic observations, linguistic probabilities and search. It predates neural end-to-end ASR.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://research.ibm.com\&sz=32)

research.ibm.com



2006

[**Connectionist Temporal Classification: Labelling Unsegmented Sequence Data with Recurrent Neural Networks**](https://www.cs.toronto.edu/~graves/icml_2006.pdf?utm_source=chatgpt.com)

Graves et al. Introduced CTC and its prefix-search decoding. This is the foundation for CTC decoding, but not yet the specific external-LM shallow-fusion formulation.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://www.cs.toronto.edu\&sz=32)

cs.toronto.edu



2014

[**Towards End-to-End Speech Recognition with Recurrent Neural Networks**](https://proceedings.mlr.press/v32/graves14.html?utm_source=chatgpt.com)

Graves & Jaitly, ICML 2014. Section 5 describes integrating a lexicon and LM directly into CTC prefix search. Their reported LM experiments primarily used rescoring of N-best hypotheses produced by an HMM system.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://proceedings.mlr.press\&sz=32)

proceedings.mlr.press



2014

[**First-Pass Large Vocabulary Continuous Speech Recognition using Bi-Directional Recurrent DNNs**](https://arxiv.org/abs/1408.2873?utm_source=chatgpt.com)

Hannun, Maas, Jurafsky & Ng, submitted August 12, 2014. This is the most direct early reference for the method used in `pyctcdecode`: CTC prefix beam search with an n-gram LM weight and word insertion factor, without a prior HMM-generated lattice.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org



2015

[**On Using Monolingual Corpora in Neural Machine Translation**](https://arxiv.org/abs/1503.03535?utm_source=chatgpt.com)

Gülçehre et al., submitted March 11, 2015. Explicitly named the output-score combination *shallow fusion* and contrasted it with *deep fusion*. This was in neural machine translation, not originally ASR.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org



### **A mathematical difference from the 2014 paper**

The Hannun et al. paper gives the objective:

\\[ P\_{\mathrm{net}}(W\mid X) P\_{\mathrm{LM}}(W)^\alpha |W|^\beta \\]

Taking logarithms produces:

\\[ S(W)=\log P\_{\mathrm{net}}(W\mid X) +\alpha\log P\_{\mathrm{LM}}(W) +\beta\log |W| \\]

But `pyctcdecode` uses:

\\[ S(W)=\log P\_{\mathrm{CTC}}(W\mid X) +\alpha\log P\_{\mathrm{LM}}(W) +\beta|W| \\]

These word insertion adjustments are **not mathematically identical**. The original paper uses a logarithm of word count, while `pyctcdecode` adds a fixed bonus for every word.

Both serve to compensate for a tendency toward shorter hypotheses, but they have different effects as the number of words increases.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org



For a paper describing the specific implementation, I would cite Hannun et al. (2014) for the CTC+LM decoding framework and the `pyctcdecode` source for its exact score and hotword definitions.

## **6. Comparison with other LM decoding and contextual-biasing strategies**

| Method                                          | How it combines knowledge                                   | Advantages                                                            | Limitations                                  |
| ----------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------- |
| **CTC shallow fusion + n-gram** (`pyctcdecode`) | Adds LM scores during beam search                           | Simple, efficient, no retraining, flexible                            | Global LM bias can overwrite acoustic errors |
| **Neural LM shallow fusion**                    | Uses RNN/Transformer LM during beam search                  | Longer linguistic context, more expressive                            | More expensive; LM/tokenizer integration     |
| **WFST decoding**                               | Composes CTC topology, lexicon and LM graphs                | Explicit constraints, efficient structured search, customizable costs | Graph construction and maintenance           |
| **Contextual trie/FST biasing**                 | Adds scores for particular token or phrase paths            | Precise runtime hotwords and multiword phrases                        | Needs careful boosting and fallback handling |
| **N-best/lattice rescoring**                    | Applies another LM after a first decoding pass              | Flexible; can use much larger LMs                                     | Cannot recover hypotheses already discarded  |
| **Density-ratio / internal-LM correction**      | Adds external LM and subtracts estimated training-domain LM | Reduces double-counting, useful for domain adaptation                 | Needs an internal/source LM estimate         |
| **Deep / cold fusion**                          | Learns interactions between the ASR and LM representations  | Can adapt LM use to context                                           | Requires model-level training or fine-tuning |

### **6.1 WFST decoding**

A weighted finite-state decoder can combine several graphs, for example:

\\[ D=T\circ L\circ G \\]

where \\(T\\) represents CTC topology, \\(L\\) maps model tokens to words, and \\(G\\) encodes the word-level language model.

Each arc carries a weight, and decoding searches for the highest-scoring path through the composed graph.

This does not eliminate shallow fusion's basic principle of combining scores. Instead, it offers a more structured and often more efficient search, potentially enforcing a pronunciation lexicon or grammatical constraints.

For implementations, see [k2-fsa/icefall](https://github.com/k2-fsa/icefall?utm_source=chatgpt.com) and the [GPU-Accelerated WFST Beam Search Decoder for CTC-based Speech Recognition](https://arxiv.org/abs/2311.04996?utm_source=chatgpt.com) paper. The latter also supports utterance-specific word boosting through on-the-fly composition.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org



### **6.2 Contextual phrase biasing with an FST or trie**

A more suitable score for phrase-level biasing is:

\\[ S(Y)=S\_{\mathrm{ASR+LM}}(Y)+\lambda_c C(Y;H) \\]

Here \\(C(Y;H)\\) comes from a context graph representing a set of token sequences \\(H\\).

Unlike `pyctcdecode`'s independent-word scoring, the graph can distinguish:

- `buenos aires`
- `buenos días`
- `aires de cambio`

It can award a bonus for progressing along a valid phrase, and cancel or back off an unfinished match when the candidate diverges from that phrase.

Williams et al., [Contextual Speech Recognition in End-to-End Neural Network Systems using Beam Search](https://www.isca-archive.org/interspeech_2018/williams18_interspeech.pdf?utm_source=chatgpt.com) (Interspeech 2018), and Zhao et al., [Shallow-Fusion End-to-End Contextual Biasing](https://www.isca-archive.org/interspeech_2019/zhao19d_interspeech.pdf?utm_source=chatgpt.com) (2019), are useful references for this family of methods.

### **6.3 Rescoring**

Instead of inserting the LM into beam search, obtain \\(K\\) candidates first:

\\[ \mathcal H_K=\\{Y_1,\ldots,Y_K\\} \\]

Then choose:

\\[ Y^\*=\arg\max\_{Y\in\mathcal H_K} \left[ S\_{\mathrm{CTC}}(Y)+\alpha S\_{\mathrm{LM}}(Y) \right] \\]

The important limitation is that the correct transcription must survive the first pass. If it does not appear in \\(\mathcal H_K\\), the second LM cannot recover it.

The advantage is that the second-pass LM can be much more computationally expensive, since it evaluates a limited number of candidates.

### **6.4 Density-ratio fusion**

This is a particularly interesting extension because an ASR model already learns linguistic regularities from its training transcripts.

A simplified Bayesian perspective is:

\\[ P\_{\mathrm{ASR}}(Y\mid X)\propto P(X\mid Y)P\_{\mathrm{train}}(Y) \\]

To adapt toward a different target-domain LM, ideally:

\\[ P\_{\mathrm{target}}(Y\mid X)\propto P\_{\mathrm{ASR}}(Y\mid X) \frac{P\_{\mathrm{target}}(Y)} {P\_{\mathrm{train}}(Y)} \\]

In practice, a weighted version is used:

\\[ \boxed{ S(Y)=\log P\_{\mathrm{ASR}}(Y\mid X) +\alpha\log P\_{\mathrm{target}}(Y) -\eta\log P\_{\mathrm{internal}}(Y) } \\]

Instead of only adding the external LM, we subtract an estimate of linguistic information already embedded in the ASR model.

See McDermott et al., [A Density Ratio Approach to Language Model Fusion in End-To-End Automatic Speech Recognition](https://arxiv.org/abs/2002.11268?utm_source=chatgpt.com) (2020). The cited method is developed for RNN-T models; applying the idea to a particular CTC model requires care in estimating its internal linguistic prior.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org



### **6.5 Deep fusion, cold fusion and contextual neural models**

Deep fusion combines separately trained ASR/translation-model and LM hidden representations, with a learned mechanism to determine how much to use the LM. Cold fusion introduces a pretrained LM during the ASR model's training.

Contextual architectures such as CLAS go further by learning to attend to a supplied list of relevant phrases.

These approaches offer more adaptive behavior than a single global \\(\alpha\\), although they require additional training and are less convenient when working with a fixed pretrained CTC model.

References: [Cold Fusion: Training Seq2Seq Models Together with Language Models](https://arxiv.org/abs/1708.06426?utm_source=chatgpt.com) and [Deep Context: End-to-End Contextual Speech Recognition](https://arxiv.org/abs/1808.02480?utm_source=chatgpt.com).&#x20;

[image](https://www.google.com/s2/favicons?domain=https://arxiv.org\&sz=32)

arxiv.org+1



## **7. What this implies for reading-fluency ASR**

For a system assessing children's oral reading, I would distinguish **linguistically plausible transcription** from **faithful transcription of what was actually spoken**.

Suppose the intended text is:

> El gato estaba debajo de la mesa.

But the child says:

> El gato estaba debajo de la... la mesa.

A strong LM may prefer the intended, fluent sentence. It may suppress the repetition or normalize away a hesitation.

This is a real problem if the goal is to measure disfluencies, substitutions, omissions or reading accuracy.

A useful experimental setup would be to evaluate three decoding conditions:

| Condition                | Purpose                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------ |
| CTC only                 | Estimate the acoustic-model baseline                                                 |
| CTC + general Spanish LM | Measure linguistic corrections and possible overcorrections                          |
| CTC + contextual biasing | Test whether the intended reading vocabulary helps without suppressing actual errors |

I would retain both the raw CTC score and the fused score. In `decode_beams()`, `logit_score` is the acoustic component, while `lm_score` contains the **total fused score**, despite its name.

For evaluation, examine not only WER and CER but also whether the LM converts real errors into apparently correct words. That distinction is especially important when optimizing false acceptance and false rejection.

A minimal `pyctcdecode` experiment would be:

```
from pyctcdecode import build_ctcdecoderdecoder = build_ctcdecoder(    labels=ctc_labels,    kenlm_model_path="spanish_lm.arpa",    alpha=0.4,    beta=1.0,    unk_score_offset=-10.0,    lm_score_boundary=True,)beams = decoder.decode_beams(    logits,    beam_width=100,    beam_prune_logp=-10.0,    token_min_logp=-5.0,    hotwords=["mariposa", "murciélago"],    hotword_weight=3.0,    prune_history=False,)for beam in beams[:5]:    print(        beam.text,        beam.logit_score,        beam.lm_score    )
```

I would tune `alpha` and `beta` jointly on held-out recordings, and treat `hotword_weight` as a separate axis. Its effect can be very large even at seemingly small values, and the best setting for general transcription accuracy may not be the best for detecting reading errors.

**The most important distinction:** `pyctcdecode` implements a relatively simple, lexicon-free, word-level shallow-fusion decoder with independent hotword bonuses. For your application, a phrase-aware context graph or a custom CTC+FST decoder is worth investigating, particularly if you want to represent the intended passage while preserving disfluencies instead of forcing a fluent transcript.