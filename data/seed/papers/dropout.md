---
title: "Dropout: A Simple Way to Prevent Neural Networks from Overfitting"
slug: dropout
tags: [regularization]
authors:
  - "Nitish Srivastava"
  - "Geoffrey Hinton"
  - "Alex Krizhevsky"
  - "Ilya Sutskever"
  - "Ruslan Salakhutdinov"
year: 2014
venue: "JMLR 2014"
pdf: https://jmlr.org/papers/v15/srivastava14a.html
status: to-read
topics: [dropout]
bibtex: |
  @article{srivastava2014dropout,
    title   = {Dropout: A Simple Way to Prevent Neural Networks from Overfitting},
    author  = {Srivastava, Nitish and Hinton, Geoffrey and Krizhevsky, Alex and Sutskever, Ilya and Salakhutdinov, Ruslan},
    journal = {Journal of Machine Learning Research},
    volume  = {15},
    year    = {2014}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

[[dropout]] randomly switches off each neuron with probability $p$ at every training step. This stops neurons from co-adapting and is like training a huge number of weight-sharing subnetworks at once. At inference the whole network is used with scaled weights, approximating an average over the subnetworks.

## Key ideas

- Cheap regularization that works for fully connected networks, CNNs and RNNs.
- Experiments on images, speech, text and biological data all show less overfitting.

## Strengths and weaknesses

- Strength: one line of code, broadly effective.
- Weakness: slows convergence (often by 2 to 3 times); rarely used in modern CNNs with batch normalization.
