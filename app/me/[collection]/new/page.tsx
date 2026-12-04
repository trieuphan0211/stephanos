import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { EntryForm } from '@/components/admin/EntryForm'
import { PageHead } from '@/components/PageHead'
import { formProps } from '@/lib/admin/form-props'
import { requireOwner } from '@/lib/auth/server'
import { parseMarkdownFile } from '@/lib/entries/markdown-file'
import { COLLECTIONS, commonFields, isCollectionName } from '@/lib/schemas/collections'
import { renderTemplate } from '@/lib/templates'

// Viết mục mới từ sổ tay riêng: form như admin (theo template), lưu xong mở trang đọc trong /me.

export const metadata: Metadata = { title: 'Viết mục mới' }

export default async function MeNew({ params }: PageProps<'/me/[collection]/new'>) {
  await requireOwner()
  const { collection } = await params
  if (!isCollectionName(collection)) notFound()
  const { frontmatter, body } = parseMarkdownFile(await renderTemplate(collection))
  const common = commonFields.partial().safeParse({ tags: frontmatter.tags, private: frontmatter.private, draft: frontmatter.draft })
  return (
    <>
      <PageHead title={`Viết mới: ${COLLECTIONS[collection].label}`} />
      <EntryForm
        {...formProps(collection, {
          tags: common.success ? common.data.tags : [],
          draft: common.success ? common.data.draft : false,
          data: frontmatter,
          body,
        })}
        returnTo="me"
      />
    </>
  )
}
