---
title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"
slug: retrieval-augmented-generation-for-knowledge-intensive-nlp-tasks
tags: [nlp, llm]
authors:
  - "Patrick Lewis"
  - "Ethan Perez"
  - "Aleksandra Piktus"
  - "Fabio Petroni"
  - "et al."
year: 2020
venue: "NeurIPS 2020"
arxiv: "2005.11401"
status: to-read
topics: [retrieval-augmented-generation, embedding]
bibtex: |
  @inproceedings{lewis2020retrieval,
    title     = {Retrieval-Augmented Generation for Knowledge-Intensive {NLP} Tasks},
    author    = {Lewis, Patrick and Perez, Ethan and Piktus, Aleksandra and Petroni, Fabio and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Kiến thức trong tham số của mô hình khó cập nhật và khó kiểm chứng. [[retrieval-augmented-generation]] ghép một bộ truy xuất dày đặc (DPR) tìm đoạn văn liên quan trong Wikipedia với một mô hình sinh (BART) viết câu trả lời dựa trên các đoạn đó. Cách này đạt kết quả tốt nhất trên các bộ hỏi đáp mở và câu trả lời ít bịa hơn.

## Ý tưởng chính

- Truy xuất bằng tích vô hướng giữa [[embedding]] câu hỏi và đoạn văn.
- Hai biến thể: dùng cùng các đoạn cho cả câu trả lời, hoặc đổi đoạn theo từng token.

## Điểm hay – chưa ổn

- Hay: cập nhật kiến thức chỉ bằng thay chỉ mục tài liệu; trích được nguồn.
- Chưa ổn: chất lượng phụ thuộc bộ truy xuất; tài liệu sai thì câu trả lời sai.

## Câu hỏi mở & ý tưởng nghiên cứu

- Có thể dùng chính Stephanos làm kho tài liệu để thử một hệ RAG nhỏ cho ghi chú cá nhân.
