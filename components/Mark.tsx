/**
 * Dấu hiệu của Stephanos: một đồ thị nhỏ (bốn nút trên vòng tròn quanh một nút giữa), cùng ý với
 * đồ thị tri thức ở trang chủ. Vẽ bằng currentColor; nút giữa dùng màu nhấn.
 */
export function Mark({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  const outer: [number, number][] = [
    [6, 9],
    [26, 6],
    [27, 24],
    [9, 27],
  ]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g stroke="currentColor" strokeWidth="1.25" opacity="0.7">
        {outer.map(([x, y], i) => {
          const [nx, ny] = outer[(i + 1) % outer.length] ?? [x, y]
          return <line key={`r${i}`} x1={x} y1={y} x2={nx} y2={ny} />
        })}
        {outer.map(([x, y], i) => (
          <line key={`c${i}`} x1={16} y1={16} x2={x} y2={y} />
        ))}
      </g>
      {outer.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="currentColor" />
      ))}
      <circle cx={16} cy={16} r={3.6} className="fill-accent" />
    </svg>
  )
}
