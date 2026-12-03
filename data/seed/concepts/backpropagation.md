---
title: "Backpropagation"
slug: backpropagation
tags: [math]
field: dl
related: [gradient-descent, residual-connection]
aliases: ["lan truyền ngược"]
---

Tính gradient của hàm mất mát theo mọi tham số bằng quy tắc chuỗi, đi ngược từ đầu ra về đầu vào:

$$
\frac{\partial \mathcal{L}}{\partial w^{(l)}} = \frac{\partial \mathcal{L}}{\partial a^{(L)}} \prod_{k=l+1}^{L} \frac{\partial a^{(k)}}{\partial a^{(k-1)}} \cdot \frac{\partial a^{(l)}}{\partial w^{(l)}}
$$

- Một lượt xuôi lưu giá trị trung gian, một lượt ngược tái sử dụng chúng: chi phí cỡ hai lần lượt xuôi.
- Tích nhiều đạo hàm có thể làm gradient tiêu biến hoặc bùng nổ; [[residual-connection]] và chuẩn hóa giúp giảm hiện tượng này.
- Kết quả được dùng bởi [[gradient-descent]].
