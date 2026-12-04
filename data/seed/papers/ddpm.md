---
title: "Denoising Diffusion Probabilistic Models"
slug: denoising-diffusion-probabilistic-models
tags: [generative, cv]
authors:
  - "Jonathan Ho"
  - "Ajay Jain"
  - "Pieter Abbeel"
year: 2020
venue: "NeurIPS 2020"
arxiv: "2006.11239"
status: to-read
topics: [diffusion-model]
bibtex: |
  @inproceedings{ho2020denoising,
    title     = {Denoising Diffusion Probabilistic Models},
    author    = {Ho, Jonathan and Jain, Ajay and Abbeel, Pieter},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

A [[diffusion-model]] adds Gaussian noise to an image over many steps until it is pure noise, then learns the reverse process to denoise step by step. The paper shows it is enough to train a network to predict the added noise with a simple squared loss. Sample quality on CIFAR-10 and LSUN rivals GANs, with more stable training.

## Key ideas

$$
\mathcal{L} = \mathbb{E}_{x_0, \epsilon, t}\left[\lVert \epsilon - \epsilon_\theta(\sqrt{\bar\alpha_t}\,x_0 + \sqrt{1-\bar\alpha_t}\,\epsilon,\; t) \rVert^2\right]
$$

- The denoiser is a U-Net that also takes the timestep $t$.

## Strengths and weaknesses

- Strength: stable training and diverse samples; the basis of Stable Diffusion and later image generators.
- Weakness: slow sampling, about 1000 steps (DDIM and later methods shorten this).
