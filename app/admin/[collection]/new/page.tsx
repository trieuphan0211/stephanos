import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import type { Route } from 'next'
import { AdminHead } from '@/components/admin/AdminHead'
import { EntryForm } from '@/components/admin/EntryForm'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { parseMarkdownFile } from '@/lib/entries/markdown-file'
import { COLLECTIONS, commonFields, isCollectionName } from '@/lib/schemas/collections'
import { renderTemplate } from '@/lib/templates'

export const metadata: Metadata = { title: 'New entry' }

export default async function NewEntry({ params }: PageProps<'/admin/[collection]/new'>) {
  await requireOwner()
  const { collection } = await params
  if (!isCollectionName(collection)) notFound()
  // Collection luôn riêng tư được viết trong sổ tay riêng.
  if (COLLECTIONS[collection].alwaysPrivate) redirect(`/me/${collection}/new` as Route)
  const { frontmatter, body } = parseMarkdownFile(await renderTemplate(collection))
  const common = commonFields.partial().safeParse({
    tags: frontmatter.tags,
    private: frontmatter.private,
    draft: frontmatter.draft,
  })
  return (
    <>
      <AdminHead title={`New entry in ${COLLECTIONS[collection].label}`} />
      <EntryForm
        {...formProps(collection, {
          tags: common.success ? common.data.tags : [],
          draft: common.success ? common.data.draft : false,
          data: frontmatter,
          body,
        })}
      />
    </>
  )
}
