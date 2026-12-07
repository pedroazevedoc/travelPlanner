"use client"

import { useTransition } from "react"
import Image from "next/image"
import { Check, Heart, MapPin, ShoppingCart } from "lucide-react"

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
import {
  TRAVEL_ITEM_TYPE_LABELS,
  type ValidatedCatalogItemInput,
} from "@/lib/travel-item-validation"
import { addToCartAction } from "@/services/cart/cart-actions"
import { saveFavoriteAction } from "../actions/favorites-actions"

export interface CatalogSuggestionCardProps {
  item: ValidatedCatalogItemInput
  isAlreadyFavorited: boolean
}

export function CatalogSuggestionCard({
  item,
  isAlreadyFavorited,
}: CatalogSuggestionCardProps) {
  const [isSavingFavorite, startFavoriteTransition] = useTransition()
  const [isAddingToCart, startCartTransition] = useTransition()

  const handleSaveFavorite = () => {
    if (isAlreadyFavorited) return

    startFavoriteTransition(async () => {
      const result = await saveFavoriteAction(item)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Salvo nos favoritos" : "Não foi possível salvar",
        description: result.message,
      })
    })
  }

  const handleAddToCart = () => {
    startCartTransition(async () => {
      const result = await addToCartAction(item)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Adicionado ao carrinho" : "Não foi possível adicionar",
        description: result.message,
      })
    })
  }

  return (
    <Card className="pt-0">
      {item.imageUrl ? (
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </div>
      ) : null}

      <CardHeader>
        <CardTitle className="truncate">{item.title}</CardTitle>
        <CardAction>
          <Badge variant="outline">
            {TRAVEL_ITEM_TYPE_LABELS[item.itemType]}
          </Badge>
        </CardAction>
        <CardDescription className="flex items-center gap-1 truncate">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{item.location.name}</span>
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-3">
        {item.subtitle ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {item.subtitle}
          </p>
        ) : null}

        <div className="flex items-baseline justify-between">
          <span className="text-xs text-muted-foreground">A partir de</span>
          <span className="text-base font-semibold text-foreground">
            {formatCurrencyFromCents(item.priceInCents, item.currency)}
          </span>
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          type="button"
          variant={isAlreadyFavorited ? "secondary" : "outline"}
          size="sm"
          disabled={isAlreadyFavorited || isSavingFavorite}
          onClick={handleSaveFavorite}
          className="flex-1"
        >
          {isSavingFavorite ? (
            <Spinner data-icon="inline-start" />
          ) : isAlreadyFavorited ? (
            <Check data-icon="inline-start" />
          ) : (
            <Heart data-icon="inline-start" />
          )}
          <span>{isAlreadyFavorited ? "Favoritado" : "Favoritar"}</span>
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
          <span>Carrinho</span>
        </Button>
      </CardFooter>
    </Card>
  )
}
