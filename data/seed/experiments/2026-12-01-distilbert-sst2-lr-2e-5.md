---
draft: true
title: "Fine-tune DistilBERT trên SST-2, lr 2e-5 (MẪU)"
slug: 2026-12-01-distilbert-sst2-lr-2em5
tags: [fine-tuning, nlp]
date: 2026-12-01
hypothesis: Learning rate nhỏ hơn cho kết quả ổn định hơn khi fine-tune DistilBERT.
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

<!-- MẪU: thay bằng thí nghiệm thật -->

_Số liệu minh họa, chưa phải kết quả thật._
