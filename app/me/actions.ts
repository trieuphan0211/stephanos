'use server'

import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import type { Route } from 'next'
import { requireOwner } from '@/lib/auth/server'
import { saveEntry } from '@/lib/entries/write'
import { todayVN } from '@/lib/today'
import { getVisibleEntry } from '@/lib/visibility'

// Action của sổ tay riêng. Mọi action bắt đầu bằng requireOwner(); journal luôn riêng tư.

export type NoteState = { ok?: boolean; error?: string } | undefined

const TIME = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

/** Ghi nhanh: một entry journal loại "ý tưởng"; tiêu đề là dòng đầu (cắt 60 ký tự). */
export async function quickNoteAction(_prev: NoteState, form: FormData): Promise<NoteState> {
  await requireOwner()
  const text = String(form.get('text') ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
  if (!text) return { error: 'Chưa có gì để lưu.' }
  const first = text.split('\n')[0]!.replace(/^#+\s*/, '')
  const title = first.length > 60 ? `${first.slice(0, 59)}…` : first
  const now = new Date()
  const day = todayVN(now)
  try {
    await saveEntry({
      collection: 'journal',
      frontmatter: { title, slug: `${day}-ghi-nhanh-${TIME.format(now).replaceAll(':', '')}`, private: true, date: day, kind: 'idea', tags: [] },
      body: text,
    })
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) }
  }
  updateTag('entries')
  updateTag('entries:journal')
  return { ok: true }
}

/** Mở nhật ký hôm nay (slug = ngày), tạo trống nếu chưa có, rồi chuyển tới trang sửa. */
export async function todayJournalAction(): Promise<void> {
  const owner = await requireOwner()
  const day = todayVN()
  if (!(await getVisibleEntry('journal', day, owner))) {
    const [y, m, d] = day.split('-')
    await saveEntry({
      collection: 'journal',
      frontmatter: { title: `Nhật ký ${d}/${m}/${y}`, slug: day, private: true, date: day, kind: 'diary', tags: [] },
      body: '',
    })
    updateTag('entries')
    updateTag('entries:journal')
  }
  redirect(`/me/journal/${day}/edit` as Route)
}
