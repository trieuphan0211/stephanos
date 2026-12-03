---
title: "Dropout"
slug: dropout
tags: [regularization]
field: dl
related: [batch-normalization]
---

Lúc huấn luyện, tắt ngẫu nhiên mỗi nơ-ron với xác suất $p$ và nhân phần còn lại với $1/(1-p)$ (inverted dropout); lúc suy luận dùng toàn bộ mạng.

- Ngăn các nơ-ron dựa dẫm vào nhau, tương đương lấy trung bình nhiều mạng con chung trọng số.
- Thường dùng $p$ khoảng 0.1 trong Transformer, 0.5 cho lớp kết nối đầy đủ.
