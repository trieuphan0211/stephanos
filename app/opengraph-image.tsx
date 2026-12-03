import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = 'Stephanos, sổ tay của Phan Ngọc Triệu'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage({ kicker: 'Sổ tay nghiên cứu AI', title: 'Công việc, học thuật và cuộc sống', footer: 'Phan Ngọc Triệu' })
}
