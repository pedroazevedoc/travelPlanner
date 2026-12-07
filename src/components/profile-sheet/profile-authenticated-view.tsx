"use client"

import Link from "next/link"
import { ChevronRight, LogOut } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SheetFooter } from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { getUserInitials } from "@/lib/auth-redirect"
import { PROFILE_NAV_ITEMS } from "./profile-nav-items"
import type { ProfileTriggerUser } from "./profile-trigger-button"

export interface ProfileAuthenticatedViewProps {
  user: ProfileTriggerUser
  favoritesCount?: number
  isSigningOut: boolean
  onNavigate: () => void
  onSignOut: () => void
}

export function ProfileAuthenticatedView({
  user,
  favoritesCount = 0,
  isSigningOut,
  onNavigate,
  onSignOut,
}: ProfileAuthenticatedViewProps) {
  const initials = getUserInitials(user.name, user.email)

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex items-center gap-3 px-4 pb-4">
        <Avatar size="lg">
          <AvatarImage
            src={user.image ?? undefined}
            alt={user.name ?? "Foto do perfil"}
          />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-medium text-foreground">
            {user.name ?? "Viajante"}
          </span>
          {user.email ? (
            <span className="truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          ) : null}
        </div>
      </div>

      <Separator />

      <nav
        aria-label="Opções do perfil"
        className="flex flex-1 flex-col gap-1 p-3"
      >
        {PROFILE_NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const shouldShowFavoritesBadge =
            item.id === "favorites" && favoritesCount > 0

          return (
            <Button
              key={item.id}
              variant="ghost"
              nativeButton={false}
              render={<Link href={item.href} onClick={onNavigate} />}
              className="h-auto w-full justify-start gap-3 px-3 py-2.5 text-left whitespace-normal"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                <Icon className="size-4" aria-hidden="true" />
              </span>

              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-sm font-medium text-foreground">
                  {item.label}
                </span>
                <span className="truncate text-xs font-normal text-muted-foreground">
                  {item.description}
                </span>
              </span>

              {shouldShowFavoritesBadge ? (
                <Badge variant="secondary">{favoritesCount}</Badge>
              ) : null}

              <ChevronRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Button>
          )
        })}
      </nav>

      <Separator />

      <SheetFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isSigningOut}
          onClick={onSignOut}
          className="w-full"
        >
          {isSigningOut ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <LogOut data-icon="inline-start" />
          )}
          <span>{isSigningOut ? "Encerrando sessão..." : "Sair da conta"}</span>
        </Button>
      </SheetFooter>
    </div>
  )
}
