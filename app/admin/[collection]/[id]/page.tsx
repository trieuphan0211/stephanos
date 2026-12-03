import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteEntryAction } from '@/app/admin/actions'
import { EntryForm } from '@/components/admin/EntryForm'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { isCollectionName } from '@/lib/schemas/collections'
import { getEntryById, isEntryPublic } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Sửa' }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default async function EditEntry({ params, searchParams }: PageProps<'/admin/[collection]/[id]'>) {
  const owner = await requireOwner()
  const { collection, id } = await params
  if (!isCollectionName(collection) || !UUID.test(id)) notFound()
  const entry = await getEntryById(id, owner)
  if (!entry || entry.collection !== collection) notFound()
  const saved = (await searchParams).saved === '1'

  return (
    <>
      <p>
        <Link href={`/admin/${collection}` as Route}>← Danh sách</Link>
        {isEntryPublic(entry) && (
          <>
            {' · '}
            <Link href={`/${collection}/${entry.slug}` as Route}>Xem trang công khai</Link>
          </>
        )}
      </p>
      <h1>{entry.title}</h1>
      {saved && <p role="status">✓ Đã lưu.</p>}
      <EntryForm
        {...formProps(collection, {
          id: entry.id,
          title: entry.title,
          slug: entry.slug,
          tags: entry.tags,
          private: entry.private,
          draft: entry.draft,
          data: entry.data as Record<string, unknown>,
          body: entry.body,
        })}
      />
      <form action={deleteEntryAction} style={{ marginTop: 'var(--space-5)' }}>
        <input type="hidden" name="collection" value={collection} />
        <input type="hidden" name="id" value={entry.id} />
        <details>
          <summary>Xóa mục này</summary>
          <p>Xóa cả file .md trong storage. Không hoàn tác được.</p>
          <button type="submit">Xóa vĩnh viễn</button>
        </details>
      </form>
    </>
  )
}
