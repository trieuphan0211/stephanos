import 'katex/dist/katex.min.css'
import { ProseEnhancer } from '@/components/ProseEnhancer'

/** HTML đã được pipeline server lọc (không raw HTML, không URL nguy hiểm). */
export function Markdown({ html }: { html: string }) {
  if (!html.trim()) return null
  return (
    <>
      <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      <ProseEnhancer />
    </>
  )
}
