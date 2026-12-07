import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"
import {
  getAuthErrorMessage,
  sanitizeCallbackUrl,
} from "@/lib/auth-redirect"
import { LoginCard } from "./login-card"

export interface LoginSearchParams {
  callbackUrl?: string | string[]
  error?: string | string[]
}

export interface LoginSessionGateProps {
  searchParams: Promise<LoginSearchParams>
}

export async function LoginSessionGate({ searchParams }: LoginSessionGateProps) {
  const resolvedParams = await searchParams
  const callbackUrl = sanitizeCallbackUrl(resolvedParams.callbackUrl)
  const errorMessage = getAuthErrorMessage(resolvedParams.error)

  let isAlreadyAuthenticated = false

  try {
    const session = await getServerSession(authOptions)
    isAlreadyAuthenticated = Boolean(session?.user)
  } catch {
    isAlreadyAuthenticated = false
  }

  if (isAlreadyAuthenticated) {
    redirect(callbackUrl)
  }

  return <LoginCard callbackUrl={callbackUrl} errorMessage={errorMessage} />
}
