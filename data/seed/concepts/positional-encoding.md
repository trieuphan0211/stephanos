---
title: "Positional Encoding"
slug: positional-encoding
tags: [transformer]
field: dl
related: [self-attention, embedding]
aliases: ["mã hóa vị trí"]
---

[[self-attention]] không phân biệt thứ tự, nên cộng thêm vào [[embedding]] của token một vector mã hóa vị trí. Transformer gốc dùng sin/cos với nhiều tần số:

$$
PE_{(pos,\,2i)} = \sin\!\left(\frac{pos}{10000^{2i/d}}\right),\qquad PE_{(pos,\,2i+1)} = \cos\!\left(\frac{pos}{10000^{2i/d}}\right)
$$

- Vị trí tương đối biểu diễn được bằng phép biến đổi tuyến tính của vị trí tuyệt đối.
- Các lựa chọn khác: vector vị trí học được (BERT, ViT), RoPE (xoay $Q$ và $K$ theo vị trí), ALiBi (phạt attention theo khoảng cách).
