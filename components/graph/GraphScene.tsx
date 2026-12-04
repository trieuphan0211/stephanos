'use client'

import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, type RootState, type ThreeEvent } from '@react-three/fiber'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import { buildGraph, type GNode, type Graph, type GraphNodeInput } from './build'

// Cảnh 3D của đồ thị tri thức (react-three-fiber). Chỉ chạy ở client (vỏ nạp bằng next/dynamic, ssr: false).
// - Màu đọc từ token CSS lúc chạy và đọc lại khi đổi sáng/tối; không viết màu cứng.
// - Sương mù cùng màu nền card tạo chiều sâu: điểm ở xa mờ dần vào nền.
// - Nhãn tag là phần tử HTML phủ trên canvas, đặt từ gần ra xa; nhãn nào chạm nhãn đã đặt thì ẩn.
// - Màn hình cảm ứng: không bật kéo xoay (để cuộn trang được), chỉ tự xoay và chạm để mở bài.

// ── Theo dõi theme và kiểu con trỏ ─────────────────────────────────────────
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const getTheme = () => document.documentElement.className
const COARSE = '(pointer: coarse)'
function subscribeCoarse(cb: () => void) {
  const mq = window.matchMedia(COARSE)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const getCoarse = () => window.matchMedia(COARSE).matches

// ── Màu từ token ───────────────────────────────────────────────────────────
/** node: màu điểm bài viết (tối: mực sáng; sáng: xám xanh, tránh khối đen nặng). */
type Palette = { ink: THREE.Color; muted: THREE.Color; brand: THREE.Color; card: THREE.Color; node: THREE.Color }

/** Đổi một màu CSS bất kỳ (kể cả oklch) sang THREE.Color bằng cách vẽ 1 điểm ảnh. */
function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement)
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const g = probe.getContext('2d', { willReadFrequently: true })
  const toColor = (name: string) => {
    const c = new THREE.Color()
    if (!g) return c
    g.clearRect(0, 0, 1, 1)
    g.fillStyle = css.getPropertyValue(name).trim()
    g.fillRect(0, 0, 1, 1)
    const [r = 0, gg = 0, b = 0] = g.getImageData(0, 0, 1, 1).data
    return c.setRGB(r / 255, gg / 255, b / 255, THREE.SRGBColorSpace)
  }
  const dark = document.documentElement.classList.contains('dark')
  return { ink: toColor('--foreground'), muted: toColor('--muted-foreground'), brand: toColor('--brand'), card: toColor('--card'), node: toColor(dark ? '--foreground' : '--muted-foreground') }
}

/** Kết cấu quầng sáng: mặt nạ alpha tròn, mờ dần ra rìa (màu do material tô). */
let glowTex: THREE.DataTexture | null = null
function glowTexture() {
  if (glowTex) return glowTex
  const n = 64
  const data = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(x - (n - 1) / 2, y - (n - 1) / 2) / (n / 2)
      const i = (y * n + x) * 4
      data[i] = data[i + 1] = data[i + 2] = 255
      data[i + 3] = Math.round(Math.max(0, 1 - d) ** 2.2 * 255)
    }
  }
  glowTex = new THREE.DataTexture(data, n, n)
  glowTex.needsUpdate = true
  return glowTex
}

/** Số giả ngẫu nhiên có hạt giống (bụi sao giống nhau mỗi lần vẽ). */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const nodeRadius = (n: GNode) => (n.tag ? 0.02 + Math.min(n.weight, 5) * 0.006 : 0.028 + Math.min(n.weight, 4) * 0.005)

// ── Các phần của cảnh ──────────────────────────────────────────────────────
function NodeMesh({
  node,
  pal,
  on,
  dim,
  onOver,
  onOut,
  onPick,
}: {
  node: GNode
  pal: Palette
  on: boolean
  dim: boolean
  onOver?: () => void
  onOut?: () => void
  onPick?: () => void
}) {
  const isTag = !!node.tag
  const r = nodeRadius(node)
  const lit = isTag || on
  return (
    <group position={node.pos}>
      <mesh scale={on ? 1.6 : 1}>
        <sphereGeometry args={[r, 28, 20]} />
        <meshStandardMaterial
          color={lit ? pal.brand : pal.node}
          emissive={lit ? pal.brand : pal.node}
          emissiveIntensity={on ? 0.9 : isTag ? 0.45 : 0.18}
          roughness={0.35}
          metalness={0.05}
          transparent
          opacity={dim ? 0.22 : 1}
        />
      </mesh>
      <sprite scale={r * (on ? 16 : isTag ? 9 : 7)}>
        <spriteMaterial map={glowTexture()} color={lit ? pal.brand : pal.node} transparent depthWrite={false} opacity={dim ? 0.04 : on ? 0.6 : isTag ? 0.3 : 0.14} />
      </sprite>
      {node.entry && (
        // Vùng bấm rộng hơn điểm nhìn thấy (vô hình).
        <mesh
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation()
            onOver?.()
          }}
          onPointerOut={() => onOut?.()}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            if (e.delta <= 4) onPick?.()
          }}
        >
          <sphereGeometry args={[0.09, 12, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  )
}

/** Cạnh cong nhẹ về phía tâm; cạnh của điểm đang trỏ vẽ riêng bằng màu ngọc. */
function Edges({ graph, hovered, pal }: { graph: Graph; hovered: number | null; pal: Palette }) {
  const { base, hi } = useMemo(() => {
    const all: number[] = []
    const lit: number[] = []
    const A = new THREE.Vector3(), B = new THREE.Vector3(), M = new THREE.Vector3()
    for (const [a, b] of graph.edges) {
      const na = graph.nodes[a], nb = graph.nodes[b]
      if (!na || !nb) continue
      A.set(...na.pos)
      B.set(...nb.pos)
      M.copy(A).add(B).multiplyScalar(0.5 * 0.78)
      const pts = new THREE.QuadraticBezierCurve3(A, M, B).getPoints(14)
      const target = hovered !== null && (a === hovered || b === hovered) ? lit : all
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i]!, q = pts[i + 1]!
        target.push(p.x, p.y, p.z, q.x, q.y, q.z)
      }
    }
    const geo = (arr: number[]) => new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
    return { base: geo(all), hi: geo(lit) }
  }, [graph, hovered])
  useEffect(
    () => () => {
      base.dispose()
      hi.dispose()
    },
    [base, hi],
  )
  return (
    <>
      <lineSegments geometry={base}>
        <lineBasicMaterial color={pal.muted} transparent opacity={hovered !== null ? 0.12 : 0.34} depthWrite={false} />
      </lineSegments>
      <lineSegments geometry={hi}>
        <lineBasicMaterial color={pal.brand} transparent opacity={0.95} depthWrite={false} />
      </lineSegments>
    </>
  )
}

/** Bụi sao thưa quanh đồ thị: cho cảm giác không gian khi xoay. */
function Dust({ pal }: { pal: Palette }) {
  const geo = useMemo(() => {
    const rnd = seeded(7)
    const arr: number[] = []
    for (let i = 0; i < 260; i++) {
      const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = 1.35 + rnd() * 1.3
      const s = Math.sqrt(1 - u * u)
      arr.push(Math.cos(t) * s * r, u * r, Math.sin(t) * s * r)
    }
    return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
  }, [])
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <points geometry={geo}>
      <pointsMaterial map={glowTexture()} color={pal.muted} size={0.03} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  )
}

/** Gọi một hàm mỗi khung hình (hàm khai báo ở GraphScene, nơi giữ các ref). */
function FrameHook({ cb }: { cb: (state: RootState, dt: number) => void }) {
  useFrame(cb)
  return null
}

export default function GraphScene({
  entries,
  paused,
  onHover,
}: {
  entries: GraphNodeInput[]
  paused: boolean
  onHover: (e: GraphNodeInput | null) => void
}) {
  const router = useRouter()
  const wrapRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<THREE.Group>(null)
  const labelsRef = useRef(new Map<number, HTMLSpanElement>())
  const titleRef = useRef<HTMLSpanElement>(null)
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => '')
  const coarse = useSyncExternalStore(subscribeCoarse, getCoarse, () => false)
  // eslint-disable-next-line react-hooks/exhaustive-deps -- đọc lại token mỗi khi đổi theme
  const pal = useMemo(() => readPalette(), [theme])
  const graph = useMemo(() => buildGraph(entries), [entries])
  const [hovered, setHovered] = useState<number | null>(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => setVisible(en?.isIntersecting ?? true))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const linked = useMemo(() => {
    const s = new Set<number>()
    if (hovered === null) return s
    s.add(hovered)
    for (const [a, b] of graph.edges) {
      if (a === hovered) s.add(b)
      if (b === hovered) s.add(a)
    }
    return s
  }, [graph, hovered])

  const hover = (i: number | null) => {
    setHovered(i)
    onHover(i === null ? null : (graph.nodes[i]?.entry ?? null))
    if (wrapRef.current) wrapRef.current.style.cursor = i === null ? '' : 'pointer'
  }

  const spinning = !paused && hovered === null
  const v = useMemo(() => new THREE.Vector3(), [])

  /** Mỗi khung hình: tự xoay nhóm, rồi chiếu tag/điểm đang trỏ ra màn hình và đặt nhãn HTML không đè nhau. */
  const onFrame = ({ camera, size }: RootState, dt: number) => {
    if (spinning && groupRef.current) groupRef.current.rotation.y += Math.min(dt, 0.064) * 0.22

  const g = groupRef.current
  if (!g) return
  const W = size.width, H = size.height
  const placed: { x: number; y: number; w: number; h: number }[] = []
  const fits = (r: { x: number; y: number; w: number; h: number }) =>
    r.x >= 4 && r.y >= 4 && r.x + r.w <= W - 4 && r.y + r.h <= H - 4 &&
    !placed.some((q) => r.x < q.x + q.w + 4 && r.x + r.w + 4 > q.x && r.y < q.y + q.h + 3 && r.y + r.h + 3 > q.y)
  const screen = (i: number) => {
    const n = graph.nodes[i]
    if (!n) return null
    v.set(...n.pos).applyMatrix4(g.matrixWorld)
    const dist = camera.position.distanceTo(v)
    v.project(camera)
    return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, front: dist < camera.position.length() + 0.15, dist }
  }
  // Đọc kích thước trước (một lần tính layout), ghi vị trí sau.
  const sizes = new Map<HTMLElement, { w: number; h: number }>()
  const measure = (el: HTMLElement) => sizes.get(el) ?? (sizes.set(el, { w: el.offsetWidth, h: el.offsetHeight }), sizes.get(el)!)
  const t = titleRef.current
  if (t) measure(t)
  labelsRef.current.forEach((el) => measure(el))

  const place = (el: HTMLElement, x: number, y: number, force: boolean) => {
    const { w, h } = measure(el)
    const tries = [
      { x: x + 10, y: y - h / 2 },
      { x: x - 10 - w, y: y - h / 2 },
      { x: x - w / 2, y: y - h - 10 },
      { x: x - w / 2, y: y + 10 },
    ]
    let r = tries.map((p) => ({ ...p, w, h })).find(fits)
    if (!r && force) r = { x: Math.max(4, Math.min(W - w - 4, x + 10)), y: Math.max(4, Math.min(H - h - 4, y - h / 2)), w, h }
    if (!r) {
      el.style.opacity = '0'
      return
    }
    placed.push(r)
    el.style.transform = `translate3d(${Math.round(r.x)}px, ${Math.round(r.y)}px, 0)`
    el.style.opacity = '1'
  }

  if (t) {
    const s = hovered !== null ? screen(hovered) : null
    if (s) place(t, s.x, s.y, true)
    else t.style.opacity = '0'
  }
  const cands: { i: number; el: HTMLSpanElement; x: number; y: number; dist: number }[] = []
  labelsRef.current.forEach((el, i) => {
    const s = screen(i)
    const want = s && (hovered !== null ? linked.has(i) : s.front)
    if (!s || !want) {
      el.style.opacity = '0'
      return
    }
    cands.push({ i, el, x: s.x, y: s.y, dist: s.dist })
  })
  cands.sort((a, b) => (graph.nodes[b.i]?.weight ?? 0) - (graph.nodes[a.i]?.weight ?? 0) || a.dist - b.dist)
  cands.forEach((c, n) => {
    if (n >= (hovered !== null ? 8 : 7) || W < 360) c.el.style.opacity = '0'
    else place(c.el, c.x, c.y, false)
  })
  }
  const tagIdx = graph.nodes.flatMap((n, i) => (n.tag ? [i] : []))

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.25, 3.05], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={!visible ? 'never' : spinning ? 'always' : 'demand'}
        onPointerMissed={() => hover(null)}
        fallback={<p className="grid h-full place-items-center p-6 text-sm text-muted-foreground">This browser does not support WebGL, so the 3D graph cannot be drawn.</p>}
        aria-hidden="true"
      >
        <fog attach="fog" args={[pal.card, 2.3, 4.3]} />
        <ambientLight intensity={0.75} />
        <pointLight position={[2.5, 2.5, 3.5]} intensity={22} />
        <pointLight position={[-3, -2, -1.5]} intensity={10} color={pal.brand} />
        <group ref={groupRef}>
          <Edges graph={graph} hovered={hovered} pal={pal} />
          {graph.nodes.map((n, i) => (
            <NodeMesh
              key={i}
              node={n}
              pal={pal}
              on={i === hovered}
              dim={hovered !== null && !linked.has(i)}
              onOver={n.entry ? () => hover(i) : undefined}
              onOut={n.entry ? () => hover(null) : undefined}
              onPick={n.entry ? () => router.push(n.entry!.href as never) : undefined}
            />
          ))}
          <Dust pal={pal} />
        </group>
        {!coarse && <OrbitControls enableZoom={false} enablePan={false} enableDamping rotateSpeed={0.5} />}
        <FrameHook cb={onFrame} />
      </Canvas>

      {/* Nhãn HTML phủ trên canvas; vị trí và ẩn/hiện do onFrame đặt mỗi khung hình. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {tagIdx.map((i) => (
          <span
            key={i}
            ref={(el) => {
              if (el) labelsRef.current.set(i, el)
              else labelsRef.current.delete(i)
            }}
            data-on={linked.has(i) || undefined}
            className="absolute top-0 left-0 rounded-full border border-border bg-card/90 px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground opacity-0 backdrop-blur-sm transition-opacity duration-150 data-on:border-brand/40 data-on:text-brand"
          >
            #{graph.nodes[i]?.tag}
          </span>
        ))}
        <span
          ref={titleRef}
          className="absolute top-0 left-0 max-w-[70%] truncate rounded-full border border-border bg-card/95 px-3 py-1 text-[13px] font-semibold text-foreground opacity-0 shadow-lg shadow-umbra/20 backdrop-blur-sm transition-opacity duration-150"
        >
          {hovered !== null ? graph.nodes[hovered]?.entry?.title : ''}
        </span>
      </div>
    </div>
  )
}
