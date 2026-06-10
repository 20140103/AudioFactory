/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Cloudflare Workers compatibility
  output: 'standalone',
};

export default nextConfig;
