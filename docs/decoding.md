# ASR decoding

A child reads a passage that begins *la luna* (“the moon”). The recording could also be heard as *la cuna* (“the cradle”). How does a speech recognizer settle on one spelling? The answer matters to a reading assessor. If the child really said *cuna*, a transcript that restores *luna* has concealed the very substitution the assessor hoped to hear.

## From a recording to a hypothesis

Automatic speech recognition (ASR) assigns scores to possible transcripts of a recording. **Decoding** is the search for the transcript with the highest score. Call the recording $X$, a candidate word sequence $Y$, and its score $S(Y;X)$. A decoding objective specifies what counts as a good transcript. A search algorithm determines which candidates the recognizer can afford to consider. Even a well-chosen objective can yield a poor transcript if the search discards a promising candidate too early. [Jurafsky and Martin, *Speech and Language Processing*, ch. 16](bibliography.html#jurafskymartinasr)

In **connectionist temporal classification** (CTC), an acoustic encoder turns the recording into a sequence of frames. For each frame $t$ it returns a distribution $p_t(k)$ over a vocabulary of labels and one extra symbol, the **blank**. This gives us a posterior matrix, one distribution per frame. A label might be a character or a piece of a word. The lab uses letters and an explicit space character, displayed as ∅. The path *l, a, ∅, l, u, n, a* spells *la luna*. Blank means that the frame emits no new label. It can occur during speech.

## Why the best path can lose

A **path** assigns a label or blank to every frame. CTC reads the path in two steps. First it merges consecutive identical labels, then it removes blanks. Thus the path *a, a, blank* spells *a*, while *a, blank, a* spells *aa*. The encoder can use the surrounding audio when computing each frame distribution. Conditioned on that audio, CTC multiplies the frame probabilities along a path. To score a transcript, it sums over every path that collapses to it. Writing $B$ for the collapse operation gives

$$P_{\rm CTC}(Y\mid X)=\sum_{\pi:B(\pi)=Y}\prod_{t=1}^{T}p_t(\pi_t).$$

Consider two frames. At each one, blank has probability 0.6 and *a* has probability 0.4. **Greedy decoding** takes the most probable label at each frame. It picks two blanks, so its transcript is empty. We can check that choice by listing every path. [Graves et al., §§2–3](bibliography.html#graves2006ctc)

| First frame | Second frame | Transcript | Path probability |
| --- | --- | --- | --- |
| blank | blank | (empty) | 0.36 |
| blank | a | a | 0.24 |
| a | blank | a | 0.24 |
| a | a | a | 0.16 |

The three paths spelling *a* have a combined probability of 0.64. Each individual path loses to the two blanks, yet together they make *a* the most probable transcript. In a long recording there are exponentially many paths. A practical decoder has to collect this evidence without listing every timing of every word. [Try the two-frame example](decoding-lab.html?example=paths)

## Searching with a beam of prefixes

After the first few frames we have only the beginning of a transcript, or **prefix**. Beam search keeps a limited set of prefixes alive. At each frame it extends the survivors, merges paths that give the same prefix, ranks the candidates, and keeps up to the **beam width** for the next frame. The final survivors can be returned as an **N-best list**, in descending score order. Asking to see five results changes how many are reported. Allowing five prefixes to survive at every frame changes the search itself. [Hannun et al., Algorithm 1](bibliography.html#hannun2014firstpass)

One detail makes the merge possible. For each prefix $u$, keep two masses from the preceding frame. Let $b$ be the mass of paths that end in blank and $n$ the mass of paths that end in a label. Initially the empty prefix has $b=1$ and $n=0$. Each new frame distributes that mass according to four rules. In the table, $uc$ means the prefix with one more copy of label $c$ appended.

| Symbol at the new frame | Destination | Acoustic mass added |
| --- | --- | --- |
| Blank | Blank-ending part of $u$ | $(b+n)p_t(\mathrm{blank})$ |
| Label $c$ differs from the last label, or $u$ is empty | Label-ending part of $uc$ | $(b+n)p_t(c)$ |
| Label $c$ equals the last label | Label-ending part of $u$ | $n p_t(c)$ |
| The same label $c$, following a blank | Label-ending part of $uc$ | $b p_t(c)$ |

The last two rows split one event according to the preceding frame. An uninterrupted run of *a* labels can occupy several frames. Writing a second consecutive *a* requires a blank between the two emissions. Contributions reaching the same destination add together before pruning. In the two-frame example, the final prefix *a* has blank-ending mass 0.24 and label-ending mass $0.24+0.16=0.40$. A beam of width one would discard *a* at frame one and lose some of that evidence. Production implementations often store logarithms and use **log-sum-exp** to add path masses without numerical underflow. [Hannun, *Sequence Modeling with CTC*](bibliography.html#hannun2017ctc)

## Bringing language into the search

When the acoustics admit both *la luna* and *la cuna*, a language model (LM) supplies a second source of evidence. The [n-gram chapter](ngrams.html) shows how to estimate these probabilities from transcripts. A word bigram model assigns each next word a probability given its predecessor. It can also learn how likely a word is to begin or end an utterance. Multiplying the successive probabilities gives the language score for the phrase. In a character beam, *l*, *lu*, and *lun* are successive unfinished spellings. In the lab a space closes the word and triggers one LM update. The end of the recording closes a final word even if there is no trailing space. [Hannun et al., Algorithm 1](bibliography.html#hannun2014firstpass)

**Shallow fusion** combines the acoustic and language scores during decoding. For a transcript of $N$ words, the lab uses natural logarithms and the objective

$$S(Y;X)=\ln P_{\rm CTC}(Y\mid X)+\alpha\ln P_{\rm LM}(Y)+\beta N.$$

The LM weight $\alpha$ controls how much a difference in linguistic plausibility counts. The insertion bonus $\beta$ adds a fixed amount per completed word. It cancels when comparing *la luna* with *la cuna*, since each has two words. It matters when comparing *la luna* with *la la luna*. A positive bonus favours the extra word, which otherwise incurs another usually negative LM log probability. The resulting total is a ranking score. Its exponential gives an unnormalized weight.

The lab makes the trade-off measurable. After *la*, its illustrative LM gives *luna* probability 0.78 and *cuna* probability 0.12. Both endings have the same probability of ending the utterance. At $\alpha=0.5$, the language model therefore gives *la luna* an advantage of $0.5\ln(0.78/0.12)\approx0.94$ log units. At the default beam width the acoustic advantage of *la cuna* is only about 0.29. Moving the slider reverses their order while every entry in the posterior matrix stays the same. [Compare the two readings in the lab](decoding-lab.html?example=ambiguity)

Shallow fusion lets the LM affect which prefixes survive while the recording is still being processed. A second-pass **rescoring** system applies its LM to a list produced by an earlier search. It can change the order of those candidates, but a word sequence missing from the list is already out of reach. The length adjustment also varies across decoders. Hannun and colleagues used a multiplicative word-count factor that contributes $\beta\ln N$ for nonempty transcripts. The fixed bonus in the lab and in `pyctcdecode` contributes $\beta N$. Values of $\beta$ therefore have different meanings in the two formulations. [Hannun et al., eq. 8](bibliography.html#hannun2014firstpass) · [pyctcdecode language-model scoring](https://github.com/kensho-technologies/pyctcdecode/blob/v0.5.0/pyctcdecode/language_model.py)

## Reading a forward trellis

Suppose beam search returns *llana* (“flat”). We can now ask a narrower question. Exactly how much acoustic probability does CTC assign to that particular transcript? A **forward trellis** arranges the calculation by time and by position in a fixed target. Its first five rows are *blank, l, blank, l, blank*. Each *l* has its own row because it occupies a different position in the spelling. At time zero all mass occupies the first blank state. [Graves et al., §4.1](bibliography.html#graves2006ctc)

To fill a cell, add the masses of its allowed predecessors in the previous column and multiply by the current frame’s probability for the row label. A path may stay in place or advance one row. It may also jump ahead two rows to a character different from the one it leaves. This move lets the second *l* lead straight to *a*. Between the two copies of *l*, the intervening blank is obligatory. In the lab, frame two assigns 0.75 to blank and 0.25 to *l*. With all other frames fixed, that single decision gives *llana* probability 0.75 and *lana* (“wool”) probability 0.25. The final character and trailing blank are both valid endpoints. Their masses sum to the exact CTC probability. For the empty transcript the single blank row supplies the answer.

The two displays in the lab answer complementary questions. The beam table shows the alternatives considered at a particular frame and which ones survived. The trellis takes one final hypothesis and sums **all** its acoustic paths, including ones pruned from the search. Narrow the beam and compare the retained mass with the exact total. This gives a numerical measure of how much evidence the search lost for that hypothesis. [Inspect the double letter](decoding-lab.html?example=repetition)

## Decoding oral reading with pyctcdecode

A character-based recognizer may need several frames just to spell *luna*. In `pyctcdecode` a word boundary commits the completed word, advances the KenLM history, and earns one word bonus. Finalization closes the last word, and optional sentence-boundary scoring includes the end of the utterance. KenLM reports base-10 log probabilities. The decoder multiplies them by $\ln 10$ before weighting them alongside the acoustic log score. The implementation also has a penalty for unknown words and a temporary score for an unfinished word prefix. For a purely acoustic baseline, run the decoder without an LM or hotwords. [Version 0.5.0 scoring implementation](https://github.com/kensho-technologies/pyctcdecode/blob/v0.5.0/pyctcdecode/language_model.py)

There are three opportunities to lose an alternative. The token threshold (`token_min_logp`) filters unlikely labels before expansion, while retaining the frame's most probable label. The score threshold (`beam_prune_logp`) discards candidates too far below the current leader. Beam width then limits how many survivors go forward. Widening the beam helps only if the relevant token and prefix reach that stage. When inspecting an N-best result, preserve both the acoustic and fused scores. In the version cited here, the last two fields of each `decode_beams()` result give those scores in that order. [Decoder and pruning implementation](https://github.com/kensho-technologies/pyctcdecode/blob/v0.5.0/pyctcdecode/decoder.py)

Passage-specific **hotwords** add a further preference. A completed match earns a bonus, and a partial spelling can earn temporary support so that it survives long enough to finish. In this implementation a multiword hint such as *la luna* boosts its component words independently. That distinction matters when a child changes their order or repeats one. Tune the LM weight and word bonus together on development readings, since both affect the score of an extra word. A practical assessment experiment then decodes the same held-out recordings first with acoustic evidence alone, then with a general Spanish LM, and finally with the same LM and a boost for passage vocabulary. Compare each transcript with a human account of what was actually said. A setting that restores an omitted passage word can improve agreement with the printed page while increasing false acceptance of reading errors. [Hotword implementation](https://github.com/kensho-technologies/pyctcdecode/blob/v0.5.0/pyctcdecode/language_model.py) · [Molenaar et al. on oral reading accuracy](bibliography.html#molenaar2023) · [Assessment metrics](metrics.html)

Once a transcript has been chosen, the next task is to determine which spoken words correspond to which passage positions. [Continue to alignment algorithms](alignment.html).
