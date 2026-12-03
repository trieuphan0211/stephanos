import Link from 'next/link'
import { Mark } from '@/components/Mark'

/** Logo: dấu đồ thị + chữ "Stephanos" (Mona Sans rộng, nét 300). Luôn dẫn về trang chủ. */
export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label="Stephanos, về trang chủ"
      className="inline-flex items-center gap-sm text-ink no-underline focus-visible:outline-offset-4"
    >
      <Mark size={30} className="shrink-0 text-ink" />
      <span className="face-display text-xl leading-none">Stephanos</span>
    </Link>
  )
}
