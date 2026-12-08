import { Suspense } from "react"
import Link from "next/link"
import { Compass } from "lucide-react"

import { AppHeaderMobileMenu } from "./app-header-mobile-menu"
import { AppHeaderNav } from "./app-header-nav"
import { APP_HEADER_NAV_ITEMS } from "./app-header-nav-items"
import {
  HeaderUserActions,
  HeaderUserActionsSkeleton,
} from "./header-user-actions"

function AppHeaderNavFallback() {
  return (
    <nav
      aria-label="Navegação principal"
      className="ml-10 hidden items-center gap-7 text-sm font-medium text-muted-foreground sm:flex lg:ml-14 lg:gap-8"
    >
      {APP_HEADER_NAV_ITEMS.map((item) => (
        <Link key={item.href} href={item.href} className="hover:text-foreground">
          {item.label}
        </Link>
      ))}
    </nav>
  )
}

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1232px] items-center px-5 sm:h-[76px] sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="Planejador de Viagens — início"
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:text-xl"
        >
          <Compass className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <span>Planejador de Viagens</span>
        </Link>

        <Suspense fallback={<AppHeaderNavFallback />}>
          <AppHeaderNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Suspense fallback={<HeaderUserActionsSkeleton />}>
            <HeaderUserActions />
          </Suspense>
          <Suspense fallback={<div className="size-8 sm:hidden" />}>
            <AppHeaderMobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
