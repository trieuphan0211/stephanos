---
title: "Residual Connection"
slug: residual-connection
tags: [architecture]
field: dl
related: [layer-normalization, batch-normalization, backpropagation]
aliases: ["skip connection"]
---

Cho khối mạng học phần dư rồi cộng đầu vào trở lại:

$$
y = x + F(x)
$$

- Nếu khối không cần thay đổi gì, chỉ cần học $F(x) = 0$, dễ hơn học lại hàm đồng nhất.
- Khi [[backpropagation]], gradient có một đường đi thẳng qua phép cộng nên mạng rất sâu vẫn huấn luyện được.
- Xuất hiện trong ResNet và mọi lớp con của Transformer (thường đi kèm [[layer-normalization]]).
