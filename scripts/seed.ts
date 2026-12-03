// Seed dữ liệu ban đầu vào Postgres từ thư mục data/. Chạy: npm run db:seed
// Idempotent: chạy lại sẽ ghi đè bằng dữ liệu seed (chỉ dùng khi khởi tạo / DB test).
import { readFileSync } from 'node:fs'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { profile } from '../db/schema'
import { profileSchema } from '../lib/schemas/profile'
import { databaseUrl } from '../db/url'

try {
  process.loadEnvFile('.env.local')
} catch {}

const client = postgres(databaseUrl(),{ prepare: false, max: 1 })
const db = drizzle(client)

async function main() {
  const data = profileSchema.parse(JSON.parse(readFileSync('data/profile.json', 'utf8')))
  await db
    .insert(profile)
    .values({ id: 1, data })
    .onConflictDoUpdate({ target: profile.id, set: { data, updatedAt: new Date() } })
  console.log('✓ profile')
}

main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => client.end())
