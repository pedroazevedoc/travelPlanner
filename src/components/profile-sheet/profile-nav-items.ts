import type { LucideIcon } from "lucide-react"
import { Briefcase, Compass, Heart, User } from "lucide-react"

export interface ProfileNavItem {
  id: "profile" | "favorites" | "my-trips" | "explore"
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
    id: "my-trips",
    label: "Minhas viagens",
    description: "Gerencie roteiros, checklists e status das viagens",
    href: "/viagens",
    icon: Briefcase,
  },
  {
    id: "favorites",
    label: "Favoritos",
    description: "Destinos, hospedagens e roteiros salvos",
    href: "/favoritos",
    icon: Heart,
  },
  {
    id: "explore",
    label: "Explorar viagens",
    description: "Descubra pacotes, destinos e experiências disponíveis",
    href: "/explorar",
    icon: Compass,
  },
]
