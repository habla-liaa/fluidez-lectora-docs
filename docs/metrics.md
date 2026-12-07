# Metrics

Evaluate an automatic transcript by asking three questions. Did it capture what the child said? Did it agree with the reference on which passage words were correct? How far did its count and endpoint move?

## Alignment and reading span

Align the **reading passage** (RP), **manual transcript** (MT), and **automatic transcript** (AT) into columns $(r_k,m_k,a_k)$. A gap $\varnothing$ marks the absence of a word in that row. The [interactive lab](metrics_page.html) aligns the passage separately with each transcript using edit distance, then aligns transcript insertions in each gap. You can also supply the alignment by hand.

The **human reading span** $\mathcal S$ starts at the first column with both RP and MT tokens and ends at the last such column. It includes everything between those endpoints. An internal MT omission is evaluated. An unread prefix or suffix is outside the span. When no column contains both an RP and an MT token, the span is empty.

Each passage word inside $\mathcal S$ is annotated **C** when MT matches RP and **I** otherwise, including an internal gap. Insertions receive no C/I label. Write $N_C$ and $N_I$ for the numbers of C and I annotations, so $n_{\mathrm{ref}}=N_C+N_I$ is the number of evaluated passage words. The [simulation](theory.html#what-the-comparisons-measure) can supply a human rater’s explicit decision in place of the MT spelling match.

## Word-level agreement

For each annotated passage word, the automatic decision is acceptance when AT matches RP and rejection when it differs or is a gap.

| Human annotation | AT accepts | AT rejects |
| --- | --- | --- |
| Correct (C) | True acceptance (TA) | False rejection (FR) |
| Incorrect (I) | False acceptance (FA) | True rejection (TR) |

Every annotated word has exactly one label. $TA+FR=N_C$ and $FA+TR=N_I$, so changing AT leaves both denominators fixed.

$$\begin{array}{rl}
\mathrm{FAR}&=\frac{FA}{FA+TR} \\
\mathrm{FRR}&=\frac{FR}{FR+TA} \\
\mathrm{BER}&=\frac{\mathrm{FAR}+\mathrm{FRR}}{2}.
\end{array}$$

FAR is the share of human-incorrect words accepted by the recognizer. FRR is the share of human-correct words rejected by the recognizer. BER averages the two rates. A zero denominator makes the corresponding rate undefined, and BER requires both rates.

## Transcription agreement

Compare MT with AT column by column throughout $\mathcal S$, including insertion columns.

| Label | What happened |
| --- | --- |
| Correct automatic (CA) | MT and AT agree, including two gaps. |
| Automatic omission (OA) | MT has a word and AT has a gap. |
| Automatic insertion (IA) | AT has a word and MT has a gap. |
| Automatic substitution (SA) | MT and AT both have words and they differ. |

These labels cover the span and give $E_A=OA+IA+SA$ transcription errors on this alignment. A separate minimum-edit alignment of MT against AT can give a different edit count.

Where MT differs from RP inside the span, **correct diagnosis** (CD) means AT agrees with MT and **detection error** (DE) means it differs. This includes shared gaps for internal omissions. For example, when a child substitutes a word and AT records the same substitution, the column gets CD and CA as well as a true rejection in the word-level matrix.

## Coverage, count, and endpoint

**Coverage** is the number of annotated passage positions with an AT token divided by $n_{\mathrm{ref}}$. A wrong word still contributes to coverage. Coverage is undefined for an empty span.

The reference correct-word count is $C_{\mathrm{ref}}=TA+FR$. The pipeline supplies its count $P_{\mathrm{pipeline}}$. By default the lab can estimate that count from aligned AT/RP matches or use a bag-of-words count that uses each automatic token at most once.

$$\begin{array}{rl}
AE_{\mathrm{CM}}&=\lvert FA-FR\rvert \\
AE_{\mathrm{pipeline}}&=\lvert P_{\mathrm{pipeline}}-C_{\mathrm{ref}}\rvert.
\end{array}$$

Counting every aligned AT/RP match gives $P_{\mathrm{pipeline}}=TA+FA+U$, where $U$ is the number of matches outside the human span. Then $AE_{\mathrm{pipeline}}=\lvert FA-FR+U\rvert$. False acceptances and false rejections can cancel in the count while still affecting word-level feedback.

$$AE_{\mathrm{last}}=\lvert L_{\mathrm{pipeline}}-L_{\mathrm{ref}}\rvert.$$

$F_{\mathrm{ref}}$ and $L_{\mathrm{ref}}$ are the first and last **passage-word positions** reached according to MT. Both are zero for an empty span. $L_{\mathrm{pipeline}}$ is the last passage position with an aligned AT token, or the last bag-of-words match in that mode. With an alignment, a wrong automatic word at a passage position still counts toward the endpoint. The lab accepts overrides for pipeline count and endpoint.

When reading duration $D$ in seconds is available, **words correct per minute** (WCPM) is $60C/D$, using the correct-word count $C$ from the stream being evaluated. The transcript lab evaluates word and alignment measures. The model also produces timed reading data.

## Worked example

In *The small bird sings*, MT records all four words and AT omits *bird*. The matrix contains three true acceptances and one false rejection. FRR is $1/4=25\%$ and coverage is $3/4=75\%$. There are no human-incorrect words, so FAR and BER are undefined.

The omission also gives one transcription error (OA) and, using the aligned pipeline count, a count error of one. Both transcripts reach *sings*, so the last-word error is zero. [Open this example in the lab](metrics_page.html?example=omission#lab).

How might a recognizer come to omit a word in the first place? The next two chapters examine how a recognizer weighs expected word sequences against acoustic evidence. [Continue to n-gram language models](ngrams.html).
