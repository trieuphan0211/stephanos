/**
 * Đọc token màu (oklch) từ CSS và đổi sang rgba để thư viện vẽ (Chart.js, Mermaid) dùng được:
 * bộ xử lý màu của chúng không hiểu oklch(). Vẽ thử 1px lên canvas rồi đọc lại. Chỉ chạy ở client.
 */
export function cssTokenReader(): (name: string) => string {
  const s = getComputedStyle(document.documentElement)
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  return (name: string) => {
    const raw = s.getPropertyValue(name).trim()
    if (!ctx || !raw) return raw
    ctx.clearRect(0, 0, 1, 1)
    ctx.fillStyle = raw
    ctx.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data
    return `rgba(${r}, ${g}, ${b}, ${((a ?? 255) / 255).toFixed(3)})`
  }
}
