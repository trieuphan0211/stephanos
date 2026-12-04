---
title: "Contrastive Learning"
slug: contrastive-learning
tags: [representation, self-supervised]
field: ml
related: [embedding]
---

Learns an [[embedding]] by pulling "positive" pairs (two views of the same thing) together and pushing "negative" pairs apart. The InfoNCE loss with temperature $\tau$:

$$
\mathcal{L} = -\log \frac{\exp(\operatorname{sim}(z_i, z_j)/\tau)}{\sum_{k \ne i} \exp(\operatorname{sim}(z_i, z_k)/\tau)}
$$

- SimCLR: two augmentations of the same image form a positive pair.
- CLIP: an image and its caption form a positive pair; the other captions in the batch are negatives.
- Bigger batches mean more negatives, which usually helps.
