Bibliographic review: probabilistic modeling of children's oral reading and its automatic assessment
The literature relevant to this problem is distributed across several research communities: reading psychology, developmental psycholinguistics, educational assessment, automatic reading tutors, speech recognition, and statistical modeling of human annotations.

One particularly useful term for searching the literature is oral reading miscues. A miscue is a deviation from the expected reading and can include substitutions, omissions, repetitions, partial words, sounding out, hesitations and self-corrections.

I would organize the research around three separate probabilistic models. The distinction between them is important because a reading error, a human scoring error and a speech recognition error are fundamentally different events.
1. General modeling framework
Reference text — \(T\)
Words, syllables, linguistic properties

Model 1 — Child reading model
\(P(U\mid T,\theta_R)\)Reading development, speed, decoding, errors, disfluencies

Actual utterance — \(U\)
Words, phonemes, repetitions, partial words and timings
Model 2

Human annotator
\(P(H\mid U,T,\theta_H)\)Severity, permissiveness, consistency

Model 3

ASR system
\(P(A\mid U,T,\theta_A)\)Deletions, substitutions, insertions


Human annotation

\(H\)



ASR transcript

\(A\)



Evaluation of automatic reading assessment
Word-level decisions, reading rate, accuracy, false acceptance, false rejection, WCPM error

The joint probabilistic model could be expressed as
\[
\begin{aligned}
&P(U,H,A\mid T,\theta_R,\theta_H,\theta_A)\\
&=P(U\mid T,\theta_R)\\
&\quad \times P(H\mid U,T,\theta_H)\\
&\quad \times P(A\mid U,T,\theta_A).
\end{aligned}
\]

Here, I am treating the utterance as an ideal representation of everything the child actually produced, including acoustic and temporal information. Conditional independence between the human annotator and the ASR is a proposed modeling assumption.

This decomposition would allow us to simulate different combinations of children, annotators and recognition systems, and investigate how each contributes to the final reading-fluency measurement.

2. Model 1 — How children generate oral readings
\[
P(U\mid T,\theta_R)
\]

This model should capture both the development of reading ability and the particular linguistic mistakes that a child is likely to make.
2.1. Papers directly modeling and predicting reading mistakes
These are probably the closest papers to the proposed generative model.
Reference	Contribution to our model
Mostow et al. (2002). Predicting oral reading miscues. ICSLP.	Extremely relevant. Uses a database of more than 100,000 reading mistakes to predict which incorrect words children are likely to produce given a reference word.  isca-archive.org
Fogarty et al. (2001). Mining a database of reading mistakes: For what should an automated Reading Tutor listen?. AIED.	Learns 225 context-dependent rules from 70,000 mistakes, modeling grapheme-to-phoneme decoding errors. Useful for generating realistic phonetic errors.  Robotics Institute Carnegie Mellon University
Banerjee, Beck & Mostow (2003). Evaluating the Effect of Predicting Oral Reading Miscues. Eurospeech.	Combines memorized error distributions with models that generalize to previously unseen words. Studies the effect on automatic miscue detection.  Robotics Institute Carnegie Mellon University
Black et al. (2007). Automatic detection and classification of disfluent reading miscues in young children's speech for the purpose of assessment. Interspeech.	Models sounding out, hesitations, whispering, elongated onsets and questioning intonation. Particularly relevant for generating beginner readers.  doi.org
Vidal et al. (2025). Improving Automatic Speech Recognition for Children's Reading Assessment with Disfluency-aware Language Models. Interspeech.	Our existing research direction: synthetic generation of Spanish disfluencies using disfluentES, followed by estimation of a language model. A natural starting point for the simulator.  isca-archive.org

Mostow et al. (2002) and Fogarty et al. (2001) deserve special attention. They explicitly study how to predict the errors that a child will produce, rather than merely how to detect them.
2.2. Computational models of reading development
The previous papers provide empirical models of errors. The following papers provide theories about why the distributions of errors change as children learn to read.
Reference	Contribution
Perry, Ziegler & Zorzi (2007). Nested incremental modeling in the development of computational theories: The CDP+ model of reading aloud. Psychological Review.	Computational model combining lexical recognition and sublexical decoding.  pubmed.ncbi.nlm.nih.gov
Ziegler, Perry & Zorzi (2014). Modelling reading development through phonological decoding and self-teaching: implications for dyslexia.	Models the acquisition of orthographic knowledge through reading experience. Starts with a limited set of grapheme–phoneme correspondences and progressively learns words.  PubMed Central (PMC)
Pritchard et al. (2018). A Computational Model of the Self-Teaching Hypothesis Based on the Dual-Route Cascaded Model of Reading. Cognitive Science.	Computational implementation of the transition from phonological decoding to sight-word reading, including contextual information. Source code available.  Wiley Online Library
Ziegler, Perry & Zorzi (2020). Learning to Read and Dyslexia: From Theory to Intervention Through Personalized Computational Models.	Simulates individual developmental trajectories using orthographic knowledge, phonological skills and vocabulary as separate dimensions.  PubMed Central (PMC)

The dual-route perspective suggests a useful way of conceptualizing the reading generator:
Written word: mariposa


Sublexical route
Sequential decodingma ... ri ... po ... sa
Slow, effortful, susceptible to partial-word errors

Lexical route
Word recognitionmariposa
Rapid retrieval of a familiar word's pronunciation



Produced utterance
Conceptual simplification of dual-route theories, not an exact reproduction of their computational architectures.
A beginner reader depends more heavily on sequential decoding, while increasing lexical knowledge facilitates automatic recognition. The relative contribution of these mechanisms also depends on the particular word.
2.3. Empirical studies of Spanish-speaking children
I would prioritize these over English-language studies when estimating actual probabilities. Spanish has a relatively transparent orthography, which affects the distribution of reading errors and the development of speed.
Reference	Variables and observations
Goikoetxea (2006). Reading errors in first- and second-grade readers of a shallow orthography: Evidence from Spanish. British Journal of Educational Psychology.	Seven error categories, context-dependent consonants, letter confusions and syllable frequency. 90 children in grades 1 and 2.  PubMed
Davies, Cuetos & Glez-Seijas (2007). Reading development and dyslexia in a transparent orthography: A survey of Spanish children. Annals of Dyslexia.	Word length, frequency, orthographic neighborhood and their interactions with reading ability. Reading speed emerges as particularly informative.  PubMed
Álvarez-Cañizo, Suárez-Coalla & Cuetos (2018). The role of sublexical variables in reading fluency development among Spanish children. Journal of Child Language.	Syllable structure, syllable frequency, context-dependent graphemes and acquisition of orthographic representations.  PubMed
Álvarez-Cañizo et al. (2020). Development of reading prosody in school-age Spanish children: A longitudinal study. Journal of Research in Reading.	Longitudinal data from grades 1–3. Reading accuracy, word duration, pause frequency, pause duration, word frequency and intonation.  doi.org
Orthographic learning in Spanish children (2015). Journal of Research in Reading.	Measures how repeated exposure reduces the effect of word length on reading times. Includes 102 children from grades 2–6.  Wiley Online Library

The longitudinal study by Álvarez-Cañizo et al. is especially useful because it addresses several dimensions simultaneously: accuracy, timing and reading development.
2.4. Development of timing, pauses and prosody
Reference	Contribution
Schwanenflugel et al. (2004). Becoming a Fluent Reader: Reading Skill and Prosodic Features in the Oral Reading of Young Readers.	Connects reading competence with measurable temporal and prosodic features.  PubMed Central (PMC)
Godde, Bailly & Bosse (2022). Pausing and breathing while reading aloud: Development from 2nd to 7th grade in French speaking children. Reading and Writing.	Studies 295 children and 20 adults, measuring pause position, duration, frequency and breathing coordination. Useful for parameterizing the temporal component.  lead.ube.fr
Bailly et al. (2022). Automatic assessment of oral readings of young pupils. Speech Communication.	Combines counts of reading events with timing and prosodic measures to predict multidimensional human ratings.  sciencedirect.com

2.5. Proposed dimensions of the child reading model
Based on these studies, I would avoid representing reading ability with just one parameter. Two children can have the same number of correct words per minute while exhibiting very different reading behaviors.
Dimension	Example parameters
Decoding accuracy	Probability of correct grapheme-to-phoneme conversion
Lexical automaticity	Probability of recognizing a whole word
Articulation speed	Syllables or phonemes per second
Hesitation	Probability and duration of pauses
Syllabic reading	Probability of decoding a word syllable by syllable
Repetition	Probability of repeating a word or preceding sequence
Partial realization	Probability of producing an incomplete word
Omission	Probability of skipping a word or sequence
Substitution	Probability of producing another word or pseudoword
Self-correction	Probability of detecting and repairing a mistake
Prosody	Phrasing, rhythm, stress and intonation

These are proposed simulator dimensions, not necessarily statistically independent cognitive abilities.

For each reference word, the event distribution could depend on both the child and the word:
\[
P(e_i\mid \boldsymbol{\theta}_R,\mathbf{x}_i,h_i)
\]

where \(\mathbf{x}_i\) contains linguistic properties of the word and \(h_i\) contains the recent reading history.

A simple implementation could use multinomial logistic models for event selection, followed by a duration model and a probabilistic sequence of phonemes or syllables.
Illustrative reading development model
Hypothetical probabilities, not empirical estimates from the papers. Each bar describes an exclusive word-level outcome for this simplified example.Beginning reader
30%

30%

18%

10%





Developing reader
62%

15%

10%






Fluent reader
94%









Fluent correct


Syllabic correct


Repaired error


Substitution


Incomplete word


Omission



In a more realistic simulator, hesitation, repetition and syllabification could occur together. Therefore, a sequence of events would be preferable to one categorical draw per word.

3. Model 2 — How human annotators evaluate oral reading
\[
P(H\mid U,T,\theta_H)
\]

There is a surprisingly relevant literature on the errors made by human assessors themselves.

We should distinguish three processes:
- Scoring policy: what constitutes a correct reading according to the assessment protocol.
- Severity: how strictly an annotator applies that criterion.
- Reliability: how consistently the annotator perceives, interprets and labels what happened.
An annotator can be very strict but highly reliable, or permissive but inconsistent. These should be independent parameters in the simulator.
3.1. Empirical studies of human annotation
Reference	Contribution
Reed et al. (2019). Accuracy in Identifying Students' Miscues during Oral Reading: A Taxonomy of Scorers' Mismarkings. Reading and Writing.	Probably the most important paper for this model. Analyzes 15,051 words from 108 readings, identifying 929 scoring discrepancies belonging to 37 different categories.  eric.ed.gov
Cummings et al. (2014). Examiner error in curriculum-based measurement of oral reading. Journal of School Psychology.	Studies errors introduced by the human examiner during the administration and scoring of reading assessments.  PubMed
Cleuren et al. (2008). Children's Oral Reading Corpus (CHOREC): Description and Assessment of Annotator Agreement. LREC.	Analyzes agreement between annotators across phonetic transcription, orthographic transcription, reading errors and reading strategies. Includes 130 hours of recordings from 400 children.  aclanthology.org
Gao et al. (2025). Rethinking Reading Miscue Annotation Protocol: Insights from Re-examining Dutch Child Reading Annotation. SLaTE.	Studies ambiguities in labeling successive attempts, reduced pronunciations, disfluencies and phonetic mistakes. Particularly relevant for defining ambiguous cases.  isca-archive.org
Human and Automated Assessment of Oral Reading Fluency (2013). Journal of Educational Psychology.	Compares automatic scores with multiple expert human assessors, providing a human-agreement baseline against which automatic systems can be evaluated.  eric.ed.gov
Bai et al. (2021). An ASR-based Reading Tutor for Practicing Reading Skills in the First Grade: Improving Performance through Threshold Adjustment.	Compares human annotations with automatic decisions for 11,849 words from 38 children, investigating decision thresholds and misclassifications.  isca-archive.org

Some particularly interesting findings:
98%
Of passages exhibited disagreement about the total number of correct words.
Reed et al. (2019)

37
Different categories of human scoring mistakes identified.
Reed et al. (2019)

86.4–98.6%
Agreement between human annotators, depending on annotation tier.
Cleuren et al. (2008)

0.72–0.97
Cohen's kappa across different annotation tiers.
Cleuren et al. (2008)


These figures come from different experiments and annotation protocols, so they should not be compared directly.

eric.ed.gov+1

3.2. Standardized criteria for deciding whether a word is correct
An important complementary resource is the DIBELS 8th Edition Administration and Scoring Guide, University of Oregon.

DIBELS is particularly relevant because it explicitly defines how oral reading errors should be translated into a words-correct-per-minute score. For example, it penalizes omissions, substitutions and hesitations exceeding three seconds, while allowing sufficiently rapid self-corrections.

charts.intensiveintervention.org+1

For our model, we could represent different scoring policies as follows:
Actual reading of mariposa	Permissive	Intermediate	Strict
mariposa	C	C	C
mari ... posa	C	C	I
ma ... ri ... po ... sa	C	I	I
mari ... mariposa	C	C	I
mariposo ... mariposa	C	C	I
mariposa, with minor pronunciation deviation	C	C	I
mariposo	I	I	I
maripo...	I	I	I
Omitted word	I	I	I

Illustrative scoring policies proposed for the simulator, not official DIBELS scoring rules. In practice, timing and pronunciation context would influence some of these decisions.The strictness parameter becomes particularly important for readers who are still developing fluency. Most words produced by a skilled reader will not generate much disagreement.
3.3. Statistical models of annotator behavior
There are established mathematical frameworks for modeling human annotators outside the reading-fluency literature.
Reference	Contribution
Dawid & Skene (1979). Maximum Likelihood Estimation of Observer Error-Rates Using the EM Algorithm. Applied Statistics.	Estimates the confusion matrix of each annotator, even when the true labels are unknown. Fundamental for modeling human reliability.
Linacre (1991). Constructing Measurement with a Many-Facet Rasch Model.	Separately models student ability, item difficulty and annotator severity. Directly relevant to the permissiveness parameter.
Eckes (2015). Introduction to Many-Facet Rasch Measurement.	Detailed textbook on estimating rater severity, consistency and other effects in human-scored educational assessments.
Whitehill et al. (2009). Whose Vote Should Count More: Optimal Integration of Labels from Labelers of Unknown Expertise. NeurIPS.	Jointly estimates annotation difficulty, annotator expertise and latent true labels. Known as GLAD.

Dawid–Skene is useful for categorical annotation errors, whereas the Many-Facet Rasch Model explicitly introduces the notion of severity.

Royal Statistical Society+3

3.4. Proposed probabilistic annotator model
Let \(q_i\) represent a continuous measure of the quality of the actual realization of word \(i\).

Let \(s_j\) represent the severity of annotator \(j\), and \(\beta_j\) represent their decision consistency.

We could model the probability of acceptance as
\[
P(H_{ij}=C\mid q_i)
=
\sigma\left(\beta_j(q_i-s_j)\right),
\]

where \(\sigma\) is the logistic function.
Interactive human annotator model

Permissive

Selected annotator

Strict


Severity
0.50



Permissive
Strict
Decision consistency
14




Probability of accepting different hypothetical realizationsClearly correct



100%

Syllabic reading



89%

Ambiguous pronunciation



33%

Partial word



1%

Clearly incorrect



0%

Illustrative model. Realization quality values and parameters are not fitted to empirical data.
A more complete model would replace the single quality variable with multiple characteristics:
\[
q_i=\boldsymbol{w}^{\mathsf T}\boldsymbol{x}_i
\]

For example, the feature vector could include phonetic distance from the reference word, duration, self-correction latency, syllabification, completeness and acoustic ambiguity.

The weights could also be annotator-dependent. This would allow us to model annotators who penalize slow reading but tolerate pronunciation deviations, and others who behave in exactly the opposite way.

4. Model 3 — How an ASR generates a transcription
\[
P(A\mid U,T,\theta_A)
\]

For this model, there is an established research area called ASR error simulation.

Instead of actually generating audio and processing it with different speech recognition systems, we can learn a probabilistic transformation between the actual utterance and the recognized utterance.
4.1. Probabilistic simulation of ASR errors
Reference	Contribution
Schatzmann et al. (2007). Error simulation for training statistical dialogue systems. ASRU.	Statistical simulation of recognition errors, context-dependent acoustic confusions and confidence scores.
Wang et al. (2020). Data Augmentation for Training Dialog Models Robust to Speech Recognition Errors. ACL Workshop.	Generates ASR errors using learned n-gram confusion matrices. Explicitly addresses how to simulate different target WER levels.
Ristad & Yianilos (1998). Learning String-Edit Distance. IEEE TPAMI.	Mathematical framework for learning stochastic insertion, deletion and substitution operations from pairs of sequences. Applicable to both the ASR and child reading models. Open manuscript.


SciSpace+2
The paper by Wang et al. is particularly interesting because it addresses almost exactly what we want: generating synthetic transcripts with realistic recognition mistakes at configurable error rates.

Their method aligns reference transcriptions and ASR hypotheses to estimate n-gram confusion frequencies. New erroneous transcripts can subsequently be sampled from those distributions.
4.2. Speech processing papers specifically targeting children's reading
Reference	Contribution
Hagen, Pellom & Cole (2007). Highly accurate children's speech recognition for interactive reading tutors using subword units. Speech Communication.	Studies how reading disfluencies disproportionately contribute to recognition errors. Models partial words and other events at the subword level.  sciencedirect.com
Yılmaz, Pelemans & Van hamme (2014). Automatic Assessment of Children's Reading with the FLaVoR Decoding Using a Phone Confusion Model. Interspeech.	Uses phoneme confusion models and finite-state decoding for detecting children's reading mistakes.  isca-archive.org
Proença et al. (2017). Automatic Evaluation of Reading Aloud Performance in Children. Speech Communication.	Particularly valuable for Spanish due to its focus on Portuguese. Models syllabic false starts, repetitions, pauses and mispronunciations using task-specific decoding lattices.  microsoft.com
Gao et al. (2024). Reading Miscue Detection in Primary School through Automatic Speech Recognition.	Evaluates modern pretrained speech recognition models at phoneme and word levels, including their ability to detect reading mistakes.  isca-archive.org
Gao et al. (2025). Improving Child Speech Recognition and Reading Mistake Detection by Using Prompts.	Compares transcription and reading-error detection performance when introducing textual knowledge into Whisper and LLMs.  isca-archive.org
Groenhof, Harmsen & Strik (2025). Exploring the use of pre-trained ASR models for automatic assessment of children's oral reading.	Compares Wav2Vec2 and Whisper with human judgments. Investigates how allowing different deviations affects evaluation accuracy.  clinjournal.org
Gelin et al. (2025). Combining word and phoneme speech recognition for fluency assessment of young children's oral reading.	Combines phoneme-level and word-level ASR to improve WCPM MAE, accuracy MAE and word-level error detection.  isca-archive.org
Harmsen et al. (2025). Can ASR generate valid measures of child reading fluency?.	Studies 15 fluency measures associated with phrasing, smoothness and pacing. Evaluates their reliability when computed from ASR instead of human transcripts.  isca-archive.org

4.3. Why a simple WER parameter is insufficient
One particularly important observation from Hagen et al. (2007) is that reading miscues accounted for approximately 8% of the labeled corpus but were associated with nearly 30% of recognition errors.
Disproportionate contribution of reading miscues to ASR errors
Hagen, Pellom & Cole (2007)Proportion of labeled corpus

8%


92%



Proportion of recognition errors

30%


70%




Associated with reading miscues

Other



sciencedirect.com
This means that we cannot realistically simulate ASR by just randomly corrupting a percentage of the words, independently of the child's behavior.

We need to model the interaction between reading events and recognition events.

For example:
Child's utterance	Possible systematic ASR behavior
mariposa	Correct recognition
ma ... ri ... po ... sa	Deletion or fragmented transcription
mari ... mariposa	Deletion of the partial word
mariposa mariposa	Suppression of the repetition
mariposo	Normalization to the intended word mariposa
No spoken word	Insertion of the expected reference word
Very slow speech	Fragmentation, omission or timestamp errors

This is particularly important for strong language-model-based recognizers, which may reconstruct what the child was supposed to say instead of preserving the actual error.
4.4. Proposed ASR simulator
I would implement two versions.

Version A — Independent stochastic edit model

Each input word can be correctly recognized, substituted or deleted:
\[
p_C+p_S+p_D=1.
\]

Insertions are generated separately, for example using a Poisson process with rate \(\lambda_I\) per input word.

Under this simple model, the expected edit-operation rate before any realignment is
\[
E[R_{\mathrm{edit}}]=p_S+p_D+\lambda_I.
\]

Actual measured WER can differ because minimum-distance alignment may find an alternative sequence of edit operations.
Simple ASR error simulator
Expected generated edit counts per 100 spoken wordsExpected edit rate20%

Expected output length94 words


Deletion probability
8%


Substitution probability
10%


Insertions per 100 words
2



Correct



82

Substituted



10

Deleted



8

Inserted



2

5% errors20% errors40% errors70% errors
Hypothetical ASR configurations for simulation, not benchmarks of actual systems.
Version B — Conditional stochastic edit model

Instead of having global error probabilities, condition them on the type of realization:
\[
P(e_A\mid e_R,w,\boldsymbol{x},\theta_A)
\]

where \(e_A\) is the ASR event and \(e_R\) is the child reading event.

An illustrative probability matrix would be:
Actual reading event	Faithful recognition	Deletion	Substitution
Fluent correct	96%	1%	3%
Slow correct	85%	8%	7%
Syllabic reading	65%	15%	20%
Partial word	30%	50%	20%
Mispronunciation	50%	15%	35%
Repetition	55%	35%	10%

Invented probabilities illustrating the proposed conditional model. Insertions would be modeled separately.Within substitution events, I would explicitly model the probability that the ASR replaces an incorrectly pronounced word with the expected reference word.

This particular probability is central to understanding false acceptance in automatic fluency assessment.

5. Datasets and resources for estimating the models
The following corpora and studies are worth investigating for extracting actual distributions rather than relying on arbitrary simulation parameters.
Resource	Language	Relevant information
CHOREC — Cleuren et al. (2008)	Dutch	400 children, reading strategies, phonetic annotations, reading errors, repeated annotations
University of Colorado corpus used by Mostow et al. (2002)	English	Over 100,000 reading mistakes and their reference words
Proença et al. (2017)	Portuguese	284 children aged 6–10, disfluency types and teacher scores
Bailly et al. (2022)	French	More than 1,000 oral readings, prosodic features, thousands of human ratings
CGN-Jasmin reading annotations — Gao et al. (2025)	Dutch	Detailed phonetic and word-level miscues, multiple reading attempts and annotation ambiguity
A Dataset for Oral Reading in Young English Readers (2026)	English	63 children in grades 1–3, word timestamps, phonemic transcriptions, 10 error categories and 26 subcategories
Dataset used in Vidal et al. (2025)	Spanish	In-domain reading recordings and disfluency-aware ASR experiments

I have identified these resources through their associated publications, but have not verified whether every underlying dataset is publicly downloadable or available for reuse.

For developmental calibration, another complementary reference is Fuchs et al. (2001), Oral Reading Fluency as an Indicator of Reading Competence: A Theoretical, Empirical, and Historical Analysis, which provides the theoretical justification for using oral reading fluency as a measurement of reading competence.

6. Prioritized reading list
If we want to start implementing the simulator, I would read the following 15 papers first, in approximately this order.
Reading checklist

0 of 15 read


[ ]
1. Mostow et al. (2002)

Predicting oral reading miscues
Reader


[ ]
2. Reed et al. (2019)

Accuracy in Identifying Students' Miscues during Oral Reading
Annotator


[ ]
3. Wang et al. (2020)

Data Augmentation for Training Dialog Models Robust to Speech Recognition Errors
ASR


[ ]
4. Goikoetxea (2006)

Reading errors in first- and second-grade readers of a shallow orthography
Reader


[ ]
5. Cleuren et al. (2008)

CHOREC: Description and Assessment of Annotator Agreement
Annotator


[ ]
6. Proença et al. (2017)

Automatic Evaluation of Reading Aloud Performance in Children
Reader + ASR


[ ]
7. Hagen et al. (2007)

Highly accurate children's speech recognition for interactive reading tutors using subword units
Reader + ASR


[ ]
8. Gao et al. (2025)

Rethinking Reading Miscue Annotation Protocol
Annotator


[ ]
9. Álvarez-Cañizo et al. (2020)

Development of reading prosody in school-age Spanish children
Reader


[ ]
10. Fogarty et al. (2001)

Mining a database of reading mistakes
Reader


[ ]
11. Ziegler et al. (2014)

Modelling reading development through phonological decoding and self-teaching
Reader


[ ]
12. Dawid & Skene (1979)

Maximum Likelihood Estimation of Observer Error-Rates Using the EM Algorithm
Annotator


[ ]
13. Linacre (1991)

Constructing Measurement with a Many-Facet Rasch Model
Annotator


[ ]
14. Ristad & Yianilos (1998)

Learning String-Edit Distance
Reader + ASR


[ ]
15. Gao et al. (2025)

Improving Child Speech Recognition and Reading Mistake Detection by Using Prompts
ASR

 Copy bibliography
7. Recommended direction for our research
I think the most promising mathematical formulation is to treat the problem as two stochastic sequence transducers and a probabilistic human decision model.
Reference text

Stochastic transducer 1 — Reader
Mostow + developmental reading modelsWord difficulty, decoding ability, speed, repetitions, deletions, substitutions, partial words and repairs.


Ground-truth reading event sequence
Human decision model
Reed + Rasch + Dawid–SkeneSeverity, reliability and scoring protocol.


Stochastic transducer 2 — ASR
Wang + Ristad + empirical ASR confusionsRecognition errors conditioned on actual reading events.




The reader transducer could be implemented using probabilistic finite-state transitions and explicit duration distributions. This is compatible with our existing work on disfluency-aware language models and WFST decoding.

The first version would not need to generate real audio. A structured representation of the utterance should be sufficient:
Reference	Actual realization	Event	Duration
La	la	Correct	0.3 s
mariposa	ma ... ri ... posa	Syllabic	2.8 s
volaba	vola ... volaba	Partial + repair	1.9 s
sobre	—	Omission	—
las	las las	Repetition	0.8 s
flores	fl ores	Intra-word pause	1.2 s

From this representation, we can simulate annotators and recognizers independently and evaluate the resulting scores.
Research questions enabled by the simulator
Experiment	Variables
Effect of ASR quality on WCPM error	Recognition insertion, deletion and substitution rates
Effect of annotator severity	Acceptance thresholds for different reading events
Evaluation reliability across grades	Child developmental parameters
Whether WER predicts assessment quality	ASR error type and reading-event distribution
Human disagreement as an evaluation limit	Annotator severity and consistency
Ranking students by reading ability	Reader variability, scoring criteria and ASR quality
Detecting recordings that require manual revision	Conditional probability of scoring error

The main gap I found in the literature is that these three processes are generally studied separately. I did not identify a paper in this search that jointly simulates child reading development, human annotator severity and configurable ASR errors within the same generative framework.

That makes the proposed simulator an interesting research direction in itself, particularly for investigating the statistical properties of automatic reading-fluency metrics.

This is a targeted bibliographic review rather than an exhaustive systematic review. The references establish mathematical methods, empirical findings and relevant annotation schemes, but extracting numerical distributions from their full experimental results—and calibrating them specifically for Argentine Spanish—remains necessary before constructing an empirically validated simulator. The proposed equations and example probabilities above are modeling decisions, not established empirical parameters.