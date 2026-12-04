---
title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding"
slug: bert-pre-training-of-deep-bidirectional-transformers-for-language-understanding
tags: [transformer, nlp, pretraining]
authors:
  - "Jacob Devlin"
  - "Ming-Wei Chang"
  - "Kenton Lee"
  - "Kristina Toutanova"
year: 2019
venue: "NAACL 2019"
arxiv: "1810.04805"
status: to-read
topics: [self-attention, transfer-learning, embedding]
bibtex: |
  @inproceedings{devlin2019bert,
    title     = {{BERT}: Pre-training of Deep Bidirectional Transformers for Language Understanding},
    author    = {Devlin, Jacob and Chang, Ming-Wei and Lee, Kenton and Toutanova, Kristina},
    booktitle = {Proceedings of NAACL-HLT},
    year      = {2019}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

BERT pretrains a bidirectional Transformer encoder on unlabeled text, then fine-tunes it for each task with just a small output layer. The two pretraining objectives are masked language modeling and next sentence prediction. The model set new records on 11 NLP tasks, including GLUE and SQuAD.

## Key ideas

- Masked LM: randomly mask 15% of tokens and predict them, so every token sees both left and right context through [[self-attention]].
- Pretrain once, then [[transfer-learning]] to many tasks.
- The input representation is the sum of token, position and segment [[embedding]]s.

## Strengths and weaknesses

- Strength: one shared foundation model for many tasks, with cheap fine-tuning.
- Weakness: the [MASK] token never appears during fine-tuning; next sentence prediction later proved unnecessary (RoBERTa).

## Open questions and research ideas

- What place is left for encoder-only models like BERT when decoder-only LLMs can also classify?
