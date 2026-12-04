---
title: "Language Models are Few-Shot Learners"
slug: language-models-are-few-shot-learners
tags: [llm, nlp]
authors:
  - "Tom B. Brown"
  - "Benjamin Mann"
  - "Nick Ryder"
  - "Melanie Subbiah"
  - "et al."
year: 2020
venue: "NeurIPS 2020"
arxiv: "2005.14165"
status: to-read
topics: [in-context-learning]
bibtex: |
  @inproceedings{brown2020language,
    title     = {Language Models are Few-Shot Learners},
    author    = {Brown, Tom B. and Mann, Benjamin and Ryder, Nick and Subbiah, Melanie and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

GPT-3 is a 175-billion-parameter Transformer decoder language model trained only to predict the next token. Once large enough, the model can do many tasks from just a few examples in the prompt, without any weight updates: this is [[in-context-learning]]. Few-shot performance grows steadily with model size, and on some tasks approaches fine-tuned models.

## Key ideas

- Compares zero-shot, one-shot and few-shot across dozens of benchmarks.
- Scale (data, parameters, compute) is the main driver.

## Strengths and weaknesses

- Strength: opened up using models through prompts instead of fine-tuning.
- Weakness: repetition, hallucination and bias from the data; very expensive to train.

## Open questions and research ideas

- Why does in-context learning emerge at scale? Is the model "learning", or recognizing tasks it has already seen?
