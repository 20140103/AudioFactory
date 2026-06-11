/**
 * Client-side fetch helpers for typed API responses
 */

import type { ApiResponse } from "./response"

export async function parseApiJson<T>(response: Response): Promise<ApiResponse<T>> {
  return (await response.json()) as ApiResponse<T>
}

export async function parseApiData<T>(response: Response): Promise<T> {
  const result = await parseApiJson<T>(response)
  if (result.status === "error") {
    throw new Error(result.error.message)
  }
  return result.data
}
