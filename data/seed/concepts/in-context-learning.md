---
title: "In-Context Learning"
slug: in-context-learning
tags: [llm, prompting]
field: nlp
related: [rlhf]
aliases: ["few-shot prompting"]
---

Khả năng của mô hình ngôn ngữ lớn làm một tác vụ mới chỉ từ mô tả và vài ví dụ đặt trong prompt, **không cập nhật trọng số**.

- Zero-shot: chỉ có mô tả; few-shot: thêm vài cặp ví dụ vào đầu vào.
- Xuất hiện rõ khi mô hình đủ lớn (GPT-3); nhạy với thứ tự và cách chọn ví dụ.
- Chain-of-thought: cho ví dụ có các bước suy luận giúp mô hình giải bài nhiều bước tốt hơn.
