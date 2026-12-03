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
