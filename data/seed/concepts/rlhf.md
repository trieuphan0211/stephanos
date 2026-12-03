---
title: "RLHF (Reinforcement Learning from Human Feedback)"
slug: rlhf
tags: [llm, alignment]
field: rl
related: [in-context-learning]
aliases: ["RLHF"]
---

Căn chỉnh mô hình ngôn ngữ theo sở thích con người qua ba bước:

1. **SFT**: fine-tune trên câu trả lời mẫu do người viết.
2. **Reward model**: học điểm số từ các cặp câu trả lời được người xếp hạng.
3. **Tối ưu chính sách** bằng PPO, có phạt độ lệch so với mô hình SFT:

$$
\max_\pi\; \mathbb{E}_{x,\,y\sim\pi}\big[r(x, y)\big] - \beta\, \mathrm{KL}\big(\pi \,\|\, \pi_{\text{SFT}}\big)
$$

- DPO tối ưu trực tiếp trên cặp ưa thích, bỏ reward model và PPO.
- Rủi ro: mô hình "hack" reward model thay vì thật sự tốt hơn.
