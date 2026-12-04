'use client'

import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import * as THREE from 'three'
import type { GalleryPhoto } from './PhotoGallery'

// Cảnh 3D của /photos (react-three-fiber), chỉ chạy ở client.
// Một vòng ảnh lớn, một hàng, quay mặt ra ngoài. Ảnh đứng chính diện là ảnh "đang xem": sáng hẳn;
// ảnh hai bên tối dần, ảnh phía sau mờ hẳn (không có mặt lưng tối lộ ra).
// Chuyển động:
// - Kéo / vuốt ngang để quay, thả tay thì vòng trôi theo đà rồi hít vào ảnh gần nhất.
// - Không ai chạm: vòng tự trôi rất chậm (tắt khi bấm Pause hoặc máy bật giảm chuyển động).
// - Bấm ảnh bên cạnh: vòng quay ảnh đó ra giữa. Bấm ảnh ở giữa: mở ảnh lớn.
// Không nhấp nhô, không phóng to khi trỏ, không bụi sao: chỉ có vòng quay.

const FOV = 32
/** Chiều cao ảnh (đơn vị cảnh); chiều rộng theo tỉ lệ ảnh, kẹp trong [MIN_W, MAX_W]. */
const H = 1.2
const MIN_W = 0.8
const MAX_W = 1.8
const CORNER = 0.035
/** Phần chiều cao khung mà ảnh chính diện chiếm. */
const FRONT_SHARE = 0.5
const DRIFT = 0.035 // rad/giây
const IDLE_MS = 3500

// ── Màu ô trống (ảnh chưa tải) đọc từ token, đọc lại khi đổi sáng/tối ─────
function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const getTheme = () => document.documentElement.className
function tokenColor(name: string) {
  const c = new THREE.Color()
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const g = probe.getContext('2d', { willReadFrequently: true })
  if (!g) return c
  g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  g.fillRect(0, 0, 1, 1)
  const [r = 0, gg = 0, b = 0] = g.getImageData(0, 0, 1, 1).data
  return c.setRGB(r / 255, gg / 255, b / 255, THREE.SRGBColorSpace)
}

// ── Hình chữ nhật bo góc, UV trải đều 0..1 để dán ảnh ─────────────────────
function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r)
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h)
  s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r)
  s.quadraticCurveTo(x, y, x + r, y)
  const g = new THREE.ShapeGeometry(s, 6)
  const pos = g.attributes.position!
  const uv = new Float32Array(pos.count * 2)
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - x) / w
    uv[i * 2 + 1] = (pos.getY(i) - y) / h
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return g
}

/** Góc về khoảng (-π, π]. */
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)))
  return t * t * (3 - 2 * t)
}

// ── Một ảnh: chỉ tải texture và dựng hình; độ sáng / độ mờ do vòng lặp chung đặt ──
function Photo({
  photo,
  angle,
  radius,
  empty,
  meshRef,
  onPick,
  onHover,
}: {
  photo: GalleryPhoto
  angle: number
  radius: number
  empty: THREE.Color
  meshRef: (m: THREE.Mesh | null) => void
  onPick: () => void
  onHover: (on: boolean) => void
}) {
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  const [aspect, setAspect] = useState(3 / 2)

  useEffect(() => {
    let alive = true
    let loaded: THREE.Texture | null = null
    const loader = new THREE.TextureLoader()
    loader.setCrossOrigin('anonymous')
    loader.load(
      photo.thumb,
      (t) => {
        if (!alive) return t.dispose()
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = 8
        const img = t.image as { width: number; height: number }
        if (img.width > 0 && img.height > 0) setAspect(img.width / img.height)
        loaded = t
        setTex(t)
      },
      undefined,
      () => {}, // Ảnh lỗi hoặc bị chặn CORS: để ô trống.
    )
    return () => {
      alive = false
      loaded?.dispose()
    }
  }, [photo.thumb])

  const w = Math.min(MAX_W, Math.max(MIN_W, H * aspect))
  const geo = useMemo(() => roundedRect(w, H, CORNER), [w])
  useEffect(() => () => geo.dispose(), [geo])

  return (
    <mesh
      ref={meshRef}
      geometry={geo}
      position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]}
      rotation={[0, angle, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        if (e.delta <= 6) onPick()
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        onHover(true)
      }}
      onPointerOut={() => onHover(false)}
    >
      {/* key: material MỚI khi có ảnh (gắn map vào material cũ thì three.js không biên dịch lại shader). */}
      {tex ? (
        <meshBasicMaterial key="photo" map={tex} transparent toneMapped={false} />
      ) : (
        <meshBasicMaterial key="empty" color={empty} transparent toneMapped={false} />
      )}
    </mesh>
  )
}

/** Máy quay: đủ xa để ảnh chính diện chiếm FRONT_SHARE chiều cao (màn hẹp: lùi thêm cho vừa ngang). */
function Rig({ radius }: { radius: number }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const halfTan = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    let d = H / (FRONT_SHARE * 2 * halfTan)
    // Màn hẹp: lùi thêm để ảnh chính diện không tràn ngang.
    const aspect = size.width / Math.max(1, size.height)
    d = Math.max(d, MAX_W / (0.86 * 2 * halfTan * aspect))
    camera.position.set(0, 0.12, radius + d)
    camera.lookAt(0, 0, radius)
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, radius, invalidate])
  return null
}

type Motion = { rot: number; vel: number; target: number | null; pressed: boolean; dragging: boolean; downX: number; lastX: number; lastT: number; lastTouch: number; current: number; hover: number }

export type SceneRequest = { index: number; seq: number }

export default function PhotoScene({
  photos,
  request,
  drift,
  reduced,
  onCurrent,
  onOpen,
}: {
  photos: GalleryPhoto[]
  /** Yêu cầu quay ảnh `index` ra giữa (seq tăng mỗi lần yêu cầu). */
  request: SceneRequest
  /** Cho vòng tự trôi chậm khi không ai chạm. */
  drift: boolean
  reduced: boolean
  /** Ảnh đang đứng chính diện đổi. */
  onCurrent: (i: number) => void
  /** Bấm vào ảnh chính diện. */
  onOpen: (i: number) => void
}) {
  const n = photos.length
  const step = (Math.PI * 2) / n
  // Bán kính để hai ảnh rộng nhất kề nhau còn khe hở.
  const radius = Math.max(2.4, (MAX_W * 1.12) / (2 * Math.sin(Math.min(step, Math.PI / 2) / 2)))
  const angles = useMemo(() => photos.map((_, i) => i * step), [photos, step])
  const theme = useSyncExternalStore(subscribeTheme, getTheme, () => '')
  // eslint-disable-next-line react-hooks/exhaustive-deps -- đọc lại token mỗi khi đổi theme
  const empty = useMemo(() => tokenColor('--secondary'), [theme])

  const wrapRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<THREE.Group>(null)
  const meshes = useRef<(THREE.Mesh | null)[]>([])
  const motion = useRef<Motion>({ rot: 0, vel: 0, target: null, pressed: false, dragging: false, downX: 0, lastX: 0, lastT: 0, lastTouch: 0, current: 0, hover: -1 })
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    // Mốc "lần chạm cuối" = lúc cảnh xuất hiện: vòng đứng yên một lúc rồi mới tự trôi.
    motion.current.lastTouch = performance.now()
    const el = wrapRef.current
    if (!el) return
    const io = new IntersectionObserver(([en]) => setVisible(en?.isIntersecting ?? true))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /** Góc quay để ảnh i đứng chính diện, chọn vòng gần góc hiện tại nhất. */
  const angleFor = (i: number) => {
    const m = motion.current
    return m.rot + wrap(-i * step - m.rot)
  }

  // Yêu cầu từ ngoài (nút trước/sau, dải ảnh nhỏ, phím, #slug).
  useEffect(() => {
    const m = motion.current
    m.target = angleFor(request.index)
    m.lastTouch = performance.now()
    if (reduced) {
      m.rot = m.target
      m.target = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ chạy khi có yêu cầu mới
  }, [request.seq])

  // ── Kéo / vuốt ─────────────────────────────────────────────────────────
  const rotPerPx = () => (step * 1.1) / Math.max(240, (wrapRef.current?.clientWidth ?? 800) * 0.35)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return
    // Chưa bắt con trỏ ngay: bắt sớm thì cú bấm không tới được ảnh. Chỉ thành "kéo" khi đã dịch quá 5px.
    const m = motion.current
    m.pressed = true
    m.downX = m.lastX = e.clientX
    m.lastT = performance.now()
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const m = motion.current
    if (!m.pressed) return
    if (!m.dragging) {
      if (Math.abs(e.clientX - m.downX) < 5) return
      m.dragging = true
      m.target = null
      m.vel = 0
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const now = performance.now()
    const d = (e.clientX - m.lastX) * rotPerPx()
    m.rot += d
    m.vel = THREE.MathUtils.lerp(m.vel, d / (Math.max(1, now - m.lastT) / 1000), 0.4)
    m.lastX = e.clientX
    m.lastT = now
    m.lastTouch = now
  }
  const onPointerUp = () => {
    const m = motion.current
    m.pressed = false
    if (!m.dragging) return
    m.dragging = false
    // Đà: trôi thêm một quãng theo vận tốc lúc thả, rồi hít vào ảnh gần nhất.
    const projected = m.rot + (reduced ? 0 : m.vel * 0.32)
    m.target = Math.round(projected / step) * step
    m.vel = 0
    m.lastTouch = performance.now()
  }

  const setHover = (i: number) => {
    motion.current.hover = i
    if (wrapRef.current) wrapRef.current.style.cursor = i >= 0 ? 'pointer' : ''
  }

  /** Mỗi khung hình: góc quay, ảnh chính diện, độ sáng và độ mờ từng ảnh. */
  const onFrame = (_: unknown, delta: number) => {
    const m = motion.current
    const g = ringRef.current
    if (!g) return
    const count = angles.length
    const dt = Math.min(delta, 0.05)
    if (!m.dragging) {
      if (m.target !== null) {
        // Lò xo tắt dần (không vượt quá đích): tới nơi trong khoảng 0,6 giây.
        const k = reduced ? 1 : 1 - Math.exp(-dt * 7.5)
        m.rot += (m.target - m.rot) * k
        if (Math.abs(m.target - m.rot) < 1e-4) {
          m.rot = m.target
          m.target = null
        }
      } else if (drift && !reduced && performance.now() - m.lastTouch > IDLE_MS) {
        m.rot -= DRIFT * dt
      }
    }
    g.rotation.y = m.rot

    const cur = (((Math.round(-m.rot / step) % count) + count) % count) | 0
    if (cur !== m.current) {
      m.current = cur
      onCurrent(cur)
    }

    for (let i = 0; i < count; i++) {
      const mesh = meshes.current[i]
      if (!mesh) continue
      const facing = Math.cos(wrap(angles[i]! + m.rot)) // 1 = chính diện
      const mat = mesh.material as THREE.MeshBasicMaterial
      // Chính diện sáng hẳn; hai bên tối dần về 0,2; quá khoảng 100° thì mờ hẳn.
      const light = 0.2 + 0.8 * smooth(0.55, 0.985, facing) + (m.hover === i && i !== m.current ? 0.12 : 0)
      // Ô trống (chưa có ảnh) giữ màu token; chỉ ảnh thật mới đổi độ sáng.
      if (mat.map) mat.color.setScalar(Math.min(1, light))
      mat.opacity = smooth(-0.2, 0.35, facing)
      mesh.visible = mat.opacity > 0.01
    }
  }

  return (
    <div
      ref={wrapRef}
      className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.12, radius + 4], fov: FOV }}
        gl={{ antialias: true, alpha: true }}
        frameloop={visible ? 'always' : 'never'}
        fallback={<p className="grid h-full place-items-center p-6 text-sm text-muted-foreground">This browser cannot draw the 3D ring. Use the buttons and the photo strip instead.</p>}
        aria-hidden="true"
      >
        <Rig radius={radius} />
        <group ref={ringRef}>
          {photos.map((p, i) => (
            <Photo
              key={p.slug}
              photo={p}
              angle={angles[i]!}
              radius={radius}
              empty={empty}
              meshRef={(m) => {
                meshes.current[i] = m
              }}
              onHover={(on) => setHover(on ? i : -1)}
              onPick={() => {
                const m = motion.current
                if (i === m.current && m.target === null) onOpen(i)
                else {
                  m.target = angleFor(i)
                  m.lastTouch = performance.now()
                }
              }}
            />
          ))}
        </group>
        <FrameHook cb={onFrame} />
      </Canvas>
    </div>
  )
}

/** Gọi một hàm mỗi khung hình (hàm khai báo ở PhotoScene, nơi giữ các ref). */
function FrameHook({ cb }: { cb: (state: unknown, delta: number) => void }) {
  useFrame(cb)
  return null
}
