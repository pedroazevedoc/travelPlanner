import type { LucideIcon } from "lucide-react"
import { Heart, Map, User } from "lucide-react"

export interface ProfileNavItem {
  id: "profile" | "favorites" | "trips"
  label: string
  description: string
  href: string
  icon: LucideIcon
}

export const PROFILE_NAV_ITEMS: readonly ProfileNavItem[] = [
  {
    id: "profile",
    label: "Meu perfil",
    description: "Dados da conta e preferências de viagem",
    href: "/perfil",
    icon: User,
  },
  {
    id: "favorites",
    label: "Favoritos",
    description: "Destinos, hospedagens e roteiros salvos",
    href: "/favoritos",
    icon: Heart,
  },
  {
    id: "trips",
    label: "Explorar viagens",
    description: "Descubra pacotes, destinos e experiências disponíveis",
    href: "/explorar",
    icon: Map,
  },
]
