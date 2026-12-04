import 'server-only'

/** Mã hóa email / số điện thoại trước khi truyền xuống ContactLinks (đảo chuỗi rồi base64). */
export function encodeContact(s?: string): string | undefined {
  return s ? Buffer.from([...s].reverse().join(''), 'utf8').toString('base64') : undefined
}
