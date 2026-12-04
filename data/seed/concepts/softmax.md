---
title: "Softmax"
slug: softmax
tags: [math]
field: math
related: [self-attention, cross-entropy]
---

Turns a vector $z \in \mathbb{R}^n$ into a probability distribution:

$$
\operatorname{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{n} e^{z_j}}
$$

- Every output is positive and they sum to 1; the largest value is "amplified".
- In practice, subtract $\max_j z_j$ before exponentiating to avoid overflow; the result is unchanged.
- With a temperature $T$: $\operatorname{softmax}(z/T)$; a small $T$ sharpens the distribution, a large $T$ flattens it.
- Paired with [[cross-entropy]] in classification, and the weight-normalization step in [[self-attention]].
