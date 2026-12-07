"use client"

import Image from "next/image"
import {
  Calendar,
  Check,
  Clock,
  Heart,
  MapPin,
  ShoppingCart,
  Star,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrencyFromCents } from "@/lib/formatters"
import { TRAVEL_ITEM_TYPE_LABELS } from "@/lib/travel-item-validation"
import { cn } from "@/lib/utils"
import type { CatalogOffer } from "@/services/catalog/catalog-dal"

export interface OfferDetailsDialogProps {
  offer: CatalogOffer
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  isFavorited: boolean
  isTogglingFavorite: boolean
  isAddingToCart: boolean
  onToggleFavorite: () => void
  onAddToCart: () => void
}

export function OfferDetailsDialog({
  offer,
  isOpen,
  onOpenChange,
  isFavorited,
  isTogglingFavorite,
  isAddingToCart,
  onToggleFavorite,
  onAddToCart,
}: OfferDetailsDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
        <div className="relative aspect-16/9 w-full bg-muted">
          <Image
            src={offer.imageUrl}
            alt={offer.title}
            fill
            sizes="(max-width: 640px) 100vw, 576px"
            className="object-cover"
          />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <Badge variant="secondary">
              {TRAVEL_ITEM_TYPE_LABELS[offer.itemType]}
            </Badge>
            <Badge variant="secondary">{offer.continent}</Badge>
          </div>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <DialogHeader>
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{offer.location.name}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <Star
                  className="size-3.5 fill-primary text-primary"
                  aria-hidden="true"
                />
                <span>{offer.rating.toFixed(1)}</span>
                <span className="font-normal text-muted-foreground">
                  ({offer.reviewCount} avaliações)
                </span>
              </span>
            </div>

            <DialogTitle className="text-lg">{offer.title}</DialogTitle>
            <DialogDescription>{offer.description}</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-2 rounded-xl border border-border bg-muted/30 p-3 text-xs sm:grid-cols-3">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{offer.durationLabel}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{offer.recommendedSeason}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Até {offer.maxGuests} viajantes</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium text-foreground">
              O que está incluso
            </span>
            <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {offer.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Check
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          <Separator />

          <DialogFooter className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                <span className="text-lg font-semibold text-foreground">
                  {formatCurrencyFromCents(offer.priceInCents, offer.currency)}
                </span>
                <span className="text-xs text-muted-foreground">
                  {offer.priceUnitLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isTogglingFavorite}
                onClick={onToggleFavorite}
              >
                {isTogglingFavorite ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Heart
                    data-icon="inline-start"
                    className={cn(isFavorited && "fill-primary text-primary")}
                  />
                )}
                <span>{isFavorited ? "Favoritado" : "Favoritar"}</span>
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={isAddingToCart}
                onClick={onAddToCart}
              >
                {isAddingToCart ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <ShoppingCart data-icon="inline-start" />
                )}
                <span>Adicionar ao carrinho</span>
              </Button>
            </div>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  )
}
