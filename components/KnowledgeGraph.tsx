'use client'

import { useRouter } from 'next/navigation'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

export type GraphNodeInput = { href: string; title: string; kind: string; tags: string[] }

type Node3 = { x: number; y: number; z: number; entry?: GraphNodeInput; tag?: string; weight: number }
type Projected = { sx: number; sy: number; depth: number; scale: number; node: Node3 }

// Đồ thị 3D của sổ tay: mỗi entry công khai là một điểm trên mặt cầu, mỗi tag là một điểm bên trong,
// nối entry với tag của nó. Vẽ bằng canvas 2D + phép chiếu phối cảnh tự viết (không cần thư viện 3D).
// - Tự xoay chậm; dừng khi ra khỏi màn hình, khi tab ẩn, khi người dùng bấm "Dừng xoay" và khi
//   hệ điều hành bật giảm chuyển động (prefers-reduced-motion).
// - Kéo để xoay, trỏ vào một điểm để xem tiêu đề, bấm để mở bài.
// - Màu lấy từ token CSS (--color-*) lúc chạy, không viết màu cứng.
// Dữ liệu chỉ là entry CÔNG KHAI (publicGraph ở server).

/** Phân bố đều N điểm trên mặt cầu (xoắn ốc Fibonacci). */
function fibonacciSphere(n: number): [number, number, number][] {
  const out: [number, number, number][] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const t = golden * i
    out.push([Math.cos(t) * r, y, Math.sin(t) * r])
  }
  return out
}

const REDUCED = '(prefers-reduced-motion: reduce)'
function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getReducedMotion = () => window.matchMedia(REDUCED).matches

function buildGraph(entries: GraphNodeInput[]) {
  const pts = fibonacciSphere(entries.length)
  const nodes: Node3[] = entries.map((e, i) => {
    const [x, y, z] = pts[i] ?? [0, 0, 0]
    return { x, y, z, entry: e, weight: e.tags.length }
  })
  const byTag = new Map<string, number[]>()
  entries.forEach((e, i) => e.tags.forEach((t) => byTag.set(t, [...(byTag.get(t) ?? []), i])))
  const edges: [number, number][] = []
  for (const [tag, idx] of byTag) {
    // Tag nằm ở trọng tâm các entry của nó, kéo vào trong mặt cầu.
    let x = 0, y = 0, z = 0
    for (const i of idx) {
      const n = nodes[i]
      if (n) { x += n.x; y += n.y; z += n.z }
    }
    const len = Math.hypot(x, y, z) || 1
    const r = idx.length > 1 ? 0.55 : 0.78
    const ti = nodes.push({ x: (x / len) * r, y: (y / len) * r, z: (z / len) * r, tag, weight: idx.length }) - 1
    for (const i of idx) edges.push([i, ti])
  }
  return { nodes, edges, tagCount: byTag.size }
}

export function KnowledgeGraph({ entries }: { entries: GraphNodeInput[] }) {
  const router = useRouter()
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(false)
  // null = theo hệ điều hành (giảm chuyển động thì dừng); true/false = người dùng đã bấm nút.
  const [choice, setChoice] = useState<boolean | null>(null)
  const reduced = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false)
  const paused = choice ?? reduced
  const [hover, setHover] = useState<GraphNodeInput | null>(null)
  const { tagCount } = buildGraph(entries)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!wrap || !canvas || !ctx) return
    const { nodes, edges } = buildGraph(entries)

    // Màu đọc từ token; đọc lại khi đổi sáng/tối (class "dark" trên <html> thay đổi).
    const C = { ink: '', muted: '', rule: '', accent: '', card: '', border: '' }
    let font = ''
    const readColors = () => {
      const css = getComputedStyle(wrap)
      const color = (name: string) => css.getPropertyValue(name).trim()
      C.ink = color('--foreground')
      C.muted = color('--muted-foreground')
      C.rule = color('--border-strong')
      C.accent = color('--brand')
      C.card = color('--card')
      C.border = color('--border')
      font = css.fontFamily
    }
    readColors()
    const mo = new MutationObserver(() => {
      readColors()
      draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    let w = 0, h = 0, raf = 0, visible = true, last = performance.now()
    let rotY = 0.6, rotX = -0.35
    let drag: { x: number; y: number; ry: number; rx: number; moved: boolean } | null = null
    let pointer: { x: number; y: number } | null = null
    let hovered: Projected | null = null
    let projected: Projected[] = []

    const resize = () => {
      const r = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    function project() {
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX)
      const R = Math.min(w, h) * 0.4
      const cam = 2.8
      projected = nodes.map((n) => {
        const x1 = n.x * cy - n.z * sy
        const z1 = n.x * sy + n.z * cy
        const y2 = n.y * cx - z1 * sx
        const z2 = n.y * sx + z1 * cx
        const scale = cam / (cam + z2)
        return { sx: w / 2 + x1 * R * scale, sy: h / 2 + y2 * R * scale, depth: z2, scale, node: n }
      })
    }

    // Hình chữ nhật của các nhãn đã đặt trong khung hình này (để nhãn không đè nhau).
    let placed: { x: number; y: number; w: number; h: number }[] = []
    const fits = (r: { x: number; y: number; w: number; h: number }) =>
      r.x >= 4 && r.y >= 4 && r.x + r.w <= w - 4 && r.y + r.h <= h - 4 &&
      !placed.some((q) => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 3 && r.y + r.h + 3 > q.y)

    /** Nhãn dạng viên: nền card, viền mảnh. Trả về false nếu không còn chỗ (bị bỏ qua). */
    function pill(text: string, x: number, y: number, opts: { size: number; weight: number; color: string; alpha: number; force?: boolean }) {
      const c = ctx!
      c.font = `${opts.weight} ${opts.size}px ${font}`
      const tw = c.measureText(text).width
      const ph = opts.size + 8
      // Thử bên phải, bên trái, phía trên, phía dưới điểm.
      const tries = [
        { x: x + 9, y: y - ph / 2 },
        { x: x - 9 - tw - 14, y: y - ph / 2 },
        { x: x - (tw + 14) / 2, y: y - ph - 8 },
        { x: x - (tw + 14) / 2, y: y + 8 },
      ]
      let r = null
      for (const t of tries) {
        const cand = { x: t.x, y: t.y, w: tw + 14, h: ph }
        if (fits(cand)) { r = cand; break }
      }
      if (!r) {
        if (!opts.force) return false
        const t = tries[0]!
        r = { x: Math.max(4, Math.min(w - tw - 18, t.x)), y: Math.max(4, Math.min(h - ph - 4, t.y)), w: tw + 14, h: ph }
      }
      placed.push(r)
      c.globalAlpha = opts.alpha
      c.fillStyle = C.card
      c.strokeStyle = C.border
      c.lineWidth = 1
      c.beginPath()
      c.roundRect(r.x, r.y, r.w, r.h, ph / 2)
      c.fill()
      c.stroke()
      c.fillStyle = opts.color
      c.textBaseline = 'middle'
      c.fillText(text, r.x + 7, r.y + ph / 2 + 0.5)
      return true
    }

    function draw() {
      if (!w || !h) return
      const c = ctx!
      project()
      c.clearRect(0, 0, w, h)
      placed = []
      // Điểm đang trỏ: entry gần con trỏ nhất trong bán kính 18px.
      hovered = null
      if (pointer && !drag) {
        let best = 18 * 18
        for (const p of projected) {
          if (!p.node.entry) continue
          const d = (p.sx - pointer.x) ** 2 + (p.sy - pointer.y) ** 2
          if (d < best) { best = d; hovered = p }
        }
      }
      const hi = hovered?.node
      // Các điểm nối với điểm đang trỏ (để làm sáng, phần còn lại mờ đi).
      const linked = new Set<Node3>()
      if (hi) {
        linked.add(hi)
        for (const [a, b] of edges) {
          const na = nodes[a], nb = nodes[b]
          if (na === hi && nb) linked.add(nb)
          if (nb === hi && na) linked.add(na)
        }
      }
      const dim = (n: Node3) => (hi && !linked.has(n) ? 0.25 : 1)
      const R = Math.min(w, h) * 0.4

      // Quầng sáng ngọc rất nhẹ ở tâm thay cho khung dây.
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R * 1.15)
      g.addColorStop(0, C.accent)
      g.addColorStop(1, 'transparent')
      c.globalAlpha = 0.07
      c.fillStyle = g
      c.fillRect(0, 0, w, h)

      // Cạnh: đường cong nhẹ về phía tâm, mờ theo chiều sâu.
      c.lineWidth = 1
      for (const [a, b] of edges) {
        const pa = projected[a], pb = projected[b]
        if (!pa || !pb) continue
        const on = hi !== undefined && (pa.node === hi || pb.node === hi)
        const front = 1 - ((pa.depth + pb.depth) / 2 + 1) / 2
        c.globalAlpha = on ? 0.9 : (0.1 + 0.3 * front) * (hi ? 0.4 : 1)
        c.strokeStyle = on ? C.accent : C.muted
        const mx = (pa.sx + pb.sx) / 2, my = (pa.sy + pb.sy) / 2
        const qx = w / 2 + (mx - w / 2) * 0.82, qy = h / 2 + (my - h / 2) * 0.82
        c.beginPath()
        c.moveTo(pa.sx, pa.sy)
        c.quadraticCurveTo(qx, qy, pb.sx, pb.sy)
        c.stroke()
      }

      // Điểm: vẽ từ xa đến gần, có quầng sáng.
      const order = [...projected].sort((p, q) => q.depth - p.depth)
      for (const p of order) {
        const front = 1 - (p.depth + 1) / 2
        const k = dim(p.node)
        if (p.node.entry) {
          const on = p.node === hi
          const r = (on ? 5.5 : 2.6 + Math.min(p.node.weight, 4) * 0.35) * p.scale
          c.globalAlpha = (on ? 0.2 : 0.06 * front) * k
          c.fillStyle = on ? C.accent : C.ink
          c.beginPath()
          c.arc(p.sx, p.sy, r * (on ? 3 : 2.4), 0, Math.PI * 2)
          c.fill()
          c.globalAlpha = (on ? 1 : 0.3 + 0.7 * front) * k
          c.beginPath()
          c.arc(p.sx, p.sy, r, 0, Math.PI * 2)
          c.fill()
        } else {
          const r = (2.2 + Math.min(p.node.weight, 5) * 0.6) * p.scale
          c.globalAlpha = (hi && linked.has(p.node) ? 1 : 0.35 + 0.55 * front) * k
          c.fillStyle = C.card
          c.strokeStyle = C.accent
          c.lineWidth = 1.25
          c.beginPath()
          c.arc(p.sx, p.sy, r, 0, Math.PI * 2)
          c.fill()
          c.stroke()
        }
      }

      // Nhãn: tiêu đề của điểm đang trỏ trước (luôn hiện), rồi tag nối với nó,
      // rồi các tag phía trước theo độ quan trọng; nhãn nào không còn chỗ thì bỏ.
      if (hovered?.node.entry) {
        pill(hovered.node.entry.title, hovered.sx, hovered.sy, { size: 13, weight: 600, color: C.ink, alpha: 1, force: true })
      }
      if (w > 360) {
        const tags = projected
          .filter((p) => p.node.tag && (hi ? linked.has(p.node) : p.depth < 0.1))
          .sort((p, q) => q.node.weight - p.node.weight || p.depth - q.depth)
          .slice(0, hi ? 8 : 7)
        for (const p of tags) {
          const front = 1 - (p.depth + 1) / 2
          const on = !!hi
          pill(`#${p.node.tag}`, p.sx, p.sy, { size: 11, weight: 500, color: on ? C.accent : C.muted, alpha: on ? 1 : 0.45 + 0.5 * front })
        }
      }
      c.globalAlpha = 1
      canvas!.style.cursor = drag ? 'grabbing' : hovered ? 'pointer' : 'grab'
    }

    const loop = (t: number) => {
      const dt = Math.min(64, t - last)
      last = t
      if (!pausedRef.current && !drag && !hovered) rotY += dt * 0.00012
      draw()
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0
    }
    const start = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    }

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onDown = (e: PointerEvent) => {
      const p = local(e)
      drag = { ...p, ry: rotY, rx: rotX, moved: false }
      canvas.setPointerCapture(e.pointerId)
    }
    const onMove = (e: PointerEvent) => {
      const p = local(e)
      pointer = p
      if (drag) {
        if (Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y) > 4) drag.moved = true
        rotY = drag.ry + (p.x - drag.x) * 0.008
        rotX = Math.max(-1.2, Math.min(1.2, drag.rx + (p.y - drag.y) * 0.008))
      }
      draw()
      setHover(hovered?.node.entry ?? null)
      start()
    }
    const onUp = (e: PointerEvent) => {
      const wasClick = drag && !drag.moved
      drag = null
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
      pointer = local(e)
      draw()
      if (wasClick && hovered?.node.entry) router.push(hovered.node.entry.href as never)
    }
    const onLeave = () => {
      pointer = null
      drag = null
      draw()
      setHover(null)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    const io = new IntersectionObserver(([en]) => {
      visible = en?.isIntersecting ?? true
      if (visible) start()
    })
    io.observe(wrap)
    const onVis = () => start()
    document.addEventListener('visibilitychange', onVis)
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointerleave', onLeave)
    resize()
    start()
    return () => {
      cancelAnimationFrame(raf)
      mo.disconnect()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [entries, router])

  return (
    <figure className="grid min-w-0">
      <div ref={wrapRef} className="relative aspect-square w-full min-w-0 touch-none select-none sm:aspect-[5/4]">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {/* Tiêu đề điểm đang trỏ cho trình đọc màn hình (trên khung đã vẽ nhãn cạnh điểm). */}
        <p aria-live="polite" className="sr-only">
          {hover ? (
            <>
              <span className="text-muted-foreground">{hover.kind}: </span>
              {hover.title}
            </>
          ) : null}
        </p>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
        <span className="tabular">
          {entries.length} mục công khai, {tagCount} tag. Kéo để xoay, bấm một điểm để đọc.
        </span>
        <Button type="button" variant="outline" size="sm" onClick={() => setChoice(!paused)} aria-pressed={paused} className="h-8">
          {paused ? <PlayIcon aria-hidden="true" /> : <PauseIcon aria-hidden="true" />}
          {paused ? 'Xoay tiếp' : 'Dừng xoay'}
        </Button>
      </figcaption>
    </figure>
  )
}
