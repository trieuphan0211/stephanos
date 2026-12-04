import { OG_SIZE, ogImage } from '@/lib/og'

export const alt = "Stephanos, Phan Ngoc Trieu's notebook"
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage({ kicker: 'AI research notebook', title: 'Work, research and life', footer: 'Phan Ngoc Trieu' })
}
