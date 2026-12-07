# Project summary

The LIAA reading fluency project studies how oral-reading behaviour becomes an assessment result. It brings together a simulation of the reader, a model of human scoring, and a model of automatic speech recognition (ASR).

A recorded passage can contain slow decoding, a self-correction, or a skipped word. The scorer decides how those events count, and the recognizer may omit a sound or supply a word the child never said. The project keeps those three sources of variation visible from the passage through to the score.

## Reading science

**What did the child read, and how did they read it?** The reader model distinguishes decoding skill from attempted pace. It represents non-responses, omissions, substitutions, mispronunciations, and self-repairs. It also tracks pauses and sounding out so a correctly produced word can still carry information about how it was read.

Oral reading fluency includes accuracy, automaticity, and prosody. The simulation focuses on word identity and timing and represents some disruptions in fluency. It does not generate a complete model of expression or comprehension. [Fluency and its components](bibliography.html#kuhn2010) · [Computational reading development](bibliography.html#ziegler2014)

## Pedagogical science

**How does a reading performance become a score?** A manual transcript records what was heard. A scoring policy decides whether the word counts as correct. Two raters can hear the same self-correction and apply different rules to it, and two pupils with the same correct-word count can have different patterns of hesitations or errors.

The model represents pronunciation tolerance, fluency tolerance, and occasional scoring lapses separately. Timed probes and words correct per minute (WCPM) connect these word-level decisions to an assessment summary. Passage selection, scoring instructions, and rater agreement are part of interpreting that summary. [Passage effects](bibliography.html#francis2008) · [Examiner error](bibliography.html#cummings2014) · [Scoring rules](bibliography.html#dibels8)

## Automatic reading assessment science

**How closely does the automatic assessment reflect the reading?** ASR provides a candidate transcript for comparison with the passage and the human transcript. A recognizer can omit a correctly read word or normalize a mispronunciation to the expected spelling. These errors have different effects on word-level feedback and the final correct-word count.

The project reports word decisions and transcript edits separately, along with coverage, count error, and last-word position error. This makes it possible to see which part of the assessment changes when the recognizer changes. [Automatic assessment of oral reading accuracy](bibliography.html#molenaar2023) · [Reading miscue detection](bibliography.html#gao2024)

## What the site lets you investigate

- Read the [mathematical model](theory.html) to see how the three stages are represented and compared.
- Use [Metrics](metrics.html) to choose the measure that answers your question.
- Follow competing transcripts through [ASR decoding](decoding.html) and inspect the effect of a language model in the [decoding lab](decoding-lab.html).
- Change a transcript in the [assessment lab](metrics_page.html) and inspect the resulting labels and scores.

The model’s parameter values are illustrative. Using this framework to interpret pupils’ scores requires calibration with reading data and validation for the intended assessment setting.
