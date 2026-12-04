---
title: "Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift"
slug: batch-normalization
tags: [optimization, normalization]
authors:
  - "Sergey Ioffe"
  - "Christian Szegedy"
year: 2015
venue: "ICML 2015"
arxiv: "1502.03167"
status: to-read
topics: [batch-normalization]
bibtex: |
  @inproceedings{ioffe2015batch,
    title     = {Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift},
    author    = {Ioffe, Sergey and Szegedy, Christian},
    booktitle = {International Conference on Machine Learning (ICML)},
    year      = {2015}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

The paper normalizes each layer's inputs by the mean and variance of the mini-batch, then lets the network relearn a scale and shift. [[batch-normalization]] allows larger learning rates, reduces dependence on initialization and has a mild regularizing effect. An Inception network with BN reaches the same accuracy in 14 times fewer training steps.

## Key ideas

$$
\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y = \gamma \hat x + \beta
$$

- At inference time, the running mean and variance accumulated during training are used.

## Strengths and weaknesses

- Strength: speeds up training dramatically and became almost standard for CNNs.
- Weakness: the "internal covariate shift" explanation was questioned by later work; it depends on batch size, so Transformers use [[layer-normalization]] instead.
