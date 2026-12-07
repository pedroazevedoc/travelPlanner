"use client"

import { useTransition } from "react"
import Image from "next/image"
import { MapPin, ShoppingCart, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { formatCurrencyFromCents } from "@/lib/formatters"
import { TRAVEL_ITEM_TYPE_LABELS } from "@/lib/travel-item-validation"
import { addToCartAction } from "@/services/cart/cart-actions"
import { removeFavoriteAction } from "../actions/favorites-actions"
import type { FavoriteRecord } from "../data-access/get-user-favorites"

export interface FavoriteItemCardProps {
  favorite: FavoriteRecord
}

export function FavoriteItemCard({ favorite }: FavoriteItemCardProps) {
  const [isAddingToCart, startCartTransition] = useTransition()
  const [isRemoving, startRemoveTransition] = useTransition()

  const isBusy = isAddingToCart || isRemoving

  const handleAddToCart = () => {
    startCartTransition(async () => {
      const result = await addToCartAction({
        slug: favorite.slug,
        title: favorite.title,
        subtitle: favorite.subtitle,
        imageUrl: favorite.imageUrl,
        itemType: favorite.itemType,
        priceInCents: favorite.priceInCents,
        currency: favorite.currency,
        location: favorite.location,
      })

      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Adicionado ao carrinho" : "Não foi possível adicionar",
        description: result.message,
      })
    })
  }

  const handleRemoveFavorite = () => {
    startRemoveTransition(async () => {
      const result = await removeFavoriteAction(favorite.id)

      toast.add({
        type: result.ok ? "info" : "error",
        title: result.ok ? "Favorito removido" : "Erro ao remover",
        description: result.message,
      })
    })
  }

  return (
    <Card className="pt-0">
      {favorite.imageUrl ? (
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <Image
            src={favorite.imageUrl}
            alt={favorite.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <CardHeader>
        <CardTitle className="truncate">{favorite.title}</CardTitle>
        <CardAction>
          <Badge variant="secondary">
            {TRAVEL_ITEM_TYPE_LABELS[favorite.itemType]}
          </Badge>
        </CardAction>
        <CardDescription className="flex items-center gap-1 truncate">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{favorite.location.name}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        {favorite.subtitle ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {favorite.subtitle}
          </p>
        ) : null}

        <div className="flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">Valor estimado</span>
          <span className="text-base font-semibold text-foreground">
            {formatCurrencyFromCents(favorite.priceInCents, favorite.currency)}
          </span>
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          type="button"
          size="sm"
          disabled={isBusy}
          onClick={handleAddToCart}
          className="flex-1"
        >
          {isAddingToCart ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <ShoppingCart data-icon="inline-start" />
          )}
          <span>No carrinho</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={isBusy}
          onClick={handleRemoveFavorite}
          aria-label={`Remover ${favorite.title} dos favoritos`}
        >
          {isRemoving ? <Spinner /> : <Trash2 aria-hidden="true" />}
        </Button>
      </CardFooter>
    </Card>
  )
}
