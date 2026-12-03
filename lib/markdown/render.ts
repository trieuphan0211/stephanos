import rehypeKatex from 'rehype-katex'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'
import { rehypeDropEmptyListItems, rehypeMermaidPassthrough, rehypeSafeUrls, remarkWikiLinks } from './plugins'

// Markdown THUẦN (không MDX): không chạy code lấy từ DB/storage.
// Raw HTML trong Markdown bị bỏ (allowDangerousHtml mặc định false), kể cả comment <!-- MẪU -->.
const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkMath)
  .use(remarkWikiLinks)
  .use(remarkRehype)
  .use(rehypeSafeUrls)
  .use(rehypeDropEmptyListItems)
  .use(rehypeMermaidPassthrough)
  .use(rehypeKatex) // công thức lỗi được hiển thị dạng lỗi, không làm hỏng trang
  .use(rehypePrettyCode, {
    theme: { light: 'github-light', dark: 'github-dark' },
    keepBackground: false,
    defaultLang: { block: 'plaintext' },
  })
  .use(rehypeStringify)

/**
 * Markdown → HTML (đã lọc).
 * @param wikiAllowed slug concept được phép tạo link (trang public: chỉ concept công khai). Bỏ trống = link tất cả.
 * @param linkBase tiền tố đường dẫn của wiki-link: '' cho trang public, '/me' cho sổ tay riêng.
 */
export async function renderMarkdown(markdown: string, opts: { wikiAllowed?: Iterable<string>; linkBase?: string } = {}): Promise<string> {
  const file = await processor.process({
    value: markdown,
    data: { wikiAllowed: opts.wikiAllowed ? new Set(opts.wikiAllowed) : undefined, linkBase: opts.linkBase ?? '' },
  })
  return String(file)
}
