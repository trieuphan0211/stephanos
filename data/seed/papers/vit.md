---
title: "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale"
slug: an-image-is-worth-16x16-words
tags: [transformer, cv]
authors:
  - "Alexey Dosovitskiy"
  - "Lucas Beyer"
  - "Alexander Kolesnikov"
  - "Dirk Weissenborn"
  - "et al."
year: 2021
venue: "ICLR 2021"
arxiv: "2010.11929"
status: to-read
topics: [self-attention, positional-encoding]
bibtex: |
  @inproceedings{dosovitskiy2021image,
    title     = {An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale},
    author    = {Dosovitskiy, Alexey and Beyer, Lucas and Kolesnikov, Alexander and Weissenborn, Dirk and others},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2021}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Vision Transformer (ViT) cắt ảnh thành các ô 16×16, chiếu mỗi ô thành một vector rồi đưa chuỗi đó vào encoder Transformer gần như nguyên bản. Thiếu các giả định của CNN (tính cục bộ, bất biến tịnh tiến) nên ViT kém CNN khi dữ liệu ít. Khi tiền huấn luyện trên dữ liệu rất lớn (JFT-300M), ViT vượt các CNN mạnh nhất với chi phí tính toán thấp hơn.

## Ý tưởng chính

- Token [CLS] để phân loại, [[positional-encoding]] học được cho từng ô.
- [[self-attention]] cho mỗi ô nhìn toàn ảnh ngay từ lớp đầu.

## Điểm hay – chưa ổn

- Hay: hợp nhất kiến trúc cho ảnh và văn bản, mở đường cho mô hình đa phương thức.
- Chưa ổn: rất cần dữ liệu; các bản sau (DeiT, Swin) mới giải quyết phần nào.
