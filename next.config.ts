import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Cache Components: dữ liệu mặc định là động; trang public tự chọn cache bằng "use cache".
  // Dữ liệu của owner (private) KHÔNG BAO GIỜ đi qua hàm có "use cache".
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
}

export default nextConfig
