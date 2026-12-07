# N-gram language models

Suppose a child has just read *la*. How much more likely is *luna* (“moon”) than *cuna* (“cradle”) as the next word? Counting how often each noun occurs gives one answer. Counting what actually follows *la* gives another. An n-gram language model turns such counts into a probability for a whole sequence, including the point at which the reader stops.

## From a sequence to a prediction

Imagine predicting a sentence one word at a time. The chain rule of probability says to multiply the probability of the first word by the probability of each successive word given everything already heard. A complete sentence also needs a final prediction that the utterance ends here. Otherwise the product describes the probability of a beginning that could still continue.

An **n-gram** is a contiguous sequence of $n$ tokens. A unigram model predicts the next token from its overall frequency. A bigram model conditions on the previous token, and a trigram model conditions on the previous two. The chain rule is exact. The modelling assumption enters when we replace the full history with this shorter one. More context can distinguish more situations, but each particular history then tends to occur fewer times in the training data. [Jurafsky and Martin, chapter 3](bibliography.html#jurafskymartinngrams)

For a bigram model, write $w_0$ for the start marker and $w_{m+1}$ for the end marker after the $m$ spoken words. The start marker supplies context. The end marker is an outcome with its own probability.

$$P(w_1,\ldots,w_m,\mathrm{end}\mid\mathrm{start})
=\prod_{i=1}^{m+1} P(w_i\mid w_{i-1}).$$

## Estimating probabilities from counts

Consider six illustrative training utterances. Each row gives the entire utterance, so each occurrence contributes one start and one end. Words from distinct utterances never form a training bigram across that boundary.

| Training utterance | Occurrences |
| --- | ---: |
| *la luna* | 3 |
| *la cuna* | 1 |
| *una cuna* | 2 |

After *la*, there are four opportunities to predict a word. Three yield *luna*. The **maximum-likelihood estimate** for that transition is therefore $3/4$. In general, if $C(h,w)$ counts the times outcome $w$ follows history $h$, divide that count by the total number of predictions made after $h$.

$$\widehat P(w\mid h)=\frac{C(h,w)}{\sum_v C(h,v)}.$$

To score *la luna*, follow it from the start marker to the end marker. Four of the six utterances begin with *la*. Of those four, three continue with *luna*. All three instances of *luna* end the utterance. Multiplying gives $(4/6)(3/4)(3/3)=1/2$. For long sequences we usually add the logarithms of the factors. This gives the logarithm of the same probability and avoids multiplying many tiny numbers.

Now try *una luna* (“a moon”). Both words occur in the corpus, yet the bigram *una luna* occurs zero times. Under the count estimate, one zero factor makes the probability of the entire sentence zero. The gap in our six examples is real. It hardly warrants ruling out a perfectly ordinary utterance.

## Backing off when a pair is missing

A **backoff** model uses a shorter history to estimate an unseen continuation. The unigram counts tell us something about *luna* even when the pair *una luna* is missing. To introduce this evidence while keeping a probability distribution, we first reserve some probability for unseen outcomes. Otherwise the observed continuations have already spent the entire allowance of one. [Jurafsky and Martin, §3.6](https://web.stanford.edu/~jurafsky/slp3/3.pdf)

Here is a complete **absolute-discount backoff** calculation. For each observed bigram, subtract half a count before dividing by the original history count. The discount of $1/2$ is illustrative. After *una*, the only observed continuation is *cuna*, with count two. Its discounted probability is $(2-1/2)/2=3/4$. The remaining $1/4$ goes to outcomes unseen after *una*, in proportion to their unigram counts.

Our unigram distribution counts 18 predicted tokens: twelve words and six end markers. Of those, three are *cuna* and three are *luna*. Since *cuna* already received its discounted bigram probability, the eligible unseen outcomes account for $18-3=15$ unigram occurrences. Of those fifteen, three belong to *luna*. It therefore receives $(1/4)(3/15)=1/20$ after *una*. The division by fifteen is what makes all the unseen shares add up to exactly the reserved quarter.

Apply the same rule at every position, including the observed transitions. The complete smoothed probability of *una luna* is

| Prediction | Calculation | Probability |
| --- | --- | ---: |
| *una* at the start | Two of six starts, discounted | $1/4$ |
| *luna* after *una* | Reserved mass times the eligible unigram share | $1/20$ |
| End after *luna* | Three of three endings, discounted | $5/6$ |
| **Complete utterance** | $(1/4)(1/20)(5/6)$ | **$1/96$** |

Try adding one occurrence of *una luna* to the six training sentences. Follow the three predictions again and see which ARPA entries the decoder now uses. [Open the n-gram lab](ngram-lab.html)

If the history itself never occurred, there are no observed continuations to discount. The model can use the entire lower-order distribution. The example uses a closed vocabulary. To handle new spellings in a word model, a common choice is to map rare training words to an unknown-word token so the model learns some probability for that outcome.

## Interpolating estimates

**Interpolation** combines predictions from more than one history length even when the longer history has been observed. Imagine trusting the bigram estimate three quarters of the time and the unigram estimate one quarter of the time. This gives a weighted average of two distributions.

$$P(w\mid h)=\lambda\widehat P(w\mid h)+(1-\lambda)\widehat P(w).$$

For *luna* after *una*, the result is $(3/4)(0)+(1/4)(3/18)=1/24$. For the observed word *cuna* after *una*, it is $(3/4)(1)+(1/4)(3/18)=19/24$. The same unigram contributes to both estimates. In the backoff example, only unseen continuations shared the reserved mass. In practice, one can choose the interpolation weight or discount by comparing the log probabilities assigned to held-out transcriptions. Using fresh sentences tests how well the estimates generalize beyond the counts that produced them. [Chen and Goodman, *An Empirical Study of Smoothing Techniques for Language Modeling*](https://aclanthology.org/P96-1041/)

## From a word probability to a decoding decision

In the character-based ASR lab, the acoustic decoder may still be spelling *lun*. The word model waits for a space or the end of the recording before scoring *luna*. The decoder adds the weighted word log probability to its acoustic score. In the unsmoothed training example above, *luna* is three times as likely as *cuna* after *la*. Since both words have the same end probability, this gives *la luna* a language-score advantage of $\ln 3$ over *la cuna*, before weighting. Acoustic evidence can still favour the other reading. The lab exposes both contributions and uses its own illustrative probability table. [Jurafsky and Martin, chapter 16](https://web.stanford.edu/~jurafsky/slp3/16.pdf) · [Continue to ASR decoding](decoding.html)
