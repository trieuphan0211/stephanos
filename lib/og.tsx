import { ImageResponse } from 'next/og'
import { MARK_FULL } from '@/components/Mark'

// Ảnh chia sẻ (Open Graph) 1200x630: nền xanh đêm, vòng nguyệt quế ngọc, tiêu đề lớn.
// Satori không đọc được biến CSS nên dùng mã màu hex tương ứng token theme tối (tokens.css).
// Font mặc định của next/og (Geist) có đủ dấu tiếng Việt.

export const OG_SIZE = { width: 1200, height: 630 }
const C = { bg: '#070d24', fg: '#ecf3fa', muted: '#99a6b8', brand: '#56d298', rule: '#1c2540' }

export function ogImage({ kicker, title, footer }: { kicker: string; title: string; footer: string }) {
  const size = title.length > 60 ? 56 : title.length > 32 ? 68 : 84
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: C.bg,
        color: C.fg,
        padding: 72,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <svg width={72} height={72} viewBox="0 0 64 64">
          <path d={MARK_FULL.stem} fill="none" stroke={C.brand} strokeWidth={1.6} strokeLinecap="round" />
          <path d={MARK_FULL.solid} fill={C.brand} />
          <path d={MARK_FULL.soft} fill={C.brand} opacity={0.72} />
          <circle cx={32} cy={10.5} r={2.6} fill={C.fg} />
        </svg>
        <span style={{ fontSize: 36, fontWeight: 600 }}>Stephanos</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <span style={{ fontSize: 30, color: C.brand }}>{kicker}</span>
        <span style={{ fontSize: size, lineHeight: 1.1, fontWeight: 600 }}>{title}</span>
      </div>
      <div style={{ display: 'flex', borderTop: `2px solid ${C.rule}`, paddingTop: 28, fontSize: 28, color: C.muted }}>{footer}</div>
    </div>,
    OG_SIZE,
  )
}
