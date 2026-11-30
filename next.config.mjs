/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: { serverComponentsExternalPackages: ['@electric-sql/pglite'] },
  images: { unoptimized: true },
};
export default nextConfig;
