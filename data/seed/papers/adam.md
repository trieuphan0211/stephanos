---
title: "Adam: A Method for Stochastic Optimization"
slug: adam-a-method-for-stochastic-optimization
tags: [optimization]
authors:
  - "Diederik P. Kingma"
  - "Jimmy Ba"
year: 2015
venue: "ICLR 2015"
arxiv: "1412.6980"
status: to-read
topics: [gradient-descent]
bibtex: |
  @inproceedings{kingma2015adam,
    title     = {Adam: A Method for Stochastic Optimization},
    author    = {Kingma, Diederik P. and Ba, Jimmy},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2015}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Adam là biến thể của [[gradient-descent]] ngẫu nhiên, mỗi tham số có learning rate riêng. Nó giữ trung bình trượt của gradient (moment bậc một) và của bình phương gradient (moment bậc hai), có hiệu chỉnh độ lệch lúc đầu. Phương pháp ít phải chỉnh siêu tham số nên trở thành bộ tối ưu mặc định cho deep learning.

## Ý tưởng chính

$$
m_t = \beta_1 m_{t-1} + (1-\beta_1) g_t,\qquad v_t = \beta_2 v_{t-1} + (1-\beta_2) g_t^2
$$

$$
\theta_t = \theta_{t-1} - \alpha \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}
$$

- Mặc định $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$.

## Điểm hay – chưa ổn

- Hay: hội tụ nhanh, ổn định với gradient thưa và nhiễu.
- Chưa ổn: chứng minh hội tụ trong bài có lỗi (được chỉ ra trong AMSGrad); weight decay gộp vào gradient kém hiệu quả, dẫn tới AdamW.
