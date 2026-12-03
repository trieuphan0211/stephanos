import rehypeKatex from 'rehype-katex'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { rehypeMermaidPassthrough, rehypeSafeUrls, remarkWikiLinks } from './plugins'

// Markdown THUẦN (không MDX): không chạy code lấy từ DB/storage.
// Raw HTML trong Markdown bị bỏ (allowDangerousHtml mặc định false), kể cả comment <!-- MẪU -->.
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkWikiLinks)
  .use(remarkRehype)
  .use(rehypeSafeUrls)
  .use(rehypeMermaidPassthrough)
  .use(rehypeKatex) // công thức lỗi được hiển thị dạng lỗi, không làm hỏng trang
  .use(rehypePrettyCode, {
    theme: { light: 'github-light', dark: 'github-dark' },
    keepBackground: false,
    defaultLang: { block: 'plaintext' },
  })
  .use(rehypeStringify)

/** Markdown → HTML (đã lọc). */
export async function renderMarkdown(markdown: string): Promise<string> {
  return String(await processor.process(markdown))
}
