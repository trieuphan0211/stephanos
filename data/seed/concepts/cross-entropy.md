---
title: "Cross-Entropy"
slug: cross-entropy
tags: [loss, math]
field: ml
related: [softmax, gradient-descent]
aliases: ["log loss"]
---

The standard loss for classification: with the true label $y$ (one-hot) and predicted probabilities $\hat y$ from [[softmax]],

$$
\mathcal{L} = -\sum_{c} y_c \log \hat y_c = -\log \hat y_{\text{true}}
$$

- Punishes confident wrong predictions very heavily.
- Combined with softmax it gives a clean gradient: $\partial \mathcal{L} / \partial z = \hat y - y$.
- Training a language model is cross-entropy on the next token; perplexity $= e^{\mathcal{L}}$.
