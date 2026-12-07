"use client"

import type { ComponentProps } from "react"

import { GoogleIcon } from "@/components/auth/google-icon"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { useGoogleAuth } from "@/hooks/use-google-auth"
import { cn } from "@/lib/utils"

export interface GoogleSignInButtonProps {
  callbackUrl?: string
  label?: string
  loadingLabel?: string
  variant?: ComponentProps<typeof Button>["variant"]
  size?: ComponentProps<typeof Button>["size"]
  className?: string
}

export function GoogleSignInButton({
  callbackUrl = "/dashboard",
  label = "Continuar com Google",
  loadingLabel = "Conectando ao Google...",
  variant = "outline",
  size = "lg",
  className,
}: GoogleSignInButtonProps) {
  const { isSigningIn, handleGoogleSignIn } = useGoogleAuth({
    defaultCallbackUrl: callbackUrl,
  })

  const handleClick = () => {
    void handleGoogleSignIn(callbackUrl)
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={isSigningIn}
      onClick={handleClick}
      className={cn("w-full", className)}
    >
      {isSigningIn ? (
        <Spinner data-icon="inline-start" />
      ) : (
        <GoogleIcon data-icon="inline-start" />
      )}
      <span>{isSigningIn ? loadingLabel : label}</span>
    </Button>
  )
}
