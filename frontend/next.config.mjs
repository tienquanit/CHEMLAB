/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    domains: ['chemlab3d.online'],
    unoptimized: false,
  },
  async rewrites() {
    return [
      {
        source: '/placeholder.svg',
        destination: '/_next/static/media/placeholder.svg',
      },
    ]
  },
}

export default nextConfig