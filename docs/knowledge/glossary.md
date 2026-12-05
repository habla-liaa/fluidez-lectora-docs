# Reading assessment glossary

The terms below distinguish what the child did, what the human rater heard and scored, and what the automatic system reported.

## Reading behaviour

| Term | Meaning |
| --- | --- |
| Oral reading fluency | Reading aloud with accuracy, automaticity, and appropriate prosody. |
| Decoding | Using knowledge of the writing system to work out how to pronounce a word. |
| Automaticity | Recognizing a word quickly with little effort. |
| Prosody | Phrasing, rhythm, stress, and intonation in the reading. |
| Miscue | A departure from the target in oral reading, such as a skipped or substituted word. |
| Disfluency | An interruption to the flow of reading, such as a hesitation or repetition. |
| Non-response | A position where the reader produces no word after a pause. The model distinguishes this from skipping a word without a pause. |
| Mispronunciation | A production of the target word with a pronunciation deviation. A different word is a substitution. |
| False start | A partial or abandoned attempt before the next production. |
| Self-correction | An attempt in which the reader repairs an initial error. |

## Human scoring

| Term | Meaning |
| --- | --- |
| Manual transcription (MT) | The human record of the spoken tokens, including disfluencies under a verbatim protocol. |
| Manual correction (MC) | The human’s scoring decision for a passage position. The model uses C for correct, I for incorrect, and NS when no word was spoken. |
| Scoring policy | Instructions that determine what counts as correct, including how to handle repairs, waits, and pronunciation variants. |
| Rater severity | How strict a rater is when applying scoring criteria. |
| Rater lapse | A chance reversal of a scoring decision on a spoken word in the model. |
| Timed probe | A reading task with a fixed maximum duration. |
| Words correct per minute (WCPM) | Correct words scaled to one minute using the elapsed reading time. |
| Passage form effect | A change in the measured score associated with the passage used for assessment. |
| Inter-rater agreement | How often independent raters applying a protocol agree on the same readings. |

## Automatic assessment

| Term | Meaning |
| --- | --- |
| Automatic speech recognition (ASR) | A system that converts speech into a sequence of tokens. Its output is the automatic transcription (AT). |
| Target-text bias | The tendency of a recognizer informed by the passage to output expected words even when the utterance differs. |
| Recognition edit | An automatic insertion, omission, or substitution relative to the reference transcript. |
| Alignment | A column-by-column correspondence between the passage and the transcripts. |
| True alignment | The correspondence known to the simulator because it records where each token was generated. |
| Reading span | The interval between the first and last alignment columns with both a passage word and a reference transcript token. |
| False acceptance | The system accepts a word that the scoring reference marks incorrect. |
| False rejection | The system rejects a word that the scoring reference marks correct. |
| Coverage | The fraction of annotated passage positions for which the system provides a candidate word. |

[Metrics](metrics.html) gives the full rules and formulas for comparing systems.

## Sequence alignment methods

| Term | Meaning |
| --- | --- |
| Edit distance | The minimum total cost of operations that transform one sequence into the other. Levenshtein uses insertions, deletions, and substitutions. |
| Transposition | An exchange of adjacent tokens. Optimal string alignment (OSA) restricts how the swapped material can be edited. Unrestricted Damerau–Levenshtein allows further edits. |
| Global alignment | A correspondence that accounts for both complete sequences, including their ends. |
| Local alignment | A correspondence between two selected spans. It can recover a shared fragment and leave the surrounding words outside the alignment. |
| Longest common subsequence (LCS) | The largest number of identical tokens that can be kept in order in both sequences. Selected tokens may be separated by gaps. |
| Matching block | A run of contiguous tokens shared by both sequences. Trama’s teaching version of SequenceMatcher chooses a longest block first and then searches the regions on either side. |
| Affine gap cost | A cost that charges once to open a gap and separately for each additional token. It can distinguish a skipped phrase from several isolated omissions. |
| Banded alignment | A search restricted to cells near the diagonal. With unit edit costs, a band of width `k` on either side of the diagonal can determine whether edit distance exceeds `k`. |
| Traceback | Following stored decisions through the matrix to recover token matches, gaps, and other operations. |

[Alignment methods bibliography](bibliography.html?topic=alignment)
