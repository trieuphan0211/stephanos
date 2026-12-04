---
title: "Residual Connection"
slug: residual-connection
tags: [architecture]
field: dl
related: [layer-normalization, batch-normalization, backpropagation]
aliases: ["skip connection"]
---

Lets a block learn a residual and adds the input back:

$$
y = x + F(x)
$$

- If the block needs to change nothing, it only has to learn $F(x) = 0$, which is easier than relearning the identity.
- During [[backpropagation]], gradients get a direct path through the addition, so very deep networks still train.
- Found in ResNet and every sublayer of the Transformer (usually paired with [[layer-normalization]]).
