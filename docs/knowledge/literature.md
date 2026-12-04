# Literature and source ledger

Scope: sources for a three-part probabilistic simulation chain of children's oral-reading assessment. A **reader model** maps a text to an utterance. An **annotator model** maps that utterance to human word labels. An **ASR model** maps the same utterance to a hypothesis. Concept tags use the notations in `vocabulary.ttl`.

Canonical records:
- `sources.yaml` is the curated source list: origin, model, core flag and claimed role.
- `sources_status.json` is generated: verification method, matched registry metadata and open-access links.
- `papers_manifest.tsv` is generated: full-text download status, URL, size and sha256.
- `references.bib` is generated from the above (`python scripts/literature.py bib`). Do not edit it by hand.

## Status of evidence (read this first)

Every row below is currently **listed only, not read**. The "role" column is the claim made by the input review that introduced the source. It is a secondary summary, not a verified reading of the paper. No numerical claim from these sources (rates, agreement figures, WCPM norms, F1 values) may be used as a model parameter until someone has checked it in the full text and recorded the location (page, table). Upgrade the review level per source as that happens (`listed only` → `abstract screened` → `full text read`, with notes).

## Inclusion rule

- **Included:** studies of reading, speech or annotation in English, French, Spanish or other European languages, plus language-independent methods (psychometric, annotation, signal-detection and ASR-error models). This was a user decision on 2026-12-03 and is recorded in `docs/decisions/0001-literature-language-scope.md`.
- **No fixed target language.** The project does not fix a target language or population. Where a source concerns one language, that is a property of the source, not a project commitment.
- **Pending checks:** sources flagged for a language check carry a note in `sources_status.json`. Currently that is `sabu2021`, whose speaker population has not been confirmed.

## Search log

| Date | Database/source | Query | Selection rule | Outcome |
|---|---|---|---|---|
| 2026-12-03 | `reviews/claude.md` (AI-generated review, reader × annotator × ASR) | n/a: merged all cited works | All cited works kept; duplicates merged by work identity | 120 works |
| 2026-12-03 | `reviews/chatgpt.md` (AI-generated review, same framework) | n/a: merged all cited works | Same; 20 works overlap with claude.md | 41 works, 21 additional; 141 total |
| 2026-12-03 | Crossref REST API (DOI lookup, then `query.bibliographic` with title + first author) | Title of each registry entry | Accept if title similarity ≥ 0.9 (≥ 0.8 for DOI lookup), year within ±2, first-author surname present | 108 verified (38 by DOI, 70 by search) |
| 2026-12-03 | arXiv API (`id_list`) | arXiv IDs given in inputs | Title similarity ≥ 0.8 | 9 verified |
| 2026-12-03 | OpenAlex API (`search`) | Title, for entries Crossref did not match | Same acceptance rule as Crossref search | 12 verified |
| 2026-12-03 | Landing pages (ACL Anthology, LDC) | Input URL | Page title matches entry title | 3 verified |
| 2026-12-03 | `reading_fluency_metrics_lab.html` (historical v1 filename) (user-supplied metrics specification) | n/a: metric definitions, no bibliography | Definitions adopted in ADR-0004 and ADR-0005; its example transcriptions are labelled illustrative by the specification itself | 0 works; definitions in docs/theory.md TH-007 |
| 2026-12-04 | `docs/metrics_page.html` (user-supplied metrics specification v2) | n/a: metric definitions, no bibliography | Adopted in ADR-0010 (human reading span); same examples plus a reading-span example | 0 works; definitions in docs/theory.md TH-007 |
| 2026-12-03 | Manual checks | Mis-matches and leftovers | Reviewed every search-based match by hand | 1 false match rejected (`rasch1960`); venue corrected (`gelin2025`: SLaTE 2025, not Interspeech); `gao2025slate` confirmed in the ISCA SLaTE 2025 index |

The upstream literature script generated these verification records and cached responses in `data/literature/cache/`.

**Not machine-verified (9)**:
- Unverified (5): `shriberg1994` (thesis), `lequette2008` (ELFE test), `rasch1960` (book), `linacre1989` (book), `kara2023silence` (PTAM; no DOI found).
- URL only (4): `csen2021` (PDF downloaded; title check passed), `dibels8` (home page only; guide edition not confirmed), `sctk` (software repository), `gao2025slate` (manually confirmed, see above).
- `godde2024`: the input gave no title; the real title was read from the downloaded PDF and then verified via Crossref.

These keep a `note` field in `references.bib` marking them UNVERIFIED.

**Known metadata discrepancies**:
- `kara2023equating`: published online 2023, issue year 2024.
- `eckes2015`: the DOI found may belong to the 2011 first edition, while the input cites the 2nd ed. (2015).
- `rasch1960`: the 1980 expanded edition is the commonly cited reprint.
- `suarezcoalla2016`: the input cites it as 2015 without authors; the registry shows 2016 (J. Res. Reading).
- `linacre1989`: chatgpt.md cites a Linacre (1991) chapter; it is merged here with the 1989 book pending a check.

## Full-text downloads (2026-12-03)

The upstream literature script downloaded the files through these open-access routes:
- publisher OA copies listed by OpenAlex;
- arXiv, ISCA archive, ACL Anthology, LREC proceedings;
- HAL and other institutional repositories;
- Europe PMC.

Every file had to start with a PDF header and contain at least 60% of its title words on the first two pages. Files are in git-ignored `data/literature/pdf/`; provenance is in `papers_manifest.tsv`, and all sha256 checksums verify.

| Outcome | Count | Notes |
|---|---|---|
| Downloaded (title check passed) | 58 | 20 of the 53 core sources; licences where reported: CC-BY 5, CC-BY-NC(-ND/-SA) 7, other OA 8, unreported 38 |
| Failed: an OA copy probably exists | 21 | Publisher/PMC/Europe PMC servers refused automated access (HTTP 403 or HTML challenge pages), or the link was a repository landing page. Not circumvented. Retrieve manually in a browser if needed. Also covers non-paper landing pages (`dibels8`, `sctk`, `eskenazi1997`) |
| No OA copy found | 62 | Mostly subscription journals and books; requires institutional access |

Core sources without full text (33; * = OA copy likely exists, manual browser download):
- Reader: `share1995`, `ziegler2014`*, `perry2019`*, `ziegler2005`, `kuhn2010`, `biemiller1970`, `fogarty2001`, `zoccolotti2005`, `goikoetxea2006`, `alvarezcanizo2020`, `godde2020`.
- Measurement: `rasch1960`, `vanderlinden2007`*, `kara2020`*, `francis2008`*.
- Annotator: `cummings2014`, `reed2019`, `labov2010`, `nese2021`*, `bailly2022`*, `proenca2017`, `macmillan2005`, `decarlo2005`, `decarlo2011`, `linacre1989`, `dawid1979`, `samuel1981`.
- ASR: `potamianos2003`, `mostow1993`, `bolanos2011`, `tepperman2011`, `hagen2007`, `ristad1998`.

## Disagreements between the two input reviews

These are recorded, not resolved. Resolving them is a modelling decision, not a literature fact.

1. **Population/language:** the two reviews favour different languages (French vs Spanish). Per the inclusion rule, the project fixes neither.
2. **Conditional independence of annotator and ASR:** chatgpt.md proposes P(H, A | U) = P(H | U) P(A | U) as an explicit assumption. claude.md argues against it: listener expectation (`samuel1981`) and target-text-biased decoders (`molenaar2023`, `gao2025prompts`) both pull toward the target word, so errors correlate. A candidate hypothesis to test, not a settled fact.
3. **Annotator parameterisation:**
   - claude.md: signal detection, with discriminability d′ and criterion c per rater (`decarlo2005`, `decarlo2011`).
   - chatgpt.md: logistic severity s_j and consistency β_j on a latent realisation quality q_i.
   - These are closely related parameterisations. The choice belongs in an ADR.
4. **ASR channel:**
   - chatgpt.md: stochastic edit transducers (`ristad1998`, `wang2020`) conditioned on reading events.
   - claude.md: adds an explicit target-text pull parameter and a pause-conditioned hallucination rate (`koenecke2024`).

Illustrative probabilities in both input documents are explicitly invented by their authors and are not evidence.

## Gaps noted by the inputs (unconfirmed)

- No joint simulator of reader × annotator × ASR was found by either review. This is a negative search result from two non-systematic AI-assisted reviews, not an established absence.
- No public French multi-annotator, word-level miscue corpus was found (claude.md).
- No study quantifying annotator disagreement on liaison/schwa/silent-letter cases was found (claude.md).

## Evidence ledger

Generated by `python scripts/literature.py ledger`. The Concepts column holds SKOS notations from `vocabulary.ttl`; the validator checks that they exist. Full-text status comes from `papers_manifest.tsv`; a downloaded file is not a read file.

<!-- ledger:start -->

| Key | Concepts | Core | Origin | Verification | Full text | Role claimed by input review (unverified) | Review level |
|---|---|---|---|---|---|---|---|
| share1995 | reader-model, self-teaching, orthographic-knowledge, decoding-skill | yes | C | crossref-doi | not-open-access | Self-teaching loop; item-level familiarity grows with exposure | listed only, not read |
| ziegler2014 | reader-model, self-teaching, computational-reading-model, developmental-dyslexia | yes | C+G | crossref-doi | failed(403) | Implemented self-teaching in CDP; developmental generator of word-level success | listed only, not read |
| perry2019 | reader-model, child-latent-state, computational-reading-model, developmental-dyslexia | yes | C | crossref-doi | failed(403,403) | Per-child low-dimensional skill profile (orthography, phonology, vocabulary) | listed only, not read |
| ziegler2020 | reader-model, child-latent-state, computational-reading-model, developmental-dyslexia |  | G | crossref-search | failed(403,403,403) | Individual trajectories from orthographic, phonological, vocabulary dimensions | listed only, not read |
| coltheart2001 | reader-model, lexical-route, sublexical-route, computational-reading-model, word-length |  | C | crossref-doi | not-open-access | Lexical vs serial sublexical route; regularisation errors; length effect | listed only, not read |
| perry2007 | reader-model, computational-reading-model, sublexical-route |  | C+G | crossref-doi | not-open-access | CDP+ architecture used in developmental simulations | listed only, not read |
| pritchard2018 | reader-model, self-teaching, computational-reading-model |  | C+G | crossref-search | failed(403) | DRC-based self-teaching implementation; architecture-robustness check | listed only, not read |
| harm1999 | reader-model, computational-reading-model, decoding-skill, developmental-dyslexia |  | C | crossref-doi | not-open-access | Triangle model; graded phonological impairment | listed only, not read |
| ziegler2005 | reader-model, orthographic-consistency, decoding-skill | yes | C | crossref-doi | not-open-access | Orthographic consistency sets decoding grain size | listed only, not read |
| seymour2003 | reader-model, orthographic-consistency, reading-accuracy-rate |  | C | crossref-doi | not-open-access | End-of-grade-1 accuracy/latency across 13 orthographies incl. French | listed only, not read |
| ehri2005 | reader-model, developmental-phase |  | C | crossref-doi | not-open-access | Phase model of word reading; discrete-stage alternative | listed only, not read |
| laberge1974 | reader-model, automaticity, latent-reading-speed |  | C | crossref-doi | not-open-access | Automaticity theory; speed as separate latent dimension | listed only, not read |
| perfetti2007 | reader-model, lexical-quality, word-familiarity |  | C | crossref-doi | not-open-access | Lexical quality hypothesis; item-level variability | listed only, not read |
| kuhn2010 | reader-model, fluency-measurement, reading-fluency, automaticity, reading-prosody | yes | C | crossref-search | not-open-access | Fluency = accuracy + automaticity + prosody | listed only, not read |
| fuchs2001 | fluency-measurement, wcpm, reading-fluency |  | C+G | crossref-doi | not-open-access | Why WCPM works as a proxy | listed only, not read |
| biemiller1970 | reader-model, substitution-miscue, non-response, developmental-phase | yes | C | crossref-search | not-open-access | Developmental shift in error types in first graders | listed only, not read |
| biemiller1979 | reader-model, substitution-miscue, non-response, text-difficulty |  | C | crossref-doi | not-open-access | Ability x text-difficulty interaction on error type | listed only, not read |
| goodman1969 | reader-model, miscue, substitution-miscue |  | C | crossref-search | not-open-access | Miscue taxonomy (graphic, phonemic, syntactic, semantic) | listed only, not read |
| clay1969 | reader-model, self-correction |  | C | crossref-search | not-open-access | Self-correction rate as developmental marker | listed only, not read |
| black2007 | reader-model, asr-model, disfluency, sounding-out, hesitation, miscue-detection | yes | C+G | crossref-search | downloaded | Disfluent miscue classes and base rates (K-2) | listed only, not read |
| proenca2016 | reader-model, read-speech-corpus, disfluency, intra-word-pause, false-start, repetition, mispronunciation, sounding-out | yes | C | crossref-search | downloaded | LetsRead corpus; disfluency frequencies by grade | listed only, not read |
| shriberg1994 | reader-model, disfluency, repetition, false-start, self-correction |  | C | unverified | not-open-access | Reparandum-interregnum-repair structure | listed only, not read |
| mostow2002 | reader-model, asr-model, substitution-miscue, miscue-annotation | yes | G | crossref-search | downloaded | Predicts which wrong words children produce for a target from >100k miscues | listed only, not read |
| fogarty2001 | reader-model, substitution-miscue, decoding-skill | yes | G | openalex-search | not-open-access | Context-dependent decoding-error rules learned from ~70k mistakes | listed only, not read |
| vidal2025 | reader-model, asr-model, disfluency, generative-simulation |  | G | crossref-search | downloaded | Synthetic Spanish disfluencies for LM estimation (described as the team's prior work) | listed only, not read |
| zoccolotti2005 | reader-model, word-length, sublexical-route, developmental-dyslexia | yes | C | crossref-doi | not-open-access | Length effect on naming latency vs grade | listed only, not read |
| sprengercharolles2003 | reader-model, lexicality, word-frequency, orthographic-consistency |  | C | crossref-search | downloaded | French grades 1-4 lexicality/regularity/frequency effects | listed only, not read |
| lete2004 | reader-model, word-frequency, lexical-database |  | C | crossref-search | downloaded | Grade-level French word frequencies | listed only, not read |
| goikoetxea2006 | reader-model, miscue, substitution-miscue, orthographic-consistency | yes | G | crossref-search | not-open-access | Spanish grade 1-2 error categories | listed only, not read |
| davies2007 | reader-model, word-length, word-frequency, developmental-dyslexia |  | G | crossref-search | not-open-access | Length, frequency, neighbourhood effects in Spanish | listed only, not read |
| alvarezcanizo2018 | reader-model, word-frequency, decoding-skill |  | G | crossref-search | failed(200) | Sublexical variables and Spanish fluency | listed only, not read |
| alvarezcanizo2020 | reader-model, reading-prosody, pause | yes | G | crossref-search | not-open-access | Longitudinal accuracy, timing, pauses, intonation grades 1-3 | listed only, not read |
| suarezcoalla2016 | reader-model, self-teaching, word-length, orthographic-knowledge |  | G | crossref-search | not-open-access | Repeated exposure reduces length effect (cited as 2015 in input) | listed only, not read |
| godde2022 | reader-model, pause, reading-prosody | yes | C+G | crossref-doi | downloaded | Pause frequency, duration, placement by grade (French) | listed only, not read |
| godde2020 | reader-model, reading-prosody | yes | C | crossref-doi | not-open-access | Prosody development review | listed only, not read |
| schwanenflugel2004 | reader-model, reading-prosody, decoding-skill, pause |  | C+G | crossref-search | failed(200,403) | Prosody as a function of decoding skill | listed only, not read |
| miller2008 | reader-model, reading-prosody, pause |  | C | crossref-search | failed(200,403) | Pause reduction and pitch contour predict later fluency | listed only, not read |
| benjamin2010 | reader-model, reading-prosody, text-difficulty |  | C | crossref-doi | not-open-access | Prosody degrades on harder text | listed only, not read |
| lee1999 | reader-model, asr-model, child-speech-variability |  | C | crossref-doi | not-open-access | Child acoustic parameters by age | listed only, not read |
| depp2026 | fluency-measurement, wcpm, fluency-norm | yes | C | openalex-search | downloaded | French national WCPM means by grade (Sept 2025) | listed only, not read |
| csen2021 | fluency-measurement, wcpm, fluency-norm |  | C | url-only | downloaded | Expected French fluency per grade | listed only, not read |
| lequette2008 | fluency-measurement, wcpm, fluency-norm, timed-reading-probe |  | C | unverified | not-open-access | French standard fluency test and norms | listed only, not read |
| hasbrouck2017 | fluency-measurement, wcpm, fluency-norm |  | C | openalex-search | downloaded | US WCPM percentiles grades 1-6 | listed only, not read |
| dibels8 | annotator-model, fluency-measurement, scoring-policy, timed-reading-probe, wcpm |  | G | url-only | failed(200) | Official ORF scoring rules (omissions, substitutions, hesitation >3 s, self-corrections) | listed only, not read |
| rasch1960 | reader-model, fluency-measurement, rasch-poisson-model, latent-reading-speed | yes | C | unverified | not-open-access | Multiplicative Poisson model for misreadings and speed | listed only, not read |
| rasch1961 | fluency-measurement, rasch-poisson-model |  | C | openalex-search | downloaded | Berkeley Symposium companion to Rasch (1960) | listed only, not read |
| jansen1986 | reader-model, fluency-measurement, rasch-poisson-model |  | C | crossref-search | not-open-access | Gamma-prior misreading model | listed only, not read |
| jansen1997 | reader-model, fluency-measurement, rasch-poisson-model, latent-reading-speed |  | C | crossref-search | not-open-access | Speed model with child covariates | listed only, not read |
| verhelst2009 | fluency-measurement, rasch-poisson-model, timed-probe-censoring |  | C | openalex-search | downloaded | Counts under time limits; censored 1-minute probe | listed only, not read |
| vanderlinden2007 | reader-model, fluency-measurement, speed-accuracy-model, latent-reading-speed, latent-reading-accuracy | yes | C | crossref-search | failed(200) | Joint speed-accuracy hierarchical model | listed only, not read |
| potgieter2017 | reader-model, fluency-measurement, speed-accuracy-model, model-based-wcpm | yes | C | arxiv | downloaded | Binomial accuracy + log-normal time factor model | listed only, not read |
| kara2020 | reader-model, fluency-measurement, speed-accuracy-model, model-based-wcpm | yes | C | crossref-doi | failed(403,403) | Model-based WCPM; bspam R package | listed only, not read |
| qiao2025 | fluency-measurement, model-based-wcpm |  | C | crossref-doi | failed(200,403) | Over-dispersion in word-correct counts | listed only, not read |
| potgieter2024 | fluency-measurement, model-based-wcpm, speed-accuracy-model |  | C | crossref-doi | not-open-access | Frequentist estimation and SEs for model-based WCPM | listed only, not read |
| kara2023silence | reader-model, fluency-measurement, pause, wcpm |  | C | unverified | not-open-access | Between-word silences predict ORF | listed only, not read |
| kara2023equating | fluency-measurement, text-difficulty, form-effect, model-based-wcpm |  | C | crossref-doi | failed(200,403) | Passage parameters on a common scale | listed only, not read |
| christ2007 | fluency-measurement, standard-error-of-measurement, wcpm |  | C | crossref-search | not-open-access | SEM of WCPM | listed only, not read |
| ardoin2009 | fluency-measurement, standard-error-of-measurement, form-effect |  | C | crossref-search | not-open-access | Slope SEs vs passage inconsistency | listed only, not read |
| francis2008 | reader-model, fluency-measurement, form-effect, text-difficulty, wcpm | yes | C | crossref-search | failed(200,403,403) | Passage form effects on WCPM | listed only, not read |
| kim2010 | fluency-measurement, wcpm |  | C | crossref-search | not-open-access | ORF growth curves grades 1-3 | listed only, not read |
| petscher2013 | fluency-measurement, annotator-model, scoring-policy, standard-error-of-measurement, form-effect |  | C | crossref-search | failed(200,200) | Open CBM-R measurement problems and scoring conventions | listed only, not read |
| cummings2014 | annotator-model, examiner-error | yes | C+G | crossref-doi | not-open-access | Examiner scoring error rates | listed only, not read |
| reed2019 | annotator-model, examiner-error, detection-error, self-correction, timed-probe-censoring | yes | C+G | crossref-doi | not-open-access | Taxonomy of scorer mismarkings by event type | listed only, not read |
| reed2014 | annotator-model, examiner-error |  | C | crossref-doi | not-open-access | Scoring fidelity rarely reported | listed only, not read |
| labov2010 | annotator-model, reader-model, miscue, language-variety-variant, reference-label | yes | C | crossref-doi | not-open-access | Behavioural definition of a true error; dialect leniency | listed only, not read |
| cleuren2008 | annotator-model, read-speech-corpus, inter-annotator-agreement, multi-annotator-labels, miscue-annotation | yes | C+G | crossref-search | downloaded | CHOREC; inter/intra-annotator agreement by tier | listed only, not read |
| nese2021 | annotator-model, asr-model, live-scoring, offline-scoring, examiner-error, wcpm | yes | C | crossref-doi | failed(403) | Live human vs ASR vs offline human criterion | listed only, not read |
| bailly2022 | annotator-model, asr-model, read-speech-corpus, fluency-rating-scale, inter-annotator-agreement, reading-prosody | yes | C+G | crossref-doi | failed(403) | French multi-rater fluency ratings; automatic assessment | listed only, not read |
| godde2021 | annotator-model, fluency-measurement, fluency-rating-scale, inter-annotator-agreement, reading-prosody |  | C | crossref-doi | failed(403) | French Multidimensional Fluency Scale; inter-rater agreement | listed only, not read |
| godde2024 | fluency-measurement, wcpm |  | C | crossref-search | downloaded | Critique of WCPM in national evaluations | listed only, not read |
| proenca2017 | annotator-model, asr-model, miscue-detection, inter-annotator-agreement, false-start, repetition | yes | C+G | crossref-doi | not-open-access | Task-specific lattices; between-rater variance on global scores | listed only, not read |
| black2009 | annotator-model, asr-model, inter-annotator-agreement |  | C | crossref-search | downloaded | Cues evaluators use; automatic vs mean rating | listed only, not read |
| gao2025slate | annotator-model, miscue-annotation, token-ambiguity, scoring-policy | yes | G | url-only | downloaded | Ambiguities in labelling attempts, reductions, disfluencies | listed only, not read |
| bai2021 | annotator-model, asr-model, miscue-detection, detection-performance |  | G | crossref-search | downloaded | Human vs automatic decisions on 11,849 words; thresholds | listed only, not read |
| macmillan2005 | annotator-model, signal-detection-rater-model, rater-discriminability, rater-severity | yes | C | openalex-search | not-open-access | d', criterion c, ROC | listed only, not read |
| decarlo2005 | annotator-model, signal-detection-rater-model, rater-severity, rater-discriminability | yes | C | crossref-search | not-open-access | Raters as SDT observers | listed only, not read |
| decarlo2011 | annotator-model, hierarchical-rater-model, signal-detection-rater-model | yes | C | crossref-doi | not-open-access | HRM-SDT; sirt::rm.sdt | listed only, not read |
| patz2002 | annotator-model, hierarchical-rater-model, rater-severity, rater-consistency |  | C | crossref-search | downloaded | Original HRM | listed only, not read |
| linacre1989 | annotator-model, many-facet-rasch-model, rater-severity | yes | C+G | unverified | not-open-access | Rater severity as a facet (G cites a Linacre 1991 chapter; resolved here to the book) | listed only, not read |
| eckes2015 | annotator-model, many-facet-rasch-model, rater-severity |  | C+G | crossref-doi | not-open-access | Textbook on rater severity estimation | listed only, not read |
| dawid1979 | annotator-model, latent-class-annotation-model, reference-label | yes | C+G | crossref-search | not-open-access | Per-annotator confusion matrices without gold standard | listed only, not read |
| whitehill2009 | annotator-model, latent-class-annotation-model, token-ambiguity |  | C+G | openalex-search | downloaded | GLAD: expertise x item difficulty | listed only, not read |
| raykar2010 | annotator-model, latent-class-annotation-model |  | C | openalex-search | downloaded | Joint classifier + annotator sensitivity/specificity | listed only, not read |
| passonneau2014 | annotator-model, latent-class-annotation-model, inter-annotator-agreement |  | C | crossref-search | downloaded | Bayesian Dawid-Skene for corpus construction | listed only, not read |
| paun2018 | annotator-model, latent-class-annotation-model |  | C | crossref-search | downloaded | Pooled vs unpooled vs hierarchical annotator models | listed only, not read |
| samuel1981 | annotator-model, expectation-bias | yes | C | crossref-doi | not-open-access | Expectation lowers d' and biases toward intact word | listed only, not read |
| warren1970 | annotator-model, expectation-bias |  | C | crossref-search | not-open-access | Phonemic restoration | listed only, not read |
| ganong1980 | annotator-model, expectation-bias |  | C | crossref-search | not-open-access | Lexical bias in phonetic categorisation | listed only, not read |
| potamianos2003 | asr-model, child-speech-variability, word-error-rate | yes | C | crossref-search | not-open-access | Child vs adult WER; age covariate | listed only, not read |
| gerosa2007 | asr-model, child-speech-variability |  | C | crossref-search | downloaded | Acoustic variability vs recognition errors | listed only, not read |
| shivakumar2020 | asr-model, child-speech-variability |  | C | crossref-search | downloaded | Adaptation strategies by age | listed only, not read |
| fan2024 | asr-model, word-error-rate, child-speech-variability | yes | C | arxiv | downloaded | Foundation-model WER ranges on child corpora | listed only, not read |
| attia2023 | asr-model, word-error-rate |  | C | arxiv | downloaded | Whisper fine-tuning on MyST | listed only, not read |
| gelin2021e2e | asr-model, phone-recognition, phone-error-rate | yes | C | crossref-doi | downloaded | French young readers phone recognition (Lalilo) | listed only, not read |
| blockmedin2025 | asr-model, phone-recognition, miscue-detection | yes | C | arxiv | downloaded | SSL phoneme recognition for French child reading | listed only, not read |
| bhardwaj2022 | asr-model, child-speech-variability |  | C | crossref-doi | downloaded | Survey of child ASR | listed only, not read |
| mostow1993 | asr-model, miscue-detection, false-rejection | yes | C | openalex-search | not-open-access | Miscue detection vs false alarm framing | listed only, not read |
| banerjee2003 | asr-model, reader-model, miscue-detection, false-rejection, false-acceptance | yes | C+G | crossref-search | downloaded | Predicted miscues in LM: detection vs false-alarm trade-off | listed only, not read |
| mostow2009 | asr-model, reading-prosody |  | C | crossref-search | downloaded | Prosody scoring vs adult narrations | listed only, not read |
| bolanos2011 | asr-model, wcpm, miscue-detection | yes | C | crossref-search | not-open-access | Canonical automated WCPM pipeline | listed only, not read |
| bolanos2013jep | asr-model, annotator-model, wcpm, reading-prosody |  | C+G | crossref-search | not-open-access | Automated vs human on accuracy, rate, expressiveness | listed only, not read |
| bolanos2013specom | asr-model, reading-prosody, fluency-rating-scale |  | C | crossref-search | not-open-access | Automatic expressiveness scoring | listed only, not read |
| downey2011 | asr-model, wcpm |  | C | openalex-search | downloaded | Rule-based LMs for children's passages | listed only, not read |
| balogh2012 | asr-model, wcpm |  | C | crossref-search | not-open-access | Adult companion to Downey et al. 2011 | listed only, not read |
| leite2026 | asr-model, wcpm |  | C | url-title | downloaded | Off-the-shelf ASR WCPM on 320 recordings | listed only, not read |
| beigmanklebanov2024 | asr-model, miscue-detection |  | C | url-title | downloaded | Deployed miscue detection at scale | listed only, not read |
| tepperman2011 | asr-model, annotator-model, reader-model, miscue-detection, language-variety-variant | yes | C | crossref-search | not-open-access | Bayesian network scoring like a teacher | listed only, not read |
| tepperman2007 | asr-model, miscue-detection |  | C | crossref-search | downloaded | Generative story linking ASR features and mistakes | listed only, not read |
| price2009 | asr-model, language-variety-variant, miscue-detection |  | C | crossref-search | not-open-access | TBALL; accent vs reading-error confound | listed only, not read |
| proenca2018 | asr-model, mispronunciation, miscue-detection, detection-performance |  | C | crossref-search | failed(200) | Detection at fixed false-alarm rate | listed only, not read |
| cleuren2006 | asr-model, miscue-detection |  | C | crossref-search | downloaded | SPACE two-layer recogniser (Dutch) | listed only, not read |
| molenaar2023 | asr-model, target-text-bias, prompt-conditioned-decoding, detection-performance, word-error-rate | yes | C | arxiv | downloaded | Prompt LM lowers WER but worsens error detection | listed only, not read |
| gao2024 | asr-model, miscue-detection, detection-performance, word-error-rate | yes | C+G | arxiv | downloaded | Whisper vs wav2vec2 miss/false-alarm trade-off | listed only, not read |
| gao2025prompts | asr-model, target-text-bias, prompt-conditioned-decoding, detection-performance | yes | C+G | arxiv | downloaded | Whisper corrects reading mistakes; prompting improves F1 | listed only, not read |
| smith2025 | asr-model, prompt-conditioned-decoding, miscue-detection |  | C | arxiv | downloaded | Target-text prompting for verbatim transcription | listed only, not read |
| gothi2024 | asr-model, read-speech-corpus, miscue-detection |  | C | crossref-doi | downloaded | MPS dataset; two-pass detection | listed only, not read |
| sabu2021 | asr-model, reading-prosody |  | C | crossref-search | not-open-access | Phrase boundary/prominence detection | listed only, not read |
| witt2000 | asr-model, goodness-of-pronunciation |  | C | crossref-search | not-open-access | Goodness of Pronunciation | listed only, not read |
| hagen2007 | asr-model, miscue, word-error-rate | yes | G | crossref-search | not-open-access | Miscues ~8% of corpus but ~30% of recognition errors | listed only, not read |
| yilmaz2014 | asr-model, miscue-detection |  | G | crossref-search | downloaded | Phone confusion model in FST decoding | listed only, not read |
| groenhof2025 | asr-model, miscue-detection |  | G | openalex-search | not-open-access | wav2vec2 vs Whisper vs human judgements | listed only, not read |
| gelin2025 | asr-model, wcpm, phone-recognition |  | G | crossref-search | downloaded | Word+phoneme ASR improves WCPM MAE | listed only, not read |
| harmsen2025 | asr-model, fluency-measurement, reading-prosody |  | G | crossref-search | downloaded | 15 fluency measures from ASR vs human transcripts | listed only, not read |
| morris2004 | asr-model, fluency-measurement, word-error-rate, asr-edit-error | yes | C | crossref-search | downloaded | S/D/I decomposition; MER, WIL | listed only, not read |
| sctk | asr-model, fluency-measurement, sequence-alignment, word-error-rate |  | C | url-only | failed(200) | Reference alignment for S/D/I counts | listed only, not read |
| gelin2021sim | asr-model, reader-model, generative-simulation, phone-recognition | yes | C | crossref-search | downloaded | Synthetic reading mistakes for French phone recogniser | listed only, not read |
| serai2022 | asr-model, asr-error-simulation | yes | C | crossref-doi | downloaded | Learned context-dependent ASR error channel | listed only, not read |
| asrerrpred2024 | asr-model, asr-error-simulation |  | C | arxiv | downloaded | Error prediction mimicking posterior-based AMs | listed only, not read |
| jyothi2010 | asr-model, asr-error-simulation |  | C | crossref-search | downloaded | Phone-confusion WFST error simulator | listed only, not read |
| simonnet2018 | asr-model, asr-error-simulation |  | C | crossref-search | downloaded | French ASR error simulation at target error rate | listed only, not read |
| tsvetkov2014 | asr-model, asr-error-simulation, asr-substitution |  | C | crossref-search | downloaded | Phonetically grounded confusion sets | listed only, not read |
| koenecke2024 | asr-model, asr-hallucination | yes | C | crossref-doi | downloaded | Whisper hallucinations during non-vocal stretches | listed only, not read |
| koenecke2020 | asr-model, language-variety-variant, word-error-rate |  | C | crossref-search | failed(403,403) | Group-dependent WER | listed only, not read |
| schatzmann2007 | asr-model, asr-error-simulation |  | G | crossref-search | not-open-access | Statistical simulation of recognition errors and confidences | listed only, not read |
| wang2020 | asr-model, asr-error-simulation | yes | G | crossref-search | downloaded | n-gram confusion sampling at configurable WER | listed only, not read |
| ristad1998 | asr-model, reader-model, stochastic-edit-transducer | yes | G | crossref-search | not-open-access | Stochastic edit transducer learning | listed only, not read |
| gala2020 | read-speech-corpus, reader-model, miscue-annotation, developmental-dyslexia |  | C | openalex-search | downloaded | French aligned misreadings | listed only, not read |
| pradhan2024 | read-speech-corpus, asr-model, child-speech-variability |  | C | crossref-search | downloaded | Child conversational speech for ASR adaptation | listed only, not read |
| eskenazi1997 | read-speech-corpus |  | C | url-title | failed(200) | Children reading sentences | listed only, not read |
| shobaki2000 | read-speech-corpus, child-speech-variability |  | C | crossref-search | downloaded | CSLU Kids corpus | listed only, not read |
| oralreading2026 | read-speech-corpus, miscue-annotation |  | G | crossref-search | downloaded | 63 children grades 1-3; word timestamps; 10 error categories | listed only, not read |

<!-- ledger:end -->

## Rules

- Record a numerical claim as **reported** only after it has been checked in the source, with its location.
- Track rejected or contradictory sources with reasons.
- Never cite a paywalled paper as read unless its full text was actually read.
- Regenerate verification records, BibTeX, and the ledger with the upstream literature tool after editing `sources.yaml`.
