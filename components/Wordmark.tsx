import Link from 'next/link'
import { Laurel } from '@/components/Laurel'

/** Logo: vòng nguyệt quế (ngọc bích) + chữ "Stephanos" (Bricolage hẹp). Luôn dẫn về trang chủ. */
export function Wordmark({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <Link
      href="/"
      aria-label="Stephanos, về trang chủ"
      className="inline-flex items-center gap-xs text-ink no-underline focus-visible:outline-offset-4"
    >
      <Laurel size={size === 'lg' ? 44 : 30} className="shrink-0 text-accent" />
      <span className={`face-condensed leading-none ${size === 'lg' ? 'text-3xl' : 'text-2xl'}`}>Stephanos</span>
    </Link>
  )
}
