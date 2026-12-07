import { Suspense } from "react"
import type { Metadata } from "next"

import { AppHeader } from "@/components/app-header"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { FavoritesContent } from "./_components/favorites-content"
import { FavoritesSkeleton } from "./_components/favorites-skeleton"

export const metadata: Metadata = {
  title: "Favoritos | Planejador de Viagens",
  description:
    "Consulte seus destinos, pacotes e experiências favoritados e adicione itens ao carrinho.",
}

export default function FavoritesPage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader currentPage="Favoritos" />
        <main className="flex flex-1 flex-col p-4 sm:p-6">
          <Suspense fallback={<FavoritesSkeleton />}>
            <FavoritesContent />
          </Suspense>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
