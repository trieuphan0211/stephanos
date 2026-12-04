---
title: "Embedding"
slug: embedding
tags: [representation]
field: ml
related: [positional-encoding, contrastive-learning]
aliases: ["vector embedding"]
---

Maps discrete objects (words, tokens, products, images) to real vectors $e \in \mathbb{R}^d$ so that similar things end up close together.

- An embedding layer is a lookup table $E \in \mathbb{R}^{|V| \times d}$ learned with the model.
- Similarity is usually measured with cosine: $\cos(u, v) = \dfrac{u \cdot v}{\lVert u \rVert \lVert v \rVert}$.
- The foundation of semantic search and [[retrieval-augmented-generation]]; [[contrastive-learning]] is a good way to learn embeddings.
