# Alignment algorithms

Word alignment connects a passage to an observed reading or transcript. Different algorithms answer different questions. One may explain the edits across a full passage, while another may find only the best shared fragment.

## Interactive alignment

<!-- alignment-workbench -->

## How the matrix works

Let $A=(a_1,\dots,a_m)$ be the reference and $B=(b_1,\dots,b_n)$ the observed sequence. Row $i$ and column $j$ represent prefixes of those lengths. The row or column marked ∅ represents an empty prefix. A diagonal move pairs words, a downward move consumes a reference word, and a move to the right consumes an observed word.

**Traceback** follows the chosen predecessor of each cell to recover a correspondence. Tied scores can yield different alignments. For the edit and linear scoring methods here, ties favour the diagonal, then deletion, then insertion, then a swap. Local alignment picks the first best endpoint in row order. The highlighted cells show one chosen path or, for the matching-block method, the selected matches.

With $A=$ *la luna* and $B=$ *la nueva luna*, unit-cost Levenshtein pairs *la* with *la*, inserts *nueva*, and pairs *luna* with *luna*. The total cost is one. The three moves visit $(1,1)$, $(1,2)$, and $(2,3)$. Load **One inserted word** to follow this example.

The exercise splits on whitespace and compares tokens exactly after Unicode normalization. Case, punctuation, and diacritics therefore matter. The [assessment lab](metrics_page.html) uses its own tokenization and a three-sequence alignment to calculate reading metrics.

## Edit distance and transpositions

### Levenshtein

Use Levenshtein to minimize the total cost of turning the full reference into the full observed sequence. Let $d$ be the deletion cost, $u$ the insertion cost, and $s$ the cost of substituting unequal words. Define $c_{ij}=0$ if $a_i=b_j$ and $c_{ij}=s$ otherwise. The boundaries are $D_{0,0}=0$, $D_{i,0}=id$, and $D_{0,j}=ju$.

$$D_{ij}=\min\left\{\begin{array}{l}
D_{i-1,j-1}+c_{ij} \\
D_{i-1,j}+d \\
D_{i,j-1}+u
\end{array}\right..$$

Read the result at $D_{m,n}$. If a substitution costs three and deletion and insertion cost one each, the best path can replace a word with two separate operations at a cost of two. When all three costs are one, the result counts edits. Filling and keeping the full traceback takes $O(mn)$ time and space for nonempty sequences. [Levenshtein](bibliography.html#levenshtein1965) · [Wagner and Fischer](bibliography.html#wagnerfischer1974)

### Optimal string alignment

Optimal string alignment (OSA) adds a fourth choice to the Levenshtein recurrence. If $i,j\ge2$, $a_{i-1}=b_j$, and $a_i=b_{j-1}$, the algorithm may swap the two adjacent words for cost $t$.

$$D_{ij}=\min\left\{\begin{array}{l}
D_{i-1,j-1}+c_{ij} \\
D_{i-1,j}+d \\
D_{i,j-1}+u \\
D_{i-2,j-2}+t
\end{array}\right..$$

The fourth term applies only when the two words cross-match. That move consumes both words in each sequence at once. For *hoy sale el sol* and *sale hoy el sol*, it explains the changed order with one edit at unit cost. OSA restricts edits involving swapped material. Its time and space are $O(mn)$. [Damerau](bibliography.html#damerau1964) · [van der Loo](bibliography.html#vanderloo2014)

### Damerau–Levenshtein

The unrestricted variant can combine a transposition with edits between the swapped words. Let $p<i$ be the last reference occurrence of $b_j$ and $q<j$ the last observed occurrence of $a_i$. When both exist, add this candidate to the three Levenshtein choices.

$$D_{p-1,q-1}+(i-p-1)d+t+(j-q-1)u.$$

This jump deletes any intervening reference tokens, swaps the two remaining endpoints, and inserts any intervening observed tokens. The recurrence used here takes nonnegative weights satisfying $2t\ge u+d$. At unit cost, *tarde llegó* can become *llegó muy tarde* with a swap and an insertion, costing two. OSA costs three for the same pair. The full matrix takes $O(mn)$ time with constant-time average token lookup. It uses $O(mn+\sigma)$ space, where $\sigma$ is the number of distinct reference tokens. [Lowrance and Wagner](bibliography.html#lowrancewagner1975)

## Global and local scoring

### Needleman–Wunsch

Needleman–Wunsch gives the best score over **both full sequences**. Let $v_{ij}$ be the match reward if $a_i=b_j$ or the mismatch score otherwise, and let $g$ be the gap score per word. Start with $H_{0,0}=0$, $H_{i,0}=ig$, and $H_{0,j}=jg$.

$$H_{ij}=\max\left\{\begin{array}{l}
H_{i-1,j-1}+v_{ij} \\
H_{i-1,j}+g \\
H_{i,j-1}+g
\end{array}\right..$$

Read $H_{m,n}$ and trace back to the origin. Words at the beginning and end contribute to the score. That makes this method useful when both ends are part of the reading task. Time and space are $O(mn)$ for the full matrix. [Needleman and Wunsch](bibliography.html#needlemanwunsch1970)

### Smith–Waterman

Local alignment rewards a matching **span** inside each sequence. This linear-gap version uses the same $v_{ij}$ and $g$, starts with zeros on both boundaries, and allows the score to restart at zero.

$$H_{ij}=\max\left\{\begin{array}{l}
0 \\
H_{i-1,j-1}+v_{ij} \\
H_{i-1,j}+g \\
H_{i,j-1}+g
\end{array}\right..$$

Trace back from $\max_{i,j}H_{ij}$ until the score reaches zero. The end words outside the selected spans remain outside the alignment. With the default weights, *ayer la niña lee en casa* and *bueno la niña lee rápido* share the local span *la niña lee*, scoring six. Needleman–Wunsch scores three because it accounts for both complete sequences. This matrix takes $O(mn)$ time and space. [Smith and Waterman](bibliography.html#smithwaterman1981)

### Gotoh affine gap alignment

An affine gap scores the first skipped word differently from each additional one. A gap of length $\ell\ge1$ has score $G(\ell)=o+(\ell-1)e$, where $o$ is the opening score and $e$ the extension score. Three matrices record the best score ending with a pair ($M$), a deletion ($X$), or an insertion ($Y$).

$$\begin{array}{l}
M_{ij}=\max(M_{i-1,j-1},X_{i-1,j-1},Y_{i-1,j-1})+v_{ij},\\
X_{ij}=\max(M_{i-1,j}+o,\ X_{i-1,j}+e,\ Y_{i-1,j}+o),\\
Y_{ij}=\max(M_{i,j-1}+o,\ X_{i,j-1}+o,\ Y_{i,j-1}+e).
\end{array}$$

Set $M_{0,0}=0$ and all unreachable states to $-\infty$. The final score is $\max(M_{m,n},X_{m,n},Y_{m,n})$. Traceback follows both the cell and its state. This version permits an insertion immediately after a deletion, or vice versa, with a new opening score.

With $o=-3$ and $e=-1$, a three-word skipped phrase scores $-5$ for the gap. A linear gap score of $-3$ per word gives $-9$. This difference can affect whether the algorithm aligns an omission as a single missed span. The three full matrices take $O(mn)$ time and space. [Gotoh](bibliography.html#gotoh1982)

## Subsequences and matching blocks

### Longest common subsequence

The longest common subsequence (LCS) keeps as many **identical words in the same order** as possible. Its selected words may be separated by gaps. Set $L_{i,0}=L_{0,j}=0$.

$$L_{ij}=\begin{cases}
1+L_{i-1,j-1} & \text{if } a_i=b_j,\\
\max(L_{i-1,j},L_{i,j-1}) & \text{otherwise.}
\end{cases}$$

The length is $L_{m,n}$. The path recovers the chosen words and skips those that do not belong to that subsequence. There may be several subsequences of the same length. The displayed matrix uses $O(mn)$ time and space. Hirschberg gives a linear-space alternative for recovering a subsequence. [Hirschberg](bibliography.html#hirschberg1975)

### Greedy matching blocks

Greedy matching blocks take the longest **contiguous** match, then repeat the search on the sequences to its left and right. The matrix records suffix length using $C_{i,0}=C_{0,j}=0$ and the rule

$$C_{ij}=\begin{cases}
1+C_{i-1,j-1} & \text{if } a_i=b_j,\\
0 & \text{otherwise.}
\end{cases}$$

Within a subproblem, limit each suffix to the lengths of its prefixes inside that subproblem. Choose the largest remaining block length. Break ties by the earliest start in $A$, then the earliest in $B$. If the selected blocks cover $M$ tokens in each sequence, the similarity is $2M/(m+n)$ when $m+n>0$, and one when both are empty.

For *el sol vuelve muy pronto* and *muy pronto el gran sol ya vuelve*, the greedy method anchors *muy pronto* and returns $4/12$ similarity. LCS keeps *el sol vuelve* and reports length three. The two values answer different questions. This teaching implementation follows the block-selection idea of Python’s SequenceMatcher and uses exact tokens without junk filtering. It stores a dense $O(mn)$ suffix matrix and can rescan subregions for each chosen block, up to $O(mn\min(m,n))$ time. [Python's SequenceMatcher](bibliography.html#pythonsequencematcher)

## Bounded edit distance

### Banded Levenshtein

When the question is whether at most $k$ word edits are needed, run the unit-cost Levenshtein recurrence only in the band $\lvert i-j\rvert\le k$. Assign $+\infty$ to the cells outside it.

$$D_{ij}=\begin{cases}
\min\left\{\begin{array}{l}D_{i-1,j-1}+\mathbf{1}[a_i\ne b_j]\\ D_{i-1,j}+1\\ D_{i,j-1}+1\end{array}\right. & \lvert i-j\rvert\le k,\\
+\infty & \lvert i-j\rvert>k.
\end{cases}$$

Use the usual unit-cost boundary values within the band. A path with at most $k$ edits cannot leave this band, because the row and column difference counts the net effect of insertions and deletions. If $D_{m,n}\le k$, the returned distance is exact. Otherwise report **more than $k$**. With two repeated words, a budget of one fails and a budget of two recovers both insertions.

At most $2k+1$ cells per row are visited by the recurrence. The exercise allocates a dense matrix so it can also display skipped cells. A compact implementation stores only the band. [Ukkonen](bibliography.html#ukkonen1985)

## Choosing a method

| Question | Method | Output |
| --- | --- | --- |
| How many edits explain the entire reading? | Levenshtein | Minimum cost and an edit path |
| Can reordered words count as one operation? | OSA or Damerau–Levenshtein | Minimum cost with restricted or unrestricted swaps |
| How well do the full sequences align? | Needleman–Wunsch | Maximum global score and path |
| Where is the strongest shared fragment? | Smith–Waterman | Maximum local score and the selected spans |
| Should a skipped phrase cost less than isolated omissions? | Gotoh | Global score with separate opening and extension costs |
| Which equal words can stay in order? | LCS | Subsequence length and one set of words |
| Which unchanged runs make the differences easiest to see? | Greedy matching blocks | Contiguous blocks and a similarity ratio |
| Is the edit distance within a fixed budget? | Banded Levenshtein | Exact distance within the budget or a threshold result |

[Browse the alignment methods bibliography](bibliography.html?topic=alignment).
