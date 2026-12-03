import Link from 'next/link'

export default function NotFound() {
  return (
    <>
      <h1>Không tìm thấy trang</h1>
      <p>
        <Link href="/">Về trang chủ</Link>
      </p>
    </>
  )
}
