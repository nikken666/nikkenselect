/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverComponentsExternalPackages: ['@electric-sql/pglite'] },
  images: { unoptimized: true },
  // The app's web preview lives in public/app; every non-file path under /app is the same single-page app.
  async rewrites() { return [{ source: '/app', destination: '/app/index.html' }, { source: '/app/:path((?!_expo/|assets/).*)', destination: '/app/index.html' }]; },
};
export default nextConfig;
