---
title: "Softmax"
slug: softmax
tags: [math]
field: math
related: [self-attention, cross-entropy]
---

Biến vector $z \in \mathbb{R}^n$ thành phân phối xác suất:

$$
\operatorname{softmax}(z)_i = \frac{e^{z_i}}{\sum_{j=1}^{n} e^{z_j}}
$$

- Mọi đầu ra dương và tổng bằng 1; giá trị lớn nhất được "khuếch đại".
- Thực tế trừ $\max_j z_j$ trước khi lấy mũ để tránh tràn số, kết quả không đổi.
- Thêm nhiệt độ $T$: $\operatorname{softmax}(z/T)$; $T$ nhỏ làm phân phối nhọn, $T$ lớn làm phẳng.
- Đi cùng [[cross-entropy]] trong phân loại, và là bước chuẩn hóa trọng số trong [[self-attention]].
