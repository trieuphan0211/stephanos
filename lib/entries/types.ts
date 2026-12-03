import type { CollectionName, EntryData } from '@/lib/schemas/collections'

/** Entry dạng danh sách (không kèm thân bài). */
export type EntrySummary<C extends CollectionName = CollectionName> = {
  id: string
  collection: C
  slug: string
  title: string
  tags: string[]
  private: boolean
  draft: boolean
  date: string | null
  data: EntryData<C>
  updatedAt: Date
}

/** Entry đầy đủ (kèm thân bài Markdown). */
export type Entry<C extends CollectionName = CollectionName> = EntrySummary<C> & { body: string }
