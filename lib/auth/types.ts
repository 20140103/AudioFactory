export interface AuthUser {
  id: string
  email: string
  createdAt: string
}

export interface SessionPayload {
  sub: string
  email: string
  exp: number
}
