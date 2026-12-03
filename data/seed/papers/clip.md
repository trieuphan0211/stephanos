---
title: "Learning Transferable Visual Models From Natural Language Supervision"
slug: learning-transferable-visual-models-from-natural-language-supervision
tags: [multimodal, cv]
authors:
  - "Alec Radford"
  - "Jong Wook Kim"
  - "Chris Hallacy"
  - "Aditya Ramesh"
  - "et al."
year: 2021
venue: "ICML 2021"
arxiv: "2103.00020"
status: to-read
topics: [contrastive-learning, embedding]
bibtex: |
  @inproceedings{radford2021learning,
    title     = {Learning Transferable Visual Models From Natural Language Supervision},
    author    = {Radford, Alec and Kim, Jong Wook and Hallacy, Chris and Ramesh, Aditya and others},
    booktitle = {International Conference on Machine Learning (ICML)},
    year      = {2021}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

CLIP học chung một không gian [[embedding]] cho ảnh và văn bản từ 400 triệu cặp ảnh–chú thích trên Internet. Mục tiêu [[contrastive-learning]] kéo ảnh và chú thích đúng lại gần nhau, đẩy các cặp sai ra xa. Mô hình phân loại ảnh zero-shot bằng cách so ảnh với câu "a photo of a {nhãn}", ngang ResNet-50 huấn luyện có nhãn trên ImageNet.

## Ý tưởng chính

- Hai encoder (ảnh và văn bản), loss đối xứng trên ma trận tương đồng của cả batch.
- Giám sát bằng ngôn ngữ tự nhiên thay cho tập nhãn cố định.

## Điểm hay – chưa ổn

- Hay: chuyển giao tốt sang nhiều tác vụ, là thành phần của nhiều mô hình sinh ảnh từ chữ.
- Chưa ổn: kém ở đếm đồ vật và suy luận không gian; mang thiên kiến của dữ liệu web.
