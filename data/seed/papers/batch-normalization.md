---
title: "Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift"
slug: batch-normalization
tags: [optimization, normalization]
authors:
  - "Sergey Ioffe"
  - "Christian Szegedy"
year: 2015
venue: "ICML 2015"
arxiv: "1502.03167"
status: to-read
topics: [batch-normalization]
bibtex: |
  @inproceedings{ioffe2015batch,
    title     = {Batch Normalization: Accelerating Deep Network Training by Reducing Internal Covariate Shift},
    author    = {Ioffe, Sergey and Szegedy, Christian},
    booktitle = {International Conference on Machine Learning (ICML)},
    year      = {2015}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Bài báo chuẩn hóa đầu vào của mỗi lớp theo trung bình và phương sai của mini-batch, rồi cho mạng học lại tỉ lệ và độ dịch. [[batch-normalization]] cho phép dùng learning rate lớn hơn, bớt phụ thuộc vào khởi tạo và có tác dụng điều chuẩn nhẹ. Mạng Inception dùng BN đạt cùng độ chính xác với số bước huấn luyện ít hơn 14 lần.

## Ý tưởng chính

$$
\hat x = \frac{x - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}},\qquad y = \gamma \hat x + \beta
$$

- Lúc suy luận dùng trung bình và phương sai trượt tích lũy khi huấn luyện.

## Điểm hay – chưa ổn

- Hay: tăng tốc huấn luyện rõ rệt, gần như thành tiêu chuẩn cho CNN.
- Chưa ổn: lời giải thích "internal covariate shift" bị các nghiên cứu sau đặt nghi vấn; phụ thuộc kích thước batch nên Transformer dùng [[layer-normalization]] thay thế.
