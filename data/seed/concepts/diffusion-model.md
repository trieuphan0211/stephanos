---
title: "Diffusion Model"
slug: diffusion-model
tags: [generative]
field: dl
related: [embedding]
---

A generative model that learns to denoise. The forward process adds Gaussian noise over $T$ steps:

$$
q(x_t \mid x_0) = \mathcal{N}\!\left(\sqrt{\bar\alpha_t}\,x_0,\; (1-\bar\alpha_t) I\right)
$$

A network $\epsilon_\theta(x_t, t)$ learns to predict the noise; to generate, start from pure noise and denoise step by step.

- More stable to train than GANs, with diverse samples.
- Slow to sample because of the many steps; DDIM, distillation and latent diffusion (working in a compressed space) speed it up.
