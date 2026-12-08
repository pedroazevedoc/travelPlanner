"use client"

import { useState } from "react"
import { ArrowRight, ShoppingCart } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { formatCurrencyFromCents } from "@/lib/formatters"
import { CartEmptyState } from "./cart-empty-state"
import { CartItemRow } from "./cart-item-row"
import type { CartItem } from "./cart-types"
import { CheckoutTripDialog } from "./checkout-trip-dialog"
import { useCartState } from "./use-cart-state"

export interface CartSheetProps {
  initialItems?: readonly CartItem[]
  onCheckout?: (items: readonly CartItem[]) => void
}

export function CartSheet({ initialItems = [], onCheckout }: CartSheetProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const {
    items,
    hasItems,
    isPending,
    totalItemCount,
    subtotalInCents,
    primaryCurrency,
    handleRemoveItem,
    handleClearCart,
  } = useCartState(initialItems)

  const handleCloseSheet = () => {
    setIsOpen(false)
  }

  const handleCheckoutClick = () => {
    onCheckout?.(items)
    setIsCheckoutOpen(true)
  }

  const itemCountDescription = hasItems
    ? `${totalItemCount} ${totalItemCount === 1 ? "item selecionado" : "itens selecionados"} para sua viagem.`
    : "Nenhum item selecionado no momento."

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label={
              hasItems
                ? `Abrir carrinho (${totalItemCount} ${totalItemCount === 1 ? "item" : "itens"})`
                : "Abrir carrinho"
            }
          />
        }
      >
        <ShoppingCart aria-hidden="true" />
        {hasItems ? (
          <Badge className="pointer-events-none absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px]">
            {totalItemCount}
          </Badge>
        ) : null}
      </SheetTrigger>

      <SheetContent side="right" className="flex flex-col gap-0 p-0">
        <SheetHeader>
          <SheetTitle>Carrinho</SheetTitle>
          <SheetDescription>{itemCountDescription}</SheetDescription>
        </SheetHeader>

        <Separator />

        {hasItems ? (
          <>
            <ScrollArea className="flex-1">
              <div className="flex flex-col gap-3 p-4">
                {items.map((item) => (
                  <CartItemRow
                    key={item.id}
                    item={item}
                    isDisabled={isPending}
                    onRemove={handleRemoveItem}
                  />
                ))}
              </div>
            </ScrollArea>

            <Separator />

            <SheetFooter>
              <div className="flex items-center justify-between pb-1 text-sm">
                <span className="text-muted-foreground">Subtotal estimado</span>
                <span className="text-base font-semibold text-foreground">
                  {formatCurrencyFromCents(subtotalInCents, primaryCurrency)}
                </span>
              </div>

              <Button
                type="button"
                disabled={isPending}
                onClick={handleCheckoutClick}
                className="w-full"
              >
                <span>Finalizar planejamento</span>
                <ArrowRight data-icon="inline-end" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isPending}
                onClick={handleClearCart}
                className="w-full text-muted-foreground"
              >
                {isPending ? <Spinner data-icon="inline-start" /> : null}
                <span>Limpar carrinho</span>
              </Button>
            </SheetFooter>
          </>
        ) : (
          <CartEmptyState onExplore={handleCloseSheet} />
        )}
      </SheetContent>

      <CheckoutTripDialog
        isOpen={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        items={items}
        subtotalInCents={subtotalInCents}
        primaryCurrency={primaryCurrency}
        onSuccess={handleCloseSheet}
      />
    </Sheet>
  )
}
