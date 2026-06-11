import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare"

/** Integrate `next dev` with Cloudflare bindings (R2, KV) */
initOpenNextCloudflareForDev()

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

export default nextConfig
