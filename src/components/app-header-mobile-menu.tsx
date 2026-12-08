"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowUpRight, Compass, Menu } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { APP_HEADER_NAV_ITEMS } from "./app-header-nav-items"

export function AppHeaderMobileMenu() {
  const pathname = usePathname()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const handleCloseMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden"
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMenuOpen}
          />
        }
      >
        <Menu aria-hidden="true" />
      </SheetTrigger>

      <SheetContent side="right" className="w-[280px] sm:hidden">
        <SheetHeader className="border-b border-border pb-4">
          <SheetTitle className="flex items-center gap-2 text-left text-base font-bold">
            <Compass className="size-5 text-primary" aria-hidden="true" />
            <span>Planejador de Viagens</span>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Menu de navegação principal
          </SheetDescription>
        </SheetHeader>

        <nav
          aria-label="Navegação móvel"
          className="flex flex-col gap-1 px-4 py-2"
        >
          {APP_HEADER_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleCloseMenu}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-lg px-2 py-3 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                  isActive
                    ? "bg-muted/70 text-foreground"
                    : "text-muted-foreground"
                )}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            )
          })}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
