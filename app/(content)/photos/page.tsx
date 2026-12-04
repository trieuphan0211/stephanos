import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHead } from '@/components/PageHead'
import { PhotoGallery, type GalleryPhoto } from '@/components/photos/PhotoGallery'
import { COLLECTION_INTRO } from '@/lib/collection-intro'
import { isPageShown } from '@/lib/pages'
import { SECTION_LABEL } from '@/lib/sections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// /photos: ảnh xếp thành vòng tròn xoay trong không gian 3D; bấm một ảnh để phóng to và đọc chú thích.
// Route tĩnh này được ưu tiên hơn /[collection]. Chỉ đọc entry CÔNG KHAI.

export const metadata: Metadata = {
  title: 'Photos',
  description: "Photos Phan Ngoc Trieu wants to keep, each with a short caption.",
  alternates: { canonical: '/photos' },
}

// Ảnh tối ưu được qua /_next/image: đường dẫn nội bộ, hoặc file public trên Supabase (khớp images.remotePatterns
// trong next.config.ts). URL ngoài khác dùng nguyên gốc. SVG và GIF (ảnh động) không đi qua bộ tối ưu.
const supabaseHost = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : undefined
  } catch {
    return undefined
  }
})()

function optimizable(src: string): boolean {
  if (/\.(svg|gif)(\?|$)/i.test(src)) return false
  if (src.startsWith('/') && !src.startsWith('//')) return true
  try {
    const u = new URL(src)
    return u.protocol === 'https:' && u.hostname === supabaseHost && u.pathname.startsWith('/storage/v1/object/public/uploads-public/')
  } catch {
    return false
  }
}

/** Bản thu nhỏ theo chiều rộng w (phải nằm trong images.deviceSizes mặc định). */
const sized = (src: string, w: 640 | 1920) => (optimizable(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75` : src)

export default async function PhotosPage() {
  if (!isCollectionPublic('photos') || !(await isPageShown('photos'))) notFound()
  const entries = await getVisible('photos', 'public')
  const photos: GalleryPhoto[] = entries
    .filter((e) => e.data.image.trim() !== '')
    .map((e) => ({
      slug: e.slug,
      title: e.title,
      caption: e.data.caption,
      date: e.data.date,
      place: e.data.place,
      thumb: sized(e.data.image, 640),
      full: sized(e.data.image, 1920),
    }))

  const header = (
    <PageHead
      crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL.life }]}
      title="Photos"
      standfirst={COLLECTION_INTRO.photos}
      count={photos.length > 0 ? { value: photos.length, unit: 'photos' } : undefined}
    />
  )

  if (photos.length === 0)
    return (
      <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
        {header}
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">No photos yet.</p>
      </div>
    )
  // Có ảnh: cả trang là cảnh 3D, tiêu đề nổi ở góc trên.
  return <PhotoGallery photos={photos} header={header} />
}
