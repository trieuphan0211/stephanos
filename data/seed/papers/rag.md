---
title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks"
slug: retrieval-augmented-generation-for-knowledge-intensive-nlp-tasks
tags: [nlp, llm]
authors:
  - "Patrick Lewis"
  - "Ethan Perez"
  - "Aleksandra Piktus"
  - "Fabio Petroni"
  - "et al."
year: 2020
venue: "NeurIPS 2020"
arxiv: "2005.11401"
status: to-read
topics: [retrieval-augmented-generation, embedding]
bibtex: |
  @inproceedings{lewis2020retrieval,
    title     = {Retrieval-Augmented Generation for Knowledge-Intensive {NLP} Tasks},
    author    = {Lewis, Patrick and Perez, Ethan and Piktus, Aleksandra and Petroni, Fabio and others},
    booktitle = {Advances in Neural Information Processing Systems},
    volume    = {33},
    year      = {2020}
  }
---

<!-- Notes drafted by Claude from the paper: read the original and revise them in your own words. -->

## Summary in three sentences

Knowledge stored in a model's parameters is hard to update and hard to verify. [[retrieval-augmented-generation]] pairs a dense retriever (DPR) that finds relevant Wikipedia passages with a generator (BART) that writes the answer from those passages. It set the state of the art on open-domain question answering and hallucinates less.

## Key ideas

- Retrieval by dot product between question and passage [[embedding]]s.
- Two variants: the same passages for the whole answer, or different passages per token.

## Strengths and weaknesses

- Strength: knowledge is updated just by swapping the document index; sources can be cited.
- Weakness: quality depends on the retriever; wrong documents lead to wrong answers.

## Open questions and research ideas

- Stephanos itself could serve as the document store for a small RAG system over personal notes.
