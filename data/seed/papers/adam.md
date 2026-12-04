---
title: "Adam: A Method for Stochastic Optimization"
slug: adam-a-method-for-stochastic-optimization
tags: [optimization]
authors:
  - "Diederik P. Kingma"
  - "Jimmy Ba"
year: 2015
venue: "ICLR 2015"
arxiv: "1412.6980"
status: to-read
topics: [gradient-descent]
bibtex: |
  @inproceedings{kingma2015adam,
    title     = {Adam: A Method for Stochastic Optimization},
    author    = {Kingma, Diederik P. and Ba, Jimmy},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2015}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

Adam is a variant of stochastic [[gradient-descent]] with a separate learning rate for each parameter. It keeps running averages of the gradient (first moment) and of the squared gradient (second moment), with bias correction early on. It needs little hyperparameter tuning, so it became the default optimizer for deep learning.

## Key ideas

$$
m_t = \beta_1 m_{t-1} + (1-\beta_1) g_t,\qquad v_t = \beta_2 v_{t-1} + (1-\beta_2) g_t^2
$$

$$
\theta_t = \theta_{t-1} - \alpha \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}
$$

- Defaults: $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.

## Strengths and weaknesses

- Strength: converges quickly and stays stable with sparse, noisy gradients.
- Weakness: the convergence proof in the paper has an error (pointed out by AMSGrad); weight decay folded into the gradient works poorly, which led to AdamW.
