---
title: "Learning Transferable Visual Models From Natural Language Supervision"
slug: learning-transferable-visual-models-from-natural-language-supervision
tags: [multimodal, cv]
authors:
  - "Alec Radford"
  - "Jong Wook Kim"
  - "Chris Hallacy"
  - "Aditya Ramesh"
  - "et al."
year: 2021
venue: "ICML 2021"
arxiv: "2103.00020"
status: to-read
topics: [contrastive-learning, embedding]
bibtex: |
  @inproceedings{radford2021learning,
    title     = {Learning Transferable Visual Models From Natural Language Supervision},
    author    = {Radford, Alec and Kim, Jong Wook and Hallacy, Chris and Ramesh, Aditya and others},
    booktitle = {International Conference on Machine Learning (ICML)},
    year      = {2021}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

CLIP learns a shared [[embedding]] space for images and text from 400 million image–caption pairs from the Internet. A [[contrastive-learning]] objective pulls each image toward its correct caption and pushes wrong pairs apart. The model classifies images zero-shot by comparing them with prompts like "a photo of a {label}", matching a ResNet-50 trained with labels on ImageNet.

## Key ideas

- Two encoders (image and text) with a symmetric loss over the similarity matrix of the whole batch.
- Supervision from natural language instead of a fixed label set.

## Strengths and weaknesses

- Strength: transfers well to many tasks and is a component of many text-to-image models.
- Weakness: weak at counting objects and spatial reasoning; inherits the biases of web data.
