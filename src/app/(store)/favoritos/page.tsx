import { Suspense } from "react"
import type { Metadata } from "next"

import { FavoritesContent } from "./_components/favorites-content"
import { FavoritesSkeleton } from "./_components/favorites-skeleton"

export const metadata: Metadata = {
  title: "Favoritos | Planejador de Viagens",
  description:
    "Consulte seus destinos, pacotes e experiências favoritados e adicione itens ao carrinho.",
}

export default function FavoritesPage() {
  return (
    <Suspense fallback={<FavoritesSkeleton />}>
      <FavoritesContent />
    </Suspense>
  )
}
