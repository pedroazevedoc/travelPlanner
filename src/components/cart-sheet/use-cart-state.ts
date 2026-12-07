"use client"

import { useCallback, useMemo, useOptimistic, useTransition } from "react"

import { toast } from "@/components/ui/toast"
import {
  clearCartAction,
  removeCartItemAction,
} from "@/services/cart/cart-actions"
import type { CartItem } from "./cart-types"

type OptimisticCartAction =
  | { type: "remove"; itemId: string }
  | { type: "clear" }

export function useCartState(initialItems: readonly CartItem[] = []) {
  const [isPending, startTransition] = useTransition()
  const [items, dispatchOptimistic] = useOptimistic<
    readonly CartItem[],
    OptimisticCartAction
  >(initialItems, (currentItems, action) => {
    if (action.type === "clear") {
      return []
    }
    return currentItems.filter((item) => item.id !== action.itemId)
  })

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

  const primaryCurrency = items[0]?.currency ?? "BRL"
  const hasItems = items.length > 0

  const handleRemoveItem = useCallback(
    (itemId: string) => {
      const targetItem = items.find((item) => item.id === itemId)

      startTransition(async () => {
        dispatchOptimistic({ type: "remove", itemId })
        const result = await removeCartItemAction(itemId)

        if (result.ok) {
          toast.add({
            type: "info",
            title: "Item removido",
            description: targetItem
              ? `${targetItem.title} foi removido do seu carrinho.`
              : result.message,
          })
        } else {
          toast.add({
            type: "error",
            title: "Erro ao atualizar carrinho",
            description: result.message,
          })
        }
      })
    },
    [dispatchOptimistic, items]
  )

  const handleClearCart = useCallback(() => {
    startTransition(async () => {
      dispatchOptimistic({ type: "clear" })
      const result = await clearCartAction()

      if (result.ok) {
        toast.add({
          type: "info",
          title: "Carrinho esvaziado",
          description: result.message,
        })
      } else {
        toast.add({
          type: "error",
          title: "Erro ao limpar carrinho",
          description: result.message,
        })
      }
    })
  }, [dispatchOptimistic])

  return {
    items,
    hasItems,
    isPending,
    totalItemCount,
    subtotalInCents,
    primaryCurrency,
    handleRemoveItem,
    handleClearCart,
  }
}
