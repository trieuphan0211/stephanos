---
title: "Multi-Head Attention"
slug: multi-head-attention
tags: [transformer]
field: dl
related: [self-attention]
---

Instead of one [[self-attention]] over the full dimension $d$, split it into $h$ "heads"; each head projects $Q, K, V$ down to dimension $d/h$ with its own matrices and computes attention independently:

$$
\operatorname{MultiHead}(Q,K,V) = \operatorname{Concat}(\text{head}_1, \dots, \text{head}_h)\,W^O
$$

$$
\text{head}_i = \operatorname{Attention}(QW_i^Q,\; KW_i^K,\; VW_i^V)
$$

- Each head can attend to a different kind of relation (syntax, coreference, nearby positions).
- The total cost is close to a single full-dimension head.
