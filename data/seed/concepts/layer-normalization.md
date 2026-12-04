---
title: "Layer Normalization"
slug: layer-normalization
tags: [normalization, transformer]
field: dl
related: [batch-normalization, residual-connection]
---

Normalizes across the features of **each sample**, independent of the batch:

$$
\mu = \frac{1}{d}\sum_{i=1}^{d} x_i,\qquad \sigma^2 = \frac{1}{d}\sum_{i=1}^{d}(x_i-\mu)^2,\qquad y = \gamma\,\frac{x-\mu}{\sqrt{\sigma^2+\epsilon}} + \beta
$$

- Behaves the same at training and inference time, which suits variable-length sequences.
- The original Transformer applies it after the [[residual-connection]] (Post-LN); newer models apply it before (Pre-LN) for stability. RMSNorm drops the mean subtraction.
- Compared with [[batch-normalization]]: no batch statistics needed.
