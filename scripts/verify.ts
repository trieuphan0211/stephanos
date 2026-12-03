// Kiểm tra nhanh tầng dữ liệu (chạy: npm run verify). Không cần framework test.
// 1. Mọi template trong templates/ hợp lệ với schema (sau khi điền tiêu đề).
// 2. Bộ lọc public loại đúng: collection luôn private, entry private/draft, khu vực bị ẩn.
import assert from 'node:assert/strict'

try {
  process.loadEnvFile('.env.local')
} catch {}

const { db, closeDb } = await import('../db')
const { entries } = await import('../db/schema')
const { COLLECTIONS, COLLECTION_NAMES } = await import('../lib/schemas/collections')
const { parseMarkdownFile } = await import('../lib/entries/markdown-file')
const { validateFrontmatter } = await import('../lib/entries/validate')
const { renderTemplate } = await import('../lib/templates')
const { slugify } = await import('../lib/slug')
const visibility = await import('../lib/visibility')

let failures = 0
async function check(name: string, fn: () => Promise<void> | void) {
  try {
    await fn()
    console.log(`✓ ${name}`)
  } catch (e) {
    failures++
    console.error(`✗ ${name}\n  ${e instanceof Error ? e.message : String(e)}`)
  }
}

await check('slugify tiếng Việt', () => {
  assert.equal(slugify('Khởi động Stephanos'), 'khoi-dong-stephanos')
  assert.equal(slugify('Đường đời: Tôi & AI!'), 'duong-doi-toi-ai')
})

for (const c of COLLECTION_NAMES) {
  await check(`template ${c}`, async () => {
    const { frontmatter } = parseMarkdownFile(await renderTemplate(c))
    // Điền giá trị tối thiểu cho các trường bắt buộc để chứng minh template đúng cấu trúc.
    const filled: Record<string, unknown> = { ...frontmatter, title: 'Kiểm tra' }
    for (const [k, v] of Object.entries(filled)) if (v === '') filled[k] = 'x'
    if (c === 'papers') filled.authors = ['A']
    if (c === 'bookmarks') filled.url = 'https://example.com'
    validateFrontmatter(c, filled)
  })
}

const rows = await db
  .select({ collection: entries.collection, slug: entries.slug, private: entries.private, draft: entries.draft })
  .from(entries)
const visibleSlugs = async () =>
  new Set(
    (await db.select({ c: entries.collection, s: entries.slug }).from(entries).where(visibility.publicEntryWhere())).map(
      (r) => `${r.c}/${r.s}`,
    ),
  )

await check('khách không thấy entry private/draft hay collection luôn private', async () => {
  const visible = await visibleSlugs()
  for (const r of rows) {
    const key = `${r.collection}/${r.slug}`
    const shouldHide = r.private || r.draft || COLLECTIONS[r.collection as keyof typeof COLLECTIONS].alwaysPrivate
    assert.equal(visible.has(key), !shouldHide, `${key}: mong đợi ${shouldHide ? 'ẩn' : 'hiện'}`)
  }
  assert.ok(visible.size > 0, 'phải có ít nhất một entry công khai')
})

await check('NEXT_PUBLIC_SECTIONS=work,about ẩn toàn bộ khu vực Cuộc sống', async () => {
  const before = process.env.NEXT_PUBLIC_SECTIONS
  process.env.NEXT_PUBLIC_SECTIONS = 'work,about'
  try {
    const visible = await visibleSlugs()
    for (const key of visible) {
      const c = key.split('/')[0] as keyof typeof COLLECTIONS
      assert.notEqual(COLLECTIONS[c].section, 'life', `${key} thuộc khu vực life nhưng vẫn hiện`)
    }
    assert.equal(visibility.isCollectionPublic('books'), false)
    assert.equal(visibility.isCollectionPublic('papers'), true)
  } finally {
    process.env.NEXT_PUBLIC_SECTIONS = before
  }
})

await check('collection luôn private không bao giờ công khai', () => {
  for (const c of ['masters', 'habits', 'journal', 'reviews', 'people'] as const) {
    assert.equal(visibility.isCollectionPublic(c), false, c)
  }
})

await closeDb()
if (failures) {
  console.error(`\n${failures} kiểm tra thất bại`)
  process.exit(1)
}
console.log('\nTất cả kiểm tra đều đạt.')
