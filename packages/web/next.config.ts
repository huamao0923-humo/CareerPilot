import path from 'path';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const isDev = process.env.NODE_ENV === 'development';

// Next.js 會輸出行內 script；改用 nonce 會讓所有頁面失去快取，因此保留 'unsafe-inline'。
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  `connect-src 'self'${isDev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig = (phase: string): NextConfig => ({
  // *.dev.tsx、*.dev.ts 只有 next dev 認得，正式建置不會產生這些路由
  pageExtensions: [...(phase === PHASE_DEVELOPMENT_SERVER ? ['dev.tsx', 'dev.ts'] : []), 'tsx', 'ts'],
  outputFileTracingRoot: path.join(__dirname, '../..'),
  poweredByHeader: false,
  // 避免開發指示器擋住手機底部的首頁入口。
  devIndicators: false,

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: contentSecurityPolicy },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        // 網址含重設密碼或驗證 Email 的 token，不可經由 Referer 外流
        source: '/:page(reset-password|verify-email)',
        headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }],
      },
    ];
  },

  async redirects() {
    return [
      { source: '/latest-news', destination: '/interview', permanent: true },
      { source: '/interviews/:id', destination: '/interview', permanent: true },
      { source: '/salary-rank', destination: '/salary', permanent: true },
      { source: '/work-shares/:id', destination: '/salary', permanent: true },
      { source: '/strategy', destination: '/salary/offer', permanent: true },
      { source: '/create-post', destination: '/share', permanent: true },
      { source: '/company/:id', destination: '/companies', permanent: true },
    ];
  },
});

export default nextConfig;
