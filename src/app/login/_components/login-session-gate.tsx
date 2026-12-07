import { redirect } from "next/navigation"

import {
  getAuthErrorMessage,
  sanitizeCallbackUrl,
} from "@/lib/auth-redirect"
import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import { LoginCard } from "./login-card"

export interface LoginSearchParams {
  callbackUrl?: string | string[]
  error?: string | string[]
}

export interface LoginSessionGateProps {
  searchParams: Promise<LoginSearchParams>
}

export async function LoginSessionGate({ searchParams }: LoginSessionGateProps) {
  const [resolvedParams, user] = await Promise.all([
    searchParams,
    getAuthenticatedUser(),
  ])

  const callbackUrl = sanitizeCallbackUrl(resolvedParams.callbackUrl)
  const errorMessage = getAuthErrorMessage(resolvedParams.error)

  if (user) {
    redirect(callbackUrl)
  }

  return <LoginCard callbackUrl={callbackUrl} errorMessage={errorMessage} />
}
