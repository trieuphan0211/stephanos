---
title: Softmax
tags: [math]
related: [self-attention]
field: math
---

<!-- MẪU: thay bằng ghi chú thật -->

Biến vector $z \in \mathbb{R}^n$ thành phân phối xác suất:

$$
\operatorname{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{n} e^{z_j}}
$$
