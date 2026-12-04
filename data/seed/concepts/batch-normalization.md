---
title: "Batch Normalization"
slug: batch-normalization
tags: [normalization, cnn]
field: dl
related: [layer-normalization, gradient-descent]
aliases: ["BatchNorm"]
---

Normalizes each feature by the mean and variance **of the mini-batch**, then learns a scale $\gamma$ and shift $\beta$:

$$
\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y = \gamma \hat x + \beta
$$

- Allows larger learning rates in [[gradient-descent]] and is less sensitive to initialization.
- At inference time it uses accumulated running statistics.
- Works poorly with small batches or sequences; use [[layer-normalization]] there.
