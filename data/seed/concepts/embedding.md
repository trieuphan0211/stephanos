---
title: "Embedding"
slug: embedding
tags: [representation]
field: ml
related: [positional-encoding, contrastive-learning]
aliases: ["vector nhúng"]
---

Ánh xạ đối tượng rời rạc (từ, token, sản phẩm, ảnh) thành vector thực $e \in \mathbb{R}^d$ sao cho những thứ giống nhau nằm gần nhau.

- Lớp embedding là bảng tra $E \in \mathbb{R}^{|V| \times d}$, học cùng mô hình.
- Độ tương đồng thường đo bằng cosine: $\cos(u, v) = \dfrac{u \cdot v}{\lVert u \rVert \lVert v \rVert}$.
- Nền tảng của tìm kiếm ngữ nghĩa và [[retrieval-augmented-generation]]; [[contrastive-learning]] là một cách học embedding tốt.
