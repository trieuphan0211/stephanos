import { integer, jsonb, pgTable, timestamp, check } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// Hồ sơ cá nhân: luôn chỉ có MỘT dòng (id = 1). Nội dung là JSON, validate bằng Zod (lib/schemas/profile.ts).
export const profile = pgTable(
  'profile',
  {
    id: integer('id').primaryKey().default(1),
    data: jsonb('data').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check('profile_singleton', sql`${t.id} = 1`)],
)
