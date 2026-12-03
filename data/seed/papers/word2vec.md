---
title: "Efficient Estimation of Word Representations in Vector Space"
slug: efficient-estimation-of-word-representations-in-vector-space
tags: [nlp, embedding]
authors:
  - "Tomas Mikolov"
  - "Kai Chen"
  - "Greg Corrado"
  - "Jeffrey Dean"
year: 2013
venue: "ICLR 2013 (workshop)"
arxiv: "1301.3781"
status: to-read
topics: [embedding]
bibtex: |
  @inproceedings{mikolov2013efficient,
    title     = {Efficient Estimation of Word Representations in Vector Space},
    author    = {Mikolov, Tomas and Chen, Kai and Corrado, Greg and Dean, Jeffrey},
    booktitle = {International Conference on Learning Representations (ICLR), Workshop Track},
    year      = {2013}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Bài báo giới thiệu word2vec với hai kiến trúc đơn giản là CBOW và Skip-gram để học [[embedding]] cho từ từ kho văn bản lớn. Mô hình nông nên huấn luyện được trên hàng tỉ từ trong vài giờ. Vector học được giữ quan hệ ngữ nghĩa có thể làm phép tính, nổi tiếng nhất là vua − đàn ông + đàn bà ≈ nữ hoàng.

## Ý tưởng chính

- CBOW đoán từ ở giữa từ ngữ cảnh; Skip-gram đoán ngữ cảnh từ một từ.
- Bộ dữ liệu kiểm tra quan hệ tương tự (analogy) về ngữ nghĩa và cú pháp.

## Điểm hay – chưa ổn

- Hay: mở đầu cho làn sóng biểu diễn phân tán trong NLP.
- Chưa ổn: mỗi từ chỉ một vector, không phân biệt nghĩa theo ngữ cảnh (vấn đề BERT giải quyết sau này).
