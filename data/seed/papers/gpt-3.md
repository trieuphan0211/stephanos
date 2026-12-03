---
title: "Language Models are Few-Shot Learners"
slug: language-models-are-few-shot-learners
tags: [llm, nlp]
authors:
  - "Tom B. Brown"
  - "Benjamin Mann"
  - "Nick Ryder"
  - "Melanie Subbiah"
  - "et al."
year: 2020
venue: "NeurIPS 2020"
arxiv: "2005.14165"
status: to-read
topics: [in-context-learning]
bibtex: |
  @inproceedings{brown2020language,
    title     = {Language Models are Few-Shot Learners},
    author    = {Brown, Tom B. and Mann, Benjamin and Ryder, Nick and Subbiah, Melanie and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

GPT-3 là mô hình ngôn ngữ Transformer decoder 175 tỉ tham số, huấn luyện chỉ để đoán token tiếp theo. Khi đủ lớn, mô hình làm được nhiều tác vụ chỉ nhờ vài ví dụ đặt trong prompt, không cần cập nhật trọng số: đó là [[in-context-learning]]. Hiệu năng few-shot tăng đều theo kích thước mô hình, có tác vụ gần bằng mô hình fine-tune.

## Ý tưởng chính

- So sánh zero-shot, one-shot và few-shot trên hàng chục bộ đánh giá.
- Mở rộng quy mô (dữ liệu, tham số, tính toán) là động lực chính.

## Điểm hay – chưa ổn

- Hay: mở ra cách dùng mô hình bằng prompt thay vì fine-tune.
- Chưa ổn: lặp lại, bịa thông tin, thiên kiến từ dữ liệu; chi phí huấn luyện rất lớn.

## Câu hỏi mở & ý tưởng nghiên cứu

- Vì sao in-context learning xuất hiện khi mô hình đủ lớn? Mô hình đang "học" hay chỉ nhận ra tác vụ đã thấy?
