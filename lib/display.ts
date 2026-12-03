import type { EntrySummary } from '@/lib/entries/types'
import type { CollectionName } from '@/lib/schemas/collections'

// Cách HIỂN THỊ từng collection: nhãn tiếng Việt, trường dùng để lọc, dòng tóm tắt.
// Tách khỏi schema để schema chỉ lo dữ liệu.

/** Nhãn tiếng Việt cho tên trường. */
export const FIELD_LABEL: Record<string, string> = {
  status: 'Trạng thái',
  tech: 'Công nghệ',
  repo: 'Mã nguồn',
  demo: 'Demo',
  startDate: 'Bắt đầu',
  endDate: 'Kết thúc',
  relatedPapers: 'Papers liên quan',
  authors: 'Tác giả',
  year: 'Năm',
  venue: 'Nơi công bố',
  arxiv: 'arXiv',
  pdf: 'PDF',
  code: 'Code',
  rating: 'Đánh giá',
  topics: 'Chủ đề',
  bibtex: 'BibTeX',
  date: 'Ngày',
  hypothesis: 'Giả thuyết',
  dataset: 'Dataset',
  model: 'Mô hình',
  hyperparams: 'Siêu tham số',
  metrics: 'Kết quả đo',
  result: 'Kết luận',
  notebook: 'Notebook',
  wandb: 'W&B',
  relatedProject: 'Dự án liên quan',
  aliases: 'Tên khác',
  related: 'Khái niệm liên quan',
  field: 'Lĩnh vực',
  type: 'Loại',
  source: 'Nguồn',
  url: 'Liên kết',
  progress: 'Tiến độ',
  roadmapNode: 'Node roadmap',
  pubDate: 'Ngày đăng',
  description: 'Mô tả',
  kind: 'Loại',
  university: 'Trường',
  program: 'Chương trình',
  country: 'Quốc gia',
  deadline: 'Hạn nộp',
  requirements: 'Yêu cầu',
  professors: 'Giáo sư',
  scholarship: 'Học bổng',
  period: 'Kỳ',
  area: 'Mảng',
  keyResults: 'Kết quả then chốt',
  name: 'Tên',
  frequency: 'Tần suất',
  author: 'Tác giả',
  finishedDate: 'Đọc xong',
  genre: 'Thể loại',
  quotes: 'Trích dẫn',
  place: 'Địa điểm',
  photos: 'Ảnh',
  highlights: 'Điểm nhấn',
  category: 'Nhóm',
  mood: 'Tâm trạng',
  relationship: 'Quan hệ',
  howWeMet: 'Gặp nhau thế nào',
  notes: 'Ghi chú',
  image: 'Ảnh',
  issuer: 'Đơn vị cấp',
  credentialUrl: 'Xác minh',
  file: 'File',
}

/** Nhãn tiếng Việt cho giá trị enum (dùng chung giữa các collection). */
export const VALUE_LABEL: Record<string, string> = {
  idea: 'Ý tưởng',
  doing: 'Đang làm',
  done: 'Xong',
  paused: 'Tạm dừng',
  'to-read': 'Muốn đọc',
  reading: 'Đang đọc',
  read: 'Đã đọc',
  dropped: 'Bỏ dở',
  success: 'Thành công',
  fail: 'Thất bại',
  inconclusive: 'Chưa kết luận',
  math: 'Toán',
  ml: 'ML',
  dl: 'Deep Learning',
  nlp: 'NLP',
  cv: 'Thị giác máy tính',
  rl: 'Học tăng cường',
  other: 'Khác',
  course: 'Khóa học',
  book: 'Sách',
  note: 'Ghi chú',
  post: 'Bài viết',
  til: 'TIL',
  researching: 'Đang tìm hiểu',
  preparing: 'Đang chuẩn bị',
  submitted: 'Đã nộp',
  accepted: 'Được nhận',
  rejected: 'Bị từ chối',
  career: 'Sự nghiệp',
  study: 'Học tập',
  health: 'Sức khỏe',
  finance: 'Tài chính',
  relationship: 'Các mối quan hệ',
  personal: 'Cá nhân',
  'not-started': 'Chưa bắt đầu',
  'in-progress': 'Đang làm',
  daily: 'Hằng ngày',
  weekly: 'Hằng tuần',
  movie: 'Phim',
  series: 'Series',
  anime: 'Anime',
  podcast: 'Podcast',
  music: 'Nhạc',
  game: 'Game',
  planned: 'Dự định',
  diary: 'Nhật ký',
  monthly: 'Hằng tháng',
  yearly: 'Hằng năm',
  education: 'Học tập',
  work: 'Công việc',
  travel: 'Du lịch',
  achievement: 'Thành tích',
  todo: 'Chưa học',
  learning: 'Đang học',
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
  /** Nhãn trạng thái ngắn trên card (vd "Đang làm"). Bỏ trống: card không có nhãn. */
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
    summary: (e) => join(d(e).university, d(e).program, `Hạn ${d(e).deadline}`),
    badge: status,
    dateKey: 'deadline',
  },
  goals: { facets: ['area', 'status'], summary: (e) => join(labelOf(d(e).area)), badge: status, dateKey: 'period' },
  habits: { facets: ['frequency'], summary: (e) => join(labelOf(d(e).frequency)), dateKey: 'startDate' },
  books: { facets: ['status'], summary: (e) => join(d(e).author, d(e).genre), badge: status, dateKey: 'finishedDate' },
  media: { facets: ['kind', 'status'], summary: (e) => join(labelOf(d(e).kind)), badge: status, dateKey: 'date' },
  travel: {
    facets: [],
    summary: (e) => join(`${d(e).place}, ${d(e).country}`, `${d(e).startDate} đến ${d(e).endDate}`),
    dateKey: 'startDate',
  },
  bookmarks: { facets: [], summary: (e) => join(d(e).description, d(e).category) },
  quotes: { facets: [], summary: (e) => join(d(e).author, d(e).source) },
  journal: { facets: ['kind'], summary: (e) => join(labelOf(d(e).kind), d(e).mood), dateKey: 'date' },
  reviews: { facets: ['kind'], summary: (e) => join(d(e).period, labelOf(d(e).kind)) },
  people: { facets: [], summary: (e) => join(d(e).relationship) },
  timeline: { facets: ['category'], summary: (e) => join(labelOf(d(e).category), d(e).description), dateKey: 'date' },
  achievements: { facets: [], summary: (e) => join(d(e).issuer), dateKey: 'date' },
}
/* eslint-enable @typescript-eslint/no-explicit-any */
