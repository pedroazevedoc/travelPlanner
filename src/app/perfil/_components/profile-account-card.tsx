import Link from "next/link"
import {
  CheckCircle2,
  Heart,
  Map,
  ShoppingCart,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { getUserInitials } from "@/lib/auth-redirect"
import type { UserProfileData } from "../data-access/get-user-profile"

const memberDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  year: "numeric",
})

export interface ProfileAccountCardProps {
  profile: UserProfileData
}

export function ProfileAccountCard({ profile }: ProfileAccountCardProps) {
  const initials = getUserInitials(profile.name, profile.email)
  const memberSince = memberDateFormatter.format(
    new Date(profile.createdAtIso)
  )

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar size="lg">
            <AvatarImage
              src={profile.image ?? undefined}
              alt={profile.name ?? "Foto do perfil"}
            />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="truncate text-lg">
                {profile.name ?? "Viajante"}
              </CardTitle>
              <Badge variant="secondary">
                <CheckCircle2 data-icon="inline-start" />
                <span>Conta Google</span>
              </Badge>
            </div>
            <CardDescription className="truncate">
              {profile.email} · Membro desde {memberSince}
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <Separator />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Map className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-foreground">
                {profile.stats.tripsCount}
              </span>
              <span className="text-xs text-muted-foreground">
                Viagens criadas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Heart className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-foreground">
                {profile.stats.favoritesCount}
              </span>
              <span className="text-xs text-muted-foreground">
                Itens favoritos
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ShoppingCart className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-foreground">
                {profile.stats.cartItemsCount}
              </span>
              <span className="text-xs text-muted-foreground">
                Itens no carrinho
              </span>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/favoritos" />}
        >
          <Heart data-icon="inline-start" />
          <span>Ver favoritos</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/dashboard" />}
        >
          <Map data-icon="inline-start" />
          <span>Ir para minhas viagens</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
