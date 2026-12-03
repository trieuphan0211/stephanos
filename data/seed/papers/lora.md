---
title: "LoRA: Low-Rank Adaptation of Large Language Models"
slug: lora-low-rank-adaptation-of-large-language-models
tags: [llm, fine-tuning]
authors:
  - "Edward J. Hu"
  - "Yelong Shen"
  - "Phillip Wallis"
  - "Zeyuan Allen-Zhu"
  - "Yuanzhi Li"
  - "Shean Wang"
  - "Lu Wang"
  - "Weizhu Chen"
year: 2022
venue: "ICLR 2022"
arxiv: "2106.09685"
status: to-read
topics: [low-rank-adaptation, transfer-learning]
bibtex: |
  @inproceedings{hu2022lora,
    title     = {{LoRA}: Low-Rank Adaptation of Large Language Models},
    author    = {Hu, Edward J. and Shen, Yelong and Wallis, Phillip and Allen-Zhu, Zeyuan and Li, Yuanzhi and Wang, Shean and Wang, Lu and Chen, Weizhu},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2022}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Fine-tune toàn bộ mô hình lớn tốn bộ nhớ và mỗi tác vụ phải lưu một bản sao đầy đủ. [[low-rank-adaptation]] giữ nguyên trọng số gốc và chỉ học thêm hai ma trận hạng thấp cho mỗi lớp, nên số tham số cần học giảm tới hàng nghìn lần. Chất lượng ngang fine-tune đầy đủ, không làm chậm suy luận vì có thể gộp phần học thêm vào trọng số.

## Ý tưởng chính

$$
W' = W_0 + \Delta W = W_0 + BA,\qquad B \in \mathbb{R}^{d \times r},\; A \in \mathbb{R}^{r \times k},\; r \ll \min(d, k)
$$

- Giả thuyết: phần thay đổi khi thích nghi có "hạng nội tại" thấp.

## Điểm hay – chưa ổn

- Hay: rẻ, đổi tác vụ chỉ cần đổi cặp ma trận nhỏ; nền tảng của QLoRA và hầu hết fine-tune LLM hiện nay.
- Chưa ổn: chọn hạng $r$ và lớp nào để áp dụng vẫn dựa vào thử nghiệm.

## Câu hỏi mở & ý tưởng nghiên cứu

- Thử LoRA với các hạng khác nhau trên một tác vụ phân loại tiếng Việt, đo đánh đổi giữa hạng và độ chính xác.
