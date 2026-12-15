import { fileURLToPath } from 'node:url'
export default {
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  experimental: { cpus: 1 },
  serverExternalPackages: ['nodemailer'],
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' }
    ] }]
  }
}
