---
title: "Diffusion Model"
slug: diffusion-model
tags: [generative]
field: dl
related: [embedding]
---

Mô hình sinh học cách khử nhiễu. Quá trình xuôi thêm nhiễu Gauss qua $T$ bước:

$$
q(x_t \mid x_0) = \mathcal{N}\!\left(\sqrt{\bar\alpha_t}\,x_0,\; (1-\bar\alpha_t) I\right)
$$

Mạng $\epsilon_\theta(x_t, t)$ học dự đoán phần nhiễu; khi sinh, bắt đầu từ nhiễu thuần và khử dần từng bước.

- Huấn luyện ổn định hơn GAN, mẫu đa dạng.
- Sinh chậm vì nhiều bước; DDIM, distillation và latent diffusion (chạy trong không gian nén) giúp nhanh hơn.
