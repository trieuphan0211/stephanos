---
title: "Transfer Learning"
slug: transfer-learning
tags: [fine-tuning]
field: ml
related: [low-rank-adaptation, embedding]
aliases: ["fine-tuning"]
---

Reuses a model trained on a large task or dataset (pretraining) for a new task with little data.

- **Feature extraction**: keep the model frozen and train only the output layer.
- **Fine-tuning**: update all or part of the weights with a small learning rate.
- **Parameter-efficient fine-tuning**: [[low-rank-adaptation]], adapters, prompt tuning.
- Risk: forgetting old knowledge (catastrophic forgetting) when fine-tuning too aggressively.
