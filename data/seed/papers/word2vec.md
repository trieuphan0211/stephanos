---
title: "Efficient Estimation of Word Representations in Vector Space"
slug: efficient-estimation-of-word-representations-in-vector-space
tags: [nlp, embedding]
authors:
  - "Tomas Mikolov"
  - "Kai Chen"
  - "Greg Corrado"
  - "Jeffrey Dean"
year: 2013
venue: "ICLR 2013 (workshop)"
arxiv: "1301.3781"
status: to-read
topics: [embedding]
bibtex: |
  @inproceedings{mikolov2013efficient,
    title     = {Efficient Estimation of Word Representations in Vector Space},
    author    = {Mikolov, Tomas and Chen, Kai and Corrado, Greg and Dean, Jeffrey},
    booktitle = {International Conference on Learning Representations (ICLR), Workshop Track},
    year      = {2013}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

The paper introduces word2vec, with two simple architectures, CBOW and Skip-gram, for learning word [[embedding]]s from large text corpora. The models are shallow, so they train on billions of words in a few hours. The learned vectors keep semantic relations that support arithmetic, most famously king − man + woman ≈ queen.

## Key ideas

- CBOW predicts the middle word from its context; Skip-gram predicts the context from a word.
- A test set of semantic and syntactic analogies.

## Strengths and weaknesses

- Strength: kicked off the wave of distributed representations in NLP.
- Weakness: one vector per word, so meanings are not distinguished by context (a problem BERT later solved).
