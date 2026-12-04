---
title: "Deep Residual Learning for Image Recognition"
slug: deep-residual-learning-for-image-recognition
tags: [cnn, cv]
authors:
  - "Kaiming He"
  - "Xiangyu Zhang"
  - "Shaoqing Ren"
  - "Jian Sun"
year: 2016
venue: "CVPR 2016"
arxiv: "1512.03385"
status: to-read
topics: [residual-connection, batch-normalization]
bibtex: |
  @inproceedings{he2016deep,
    title     = {Deep Residual Learning for Image Recognition},
    author    = {He, Kaiming and Zhang, Xiangyu and Ren, Shaoqing and Sun, Jian},
    booktitle = {Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR)},
    year      = {2016}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

Deeper networks turned out harder to train: error rises even on the training set, and not because of overfitting. ResNet has each block learn a residual $F(x)$ and adds the input straight back through a [[residual-connection]], giving $F(x) + x$. This makes a 152-layer network trainable, and it won ImageNet 2015.

## Key ideas

- If the optimal mapping is close to the identity, learning a zero residual is easier than relearning the whole mapping.
- Shortcuts let gradients flow straight back to the early layers.
- 1×1, 3×3, 1×1 bottleneck blocks with [[batch-normalization]] after every convolution.

## Strengths and weaknesses

- Strength: an extremely simple idea, now present in almost every architecture, the Transformer included.
- Weakness: the paper's explanation is mostly empirical; why residuals are easier to optimize was clarified by later work.
