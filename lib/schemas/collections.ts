import { z } from 'zod'
import type { Section } from '@/lib/sections'

// ─────────────────────────────────────────────────────────────────────────────
// Schema của từng collection. Đây là nguồn sự thật cho: validate dữ liệu,
// form trong /admin (GĐ3) và kiểu TypeScript.
//
// Trường CHUNG (title, slug, tags, private, draft) nằm ở cột riêng trong bảng
// `entries`; schema dưới đây chỉ mô tả phần `data` (jsonb) riêng của collection.
//
// ⚠️ Cố ý KHÔNG có trường cho mật khẩu, số CCCD/hộ chiếu, số tài khoản ngân hàng,
// số điện thoại hay địa chỉ. Đừng thêm.
// ─────────────────────────────────────────────────────────────────────────────

const date = z.iso.date() // "YYYY-MM-DD"
const url = z.url()
const rating = z.number().int().min(1).max(5)
const percent = z.number().int().min(0).max(100)
const slugList = z.array(z.string()).default([])

export const projectData = z.strictObject({
  status: z.enum(['idea', 'doing', 'done', 'paused']),
  tech: z.array(z.string()).default([]),
  repo: url.optional(),
  demo: url.optional(),
  startDate: date,
  endDate: date.optional(),
  relatedPapers: slugList,
})

export const paperData = z.strictObject({
  authors: z.array(z.string()).min(1),
  year: z.number().int().min(1900).max(2100),
  venue: z.string().optional(),
  arxiv: z.string().optional(),
  pdf: z.string().optional(),
  code: url.optional(),
  status: z.enum(['to-read', 'reading', 'read']),
  rating: rating.optional(),
  topics: z.array(z.string()).default([]),
  bibtex: z.string().optional(),
})

export const experimentData = z.strictObject({
  date,
  hypothesis: z.string(),
  dataset: z.string(),
  model: z.string(),
  hyperparams: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
  metrics: z.record(z.string(), z.number()).default({}),
  result: z.enum(['success', 'fail', 'inconclusive']),
  notebook: z.string().optional(),
  wandb: url.optional(),
  relatedProject: z.string().optional(),
  relatedPapers: slugList,
})

export const conceptData = z.strictObject({
  aliases: z.array(z.string()).default([]),
  related: slugList,
  field: z.enum(['math', 'ml', 'dl', 'nlp', 'cv', 'rl', 'other']),
})

export const learningData = z.strictObject({
  type: z.enum(['course', 'book', 'note']),
  source: z.string().optional(),
  url: url.optional(),
  progress: percent.default(0),
  roadmapNode: z.string().optional(),
})

export const blogData = z.strictObject({
  pubDate: date,
  description: z.string(),
  kind: z.enum(['post', 'til']),
})

export const mastersData = z.strictObject({
  university: z.string(),
  program: z.string(),
  country: z.string(),
  deadline: date,
  requirements: z.array(z.string()).default([]),
  professors: z.array(z.string()).default([]),
  status: z.enum(['researching', 'preparing', 'submitted', 'accepted', 'rejected']),
  scholarship: z.string().optional(),
})

export const goalData = z.strictObject({
  period: z.string().regex(/^\d{4}(-(Q[1-4]|\d{2}))?$/, 'Dạng "2026", "2026-Q4" hoặc "2026-12"'),
  area: z.enum(['career', 'study', 'health', 'finance', 'relationship', 'personal']),
  keyResults: z.array(z.strictObject({ text: z.string(), progress: percent })).default([]),
  status: z.enum(['not-started', 'in-progress', 'done', 'dropped']),
})

export const habitData = z.strictObject({
  name: z.string(),
  frequency: z.enum(['daily', 'weekly']),
  startDate: date,
})

export const bookData = z.strictObject({
  author: z.string(),
  status: z.enum(['to-read', 'reading', 'read', 'dropped']),
  rating: rating.optional(),
  finishedDate: date.optional(),
  genre: z.string(),
  quotes: z.array(z.string()).default([]),
})

export const mediaData = z.strictObject({
  kind: z.enum(['movie', 'series', 'anime', 'podcast', 'music', 'game']),
  status: z.enum(['planned', 'in-progress', 'done', 'dropped']),
  rating: rating.optional(),
  date: date.optional(),
})

export const travelData = z.strictObject({
  place: z.string(),
  country: z.string(),
  startDate: date,
  endDate: date,
  photos: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
})

export const bookmarkData = z.strictObject({
  url,
  category: z.string(),
  description: z.string(),
})

export const quoteData = z.strictObject({
  author: z.string().optional(),
  source: z.string().optional(),
})

export const journalData = z.strictObject({
  date,
  kind: z.enum(['diary', 'idea']),
  mood: z.string().optional(),
})

export const reviewData = z.strictObject({
  period: z.string(),
  kind: z.enum(['weekly', 'monthly', 'yearly']),
})

export const personData = z.strictObject({
  relationship: z.string(),
  howWeMet: z.string().optional(),
  notes: z.string().default(''),
})

export const timelineData = z.strictObject({
  date,
  category: z.enum(['education', 'work', 'personal', 'travel', 'achievement']),
  description: z.string(),
  image: z.string().optional(),
})

export const achievementData = z.strictObject({
  date,
  issuer: z.string().optional(),
  credentialUrl: url.optional(),
  file: z.string().optional(),
})

// ─────────────────────────────────────────────────────────────────────────────
// Registry
// ─────────────────────────────────────────────────────────────────────────────

type Def<S extends z.ZodType> = {
  label: string
  section: Section
  /** Luôn private: khách không bao giờ thấy, kể cả khi entry có private=false. */
  alwaysPrivate: boolean
  schema: S
  /** Ngày chính của entry (cột `date`, dùng cho /year và sắp xếp). */
  date: (d: z.infer<S>) => string | undefined
}

const def = <S extends z.ZodType>(d: Def<S>) => d

const yearStart = (y: number | string) => `${String(y).slice(0, 4)}-01-01`

export const COLLECTIONS = {
  projects: def({ label: 'Dự án', section: 'work', alwaysPrivate: false, schema: projectData, date: (d) => d.startDate }),
  papers: def({ label: 'Papers', section: 'work', alwaysPrivate: false, schema: paperData, date: (d) => yearStart(d.year) }),
  experiments: def({ label: 'Thí nghiệm', section: 'work', alwaysPrivate: false, schema: experimentData, date: (d) => d.date }),
  concepts: def({ label: 'Khái niệm', section: 'work', alwaysPrivate: false, schema: conceptData, date: () => undefined }),
  learning: def({ label: 'Học tập', section: 'work', alwaysPrivate: false, schema: learningData, date: () => undefined }),
  blog: def({ label: 'Blog', section: 'work', alwaysPrivate: false, schema: blogData, date: (d) => d.pubDate }),
  masters: def({ label: 'Thạc sĩ', section: 'work', alwaysPrivate: true, schema: mastersData, date: (d) => d.deadline }),

  goals: def({ label: 'Mục tiêu', section: 'life', alwaysPrivate: false, schema: goalData, date: (d) => yearStart(d.period) }),
  habits: def({ label: 'Thói quen', section: 'life', alwaysPrivate: true, schema: habitData, date: (d) => d.startDate }),
  books: def({ label: 'Sách', section: 'life', alwaysPrivate: false, schema: bookData, date: (d) => d.finishedDate }),
  media: def({ label: 'Media', section: 'life', alwaysPrivate: false, schema: mediaData, date: (d) => d.date }),
  travel: def({ label: 'Du lịch', section: 'life', alwaysPrivate: false, schema: travelData, date: (d) => d.startDate }),
  bookmarks: def({ label: 'Bookmarks', section: 'life', alwaysPrivate: false, schema: bookmarkData, date: () => undefined }),
  quotes: def({ label: 'Quotes', section: 'life', alwaysPrivate: false, schema: quoteData, date: () => undefined }),
  journal: def({ label: 'Nhật ký', section: 'life', alwaysPrivate: true, schema: journalData, date: (d) => d.date }),
  reviews: def({ label: 'Tổng kết', section: 'life', alwaysPrivate: true, schema: reviewData, date: () => undefined }),
  people: def({ label: 'Mọi người', section: 'life', alwaysPrivate: true, schema: personData, date: () => undefined }),

  timeline: def({ label: 'Timeline', section: 'about', alwaysPrivate: false, schema: timelineData, date: (d) => d.date }),
  achievements: def({ label: 'Thành tích', section: 'about', alwaysPrivate: false, schema: achievementData, date: (d) => d.date }),
} as const

export type CollectionName = keyof typeof COLLECTIONS
export const COLLECTION_NAMES = Object.keys(COLLECTIONS) as CollectionName[]
export type EntryData<C extends CollectionName> = z.infer<(typeof COLLECTIONS)[C]['schema']>

export function isCollectionName(x: string): x is CollectionName {
  return Object.hasOwn(COLLECTIONS, x)
}

/** Trường chung của mọi entry (cột riêng trong DB). */
export const commonFields = z.strictObject({
  title: z.string().min(1),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'slug chỉ gồm a-z, 0-9 và dấu gạch ngang')
    .optional(),
  tags: z.array(z.string().min(1)).default([]),
  private: z.boolean().default(false),
  draft: z.boolean().default(false),
})
export type CommonFields = z.infer<typeof commonFields>
