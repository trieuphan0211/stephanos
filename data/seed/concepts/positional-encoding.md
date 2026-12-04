---
title: "Positional Encoding"
slug: positional-encoding
tags: [transformer]
field: dl
related: [self-attention, embedding]
aliases: ["position embedding"]
---

[[self-attention]] is order-agnostic, so a position vector is added to each token's [[embedding]]. The original Transformer uses sines and cosines at many frequencies:

$$
PE_{(pos,\,2i)} = \sin\!\left(\frac{pos}{10000^{2i/d}}\right),\qquad PE_{(pos,\,2i+1)} = \cos\!\left(\frac{pos}{10000^{2i/d}}\right)
$$

- Relative positions can be expressed as a linear transformation of absolute positions.
- Alternatives: learned position vectors (BERT, ViT), RoPE (rotating $Q$ and $K$ by position), ALiBi (penalizing attention by distance).
