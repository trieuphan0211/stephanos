---
title: "Gradient Descent"
slug: gradient-descent
tags: [optimization, math]
field: math
related: [backpropagation, cross-entropy]
aliases: ["SGD"]
---

Cập nhật tham số ngược hướng gradient của hàm mất mát:

$$
\theta_{t+1} = \theta_t - \eta\, \nabla_\theta \mathcal{L}(\theta_t)
$$

- **SGD**: ước lượng gradient trên một mini-batch thay vì cả tập dữ liệu, rẻ hơn và nhiễu có ích.
- **Momentum**: cộng dồn hướng cũ để đi nhanh qua vùng phẳng, bớt dao động.
- **Adam**: learning rate riêng cho từng tham số từ moment bậc một và bậc hai của gradient.
- Gradient được tính bằng [[backpropagation]]; learning rate $\eta$ quá lớn thì phân kỳ, quá nhỏ thì chậm.
