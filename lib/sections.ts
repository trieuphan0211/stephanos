// Nguồn sự thật duy nhất về 3 khu vực, các mục menu và collection nào luôn private.
// Menu, visibility, /tags, /year, sitemap... đều đọc từ đây.

export const SECTIONS = ['work', 'life', 'about'] as const
export type Section = (typeof SECTIONS)[number]

export const SECTION_LABEL: Record<Section, string> = {
  work: 'Work & Research',
  life: 'Life',
  about: 'About me',
}

// Collection nào luôn private được khai báo trong lib/schemas/collections.ts (alwaysPrivate).
// Cờ `private` trong NAV phải khớp với registry đó: lib/visibility.ts có kiểm tra lúc khởi động.

export type NavItem = {
  /** Đường dẫn của trang, vd "/projects". */
  href: `/${string}`
  label: string
  section: Section
  /** Mục chỉ owner thấy (🔒). */
  private?: boolean
}

export const NAV: readonly NavItem[] = [
  { href: '/projects', label: 'Projects', section: 'work' },
  { href: '/papers', label: 'Papers', section: 'work' },
  { href: '/experiments', label: 'Experiments', section: 'work' },
  { href: '/concepts', label: 'Concepts', section: 'work' },
  { href: '/learning', label: 'Learning', section: 'work' },
  { href: '/roadmap', label: 'Roadmap', section: 'work' },
  { href: '/blog', label: 'Blog', section: 'work' },
  { href: '/masters', label: "Master's", section: 'work', private: true },

  { href: '/life', label: 'Overview', section: 'life' },
  { href: '/goals', label: 'Goals', section: 'life' },
  { href: '/habits', label: 'Habits', section: 'life', private: true },
  { href: '/books', label: 'Books', section: 'life' },
  { href: '/media', label: 'Media', section: 'life' },
  { href: '/travel', label: 'Travel', section: 'life' },
  { href: '/photos', label: 'Photos', section: 'life' },
  { href: '/bookmarks', label: 'Bookmarks', section: 'life' },
  { href: '/quotes', label: 'Quotes', section: 'life' },
  { href: '/journal', label: 'Journal', section: 'life', private: true },
  { href: '/reviews', label: 'Reviews', section: 'life', private: true },
  { href: '/people', label: 'People', section: 'life', private: true },

  { href: '/about', label: 'Profile', section: 'about' },
  { href: '/timeline', label: 'Timeline', section: 'about' },
  { href: '/achievements', label: 'Achievements', section: 'about' },
]

/**
 * Các khu vực công khai cho khách, đọc từ NEXT_PUBLIC_SECTIONS (vd "work,about").
 * Bỏ trống → cả ba khu vực. Giá trị lạ bị bỏ qua.
 */
export function publicSections(raw = process.env.NEXT_PUBLIC_SECTIONS): Section[] {
  const parsed = (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is Section => (SECTIONS as readonly string[]).includes(s))
  return parsed.length > 0 ? parsed : [...SECTIONS]
}

export type Viewer = 'public' | 'owner'

/** Menu theo người xem: khách không thấy mục private hay khu vực bị ẩn. */
export function navFor(viewer: Viewer): Record<Section, NavItem[]> {
  const allowed = viewer === 'owner' ? SECTIONS : publicSections()
  const out = { work: [], life: [], about: [] } as Record<Section, NavItem[]>
  for (const item of NAV) {
    if (!allowed.includes(item.section)) continue
    if (item.private && viewer !== 'owner') continue
    out[item.section].push(item)
  }
  return out
}
