---
title: "Batch Normalization"
slug: batch-normalization
tags: [normalization, cnn]
field: dl
related: [layer-normalization, gradient-descent]
aliases: ["BatchNorm"]
---

Chuẩn hóa mỗi đặc trưng theo trung bình và phương sai **của mini-batch**, rồi học lại tỉ lệ $\gamma$ và độ dịch $\beta$:

$$
\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y = \gamma \hat x + \beta
$$

- Cho phép learning rate lớn hơn trong [[gradient-descent]], ít nhạy với khởi tạo.
- Lúc suy luận dùng thống kê trượt đã tích lũy.
- Kém khi batch nhỏ hoặc với chuỗi; khi đó dùng [[layer-normalization]].
