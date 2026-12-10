import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
    if (!base) throw new Error('NEXT_PUBLIC_API_BASE_URL is required.');
    const url = new URL(base);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || url.pathname !== '/api') throw new Error('Invalid backend API base URL.');
    return [{ source: '/backend-api/:path*', destination: `${base}/:path*` }];
  },
  async headers() {
    return [{ source: "/account/auth/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "Cache-Control", value: "no-store" }] }];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'vrsplfurouddvrgvfkse.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;