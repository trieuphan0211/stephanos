# Dự án: Stephanos
**Stephanos**, sổ tay của Phan Ngọc Triệu (Stephen).

"Stephanos" là gốc Hy Lạp của tên Stephen, nghĩa là *vòng nguyệt quế*, thứ trao cho người chiến thắng. "Ngọc" trong tên tiếng Việt của tôi là *ngọc bích*. Stephanos là nơi lưu **mọi thứ về tôi** (công việc, học thuật và cuộc sống), những "vòng nguyệt quế" và "viên ngọc" tôi gom góp trên hành trình.

Tôi là developer đang chuẩn bị học thạc sĩ AI. Trang này lưu dự án, ghi chú đọc paper, nhật ký thí nghiệm ML, tài liệu học, hồ sơ, blog, mục tiêu, thói quen, sách, phim, chuyến đi, các mốc đời, nhật ký cá nhân và hồ sơ xin học thạc sĩ.

Làm theo từng giai đoạn bên dưới. **Hết mỗi giai đoạn thì dừng lại**, chạy `npm run build` để kiểm tra không lỗi, tóm tắt đã làm gì, rồi chờ tôi xác nhận mới làm tiếp. Trước khi code, hãy lưu toàn bộ prompt này vào `PLAN.md` và đưa tôi xem kế hoạch tổng thể.

> ⚠️ **Lưu ý:** Phần prompt gốc dưới đây mô tả bản trang tĩnh. Nhiều điểm (Velite, `output: 'export'`, Pagefind, MDX, `data/*.json` là nguồn dữ liệu, các giai đoạn) đã được **thay thế** bởi mục [Thay đổi kiến trúc](#thay-đổi-kiến-trúc-đã-chốt-2026-12-03) ở cuối file. Khi hai phần mâu thuẫn, mục đó được ưu tiên.

# Công nghệ
- **Next.js** (bản mới nhất), **App Router**, React Server Components, TypeScript strict. Tên package: `stephanos`
- **Xuất trang tĩnh**: `output: 'export'` trong `next.config`, build ra thư mục `out/`. Mọi route động dùng `generateStaticParams`
- **Nội dung**: Markdown/MDX trong `content/`, xử lý bằng **Velite** (schema kiểu Zod, sinh dữ liệu có type). Trước khi dùng, kiểm tra Velite còn được bảo trì và tương thích bản Next hiện tại. Nếu không, dùng `gray-matter` + Zod + `next-mdx-remote` và báo tôi
- **CSS thuần + design tokens** (CSS variables) trong `app/styles/tokens.css`, kết hợp CSS Modules cho từng component. **Không dùng Tailwind**
- Giao diện thiết kế bằng skill **hallmark** (đã cài trong `.claude/skills/hallmark`)
- `remark-math` + `rehype-katex` cho công thức toán
- `rehype-pretty-code` (Shiki) để highlight code
- Mermaid render bằng Client Component
- `react-chartjs-2` + Chart.js cho biểu đồ (Client Component)
- `next-themes` cho chế độ sáng/tối
- Pagefind để tìm kiếm, index thư mục `out/` sau khi build
- Ảnh: `next/image` với `unoptimized: true` (vì xuất tĩnh), ảnh tự nén trước khi đưa vào
- Mã nguồn trên GitHub, repo private tên `stephanos`, deploy lên Vercel

# Cấu trúc thư mục
```
stephanos/
├── app/
│   ├── (work)/        projects, papers, experiments, concepts, learning, roadmap, blog, masters
│   ├── (life)/        life, goals, habits, books, media, travel, bookmarks, quotes, journal, reviews, people
│   ├── (me)/          about, timeline, achievements
│   ├── tags/[tag]/
│   ├── year/[year]/
│   ├── rss.xml/route.ts   (force-static)
│   ├── layout.tsx
│   ├── page.tsx
│   └── styles/
├── components/
├── content/           mỗi collection một thư mục .md/.mdx
├── data/              profile.json, roadmap.yaml, habit-log.json
├── lib/               visibility.ts, content.ts, backlinks.ts
├── public/files/
├── scripts/           new.ts, backup.ts, check-private.ts
├── templates/
└── velite.config.ts
```

# Cấu trúc menu: 3 khu vực
- **Công việc & Học thuật**: Dự án · Papers · Thí nghiệm · Khái niệm · Học tập · Roadmap · Blog · Thạc sĩ 🔒
- **Cuộc sống**: Tổng quan · Mục tiêu · Thói quen 🔒 · Sách · Media · Du lịch · Bookmarks · Quotes · Nhật ký 🔒 · Tổng kết 🔒 · Mọi người 🔒
- **Về tôi**: Hồ sơ · Timeline · Thành tích

# Collections và schema
Mọi collection đều có: `title`, `slug` (tự sinh), `tags: string[]`, `private: boolean` (mặc định false), `draft: boolean` (mặc định false).

## Công việc & Học thuật
1. **projects**: `status` (idea | doing | done | paused), `tech[]`, `repo?`, `demo?`, `startDate`, `endDate?`, `relatedPapers[]?`
2. **papers**: `authors[]`, `year`, `venue?`, `arxiv?`, `pdf?`, `code?`, `status` (to-read | reading | read), `rating?` (1–5), `topics[]`, `bibtex?`. Mẫu thân bài: Tóm tắt 3 câu / Ý tưởng chính / Điểm hay – chưa ổn / Câu hỏi mở & ý tưởng nghiên cứu
3. **experiments**: `date`, `hypothesis`, `dataset`, `model`, `hyperparams` (record), `metrics` (record số), `result` (success | fail | inconclusive), `notebook?`, `wandb?`, `relatedProject?`, `relatedPapers[]?`
4. **concepts** (kiểu Zettelkasten): `aliases[]?`, `related[]` (slug concept khác), `field` (math | ml | dl | nlp | cv | rl | other)
5. **learning**: `type` (course | book | note), `source?`, `url?`, `progress` (0–100), `roadmapNode?`
6. **roadmap**: file `data/roadmap.yaml`, cây kỹ năng AI (Toán nền tảng → ML cổ điển → Deep Learning → chuyên ngành). Mỗi node có `id`, `title`, `parent?`, `status` (todo | learning | done)
7. **blog**: `pubDate`, `description`, `kind` (post | til)
8. **masters** (luôn private): `university`, `program`, `country`, `deadline`, `requirements[]`, `professors[]?`, `status` (researching | preparing | submitted | accepted | rejected), `scholarship?`

## Cuộc sống
9. **goals** (kiểu OKR): `period` (vd "2026", "2026-Q4"), `area` (career | study | health | finance | relationship | personal), `keyResults[]` (`text`, `progress` 0–100), `status`
10. **habits** (luôn private): `name`, `frequency` (daily | weekly), `startDate`. Log riêng trong `data/habit-log.json` (ngày → danh sách habit đã làm)
11. **books** (mọi thể loại): `author`, `status` (to-read | reading | read | dropped), `rating?`, `finishedDate?`, `genre`, `quotes[]?`
12. **media** (phim, series, anime, podcast, nhạc, game): `kind`, `status`, `rating?`, `date?`. Ghi cảm nhận ở thân bài
13. **travel**: `place`, `country`, `startDate`, `endDate`, `photos[]?`, `highlights[]`
14. **bookmarks**: `url`, `category`, `description`
15. **quotes**: `author?`, `source?`
16. **journal** (luôn private): `date`, `kind` (diary | idea), `mood?`
17. **reviews** (luôn private): `period`, `kind` (weekly | monthly | yearly). Mẫu thân bài: Đã làm được / Chưa được / Học được gì / Kỳ tới tập trung vào gì
18. **people** (luôn private): `relationship`, `howWeMet?`, `notes`. Không có trường số điện thoại hay địa chỉ

## Về tôi
19. **profile**: file `data/profile.json`: `name: "Phan Ngọc Triệu"`, `englishName: "Stephen"`, giới thiệu, research interests, kỹ năng (tên + mức độ), kinh nghiệm, học vấn, publications, mục tiêu ngắn/dài hạn, mạng xã hội, đường dẫn CV PDF, mục "Now" (đang học / đọc / làm gì)
20. **timeline**: `date`, `category` (education | work | personal | travel | achievement), `description`, `image?`
21. **achievements**: `date`, `issuer?`, `credentialUrl?`, `file?`. Đây là những "vòng nguyệt quế" của Stephanos, hãy cho chúng một chỗ trang trọng trên trang

# Riêng tư
- Trong `lib/visibility.ts`, viết `getVisible(collection)`: khi `process.env.NODE_ENV === 'production'` thì loại bỏ mọi entry có `private: true` hoặc `draft: true`, và loại bỏ toàn bộ các collection luôn private: `masters`, `habits`, `journal`, `reviews`, `people`
- Các route của collection private: trong production, `generateStaticParams` trả về mảng rỗng và trang danh sách gọi `notFound()`, để không sinh ra HTML nào
- Biến môi trường `NEXT_PUBLIC_SECTIONS` (vd `work,about`) để tôi chọn khu vực nào được công khai. Khu vực không có trong danh sách chỉ hiện khi chạy `npm run dev`
- Khi dev thì hiện tất cả, có icon 🔒 cho mục private
- Menu, trang tag, `/year/[year]`, RSS, sitemap và Pagefind **không được** chứa nội dung private trong bản production
- **Không bao giờ** tạo trường cho mật khẩu, số CCCD/hộ chiếu, số tài khoản ngân hàng. README có mục cảnh báo về việc này
- Script `npm run check:private`: build production rồi quét `out/` (cả HTML, JSON, file RSC `.txt` và index Pagefind) để chắc chắn không còn slug hay tiêu đề nào của nội dung private

# Trang và tính năng
- **Trang chủ**: tên "Stephanos" và dòng phụ "sổ tay của Phan Ngọc Triệu". Hai khối "Công việc & Học thuật" (dự án đang làm, paper đang đọc, thí nghiệm gần nhất, bài blog mới, tiến độ roadmap) và "Cuộc sống" (mục tiêu năm nay, sách đang đọc, chuyến đi gần nhất)
- **Danh sách và chi tiết** cho mỗi collection, có lọc theo status/type/tag (lọc phía client bằng Client Component nhỏ, dữ liệu vẫn render tĩnh)
- **Papers**: lọc theo topic/status/year, nút "Copy BibTeX"
- **Experiments**: bảng so sánh metrics giữa các thí nghiệm, biểu đồ
- **Concepts**: concept liên quan và **backlinks** (tính lúc build trong `lib/backlinks.ts`: entry nào ở mọi collection nhắc tới concept này trong `related`, `topics` hoặc `tags`)
- **Roadmap**: dạng cây, có % hoàn thành, mỗi node liệt kê learning/papers/projects gắn với nó
- **`/life`**: tổng quan cuộc sống, lưới habit kiểu GitHub contribution (chỉ hiện khi dev)
- **`/timeline`**: dòng thời gian dọc, lọc theo category
- **`/year/[year]`**: trang tổng kết năm tên **"Stephanos [năm]"**, tự gom mọi thứ trong năm (dự án, papers, sách, phim, chuyến đi, thành tích, bài viết)
- **`/tags/[tag]`**: gom mọi loại nội dung có tag đó
- **`/about`**: CV kiểu học thuật, nút tải PDF, mục "Now"
- Tìm kiếm Pagefind ở header (Client Component nạp `/pagefind/pagefind.js` khi người dùng mở ô tìm kiếm)
- `metadata` và Open Graph cho mọi trang, sitemap, RSS cho blog
- Responsive tốt trên điện thoại, copy-to-clipboard cho các khối code
- Favicon và logo: vòng nguyệt quế tối giản dạng SVG

# Giao diện: dùng skill Hallmark
**Ý tưởng thiết kế:** Stephanos là "sổ tay nghiên cứu cá nhân", vừa kỹ thuật vừa có hơi thở đời sống. Lấy cảm hứng từ hai hình ảnh trong tên tôi:
- **Vòng nguyệt quế** (Stephanos): logo, dấu hiệu cho thành tích và các mốc quan trọng
- **Ngọc bích** (Ngọc): màu xanh ngọc làm màu nhấn chủ đạo

Giữ tinh tế, tiết chế, không sến, không lạm dụng họa tiết. Ưu tiên dễ đọc vì đây là nơi tôi đọc và viết mỗi ngày.

Quy trình:
1. Giai đoạn 1–3 chỉ làm chức năng, HTML đúng cấu trúc, style tối giản.
2. **Giai đoạn 4 (Thiết kế)**:
   - Dùng hallmark thiết kế trang chủ trước. Đọc `data/profile.json` và nội dung mẫu để lấy nội dung thật, không bịa.
   - Đưa tôi xem 3 theme hallmark đề xuất, có tính đến ý tưởng ngọc bích + nguyệt quế, **chờ tôi chọn**.
   - Hallmark xuất HTML/CSS. Sau khi chọn, chuyển thành: `tokens.css` (màu, font qua `next/font`, spacing, radius, cả sáng và tối, gắn với `next-themes`), `app/layout.tsx`, logo SVG vòng nguyệt quế, và các React component dùng chung kèm CSS Module: Card, Badge, TagList, Table, Timeline, HabitGrid, PaperItem, ExperimentTable, ProgressBar, SectionNav, AchievementLaurel. Mặc định là Server Component, chỉ dùng `"use client"` khi thật sự cần.
   - Áp dụng cho mọi trang, giữ đúng các quy tắc Floor của hallmark (tương phản, focus, reduced motion, không bịa nội dung, không vỡ layout trên điện thoại).
3. Từ giai đoạn 4 trở đi, cuối mỗi giai đoạn: `npm run build`, chạy `/hallmark audit` trên các trang chính trong `out/` và sửa hết lỗi mức Floor.
4. Trang nhiều dữ liệu (bảng experiments, roadmap, lưới habit, timeline) ưu tiên dễ đọc hơn trang trí.

# File đính kèm và tiện ích
- Ảnh, PDF, chứng chỉ để trong `public/files/<collection>/`, đặt tên kiểu `yyyy-mm-dd-ten-file.ext`
- Thư mục `templates/` chứa file mẫu trống cho từng collection
- Script `npm run new <collection> "<tiêu đề>"`: tạo file mới từ template, tự điền ngày hôm nay và slug
- Script `npm run backup`: nén `content/`, `data/`, `public/files/` thành `stephanos-backup-yyyy-mm-dd.zip`
- `npm run build` chạy theo thứ tự: velite → next build → pagefind

# Nội dung mẫu
Tạo 1–2 file mẫu cho mỗi collection, ví dụ: paper "Attention Is All You Need", concept "Self-Attention" có công thức KaTeX, một thí nghiệm fine-tune nhỏ, project chính là **Stephanos**, một mục tiêu năm 2026, một cuốn sách, mốc timeline "Khởi động Stephanos" ngày 2026-12-03. Mỗi file mẫu ghi rõ `{/* MẪU: thay bằng nội dung thật */}` (MDX) hoặc `<!-- MẪU -->` (MD).

# Giai đoạn
1. Khởi tạo Next.js (App Router, TypeScript, `output: 'export'`), layout tối giản, menu 3 khu vực, `profile.json` + trang Hồ sơ
2. Velite với toàn bộ schema, `lib/visibility.ts`, `NEXT_PUBLIC_SECTIONS`, nội dung mẫu, `templates/`
3. Trang danh sách + chi tiết cho mọi collection (`generateStaticParams`), trang tag
4. **Thiết kế bằng hallmark** (như mô tả ở trên)
5. Tính năng nghiên cứu: papers (BibTeX), experiments (bảng + biểu đồ), concepts (backlinks), KaTeX, Mermaid
6. Roadmap, `/life` + lưới habit, `/timeline`, `/year/[year]`, trang chủ đầy đủ
7. Pagefind, dark mode, RSS, sitemap, scripts `new` / `backup` / `check:private`, tối ưu mobile
8. `README.md` tiêu đề "Stephanos": ý nghĩa cái tên, cách thêm nội dung, chạy local, quy tắc riêng tư, cảnh báo dữ liệu nhạy cảm, deploy lên Vercel

# Quy tắc làm việc
- Code sạch, chia component hợp lý, comment tiếng Việt ở chỗ quan trọng
- Ưu tiên Server Component, chỉ dùng Client Component cho phần tương tác
- Không thêm thư viện khi không cần thiết
- Commit git sau mỗi giai đoạn, message rõ ràng
- Hỏi tôi khi có lựa chọn quan trọng chưa rõ

---

# Thay đổi kiến trúc (đã chốt 2026-12-03)

Bản online có PostgreSQL. Mục này **thay thế** các phần tương ứng ở trên.

## Context
Repo `D:\stephanos` gần như trống: 1 commit, `README.md` UTF-16, remote `origin` = github.com/trieuphan0211/stephanos. Prompt gốc mô tả một trang tĩnh (`output: 'export'` + Velite). Sau đó bạn đổi yêu cầu: **lưu bằng PostgreSQL, thêm và sửa được online từ mọi nơi**. Vì vậy ứng dụng giờ là Next.js chạy server trên Vercel, có trang `/admin` cần đăng nhập. Các quy tắc riêng tư giữ nguyên tinh thần nhưng được kiểm tra **lúc chạy**, không chỉ lúc build.

Quy trình mỗi giai đoạn: `npm run build` → tóm tắt → commit + **push origin/main** → dừng chờ bạn xác nhận. Bước đầu tiên: lưu nguyên văn prompt gốc vào `PLAN.md`, kèm mục "Thay đổi kiến trúc" ghi các quyết định dưới đây.

## Quyết định đã chốt
| Hạng mục | Lựa chọn |
|---|---|
| Framework | Next.js 16.5, App Router, TS strict, **bỏ `output: 'export'`**, deploy Vercel |
| Database | PostgreSQL + **Drizzle** (0.45 + drizzle-kit), driver `postgres` (postgres.js). Local: PostgreSQL 18 đã có trên máy (`C:\Program Files\PostgreSQL\18`). Online: **Neon** |
| Thân bài Markdown | File `.md` trong **Supabase Storage**, bucket private `content` (`<collection>/<slug>.md`). Postgres lưu metadata, `bodyPath` và **bản cache** của thân bài |
| File tải lên | Cũng ở **Supabase Storage**: bucket `public` và bucket `private` (private chỉ mở qua link ký, hạn ngắn) |
| Đăng nhập | **GitHub OAuth** qua **better-auth** (Auth.js đã nhập vào better-auth; next-auth v5 vẫn đang beta). Chỉ cho phép GitHub user ID của bạn (`OWNER_GITHUB_ID`) |
| `NEXT_PUBLIC_SECTIONS` | Không đặt thì mặc định `work,life,about` |
| Hallmark | **Bắt buộc dùng hallmark để thiết kế UI ở GĐ5.** GĐ1–4 chỉ làm chức năng với style tối giản. Skill hiện chưa cài; đầu GĐ5 nếu vẫn chưa có `.claude/skills/hallmark` thì dừng hẳn chờ bạn cài, không tự thiết kế thay |

## Những phần của prompt gốc thay đổi theo
- **Velite → bỏ.** Schema mỗi collection viết bằng Zod trong `lib/schemas/`. Bộ schema này dùng chung cho validate, form admin và kiểu TypeScript.
- **MDX → Markdown thuần** render bằng unified (`remark-gfm`, `remark-math` + `rehype-katex`, `rehype-pretty-code`). Khối ```` ```mermaid ```` được render bằng Client Component. Không chạy MDX từ dữ liệu online, để tránh chạy code lấy từ DB/Storage. Mẫu đánh dấu bằng `<!-- MẪU -->`.
- **Pagefind → full-text search của Postgres** (`tsvector` + `unaccent` cho tiếng Việt), qua route `/api/search` có lọc visibility. Pagefind cần HTML tĩnh nên không dùng được nữa.
- `data/profile.json`, `roadmap.yaml`, `habit-log.json` chỉ còn là **dữ liệu seed**. Dữ liệu thật nằm trong DB và sửa được trong admin.
- `npm run new` → nút "Tạo mới" trong admin, điền sẵn nội dung từ `templates/<collection>.md`. Vẫn giữ script CLI mỏng gọi cùng hàm tạo.
- `next/image` bật tối ưu, kèm `remotePatterns` cho domain Supabase (chỉ ảnh public).

## Kiến trúc dữ liệu (`db/schema.ts`)
- `entries`: `id`, `collection`, `slug` (unique theo collection), `title`, `tags text[]`, `private`, `draft`, `date` (ngày chính, dùng cho `/year`), `data jsonb` (các trường riêng của collection, validate bằng Zod), `bodyPath`, `body` (cache), `bodyEtag`, `search tsvector` (generated), `createdAt`, `updatedAt`. Dùng một bảng chung cho 18 collection: form admin, trang tag, `/year` và backlinks chỉ cần một truy vấn.
- `profile` (1 dòng, jsonb), `roadmap_nodes` (`id`, `title`, `parentId`, `status`, `order`), `habit_logs` (`date`, `habitSlug`), `files` (`bucket`, `path`, `entryId?`, `mime`, `size`, `private`).
- Các bảng của better-auth (user, session, account) qua Drizzle adapter.
- Migration bằng `drizzle-kit generate` và `migrate`. Seed bằng `npm run db:seed`.

## Riêng tư (`lib/visibility.ts`)
- `getVisible(collection, viewer)`, trong đó `viewer` là `'public' | 'owner'`. Với `public`: loại `private`/`draft`, loại cả 5 collection luôn private (`masters, habits, journal, reviews, people`) và các khu vực không có trong `NEXT_PUBLIC_SECTIONS`. Với `owner`: trả về tất cả, có cờ 🔒.
- **Quy tắc cache:** chỉ hàm public mới được cache (`"use cache"` + `cacheTag(collection)`, admin lưu thì gọi `revalidateTag`). Mọi dữ liệu dành cho owner đều chạy động, `no-store`, **không bao giờ đi qua hàm có cache**.
- Cây route public chỉ gọi viewer `public`. Route của collection private trả về `notFound()` với khách. Bạn xem và sửa đầy đủ (kèm 🔒) dưới `/admin/...` (dynamic, `noindex`, middleware kiểm tra session và chặn ở server).
- Menu, tag, `/year`, RSS, sitemap, search đều dùng viewer `public`.
- File private: bucket `private`, chỉ cấp signed URL (hạn khoảng 5 phút) cho owner.
- Không có trường nào cho mật khẩu, CCCD/hộ chiếu, số tài khoản, số điện thoại hay địa chỉ.

## Supabase Storage (`lib/storage/`)
- Ba bucket: `content` (private, chứa file `.md`), `public` (ảnh/PDF công khai) và `private` (chứng chỉ, file riêng tư). Server truy cập bằng `@supabase/supabase-js` với service role key. Key này chỉ nằm ở server, không bao giờ gửi xuống client. Không dùng Supabase Auth.
- Lưu trong admin: upload `<collection>/<slug>.md` (upsert), cập nhật `body` cache và `bodyEtag`, rồi `revalidateTag`. Đổi slug thì `move` file. Xóa entry thì xóa file.
- Trang public đọc từ `body` cache trong Postgres, không gọi Storage mỗi request.
- Nếu bạn sửa file `.md` trực tiếp trên dashboard Supabase: có nút "Đồng bộ" trong admin, và Vercel Cron chạy hằng ngày `/api/cron/sync` (bảo vệ bằng `CRON_SECRET`) để so etag rồi cập nhật cache. Cron này cũng giữ project Supabase gói miễn phí không bị tạm dừng sau 7 ngày không hoạt động.
- Interface `BodyStore`/`FileStore` có hai bản cài đặt: `supabase` và `local` (thư mục `.local-content/`). Khi dev có thể chạy offline mà chưa cần credentials.

## Các giai đoạn
1. **Khởi tạo**: `create-next-app` (TS, App Router, không Tailwind), đặt tên package `stephanos`, `app/styles/tokens.css` tối giản, layout + `SectionNav` 3 khu vực, Drizzle + Postgres local, bảng `profile` + seed từ `data/profile.json`, trang `/about`. Viết `.env.example`. `.gitignore` gồm `.env*`, `.local-content`, `*.zip`.
2. **Tầng dữ liệu**: đủ bảng, Zod schema cho 18 collection, `lib/visibility.ts`, `lib/sections.ts`, `lib/content.ts`, `BodyStore`/`FileStore` bản local, nội dung mẫu (Attention Is All You Need, Self-Attention có KaTeX, thí nghiệm fine-tune, project Stephanos, mục tiêu 2026, sách, timeline "Khởi động Stephanos" 2026-12-03), `templates/`.
3. **Đăng nhập + admin + tích hợp**: better-auth GitHub (chỉ owner), middleware `/admin`, CRUD cho mọi collection (form sinh từ Zod schema, Server Actions có kiểm tra session), editor Markdown có xem trước, adapter Supabase cho thân bài (lưu + đồng bộ) và tải file lên bằng signed upload URL (vượt giới hạn body 4.5 MB của Vercel). Sửa profile, roadmap và habit log.
4. **Trang public**: danh sách và chi tiết cho mọi collection, bộ lọc client, `/tags/[tag]`, pipeline render Markdown, chế độ owner trong admin dùng lại cùng component.
5. **Thiết kế (hallmark)**: như prompt gốc. Đưa 3 theme ngọc bích + nguyệt quế để **chờ bạn chọn**, sau đó làm tokens sáng/tối, `next/font`, logo/favicon SVG và các component dùng chung kèm CSS Module, cả giao diện admin. Kết thúc bằng `/hallmark audit` trên trang chạy thật (`next start`) và sửa hết lỗi mức Floor.
6. **Tính năng nghiên cứu**: papers (lọc, Copy BibTeX), experiments (bảng so sánh + Chart.js), concepts (related + backlinks bằng truy vấn SQL trên `tags`/`data->'related'`/`data->'topics'`), Mermaid, nút copy cho code.
7. **Đời sống và tổng hợp**: roadmap dạng cây có % hoàn thành, `/life` + HabitGrid (chỉ owner), `/timeline`, `/year/[year]` "Stephanos [năm]", trang chủ đầy đủ.
8. **Hoàn thiện**: tìm kiếm Postgres trên header, `next-themes`, RSS (`rss.xml/route.ts`, cache + revalidate), `app/sitemap.ts`, metadata/OG, `check:private`, `backup` (`pg_dump` + tải toàn bộ 3 bucket Supabase, nén thành `stephanos-backup-yyyy-mm-dd.zip`), tối ưu mobile.
9. **Deploy + README**: tạo Neon (qua Vercel Marketplace), Supabase project + 3 bucket, GitHub OAuth app cho production, đặt env trên Vercel, cron. README "Stephanos": ý nghĩa cái tên, thêm nội dung, chạy local, quy tắc riêng tư, cảnh báo dữ liệu nhạy cảm, deploy.

## Quy tắc xuyên suốt
- Server Component là mặc định. Chỉ dùng `"use client"` cho bộ lọc, chart, mermaid, tìm kiếm, theme, nút copy, editor và upload.
- Mọi Server Action và route ghi dữ liệu đều kiểm tra session owner ở server, không dựa vào việc ẩn giao diện.
- Secrets chỉ nằm trong env (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `GITHUB_CLIENT_ID/SECRET`, `OWNER_GITHUB_ID`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`). Không commit `.env`.
- Comment tiếng Việt ở những chỗ quan trọng. Commit message rõ ràng, kèm dòng Co-Authored-By.

## Kiểm chứng
- Mỗi giai đoạn: `npm run build` không lỗi (kể cả typecheck), `npm run start`, mở thử các route mới.
- **`npm run check:private`**: seed DB test, build, `next start`, rồi với tư cách khách: (1) crawl mọi URL trong sitemap và trang chủ, tìm slug/tiêu đề private trong HTML và payload RSC; (2) gọi trực tiếp URL của từng entry private và collection luôn private, phải nhận 404; (3) kiểm tra `/api/search`, `rss.xml`, sitemap; (4) mở signed URL của file private khi không có session, phải bị từ chối. Bắt buộc pass trước khi deploy.
- Thử với `NEXT_PUBLIC_SECTIONS=work,about`: mọi route của khu vực Cuộc sống phải trả 404 cho khách.
- Kiểm tra `/admin` khi chưa đăng nhập và khi đăng nhập bằng một tài khoản GitHub khác: đều bị chặn.
- Storage: sửa bài trong admin → file `.md` trên Supabase đổi theo. Sửa trực tiếp trên dashboard → bấm "Đồng bộ" → trang public cập nhật. Khách không đọc được bucket `content` và `private` (thử URL trực tiếp, phải bị từ chối).
- Từ giai đoạn 5: `/hallmark audit`, không còn lỗi Floor.
