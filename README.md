# Stephanos

Sổ tay học thuật và đời sống của Phan Ngọc Triệu: dự án, ghi chú đọc paper, khái niệm, thí nghiệm,
lộ trình học AI, sách, những chuyến đi và các mốc đáng nhớ. Trang công khai cho khách đọc, còn phần
riêng tư (nhật ký, thói quen, hồ sơ thạc sĩ...) chỉ chủ sổ tay thấy sau khi đăng nhập.

## Ý nghĩa cái tên

**Stephanos** (στέφανος) là gốc Hy Lạp của tên *Stephen*, nghĩa là **vòng nguyệt quế**, thứ được trao cho
người chiến thắng. "Ngọc" trong tên tiếng Việt là *ngọc bích*. Logo vì vậy là một vòng nguyệt quế màu
xanh ngọc, với một chấm sáng ở khoảng hở trên đỉnh: người được trao vòng. Sổ tay này gom những "vòng
nguyệt quế" và "viên ngọc" trên đường từ một web developer tới thạc sĩ AI.

## Có gì bên trong

| Khu vực | Mục | Ghi chú |
|---|---|---|
| Công việc & Học thuật | Dự án, Papers, Thí nghiệm, Khái niệm, Học tập, Roadmap, Blog, Thạc sĩ 🔒 | Papers có Copy BibTeX; thí nghiệm có bảng so sánh và biểu đồ; khái niệm có công thức KaTeX, `[[wiki-link]]` và backlinks |
| Cuộc sống | Tổng quan, Mục tiêu, Thói quen 🔒, Sách, Media, Du lịch, Bookmarks, Quotes, Nhật ký 🔒, Tổng kết 🔒, Mọi người 🔒 | `/life` có lưới thói quen kiểu GitHub, chỉ chủ sổ tay thấy |
| Về tôi | Hồ sơ, Timeline, Thành tích | `/year/<năm>` là trang tổng kết "Stephanos <năm>" |

🔒 = luôn riêng tư, khách gọi thẳng URL cũng nhận 404.

Ngoài ra: đồ thị tri thức 3D ở trang chủ, tìm kiếm (Ctrl/⌘ + K, gõ có dấu hay không dấu đều được),
trang tag, RSS (`/rss.xml`), sitemap, ảnh chia sẻ (Open Graph) cho từng bài, chế độ sáng/tối.

## Công nghệ

- **Next.js 16** (App Router, Cache Components), TypeScript strict, deploy trên **Vercel**
- **PostgreSQL** (Neon) qua **Drizzle ORM**; tìm kiếm full-text bằng `tsvector` + `unaccent`
- **Supabase Storage**: file Markdown của từng bài và file tải lên (ảnh, PDF, chứng chỉ)
- **better-auth** với GitHub OAuth, chỉ một tài khoản GitHub được phép đăng nhập
- Giao diện: Tailwind CSS v4 + shadcn/ui, font Mona Sans và Newsreader; thiết kế bằng Hallmark
- Markdown: unified (GFM, KaTeX, Shiki, Mermaid). Không chạy MDX, nên nội dung từ DB không bao giờ được thực thi như code

## Chạy local

Yêu cầu: Node.js 22 trở lên, một database PostgreSQL (Neon hoặc Postgres cài trên máy).

```bash
npm install
cp .env.example .env.local     # rồi điền giá trị, xem bảng bên dưới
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
| `NEXT_PUBLIC_SECTIONS` | không | Khu vực công khai, vd `work,about`. Bỏ trống = cả ba |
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
| `npm run db:generate` / `db:migrate` | Sinh và áp migration (Drizzle) |
| `npm run db:studio` | Mở Drizzle Studio để xem database |
| `npm run db:seed` | Nạp **toàn bộ** dữ liệu trong `data/` (upsert). Chỉ dùng lúc khởi tạo: chạy lại sẽ ghi đè các bài cùng slug đã sửa trong admin |
| `npm run db:import -- <thư mục hoặc file>` | Nạp **có chọn lọc**, vd `npm run db:import -- data/seed/papers`. Thêm `--profile` để cập nhật hồ sơ từ `data/profile.json` |
| `npm run storage:setup` | Tạo 3 bucket trên Supabase (chạy lại an toàn) |
| `npm run verify` | Kiểm tra nhanh template và bộ lọc riêng tư |
| `npm run check:private` | Kiểm tra không lộ nội dung riêng tư (xem bên dưới). **Bắt buộc pass trước khi deploy** |
| `npm run backup` | Sao lưu DB và mọi file thành `stephanos-backup-<ngày>.zip` |

## Thêm và sửa nội dung

Đăng nhập ở `/login` bằng GitHub. Khi đã đăng nhập, đầu trang có biểu tượng mở sổ tay riêng. Có hai khu vực:

**Sổ tay riêng `/me`**: chỗ dùng hằng ngày, chỉ bạn thấy, đọc mọi mục (kể cả riêng tư, nháp) với giao diện như trang public.

- **Hôm nay** (`/me`): ghi nhanh (Ctrl+Enter, lưu vào Nhật ký), nhật ký hôm nay, điểm danh thói quen, mục tiêu.
- **Thói quen** (`/me/habit-log`): bảng 14 ngày và lưới 26 tuần. **Mọi mục** (`/me/all`): mọi collection.
- Mỗi mục có nút **Sửa** ngay trên trang đọc (`/me/<collection>/<slug>/edit`); lưu xong quay về trang đọc.
- Ctrl+K trong `/me` hoặc `/admin` tìm cả mục riêng tư.
- Thạc sĩ, Thói quen, Nhật ký, Tổng kết, Mọi người luôn riêng tư nên chỉ quản lý ở đây.

**Quản trị `/admin`**: quản lý nội dung trang public.

- **Tổng quan**: số mục khách đang thấy, nháp, đang ẩn; nháp đang chờ và mục sửa gần đây.
- **Trang hiển thị** (`/admin/pages`): chọn trang public nào khách được vào xem. Trang bị ẩn biến khỏi menu, sitemap,
  tìm kiếm, đường dẫn trả 404; nội dung vẫn còn trong `/me`. Khu vực tắt bằng `NEXT_PUBLIC_SECTIONS` thì không bật lại được ở đây.
- **Danh sách collection**: bảng có ô Riêng tư / Nháp bật tắt ngay trên dòng, cột "Khách thấy".
- **Tạo mới**: form sinh từ schema, thân viết Markdown và có xem trước. Mẫu lấy từ `templates/<collection>.md`.
- **Hồ sơ**, **Roadmap**: có trang riêng.
- **Tải file**: ảnh, PDF lên bucket public; chứng chỉ, giấy tờ lên bucket private (chỉ mở qua link có hạn 5 phút).
- **Đồng bộ**: nếu sửa thẳng file `.md` trên dashboard Supabase, bấm "Đồng bộ" trong admin, hoặc chờ cron hằng ngày.

Mỗi bài có hai cờ:

- `private: true`: chỉ bạn thấy (trong `/me`).
- `draft: true`: bản nháp, khách không thấy.

Viết trong thân bài:

- `[[self-attention]]` hoặc `[[self-attention|nhãn khác]]`: link tới khái niệm (chỉ thành link nếu khái niệm đó công khai).
- `$...$` và `$$...$$`: công thức KaTeX.
- Khối ` ```mermaid `: sơ đồ. Khối code có nút "Sao chép".

Gắn bài với roadmap: tài liệu học dùng trường `roadmapNode`; papers, dự án, khái niệm chỉ cần có tag trùng
id của node (vd tag `nlp`).

Cũng có thể soạn file `.md` (frontmatter YAML + thân bài) trong `data/seed/<collection>/` rồi nạp bằng
`npm run db:import`. Schema của từng collection nằm ở `lib/schemas/collections.ts`.

## Quy tắc riêng tư

Toàn bộ quy tắc nằm trong `lib/visibility.ts` và `lib/visibility-core.ts`:

1. **Khách chỉ thấy** entry thuộc collection công khai, thuộc khu vực trong `NEXT_PUBLIC_SECTIONS`,
   và có `private = false`, `draft = false`. Lọc bằng SQL, ở server.
2. **Năm collection luôn riêng tư**: `masters`, `habits`, `journal`, `reviews`, `people`.
3. **Chỉ hàm công khai được cache.** Hàm đọc dữ liệu riêng tư bắt buộc nhận `OwnerSession`, thứ chỉ
   `requireOwner()` tạo ra sau khi kiểm tra phiên GitHub, nên trang công khai không thể gọi nhầm (lỗi biên dịch).
4. **404 thật**: `proxy.ts` trả 404 cho bài ẩn, collection riêng tư, tag/năm không có nội dung công khai,
   trước khi trang bắt đầu gửi dữ liệu.
5. Menu, tag, `/year`, tìm kiếm, RSS, sitemap, ảnh chia sẻ đều chỉ dùng nhánh công khai.
6. File private nằm trong bucket private, khách gọi `/api/files/<id>` nhận 404.

`npm run check:private` kiểm chứng các quy tắc trên trên bản build thật: chạy `next start`, rồi với tư
cách khách gọi mọi URL phải ẩn (phải 404), quét HTML và payload RSC của mọi trang công khai, sitemap, RSS,
robots, ảnh chia sẻ, và tìm kiếm bằng chính tiêu đề của từng bài ẩn. Có bất kỳ tiêu đề hay đường dẫn
riêng tư nào lọt ra là báo lỗi.

## ⚠️ Cảnh báo về dữ liệu nhạy cảm

- **Không lưu** mật khẩu, số CCCD/hộ chiếu, số tài khoản ngân hàng, số điện thoại, địa chỉ nhà, kể cả
  trong bài riêng tư. Schema cố ý không có trường nào cho những thứ này. "Riêng tư" ở đây nghĩa là
  khách không xem được, **không** phải mã hóa: ai có quyền vào database hoặc Supabase đều đọc được.
- Ảnh và PDF tải lên bucket **public** thì ai có link cũng mở được. Chứng chỉ, giấy tờ cá nhân phải
  vào bucket **private**.
- File backup chứa **toàn bộ** dữ liệu, kể cả phần riêng tư: cất ở nơi an toàn, đừng đưa lên chỗ công khai.
- Không commit `.env.local`. `SUPABASE_SERVICE_ROLE_KEY` có toàn quyền với storage, chỉ đặt ở server.
- Trước mỗi lần deploy, chạy `npm run build && npm run check:private`.

## Deploy (Vercel)

1. **Database**: tạo Postgres trên Neon (qua Vercel Marketplace hoặc neon.tech). Đặt `DATABASE_URL`
   (host `-pooler`), chạy `npm run db:migrate` vào database đó, rồi nạp dữ liệu bằng `db:seed` hoặc `db:import`.
2. **Supabase**: tạo project, lấy `SUPABASE_URL` và secret key, chạy `npm run storage:setup` để tạo 3 bucket
   (`content`, `uploads-public`, `uploads-private`).
3. **GitHub OAuth App** cho production: Homepage URL là tên miền thật, callback
   `https://<tên-miền>/api/auth/callback/github`.
4. **Vercel**: import repo, đặt mọi biến môi trường ở bảng trên với `STORAGE_DRIVER=supabase`,
   `NEXT_PUBLIC_SITE_URL` và `BETTER_AUTH_URL` là tên miền thật.
5. **Cron** đồng bộ hằng ngày (cũng giữ project Supabase gói miễn phí không bị tạm dừng): thêm `vercel.json`

   ```json
   { "crons": [{ "path": "/api/cron/sync", "schedule": "0 3 * * *" }] }
   ```

   và đặt `CRON_SECRET`; Vercel tự gửi header `Authorization: Bearer <CRON_SECRET>`.
6. Sau khi deploy: thử `/admin` khi chưa đăng nhập và bằng một tài khoản GitHub khác (đều phải bị chặn),
   mở thử vài URL bài riêng tư (phải 404).

## Cấu trúc thư mục

```
app/            trang (public, /me, /admin, /api), sitemap, robots, rss.xml, ảnh OG
components/     component dùng chung, components/ui là shadcn/ui
lib/            schema, quy tắc riêng tư, truy vấn, Markdown, storage, tìm kiếm
db/             schema Drizzle và migrations
data/           dữ liệu seed: profile.json, roadmap.yaml, habit-log.json, seed/<collection>/*.md
templates/      file mẫu cho nút "Tạo mới"
scripts/        seed, import, verify, check-private, backup, storage-setup
proxy.ts        chặn /admin và /me khi chưa đăng nhập, trả 404 thật cho nội dung không công khai
PLAN.md         kế hoạch gốc và các quyết định kiến trúc
```
