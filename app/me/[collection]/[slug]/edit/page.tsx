import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeftIcon } from 'lucide-react'
import { deleteEntryAction } from '@/app/admin/actions'
import { EntryForm } from '@/components/admin/EntryForm'
import { PageHead } from '@/components/PageHead'
import { Button } from '@/components/ui/button'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { isCollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry } from '@/lib/visibility'

// Sửa tại chỗ trong sổ tay riêng: cùng form với admin, lưu xong quay về trang đọc (/me/<c>/<slug>).

export const metadata: Metadata = { title: 'Edit' }

export default async function MeEdit({ params }: PageProps<'/me/[collection]/[slug]/edit'>) {
  const owner = await requireOwner()
  const { collection: c, slug } = await params
  if (!isCollectionName(c)) notFound()
  const e = await getVisibleEntry(c, slug, owner)
  if (!e) notFound()
  const back = `${ME}/${c}/${e.slug}`
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2.5 mb-2 text-muted-foreground">
        <Link href={back as Route}>
          <ArrowLeftIcon aria-hidden="true" />
          Back to reading
        </Link>
      </Button>
      <PageHead title={e.title} />
      <EntryForm
        {...formProps(c, {
          id: e.id,
          title: e.title,
          slug: e.slug,
          tags: e.tags,
          private: e.private,
          draft: e.draft,
          data: e.data as Record<string, unknown>,
          body: e.body,
        })}
        returnTo="me"
      />
      <form action={deleteEntryAction} className="mt-12">
        <input type="hidden" name="collection" value={c} />
        <input type="hidden" name="id" value={e.id} />
        <input type="hidden" name="returnTo" value="me" />
        <details className="group">
          <summary className="w-fit cursor-pointer list-none rounded-md border border-destructive/50 px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10 group-open:mb-3">
            Delete this entry
          </summary>
          <p className="mb-3 text-sm text-muted-foreground">Also deletes the .md file in storage. This cannot be undone.</p>
          <Button type="submit" variant="destructive">
            Delete permanently
          </Button>
        </details>
      </form>
    </>
  )
}
