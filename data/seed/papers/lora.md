---
title: "LoRA: Low-Rank Adaptation of Large Language Models"
slug: lora-low-rank-adaptation-of-large-language-models
tags: [llm, fine-tuning]
authors:
  - "Edward J. Hu"
  - "Yelong Shen"
  - "Phillip Wallis"
  - "Zeyuan Allen-Zhu"
  - "Yuanzhi Li"
  - "Shean Wang"
  - "Lu Wang"
  - "Weizhu Chen"
year: 2022
venue: "ICLR 2022"
arxiv: "2106.09685"
status: to-read
topics: [low-rank-adaptation, transfer-learning]
bibtex: |
  @inproceedings{hu2022lora,
    title     = {{LoRA}: Low-Rank Adaptation of Large Language Models},
    author    = {Hu, Edward J. and Shen, Yelong and Wallis, Phillip and Allen-Zhu, Zeyuan and Li, Yuanzhi and Wang, Shean and Wang, Lu and Chen, Weizhu},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2022}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

Fully fine-tuning a large model is memory-hungry, and every task needs its own full copy. [[low-rank-adaptation]] keeps the original weights frozen and learns only two low-rank matrices per layer, cutting trainable parameters by up to thousands of times. Quality matches full fine-tuning with no inference slowdown, since the learned update can be merged into the weights.

## Key ideas

$$
W' = W_0 + \Delta W = W_0 + BA,\qquad B \in \mathbb{R}^{d \times r},\; A \in \mathbb{R}^{r \times k},\; r \ll \min(d, k)
$$

- Hypothesis: the change during adaptation has a low "intrinsic rank".

## Strengths and weaknesses

- Strength: cheap, and switching tasks just means swapping a small pair of matrices; the basis of QLoRA and most LLM fine-tuning today.
- Weakness: choosing the rank $r$ and which layers to adapt is still trial and error.

## Open questions and research ideas

- Try LoRA at different ranks on a Vietnamese classification task and measure the trade-off between rank and accuracy.
