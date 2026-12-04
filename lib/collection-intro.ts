import type { CollectionName } from '@/lib/schemas/collections'

// Một câu giới thiệu dưới tiêu đề trang danh sách: nói collection chứa gì (mô tả cấu trúc, không phải số liệu).
export const COLLECTION_INTRO: Partial<Record<CollectionName, string>> = {
  projects: 'What I am building and have built, with the stack and status.',
  papers: 'Paper notes: summary, key ideas, strengths and weaknesses.',
  experiments: 'Experiment log: hypothesis, setup, results and conclusion.',
  concepts: 'Machine learning concepts, explained briefly with formulas.',
  learning: 'Courses, textbooks and my progress.',
  blog: 'Longer writing about what I have learned.',
  goals: 'Yearly goals, measured by concrete key results.',
  books: 'Books I have read and am reading, with my thoughts.',
  media: 'Films, podcasts and videos worth remembering.',
  travel: 'Trips and what stayed with me.',
  photos: 'Photos I want to keep, each with a few words.',
  bookmarks: 'Links worth keeping, grouped by topic.',
  quotes: 'Lines worth remembering, with who said them.',
  timeline: 'Milestones, in order.',
  achievements: 'Certificates, awards and milestones.',
}
