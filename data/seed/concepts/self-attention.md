---
title: "Self-Attention"
slug: self-attention
tags: [transformer, self-attention]
field: dl
related: [softmax, multi-head-attention, positional-encoding]
aliases: ["scaled dot-product attention"]
---

Mỗi token tạo ba vector: query $Q$, key $K$, value $V$. Đầu ra là trung bình có trọng số của các value, trọng số tính từ độ tương đồng giữa query và key:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V
$$

Chia cho $\sqrt{d_k}$ để tích vô hướng không quá lớn, tránh [[softmax]] bão hòa và gradient quá nhỏ.

- Mỗi token nhìn được mọi token khác trong một bước, nên quan hệ xa không bị "quên" như RNN.
- Chi phí tính toán và bộ nhớ là $O(n^2)$ theo độ dài chuỗi $n$.
- Bản thân phép toán không biết thứ tự token, nên cần [[positional-encoding]].
