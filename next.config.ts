import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
      { protocol: 'https', hostname: 'store.veggieconcept.ng', pathname: '/**' },
      { protocol: 'https', hostname: 'goldenagriinputs.com', pathname: '/**' },
    ],
  },
}

export default nextConfig
