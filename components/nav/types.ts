/** Dữ liệu menu công khai, tính ở server (navFor('public')) rồi truyền xuống client. */
export type NavLink = { href: string; label: string; desc?: string }
export type NavGroup = { key: string; label: string; links: NavLink[] }
