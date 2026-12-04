import type { Metadata } from 'next'
import { stringify } from 'yaml'
import { saveRoadmapAction } from '@/app/admin/actions'
import { AdminHead } from '@/components/admin/AdminHead'
import { YamlForm } from '@/components/admin/YamlForm'
import { requireOwner } from '@/lib/auth/server'
import { getRoadmap, roadmapToPlain } from '@/lib/roadmap'

export const metadata: Metadata = { title: 'Roadmap' }

export default async function AdminRoadmap() {
  await requireOwner()
  const tree = await getRoadmap()
  return (
    <>
      <AdminHead
        title="Roadmap"
        description={
          <>
            The skill tree as YAML. Each node: <code className="rounded bg-muted px-1 py-0.5 text-foreground">id</code>,{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-foreground">title</code>,{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-foreground">status</code> (todo | learning | done),{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-foreground">children</code>. A learning entry links to a node through its{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-foreground">roadmapNode</code> = id.
          </>
        }
      />
      <YamlForm action={saveRoadmapAction} initial={stringify(roadmapToPlain(tree), { lineWidth: 0 })} rows={36} />
    </>
  )
}
