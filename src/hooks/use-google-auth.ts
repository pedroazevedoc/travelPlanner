"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { signIn, signOut, useSession } from "next-auth/react"

import { toast } from "@/components/ui/toast"
import { sanitizeCallbackUrl } from "@/lib/auth-redirect"

export interface UseGoogleAuthOptions {
  defaultCallbackUrl?: string
  defaultSignOutUrl?: string
  onSignOutSuccess?: () => void
}

export function useGoogleAuth({
  defaultCallbackUrl = "/dashboard",
  defaultSignOutUrl = "/",
  onSignOutSuccess,
}: UseGoogleAuthOptions = {}) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const isLoadingSession = status === "loading"
  const isAuthenticated = status === "authenticated" && Boolean(session?.user)

  const handleGoogleSignIn = useCallback(
    async (customCallbackUrl?: string) => {
      if (isSigningIn) return

      setIsSigningIn(true)
      const safeCallbackUrl = sanitizeCallbackUrl(
        customCallbackUrl,
        defaultCallbackUrl
      )

      try {
        await signIn("google", { callbackUrl: safeCallbackUrl })
      } catch {
        setIsSigningIn(false)
        toast.add({
          type: "error",
          title: "Falha ao iniciar o login",
          description:
            "Não foi possível conectar ao Google no momento. Tente novamente.",
        })
      }
    },
    [defaultCallbackUrl, isSigningIn]
  )

  const handleSignOut = useCallback(
    async (customSignOutUrl?: string) => {
      if (isSigningOut) return

      setIsSigningOut(true)
      const safeSignOutUrl = sanitizeCallbackUrl(
        customSignOutUrl,
        defaultSignOutUrl
      )

      try {
        await signOut({ redirect: false })
        toast.add({
          type: "success",
          title: "Sessão encerrada",
          description: "Você saiu da sua conta com segurança.",
        })
        onSignOutSuccess?.()
        router.push(safeSignOutUrl)
        router.refresh()
      } catch {
        toast.add({
          type: "error",
          title: "Erro ao encerrar sessão",
          description: "Não foi possível sair da conta. Tente novamente.",
        })
      } finally {
        setIsSigningOut(false)
      }
    },
    [defaultSignOutUrl, isSigningOut, onSignOutSuccess, router]
  )

  return {
    user: session?.user ?? null,
    isLoadingSession,
    isAuthenticated,
    isSigningIn,
    isSigningOut,
    handleGoogleSignIn,
    handleSignOut,
  }
}
