"use client"

import { useState } from "react"
import Image from "next/image"
import { Clock, Heart, MapPin, ShoppingCart, Star } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrencyFromCents } from "@/lib/formatters"
import { TRAVEL_ITEM_TYPE_LABELS } from "@/lib/travel-item-validation"
import { cn } from "@/lib/utils"
import type { CatalogOffer } from "@/services/catalog/catalog-dal"
import { OfferDetailsDialog } from "./offer-details-dialog"
import { useOfferActions } from "./use-offer-actions"

export interface ExploreOfferCardProps {
  offer: CatalogOffer
  initialIsFavorited: boolean
}

export function ExploreOfferCard({
  offer,
  initialIsFavorited,
}: ExploreOfferCardProps) {
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const {
    isFavorited,
    isTogglingFavorite,
    isAddingToCart,
    handleToggleFavorite,
    handleAddToCart,
  } = useOfferActions(offer, initialIsFavorited)

  return (
    <>
      <Card className="pt-0">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <Image
            src={offer.imageUrl}
            alt={offer.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover/card:scale-105"
          />

          <div className="absolute top-3 left-3">
            <Badge variant="secondary">
              {TRAVEL_ITEM_TYPE_LABELS[offer.itemType]}
            </Badge>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            disabled={isTogglingFavorite}
            onClick={handleToggleFavorite}
            className="absolute top-3 right-3 rounded-full"
            aria-label={
              isFavorited
                ? `Remover ${offer.title} dos favoritos`
                : `Salvar ${offer.title} nos favoritos`
            }
          >
            {isTogglingFavorite ? (
              <Spinner />
            ) : (
              <Heart
                className={cn(isFavorited && "fill-primary text-primary")}
                aria-hidden="true"
              />
            )}
          </Button>
        </div>

        <CardHeader>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{offer.location.name}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground">
              <Star
                className="size-3.5 fill-primary text-primary"
                aria-hidden="true"
              />
              <span>{offer.rating.toFixed(1)}</span>
              <span className="font-normal text-muted-foreground">
                ({offer.reviewCount})
              </span>
            </span>
          </div>

          <CardTitle className="line-clamp-1">{offer.title}</CardTitle>
          <CardDescription className="line-clamp-2">
            {offer.subtitle}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{offer.durationLabel}</span>
            </span>
            {offer.highlights.slice(0, 2).map((highlight) => (
              <Badge key={highlight} variant="outline">
                {highlight}
              </Badge>
            ))}
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-xs text-muted-foreground">
              {offer.priceUnitLabel}
            </span>
            <div className="flex items-baseline gap-1.5">
              {offer.originalPriceInCents ? (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrencyFromCents(
                    offer.originalPriceInCents,
                    offer.currency
                  )}
                </span>
              ) : null}
              <span className="text-base font-semibold text-foreground">
                {formatCurrencyFromCents(offer.priceInCents, offer.currency)}
              </span>
            </div>
          </div>
        </CardContent>

        <CardFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsDetailsOpen(true)}
          >
            Detalhes
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isAddingToCart}
            onClick={handleAddToCart}
            className="flex-1"
          >
            {isAddingToCart ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ShoppingCart data-icon="inline-start" />
            )}
            <span>Adicionar</span>
          </Button>
        </CardFooter>
      </Card>

      <OfferDetailsDialog
        offer={offer}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        isFavorited={isFavorited}
        isTogglingFavorite={isTogglingFavorite}
        isAddingToCart={isAddingToCart}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />
    </>
  )
}
