"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { toast } from "@/components/ui/toast"
import { addToCartAction } from "@/services/cart/cart-actions"
import type { CatalogOffer } from "@/services/catalog/catalog-dal"
import { toggleFavoriteAction } from "@/services/favorites/toggle-favorite-action"

export function useOfferActions(
  offer: CatalogOffer,
  initialIsFavorited: boolean
) {
  const router = useRouter()
  const [isFavorited, setIsFavorited] = useState(initialIsFavorited)
  const [isTogglingFavorite, startFavoriteTransition] = useTransition()
  const [isAddingToCart, startCartTransition] = useTransition()

  const buildPayload = () => ({
    slug: offer.slug,
    title: offer.title,
    subtitle: offer.subtitle,
    imageUrl: offer.imageUrl,
    itemType: offer.itemType,
    priceInCents: offer.priceInCents,
    currency: offer.currency,
    location: offer.location,
  })

  const showLoginRequiredToast = (description: string) => {
    toast.add({
      type: "info",
      title: "Entre na sua conta",
      description,
      actionProps: {
        children: "Entrar",
        onClick: () => {
          router.push("/login?callbackUrl=%2Fexplorar")
        },
      },
    })
  }

  const handleToggleFavorite = () => {
    startFavoriteTransition(async () => {
      const result = await toggleFavoriteAction(buildPayload())

      if (result.requiresAuth) {
        showLoginRequiredToast(result.message)
        return
      }

      if (result.ok) {
        setIsFavorited(result.isFavorited)
        toast.add({
          type: result.isFavorited ? "success" : "info",
          title: result.isFavorited
            ? "Salvo nos favoritos"
            : "Removido dos favoritos",
          description: result.message,
        })
      } else {
        toast.add({
          type: "error",
          title: "Erro ao atualizar favoritos",
          description: result.message,
        })
      }
    })
  }

  const handleAddToCart = () => {
    startCartTransition(async () => {
      const result = await addToCartAction(buildPayload())

      if (result.requiresAuth) {
        showLoginRequiredToast(result.message)
        return
      }

      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok
          ? "Adicionado ao carrinho"
          : "Não foi possível adicionar",
        description: result.message,
      })
    })
  }

  return {
    isFavorited,
    isTogglingFavorite,
    isAddingToCart,
    handleToggleFavorite,
    handleAddToCart,
  }
}
