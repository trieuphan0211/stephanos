---
title: "LoRA (Low-Rank Adaptation)"
slug: low-rank-adaptation
tags: [fine-tuning, llm]
field: dl
related: [transfer-learning]
aliases: ["LoRA"]
---

Freezes the original weights $W_0$ and learns only an update expressed as the product of two low-rank matrices:

$$
h = W_0 x + \frac{\alpha}{r} B A x,\qquad B \in \mathbb{R}^{d\times r},\; A \in \mathbb{R}^{r\times k}
$$

- $B$ is initialized to zero, so the model starts out identical to the original.
- Trainable parameters drop from $dk$ to $r(d+k)$; after training, $BA$ is merged into $W_0$ with no extra inference cost.
- QLoRA combines LoRA with 4-bit quantization to fine-tune large models on a single GPU.
- A form of [[transfer-learning]].
