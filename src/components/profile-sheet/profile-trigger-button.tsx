"use client"

import { User } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { SheetTrigger } from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { getUserInitials } from "@/lib/auth-redirect"

export interface ProfileTriggerUser {
  name?: string | null
  email?: string | null
  image?: string | null
}

export interface ProfileTriggerButtonProps {
  user: ProfileTriggerUser | null
  isLoadingSession: boolean
  isAuthenticated: boolean
}

export function ProfileTriggerButton({
  user,
  isLoadingSession,
  isAuthenticated,
}: ProfileTriggerButtonProps) {
  if (isLoadingSession) {
    return (
      <Skeleton
        className="size-8 rounded-full"
        aria-label="Carregando sessão do usuário"
      />
    )
  }

  if (isAuthenticated && user) {
    const initials = getUserInitials(user.name, user.email)

    return (
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Abrir menu do perfil"
          />
        }
      >
        <Avatar>
          <AvatarImage
            src={user.image ?? undefined}
            alt={user.name ?? "Foto do perfil"}
          />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </SheetTrigger>
    )
  }

  return (
    <SheetTrigger
      render={
        <Button
          variant="outline"
          size="sm"
          aria-label="Abrir painel da conta para entrar"
        />
      }
    >
      <User data-icon="inline-start" />
      <span>Entrar</span>
    </SheetTrigger>
  )
}
