---
title: "Gradient Descent"
slug: gradient-descent
tags: [optimization, math]
field: math
related: [backpropagation, cross-entropy]
aliases: ["SGD"]
---

Updates parameters against the gradient of the loss:

$$
\theta_{t+1} = \theta_t - \eta\, \nabla_\theta \mathcal{L}(\theta_t)
$$

- **SGD**: estimates the gradient on a mini-batch instead of the whole dataset; cheaper, and the noise helps.
- **Momentum**: accumulates past directions to move quickly through flat regions with less oscillation.
- **Adam**: a per-parameter learning rate from the first and second moments of the gradient.
- Gradients come from [[backpropagation]]; a learning rate $\eta$ that is too large diverges, too small is slow.
