import Link from "next/link"
import { Compass, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  filterAndSortCatalogOffers,
  getActiveCatalogOffers,
  getUserFavoriteSlugs,
  normalizeCategoryFilter,
  normalizeSortOption,
} from "@/services/catalog/catalog-dal"
import { ExploreOfferCard } from "./explore-offer-card"
import { ExploreToolbar } from "./explore-toolbar"
import { FeaturedOfferBanner } from "./featured-offer-banner"

export interface ExploreSearchParams {
  q?: string | string[]
  categoria?: string | string[]
  ordem?: string | string[]
}

export interface ExploreResultsProps {
  searchParams: Promise<ExploreSearchParams>
}

export async function ExploreResults({ searchParams }: ExploreResultsProps) {
  const [resolvedParams, allOffers, user] = await Promise.all([
    searchParams,
    getActiveCatalogOffers(),
    getAuthenticatedUser(),
  ])

  const favoritedSlugs = user
    ? await getUserFavoriteSlugs(user.id)
    : new Set<string>()

  const rawQuery = Array.isArray(resolvedParams.q)
    ? (resolvedParams.q[0] ?? "")
    : (resolvedParams.q ?? "")
  const category = normalizeCategoryFilter(resolvedParams.categoria)
  const sort = normalizeSortOption(resolvedParams.ordem)

  const filteredOffers = filterAndSortCatalogOffers(allOffers, {
    query: rawQuery,
    category,
    sort,
  })

  const isDefaultView =
    !rawQuery.trim() && category === "all" && sort === "featured"
  const featuredOffer = isDefaultView
    ? filteredOffers.find((offer) => offer.isFeatured)
    : undefined
  const gridOffers = featuredOffer
    ? filteredOffers.filter((offer) => offer.slug !== featuredOffer.slug)
    : filteredOffers

  return (
    <div className="flex w-full flex-col gap-6">
      <ExploreToolbar
        initialQuery={rawQuery}
        initialCategory={category}
        initialSort={sort}
        totalCount={filteredOffers.length}
      />

      {featuredOffer ? (
        <FeaturedOfferBanner
          offer={featuredOffer}
          initialIsFavorited={favoritedSlugs.has(featuredOffer.slug)}
        />
      ) : null}

      {gridOffers.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gridOffers.map((offer) => (
            <ExploreOfferCard
              key={offer.id}
              offer={offer}
              initialIsFavorited={favoritedSlugs.has(offer.slug)}
            />
          ))}
        </div>
      ) : !featuredOffer ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Compass aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Nenhuma viagem encontrada</EmptyTitle>
            <EmptyDescription>
              Não encontramos destinos ou experiências com os filtros atuais.
              Tente outro termo ou limpe os filtros.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/explorar" />}
            >
              <RotateCcw data-icon="inline-start" />
              <span>Limpar filtros</span>
            </Button>
          </EmptyContent>
        </Empty>
      ) : null}
    </div>
  )
}
