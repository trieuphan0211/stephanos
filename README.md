# Stephanos

Sổ tay học thuật và đời sống của Phan Ngọc Triệu: dự án, ghi chú đọc paper, khái niệm, thí nghiệm,
lộ trình học AI, sách, những chuyến đi và các mốc đáng nhớ. Trang công khai cho khách đọc; phần riêng tư
(nhật ký, thói quen, hồ sơ thạc sĩ...) nằm trong sổ tay riêng `/me`, chỉ chủ sổ tay thấy sau khi đăng nhập.

## Ý nghĩa cái tên

**Stephanos** (στέφανος) là gốc Hy Lạp của tên *Stephen*, nghĩa là **vòng nguyệt quế**, thứ được trao cho
người chiến thắng. "Ngọc" trong tên tiếng Việt là *ngọc bích*. Logo vì vậy là một vòng nguyệt quế màu
xanh ngọc, với một chấm sáng ở khoảng hở trên đỉnh: người được trao vòng. Sổ tay này gom những "vòng
nguyệt quế" và "viên ngọc" trên đường từ một web developer tới thạc sĩ AI.

## Ba khu vực của trang

| Khu vực | Đường dẫn | Ai thấy | Dùng để |
|---|---|---|---|
| Trang công khai | `/`, `/papers`, `/life`... | Mọi người | Đọc |
| Sổ tay riêng | `/me` | Chỉ chủ sổ tay | Dùng hằng ngày: đọc mọi thứ (kể cả riêng tư, nháp), ghi chép, sửa tại chỗ |
| Quản trị | `/admin` | Chỉ chủ sổ tay | Quản lý nội dung public: trang nào hiện, mục nào công khai, hồ sơ, roadmap, file |

### Trang công khai

| Khu vực | Mục |
|---|---|
| Công việc & Học thuật | Dự án, Papers, Thí nghiệm, Khái niệm, Học tập, Roadmap, Blog |
| Cuộc sống | Tổng quan (`/life`), Mục tiêu, Sách, Media, Du lịch, Bookmarks, Quotes |
| Về tôi | Hồ sơ (`/about`), Timeline, Thành tích |

Mỗi loại có giao diện theo chức năng của nó, không dùng chung một kiểu thẻ:

- **Danh sách**: papers là bảng tra cứu (tác giả, nơi công bố, năm); khái niệm là chỉ mục theo lĩnh vực;
  học tập có thanh tiến độ; blog kiểu tạp chí; sách là kệ theo trạng thái; mục tiêu có tiến độ từng kết quả
  then chốt; bookmarks mở thẳng link ngoài; quotes là câu trích chữ lớn; thành tích dạng huy hiệu.
- **Trang chi tiết**: paper có thẻ Trích dẫn (arXiv/PDF/Code, Copy BibTeX); blog một cột khổ đọc dài;
  thí nghiệm đưa giả thuyết, chỉ số và kết luận lên đầu; mục tiêu đưa tiến độ lên đầu; sách có bìa chữ.
- Quotes, Bookmarks, Timeline, Thành tích **không có trang chi tiết**: URL cũ chuyển hướng (308) về đúng
  mục trong danh sách.
- Collection chưa có mục công khai nào tự ẩn khỏi menu.

Ngoài ra: đồ thị tri thức 3D ở trang chủ, tìm kiếm (Ctrl/⌘ + K, gõ có dấu hay không dấu đều được),
trang tag, trang tổng kết năm `/year/<năm>`, RSS (`/rss.xml`), sitemap, ảnh chia sẻ (Open Graph), chế độ sáng/tối.

### Sổ tay riêng `/me`

Thanh tab: Hôm nay, Nhật ký, Thói quen, Mục tiêu, Thạc sĩ, Mọi mục.

- **Hôm nay** (`/me`): ô ghi nhanh (Ctrl+Enter, lưu thành mục Nhật ký loại "ý tưởng"), nhật ký hôm nay
  (slug là ngày, bấm "Bắt đầu viết" để tạo), điểm danh thói quen, mục tiêu đang làm, mục vừa cập nhật.
- **Thói quen** (`/me/habit-log`): bảng 14 ngày để đánh dấu và lưới 26 tuần.
- **Mọi mục** (`/me/all`): mọi collection kèm số mục, kể cả 5 collection luôn riêng tư
  (Thạc sĩ, Thói quen, Nhật ký, Tổng kết, Mọi người).
- Mỗi trang đọc có thanh trạng thái (công khai / riêng tư / nháp / trang đang ẩn), nút **Sửa**
  (`/me/<collection>/<slug>/edit`, lưu xong quay về trang đọc) và "Xem như khách".
- Ctrl+K trong `/me` hoặc `/admin` tìm cả mục riêng tư; Enter mở `/me/search`.

### Quản trị `/admin`

- **Tổng quan**: số mục khách đang thấy, nháp, đang ẩn theo từng collection; nháp đang chờ; sửa gần đây; nút Đồng bộ storage.
- **Trang hiển thị** (`/admin/pages`): bật/tắt từng trang public cho khách. Trang bị ẩn biến khỏi menu, footer,
  sitemap, tìm kiếm, RSS và trả 404; nội dung vẫn còn trong `/me`. Khu vực tắt bằng `NEXT_PUBLIC_SECTIONS`
  thì không bật lại được ở đây.
- **Từng collection**: bảng các mục, ô Riêng tư / Nháp bật tắt ngay trên dòng, cột "Khách thấy",
  nút Xem như khách / Mở trong sổ tay / Sửa.
- **Tạo mới, Sửa**: form sinh từ schema, thân bài viết Markdown có xem trước. Mẫu lấy từ `templates/<collection>.md`.
- **Hồ sơ**, **Roadmap**: sửa dạng YAML.
- **File**: ảnh, PDF lên bucket public; chứng chỉ, giấy tờ lên bucket private (chỉ mở qua link có hạn 5 phút).

## Công nghệ

- **Next.js 16** (App Router, Cache Components), TypeScript strict, deploy trên **Vercel**
- **PostgreSQL** (Neon) qua **Drizzle ORM**; tìm kiếm full-text bằng `tsvector` + `unaccent`
- **Supabase Storage**: file Markdown của từng bài và file tải lên (ảnh, PDF, chứng chỉ)
- **better-auth** với GitHub OAuth, chỉ một tài khoản GitHub được phép đăng nhập
- Giao diện: Tailwind CSS v4 + shadcn/ui, font Mona Sans và Newsreader; thiết kế bằng Hallmark
- Markdown: unified (GFM, KaTeX, Shiki, Mermaid). Không chạy MDX, nên nội dung từ DB không bao giờ được thực thi như code

## Chạy local

Yêu cầu: Node.js 22 trở lên, một database PostgreSQL. Quy ước: máy local dùng branch Neon **`dev`**,
production dùng branch **`main`**.

```bash
npm install
cp .env.example .env.local     # rồi điền giá trị (DATABASE_URL trỏ vào branch dev), xem bảng bên dưới
npm run db:migrate             # tạo bảng, hàm tìm kiếm
npm run db:seed                # (chỉ lần đầu) nạp dữ liệu mẫu trong data/
npm run dev                    # http://localhost:3000
```

Không cần Supabase khi dev: để `STORAGE_DRIVER=local`, file sẽ nằm trong `.local-content/` (đã gitignore).

### Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `DATABASE_URL` | có | Chuỗi kết nối Postgres. Với Neon nên dùng host có `-pooler` |
| `NEXT_PUBLIC_SITE_URL` | có | Địa chỉ trang, dùng cho RSS, sitemap, ảnh chia sẻ, metadata |
| `NEXT_PUBLIC_SECTIONS` | không | Khu vực công khai, vd `work,about`. Bỏ trống = cả ba. Ẩn từng trang thì dùng `/admin/pages` |
| `BETTER_AUTH_URL` | có | Thường bằng `NEXT_PUBLIC_SITE_URL` |
| `BETTER_AUTH_SECRET` | có | Chuỗi ngẫu nhiên ≥ 32 ký tự |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | có | GitHub OAuth App, callback `<site>/api/auth/callback/github` |
| `OWNER_GITHUB_ID` | có | ID **số** của tài khoản GitHub được đăng nhập (`gh api user -q .id`) |
| `STORAGE_DRIVER` | không | `local` (mặc định) hoặc `supabase` (bắt buộc trên Vercel) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | khi dùng Supabase | Dùng **secret key** (`sb_secret_...`), chỉ ở server |
| `CRON_SECRET` | trên Vercel | Bảo vệ `/api/cron/sync` |
| `PG_DUMP` | không | Đường dẫn `pg_dump` cho `npm run backup` nếu không có trong PATH |

### Các lệnh

| Lệnh | Làm gì |
|---|---|
| `npm run dev` / `build` / `start` | Chạy dev, build, chạy bản build |
| `npm run typecheck`, `npm run lint` | Kiểm tra kiểu và ESLint |
| `npm run db:generate` / `db:migrate` | Sinh migration từ `db/schema.ts` / áp migration vào database trong `DATABASE_URL` |
| `npm run db:studio` | Mở Drizzle Studio để xem database |
| `npm run db:seed` | Nạp **toàn bộ** dữ liệu trong `data/` (upsert). Chỉ dùng lúc khởi tạo: chạy lại sẽ ghi đè các bài cùng slug đã sửa |
| `npm run db:import -- <thư mục hoặc file>` | Nạp **có chọn lọc**, vd `npm run db:import -- data/seed/papers`. Thêm `--profile` để cập nhật hồ sơ từ `data/profile.json` |
| `npm run storage:setup` | Tạo 3 bucket trên Supabase (chạy lại an toàn) |
| `npm run verify` | Kiểm tra nhanh template và bộ lọc riêng tư |
| `npm run check:private` | Kiểm tra không lộ nội dung riêng tư (xem bên dưới). **Bắt buộc pass trước khi deploy** |
| `npm run backup` | Sao lưu DB và mọi file thành `stephanos-backup-<ngày>.zip` |

## Viết nội dung

Mỗi bài có hai cờ, bật tắt trong form hoặc ngay trên bảng admin:

- `private: true`: chỉ bạn thấy (trong `/me`).
- `draft: true`: bản nháp, khách không thấy.

Trong thân bài:

- `[[self-attention]]` hoặc `[[self-attention|nhãn khác]]`: link tới khái niệm. Trang public chỉ tạo link nếu
  khái niệm đó công khai; trong `/me` link tới mọi khái niệm.
- `$...$` và `$$...$$`: công thức KaTeX.
- Khối ` ```mermaid `: sơ đồ. Khối code có nút "Sao chép".

Gắn bài với roadmap: tài liệu học dùng trường `roadmapNode`; papers, dự án, khái niệm chỉ cần có tag trùng
id của node (vd tag `nlp`).

Cũng có thể soạn file `.md` (frontmatter YAML + thân bài) trong `data/seed/<collection>/` rồi nạp bằng
`npm run db:import`, hoặc sửa thẳng file `.md` trên Supabase rồi bấm "Đồng bộ" ở Tổng quan admin
(cron cũng đồng bộ hằng ngày). Schema của từng collection nằm ở `lib/schemas/collections.ts`.

## Quy tắc riêng tư

Toàn bộ quy tắc nằm trong `lib/visibility.ts`, `lib/visibility-core.ts` và `lib/pages.ts`:

1. **Khách chỉ thấy** entry có `private = false`, `draft = false`, thuộc collection không luôn riêng tư,
   thuộc khu vực trong `NEXT_PUBLIC_SECTIONS`, và trang của nó không bị ẩn ở `/admin/pages`
   (bảng `hidden_pages`). Lọc bằng SQL trong `publicEntryWhere()`, ở server.
2. **Năm collection luôn riêng tư**: `masters`, `habits`, `journal`, `reviews`, `people`.
3. **Chỉ hàm công khai được cache.** Hàm đọc dữ liệu riêng tư (`lib/owner.ts`, nhánh owner của
   `lib/visibility.ts`, `ownerSearch`) bắt buộc nhận `OwnerSession`, thứ chỉ `requireOwner()` tạo ra sau khi
   kiểm tra phiên GitHub, nên trang công khai không thể gọi nhầm (lỗi biên dịch).
4. **404 thật**: `proxy.ts` trả 404 cho bài ẩn, collection riêng tư, trang bị ẩn, tag/năm không có nội dung
   công khai, trước khi trang bắt đầu gửi dữ liệu. Chỉ mục của proxy làm mới mỗi 60 giây: sau khi ẩn một trang
   hay một bài, nội dung biến mất ngay, mã 404 có sau tối đa 60 giây.
5. Menu, tag, `/year`, tìm kiếm, RSS, sitemap, ảnh chia sẻ đều chỉ dùng nhánh công khai.
6. `/me`, `/admin` chuyển khách sang `/login`; `/api/me/search` trả 404 cho khách.
7. File private nằm trong bucket private, khách gọi `/api/files/<id>` nhận 404.

`npm run check:private` kiểm chứng các quy tắc trên trên bản build thật: chạy `next start`, rồi với tư
cách khách gọi mọi URL phải ẩn (phải 404), quét HTML và payload RSC của mọi trang công khai, sitemap, RSS,
robots, ảnh chia sẻ, các URL `/me`, và tìm kiếm bằng chính tiêu đề của từng bài ẩn. Có bất kỳ tiêu đề hay
đường dẫn riêng tư nào lọt ra là báo lỗi. Script đọc database trong `DATABASE_URL`, nên hãy build lại ngay
trước khi chạy (bản build cũ có thể còn trang dựng sẵn theo trạng thái cũ).

## ⚠️ Cảnh báo về dữ liệu nhạy cảm

- **Không lưu** mật khẩu, số CCCD/hộ chiếu, số tài khoản ngân hàng, địa chỉ nhà, kể cả trong bài
  riêng tư. Ngoại lệ duy nhất: `email` và `phone` trong hồ sơ, cố ý hiện **công khai** ở `/about` (HTML
  chỉ chứa bản mã hóa, JavaScript mới giải ra, để bớt bot gom). Schema cố ý không có trường nào cho những thứ này. "Riêng tư" ở đây nghĩa là
  khách không xem được, **không** phải mã hóa: ai có quyền vào database hoặc Supabase đều đọc được.
- Ảnh và PDF tải lên bucket **public** thì ai có link cũng mở được. Chứng chỉ, giấy tờ cá nhân phải
  vào bucket **private**.
- File backup chứa **toàn bộ** dữ liệu, kể cả phần riêng tư: cất ở nơi an toàn, đừng đưa lên chỗ công khai.
- Không commit `.env.local` hay `.env.production.local`. `SUPABASE_SERVICE_ROLE_KEY` có toàn quyền với storage, chỉ đặt ở server.
- Trước mỗi lần deploy, chạy `npm run build && npm run check:private`.

## Deploy (Vercel)

### Lần đầu

1. **Database**: tạo project Postgres trên Neon (qua Vercel Marketplace hoặc neon.tech) với hai branch:
   `main` cho production, `dev` cho máy local. Áp migration vào `main` (xem mục dưới), rồi nạp dữ liệu bằng
   `db:seed` hoặc `db:import` với `DATABASE_URL` của `main`.
2. **Supabase**: tạo project, lấy `SUPABASE_URL` và secret key, chạy `npm run storage:setup` để tạo 3 bucket
   (`content`, `uploads-public`, `uploads-private`).
3. **GitHub OAuth App** cho production: Homepage URL là tên miền thật, callback
   `https://<tên-miền>/api/auth/callback/github`.
4. **Vercel**: import repo, đặt mọi biến môi trường ở bảng trên với `DATABASE_URL` của branch `main`,
   `STORAGE_DRIVER=supabase`, `NEXT_PUBLIC_SITE_URL` và `BETTER_AUTH_URL` là tên miền thật.
5. **Cron** đồng bộ hằng ngày (cũng giữ project Supabase gói miễn phí không bị tạm dừng): thêm `vercel.json`

   ```json
   { "crons": [{ "path": "/api/cron/sync", "schedule": "0 3 * * *" }] }
   ```

   và đặt `CRON_SECRET`; Vercel tự gửi header `Authorization: Bearer <CRON_SECRET>`.
6. Sau khi deploy: thử `/admin` và `/me` khi chưa đăng nhập và bằng một tài khoản GitHub khác (đều phải bị chặn),
   mở thử vài URL bài riêng tư (phải 404).

### Khi có migration mới (`db/migrations/*.sql`)

Vercel **không** tự chạy migration. `npm run db:migrate` chỉ áp vào database trong `.env.local` (branch `dev`),
nên phải áp riêng vào branch `main`, **trước khi push code**: code mới có thể đọc bảng mới, deploy trước khi
có bảng thì trang sẽ lỗi.

```bash
# 1. Lấy biến môi trường production (cần `vercel link` một lần nếu chưa liên kết project)
vercel env pull .env.production.local --environment=production

# 2. Áp migration vào branch main (biến trong file này được ưu tiên hơn .env.local)
node --env-file=.env.production.local node_modules/drizzle-kit/bin.cjs migrate

# 3. Xóa file chứa secret production
rm .env.production.local

# 4. Deploy
git push origin main
```

Không dùng Vercel CLI: lấy chuỗi kết nối của branch `main` trong Neon Console (Connect), rồi trong PowerShell:
`$env:DATABASE_URL='<chuỗi kết nối>'; npm run db:migrate; Remove-Item Env:DATABASE_URL`.

Drizzle ghi lại migration đã chạy (bảng `drizzle.__drizzle_migrations`), nên lệnh chỉ áp phần còn thiếu và
chạy lại cũng an toàn. Kiểm tra trong SQL Editor của Neon trên branch `main` nếu cần.

## Cấu trúc thư mục

```
app/            trang public, /me (sổ tay riêng), /admin (quản trị), /api; sitemap, robots, rss.xml, ảnh OG
components/     component dùng chung; components/me, components/admin; components/ui là shadcn/ui
lib/            schema, quy tắc riêng tư, truy vấn public/owner, trang hiển thị, Markdown, storage, tìm kiếm
db/             schema Drizzle và migrations
data/           dữ liệu seed: profile.json, roadmap.yaml, habit-log.json, seed/<collection>/*.md
templates/      file mẫu cho nút "Tạo mới"
scripts/        seed, import, verify, check-private, backup, storage-setup
proxy.ts        chặn /admin và /me khi chưa đăng nhập, trả 404 thật cho nội dung không công khai
PLAN.md         kế hoạch gốc và các quyết định kiến trúc
```
