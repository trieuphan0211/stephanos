---
title: "Neural Machine Translation by Jointly Learning to Align and Translate"
slug: neural-machine-translation-by-jointly-learning-to-align-and-translate
tags: [nlp, attention]
authors:
  - "Dzmitry Bahdanau"
  - "Kyunghyun Cho"
  - "Yoshua Bengio"
year: 2015
venue: "ICLR 2015"
arxiv: "1409.0473"
status: to-read
topics: [softmax]
bibtex: |
  @inproceedings{bahdanau2015neural,
    title     = {Neural Machine Translation by Jointly Learning to Align and Translate},
    author    = {Bahdanau, Dzmitry and Cho, Kyunghyun and Bengio, Yoshua},
    booktitle = {International Conference on Learning Representations (ICLR)},
    year      = {2015}
  }
---

<!-- Ghi chú do Claude soạn từ bài báo: đọc bài gốc rồi sửa theo cách hiểu của mình. -->

## Tóm tắt 3 câu

Mô hình encoder–decoder RNN nén cả câu nguồn vào một vector cố định nên dịch kém với câu dài. Bài báo cho decoder, ở mỗi bước, tự "nhìn" lại mọi trạng thái của encoder với trọng số tính bằng [[softmax]], tức cơ chế attention đầu tiên trong dịch máy. Chất lượng dịch câu dài cải thiện rõ, và ma trận trọng số cho thấy sự căn chỉnh giữa hai ngôn ngữ.

## Ý tưởng chính

- Vector ngữ cảnh khác nhau cho từng từ đích: trung bình có trọng số các trạng thái nguồn.
- Encoder RNN hai chiều.

## Điểm hay – chưa ổn

- Hay: tiền thân trực tiếp của [[self-attention]] trong Transformer.
- Chưa ổn: vẫn tuần tự theo RNN nên khó song song hóa.
