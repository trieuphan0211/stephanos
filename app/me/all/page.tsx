import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { LockIcon } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { requireOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { countByCollection } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Everything' }

// Chỉ mục đầy đủ của sổ tay riêng: mọi collection theo khu vực, kèm số mục (kể cả riêng tư, nháp).
export default async function MeAll() {
  const owner = await requireOwner()
  const counts = await countByCollection(owner)
  return (
    <>
      <PageHead title="Everything" standfirst="Every part of the notebook, including what only you can see." />
      <div className="grid gap-12 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <section key={s} aria-labelledby={`s-${s}`}>
            <h2 id={`s-${s}`} className="mb-4 text-2xl">
              {SECTION_LABEL[s]}
            </h2>
            <ul className="grid border-t border-border">
              {COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === s).map((c) => (
                <li key={c} className="flex items-center justify-between gap-4 border-b border-border">
                  <Link href={`${ME}/${c}` as Route} className="inline-flex items-center gap-2 py-3 text-foreground">
                    {COLLECTIONS[c].label}
                    {COLLECTIONS[c].alwaysPrivate && <LockIcon role="img" aria-label="always private" className="size-3.5 text-muted-foreground" />}
                  </Link>
                  <span className="text-sm text-muted-foreground tabular-nums">{counts[c] ?? 0}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
