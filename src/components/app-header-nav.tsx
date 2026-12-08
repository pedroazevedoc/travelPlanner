"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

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

export function AppHeaderNav() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Navegação principal"
      className="ml-10 hidden items-center gap-7 text-sm font-medium sm:flex lg:ml-14 lg:gap-8"
    >
      {APP_HEADER_NAV_ITEMS.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`)

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
