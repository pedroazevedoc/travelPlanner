"use client"

import { useState } from "react"
import Image from "next/image"
import {
  Clock,
  Heart,
  MapPin,
  ShoppingCart,
  Sparkles,
  Star,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrencyFromCents } from "@/lib/formatters"
import { TRAVEL_ITEM_TYPE_LABELS } from "@/lib/travel-item-validation"
import { cn } from "@/lib/utils"
import type { CatalogOffer } from "@/services/catalog/catalog-dal"
import { OfferDetailsDialog } from "./offer-details-dialog"
import { useOfferActions } from "./use-offer-actions"

export interface FeaturedOfferBannerProps {
  offer: CatalogOffer
  initialIsFavorited: boolean
}

export function FeaturedOfferBanner({
  offer,
  initialIsFavorited,
}: FeaturedOfferBannerProps) {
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
      <Card className="grid grid-cols-1 gap-0 overflow-hidden p-0 md:grid-cols-12">
        <div className="relative aspect-16/10 w-full bg-muted md:col-span-5 md:aspect-auto md:min-h-64">
          <Image
            src={offer.imageUrl}
            alt={offer.title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 45vw"
            className="object-cover"
          />
          <div className="absolute top-3 left-3">
            <Badge>
              <Sparkles data-icon="inline-start" />
              <span>Destaque da semana</span>
            </Badge>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 p-5 md:col-span-7 md:p-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">
                {TRAVEL_ITEM_TYPE_LABELS[offer.itemType]}
              </Badge>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{offer.location.name}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{offer.durationLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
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

            <h2 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {offer.title}
            </h2>

            <p className="line-clamp-2 text-sm text-muted-foreground">
              {offer.description}
            </p>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {offer.highlights.map((highlight) => (
                <Badge key={highlight} variant="outline">
                  {highlight}
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
            <div className="flex flex-col">
              {offer.originalPriceInCents ? (
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrencyFromCents(
                    offer.originalPriceInCents,
                    offer.currency
                  )}
                </span>
              ) : null}
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-semibold text-foreground">
                  {formatCurrencyFromCents(offer.priceInCents, offer.currency)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {offer.priceUnitLabel}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                disabled={isTogglingFavorite}
                onClick={handleToggleFavorite}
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

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDetailsOpen(true)}
              >
                Ver detalhes
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={isAddingToCart}
                onClick={handleAddToCart}
              >
                {isAddingToCart ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <ShoppingCart data-icon="inline-start" />
                )}
                <span>Adicionar ao carrinho</span>
              </Button>
            </div>
          </div>
        </div>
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
