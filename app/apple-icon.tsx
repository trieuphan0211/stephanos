import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

// iOS (Safari và Chrome trên iPhone) không nhận icon SVG khi "Thêm vào MH chính":
// chỉ đọc apple-touch-icon dạng PNG. Vẽ lại app/icon.svg thành PNG 180×180.
export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), 'app/icon.svg'))
  const src = `data:image/svg+xml;base64,${svg.toString('base64')}`
  return new ImageResponse(
    (
      // Chừa lề vì iOS tự bo góc icon, tránh cắt mất lá ở mép.
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#02071d' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={150} height={150} alt="" />
      </div>
    ),
    size,
  )
}
