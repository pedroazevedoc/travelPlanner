import { Heart } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { requireAuthenticatedUser } from "@/lib/get-authenticated-user"
import { getActiveCatalogOffers } from "@/services/catalog/catalog-dal"
import { getUserFavorites } from "../data-access/get-user-favorites"
import { CatalogSuggestionCard } from "./catalog-suggestion-card"
import { FavoriteItemCard } from "./favorite-item-card"

export async function FavoritesContent() {
  const user = await requireAuthenticatedUser("/favoritos")
  const [favorites, catalogOffers] = await Promise.all([
    getUserFavorites(user.id),
    getActiveCatalogOffers(),
  ])

  const favoritedSlugs = new Set(favorites.map((item) => item.slug))
  const hasFavorites = favorites.length > 0
  const suggestedItems = catalogOffers.slice(0, 6)

  return (
    <div className="flex w-full flex-col gap-8">
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                Seus favoritos
              </h1>
              <Badge variant="secondary">{favorites.length}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Destinos, hospedagens e experiências salvos para suas próximas
              viagens.
            </p>
          </div>
        </div>

        {hasFavorites ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((favorite) => (
              <FavoriteItemCard key={favorite.id} favorite={favorite} />
            ))}
          </div>
        ) : (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Heart aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Você ainda não salvou favoritos</EmptyTitle>
              <EmptyDescription>
                Explore as sugestões abaixo ou acesse a vitrine Explorar para
                favoritar destinos e adicioná-los ao carrinho.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </section>

      {suggestedItems.length > 0 ? (
        <>
          <Separator />

          <section className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-lg font-medium text-foreground">
                Sugestões para sua próxima jornada
              </h2>
              <p className="text-sm text-muted-foreground">
                Salve nos favoritos para comparar depois ou envie direto para o
                carrinho no cabeçalho.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {suggestedItems.map((item) => (
                <CatalogSuggestionCard
                  key={item.slug}
                  item={item}
                  isAlreadyFavorited={favoritedSlugs.has(item.slug)}
                />
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
