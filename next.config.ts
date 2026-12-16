import type { NextConfig } from 'next';

const apiUrl = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000').replace(/\/+$/, '');

const nextConfig: NextConfig = {
  turbopack: {
    rules: { '*.css': { loaders: ['@tailwindcss/turbopack'], as: '*.css' } },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  // Auth runs on the API but is reached through this site, so the session cookie stays first-party.
  async rewrites() {
    return [{ source: '/api/auth/:path*', destination: `${apiUrl}/api/auth/:path*` }];
  },
};

export default nextConfig;
