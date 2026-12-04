---
title: "An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale"
slug: an-image-is-worth-16x16-words
tags: [transformer, cv]
authors:
  - "Alexey Dosovitskiy"
  - "Lucas Beyer"
  - "Alexander Kolesnikov"
  - "Dirk Weissenborn"
  - "et al."
year: 2021
venue: "ICLR 2021"
arxiv: "2010.11929"
status: to-read
topics: [self-attention, positional-encoding]
bibtex: |
  @inproceedings{dosovitskiy2021image,
    title     = {An Image is Worth 16x16 Words: Transformers for Image Recognition at Scale},
    author    = {Dosovitskiy, Alexey and Beyer, Lucas and Kolesnikov, Alexander and Weissenborn, Dirk and others},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2021}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

The Vision Transformer (ViT) cuts an image into 16×16 patches, projects each patch to a vector and feeds the sequence into an almost unmodified Transformer encoder. Lacking the inductive biases of CNNs (locality, translation equivariance), ViT underperforms CNNs on small data. Pretrained on very large data (JFT-300M), ViT beats the strongest CNNs at lower compute cost.

## Key ideas

- A [CLS] token for classification and a learned [[positional-encoding]] per patch.
- [[self-attention]] lets every patch see the whole image from the first layer.

## Strengths and weaknesses

- Strength: unifies the architecture for images and text, paving the way for multimodal models.
- Weakness: very data-hungry; later versions (DeiT, Swin) partly address this.
