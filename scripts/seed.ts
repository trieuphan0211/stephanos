// Seed dữ liệu ban đầu: profile, entries mẫu (data/seed/<collection>/*.md), roadmap, habit log.
// Chạy: npm run db:seed. Idempotent (upsert); chỉ dùng khi khởi tạo hoặc cho DB test.
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { parse } from 'yaml'
import { z } from 'zod'

try {
  process.loadEnvFile('.env.local')
} catch {}

// Import động SAU khi nạp env (db/index.ts đọc DATABASE_URL lúc import).
const { db } = await import('../db')
const { profile, roadmapNodes, habitLogs } = await import('../db/schema')
const { profileSchema } = await import('../lib/schemas/profile')
const { isCollectionName } = await import('../lib/schemas/collections')
const { saveEntryFromFile } = await import('../lib/entries/write')

async function seedProfile() {
  const data = profileSchema.parse(JSON.parse(await readFile('data/profile.json', 'utf8')))
  await db
    .insert(profile)
    .values({ id: 1, data })
    .onConflictDoUpdate({ target: profile.id, set: { data, updatedAt: new Date() } })
  console.log('✓ profile')
}

async function seedEntries() {
  const root = join('data', 'seed')
  for (const dir of (await readdir(root)).sort()) {
    if (!isCollectionName(dir)) throw new Error(`Thư mục seed lạ: ${dir}`)
    const files = (await readdir(join(root, dir))).filter((f) => f.endsWith('.md'))
    for (const f of files) {
      try {
        await saveEntryFromFile(dir, await readFile(join(root, dir, f), 'utf8'))
      } catch (e) {
        throw new Error(`Lỗi ở ${dir}/${f}: ${e instanceof Error ? e.message : String(e)}`)
      }
    }
    console.log(`✓ ${dir} (${files.length})`)
  }
}

type NodeIn = { id: string; title: string; status?: 'todo' | 'learning' | 'done'; children?: NodeIn[] }
const nodeSchema: z.ZodType<NodeIn> = z.lazy(() =>
  z.strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    status: z.enum(['todo', 'learning', 'done']).optional(),
    children: z.array(nodeSchema).optional(),
  }),
)

async function seedRoadmap() {
  const tree = z.array(nodeSchema).parse(parse(await readFile('data/roadmap.yaml', 'utf8')))
  const rows: (typeof roadmapNodes.$inferInsert)[] = []
  const walk = (nodes: NodeIn[], parentId: string | null) =>
    nodes.forEach((n, i) => {
      rows.push({ id: n.id, title: n.title, status: n.status ?? 'todo', parentId, position: i })
      walk(n.children ?? [], n.id)
    })
  walk(tree, null)
  // Cha luôn đứng trước con trong `rows` nên chèn tuần tự là thỏa khóa ngoại.
  for (const r of rows) {
    await db.insert(roadmapNodes).values(r).onConflictDoUpdate({ target: roadmapNodes.id, set: r })
  }
  console.log(`✓ roadmap (${rows.length} node)`)
}

async function seedHabitLog() {
  const raw = JSON.parse(await readFile('data/habit-log.json', 'utf8'))
  const log = z.record(z.iso.date(), z.array(z.string())).parse(raw.log)
  const rows = Object.entries(log).flatMap(([date, slugs]) => slugs.map((habitSlug) => ({ date, habitSlug })))
  if (rows.length) await db.insert(habitLogs).values(rows).onConflictDoNothing()
  console.log(`✓ habit log (${rows.length})`)
}

try {
  await seedProfile()
  await seedEntries()
  await seedRoadmap()
  await seedHabitLog()
} catch (e) {
  console.error(e)
  process.exitCode = 1
} finally {
  await (await import('../db')).closeDb()
}
