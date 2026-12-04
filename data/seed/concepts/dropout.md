---
title: "Dropout"
slug: dropout
tags: [regularization]
field: dl
related: [batch-normalization]
---

During training, randomly switches off each neuron with probability $p$ and scales the rest by $1/(1-p)$ (inverted dropout); at inference the whole network is used.

- Stops neurons from co-adapting; equivalent to averaging many weight-sharing subnetworks.
- $p$ is usually around 0.1 in Transformers and 0.5 for fully connected layers.
