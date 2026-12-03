import Link from 'next/link'
import type { Route } from 'next'
import { SyncButton } from '@/components/admin/SyncButton'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, COLLECTION_NAMES } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { storageDriver } from '@/lib/storage'
import { countByCollection } from '@/lib/visibility'

export default async function AdminHome() {
  const owner = await requireOwner()
  const counts = await countByCollection(owner)
  return (
    <>
      <h1>Tổng quan</h1>
      {SECTIONS.map((section) => (
        <section key={section}>
          <h2>{SECTION_LABEL[section]}</h2>
          <ul>
            {COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === section).map((c) => (
              <li key={c}>
                <Link href={`/admin/${c}` as Route}>{COLLECTIONS[c].label}</Link>
                {COLLECTIONS[c].alwaysPrivate && ' 🔒'} <span className="muted">({counts[c] ?? 0})</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>Storage</h2>
        <p>
          Driver: <code>{storageDriver()}</code>. Sửa file .md trực tiếp trong storage xong thì bấm đồng bộ.
        </p>
        <SyncButton />
      </section>
    </>
  )
}
