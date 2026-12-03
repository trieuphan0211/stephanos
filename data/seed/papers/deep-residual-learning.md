---
title: "Deep Residual Learning for Image Recognition"
slug: deep-residual-learning-for-image-recognition
tags: [cnn, cv]
authors:
  - "Kaiming He"
  - "Xiangyu Zhang"
  - "Shaoqing Ren"
  - "Jian Sun"
year: 2016
venue: "CVPR 2016"
arxiv: "1512.03385"
status: to-read
topics: [residual-connection, batch-normalization]
bibtex: |
  @inproceedings{he2016deep,
    title     = {Deep Residual Learning for Image Recognition},
    author    = {He, Kaiming and Zhang, Xiangyu and Ren, Shaoqing and Sun, Jian},
    booktitle = {Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR)},
    year      = {2016}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Mạng càng sâu lại càng khó huấn luyện: lỗi trên cả tập huấn luyện tăng lên, không phải do overfitting. ResNet cho mỗi khối học phần dư $F(x)$ và cộng thẳng đầu vào qua [[residual-connection]], thành $F(x) + x$. Nhờ vậy mạng 152 lớp huấn luyện được và thắng ImageNet 2015.

## Ý tưởng chính

- Nếu ánh xạ tối ưu gần với hàm đồng nhất, học phần dư bằng 0 dễ hơn học lại cả ánh xạ.
- Đường tắt (shortcut) giúp gradient chảy thẳng về các lớp đầu.
- Khối bottleneck 1×1, 3×3, 1×1 và [[batch-normalization]] sau mỗi tích chập.

## Điểm hay – chưa ổn

- Hay: ý tưởng cực đơn giản, nay có mặt trong hầu hết kiến trúc, kể cả Transformer.
- Chưa ổn: bài giải thích chủ yếu bằng thực nghiệm; vì sao residual dễ tối ưu được làm rõ hơn ở các nghiên cứu sau.
