"use client"

import { useQuery } from "@tanstack/react-query"
import { parseApiData } from "@/lib/api/fetch-client"
import { useAuth } from "@/lib/context/auth-context"

export const USER_QUOTA_QUERY_KEY = ["userQuota"] as const

export interface UserQuota {
  quota_used: number
  quota_limit: number
}

async function fetchUserQuota(): Promise<UserQuota> {
  const res = await fetch("/api/users/settings", { credentials: "include" })
  if (!res.ok) throw new Error("Failed to load quota")
  const data = await parseApiData<{
    profile: { quota_used: number; quota_limit: number }
  }>(res)
  return {
    quota_used: data.profile.quota_used,
    quota_limit: data.profile.quota_limit,
  }
}

export function useUserQuota() {
  const { user } = useAuth()
  return useQuery({
    queryKey: USER_QUOTA_QUERY_KEY,
    queryFn: fetchUserQuota,
    enabled: !!user,
    staleTime: 30_000,
  })
}
