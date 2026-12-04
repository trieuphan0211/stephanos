import { z } from 'zod'
import { COLLECTIONS, commonFields, type CollectionName, type CommonFields } from '@/lib/schemas/collections'
import { slugify } from '@/lib/slug'

const COMMON_KEYS = new Set(Object.keys(commonFields.shape))

export type ValidEntry = {
  collection: CollectionName
  common: CommonFields & { slug: string }
  data: Record<string, unknown>
  /** Ngày chính, suy ra từ data theo collection (null nếu không có). */
  date: string | null
}

/**
 * Tách frontmatter thành trường chung + data riêng, validate cả hai bằng Zod.
 * Ném ZodError (kèm đường dẫn trường) nếu sai.
 */
export function validateFrontmatter(collection: CollectionName, fm: Record<string, unknown>): ValidEntry {
  const commonIn: Record<string, unknown> = {}
  const dataIn: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(fm)) (COMMON_KEYS.has(k) ? commonIn : dataIn)[k] = v

  const common = commonFields.parse(commonIn)
  const def = COLLECTIONS[collection]
  const data = def.schema.parse(dataIn) as Record<string, unknown>
  const slug = common.slug ?? slugify(common.title)
  if (!slug) throw new z.ZodError([{ code: 'custom', path: ['slug'], message: 'Could not generate a slug from the title', input: common.title }])

  // date() nhận data đã parse của chính collection đó.
  const date = (def.date as (d: unknown) => string | undefined)(data) ?? null
  return { collection, common: { ...common, slug }, data, date }
}
