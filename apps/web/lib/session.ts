const SESSION_TIMEOUT_MS = 5000

export type SessionPayload = {
  session: {
    id: string
    token: string
    expiresAt: string
    createdAt: string
    updatedAt: string
    userId: string
  }
  user: {
    id: string
    email: string
    name: string
    image?: string | null
    systemRole?: string
    createdAt: string
    updatedAt: string
  }
}

export async function getSession(
  cookieHeader: string
): Promise<SessionPayload | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  if (!apiUrl || !cookieHeader) return null

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), SESSION_TIMEOUT_MS)

    const response = await fetch(`${apiUrl}/auth/get-session`, {
      headers: { cookie: cookieHeader },
      signal: controller.signal,
      credentials: 'include',
    })

    clearTimeout(timeout)

    if (!response.ok) return null

    const data = (await response.json()) as SessionPayload | null
    return data?.session ? data : null
  } catch {
    return null
  }
}
