// Nhập CÓ CHỌN LỌC từ data/seed vào DB + storage (upsert theo collection/slug), không đụng tới phần còn lại.
// Khác `db:seed` (nạp lại TẤT CẢ: profile, mọi entry mẫu, roadmap, habit log).
//
//   npm run db:import -- data/seed/papers data/seed/concepts/softmax.md
//   npm run db:import -- --profile            # chỉ cập nhật hồ sơ từ data/profile.json
//
// Đường dẫn phải nằm dưới data/seed/<collection>/. Thư mục thì nhập mọi file .md bên trong.
import { readdir, readFile, stat } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'

try {
  process.loadEnvFile('.env.local')
} catch {}

// Import động SAU khi nạp env (db/index.ts đọc DATABASE_URL lúc import).
const { db, closeDb } = await import('../db')
const { profile } = await import('../db/schema')
const { profileSchema } = await import('../lib/schemas/profile')
const { isCollectionName } = await import('../lib/schemas/collections')
const { saveEntryFromFile } = await import('../lib/entries/write')

async function importProfile() {
  const data = profileSchema.parse(JSON.parse(await readFile('data/profile.json', 'utf8')))
  await db
    .insert(profile)
    .values({ id: 1, data })
    .onConflictDoUpdate({ target: profile.id, set: { data, updatedAt: new Date() } })
  console.log('✓ profile')
}

async function filesOf(path: string): Promise<string[]> {
  if ((await stat(path)).isDirectory()) {
    return (await readdir(path)).filter((f) => f.endsWith('.md')).sort().map((f) => join(path, f))
  }
  return [path]
}

const args = process.argv.slice(2)
try {
  if (args.includes('--profile')) await importProfile()
  for (const arg of args.filter((a) => !a.startsWith('--'))) {
    for (const file of await filesOf(arg)) {
      const collection = basename(dirname(file))
      if (!isCollectionName(collection)) throw new Error(`${file}: thư mục cha phải là tên collection`)
      const { slug } = await saveEntryFromFile(collection, await readFile(file, 'utf8'))
      console.log(`✓ ${collection}/${slug}`)
    }
  }
  console.log('Xong. Trang đang chạy cần làm mới cache: bấm "Đồng bộ" trong /admin hoặc khởi động lại server.')
} catch (e) {
  console.error(e)
  process.exitCode = 1
} finally {
  await closeDb()
}
