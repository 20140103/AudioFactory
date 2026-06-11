import type { NextRequest } from "next/server"
import { getSessionUserFromRequest } from "@/lib/auth/server"
import type { AuthUser } from "@/lib/auth/types"
import { isTestMode, getMockUser } from "@/lib/api/test-mode"
import { errorResponse, ErrorCodes } from "@/lib/api/response"

export async function resolveApiUser(
  request: NextRequest
): Promise<{ user: AuthUser | null; error: ReturnType<typeof errorResponse> | null }> {
  if (isTestMode()) {
    return { user: getMockUser(), error: null }
  }

  const user = await getSessionUserFromRequest(request)
  if (!user) {
    return {
      user: null,
      error: errorResponse(ErrorCodes.UNAUTHORIZED, "Authentication required", undefined, 401),
    }
  }

  return { user, error: null }
}
