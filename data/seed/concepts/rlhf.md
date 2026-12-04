---
title: "RLHF (Reinforcement Learning from Human Feedback)"
slug: rlhf
tags: [llm, alignment]
field: rl
related: [in-context-learning]
aliases: ["RLHF"]
---

Aligns a language model with human preferences in three steps:

1. **SFT**: fine-tune on answers written by people.
2. **Reward model**: learn a score from pairs of answers ranked by people.
3. **Policy optimization** with PPO, penalizing drift from the SFT model:

$$
\max_\pi\; \mathbb{E}_{x,\,y\sim\pi}\big[r(x, y)\big] - \beta\, \mathrm{KL}\big(\pi \,\|\, \pi_{\text{SFT}}\big)
$$

- DPO optimizes directly on preference pairs, dropping the reward model and PPO.
- Risk: the model "hacks" the reward model instead of genuinely improving.
