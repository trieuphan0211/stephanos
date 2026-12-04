import type { CollectionName } from '@/lib/schemas/collections'

// Collection KHÔNG có trang chi tiết công khai: danh sách đã hiện đủ nội dung (câu trích, link, mốc, chứng chỉ).
// URL cũ /<collection>/<slug> được proxy.ts chuyển về /<collection>#<slug>.
export const NO_DETAIL: ReadonlySet<CollectionName> = new Set(['quotes', 'bookmarks', 'timeline', 'achievements', 'photos'])

export const hasDetail = (c: CollectionName) => !NO_DETAIL.has(c)

/** Đường dẫn công khai của một entry: trang chi tiết, hoặc neo trong trang danh sách. */
export const entryHref = (c: CollectionName, slug: string) => (hasDetail(c) ? `/${c}/${slug}` : `/${c}#${slug}`)
