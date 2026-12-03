import 'server-only'
import { cacheTag } from 'next/cache'
import { asc } from 'drizzle-orm'
import { db } from '@/db'
import { roadmapNodes } from '@/db/schema'

export type RoadmapNode = {
  id: string
  title: string
  status: 'todo' | 'learning' | 'done'
  children: RoadmapNode[]
}

/** Cây roadmap (công khai, có cache; admin lưu thì updateTag('roadmap')). */
export async function getRoadmap(): Promise<RoadmapNode[]> {
  'use cache'
  cacheTag('roadmap')
  const rows = await db.select().from(roadmapNodes).orderBy(asc(roadmapNodes.position))
  const byId = new Map<string, RoadmapNode>(rows.map((r) => [r.id, { id: r.id, title: r.title, status: r.status, children: [] }]))
  const roots: RoadmapNode[] = []
  for (const r of rows) {
    const node = byId.get(r.id)!
    const parent = r.parentId ? byId.get(r.parentId) : undefined
    ;(parent ? parent.children : roots).push(node)
  }
  return roots
}

/** Chuyển cây về dạng YAML gọn như data/roadmap.yaml (để sửa trong admin). */
export function roadmapToPlain(nodes: RoadmapNode[]): unknown[] {
  return nodes.map((n) => ({
    id: n.id,
    title: n.title,
    status: n.status,
    ...(n.children.length ? { children: roadmapToPlain(n.children) } : {}),
  }))
}

// ── Tiến độ ──────────────────────────────────────────────────────────────────
// % hoàn thành = số node LÁ đã "done" / tổng số node lá bên dưới (node lá là đơn vị học thật sự).
// Node "learning" chưa tính là xong, nhưng được đếm riêng để hiện "đang học".

export type RoadmapProgress = {
  done: number
  learning: number
  total: number
  percent: number
}

export function progressOf(node: RoadmapNode): RoadmapProgress {
  if (node.children.length === 0) {
    const done = node.status === 'done' ? 1 : 0
    const learning = node.status === 'learning' ? 1 : 0
    return { done, learning, total: 1, percent: done * 100 }
  }
  return sumProgress(node.children)
}

/** Gộp tiến độ của nhiều cây con (dùng cho cả roadmap). */
export function sumProgress(nodes: RoadmapNode[]): RoadmapProgress {
  const p = nodes.map(progressOf).reduce(
    (a, b) => ({
      done: a.done + b.done,
      learning: a.learning + b.learning,
      total: a.total + b.total,
      percent: 0,
    }),
    {
      done: 0,
      learning: 0,
      total: 0,
      percent: 0,
    },
  )
  return { ...p, percent: p.total ? Math.round((p.done / p.total) * 100) : 0 }
}
