import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  customType,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core'
import { COLLECTION_NAMES } from '../lib/schemas/collections'

const tsvector = customType<{ data: string }>({ dataType: () => 'tsvector' })

const timestamps = {
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

const inList = (values: readonly string[]) => sql.raw(values.map((v) => `'${v}'`).join(', '))

// Hồ sơ cá nhân: luôn chỉ có MỘT dòng (id = 1). Nội dung là JSON, validate bằng Zod (lib/schemas/profile.ts).
/**
 * Trang public đang bị ẩn khỏi khách (bật/tắt ở /admin/pages). Khóa = đoạn đầu URL: "papers", "roadmap", "about"...
 * Collection có trong bảng này bị publicEntryWhere() loại hẳn (tags, năm, tìm kiếm, sitemap cũng không thấy).
 */
export const hiddenPages = pgTable('hidden_pages', {
  page: text('page').primaryKey(),
  hiddenAt: timestamp('hidden_at', { withTimezone: true }).notNull().defaultNow(),
})

export const profile = pgTable(
  'profile',
  {
    id: integer('id').primaryKey().default(1),
    data: jsonb('data').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [check('profile_singleton', sql`${t.id} = 1`)],
)

/**
 * Một bảng chung cho cả 18 collection.
 * - Trường chung ở cột riêng (lọc/sắp xếp/visibility bằng SQL).
 * - Trường riêng của collection nằm trong `data` (jsonb), validate bằng Zod.
 * - Thân bài: file .md trong storage (`body_path`); `body` là bản cache để render & tìm kiếm.
 */
export const entries = pgTable(
  'entries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    collection: text('collection').notNull(),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    tags: text('tags')
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    private: boolean('private').notNull().default(false),
    draft: boolean('draft').notNull().default(false),
    date: date('date', { mode: 'string' }),
    data: jsonb('data').notNull().default({}),
    body: text('body').notNull().default(''),
    bodyPath: text('body_path'),
    bodyEtag: text('body_etag'),
    // Hàm stephanos_search_doc được tạo trong migration 0001 (bỏ dấu tiếng Việt).
    search: tsvector('search').generatedAlwaysAs(
      (): ReturnType<typeof sql> => sql`stephanos_search_doc(${entries.title}, ${entries.tags}, ${entries.body})`,
    ),
    ...timestamps,
  },
  (t) => [
    uniqueIndex('entries_collection_slug_uq').on(t.collection, t.slug),
    index('entries_collection_date_idx').on(t.collection, t.date),
    index('entries_tags_idx').using('gin', t.tags),
    index('entries_search_idx').using('gin', t.search),
    check('entries_collection_ck', sql`${t.collection} in (${inList(COLLECTION_NAMES)})`),
  ],
)

/** Cây kỹ năng AI (roadmap). */
export const roadmapNodes = pgTable(
  'roadmap_nodes',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    parentId: text('parent_id').references((): AnyPgColumn => roadmapNodes.id, { onDelete: 'set null' }),
    status: text('status', { enum: ['todo', 'learning', 'done'] })
      .notNull()
      .default('todo'),
    position: integer('position').notNull().default(0),
  },
  (t) => [check('roadmap_status_ck', sql`${t.status} in ('todo', 'learning', 'done')`)],
)

/** Log thói quen: mỗi dòng = một habit đã làm trong một ngày. */
export const habitLogs = pgTable(
  'habit_logs',
  {
    date: date('date', { mode: 'string' }).notNull(),
    habitSlug: text('habit_slug').notNull(),
  },
  (t) => [primaryKey({ columns: [t.date, t.habitSlug] })],
)

/** File tải lên (ảnh, PDF, chứng chỉ). Nội dung nằm ở storage; đây chỉ là metadata. */
export const files = pgTable(
  'files',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    bucket: text('bucket', { enum: ['public', 'private'] }).notNull(),
    path: text('path').notNull(),
    entryId: uuid('entry_id').references(() => entries.id, { onDelete: 'set null' }),
    mime: text('mime').notNull(),
    size: integer('size').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('files_bucket_path_uq').on(t.bucket, t.path), check('files_bucket_ck', sql`${t.bucket} in ('public', 'private')`)],
)

export type EntryRow = typeof entries.$inferSelect

// ─────────────────────────────────────────────────────────────────────────────
// Bảng của better-auth (khớp core schema của better-auth 1.7: user, session, account, verification).
// Adapter map theo TÊN THUỘC TÍNH JS (camelCase); tên cột SQL để snake_case.
// ─────────────────────────────────────────────────────────────────────────────

export const user = pgTable('auth_user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const session = pgTable(
  'auth_session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (t) => [index('auth_session_user_idx').on(t.userId)],
)

export const account = pgTable(
  'auth_account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('auth_account_user_idx').on(t.userId)],
)

export const verification = pgTable(
  'auth_verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('auth_verification_identifier_idx').on(t.identifier)],
)
