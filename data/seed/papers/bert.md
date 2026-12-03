---
title: "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding"
slug: bert-pre-training-of-deep-bidirectional-transformers-for-language-understanding
tags: [transformer, nlp, pretraining]
authors:
  - "Jacob Devlin"
  - "Ming-Wei Chang"
  - "Kenton Lee"
  - "Kristina Toutanova"
year: 2019
venue: "NAACL 2019"
arxiv: "1810.04805"
status: to-read
topics: [self-attention, transfer-learning, embedding]
bibtex: |
  @inproceedings{devlin2019bert,
    title     = {{BERT}: Pre-training of Deep Bidirectional Transformers for Language Understanding},
    author    = {Devlin, Jacob and Chang, Ming-Wei and Lee, Kenton and Toutanova, Kristina},
    booktitle = {Proceedings of NAACL-HLT},
    year      = {2019}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

BERT tiền huấn luyện encoder Transformer hai chiều trên văn bản không nhãn, rồi fine-tune cho từng tác vụ chỉ với một lớp đầu ra nhỏ. Hai mục tiêu tiền huấn luyện là che từ (masked language model) và dự đoán câu kế tiếp. Mô hình lập kỷ lục trên 11 tác vụ NLP, gồm GLUE và SQuAD.

## Ý tưởng chính

- Masked LM: che ngẫu nhiên 15% token và đoán lại, nên mỗi token nhìn được ngữ cảnh cả trái lẫn phải nhờ [[self-attention]].
- Tiền huấn luyện một lần, [[transfer-learning]] sang nhiều tác vụ.
- Biểu diễn đầu vào là tổng [[embedding]] của token, vị trí và đoạn câu.

## Điểm hay – chưa ổn

- Hay: một mô hình nền dùng chung cho nhiều tác vụ, fine-tune rẻ.
- Chưa ổn: token [MASK] không xuất hiện lúc fine-tune; mục tiêu dự đoán câu kế tiếp về sau (RoBERTa) cho thấy không cần thiết.

## Câu hỏi mở & ý tưởng nghiên cứu

- Mô hình encoder-only như BERT còn chỗ đứng gì khi LLM decoder-only làm được cả phân loại?
