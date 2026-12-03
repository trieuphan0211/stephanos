---
draft: true
title: "Fine-tune DistilBERT trên SST-2, lr 5e-5 (MẪU)"
slug: 2026-12-02-distilbert-sst2-lr-5em5
tags: [fine-tuning, nlp]
date: 2026-12-02
hypothesis: Learning rate nhỏ hơn cho kết quả ổn định hơn khi fine-tune DistilBERT.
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

<!-- MẪU: thay bằng thí nghiệm thật -->

_Số liệu minh họa, chưa phải kết quả thật._
