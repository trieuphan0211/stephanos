---
draft: true
title: "Fine-tune DistilBERT on SST-2, lr 2e-5 (SAMPLE)"
slug: 2026-12-01-distilbert-sst2-lr-2em5
tags: [fine-tuning, nlp]
date: 2026-12-01
hypothesis: A smaller learning rate gives more stable results when fine-tuning DistilBERT.
dataset: GLUE SST-2
model: distilbert-base-uncased
hyperparams:
  learningRate: 2e-5
  batchSize: 32
  epochs: 3
metrics:
  accuracy: 0.902
  f1: 0.904
  evalLoss: 0.27
result: inconclusive
relatedProject: stephanos
relatedPapers: [bert]
---

<!-- SAMPLE: replace with a real experiment -->

_Illustrative numbers, not real results._
