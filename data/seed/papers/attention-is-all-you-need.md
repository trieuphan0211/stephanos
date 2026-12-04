---
title: "Attention Is All You Need"
slug: attention-is-all-you-need
tags: [transformer, nlp]
authors:
  - "Ashish Vaswani"
  - "Noam Shazeer"
  - "Niki Parmar"
  - "Jakob Uszkoreit"
  - "Llion Jones"
  - "Aidan N. Gomez"
  - "Łukasz Kaiser"
  - "Illia Polosukhin"
year: 2017
venue: "NeurIPS 2017"
arxiv: "1706.03762"
status: to-read
topics: [self-attention, multi-head-attention, positional-encoding, residual-connection, layer-normalization]
bibtex: |
  @inproceedings{vaswani2017attention,
    title     = {Attention Is All You Need},
    author    = {Vaswani, Ashish and Shazeer, Noam and Parmar, Niki and Uszkoreit, Jakob and Jones, Llion and Gomez, Aidan N. and Kaiser, {\L}ukasz and Polosukhin, Illia},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {30},
    year      = {2017}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

The paper proposes the Transformer, a sequence-to-sequence architecture built only on attention, dropping RNNs and CNNs entirely. Thanks to [[self-attention]], the model processes the whole sequence in parallel, so it trains much faster. The Transformer set the state of the art at the time on WMT 2014 English–German and English–French translation.

## Key ideas

- Scaled dot-product [[self-attention]], combined into [[multi-head-attention]].
- Sine/cosine [[positional-encoding]] so the model knows token order.
- Every sublayer is wrapped in a [[residual-connection]] and [[layer-normalization]].

## Strengths and weaknesses

- Strength: parallelizes well, and the path between any two tokens has length O(1).
- Weakness: O(n²) cost in sequence length.

## Open questions and research ideas

- How can the O(n²) cost be reduced without losing quality (sparse attention, linear attention, FlashAttention)?
- Fixed or learned positional encoding: which generalizes better to sequences longer than those seen in training?
