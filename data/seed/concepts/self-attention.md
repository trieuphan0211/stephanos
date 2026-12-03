---
title: Self-Attention
tags: [transformer, self-attention]
aliases: [scaled dot-product attention]
related: [softmax]
field: dl
---

<!-- MẪU: thay bằng ghi chú thật -->

Mỗi token tạo ba vector: query $Q$, key $K$, value $V$. Đầu ra là trung bình có trọng số của các value, trọng số tính từ độ tương đồng giữa query và key:

$$
\operatorname{Attention}(Q, K, V) = \operatorname{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right) V
$$

Chia cho $\sqrt{d_k}$ để tích vô hướng không quá lớn, tránh [[softmax]] bão hòa và gradient quá nhỏ.
