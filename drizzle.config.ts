import { defineConfig } from 'drizzle-kit'
import { databaseUrl } from './db/url'

// drizzle-kit không tự đọc .env.local như Next, nên nạp thủ công (nếu có).
try {
  process.loadEnvFile('.env.local')
} catch {}

export default defineConfig({
  dialect: 'postgresql',
  schema: './db/schema.ts',
  out: './db/migrations',
  dbCredentials: { url: databaseUrl() },
  strict: true,
})
