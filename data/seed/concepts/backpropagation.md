---
title: "Backpropagation"
slug: backpropagation
tags: [math]
field: dl
related: [gradient-descent, residual-connection]
aliases: ["backprop"]
---

Computes the gradient of the loss with respect to every parameter using the chain rule, walking backward from the output to the input:

$$
\frac{\partial \mathcal{L}}{\partial w^{(l)}} = \frac{\partial \mathcal{L}}{\partial a^{(L)}} \prod_{k=l+1}^{L} \frac{\partial a^{(k)}}{\partial a^{(k-1)}} \cdot \frac{\partial a^{(l)}}{\partial w^{(l)}}
$$

- A forward pass stores intermediate values and a backward pass reuses them: the cost is about two forward passes.
- A product of many derivatives can make gradients vanish or explode; [[residual-connection]] and normalization reduce the problem.
- The result is used by [[gradient-descent]].
