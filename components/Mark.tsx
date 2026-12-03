/**
 * Logo của Stephanos: quả cầu tri thức với vòng quỹ đạo nghiêng (vòng "στέφανος") màu xanh lá ngọc,
 * các nút tri thức nối về một tâm. Cùng ngôn ngữ với đồ thị 3D ở trang chủ.
 * Nét và nút dùng currentColor; vòng và tâm dùng màu nhấn (token --color-accent).
 * Dưới 40px dùng bản giản lược (bỏ khung cầu, nét dày hơn) để vẫn rõ ở cỡ nhỏ.
 * Bản file tĩnh: public/brand/stephanos-*.svg; favicon: app/icon.svg.
 */
const RING_BACK = 'M10.99 41.35A23 8.5 -24 0 1 53.01 22.65'
const RING_FRONT = 'M53.01 22.65A23 8.5 -24 0 1 10.99 41.35'
const SPOKES = 'M32 32 52.92 25.87M32 32 37.96 38.58M32 32 15.78 44.02M32 32 22.65 10.99'

export function Mark({ size = 28, className, title }: { size?: number; className?: string; title?: string }) {
  const small = size < 40
  return (
    <svg
      width={size}
      height={size}
      viewBox={small ? '5 5 54 54' : '0 0 64 64'}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round">
        {!small && (
          <>
            <circle cx="32" cy="32" r="23" strokeWidth="1.25" opacity=".3" />
            <ellipse cx="32" cy="32" rx="8" ry="23" transform="rotate(-24 32 32)" strokeWidth="1.25" opacity=".3" />
          </>
        )}
        <path d={RING_BACK} className="stroke-accent" strokeWidth={small ? 4 : 2} opacity=".4" />
        <path d={small ? SPOKES : `${SPOKES}M32 32 20.41 28.64`} strokeWidth={small ? 3.5 : 1.5} opacity=".65" />
        <path d={RING_FRONT} className="stroke-accent" strokeWidth={small ? 6 : 3.2} />
      </g>
      <g fill="currentColor">
        {!small && <circle cx="20.41" cy="28.64" r="2.3" opacity=".5" />}
        <circle cx="22.65" cy="10.99" r={small ? 5 : 3} />
        <circle cx="52.92" cy="25.87" r={small ? 5.5 : 3.4} />
        <circle cx="37.96" cy="38.58" r={small ? 5 : 3.4} />
        <circle cx="15.78" cy="44.02" r={small ? 5.5 : 3.4} />
      </g>
      <circle cx="32" cy="32" r={small ? 8 : 5.5} className="fill-accent" />
    </svg>
  )
}
