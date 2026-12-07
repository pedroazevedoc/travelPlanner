"use client"

import Link from "next/link"
import { UserRound } from "lucide-react"

import { GoogleSignInButton } from "@/components/auth/google-sign-in-button"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export interface ProfileGuestViewProps {
  onCloseSheet: () => void
}

export function ProfileGuestView({ onCloseSheet }: ProfileGuestViewProps) {
  return (
    <div className="flex flex-1 flex-col justify-center p-4">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <UserRound aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Entre na sua conta</EmptyTitle>
          <EmptyDescription>
            Salve destinos nos favoritos, sincronize seu carrinho e acompanhe
            seus roteiros em qualquer dispositivo.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <GoogleSignInButton callbackUrl="/dashboard" />
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/login" onClick={onCloseSheet} />}
            className="w-full"
          >
            Ir para a página de login
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
