import type { FacetDef, ListItem } from '@/components/EntryList'
import { dateLabel, DISPLAY, fieldLabel, labelOf } from '@/lib/display'
import type { EntrySummary } from '@/lib/entries/types'
import type { CollectionName } from '@/lib/schemas/collections'

/** Entry → mục danh sách (dữ liệu tối thiểu gửi xuống client). */
export function toListItem(e: EntrySummary, href = `/${e.collection}/${e.slug}`): ListItem {
  const display = DISPLAY[e.collection]
  const data = e.data as Record<string, unknown>
  return {
    id: e.id,
    href,
    title: e.title,
    date: dateLabel(e.collection, e.date, e.data),
    year: e.date?.slice(0, 4) ?? null,
    tags: e.tags,
    facets: Object.fromEntries(display.facets.map((f) => [f, String(data[f] ?? '')])),
    summary: display.summary(e),
  }
}

/** Bộ lọc theo các trường enum của collection, chỉ gồm giá trị thực sự xuất hiện. */
export function facetDefs(c: CollectionName, items: ListItem[]): FacetDef[] {
  return DISPLAY[c].facets
    .map((name) => {
      const values = [...new Set(items.map((i) => i.facets[name]).filter(Boolean))] as string[]
      return { name, label: fieldLabel(name), options: values.map((v) => ({ value: v, label: labelOf(v) })) }
    })
    .filter((f) => f.options.length > 1)
}

/** Collection hiển thị dạng lưới card (có mô tả, tác giả, ảnh bìa...); còn lại dạng hàng. */
const CARD_VIEW: ReadonlySet<CollectionName> = new Set(['projects', 'papers', 'concepts', 'learning', 'blog', 'books', 'media', 'travel', 'achievements'])
export const viewFor = (c: CollectionName): 'cards' | 'rows' => (CARD_VIEW.has(c) ? 'cards' : 'rows')
