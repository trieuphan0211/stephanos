// Kiểm tra KHÔNG lộ nội dung private trong bản production. Chạy: npm run check:private
// (yêu cầu đã `npm run build`). Script tự chạy `next start` trên cổng riêng, rồi với tư cách KHÁCH:
//  1. Gọi trực tiếp URL của mọi entry private/nháp và collection luôn private → phải 404.
//  2. Crawl mọi trang công khai (HTML + payload RSC) → không được chứa tiêu đề hay đường dẫn private.
// GĐ7: thêm /roadmap, /life (lưới thói quen chỉ owner), /year/[năm].
//  3. GĐ8: sitemap.xml, rss.xml, robots.txt, /api/search (tìm bằng chính tiêu đề entry ẩn), ảnh OG của entry,
//     và /api/files/<id> của file private khi chưa đăng nhập → phải 404.
//  4. Sổ tay riêng /me: khách luôn bị chuyển sang /login, không nhận nội dung.
import { spawn } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'

try {
  process.loadEnvFile('.env.local')
} catch {}

const { db, closeDb } = await import('../db')
const { entries, files, hiddenPages } = await import('../db/schema')
const { eq } = await import('drizzle-orm')
const { COLLECTION_NAMES } = await import('../lib/schemas/collections')
const { isCollectionPublic, isEntryPublic } = await import('../lib/visibility-core')
const { hasDetail } = await import('../lib/entry-href')
const { publicSections } = await import('../lib/sections')

const PORT = Number(process.env.CHECK_PORT ?? 3199)
const BASE = `http://localhost:${PORT}`

const rows = await db
  .select({
    c: entries.collection,
    slug: entries.slug,
    title: entries.title,
    private: entries.private,
    draft: entries.draft,
    tags: entries.tags,
    date: entries.date,
  })
  .from(entries)
const privateFiles = await db.select({ id: files.id }).from(files).where(eq(files.bucket, 'private'))
// Trang bị ẩn ở /admin/pages: mục của nó tính là ẩn, đường dẫn trang phải 404.
const hiddenPageList = (await db.select({ page: hiddenPages.page }).from(hiddenPages)).map((r) => r.page)
await closeDb()

type Row = (typeof rows)[number] & { collection: (typeof COLLECTION_NAMES)[number] }
const all = rows.map((r) => ({ ...r, collection: r.c as Row['collection'] }))
const reaches = (r: Row) => isEntryPublic(r) && !hiddenPageList.includes(r.collection)
const hidden = all.filter((r) => !reaches(r))
const visible = all.filter((r) => reaches(r))

// Chuỗi cấm: đường dẫn /collection/slug và tiêu đề (bản thường + bản escape HTML/JSON) của entry ẩn.
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const forbidden = new Map<string, string>()
// Tiêu đề quá ngắn (một từ, < 12 ký tự, vd "arXiv") dễ trùng chữ hợp lệ trên trang → chỉ CẢNH BÁO.
// Rò rỉ thật vẫn bị bắt qua đường dẫn /collection/slug (luôn là lỗi).
const weak = new Map<string, string>()
for (const r of hidden) {
  const label = `${r.collection}/${r.slug}${r.draft ? ' (nháp)' : ''}`
  forbidden.set(`/${r.collection}/${r.slug}`, label)
  const distinctive = r.title.trim().includes(' ') || r.title.length >= 12
  for (const t of new Set([r.title, escapeHtml(r.title), JSON.stringify(r.title).slice(1, -1)])) {
    ;(distinctive ? forbidden : weak).set(t, label)
  }
}

// Tự kiểm: CHECK_SELFTEST=1 coi một tiêu đề CÔNG KHAI là bị cấm → script PHẢI báo lỗi.
if (process.env.CHECK_SELFTEST && visible[0]) forbidden.set(visible[0].title, 'SELFTEST')

// Tag chỉ xuất hiện trên entry ẩn cũng là thông tin private.
const publicTags = new Set(visible.flatMap((r) => r.tags))
const hiddenOnlyTags = [...new Set(hidden.flatMap((r) => r.tags))].filter((t) => !publicTags.has(t))

// Năm có trang /year: entry công khai có ngày, trừ papers (xem lib/public.ts).
const years = [...new Set(visible.filter((r) => r.date && r.collection !== 'papers').map((r) => r.date!.slice(0, 4)))]

const publicPages = [
  '/',
  '/search?q=attention',
  ...(publicSections().includes('work') ? ['/roadmap'] : []),
  ...(publicSections().includes('life') ? ['/life'] : []),
  ...years.map((y) => `/year/${y}`),
  '/about',
  '/login',
  '/tags',
  ...COLLECTION_NAMES.filter(isCollectionPublic).map((c) => `/${c}`),
  ...visible.filter((r) => hasDetail(r.collection)).map((r) => `/${r.collection}/${r.slug}`),
  ...[...publicTags].map((t) => `/tags/${encodeURIComponent(t)}`),
]
const mustBe404 = [
  '/khong-ton-tai',
  ...privateFiles.map((f) => `/api/files/${f.id}`),
  // Ảnh OG của entry ẩn: proxy chặn theo entry, hậu tố băm nào cũng 404.
  ...hidden.slice(0, 20).map((r) => `/${r.collection}/${r.slug}/opengraph-image-x`),
  '/year/1900',
  '/year/abc',
  ...(publicSections().includes('life') ? [] : ['/life']),
  ...COLLECTION_NAMES.filter((c) => !isCollectionPublic(c)).map((c) => `/${c}`),
  ...hiddenPageList.map((p) => `/${p}`),
  ...hidden.map((r) => `/${r.collection}/${r.slug}`),
  ...hiddenOnlyTags.map((t) => `/tags/${encodeURIComponent(t)}`),
]

// ── Chạy server ──────────────────────────────────────────────────────────────
// QUAN TRỌNG: phải chắc chắn đang kiểm tra ĐÚNG server vừa build. Nếu cổng đã bị chiếm
// (vd server cũ còn sót), kết quả sẽ sai theo cả hai chiều → dừng ngay.
const portBusy = async () => {
  try {
    await fetch(`${BASE}/`, { signal: AbortSignal.timeout(1000) })
    return true
  } catch {
    return false
  }
}
if (await portBusy()) {
  console.error(`✗ Cổng ${PORT} đang có server khác chạy. Tắt nó rồi chạy lại (hoặc đặt CHECK_PORT).`)
  process.exit(2)
}

// Chạy thẳng CLI của Next bằng node (không qua npx/shell) để tắt được đúng tiến trình.
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], {
  stdio: 'ignore',
  env: process.env,
})
let exited = false
server.on('exit', () => (exited = true))
const stop = async () => {
  if (!exited) server.kill()
  for (let i = 0; i < 20 && (await portBusy()); i++) await sleep(250)
}
process.on('exit', () => {
  if (!exited) server.kill()
})

for (let i = 0; ; i++) {
  if (exited) throw new Error('Server thoát ngay khi khởi động (đã build chưa?)')
  try {
    await fetch(`${BASE}/about`)
    break
  } catch {
    if (i > 60) throw new Error('Server không khởi động được (đã build chưa?)')
    await sleep(500)
  }
}

const problems: string[] = []
const warnings = new Set<string>()

for (const path of mustBe404) {
  const res = await fetch(BASE + path, { redirect: 'manual' })
  if (res.status !== 404) problems.push(`${path}: mong đợi 404, nhận ${res.status}`)
  const body = await res.text()
  for (const [needle, label] of forbidden) if (body.includes(needle)) problems.push(`${path} (404) chứa "${needle}" của ${label}`)
}

for (const path of publicPages) {
  for (const rsc of [false, true]) {
    // Request RSC được Next chuyển hướng sang ?_rsc → đi theo chuyển hướng (cùng origin).
    const res = await fetch(BASE + path, { headers: rsc ? { RSC: '1' } : {}, redirect: rsc ? 'follow' : 'manual' })
    if (rsc && !(res.headers.get('content-type') ?? '').includes('text/x-component')) problems.push(`${path}: không lấy được payload RSC`)
    if (!rsc && res.status !== 200) problems.push(`${path}: mong đợi 200, nhận ${res.status}`)
    const body = await res.text()
    for (const [needle, label] of forbidden) {
      if (body.includes(needle)) problems.push(`${path}${rsc ? ' [RSC]' : ''} chứa "${needle}" của ${label}`)
    }
    for (const [needle, label] of weak) {
      if (body.includes(needle)) warnings.add(`"${needle}" (tiêu đề ngắn của ${label}) xuất hiện ở ${path}: kiểm tra bằng mắt`)
    }
  }
}

// Collection không có trang chi tiết: URL cũ của mục công khai chuyển (308) về neo trong danh sách.
const noDetail = visible.filter((r) => !hasDetail(r.collection))
for (const r of noDetail) {
  const res = await fetch(`${BASE}/${r.collection}/${r.slug}`, { redirect: 'manual' })
  const loc = res.headers.get('location') ?? ''
  if (res.status !== 308 || !loc.endsWith(`/${r.collection}#${r.slug}`))
    problems.push(`/${r.collection}/${r.slug}: mong đợi 308 về #${r.slug}, nhận ${res.status} ${loc}`)
}

// Sổ tay riêng (/me): khách (không cookie) phải bị chuyển sang /login, không nhận nội dung nào.
const meUrls = [
  '/me',
  '/me/journal',
  '/me/masters',
  '/me/habit-log',
  '/me/all',
  '/me/search?q=a',
  '/me/journal/new',
  ...hidden.slice(0, 10).map((r) => `/me/${r.collection}/${r.slug}`),
  ...hidden.slice(0, 3).map((r) => `/me/${r.collection}/${r.slug}/edit`),
]
for (const path of meUrls) {
  const res = await fetch(BASE + path, { redirect: 'manual' })
  const loc = res.headers.get('location') ?? ''
  if (!(res.status >= 300 && res.status < 400 && loc.includes('/login')))
    problems.push(`${path}: khách phải bị chuyển sang /login, nhận ${res.status}`)
  const body = await res.text()
  for (const [needle, label] of forbidden) if (body.includes(needle)) problems.push(`${path} chứa "${needle}" của ${label}`)
}

// Tìm kiếm của chủ sổ tay: khách phải nhận 404, không có kết quả nào.
for (const r of hidden.slice(0, 5)) {
  const res = await fetch(`${BASE}/api/me/search?q=${encodeURIComponent(r.title)}`)
  if (res.status !== 404) problems.push(`/api/me/search: khách phải nhận 404, nhận ${res.status}`)
  const body = await res.text()
  if (body.includes(r.slug)) problems.push(`/api/me/search lộ ${r.collection}/${r.slug}`)
}

// Sitemap, RSS, robots: chứa chuỗi cấm là lỗi. Sitemap còn phải liệt kê mọi entry công khai.
for (const path of ['/sitemap.xml', '/rss.xml', '/robots.txt']) {
  const res = await fetch(BASE + path)
  if (res.status !== 200) problems.push(`${path}: mong đợi 200, nhận ${res.status}`)
  const body = await res.text()
  for (const [needle, label] of forbidden) if (body.includes(needle)) problems.push(`${path} chứa "${needle}" của ${label}`)
  if (path === '/sitemap.xml') {
    for (const p of hiddenPageList) if (body.includes(`/${p}<`) || body.includes(`/${p}/`)) problems.push(`sitemap còn trang đang ẩn /${p}`)
    for (const r of visible.filter((x) => hasDetail(x.collection)))
      if (!body.includes(`/${r.collection}/${r.slug}<`)) problems.push(`sitemap thiếu /${r.collection}/${r.slug}`)
  }
}

// Tìm kiếm: gõ đúng tiêu đề của entry ẩn → kết quả không được có entry đó (hay bất cứ chuỗi cấm nào).
let searched = 0
for (const r of hidden) {
  const res = await fetch(`${BASE}/api/search?q=${encodeURIComponent(r.title)}`)
  const body = await res.text()
  searched++
  if (body.includes(`"/${r.collection}/${r.slug}"`)) problems.push(`/api/search trả về entry ẩn ${r.collection}/${r.slug}`)
  for (const [needle, label] of forbidden) if (body.includes(needle)) problems.push(`/api/search?q=${r.title} chứa "${needle}" của ${label}`)
}

// Ảnh OG của entry công khai phải là PNG.
for (const r of visible.filter((x) => hasDetail(x.collection)).slice(0, 3)) {
  // Next gắn hậu tố băm vào đường dẫn ảnh: đọc đúng URL từ thẻ og:image của trang.
  const html = await (await fetch(`${BASE}/${r.collection}/${r.slug}`)).text()
  const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1]
  if (!og) {
    problems.push(`/${r.collection}/${r.slug}: thiếu og:image`)
    continue
  }
  const res = await fetch(BASE + new URL(og.replace(/&amp;/g, '&')).pathname + new URL(og.replace(/&amp;/g, '&')).search)
  if (res.status !== 200 || !(res.headers.get('content-type') ?? '').startsWith('image/png')) problems.push(`OG ${og}: ${res.status}`)
}

await stop()
if (await portBusy()) console.warn(`⚠ Server trên cổng ${PORT} chưa tắt hẳn; tắt thủ công trước lần chạy sau.`)
console.log(
  `Đã kiểm tra ${mustBe404.length} URL phải ẩn, ${publicPages.length} trang công khai (HTML + RSC), sitemap/RSS/robots, ${meUrls.length} URL sổ tay riêng, ${searched} lần tìm kiếm, ${forbidden.size} chuỗi cấm.`,
)
if (warnings.size) console.warn(`\n⚠ ${warnings.size} cảnh báo:\n` + [...warnings].map((w) => `  - ${w}`).join('\n'))
if (problems.length) {
  console.error(`\n✗ ${problems.length} vấn đề:\n` + problems.map((p) => `  - ${p}`).join('\n'))
  process.exit(1)
}
console.log('✓ Không lộ nội dung private.')
process.exit(0)
