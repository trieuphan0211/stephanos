'use client'

import { useSyncExternalStore } from 'react'
import { MailIcon, PhoneIcon } from 'lucide-react'

// Email / số điện thoại đến trình duyệt ở dạng mã hóa (đảo chuỗi rồi base64), chỉ giải ra sau khi
// hydrate: HTML và payload RSC không chứa chuỗi gốc, bot đọc HTML thô không gom được.
// Không phải bảo mật: người thật và bot chạy JavaScript vẫn đọc được, đúng ý "liên hệ công khai".

const decode = (s: string) => {
  const bin = atob(s)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return [...new TextDecoder().decode(bytes)].reverse().join('')
}
const noop = () => () => {}

function useDecoded(enc?: string): string | null {
  return useSyncExternalStore(
    noop,
    () => (enc ? decode(enc) : null),
    () => null,
  )
}

export function ContactLinks({ email, phone }: { email?: string; phone?: string }) {
  const mail = useDecoded(email)
  const tel = useDecoded(phone)
  if (!mail && !tel) return null
  const link =
    'flex items-center gap-2 text-foreground underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Contact">
      {mail && (
        <li>
          <a href={`mailto:${mail}`} className={link}>
            <MailIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            {mail}
          </a>
        </li>
      )}
      {tel && (
        <li>
          <a href={`tel:${tel.replace(/\s/g, '')}`} className={link}>
            <PhoneIcon aria-hidden="true" className="size-4 text-muted-foreground" />
            {tel}
          </a>
        </li>
      )}
    </ul>
  )
}
