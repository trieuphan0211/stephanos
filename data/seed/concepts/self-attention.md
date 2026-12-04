---
title: "Self-Attention"
slug: self-attention
tags: [transformer, self-attention]
field: dl
related: [softmax, multi-head-attention, positional-encoding]
aliases: ["scaled dot-product attention"]
---

Each token produces three vectors: a query $Q$, a key $K$ and a value $V$. The output is a weighted average of the values, with weights from the similarity between queries and keys:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V
$$

Dividing by $\sqrt{d_k}$ keeps the dot products from growing too large, which would saturate the [[softmax]] and shrink the gradients.

- Every token sees every other token in one step, so long-range relations are not "forgotten" as in RNNs.
- Compute and memory cost is $O(n^2)$ in the sequence length $n$.
- The operation itself does not know token order, hence the need for [[positional-encoding]].
