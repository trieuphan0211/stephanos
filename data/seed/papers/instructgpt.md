---
title: "Training language models to follow instructions with human feedback"
slug: training-language-models-to-follow-instructions-with-human-feedback
tags: [llm, alignment]
authors:
  - "Long Ouyang"
  - "Jeff Wu"
  - "Xu Jiang"
  - "Diogo Almeida"
  - "et al."
year: 2022
venue: "NeurIPS 2022"
arxiv: "2203.02155"
status: to-read
topics: [rlhf]
bibtex: |
  @inproceedings{ouyang2022training,
    title     = {Training language models to follow instructions with human feedback},
    author    = {Ouyang, Long and Wu, Jeff and Jiang, Xu and Almeida, Diogo and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {35},
    year      = {2022}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

Large language models only predict the next token, so they do not naturally do what users ask. InstructGPT uses [[rlhf]]: supervised fine-tuning on demonstration answers, a reward model learned from human rankings, then optimization with PPO. Human raters preferred answers from this 1.3-billion-parameter model over the 175-billion-parameter GPT-3.

## Key ideas

- Three steps: SFT, a reward model, and PPO with a KL penalty to stay close to the SFT model.
- Aligning with user intent matters more than raw scale.

## Strengths and weaknesses

- Strength: the foundational recipe behind ChatGPT and later assistants.
- Weakness: depends on the group of labelers; the model still hallucinates; PPO is hard to stabilize (DPO arrived to simplify it).
