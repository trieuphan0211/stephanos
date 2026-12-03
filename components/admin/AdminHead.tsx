/** Đầu trang admin: tiêu đề + nhãn trạng thái, mô tả ngắn, nút thao tác bên phải. */
export function AdminHead({
  title,
  badges,
  description,
  actions,
  above,
}: {
  title: React.ReactNode
  badges?: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  /** Liên kết nhỏ phía trên tiêu đề (quay lại danh sách...). */
  above?: React.ReactNode
}) {
  return (
    <header className="mb-8 grid gap-3">
      {above && <div className="flex flex-wrap gap-2">{above}</div>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="text-3xl tracking-tight">{title}</h1>
          {badges}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {description && <p className="max-w-[70ch] text-muted-foreground">{description}</p>}
    </header>
  )
}
