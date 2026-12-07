import type { TravelItemCategory } from "@/lib/travel-item-validation"

export interface CartItem {
  id: string
  slug?: string
  title: string
  subtitle?: string
  imageUrl?: string
  itemType?: TravelItemCategory
  priceInCents: number
  currency?: string
  quantity: number
}
