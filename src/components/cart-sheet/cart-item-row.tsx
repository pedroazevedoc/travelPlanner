"use client"

import { Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatCurrencyFromCents } from "@/lib/formatters"
import type { CartItem } from "./cart-types"

export interface CartItemRowProps {
  item: CartItem
  isDisabled?: boolean
  onRemove: (itemId: string) => void
}

export function CartItemRow({
  item,
  isDisabled = false,
  onRemove,
}: CartItemRowProps) {
  const lineTotalInCents = item.priceInCents * item.quantity

  const handleRemoveClick = () => {
    onRemove(item.id)
  }

  return (
    <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-3 text-card-foreground">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-medium text-foreground">
            {item.title}
          </span>
          {item.quantity > 1 ? (
            <Badge variant="secondary">{item.quantity}x</Badge>
          ) : null}
        </div>

        {item.subtitle ? (
          <span className="truncate text-xs text-muted-foreground">
            {item.subtitle}
          </span>
        ) : null}

        <span className="text-sm font-semibold text-foreground">
          {formatCurrencyFromCents(lineTotalInCents, item.currency)}
        </span>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={isDisabled}
        onClick={handleRemoveClick}
        aria-label={`Remover ${item.title} do carrinho`}
      >
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}
