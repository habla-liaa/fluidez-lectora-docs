# Controlled vocabulary

Generated from `vocabulary.ttl`. Do not edit directly.

Version: 0.5.0 · 160 concepts · 17 facets.

| ID | Preferred label | Definition | Broader IDs | Alternative labels |
|---|---|---|---|---|
| ablation | Ablation | Controlled removal or alteration of a component. | method | — |
| acceptance-confusion-matrix | Acceptance confusion matrix | Counts of true acceptance, true rejection, false acceptance and false rejection of a candidate transcription against a reference transcription, relative to the reading passage. | detection-performance | CM |
| acceptance-test | Acceptance test | Check tied to an explicit requirement or gate. | validation | — |
| analytical-evidence | Analytical evidence | Derivation under explicitly stated assumptions. | evidence | — |
| annotator-model | Annotator model | Probabilistic model generating human labels from an utterance under a scoring policy and rater parameters. | simulation-component | Human annotator model; Rater model |
| artifact | Artifact | Persisted output or input used in project work. | — | — |
| asr-deletion | ASR deletion | Recogniser omits a unit that was spoken. | asr-edit-error | — |
| asr-edit-error | ASR edit error | Discrepancy between recogniser output and what was said, expressed as substitution, deletion or insertion. | measurement-error | — |
| asr-error-simulation | ASR error simulation | Generating plausible recognition outputs from reference sequences without running a recogniser. | generative-simulation | — |
| asr-hallucination | ASR hallucination | Insertion of whole words or phrases with no acoustic basis. | asr-insertion | — |
| asr-hypothesis | ASR hypothesis | Word or phone sequence output by a speech recogniser for an utterance. | simulation-component | Automatic transcription (AT) |
| asr-insertion | ASR insertion | Recogniser outputs a unit that was not spoken. | asr-edit-error | — |
| asr-model | ASR channel model | Probabilistic model generating automatic transcripts or word decisions from an utterance. | simulation-component | ASR error model; Recognition channel |
| asr-substitution | ASR substitution | Recogniser outputs a different unit than the one spoken. | asr-edit-error | — |
| automatic-transcription-error | Automatic transcription error | Column-wise difference between candidate and reference transcription: omission (OA), insertion (IA) or substitution (SA); agreement is CA. | measurement-error | CA/OA/IA/SA; E_A |
| automaticity | Automaticity | Word recognition that proceeds quickly and with little attentional effort. | reader-construct | — |
| bag-of-words-match | Bag-of-words match | Alignment-free count of passage words found in the automatic transcription, each AT token used at most once. | method | BoW |
| balanced-error-rate | Balanced error rate | Arithmetic mean of the false acceptance and false rejection rates; undefined if either is. | detection-performance | BER |
| baseline | Baseline | Reference method against which another is compared. | method | Reference method |
| child-latent-state | Child latent state | Vector of person-level parameters of the reader model. | reader-construct | Reader parameters |
| child-speech-variability | Child speech variability | Age-dependent acoustic variability of children's speech that degrades recognition. | recognition-construct | — |
| computational-reading-model | Computational reading model | Implemented cognitive model of reading aloud or of reading acquisition. | method | — |
| configuration | Configuration | Versioned specification of execution parameters. | artifact | — |
| constraint | Constraint | Limit or restriction on allowable work. | — | — |
| control | Experimental control | Design element used to distinguish competing explanations. | — | — |
| controlled-vocabulary | Controlled vocabulary | Governed set of concepts with defined labels and relationships. | artifact | — |
| correct-reading | Correct reading | Production of the target word as expected, without deviation. | reading-event | — |
| correlated-label-error | Correlated label error | Statistical dependence between human and automatic labelling errors given the utterance. | measurement-error | — |
| count-error | Correct-word count error | Absolute difference between the number of correct words predicted from the candidate transcription and the number in the reference transcription. | metric | AE CM; AE pipeline |
| data-rights | Data rights | Permissions and restrictions governing data use. | constraint | — |
| decision | Decision | Documented choice between alternatives. | — | — |
| decoding-skill | Decoding skill | Ability to convert graphemes to phonemes and assemble a pronunciation. | reader-construct | Phonological recoding |
| detection-error | Detection error | Wrong word-level correct or incorrect decision by a human or automatic scorer. | measurement-error | — |
| detection-performance | Detection performance | Hit rate, false-alarm rate, precision, recall or F1 of word-level miscue decisions. | metric | Miscue detection F1 |
| developmental-dyslexia | Developmental dyslexia | Specific and persistent difficulty in accurate or fluent word reading. | reader-construct | Dyslexia |
| developmental-phase | Developmental phase | Discrete stage of word-reading development with characteristic error patterns. | reader-construct | — |
| disfluency | Disfluency | Interruption of the smooth flow of reading that may not change the words produced. | reading-event | — |
| effect-size | Effect size | Magnitude of a difference or association under a specified measure. | metric | — |
| evidence | Evidence type | Kind of support for a claim. | — | — |
| examiner-error | Examiner error | Discrepancy between a scorer's marking and the reference label, including administration errors. | measurement-error | Scorer mismarking |
| execution-lineage | Execution lineage | Trace of code, settings, environment and execution. | provenance | — |
| expectation-bias | Expectation bias | Tendency of a listener who knows the target to hear the expected word in an ambiguous realisation. | scoring-construct | Perceptual restoration |
| exploratory-evidence | Exploratory evidence | Observation from analysis not fixed in advance. | evidence | — |
| false-acceptance | False acceptance | Miscue labelled as correct. | detection-error | False accept; Missed miscue |
| false-acceptance-rate | False acceptance rate | FA / (FA + TR); undefined when the denominator is zero. | detection-performance | FAR |
| false-rejection | False rejection | Correct reading labelled as a miscue. | detection-error | False alarm |
| false-rejection-rate | False rejection rate | FR / (FR + TA); undefined when the denominator is zero. | detection-performance | FRR |
| false-start | False start | Partial production of a word that is abandoned and followed by a new attempt. | disfluency | Partial word |
| fluency-measurement | Fluency measurement | Procedures and statistics used to quantify oral reading fluency. | method | — |
| fluency-norm | Fluency norm | Population reference distribution of a fluency measure by grade or age. | artifact | Calibration target |
| fluency-rating-scale | Fluency rating scale | Rubric for rating fluency dimensions such as phrasing, smoothness and pace. | metric | Multidimensional fluency scale |
| form-effect | Passage form effect | Variation in measured fluency across nominally equivalent passages. | measurement-error | — |
| generative-alignment | True alignment | Three-sequence alignment that places each token where the simulation produced it; the alignment on which the project metrics are computed. | three-sequence-alignment | Generative alignment; Oracle alignment |
| generative-simulation | Generative simulation | Sampling synthetic data from an explicit probabilistic model to study how measures and estimators behave. | method | — |
| goodness-of-pronunciation | Goodness of pronunciation | Posterior-based score of how well spoken phones match a target pronunciation. | metric | GOP |
| grapheme-phoneme-knowledge | Grapheme-phoneme knowledge | Set and reliability of known grapheme-phoneme correspondences. | decoding-skill | GPC knowledge |
| held-out-evaluation | Held-out evaluation | Evaluation on inputs reserved from selection or tuning. | validation | — |
| hesitation | Hesitation | Disfluent silent or filled pause before or within a word. | disfluency, pause | — |
| hierarchical-rater-model | Hierarchical rater model | Model with latent true scores at one level and rater behaviour at another. | method | HRM |
| human-label | Human label | Word- or passage-level judgement produced by a human scorer. | simulation-component | — |
| hypothesis | Hypothesis | Proposed explanation or prediction that can be assessed. | objective | — |
| input-lineage | Input lineage | Trace of source inputs, versions and selection. | provenance | — |
| insertion-miscue | Insertion miscue | Production of a word that is not in the reference text. | miscue | — |
| inter-annotator-agreement | Inter-annotator agreement | Degree of agreement between independent raters on the same readings. | metric | Inter-rater reliability |
| intra-word-pause | Intra-word pause | Pause inside the production of a single word. | pause | — |
| language-variety-variant | Language-variety variant | Pronunciation that differs from a standard form because of the reader's dialect or accent rather than a reading error. | scoring-construct | Accent variant; Dialect variant |
| last-word-error | Last-word error | Distance in passage positions between the last word attempted according to the reference transcription and the last passage word matched by the candidate transcription. | metric | AE last |
| latent-class-annotation-model | Latent class annotation model | Model estimating true labels and per-annotator confusion matrices without a gold standard. | method | Dawid-Skene model |
| latent-reading-accuracy | Latent reading accuracy | Person parameter governing the probability of reading words correctly. | child-latent-state | Accuracy parameter |
| latent-reading-speed | Latent reading speed | Person parameter governing reading time, distinct from accuracy. | child-latent-state | Speed parameter |
| lexical-database | Lexical database | Resource giving word-level statistics such as frequency by grade. | artifact | — |
| lexical-quality | Lexical quality | Precision and coherence of a word's orthographic, phonological and semantic representations. | orthographic-knowledge | — |
| lexical-route | Lexical route | Reading a word by retrieving a stored pronunciation. | reader-construct | — |
| lexicality | Lexicality | Whether a stimulus is a real word or a pseudoword. | text-property | — |
| live-scoring | Live scoring | Scoring during the reading session without replay. | scoring-construct | — |
| manifest | Manifest | Structured inventory of selected inputs or outputs. | artifact | — |
| manual-correction | Manual correction | Human label for each reading-passage word (MC): correct (C) or incorrect (I) for a word attempt, decided from the manual transcription, the passage and what was heard; not spoken (NS) for a word the reader did not say. The rater's scoring policy acts here. | human-label | MC |
| manual-transcription | Manual transcription | Human transcription of what the reader said (MT): the tokens heard, without a correct/incorrect decision. | human-label | MT |
| many-facet-rasch-model | Many-facet Rasch model | Rasch model with additive facets such as rater severity. | method | MFRM |
| measured-evidence | Measured evidence | Result observed during actual evaluation. | evidence | — |
| measurement-error | Measurement error | Difference between an observed fluency measure or label and the quantity it targets. | — | — |
| method | Method | Procedure used to investigate or implement. | — | — |
| metric | Metric | Operationally defined quantity used for evaluation. | — | — |
| miscue | Miscue | Deviation of the produced reading from the reference text. | reading-event | Oral reading miscue; Reading error |
| miscue-annotation | Miscue annotation | Word-level labels of reading events aligned to a reference text. | artifact | — |
| miscue-detection | Miscue detection | Word-level decision on whether the child read the target correctly. | recognition-construct | Reading error detection |
| mispronunciation | Mispronunciation | Realisation of the target word with phonetic deviations. | miscue | — |
| model-based-wcpm | Model-based WCPM | Words correct per minute estimated from a latent speed-accuracy model rather than raw counts. | wcpm | — |
| multi-annotator-labels | Multi-annotator labels | Labels for the same readings from several independent annotators. | miscue-annotation | — |
| negative-control | Negative control | Condition expected not to produce the investigated effect. | control | — |
| non-response | Non-response | No attempt at the target word within the allowed time. | miscue | — |
| objective | Objective | Intended outcome or question to resolve. | — | — |
| offline-scoring | Offline scoring | Scoring from recordings with the possibility of replay. | scoring-construct | — |
| omission-miscue | Omission miscue | Target word not produced. | miscue | Skipped word |
| orthographic-consistency | Orthographic consistency | Degree to which spelling-sound mappings are predictable in a writing system or word. | text-property | Orthographic depth; Orthographic transparency |
| orthographic-knowledge | Orthographic knowledge | Word-specific stored spelling-sound representations that enable direct word recognition. | reader-construct | Orthographic lexicon; Sight-word knowledge |
| paired-control | Paired control | Comparison using matched or identical underlying units. | control | — |
| pause | Pause | Interval of silence between or within words. | reading-event | — |
| phone-error-rate | Phone error rate | Word error rate computed over phone units. | metric | PER |
| phone-recognition | Phone recognition | Recognition of phone sequences rather than words. | recognition-construct | — |
| prompt-conditioned-decoding | Prompt-conditioned decoding | Recognition constrained by, or prompted with, the reference text. | recognition-construct | Text-prompted ASR |
| protocol-freeze | Protocol freeze | Recorded point after which evaluation rules are fixed. | decision | — |
| provenance | Provenance | Information tracing origin and production of an artifact or result. | — | — |
| rasch-poisson-model | Rasch Poisson model | Multiplicative Poisson model for error counts or reading speed with person and text parameters. | method | — |
| rater-consistency | Rater consistency | Stability of a rater's decisions across repeated or similar cases. | scoring-construct | Intra-rater reliability |
| rater-discriminability | Rater discriminability | Ability of a rater to distinguish deviant from correct realisations. | scoring-construct | Rater sensitivity; d-prime |
| rater-severity | Rater severity | Tendency of a rater to label ambiguous realisations as errors. | scoring-construct | Rater criterion; Rater leniency; Strictness |
| read-speech-corpus | Read speech corpus | Collection of recorded oral readings with transcriptions or labels. | artifact | — |
| reader-construct | Reader construct | Latent skill, process or state of a child that shapes oral reading. | — | — |
| reader-model | Reader model | Probabilistic model generating an utterance from a reference text and a child latent state. | simulation-component | Child reading model |
| reading-accuracy-rate | Reading accuracy rate | Proportion of target words read correctly. | metric | — |
| reading-event | Reading event | Observable unit of what a child does at a position in the reference text. | — | — |
| reading-fluency | Reading fluency | Reading with accuracy, automaticity and appropriate prosody. | reader-construct | — |
| reading-prosody | Reading prosody | Phrasing, pausing, stress and intonation in oral reading. | reader-construct | Expressiveness |
| reading-span | Reading span | Alignment columns from the first to the last column with both a passage word and a reference-transcription token. Unread prefixes and suffixes are outside it; internal omissions are inside. | human-label | Human reading span |
| recognition-construct | Recognition construct | Property or process of automatic speech recognition applied to oral reading. | — | — |
| reference-label | Reference label | Best available label for real recordings, built from one or more annotators or a behavioural criterion. | simulation-component | Gold standard label |
| reference-text | Reference text | Text a child is asked to read aloud, with its word sequence and linguistic properties. | simulation-component | Passage; Reading passage (RP); Target text |
| repetition | Repetition | Re-reading of a word or sequence already produced. | disfluency | — |
| report | Report | Documented synthesis linked to evidence. | artifact | — |
| reported-evidence | Reported evidence | Claim attributed to an external source. | evidence | — |
| requirement | Requirement | Testable statement of required behavior or constraint. | objective | — |
| resource-budget | Resource budget | Bound on time, compute, storage or money. | constraint | — |
| scoring-construct | Scoring construct | Property or process of human scoring of oral reading. | — | — |
| scoring-policy | Scoring policy | Protocol rules defining which reading events count as errors. | scoring-construct | Scoring protocol; Scoring rules |
| self-correction | Self-correction | Repair of a miscue by the child, producing the target after an incorrect attempt. | reading-event | Repair |
| self-teaching | Self-teaching | Acquisition of word-specific orthographic knowledge through successful decoding. | reader-construct | Self-teaching mechanism |
| sequence-alignment | Sequence alignment | Minimum-edit alignment of a hypothesis to a reference, used to count edit operations. | method | — |
| shared-error-agreement | Shared error agreement | Within the reading span, at every column where the reference transcription differs from the passage, whether the candidate reproduces the reference token (correct diagnosis, CD) or not (detection error, DE). | detection-performance | CD/DE |
| signal-detection-rater-model | Signal detection rater model | Rater model separating discriminability from the decision criterion. | method | SDT rater model |
| simulated-evidence | Simulated evidence | Result from a constructed or synthetic source. | evidence | — |
| simulation-component | Simulation component | Part of the generative chain linking a reference text to human and automatic labels. | — | — |
| smoke-test | Smoke test | Small end-to-end or basic functionality check. | validation | — |
| sounding-out | Sounding out | Audible sequential decoding of a word's sublexical units. | disfluency | Syllabic reading; Syllable-by-syllable reading |
| speed-accuracy-model | Speed-accuracy model | Hierarchical model with correlated latent speed and accuracy and item-level time and difficulty parameters. | method | — |
| standard-error-of-measurement | Standard error of measurement | Standard deviation of observed scores around a person's true score. | uncertainty | SEM |
| stochastic-edit-transducer | Stochastic edit transducer | Probabilistic model of insertions, deletions and substitutions mapping one sequence to another. | method | Learned string edit distance |
| sublexical-route | Sublexical route | Reading a word by assembling a pronunciation from sublexical units. | reader-construct | — |
| substitution-miscue | Substitution miscue | Production of a different word or pseudoword in place of the target word. | miscue | Word substitution |
| target-text-bias | Target-text bias | Pull of a recogniser toward the expected text, which can turn real miscues into accepted target words. | recognition-construct | Language-model bias; Prompt bias |
| text-difficulty | Text difficulty | Passage-level parameter affecting accuracy, speed and prosody. | text-property | Passage difficulty |
| text-property | Text property | Characteristic of a reference text or word that affects reading or scoring. | — | — |
| three-sequence-alignment | Three-sequence alignment | Column alignment of reading passage, manual transcription and automatic transcription, with gaps, from which per-column labels are derived. | sequence-alignment | RP-MT-AT alignment; Triple alignment |
| timed-probe-censoring | Timed-probe censoring | Truncation of a reading by the time limit of a timed probe, affecting counts and the scoring of the last word. | measurement-error | — |
| timed-reading-probe | Timed reading probe | Assessment in which a child reads a passage aloud for a fixed time, typically one minute. | fluency-measurement | CBM-R probe; Curriculum-based measurement of reading |
| token-ambiguity | Token ambiguity | Degree to which a realisation is hard for any rater to classify as correct or incorrect. | scoring-construct | Annotation item difficulty |
| transcription-coverage | Transcription coverage | Share of annotated passage words (the passage words in the reading span, internal omissions included) that have a non-empty candidate token, correct or not. | metric | Coverage |
| transposition-miscue | Transposition miscue | Reading adjacent target words in reversed order. | miscue | — |
| true-acceptance | True acceptance | Word read correctly according to MT and matched by the automatic transcription (TA). | acceptance-confusion-matrix | TA |
| true-event-label | True event label | Label derived directly from a simulated utterance, against which human and ASR labels are compared. | simulation-component | Simulated ground truth |
| true-rejection | True rejection | Word read incorrectly according to MT and not matched by the automatic transcription, or an insertion shared by MT and AT (TR). | acceptance-confusion-matrix | TR |
| uncertainty | Uncertainty estimate | Quantification of variability or precision of an estimate. | metric | — |
| utterance | Utterance | Record of what the child actually produced for a reference text, including word realisations, reading events and timings. | simulation-component | — |
| validation | Validation | Procedure assessing compliance with a defined criterion. | — | — |
| wcpm | Words correct per minute | Number of words read correctly in a timed reading, scaled to one minute. | metric | ORF score; Oral reading fluency score; WCPM |
| word-annotation | Word annotation | Correct/incorrect mark at each reading-passage word in a comparison (z_k): the side's own decision when it has one (the manual correction for the human), otherwise C if the token equals the passage word. | human-label | C/I annotation |
| word-error-rate | Word error rate | Sum of substitutions, deletions and insertions divided by reference length. | metric | WER |
| word-familiarity | Word familiarity | Child-specific strength of the orthographic representation of a given word. | orthographic-knowledge | — |
| word-frequency | Word frequency | Frequency of a word in a reference corpus, possibly specific to a grade level. | text-property | — |
| word-length | Word length | Number of letters, graphemes or syllables of a word. | text-property | — |
