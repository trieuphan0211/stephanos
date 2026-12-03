---
title: "Dropout: A Simple Way to Prevent Neural Networks from Overfitting"
slug: dropout
tags: [regularization]
authors:
  - "Nitish Srivastava"
  - "Geoffrey Hinton"
  - "Alex Krizhevsky"
  - "Ilya Sutskever"
  - "Ruslan Salakhutdinov"
year: 2014
venue: "JMLR 2014"
pdf: https://jmlr.org/papers/v15/srivastava14a.html
status: to-read
topics: [dropout]
bibtex: |
  @article{srivastava2014dropout,
    title   = {Dropout: A Simple Way to Prevent Neural Networks from Overfitting},
    author  = {Srivastava, Nitish and Hinton, Geoffrey and Krizhevsky, Alex and Sutskever, Ilya and Salakhutdinov, Ruslan},
    journal = {Journal of Machine Learning Research},
    volume  = {15},
    year    = {2014}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

[[dropout]] tắt ngẫu nhiên từng nơ-ron với xác suất $p$ ở mỗi bước huấn luyện. Cách này ngăn các nơ-ron dựa dẫm vào nhau và giống như huấn luyện cùng lúc rất nhiều mạng con chung trọng số. Lúc suy luận dùng cả mạng với trọng số đã nhân tỉ lệ, xấp xỉ việc lấy trung bình các mạng con.

## Ý tưởng chính

- Điều chuẩn rẻ, áp dụng được cho mạng kết nối đầy đủ, CNN và RNN.
- Thực nghiệm trên ảnh, giọng nói, văn bản và dữ liệu sinh học đều giảm overfitting.

## Điểm hay – chưa ổn

- Hay: một dòng code, hiệu quả rộng.
- Chưa ổn: làm huấn luyện chậm hội tụ hơn (thường 2 đến 3 lần); ít dùng trong CNN hiện đại có batch normalization.
