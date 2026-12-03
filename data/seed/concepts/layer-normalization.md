---
title: "Layer Normalization"
slug: layer-normalization
tags: [normalization, transformer]
field: dl
related: [batch-normalization, residual-connection]
---

Chuẩn hóa theo các đặc trưng của **từng mẫu**, không phụ thuộc batch:

$$
\mu = \frac{1}{d}\sum_{i=1}^{d} x_i,\qquad \sigma^2 = \frac{1}{d}\sum_{i=1}^{d}(x_i-\mu)^2,\qquad y = \gamma\,\frac{x-\mu}{\sqrt{\sigma^2+\epsilon}} + \beta
$$

- Hoạt động như nhau lúc huấn luyện và suy luận, hợp với chuỗi có độ dài thay đổi.
- Transformer gốc đặt sau [[residual-connection]] (Post-LN); các mô hình mới đặt trước (Pre-LN) cho ổn định. RMSNorm bỏ phần trừ trung bình.
- So với [[batch-normalization]]: không cần thống kê theo batch.
