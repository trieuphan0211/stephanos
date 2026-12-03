import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryForm } from '@/components/admin/EntryForm'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { parseMarkdownFile } from '@/lib/entries/markdown-file'
import { COLLECTIONS, commonFields, isCollectionName } from '@/lib/schemas/collections'
import { renderTemplate } from '@/lib/templates'

export const metadata: Metadata = { title: 'Tạo mới' }

export default async function NewEntry({ params }: PageProps<'/admin/[collection]/new'>) {
  await requireOwner()
  const { collection } = await params
  if (!isCollectionName(collection)) notFound()
  const { frontmatter, body } = parseMarkdownFile(await renderTemplate(collection))
  const common = commonFields.partial().safeParse({
    tags: frontmatter.tags,
    private: frontmatter.private,
    draft: frontmatter.draft,
  })
  return (
    <>
      <h1 className="mb-lg">Tạo mới trong {COLLECTIONS[collection].label}</h1>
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
