import type { EntryFormProps } from '@/components/admin/EntryForm'
import { fieldSpecs, toFormValue } from '@/lib/admin/fields'
import { COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'

/** Dựng props cho EntryForm từ frontmatter (template) hoặc entry có sẵn. */
export function formProps(
  collection: CollectionName,
  input: {
    id?: string
    title?: string
    slug?: string
    tags?: string[]
    private?: boolean
    draft?: boolean
    data: Record<string, unknown>
    body: string
  },
): EntryFormProps {
  const specs = fieldSpecs(COLLECTIONS[collection].schema)
  return {
    collection,
    id: input.id,
    specs,
    common: {
      title: input.title ?? '',
      slug: input.slug ?? '',
      tags: (input.tags ?? []).join(', '),
      private: input.private ?? false,
      draft: input.draft ?? false,
    },
    values: Object.fromEntries(specs.map((s) => [s.name, toFormValue(s, input.data[s.name])])),
    body: input.body,
    alwaysPrivate: COLLECTIONS[collection].alwaysPrivate,
  }
}
