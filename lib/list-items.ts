import type { FacetDef, ListItem } from '@/components/EntryList'
import type { ListView } from '@/components/EntryList'
import { dateLabel, DISPLAY, fieldLabel, labelOf, linkLabel } from '@/lib/display'
import { hasDetail } from '@/lib/entry-href'
import type { EntrySummary } from '@/lib/entries/types'
import type { CollectionName } from '@/lib/schemas/collections'

/**
 * Entry → mục danh sách (dữ liệu tối thiểu gửi xuống client).
 * `href`: mặc định trang chi tiết công khai; null khi collection không có trang chi tiết (xem lib/entry-href.ts).
 */
export function toListItem(e: EntrySummary, href: string | null = hasDetail(e.collection) ? `/${e.collection}/${e.slug}` : null): ListItem {
  const display = DISPLAY[e.collection]
  const data = e.data as Record<string, unknown>
  return {
    id: e.id,
    slug: e.slug,
    href,
    title: e.title,
    date: dateLabel(e.collection, e.date, e.data),
    year: e.date?.slice(0, 4) ?? null,
    tags: e.tags,
    facets: Object.fromEntries(display.facets.map((f) => [f, String(data[f] ?? '')])),
    lists: Object.fromEntries((display.listFacets ?? []).map((f) => [f, Array.isArray(data[f]) ? (data[f] as unknown[]).map(String) : []])),
    summary: display.summary(e),
    badge: display.badge?.(e),
    ...extrasOf(e.collection, data),
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any -- data đã được Zod parse đúng kiểu theo collection */
/** Trường riêng cho kiểu hiển thị của từng collection (nhóm, tiến độ, link ngoài...). */
function extrasOf(c: CollectionName, d: any): Partial<ListItem> {
  switch (c) {
    case 'papers':
      return { meta: { venue: d.venue ?? '', authors: authorsShort(d.authors) } }
    case 'concepts':
      return { group: labelOf(d.field), meta: { aliases: d.aliases.join(', ') } }
    case 'learning':
      return { group: labelOf(d.type), progress: d.progress }
    case 'goals': {
      const krs: { text: string; progress: number }[] = d.keyResults
      const avg = krs.length ? krs.reduce((s, k) => s + k.progress, 0) / krs.length : 0
      return { progress: avg, parts: krs }
    }
    case 'books':
    case 'media':
      return { group: labelOf(d.status) }
    case 'bookmarks':
      return { group: d.category, url: d.url, meta: { domain: linkLabel(d.url).split('/')[0]! } }
    case 'achievements':
      return { url: d.credentialUrl }
    default:
      return {}
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

const authorsShort = (a: string[]) => (a.length > 3 ? `${a.slice(0, 3).join(', ')} et al.` : a.join(', '))

/** Thứ tự nhóm (các nhóm không có ở đây xếp sau, theo bảng chữ cái). */
const GROUP_ORDER: Partial<Record<CollectionName, string[]>> = {
  books: ['reading', 'to-read', 'read', 'dropped'],
  media: ['in-progress', 'planned', 'done', 'dropped'],
  learning: ['course', 'book', 'note'],
}

/** Xếp mục theo kiểu hiển thị: các kiểu có nhóm cần mục cùng nhóm đứng liền nhau. */
export function sortForView(c: CollectionName, items: ListItem[]): ListItem[] {
  const order = (GROUP_ORDER[c] ?? []).map(labelOf)
  const rank = (g?: string) => {
    const i = order.indexOf(g ?? '')
    return i < 0 ? order.length : i
  }
  const v = viewFor(c)
  if (v === 'index') return [...items].sort((a, b) => (a.group ?? '').localeCompare(b.group ?? '', 'en') || a.title.localeCompare(b.title, 'en'))
  if (v === 'shelf' || v === 'links' || v === 'progress')
    return [...items].sort(
      (a, b) =>
        rank(a.group) - rank(b.group) ||
        (a.group ?? '').localeCompare(b.group ?? '', 'en') ||
        (v === 'progress' ? (b.progress ?? 0) - (a.progress ?? 0) : 0) ||
        a.title.localeCompare(b.title, 'en'),
    )
  return items
}

/** Bộ lọc theo các trường enum của collection, chỉ gồm giá trị thực sự xuất hiện. */
export function facetDefs(c: CollectionName, items: ListItem[]): FacetDef[] {
  const single = DISPLAY[c].facets.map((name) => {
    const values = [...new Set(items.map((i) => i.facets[name]).filter(Boolean))] as string[]
    return { name, label: fieldLabel(name), options: values.map((v) => ({ value: v, label: labelOf(v) })) }
  })
  const multi = (DISPLAY[c].listFacets ?? []).map((name) => {
    const values = [...new Set(items.flatMap((i) => i.lists?.[name] ?? []))].sort()
    return { name, label: fieldLabel(name), multi: true, options: values.map((v) => ({ value: v, label: v })) }
  })
  return [...single, ...multi].filter((f) => f.options.length > 1)
}

/** Kiểu hiển thị danh sách theo CHỨC NĂNG của collection (xem components/list-views.tsx). */
const VIEW: Partial<Record<CollectionName, ListView>> = {
  projects: 'cards',
  travel: 'cards',
  papers: 'table',
  concepts: 'index',
  learning: 'progress',
  blog: 'magazine',
  books: 'shelf',
  media: 'shelf',
  goals: 'goals',
  bookmarks: 'links',
  quotes: 'quotes',
  achievements: 'badges',
}
export const viewFor = (c: CollectionName): ListView => VIEW[c] ?? 'rows'
