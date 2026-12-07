"use client"

import { useCallback, useMemo, useState } from "react"

import { toast } from "@/components/ui/toast"
import type { CartItem } from "./cart-types"

export function useCartState(initialItems: readonly CartItem[] = []) {
  const [items, setItems] = useState<CartItem[]>(() => [...initialItems])

  const totalItemCount = useMemo(
    () => items.reduce((accumulator, item) => accumulator + item.quantity, 0),
    [items]
  )

  const subtotalInCents = useMemo(
    () =>
      items.reduce(
        (accumulator, item) => accumulator + item.priceInCents * item.quantity,
        0
      ),
    [items]
  )

  const hasItems = items.length > 0

  const handleRemoveItem = useCallback((itemId: string) => {
    setItems((previousItems) => {
      const targetItem = previousItems.find((item) => item.id === itemId)
      if (targetItem) {
        toast.add({
          type: "info",
          title: "Item removido",
          description: `${targetItem.title} foi removido do seu carrinho.`,
        })
      }
      return previousItems.filter((item) => item.id !== itemId)
    })
  }, [])

  const handleClearCart = useCallback(() => {
    setItems([])
    toast.add({
      type: "info",
      title: "Carrinho esvaziado",
      description: "Todos os itens foram removidos do carrinho.",
    })
  }, [])

  return {
    items,
    hasItems,
    totalItemCount,
    subtotalInCents,
    handleRemoveItem,
    handleClearCart,
  }
}
