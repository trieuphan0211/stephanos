import type { Metadata } from 'next'
import { stringify } from 'yaml'
import { saveRoadmapAction } from '@/app/admin/actions'
import { YamlForm } from '@/components/admin/YamlForm'
import { requireOwner } from '@/lib/auth/server'
import { getRoadmap, roadmapToPlain } from '@/lib/roadmap'

export const metadata: Metadata = { title: 'Roadmap' }

export default async function AdminRoadmap() {
  await requireOwner()
  const tree = await getRoadmap()
  return (
    <>
      <h1 className="mb-md">Roadmap</h1>
      <p className="mb-lg">
        Cây kỹ năng dạng YAML. Mỗi node: <code>id</code>, <code>title</code>, <code>status</code> (todo | learning |
        done), <code>children</code>. Mục học tập gắn với node qua trường <code>roadmapNode</code> = id.
      </p>
      <YamlForm action={saveRoadmapAction} initial={stringify(roadmapToPlain(tree), { lineWidth: 0 })} rows={36} />
    </>
  )
}
