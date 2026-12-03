---
title: "Cross-Entropy"
slug: cross-entropy
tags: [loss, math]
field: ml
related: [softmax, gradient-descent]
aliases: ["log loss"]
---

Hàm mất mát chuẩn cho phân loại: với nhãn đúng $y$ (one-hot) và xác suất dự đoán $\hat y$ từ [[softmax]],

$$
\mathcal{L} = -\sum_{c} y_c \log \hat y_c = -\log \hat y_{\text{đúng}}
$$

- Phạt rất nặng khi mô hình tự tin mà sai.
- Gộp với softmax cho gradient gọn: $\partial \mathcal{L} / \partial z = \hat y - y$.
- Huấn luyện mô hình ngôn ngữ chính là cross-entropy trên token tiếp theo; perplexity $= e^{\mathcal{L}}$.
