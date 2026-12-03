---
title: "Training language models to follow instructions with human feedback"
slug: training-language-models-to-follow-instructions-with-human-feedback
tags: [llm, alignment]
authors:
  - "Long Ouyang"
  - "Jeff Wu"
  - "Xu Jiang"
  - "Diogo Almeida"
  - "et al."
year: 2022
venue: "NeurIPS 2022"
arxiv: "2203.02155"
status: to-read
topics: [rlhf]
bibtex: |
  @inproceedings{ouyang2022training,
    title     = {Training language models to follow instructions with human feedback},
    author    = {Ouyang, Long and Wu, Jeff and Jiang, Xu and Almeida, Diogo and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {35},
    year      = {2022}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Mô hình ngôn ngữ lớn chỉ đoán token tiếp theo nên không tự làm theo ý người dùng. InstructGPT dùng [[rlhf]]: fine-tune có giám sát trên câu trả lời mẫu, học mô hình phần thưởng từ xếp hạng của con người, rồi tối ưu bằng PPO. Người đánh giá thích câu trả lời của mô hình 1,3 tỉ tham số này hơn GPT-3 175 tỉ tham số.

## Ý tưởng chính

- Ba bước: SFT, reward model, PPO có phạt KL để không lệch quá xa mô hình SFT.
- Căn chỉnh theo ý người dùng quan trọng hơn chỉ tăng kích thước.

## Điểm hay – chưa ổn

- Hay: quy trình nền tảng của ChatGPT và các trợ lý sau này.
- Chưa ổn: phụ thuộc vào nhóm người gán nhãn; mô hình vẫn bịa thông tin; PPO khó ổn định (DPO ra đời để đơn giản hóa).
