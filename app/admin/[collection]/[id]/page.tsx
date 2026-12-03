import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { deleteEntryAction } from '@/app/admin/actions'
import { EntryForm } from '@/components/admin/EntryForm'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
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
      <ul className="mb-sm flex flex-wrap gap-x-lg gap-y-xs text-sm">
        <li>
          <Link href={`/admin/${collection}` as Route}>Danh sách {COLLECTIONS[collection].label}</Link>
        </li>
        {isEntryPublic(entry) && (
          <li>
            <Link href={`/${collection}/${entry.slug}` as Route}>Xem trang công khai</Link>
          </li>
        )}
      </ul>
      <h1 className="mb-lg">{entry.title}</h1>
      {saved && (
        <p role="status" className="admin-status mb-lg">
          Đã lưu.
        </p>
      )}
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
      <form action={deleteEntryAction} className="mt-2xl max-w-[52rem] border-t border-rule-2 pt-lg">
        <input type="hidden" name="collection" value={collection} />
        <input type="hidden" name="id" value={entry.id} />
        <details>
          <summary className="cursor-pointer text-ink">Xóa mục này</summary>
          <div className="mt-md grid justify-items-start gap-sm">
            <p>Xóa cả file .md trong storage. Không hoàn tác được.</p>
            <button type="submit" className="danger">
              Xóa vĩnh viễn
            </button>
          </div>
        </details>
      </form>
    </>
  )
}
