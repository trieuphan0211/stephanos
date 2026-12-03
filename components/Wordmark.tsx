import Link from 'next/link'
import { Mark } from '@/components/Mark'

/** Logo: vòng nguyệt quế + chữ "Stephanos". Luôn dẫn về trang chủ. */
export function Wordmark() {
  return (
    <Link
      href="/"
      data-slot="wordmark"
      aria-label="Stephanos, về trang chủ"
      className="inline-flex items-center gap-2 rounded-md text-foreground focus-visible:outline-offset-4"
    >
      <Mark size={32} className="shrink-0 text-foreground" />
      <span className="text-lg font-semibold tracking-tight">Stephanos</span>
    </Link>
  )
}
