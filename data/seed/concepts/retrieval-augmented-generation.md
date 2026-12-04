---
title: "Retrieval-Augmented Generation"
slug: retrieval-augmented-generation
tags: [llm, search]
field: nlp
related: [embedding, in-context-learning]
aliases: ["RAG"]
---

Before generating an answer, retrieve relevant passages and put them into the model's context.

```mermaid
graph LR
  Q[Question] --> E[Embed the question]
  E --> R[Find nearest passages]
  D[(Embedded document store)] --> R
  R --> P[Prompt with question and passages]
  P --> G[LLM generates the answer]
```

- Knowledge is updated by updating the document store, not by retraining.
- Retrieval uses [[embedding]] (vector search), keywords (BM25) or a hybrid of both.
- Quality depends on how documents are chunked, the retriever, and reranking.
