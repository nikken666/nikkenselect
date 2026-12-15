/** @type {import('next').NextConfig} */
const nextConfig = {
  // Uploads (product photos, the DuitNow QR) go through server actions; Vercel accepts request bodies up to 4.5 MB.
  experimental: { serverComponentsExternalPackages: ['@electric-sql/pglite'], serverActions: { bodySizeLimit: '4.5mb' },
    outputFileTracingIncludes: { '/api/orders/[no]/invoice': ['./src/fonts/**'] } },
  images: { unoptimized: true },
  // The app's web preview lives in public/app; every non-file path under /app is the same single-page app.
  async rewrites() { return [{ source: '/app', destination: '/app/index.html' }, { source: '/app/:path((?!_expo/|assets/).*)', destination: '/app/index.html' }]; },
};
export default nextConfig;
