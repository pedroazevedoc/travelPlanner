import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import type { CartItem } from "@/components/cart-sheet/cart-types"
import { isValidObjectId } from "@/lib/get-authenticated-user"
import { db } from "@/prisma/db"

export interface UserHeaderSummary {
  cartItems: CartItem[]
  favoritesCount: number
}

export async function getUserHeaderSummary(
  userId: string
): Promise<UserHeaderSummary> {
  if (!isValidObjectId(userId)) {
    return { cartItems: [], favoritesCount: 0 }
  }

  await io()

  try {
    const [rawCartItems, favoriteIds] = await Promise.all([
      db.orm.cart_items
        .where({ userId })
        .orderBy({ createdAt: -1 })
        .all(),
      db.orm.favorites.where({ userId }).select("id").all(),
    ])

    const cartItems: CartItem[] = rawCartItems.map((item) => ({
      id: item.id,
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle ?? undefined,
      imageUrl: item.imageUrl ?? undefined,
      itemType: item.itemType,
      priceInCents: item.priceInCents,
      currency: item.currency,
      quantity: item.quantity,
    }))

    return {
      cartItems,
      favoritesCount: favoriteIds.length,
    }
  } catch (err) {
    unstable_rethrow(err)
    return { cartItems: [], favoritesCount: 0 }
  }
}
