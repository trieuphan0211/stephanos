import type { EntrySummary } from '@/lib/entries/types'
import type { CollectionName } from '@/lib/schemas/collections'

// Cách HIỂN THỊ từng collection: nhãn, trường dùng để lọc, dòng tóm tắt.
// Tách khỏi schema để schema chỉ lo dữ liệu.

/** Nhãn hiển thị cho tên trường. */
export const FIELD_LABEL: Record<string, string> = {
  status: 'Status',
  tech: 'Tech',
  repo: 'Source code',
  demo: 'Demo',
  startDate: 'Started',
  endDate: 'Ended',
  relatedPapers: 'Related papers',
  authors: 'Authors',
  year: 'Year',
  venue: 'Venue',
  arxiv: 'arXiv',
  pdf: 'PDF',
  code: 'Code',
  rating: 'Rating',
  topics: 'Topics',
  bibtex: 'BibTeX',
  date: 'Date',
  hypothesis: 'Hypothesis',
  dataset: 'Dataset',
  model: 'Model',
  hyperparams: 'Hyperparameters',
  metrics: 'Metrics',
  result: 'Result',
  notebook: 'Notebook',
  wandb: 'W&B',
  relatedProject: 'Related project',
  aliases: 'Also known as',
  related: 'Related concepts',
  field: 'Field',
  type: 'Type',
  source: 'Source',
  url: 'Link',
  progress: 'Progress',
  roadmapNode: 'Roadmap node',
  pubDate: 'Published',
  description: 'Description',
  kind: 'Kind',
  university: 'University',
  program: 'Program',
  country: 'Country',
  deadline: 'Deadline',
  requirements: 'Requirements',
  professors: 'Professors',
  scholarship: 'Scholarship',
  period: 'Period',
  area: 'Area',
  keyResults: 'Key results',
  name: 'Name',
  frequency: 'Frequency',
  author: 'Author',
  finishedDate: 'Finished',
  genre: 'Genre',
  quotes: 'Quotes',
  place: 'Place',
  photos: 'Photos',
  highlights: 'Highlights',
  category: 'Category',
  mood: 'Mood',
  relationship: 'Relationship',
  howWeMet: 'How we met',
  notes: 'Notes',
  image: 'Image',
  caption: 'Caption',
  issuer: 'Issuer',
  credentialUrl: 'Verify',
  file: 'File',
}

/** Nhãn hiển thị cho giá trị enum (dùng chung giữa các collection). */
export const VALUE_LABEL: Record<string, string> = {
  idea: 'Idea',
  doing: 'In progress',
  done: 'Done',
  paused: 'Paused',
  'to-read': 'To read',
  reading: 'Reading',
  read: 'Read',
  dropped: 'Dropped',
  success: 'Success',
  fail: 'Failed',
  inconclusive: 'Inconclusive',
  math: 'Math',
  ml: 'ML',
  dl: 'Deep learning',
  nlp: 'NLP',
  cv: 'Computer vision',
  rl: 'Reinforcement learning',
  other: 'Other',
  course: 'Course',
  book: 'Book',
  note: 'Note',
  post: 'Post',
  til: 'TIL',
  researching: 'Researching',
  preparing: 'Preparing',
  submitted: 'Submitted',
  accepted: 'Accepted',
  rejected: 'Rejected',
  career: 'Career',
  study: 'Study',
  health: 'Health',
  finance: 'Finance',
  relationship: 'Relationships',
  personal: 'Personal',
  'not-started': 'Not started',
  'in-progress': 'In progress',
  daily: 'Daily',
  weekly: 'Weekly',
  movie: 'Movie',
  series: 'Series',
  anime: 'Anime',
  podcast: 'Podcast',
  music: 'Music',
  game: 'Game',
  planned: 'Planned',
  diary: 'Diary',
  monthly: 'Monthly',
  yearly: 'Yearly',
  education: 'Education',
  work: 'Work',
  travel: 'Travel',
  achievement: 'Achievement',
  todo: 'Not started',
  learning: 'Learning',
}

/**
 * Ngày để HIỂN THỊ. Papers chỉ có năm, goals có kỳ ("2026", "2026-Q4"): cột date lưu yyyy-01-01
 * để gom theo /year, nhưng hiện "2017-01-01" thì sai sự thật, nên hiện năm / kỳ gốc.
 */
export function dateLabel(c: CollectionName, date: string | null | undefined, data: unknown): string | null {
  if (!date) return null
  const x = (data ?? {}) as Record<string, unknown>
  if (c === 'papers') return String(x.year ?? date.slice(0, 4))
  if (c === 'goals') return String(x.period ?? date.slice(0, 4))
  return date
}

/** Nhãn ngắn cho link ngoài: bỏ giao thức và "www.". */
export const linkLabel = (url: string) =>
  url
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '')

export const labelOf = (v: string) => VALUE_LABEL[v] ?? v
export const fieldLabel = (f: string) => FIELD_LABEL[f] ?? f

/** Liên kết chéo giữa collection: trường nào trỏ tới slug của collection nào. */
export const REFERENCES: Partial<Record<CollectionName, Record<string, CollectionName>>> = {
  projects: { relatedPapers: 'papers' },
  experiments: { relatedPapers: 'papers', relatedProject: 'projects' },
  concepts: { related: 'concepts' },
}

type Display = {
  /** Trường enum trong data dùng làm bộ lọc. */
  facets: string[]
  /** Trường dạng mảng chuỗi dùng làm bộ lọc (một mục có nhiều giá trị). */
  listFacets?: string[]
  /** Các mẩu tóm tắt dưới tiêu đề; mẩu đầu là dòng mô tả chính. Không chứa trạng thái (đã có `badge`). */
  summary: (e: EntrySummary) => string[]
  /** Nhãn trạng thái ngắn trên card (vd "In progress"). Bỏ trống: card không có nhãn. */
  badge?: (e: EntrySummary) => string | undefined
  /** Trường trong data đã hiện thành ngày cạnh tiêu đề: bảng "Thông tin" không lặp lại. */
  dateKey?: string
}

const join = (...xs: (string | number | undefined | null | false)[]): string[] =>
  xs.filter((x) => x !== undefined && x !== null && x !== false && x !== '').map(String)

/** Tóm tắt dạng một câu (meta description, tìm kiếm). */
export const summaryText = (parts: string[]) => parts.join(', ')

const authorsShort = (a: string[]) => (a.length > 3 ? `${a.slice(0, 3).join(', ')} et al.` : a.join(', '))

/* eslint-disable @typescript-eslint/no-explicit-any -- data đã được Zod parse đúng kiểu theo collection */
const d = (e: EntrySummary) => e.data as any
const status = (e: EntrySummary) => labelOf(d(e).status)

export const DISPLAY: Record<CollectionName, Display> = {
  projects: { facets: ['status'], summary: (e) => join(d(e).tech.join(', ')), badge: status, dateKey: 'startDate' },
  papers: {
    facets: ['status'],
    listFacets: ['topics'],
    summary: (e) => join(authorsShort(d(e).authors), d(e).venue ?? d(e).year),
    badge: status,
    dateKey: 'year',
  },
  experiments: {
    facets: ['result'],
    summary: (e) => join(d(e).model, d(e).dataset),
    badge: (e) => labelOf(d(e).result),
    dateKey: 'date',
  },
  concepts: { facets: ['field'], summary: (e) => join(labelOf(d(e).field), d(e).aliases.join(', ')) },
  learning: { facets: ['type'], summary: (e) => join(labelOf(d(e).type), d(e).source) },
  blog: { facets: ['kind'], summary: (e) => join(d(e).description), badge: (e) => labelOf(d(e).kind), dateKey: 'pubDate' },
  masters: {
    facets: ['status'],
    summary: (e) => join(d(e).university, d(e).program, `Due ${d(e).deadline}`),
    badge: status,
    dateKey: 'deadline',
  },
  goals: { facets: ['area', 'status'], summary: (e) => join(labelOf(d(e).area)), badge: status, dateKey: 'period' },
  habits: { facets: ['frequency'], summary: (e) => join(labelOf(d(e).frequency)), dateKey: 'startDate' },
  books: { facets: ['status'], summary: (e) => join(d(e).author, d(e).genre), badge: status, dateKey: 'finishedDate' },
  media: { facets: ['kind', 'status'], summary: (e) => join(labelOf(d(e).kind)), badge: status, dateKey: 'date' },
  travel: {
    facets: [],
    summary: (e) => join(`${d(e).place}, ${d(e).country}`, `${d(e).startDate} to ${d(e).endDate}`),
    dateKey: 'startDate',
  },
  photos: { facets: [], summary: (e) => join(d(e).caption, d(e).place), dateKey: 'date' },
  bookmarks: { facets: [], summary: (e) => join(d(e).description, d(e).category) },
  quotes: { facets: [], summary: (e) => join(d(e).author, d(e).source) },
  journal: { facets: ['kind'], summary: (e) => join(labelOf(d(e).kind), d(e).mood), dateKey: 'date' },
  reviews: { facets: ['kind'], summary: (e) => join(d(e).period, labelOf(d(e).kind)) },
  people: { facets: [], summary: (e) => join(d(e).relationship) },
  timeline: { facets: ['category'], summary: (e) => join(labelOf(d(e).category), d(e).description), dateKey: 'date' },
  achievements: { facets: [], summary: (e) => join(d(e).issuer), dateKey: 'date' },
}
/* eslint-enable @typescript-eslint/no-explicit-any */
