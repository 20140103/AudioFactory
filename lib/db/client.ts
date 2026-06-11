import { getCloudflareEnv } from "@/lib/cloudflare/bindings"

export async function getDb(): Promise<D1Database> {
  const env = await getCloudflareEnv()
  if (!env?.DB) {
    throw new Error("D1 database binding (DB) is not available")
  }
  return env.DB
}

export function isDbAvailable(): boolean {
  return Boolean(process.env.CF_PAGES === "1")
}
