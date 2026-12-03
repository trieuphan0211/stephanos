---
title: "Multi-Head Attention"
slug: multi-head-attention
tags: [transformer]
field: dl
related: [self-attention]
---

Thay vì một phép [[self-attention]] trên toàn bộ chiều $d$, chia thành $h$ "đầu", mỗi đầu chiếu $Q, K, V$ xuống chiều $d/h$ bằng ma trận riêng rồi tính attention độc lập:

$$
\operatorname{MultiHead}(Q,K,V) = \operatorname{Concat}(\text{head}_1, \dots, \text{head}_h)\,W^O
$$

$$
\text{head}_i = \operatorname{Attention}(QW_i^Q,\; KW_i^K,\; VW_i^V)
$$

- Mỗi đầu có thể chú ý tới một kiểu quan hệ khác nhau (cú pháp, đồng tham chiếu, vị trí gần).
- Tổng chi phí gần bằng một đầu với chiều đầy đủ.
