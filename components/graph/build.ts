// Dựng đồ thị tri thức từ danh sách entry CÔNG KHAI (không phụ thuộc three, dùng chung cho vỏ và cảnh 3D).
// Mỗi entry là một điểm trên mặt cầu bán kính 1; mỗi tag là một điểm bên trong, ở trọng tâm các entry của nó.

export type GraphNodeInput = { href: string; title: string; kind: string; tags: string[] }
export type GNode = { pos: [number, number, number]; entry?: GraphNodeInput; tag?: string; weight: number }
export type Graph = { nodes: GNode[]; edges: [number, number][]; tagCount: number }

/** Phân bố đều N điểm trên mặt cầu (xoắn ốc Fibonacci). */
function fibonacciSphere(n: number): [number, number, number][] {
  const out: [number, number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    out.push([Math.cos(t) * r, y, Math.sin(t) * r])
  }
  return out
}

export function buildGraph(entries: GraphNodeInput[]): Graph {
  const pts = fibonacciSphere(entries.length)
  const nodes: GNode[] = entries.map((e, i) => ({ pos: pts[i] ?? [0, 0, 0], entry: e, weight: e.tags.length }))
  const byTag = new Map<string, number[]>()
  entries.forEach((e, i) => e.tags.forEach((t) => byTag.set(t, [...(byTag.get(t) ?? []), i])))
  const edges: [number, number][] = []
  for (const [tag, idx] of byTag) {
    let x = 0, y = 0, z = 0
    for (const i of idx) {
      const p = nodes[i]?.pos
      if (p) { x += p[0]; y += p[1]; z += p[2] }
    }
    const len = Math.hypot(x, y, z) || 1
    // Tag chung của nhiều bài nằm sâu hơn (gần tâm), tag riêng một bài nằm sát bài đó.
    const r = idx.length > 1 ? 0.5 : 0.74
    const ti = nodes.push({ pos: [(x / len) * r, (y / len) * r, (z / len) * r], tag, weight: idx.length }) - 1
    for (const i of idx) edges.push([i, ti])
  }
  return { nodes, edges, tagCount: byTag.size }
}
