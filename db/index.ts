import 'server-only'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'
import { databaseUrl } from './url'

const url = databaseUrl()

// Giữ một client duy nhất khi dev (HMR tạo lại module liên tục).
const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> }

// prepare: false vì Neon pooler (PgBouncer, transaction mode) không hỗ trợ prepared statements.
const client = globalForDb.pg ?? postgres(url, { prepare: false, max: 5 })
if (process.env.NODE_ENV !== 'production') globalForDb.pg = client

export const db = drizzle(client, { schema })

/** Đóng kết nối (chỉ dùng trong script chạy ngoài Next). */
export async function closeDb() {
  await client.end()
}
