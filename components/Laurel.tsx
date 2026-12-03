// Vòng nguyệt quế: "stephanos" (στέφανος) trong tiếng Hy Lạp là vòng nguyệt quế. Đây là logo của site.
// Hình được tính một lần ở module (hai nhánh đối xứng, hở ở đỉnh) và vẽ bằng currentColor,
// nên đổi màu theo token của chỗ đặt (mực, hoặc ngọc bích ở favicon).

const CX = 24
const CY = 25
const R = 16
const PAIRS = 5

type Leaf = { x: number; y: number; rot: number }

function branch(side: 1 | -1): { stem: string; leaves: Leaf[] } {
  // Góc tính theo độ, 90° là đáy (trục y hướng xuống). Nhánh trái đi từ 104° tới 236°.
  const from = 104
  const to = 236
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180
    return { x: CX - side * Math.cos(a) * R, y: CY + Math.sin(a) * R }
  }
  const leaves: Leaf[] = []
  const tangentAt = (deg: number) => (side === -1 ? deg - 180 : 180 - deg)
  // Mỗi đốt một cặp lá mọc chếch lên hai bên cuống, thêm một lá ở ngọn.
  for (let i = 0; i < PAIRS; i++) {
    const deg = from + ((to - from) * (i + 0.6)) / (PAIRS + 0.4)
    const p = pt(deg)
    for (const spread of [-42, 42]) leaves.push({ x: p.x, y: p.y, rot: tangentAt(deg) + spread })
  }
  const tip = pt(to)
  leaves.push({ x: tip.x, y: tip.y, rot: tangentAt(to) })
  const a = pt(from)
  const b = pt(to)
  const stem = `M${a.x.toFixed(2)} ${a.y.toFixed(2)} A${R} ${R} 0 0 ${side === -1 ? 1 : 0} ${b.x.toFixed(2)} ${b.y.toFixed(2)}`
  return { stem, leaves }
}

const LEFT = branch(-1)
const RIGHT = branch(1)
// Lá hình hạt (vesica), dài 7.5, rộng 3, gốc tại (0,0).
const LEAF = 'M0 0 Q3 -3.75 0 -7.5 Q-3 -3.75 0 0Z'

export function Laurel({ size = 32, title, className }: { size?: number; title?: string; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d={LEFT.stem} />
        <path d={RIGHT.stem} />
      </g>
      <g fill="currentColor">
        {[...LEFT.leaves, ...RIGHT.leaves].map((l, i) => (
          <path key={i} d={LEAF} transform={`translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${l.rot.toFixed(1)})`} />
        ))}
      </g>
    </svg>
  )
}
