# Reading Fluency Modeling — Bibliography (Reader × Annotator × ASR)

Dec 3, 2026 · @PRRR

## Scope and how to read this

The list below covers the knowledge needed for a three-part simulation chain: a reader model that turns a text into a child's utterance, an annotator model that turns the utterance into human word labels, and an ASR channel that turns the same utterance into a hypothesis. Papers are grouped by the model they parameterise; each row says which parameter, prior or mechanism it supplies.

```latex
P(y^{\text{hum}}, y^{\text{asr}} \mid \text{text}) = \sum_{u} \underbrace{P(u \mid \text{text}, \theta_{\text{child}})}_{\text{reader}} \; \underbrace{P(y^{\text{hum}} \mid u, \psi_{\text{rater}})}_{\text{annotator}} \; \underbrace{P(y^{\text{asr}} \mid u, \phi_{\text{asr}})}_{\text{ASR}}
```

- ★ marks the papers to read first for each model; unmarked rows are supporting or alternative sources.
- French sources are prioritised where they exist (target population); English, Dutch and Portuguese work fills the gaps, especially for ASR.
- Links point to DOIs or open copies checked on 3 Dec 2026; classic papers without a link are cited from standard references.

&#91;embedded content: simulation chain · 3 models, 2 label streams\]

Comparing both label streams with the simulated true events gives misses, false alarms and WCPM bias for any reader × rater × ASR combination; the dashed prior is what makes rater and ASR errors correlated.

## Model 1a — Reader: theory and computational models of reading development

These define the latent state of the child (θ\_child) and how it evolves: a sublexical decoder that improves with GPC knowledge, an orthographic lexicon that grows by self-teaching, and a fluency construct made of accuracy, automaticity and prosody.

| Paper | What it gives the reader model |
| --- | --- |
| ★ Share (1995). Phonological recoding and self-teaching: sine qua non of reading acquisition. *Cognition* 55(2), 151–218. [doi](<https://doi.org/10.1016/0010-0277(94)00645-2>) | The learning loop: each successful decode of a word adds word-specific orthographic knowledge. Justifies an item-level familiarity state that grows with exposure count. |
| ★ Ziegler, Perry & Zorzi (2014). Modelling reading development through phonological decoding and self-teaching: implications for dyslexia. *Phil. Trans. R. Soc. B* 369, 20120397. [doi](https://doi.org/10.1098/rstb.2012.0397) | Implemented self-teaching in the connectionist dual-process model: starts from a small GPC set and acquires >25k words; shows how initial phonological/visual deficits propagate. A runnable generator of word-level success vs development. |
| ★ Perry, Zorzi & Ziegler (2019). Understanding dyslexia through personalized large-scale computational models. *Psychological Science* 30(3), 386–395. [doi](https://doi.org/10.1177/0956797618823540) | Individual trajectories of 622 children fit from three component skills (orthography, phonology, vocabulary); single-deficit or global-noise models fail. Direct template for a low-dimensional, per-child θ. |
| Coltheart, Rastle, Perry, Langdon & Ziegler (2001). DRC: a dual route cascaded model of visual word recognition and reading aloud. *Psychological Review* 108(1), 204–256. [doi](https://doi.org/10.1037/0033-295X.108.1.204) | Lexical vs serial sublexical route: source of regularisation errors on irregular words and of the length effect in sublexical reading. |
| Perry, Ziegler & Zorzi (2007). Nested incremental modeling in the development of computational theories: the CDP+ model of reading aloud. *Psychological Review* 114(2), 273–315. [doi](https://doi.org/10.1037/0033-295X.114.2.273) | The architecture used in the 2014/2019 developmental simulations; graphemic buffer + TLA sublexical network. |
| Pritchard, Coltheart, Marinus & Castles (2018). A computational model of the self-teaching hypothesis based on the dual-route cascaded model of reading. *Cognitive Science* 42(3), 722–770. | Alternative self-teaching implementation (DRC-based); useful to check that conclusions are not architecture-specific. |
| Harm & Seidenberg (1999). Phonology, reading acquisition, and dyslexia: insights from connectionist models. *Psychological Review* 106(3), 491–528. [doi](https://doi.org/10.1037/0033-295X.106.3.491) | Triangle-model view of acquisition; graded phonological impairment produces graded nonword vs exception-word deficits. |
| ★ Ziegler & Goswami (2005). Reading acquisition, developmental dyslexia, and skilled reading across languages: a psycholinguistic grain size theory. *Psychological Bulletin* 131(1), 3–29. [doi](https://doi.org/10.1037/0033-2909.131.1.3) | Orthographic consistency sets the decoding grain size and how long serial decoding lasts. Needed to place French between transparent and opaque orthographies. |
| Seymour, Aro & Erskine (2003). Foundation literacy acquisition in European orthographies. *British Journal of Psychology* 94(2), 143–174. [doi](https://doi.org/10.1348/000712603321661859) | End-of-grade-1 word/nonword accuracy and latency across 13 orthographies, French included: priors for early error rates. |
| Ehri (2005). Learning to read words: theory, findings, and issues. *Scientific Studies of Reading* 9(2), 167–188. [doi](https://doi.org/10.1207/s1532799xssr0902_4) | Phase model (pre-alphabetic → partial → full → consolidated alphabetic): a discrete-stage alternative to a continuous θ, with characteristic error types per phase. |
| LaBerge & Samuels (1974). Toward a theory of automatic information processing in reading. *Cognitive Psychology* 6(2), 293–323. [doi](<https://doi.org/10.1016/0010-0285(74)90015-2>) | Automaticity theory: rate and prosody improve once decoding stops consuming attention. Motivates speed as a separate latent dimension from accuracy. |
| Perfetti (2007). Reading ability: lexical quality to comprehension. *Scientific Studies of Reading* 11(4), 357–383. [doi](https://doi.org/10.1080/10888430701530730) | Lexical quality hypothesis: word-specific representation quality explains item-level variability within a child. |
| ★ Kuhn, Schwanenflugel & Meisinger (2010). Aligning theory and assessment of reading fluency: automaticity, prosody, and definitions of fluency. *Reading Research Quarterly* 45(2), 230–251. | Operational definition of fluency as accuracy + automaticity + prosody: the three output channels the reader model must generate. |
| Fuchs, Fuchs, Hosp & Jenkins (2001). Oral reading fluency as an indicator of reading competence. *Scientific Studies of Reading* 5(3), 239–256. [doi](https://doi.org/10.1207/S1532799XSSR0503_3) | Why WCPM works as a proxy; the measurement target the simulation must reproduce. |

## Model 1b — Reader: empirical oral-reading behaviour in children

These papers give the event inventory (what a child can produce instead of the target word) and the rates, durations and developmental trends needed to set the reader model's emission and timing distributions.

**Error and disfluency inventories**

| Paper | What it gives the reader model |
| --- | --- |
| ★ Biemiller (1970). The development of the use of graphic and contextual information as children learn to read. *Reading Research Quarterly* 6(1), 75–96. | Error types of 42 first graders tracked Oct→May: a staged shift from context-driven substitutions to non-responses to graphically similar substitutions. Prior for how the substitution distribution changes with skill. |
| Biemiller (1979). Changes in the use of graphic and contextual information as functions of passage difficulty and reading achievement level. *Journal of Reading Behavior* 11(4), 307–318. [doi](https://doi.org/10.1080/10862967909547337) | Harder passages raise the share of non-responses and graphic substitutions: an ability × text-difficulty interaction on error type, not only error rate. |
| Goodman (1969). Analysis of oral reading miscues: applied psycholinguistics. *Reading Research Quarterly* 5(1), 9–30. | Miscue taxonomy (graphic, phonemic, syntactic, semantic similarity to target): a feature space for the substitution channel. |
| Clay (1969). Reading errors and self-correction behaviour. *British Journal of Educational Psychology* 39(1), 47–56. | Self-correction rate as a developmental marker; needed because most scoring rules credit self-corrected words. |
| ★ Black, Tepperman, Lee, Price & Narayanan (2007). Automatic detection and classification of disfluent reading miscues in young children's speech for the purpose of assessment. *Interspeech*. [pdf](https://www.isca-archive.org/interspeech_2007/black07_interspeech.pdf) | Disfluent miscue classes (sounding-out, hesitation, whispering, elongated onsets, question intonation); 21% of K–2 utterances contain at least one. Base rates for non-substitution events. |
| ★ Proença et al. (2016). Design and analysis of a database to evaluate children's reading aloud performance. *PROPOR 2016*. [pdf](https://microsoft.com/en-us/research/wp-content/uploads/2016/07/PROPOR2016_Proenca_etal_LetsRead_v1.0_notblind.pdf) | LetsRead corpus, 284 children aged 6–10: frequency of each disfluency type by grade (intra-word pauses, phonetic extensions, false starts, repetitions, mispronunciations), including syllable-by-syllable reading. |
| Shriberg (1994). *Preliminaries to a theory of speech disfluencies*. PhD thesis, UC Berkeley. | Reparandum–interregnum–repair structure: a generative grammar for repetitions, false starts and self-corrections inside an utterance. |

**Serial decoding, item effects and French specifics**

| Paper | What it gives the reader model |
| --- | --- |
| ★ Zoccolotti, De Luca, Di Pace, Gasperini, Judica & Spinelli (2005). Word length effect in early reading and in developmental dyslexia. *Brain and Language* 93(3), 369–373. [doi](https://doi.org/10.1016/j.bandl.2004.10.010) | Naming latency vs word length shrinks with grade, with a marked drop from grade 1 to 2; persists in dyslexia. Parameterises the per-letter/per-syllable time cost that produces syllabified, slow reading. |
| Sprenger-Charolles, Siegel, Béchennec & Serniclaes (2003). Development of phonological and orthographic processing in reading aloud, in silent reading, and in spelling: a four-year longitudinal study. *Journal of Experimental Child Psychology* 84(3), 194–217. | French grades 1–4: lexicality, regularity and frequency effects on accuracy and latency. Item-level covariates for French. |
| Lété, Sprenger-Charolles & Colé (2004). MANULEX: a grade-level lexical database from French elementary school readers. *Behavior Research Methods, Instruments, & Computers* 36(1), 156–166. | Grade-specific word frequencies (CP to CM2): the exposure count that drives word familiarity in a self-teaching reader. |

**Rate, pauses and prosody**

| Paper | What it gives the reader model |
| --- | --- |
| ★ Godde, Bailly & Bosse (2022). Pausing and breathing while reading aloud: development from 2nd to 7th grade in French speaking children. *Reading and Writing* 35, 1–27. [doi](https://doi.org/10.1007/s11145-021-10168-z) | 295 French children + 20 adults: frequency, duration and placement of (breathing) pauses; ungrammatical pauses decline in four steps; near-adult by grade 7. Direct parameters for an inter-word pause model. |
| ★ Godde, Bosse & Bailly (2020). A review of reading prosody acquisition and development. *Reading and Writing* 33, 399–426. [doi](https://doi.org/10.1007/s11145-019-09968-1) | Review of prosody development and its link with automaticity and comprehension; entry point to the prosody literature. |
| Schwanenflugel, Hamilton, Wisenbaker, Kuhn & Stahl (2004). Becoming a fluent reader: reading skill and prosodic features in the oral reading of young readers. *Journal of Educational Psychology* 96(1), 119–129. | Once decoding is fluent, children show shorter pauses, steeper sentence-final F0 declines and adult-like contours: prosody as a function of decoding skill. |
| Miller & Schwanenflugel (2008). A longitudinal study of the development of reading prosody as a dimension of oral reading fluency in early elementary school children. *Reading Research Quarterly* 43(4), 336–354. | Grades 1–2 longitudinal: pause reduction and early pitch contour predict later fluency and comprehension. |
| Benjamin & Schwanenflugel (2010). Text complexity and oral reading prosody in young readers. *Reading Research Quarterly* 45(4), 388–404. [doi](https://doi.org/10.1598/RRQ.45.4.2) | Prosody degrades on harder text: a text-difficulty input to the prosody channel. |
| Lee, Potamianos & Narayanan (1999). Acoustics of children's speech: developmental changes of temporal and spectral parameters. *JASA* 105(3), 1455–1468. [doi](https://doi.org/10.1121/1.426686) | 436 children aged 5–17: segment durations and their within-speaker variability fall with age, adult-like around 12; F0/formant variability later. Speaker-level acoustic parameters (also feeds Model 3). |

**Rate norms (calibration targets)**

| Source | What it gives the reader model |
| --- | --- |
| ★ DEPP, M'Bafoumou & Hick (2026). Fluence de lecture : une dynamique d'apprentissage plus forte à l'école qu'au collège. *Note d'information* 26.31. [pdf](https://www.education.gouv.fr/sites/default/files/document/deppni-2026-31fluence-de-lecturepdf-518870.pdf) | Exhaustive French data (5.3M pupils, Sept 2025), teacher-scored live: mean WCPM 49 at CE1, 86 at CE2, 98 at CM1, 112 at CM2, 128 at 6e; breakdowns by sex, priority education and social index. |
| Lubineau, Dehaene et al. / CSEN (2021). *Évaluer la lecture en 6e* (Note du Conseil scientifique de l'éducation nationale). [pdf](https://www.csen.education.gouv.fr/wp-content/uploads/2021/05/a5dcdc13-e585-4764-bc46-bbc7bbb1afb0-V2Note2maquette.pdf) | Expected fluency per grade (CP 50 → 6e 130 WCPM) and ELFE reference means; analysis of the low tail. |
| Lequette, Pouget & Zorman (2008). *ELFE: Évaluation de la Lecture en FluencE*. Cogni-Sciences, Grenoble. | The French standard text-reading fluency test and its scoring protocol; norms by grade. |
| Hasbrouck & Tindal (2017). *An update to compiled ORF norms* (Tech. Rep. 1702), BRT, University of Oregon. [pdf](https://www.brtprojects.org/wp-content/uploads/2019/05/TechRpt_1702ORFNorms.pdf) | US WCPM percentiles (10th–90th) for grades 1–6, fall/winter/spring: the shape of the population distribution and its spread by season. |

## Model 1c — Reader: psychometric and statistical models of ORF

These are the ready-made likelihoods for the reader model: count models for errors, joint speed–accuracy factor models at sentence level, and the measurement-error literature that says how much a single WCPM score can be trusted.

| Paper | What it gives the reader model |
| --- | --- |
| ★ Rasch (1960/1980). *Probabilistic models for some intelligence and attainment tests*. Univ. of Chicago Press. See also the Berkeley Symposium paper (1961). [pdf](https://digicoll.lib.berkeley.edu/record/112993/files/math_s4_v4_article-22.pdf) | The original multiplicative Poisson model for misreadings and reading speed: error intensity = text difficulty / child ability. Simplest baseline likelihood for error counts. |
| Jansen (1986). A Bayesian version of Rasch's multiplicative Poisson model for the number of errors of an achievement test. *Journal of Educational Statistics* 11(2), 147–160. | Bayesian (gamma-prior) version of the misreading model; shrinkage for short passages. |
| Jansen (1997). Rasch's model for reading speed with manifest explanatory variables. *Psychometrika* 62(3), 393–409. | Reading-speed model with child covariates (grade, group): regression structure on the speed parameter. |
| Verhelst & Kamphuis (2009). *A Poisson-Gamma model for speed tests*. Cito Measurement and Research Dept. Report 2009-2. [pdf](https://cito.nl/media/1mpbfukl/a-poisson-gamma-model-for-speed-tests-2009-2.pdf) | Poisson-gamma (negative-binomial) treatment of counts under time limits: the 1-minute probe as a censored process. |
| ★ van der Linden (2007). A hierarchical framework for modeling speed and accuracy on test items. *Psychometrika* 72(3), 287–308. | Joint person-level speed and ability with item-level time intensity and difficulty, correlated at the population level. The template the ORF models below extend. |
| ★ Potgieter, Kamata & Kara (2017). An EM algorithm for estimating an oral reading speed and accuracy model. [arXiv:1705.10446](https://arxiv.org/abs/1705.10446) | Binomial count model for words correct per sentence + log-normal factor model for sentence reading time, with correlated Gaussian latents. Directly usable as the reader model's likelihood. |
| ★ Kara, Kamata, Potgieter & Nese (2020). Estimating model-based oral reading fluency: a Bayesian approach. *Educational and Psychological Measurement* 80(5), 847–869. [doi](https://doi.org/10.1177/0013164419900208) | Model-based WCPM from the speed–accuracy posterior; shows the gain over raw WCPM. R package [bspam](https://github.com/kamataak/bspam) implements it (JAGS/Stan). |
| Qiao, Kamata, Kara, Potgieter & Nese (2025). Beta-binomial model for count data: an application in estimating model-based oral reading fluency. *Educational and Psychological Measurement*. [doi](https://doi.org/10.1177/00131644251335914) | Over-dispersion in word-correct counts (clustered errors): the beta-binomial fix to the binomial accuracy part. |
| Potgieter, Qiao, Kamata & Kara (2024). Likelihood-based estimation of model-derived oral reading fluency. *Journal of Educational Measurement*. [doi](https://doi.org/10.1111/jedm.12404) | Frequentist estimation and standard errors for model-based WCPM. |
| Kara, Kamata, Ozkeskin, Qiao & Nese (2023). Predicting oral reading fluency scores by between-word silence times using natural language processing and random forest algorithm. *Psychological Test and Assessment Modeling* 65(2), 36–54. | Between-word silence durations predict ORF: a timing observable the reader model should emit. |
| Kara, Kamata, Qiao, Potgieter & Nese (2023). Equating oral reading fluency scores: a model-based approach. *Educational and Psychological Measurement* 84(1), 190–209. [doi](https://doi.org/10.1177/00131644221148122) | Passage parameters on a common scale; needed to compare children who read different texts. |
| Christ & Silberglitt (2007). Estimates of the standard error of measurement for curriculum-based measures of oral reading fluency. *School Psychology Review* 36(1), 130–146. | SEM of WCPM from 8,200 students and 63,207 probes: the noise floor a simulated WCPM must reproduce. |
| Ardoin & Christ (2009). Curriculum-based measurement of oral reading: standard errors associated with progress monitoring outcomes from DIBELS, AIMSweb, and an experimental passage set. *School Psychology Review* 38(2), 266–283. | Slope standard errors are large relative to weekly growth, mainly because passage difficulty is inconsistent. |
| ★ Francis, Santi, Barr, Fletcher, Varisco & Foorman (2008). Form effects on the estimation of students' oral reading fluency using DIBELS. *Journal of School Psychology* 46(3), 315–342. [pmc](https://pmc.ncbi.nlm.nih.gov/articles/PMC2396583) | Same children, six "equivalent" stories: mean WCPM from 67.9 to 93.9. Text difficulty must be an explicit parameter, not assumed away by readability formulas. |
| Kim, Petscher, Schatschneider & Foorman (2010). Does growth rate in oral reading fluency matter in predicting reading comprehension achievement? *Journal of Educational Psychology* 102(3), 652–667. | Individual growth curves of ORF from grade 1 to 3: intercept/slope distributions for a developmental simulation. |
| Petscher, Cummings, Biancarosa & Fien (2013). Advanced (measurement) applications of curriculum-based measurement in reading. *Assessment for Effective Intervention* 38(2), 71–75. [pmc](https://pmc.ncbi.nlm.nih.gov/articles/PMC4557774) | Short map of the open measurement problems (reliability, form effects, error, non-linear growth) and of standard CBM-R scoring conventions. |

## Model 2a — Annotator: scoring rules and human reliability in practice

Human labels are a noisy, policy-dependent channel: what counts as an error (self-corrections, hesitations, dialect, partial words) varies by protocol, and live scorers miss events that offline scorers catch. These papers quantify that channel.

| Paper | What it gives the annotator model |
| --- | --- |
| ★ Cummings, Biancarosa, Schaper & Reed (2014). Examiner error in curriculum-based measurement of oral reading. *Journal of School Psychology* 52(4), 361–375. [doi](https://doi.org/10.1016/j.jsp.2014.05.007) | Rates of examiner scoring error in CBM-R and their impact on decisions: the empirical size of annotator noise in the field. |
| ★ Reed, Cummings, Schaper, Lynn & Biancarosa (2019). Accuracy in identifying students' miscues during oral reading: a taxonomy of scorers' mismarkings. *Reading and Writing* 32(4), 1009–1035. [doi](https://doi.org/10.1007/s11145-018-9899-5) | Taxonomy of scorer errors by event type (self-corrections, timer stop, last word read, word supplied, etc.): an event-conditional confusion structure rather than one global error rate. |
| Reed, Cummings, Schaper & Biancarosa (2014). Assessment fidelity in reading intervention research: a synthesis of the literature. *Review of Educational Research* 84(2), 275–321. [doi](https://doi.org/10.3102/0034654314522131) | Most intervention studies do not report scoring fidelity: why annotator noise is usually invisible in published effect sizes. |
| ★ Labov & Baker (2010). What is a reading error? *Applied Psycholinguistics* 31(4), 735–757. [doi](https://doi.org/10.1017/S0142716410000226) | Defines a true error by its downstream effect (probability of an error in the following clause), on 627 struggling readers. Dialect-related deviations behave like correct readings for AAE speakers: an annotator-independent ground truth and a principled basis for leniency on accent/dialect. |
| ★ Cleuren, Duchateau, Ghesquière & Van hamme (2008). Children's Oral Reading Corpus (CHOREC): description and assessment of annotator agreement. *LREC 2008*. [acl](https://aclanthology.org/L08-1205/) | 400 Dutch children, 130 h; inter-/intra-annotator agreement 86.4–98.6%, κ 0.72–0.97 depending on tier (error detection, transcription, error type, strategy). Priors for annotator sensitivity by label granularity. |
| ★ Nese & Kamata (2021). Evidence for automated scoring and shorter passages of CBM-R in early elementary school. *School Psychology* 36(1), 47–59. [doi](https://doi.org/10.1037/spq0000415) | 902 children, 13,766 passages scored three ways: live human, ASR, and an offline human criterion from recordings. Quantifies live-scorer bias and ASR agreement against the same reference. |
| ★ Bailly, Godde, Piat-Marchand & Bosse (2022). Automatic assessment of oral readings of young pupils. *Speech Communication* 138, 67–79. [doi](https://doi.org/10.1016/j.specom.2022.01.008) | French: 1,063 readings from 442 children rated by 29 raters (6,853 subjective scores) on a multidimensional scale. Real data on rater spread for global fluency/expressivity judgements, plus a method using multiple adult references. |
| Godde, Bosse & Bailly (2021). Échelle Multi-Dimensionnelle de Fluence: nouvel outil d'évaluation de la fluence en lecture prenant en compte la prosodie, étalonné du CE1 à la 5e. *L'Année psychologique* 121(2), 19–43. [doi](https://doi.org/10.3917/anpsy1.212.0019). Companion critique of WCPM in the national evaluations: Godde (2024), *Repères* 69, 103–125. [pdf](https://lead.ube.fr/wp-content/uploads/2024/07/Godde_2024.pdf) | French adaptation of Rasinski's Multidimensional Fluency Scale, three raters on 295 children: inter-rater agreement for prosody/phrasing dimensions. |
| Proença, Lopes, Tjalve, Stolcke, Candeias & Perdigão (2017). Automatic evaluation of reading aloud performance in children. *Speech Communication* 94, 1–14. [doi](https://doi.org/10.1016/j.specom.2017.08.006) | Several teachers grade the same children; the automatic score's error is smaller than the spread between evaluators. A measure of between-rater variance on global scores. |
| Black, Tepperman, Lee & Narayanan (2009). Predicting children's reading ability using evaluator-informed features. *Interspeech*, 1895–1898. | Elicits which cues evaluators actually use; the automatic score correlates 0.91 with the mean rating, above average inter-evaluator agreement. |
| Petscher, Cummings, Biancarosa & Fien (2013) — see Model 1c. | Standard CBM-R scoring rules: substitutions, omissions, mispronunciations, transpositions count as errors; insertions/repetitions ignored; self-corrections credited. The default annotator policy to encode. |

## Model 2b — Annotator: formal rater models (leniency vs discrimination)

The permissive-vs-penalising dimension is a decision criterion, separable from how well the rater discriminates. Signal detection theory gives exactly that split per rater and per word: discriminability d′ (can the rater hear the deviation) and criterion c (how much deviation before calling it an error).

```latex
P(\text{label}=\text{error} \mid \text{true}=z,\ \text{rater } r) = \Phi\!\left(d'_r\, z - c_r + \beta\, \text{ambiguity}_w\right),\quad z\in\{0,1\}
```

| Paper | What it gives the annotator model |
| --- | --- |
| ★ Macmillan & Creelman (2005). *Detection Theory: A User's Guide* (2nd ed.). Lawrence Erlbaum. | Reference for d′, criterion c and β, ROCs, and estimating them from hit/false-alarm rates: the core parameterisation of leniency. |
| ★ DeCarlo (2005). A model of rater behavior in essay grading based on signal detection theory. *Journal of Educational Measurement* 42(1), 53–76. | Raters as SDT observers with a discrimination parameter and ordered criteria (severity/leniency). Directly transferable to word-level correct/incorrect decisions. |
| ★ DeCarlo, Kim & Johnson (2011). A hierarchical rater model for constructed responses, with a signal detection rater model. *Journal of Educational Measurement* 48(3), 333–356. [doi](https://doi.org/10.1111/j.1745-3984.2011.00143.x) | HRM-SDT: latent true response (from an IRT model of the child) at level 2, SDT rater at level 1. Exactly the reader → annotator stack; implemented as `rm.sdt` in the R package [sirt](https://search.r-project.org/CRAN/refmans/sirt/html/rm.sdt.html). |
| Patz, Junker, Johnson & Mariano (2002). The hierarchical rater model for rated test items and its application to large-scale educational assessment data. *Journal of Educational and Behavioral Statistics* 27(4), 341–384. [pdf](https://www.stat.cmu.edu/~brian/trs/patz-et-al-hrm-jebs-2002.pdf) | Original HRM: per-rater severity and consistency parameters, with the true score as an unobserved discrete variable. |
| Linacre (1989). *Many-Facet Rasch Measurement*. MESA Press. / Eckes (2015). *Introduction to Many-Facet Rasch Measurement* (2nd ed.). Peter Lang. | Rater severity as an additive facet alongside person ability and item difficulty: the simplest leniency model; standard in language testing. |
| ★ Dawid & Skene (1979). Maximum likelihood estimation of observer error-rates using the EM algorithm. *Journal of the Royal Statistical Society C* 28(1), 20–28. | Per-annotator confusion matrices and latent true labels by EM: estimate each rater's sensitivity/specificity from overlapping labels without a gold standard. |
| Whitehill, Ruvolo, Wu, Bergsma & Movellan (2009). Whose vote should count more: optimal integration of labels from labelers of unknown expertise. *NeurIPS*. | GLAD: labeller expertise × item difficulty. A word-level difficulty term captures ambiguous tokens (half-pronounced, mumbled) where any rater is near chance. |
| Raykar, Yu, Zhao, Valadez, Florin, Bogoni & Moy (2010). Learning from crowds. *Journal of Machine Learning Research* 11, 1297–1322. | Jointly learns a classifier and annotator sensitivity/specificity: the route for training an ASR-based scorer against several imperfect human annotators. |
| Passonneau & Carpenter (2014). The benefits of a model of annotation. *Transactions of the ACL* 2, 311–326. | Why model-based labels beat majority vote and κ for corpus construction; practical Bayesian Dawid–Skene. |
| Paun, Carpenter, Chamberlain, Hovy, Kruschwitz & Poesio (2018). Comparing Bayesian models of annotation. *Transactions of the ACL* 6, 571–585. | Head-to-head comparison of pooled, unpooled and hierarchical annotator models: which one to pick given labels per item. |
| ★ Samuel (1981). Phonemic restoration: insights from a new methodology. *Journal of Experimental Psychology: General* 110(4), 474–494. [doi](https://doi.org/10.1037/0096-3445.110.4.474) | SDT applied to speech perception: lexical/sentence expectations lower discriminability and shift bias toward hearing the intact word. Mechanism for why an annotator who knows the target text misses errors. |
| Warren (1970). Perceptual restoration of missing speech sounds. *Science* 167, 392–393. / Ganong (1980). Phonetic categorization in auditory word perception. *JEP: Human Perception and Performance* 6(1), 110–125. | Listeners fill in missing phonemes and categorise ambiguous segments toward real words: expectation-driven leniency that depends on the target word, not only on the rater. |

## Model 3a — ASR: children's speech recognition

These set the baseline quality of the ASR channel as a function of child age and model family, before any reading-specific design. They give realistic WER/PER ranges for the "good" and "bad" ASR ends of the simulation.

| Paper | What it gives the ASR model |
| --- | --- |
| ★ Potamianos & Narayanan (2003). Robust recognition of children's speech. *IEEE Transactions on Speech and Audio Processing* 11(6), 603–616. | Adult-trained models give 2–5× the adult WER on children, worsening with decreasing age; frequency warping and normalisation fixes. Age as a covariate of ASR error rate. |
| Gerosa, Giuliani & Brugnara (2007). Acoustic variability and automatic recognition of children's speech. *Speech Communication* 49(10–11), 847–860. | Links within-speaker acoustic variability (cf. Lee et al. 1999) to recognition errors; age-dependent error profile. |
| Shivakumar & Georgiou (2020). Transfer learning from adult to children for speech recognition: evaluation, analysis and recommendations. *Computer Speech & Language* 63, 101077. | Which layers to adapt with how much child data; error breakdown by age. |
| ★ Fan, Balaji Shankar & Alwan (2024). Benchmarking children's ASR with supervised and self-supervised speech foundation models. *Interspeech*, 5173–5177. [arXiv](https://arxiv.org/abs/2406.10507) | Whisper, wav2vec 2.0, HuBERT, WavLM on several child corpora, zero-shot and fine-tuned (full vs PEFT, augmentation): current WER ranges per model family. |
| Attia et al. (2023). Kid-Whisper: towards bridging the performance gap in automatic speech recognition for children vs. adults. [arXiv:2309.07927](https://arxiv.org/abs/2309.07927) | Whisper fine-tuning on child speech (MyST); gap to adult performance after adaptation. |
| ★ Gelin, Daniel, Pinquier & Pellegrini (2021). End-to-end acoustic modelling for phone recognition of young readers. *Speech Communication*. [doi](https://doi.org/10.1016/j.specom.2021.08.003) | French 5–8-year-old readers (Lalilo): Transformer+CTC reaches 28.1% PER; PER as a function of number of reading mistakes; CTC helps on repetitions. The closest population match for a French simulation. |
| ★ Block Medin, Pellegrini & Gelin (2025). Self-supervised models for phoneme recognition: applications in children's speech for reading learning. [arXiv:2503.04710](https://arxiv.org/abs/2503.04710) | wav2vec 2.0 / HuBERT / WavLM adapted to French child phoneme recognition on in-house data labelled correct/incorrect per word; robustness to noise and reading tasks. |
| Bhardwaj et al. (2022). Automatic speech recognition (ASR) systems for children: a systematic literature review. *Applied Sciences* 12(9), 4419. [doi](https://doi.org/10.3390/app12094419) | Survey of 76 papers (2009–2020): features, adaptation methods, corpora. Background map, not parameters. |

## Model 3b — ASR for reading assessment: miscue detection and WCPM automation

In reading assessment the ASR is judged on word-level miscue detection (recall of true errors vs false alarms on correct words) and on WCPM agreement, not on WER. These systems show the design space and the typical operating points.

**Reading tutors and WCPM scoring**

| Paper | What it gives the ASR model |
| --- | --- |
| ★ Mostow, Hauptmann, Chase & Roth (1993). Towards a reading coach that listens: automated detection of oral reading errors. *AAAI-93*, 392–397. [ri.cmu](https://ri.cmu.edu/?p=13531) | Project LISTEN's founding system: tracks the text, flags missed words on second graders. Defines the miscue-detection vs false-alarm framing. |
| ★ Banerjee, Beck & Mostow (2003). Evaluating the effect of predicting oral reading miscues. *Eurospeech*, 3165–3168. | Adding predicted miscues to the LM raises detection but also false alarms on correctly read words: the core trade-off a simulated ASR must expose. |
| Mostow & Duong (2009). Automated assessment of oral reading prosody. *AIED 2009*. [pdf](https://www.scs.cmu.edu/afs/cs.cmu.edu/Web/People/listen2/pdfs/AIED2009-expressiveness-final.pdf) | Prosody scored by correlating a child's pitch, intensity, pauses and word times with adult narrations of the same sentence. |
| ★ Bolaños, Cole, Ward, Borts & Svirsky (2011). FLORA: fluent oral reading assessment of children's speech. *ACM Transactions on Speech and Language Processing* 7(4), Art. 16. | ASR-based WCPM on grade-level passages compared with human scorers: the canonical automated ORF pipeline. |
| Bolaños, Cole, Ward, Tindal, Hasbrouck & Schwanenflugel (2013). Human and automated assessment of oral reading fluency. *Journal of Educational Psychology* 105(4). | Models all three ORF components (accuracy, rate, expressiveness) and compares with human raters. |
| Bolaños, Cole, Ward, Tindal, Schwanenflugel & Kuhn (2013). Automatic assessment of expressive oral reading. *Speech Communication* 55(2), 221–236. | Automatic scoring on the NAEP-style expressiveness rubric; agreement with experts. |
| Downey, Rubin, Cheng & Bernstein (2011). Performance of automated scoring for children's oral reading. *BEA Workshop*, 46–55. [acl](https://aclanthology.org/W11-1406/) | Text-independent rule-based LMs for children's passages (Pearson); companion to Balogh et al. (2012, *Educational and Psychological Measurement*) on adults. |
| Leite, Sudeep Kumar, Magnan, Hammerschmidt-Snidarich, Rahimi & Liu (2026). Automated scoring of oral reading fluency: an examination of validity evidence. *AIME-Con*, 472–482. [acl](https://aclanthology.org/2026.aimecon-main.53/) | Off-the-shelf ASR (six variants) for WCPM on 320 recordings of 63 children: how much "good enough" ASR moves the score. |
| Beigman Klebanov, Suhan, Wang & O'Reilly (2024). From miscue to evidence of difficulty: analysis of automatically detected miscues in oral reading for feedback potential. *BEA 2024*, 459–469. [acl](https://aclanthology.org/2024.bea-1.38) | Deployed system (ETS): reliability of automatically detected miscues at scale and what they can support. |

**Word-level miscue and disfluency detection**

| Paper | What it gives the ASR model |
| --- | --- |
| ★ Tepperman, Lee, Narayanan & Alwan (2011). A generative student model for scoring word reading skills. *IEEE TASLP* 19(2), 348–360. | Bayesian network that scores like a teacher: pronunciation variants with their cognitive/phonological sources plus priors on the child and test; reaches 0.87 correlation and reproduces human listeners' demographic biases. The closest existing analogue of the reader × annotator chain. |
| Tepperman et al. (2007). A Bayesian network classifier for word-level reading assessment. *Interspeech*, 2185–2188. | Generative story linking ASR features, pronunciation variants and reading mistakes; 0.92 vs inter-evaluator 0.95 on TBALL. |
| Price et al. (2009). Assessment of emerging reading skills in young native speakers and language learners. *Speech Communication* 51(10), 968–984. | TBALL system for K–2 native and Mexican-American children: accent vs reading-error confound in practice. |
| ★ Proença et al. (2017). Automatic evaluation of reading aloud performance in children. *Speech Communication* 94, 1–14. [doi](https://doi.org/10.1016/j.specom.2017.08.006) | Task-specific lattices allowing syllable-level false starts and repetitions, then word-level mispronunciation classification. Template for detecting the reader model's disfluency events. |
| Proença et al. (2018). Mispronunciation detection in children's reading of sentences. *IEEE/ACM TASLP* 26(7), 1207–1219. | Mispronunciation detection evaluated at fixed false-alarm rate (5%): reports results as an operating point, the form needed for an ASR channel. |
| Cleuren, Duchateau, Sips, Ghesquière & Van hamme (2006). Developing an automatic assessment tool for children's oral reading. *Interspeech*. | Two-layer recogniser (SPACE, Dutch) with a joint taxonomy of reading strategies and errors; high miscue detection with few false alarms. |
| ★ Molenaar, Tejedor-García, Strik & Cucchiarini (2023). Automatic assessment of oral reading accuracy for reading diagnostics. *Interspeech*. [arXiv](https://arxiv.org/abs/2306.03444) | Six Kaldi/Whisper systems on Dutch children: a narrow prompt LM improves WER but worsens error detection; best agreement with humans MCC ≈ .63–.65 only when the LM includes actual misreadings. |
| ★ Gao, Tejedor-Garcia, Strik & Cucchiarini (2024). Reading miscue detection in primary school through automatic speech recognition. *Interspeech*, 5153–5157. [arXiv](https://arxiv.org/abs/2406.07060) | JASMIN Dutch children: Whisper reaches 9.8% WER yet only 0.52 precision/F1 on miscues; wav2vec 2.0 has the highest recall (0.83). Two ASR families sit at opposite ends of the miss/false-alarm trade-off. |
| ★ Gao, Tejedor-Garcia, Cucchiarini & Strik (2025). Improving child speech recognition and reading mistake detection by using prompts. *Interspeech*. [arXiv](https://arxiv.org/abs/2506.11079) | Whisper tends to correct reading mistakes; prompting Whisper and an LLM raises mistake-detection F1 from 0.39 to 0.73. |
| Smith, Yee, King Chen & Findlater (2025). Prompting Whisper for improved verbatim transcription and end-to-end miscue detection. *Interspeech*. [arXiv](https://arxiv.org/abs/2505.23627) | Target text fed as a prompt and trained for verbatim transcription + direct miscue detection; children's read-aloud case study. |
| Gothi, Kumar, Pereira, Nayak & Rao (2024). A dataset and two-pass system for reading miscue detection. *Interspeech*, 4014–4018. [doi](https://doi.org/10.21437/Interspeech.2024-1639) | Two-pass detection plus an open dataset (MPS, 19 h, 1,110 speakers): an L2 / accented-child test bed. |
| Sabu & Rao (2021). Prosodic event detection in children's read speech. *Computer Speech & Language*. | Phrase-boundary and prominence detection in children's oral reading: the measurement side of the prosody channel. |
| Witt & Young (2000). Phone-level pronunciation scoring and assessment for interactive language learning. *Speech Communication* 30(2–3), 95–108. | Goodness of Pronunciation (GOP): the standard posterior-ratio score used to accept/reject a target word's phones. |

## Model 3c — ASR error channel: metrics, simulation and target-text bias

To span good to very bad ASRs, model the recogniser as a channel from what was actually said to the hypothesis, with substitution, deletion and insertion rates. The key extra parameter for reading is how strongly the decoder is pulled toward the target text, because that pull converts real misreadings into false accepts.

| Paper | What it gives the ASR model |
| --- | --- |
| ★ Morris, Maier & Green (2004). From WER and RIL to MER and WIL: improved evaluation measures for connected speech recognition. *Interspeech (ICSLP)*. | Formal S/D/I decomposition and alternatives to WER (MER, WIL) that stay bounded: the parameterisation of the channel and how to report it. |
| NIST SCTK / sclite scoring toolkit. [github](https://github.com/usnistgov/SCTK) | Reference implementation of the alignment that produces S/D/I counts; use it for both simulated and real ASR output so numbers are comparable. |
| ★ Gelin, Pellegrini, Pinquier & Daniel (2021). Simulating reading mistakes for child speech transformer-based phone recognition. *Interspeech*. [isca](https://www.isca-archive.org/interspeech_2021/gelin21_interspeech.html) | French young readers: synthetic reading mistakes injected to train a phone recogniser robust to misreadings. A working example of the reader model feeding the ASR model. |
| ★ Serai, Sunder & Fosler-Lussier (2022). Hallucination of speech recognition errors with sequence to sequence learning. *IEEE/ACM TASLP* 30, 890–900. [doi](https://doi.org/10.1109/TASLP.2022.3145313) | Seq2seq model that predicts realistic ASR outputs from word + phoneme sequences: a learned, context-dependent error channel instead of i.i.d. S/D/I. |
| *Improving speech recognition error prediction for modern and off-the-shelf speech recognizers* (2024). [arXiv:2408.11258](https://arxiv.org/abs/2408.11258) | Extends phonetic-confusion error prediction with sampling that mimics posterior-based acoustic models; targets off-the-shelf recognisers. |
| Jyothi & Fosler-Lussier (2010). Discriminative language modeling using simulated ASR errors. *Interspeech*. | Phone-confusion WFST to generate plausible word errors from text alone: cheap simulator whose confusion matrix can be scaled from good to bad. |
| Simonnet, Ghannay, Camelin & Estève (2018). Simulating ASR errors for training SLU systems. *LREC*. | French: error simulation calibrated on real ASR outputs, with control of the target error rate. |
| Tsvetkov, Metze & Dyer (2014). Augmenting translation models with simulated acoustic confusions for improved spoken language translation. *EACL*. | Phonetically grounded confusion sets: substitutions drawn by acoustic similarity, not uniformly. |
| ★ Koenecke, Choi, Mei, Schellmann & Sloane (2024). Careless Whisper: speech-to-text hallucination harms. *ACM FAccT*. [doi](https://doi.org/10.1145/3630106.3658996) | About 1% of Whisper transcriptions contain whole hallucinated phrases, more often for speakers with long non-vocal stretches. Slow, pause-heavy child reading is exactly that regime: model an insertion/hallucination rate conditioned on pause time. |
| Koenecke et al. (2020). Racial disparities in automated speech recognition. *PNAS* 117(14), 7684–7689. | WER differs by speaker group for every commercial system: ASR error rates should be conditioned on accent/dialect, mirroring the annotator's dialect leniency. |
| Molenaar et al. (2023); Gao et al. (2024, 2025) — see Model 3b. | Empirical evidence for target-text bias: narrow prompt LMs and Whisper's LM lower WER while missing true misreadings. Use them to set the false-accept parameter. |

## Corpora of children's read speech

Few corpora carry word-level miscue labels with more than one annotator; those that do (CHOREC, JASMIN, LetsRead) are the ones that can calibrate all three models jointly. No public French corpus with multi-annotator miscue labels was found; Alector is the closest public French resource.

| Corpus | Language, speakers | Size | Annotation relevant here | Reference |
| --- | --- | --- | --- | --- |
| CHOREC | Dutch (Flemish), 400 children incl. poor readers | 130 h | Orthographic + phonetic transcription, reading errors and strategies; inter/intra-annotator agreement reported | Cleuren et al. (2008), [acl](https://aclanthology.org/L08-1205/) |
| JASMIN-CGN (reading subset) | Dutch, 71 children aged 6–13 (story 1) | 2.05 h, 14,251 reading attempts, 615 incorrect | Orthographic/phonemic transcription, miscue labels | Used in Gao et al. (2024), [arXiv](https://arxiv.org/abs/2406.07060) |
| LetsRead | European Portuguese, 284 children aged 6–10 | 20 h | Sentences + pseudowords; disfluency types annotated; teacher grades | Proença et al. (2016), [pdf](https://microsoft.com/en-us/research/wp-content/uploads/2016/07/PROPOR2016_Proenca_etal_LetsRead_v1.0_notblind.pdf) |
| MPS | Indian primary schools (Maharashtra), 1,110 speakers | 19 h, 1,600 utterances | Manual verbatim transcription for miscue detection | Gothi et al. (2024), [github](https://github.com/DAP-Lab/mps_dataset) |
| Alector | French, 21 poor/dyslexic readers; 79 school texts with simplified versions | Text corpus + aligned misreadings | Word-level misreading transcriptions aligned to text (audio availability not checked) | Gala, Tack, Javourey-Drevet, François & Ziegler (2020), *LREC*, [hal](https://hal.archives-ouvertes.fr/hal-02503986) |
| e-FRAN Fluence (Grenoble) | French, 442 children grade 2–7 + 42 adults | 1,063 readings, >30 h | Multidimensional fluency ratings by 29 raters; pause/breathing data | Bailly et al. (2022), [doi](https://doi.org/10.1016/j.specom.2022.01.008); availability not stated |
| MyST | US English, \~1,300 children grades 3–5 | \~400 h, \~100K transcribed utterances | Conversational, not reading: for ASR adaptation only | Pradhan, Cole & Ward (2024), *LREC-COLING*, 12040–12045, [acl](https://aclanthology.org/2024.lrec-main.1052/) |
| CMU Kids | US English, children aged 6–11 reading sentences | LDC97S63 | Read sentences; classic reading-tutor test set | Eskenazi, Mostow & Graff (1997), LDC |
| CSLU / OGI Kids | US English, K–10 | LDC2007S18 | Prompted and spontaneous child speech | Shobaki, Hosom & Cole (2000), *ICSLP* |

## Parameter map and modelling gotchas

Each model reduces to a handful of parameters with literature-backed priors; the table maps each to its main sources above.

| Model | Parameter / dimension | Main sources |
| --- | --- | --- |
| Reader | Decoding skill (GPC knowledge) → errors on unfamiliar words and nonwords | Ziegler et al. 2014; Perry et al. 2019; Sprenger-Charolles et al. 2003 |
| Reader | Word familiarity from exposure (orthographic lexicon) | Share 1995; MANULEX; Perfetti 2007 |
| Reader | Serial decoding cost per letter/syllable (length effect, syllabified reading) | Zoccolotti et al. 2005; Ziegler & Goswami 2005 |
| Reader | Latent speed and accuracy, correlated; over-dispersion | van der Linden 2007; Potgieter et al. 2017; Qiao et al. 2025 |
| Reader | Event-type mix (substitution, omission, non-response, sounding-out, false start, repetition, self-correction) vs skill and text difficulty | Biemiller 1970, 1979; Black et al. 2007; Proença et al. 2016; Clay 1969 |
| Reader | Pauses and prosody (pause rate, duration, placement; F0 declination) | Godde et al. 2022; Schwanenflugel et al. 2004; Miller & Schwanenflugel 2008 |
| Reader | Text difficulty / passage effects | Francis et al. 2008; Benjamin & Schwanenflugel 2010; Kara et al. 2023 |
| Reader | Grade-level calibration targets | DEPP 2026; CSEN 2021; Hasbrouck & Tindal 2017; Kim et al. 2010 |
| Annotator | Discriminability d′ per rater | Macmillan & Creelman 2005; DeCarlo 2005 |
| Annotator | Criterion c per rater (lenient ↔ penalising) | DeCarlo et al. 2011; Linacre 1989; Patz et al. 2002 |
| Annotator | Token ambiguity / expectation bias toward the target word | Samuel 1981; Whitehill et al. 2009; Labov & Baker 2010 |
| Annotator | Scoring policy (self-corrections, insertions, hesitation timeout, dialect variants) | Petscher et al. 2013; Reed et al. 2019; Labov & Baker 2010 |
| Annotator | Live vs offline scoring | Nese & Kamata 2021; Cummings et al. 2014 |
| ASR | Baseline S/D/I by age and model family | Potamianos & Narayanan 2003; Fan et al. 2024; Gelin et al. 2021 |
| ASR | Target-text pull (false accepts on misread words) | Molenaar et al. 2023; Gao et al. 2024, 2025; Banerjee et al. 2003 |
| ASR | Phonetic structure of substitutions | Tsvetkov et al. 2014; Jyothi & Fosler-Lussier 2010; Serai et al. 2022 |
| ASR | Insertions/hallucinations during long pauses | Koenecke et al. 2024 |
| ASR | Group-dependent error rates (accent, L2, dialect) | Koenecke et al. 2020; Price et al. 2009 |

**Gotchas to design around**

- Human and ASR labels are not conditionally independent given the audio. Annotators expect the target word (Samuel 1981) and target-text-biased decoders do too (Molenaar 2023; Gao 2025), so both miss the same misreadings. Simulating them independently overstates the value of combining them and understates missed errors in weak readers.
- "Ground truth" is itself an annotator output. Build it from several offline annotators with a latent-class model (Dawid–Skene, HRM-SDT), or use a behavioural criterion like Labov & Baker's, rather than one live score.
- WER is the wrong objective for the ASR model. Whisper at 9.8% WER still scores 0.52 F1 on miscues (Gao 2024); parameterise and report misses on misread words and false alarms on correctly read words separately.
- Miscue prevalence drives precision. Only 2.82% of words were misread in Molenaar et al.'s Dutch sample, so the same detector looks very different on struggling readers; simulate across the whole skill range.
- Scoring policy moves WCPM. Crediting self-corrections, ignoring insertions and the hesitation timeout are policy choices; encode them explicitly in the annotator model rather than in the reader model.
- Passage effects can dominate. Six "equivalent" DIBELS stories gave mean WCPM from 67.9 to 93.9 (Francis 2008); include text parameters before attributing differences to annotators or ASR.
- The 1-minute probe is a censored process. Errors at the timer stop and on the last word are a named category of examiner error (Reed 2019); a simulator should model reading time explicitly, not only per-word outcomes.
- French-specific ambiguity: liaison, silent letters and schwa make "correctly read" partly a policy decision. No study found here quantifies annotator disagreement on these cases for French children; it is an open gap worth measuring.
