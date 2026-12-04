---
draft: true
title: "Fine-tune DistilBERT on SST-2, lr 5e-5 (SAMPLE)"
slug: 2026-12-02-distilbert-sst2-lr-5em5
tags: [fine-tuning, nlp]
date: 2026-12-02
hypothesis: A smaller learning rate gives more stable results when fine-tuning DistilBERT.
dataset: GLUE SST-2
model: distilbert-base-uncased
hyperparams:
  learningRate: 5e-5
  batchSize: 32
  epochs: 3
metrics:
  accuracy: 0.889
  f1: 0.891
  evalLoss: 0.31
result: inconclusive
relatedProject: stephanos
relatedPapers: [bert]
---

<!-- SAMPLE: replace with a real experiment -->

_Illustrative numbers, not real results._
