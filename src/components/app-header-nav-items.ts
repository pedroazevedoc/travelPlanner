export interface AppHeaderNavItem {
  label: string
  href: string
}

export const APP_HEADER_NAV_ITEMS: readonly AppHeaderNavItem[] = [
  { label: "Explorar", href: "/explorar" },
  { label: "Minhas viagens", href: "/viagens" },
  { label: "Favoritos", href: "/favoritos" },
  { label: "Meu perfil", href: "/perfil" },
]
