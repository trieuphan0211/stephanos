---
title: "LoRA (Low-Rank Adaptation)"
slug: low-rank-adaptation
tags: [fine-tuning, llm]
field: dl
related: [transfer-learning]
aliases: ["LoRA"]
---

Đóng băng trọng số gốc $W_0$ và chỉ học phần cập nhật dạng tích hai ma trận hạng thấp:

$$
h = W_0 x + \frac{\alpha}{r} B A x,\qquad B \in \mathbb{R}^{d\times r},\; A \in \mathbb{R}^{r\times k}
$$

- $B$ khởi tạo bằng 0 nên lúc đầu mô hình y hệt bản gốc.
- Số tham số học giảm từ $dk$ xuống $r(d+k)$; sau huấn luyện gộp $BA$ vào $W_0$, không tốn thêm khi suy luận.
- QLoRA kết hợp LoRA với lượng tử hóa 4-bit để fine-tune mô hình lớn trên một GPU.
- Một dạng của [[transfer-learning]].
