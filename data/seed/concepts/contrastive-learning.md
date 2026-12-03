---
title: "Contrastive Learning"
slug: contrastive-learning
tags: [representation, self-supervised]
field: ml
related: [embedding]
---

Học [[embedding]] bằng cách kéo các cặp "dương" (hai góc nhìn của cùng một thứ) lại gần và đẩy các cặp "âm" ra xa. Hàm mất mát InfoNCE với nhiệt độ $\tau$:

$$
\mathcal{L} = -\log \frac{\exp(\operatorname{sim}(z_i, z_j)/\tau)}{\sum_{k \ne i} \exp(\operatorname{sim}(z_i, z_k)/\tau)}
$$

- SimCLR: hai phép biến đổi của cùng một ảnh là cặp dương.
- CLIP: ảnh và chú thích của nó là cặp dương, các chú thích khác trong batch là cặp âm.
- Batch càng lớn thì càng nhiều cặp âm, thường càng tốt.
