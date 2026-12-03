---
title: "Denoising Diffusion Probabilistic Models"
slug: denoising-diffusion-probabilistic-models
tags: [generative, cv]
authors:
  - "Jonathan Ho"
  - "Ajay Jain"
  - "Pieter Abbeel"
year: 2020
venue: "NeurIPS 2020"
arxiv: "2006.11239"
status: to-read
topics: [diffusion-model]
bibtex: |
  @inproceedings{ho2020denoising,
    title     = {Denoising Diffusion Probabilistic Models},
    author    = {Ho, Jonathan and Jain, Ajay and Abbeel, Pieter},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

[[diffusion-model]] thêm nhiễu Gauss vào ảnh qua nhiều bước cho tới khi thành nhiễu thuần, rồi học quá trình ngược để khử nhiễu từng bước. Bài báo cho thấy chỉ cần huấn luyện mạng dự đoán phần nhiễu đã thêm, với một hàm mất mát bình phương đơn giản. Chất lượng ảnh sinh trên CIFAR-10 và LSUN cạnh tranh với GAN mà huấn luyện ổn định hơn.

## Ý tưởng chính

$$
\mathcal{L} = \mathbb{E}_{x_0, \epsilon, t}\left[\lVert \epsilon - \epsilon_\theta(\sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\epsilon,\; t) \rVert^2\right]
$$

- Mạng khử nhiễu là U-Net nhận thêm bước thời gian $t$.

## Điểm hay – chưa ổn

- Hay: huấn luyện ổn định, đa dạng mẫu; là nền của Stable Diffusion và các mô hình sinh ảnh sau này.
- Chưa ổn: sinh ảnh chậm vì cần khoảng 1000 bước (DDIM và các phương pháp sau rút ngắn).
