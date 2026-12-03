---
title: "Transfer Learning"
slug: transfer-learning
tags: [fine-tuning]
field: ml
related: [low-rank-adaptation, embedding]
aliases: ["fine-tuning"]
---

Tận dụng mô hình đã học trên tác vụ hoặc dữ liệu lớn (tiền huấn luyện) cho tác vụ mới có ít dữ liệu.

- **Trích đặc trưng**: giữ nguyên mô hình, chỉ huấn luyện lớp đầu ra.
- **Fine-tune**: cập nhật toàn bộ hoặc một phần trọng số với learning rate nhỏ.
- **Fine-tune tiết kiệm tham số**: [[low-rank-adaptation]], adapter, prompt tuning.
- Rủi ro: quên kiến thức cũ (catastrophic forgetting) khi fine-tune quá mạnh.
