import { cache } from "react"
import { io } from "next/cache"
import { redirect, unstable_rethrow } from "next/navigation"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import { sanitizeCallbackUrl } from "@/lib/auth-redirect"

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

export function isValidObjectId(value: string): boolean {
  return OBJECT_ID_PATTERN.test(value)
}

export interface AuthenticatedUser {
  id: string
  name: string | null
  email: string | null
  image: string | null
}

const readSessionUserCached = cache(
  async (): Promise<AuthenticatedUser | null> => {
    try {
      const session = await getServerSession(authOptions)
      const user = session?.user

      if (!user?.id || !isValidObjectId(user.id)) {
        return null
      }

      return {
        id: user.id,
        name: user.name ?? null,
        email: user.email ?? null,
        image: user.image ?? null,
      }
    } catch (err) {
      unstable_rethrow(err)
      return null
    }
  }
)

/**
 * Obtém o usuário autenticado no servidor em tempo de requisição (`await io()`),
 * evitando execução síncrona de `crypto.randomUUID()` do Prisma 8 durante o
 * prerender / App Shell do Next.js 16 (`cacheComponents` + `partialPrefetching`).
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  await io()
  return readSessionUserCached()
}

/**
 * Exige sessão autenticada em rotas privadas, redirecionando para `/login` caso ausente.
 */
export async function requireAuthenticatedUser(
  callbackPath: string
): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser()

  if (!user) {
    const safeCallback = sanitizeCallbackUrl(callbackPath)
    redirect(`/login?callbackUrl=${encodeURIComponent(safeCallback)}`)
  }

  return user
}
