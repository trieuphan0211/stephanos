import { OG_SIZE, ogImage } from '@/lib/og'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getVisibleEntry } from '@/lib/visibility'

// Ảnh chia sẻ cho từng entry CÔNG KHAI. Entry ẩn: proxy.ts đã trả 404; ở đây vẫn chỉ đọc nhánh public.

export const alt = 'Stephanos'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ collection: string; slug: string }> }) {
  const { collection, slug } = await params
  const e = isCollectionName(collection) ? await getVisibleEntry(collection, slug, 'public') : null
  return ogImage({
    kicker: e ? COLLECTIONS[e.collection].label : 'Stephanos',
    title: e?.title ?? 'Sổ tay của Phan Ngọc Triệu',
    footer: 'Phan Ngọc Triệu',
  })
}
