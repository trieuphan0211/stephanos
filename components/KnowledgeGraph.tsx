'use client'

import { useRouter } from 'next/navigation'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

export type GraphNodeInput = { href: string; title: string; kind: string; tags: string[] }

type Node3 = { x: number; y: number; z: number; entry?: GraphNodeInput; tag?: string }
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
    return { x, y, z, entry: e }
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
    const ti = nodes.push({ x: (x / len) * r, y: (y / len) * r, z: (z / len) * r, tag }) - 1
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
    const C = { ink: '', muted: '', rule: '', accent: '' }
    let font = ''
    const readColors = () => {
      const css = getComputedStyle(wrap)
      const color = (name: string) => css.getPropertyValue(name).trim()
      C.ink = color('--foreground')
      C.muted = color('--muted-foreground')
      C.rule = color('--border-strong')
      C.accent = color('--brand')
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

    function draw() {
      if (!w || !h) return
      project()
      ctx!.clearRect(0, 0, w, h)
      // Điểm đang trỏ: entry gần con trỏ nhất trong bán kính 16px (ưu tiên điểm phía trước).
      hovered = null
      if (pointer && !drag) {
        let best = 16 * 16
        for (const p of projected) {
          if (!p.node.entry) continue
          const d = (p.sx - pointer.x) ** 2 + (p.sy - pointer.y) ** 2
          if (d < best) { best = d; hovered = p }
        }
      }
      const hi = hovered?.node
      // Khung cầu mờ: xích đạo và hai kinh tuyến, cho thấy chiều sâu khi xoay.
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX)
      const R = Math.min(w, h) * 0.4
      ctx!.strokeStyle = C.rule
      ctx!.lineWidth = 1
      for (const ring of [0, 1, 2]) {
        ctx!.beginPath()
        for (let k = 0; k <= 72; k++) {
          const a = (k / 72) * Math.PI * 2
          const px = ring === 2 ? 0 : Math.cos(a), py = ring === 0 ? 0 : Math.sin(a), pz = ring === 1 ? 0 : ring === 0 ? Math.sin(a) : Math.cos(a)
          const x1 = px * cy - pz * sy
          const z1 = px * sy + pz * cy
          const y2 = py * cx - z1 * sx
          const z2 = py * sx + z1 * cx
          const sc = 2.8 / (2.8 + z2)
          const X = w / 2 + x1 * R * sc, Y = h / 2 + y2 * R * sc
          if (k === 0) ctx!.moveTo(X, Y)
          else ctx!.lineTo(X, Y)
        }
        ctx!.globalAlpha = 0.28
        ctx!.stroke()
      }
      // Cạnh: mờ dần theo chiều sâu; cạnh của điểm đang trỏ sáng màu xanh ngọc.
      ctx!.lineWidth = 1
      for (const [a, b] of edges) {
        const pa = projected[a], pb = projected[b]
        if (!pa || !pb) continue
        const on = hi !== undefined && (pa.node === hi || pb.node === hi)
        ctx!.globalAlpha = on ? 0.95 : 0.16 + 0.34 * (1 - (pa.depth + 1) / 2)
        ctx!.strokeStyle = on ? C.accent : C.rule
        ctx!.beginPath()
        ctx!.moveTo(pa.sx, pa.sy)
        ctx!.lineTo(pb.sx, pb.sy)
        ctx!.stroke()
      }
      // Điểm: vẽ từ xa đến gần.
      const order = [...projected].sort((p, q) => q.depth - p.depth)
      ctx!.textBaseline = 'middle'
      for (const p of order) {
        const front = 1 - (p.depth + 1) / 2
        if (p.node.entry) {
          const on = p.node === hi
          ctx!.globalAlpha = on ? 1 : 0.35 + 0.65 * front
          ctx!.fillStyle = on ? C.accent : C.ink
          ctx!.beginPath()
          ctx!.arc(p.sx, p.sy, (on ? 5 : 3) * p.scale, 0, Math.PI * 2)
          ctx!.fill()
        } else {
          ctx!.globalAlpha = 0.25 + 0.6 * front
          ctx!.strokeStyle = C.muted
          ctx!.beginPath()
          ctx!.arc(p.sx, p.sy, 2.5 * p.scale, 0, Math.PI * 2)
          ctx!.stroke()
          // Nhãn tag chỉ hiện ở nửa phía trước, nhỏ và mờ.
          if (p.depth < -0.15 && w > 360) {
            ctx!.globalAlpha = 0.5 * front + 0.2
            ctx!.fillStyle = C.muted
            ctx!.font = `500 12px ${font}`
            ctx!.fillText(`#${p.node.tag}`, p.sx + 7, p.sy)
          }
        }
      }
      ctx!.globalAlpha = 1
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
        {/* Tiêu đề của điểm đang trỏ, góc dưới bên trái khung. */}
        <p aria-live="polite" className="pointer-events-none absolute inset-x-4 bottom-3 min-h-[1.6em] truncate text-sm text-foreground">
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
