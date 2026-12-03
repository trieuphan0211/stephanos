---
title: "Retrieval-Augmented Generation"
slug: retrieval-augmented-generation
tags: [llm, search]
field: nlp
related: [embedding, in-context-learning]
aliases: ["RAG"]
---

Trước khi sinh câu trả lời, tìm các đoạn tài liệu liên quan rồi đưa chúng vào ngữ cảnh của mô hình.

```mermaid
graph LR
  Q[Câu hỏi] --> E[Embedding câu hỏi]
  E --> R[Tìm đoạn gần nhất]
  D[(Kho tài liệu đã nhúng)] --> R
  R --> P[Prompt gồm câu hỏi và các đoạn]
  P --> G[LLM sinh câu trả lời]
```

- Cập nhật kiến thức bằng cách cập nhật kho tài liệu, không phải huấn luyện lại.
- Truy xuất bằng [[embedding]] (tìm kiếm vector), từ khóa (BM25) hoặc kết hợp cả hai.
- Chất lượng phụ thuộc cách cắt tài liệu, bộ truy xuất và sắp xếp lại kết quả.
