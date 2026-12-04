---
title: "In-Context Learning"
slug: in-context-learning
tags: [llm, prompting]
field: nlp
related: [rlhf]
aliases: ["few-shot prompting"]
---

The ability of large language models to perform a new task from just a description and a few examples in the prompt, **without updating any weights**.

- Zero-shot: only the description; few-shot: a few example pairs added to the input.
- Emerges clearly once models are large enough (GPT-3); sensitive to the order and choice of examples.
- Chain-of-thought: examples that show reasoning steps help the model solve multi-step problems.
