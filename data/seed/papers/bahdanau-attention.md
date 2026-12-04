---
title: "Neural Machine Translation by Jointly Learning to Align and Translate"
slug: neural-machine-translation-by-jointly-learning-to-align-and-translate
tags: [nlp, attention]
authors:
  - "Dzmitry Bahdanau"
  - "Kyunghyun Cho"
  - "Yoshua Bengio"
year: 2015
venue: "ICLR 2015"
arxiv: "1409.0473"
status: to-read
topics: [softmax]
bibtex: |
  @inproceedings{bahdanau2015neural,
    title     = {Neural Machine Translation by Jointly Learning to Align and Translate},
    author    = {Bahdanau, Dzmitry and Cho, Kyunghyun and Bengio, Yoshua},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2015}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

RNN encoder-decoder models compress the whole source sentence into one fixed vector, so they translate long sentences poorly. The paper lets the decoder, at every step, "look back" at all encoder states with weights computed by a [[softmax]]: the first attention mechanism in machine translation. Translation of long sentences improves clearly, and the weight matrix reveals the alignment between the two languages.

## Key ideas

- A different context vector for each target word: a weighted average of the source states.
- A bidirectional RNN encoder.

## Strengths and weaknesses

- Strength: the direct ancestor of [[self-attention]] in the Transformer.
- Weakness: still sequential like any RNN, so hard to parallelize.
