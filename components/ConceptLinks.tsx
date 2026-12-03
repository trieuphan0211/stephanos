import Link from 'next/link'
import type { Route } from 'next'
import type { EntryLink } from '@/lib/public'
import { entryHref } from '@/lib/entry-href'
import { COLLECTIONS } from '@/lib/schemas/collections'

// Liên kết của một concept (kiểu Zettelkasten):
//  - "Khái niệm liên quan": các concept ghi trong `related` của chính nó.
//  - "Được nhắc tới ở": backlinks, tức các entry khác trỏ về concept này (tính bằng SQL, chỉ entry công khai).

function LinkList({ items, showKind, base }: { items: EntryLink[]; showKind: boolean; base: string }) {
  return (
    <ul className="grid border-t border-border">
      {items.map((i) => (
        <li key={`${i.collection}/${i.slug}`} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-border py-3">
          <Link
            href={(base ? `${base}/${i.collection}/${i.slug}` : entryHref(i.collection, i.slug)) as Route}
            className="font-medium text-foreground"
          >
            {i.title}
          </Link>
          {showKind && <span className="text-sm text-muted-foreground">{COLLECTIONS[i.collection].label}</span>}
        </li>
      ))}
    </ul>
  )
}

/** `base`: tiền tố đường dẫn ('' trang public, '/me' sổ tay riêng). */
export function ConceptLinks({ related, backlinks, base = '' }: { related: EntryLink[]; backlinks: EntryLink[]; base?: string }) {
  return (
    <div className="grid min-w-0 max-w-prose grid-cols-1 gap-12">
      {related.length > 0 && (
        <section aria-labelledby="related" className="min-w-0">
          <h2 id="related" className="mb-4 text-2xl">
            Khái niệm liên quan
          </h2>
          <LinkList items={related} showKind={false} base={base} />
        </section>
      )}
      <section aria-labelledby="backlinks" className="min-w-0">
        <h2 id="backlinks" className="mb-4 text-2xl">
          Được nhắc tới ở
        </h2>
        {backlinks.length > 0 ? (
          <LinkList items={backlinks} showKind base={base} />
        ) : (
          <p className="text-muted-foreground">Chưa có ghi chú nào khác trỏ về khái niệm này.</p>
        )}
      </section>
    </div>
  )
}
