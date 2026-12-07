import { io } from "next/cache"

import { isValidObjectId } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface UserProfileData {
  id: string
  name: string | null
  email: string
  image: string | null
  isEmailVerified: boolean
  defaultCurrency: SupportedCurrency
  createdAtIso: string
  stats: {
    tripsCount: number
    favoritesCount: number
    cartItemsCount: number
  }
}

export async function getUserProfile(
  userId: string
): Promise<UserProfileData | null> {
  if (!isValidObjectId(userId)) {
    return null
  }

  await io()

  const [userRecord, trips, favorites, cartItems] = await Promise.all([
    db.orm.users.where({ id: userId }).first(),
    db.orm.trips.where({ ownerId: userId }).select("id").all(),
    db.orm.favorites.where({ userId }).select("id").all(),
    db.orm.cart_items.where({ userId }).select("quantity").all(),
  ])

  if (!userRecord) {
    return null
  }

  const defaultCurrency: SupportedCurrency = isSupportedCurrency(
    userRecord.defaultCurrency
  )
    ? userRecord.defaultCurrency
    : "BRL"

  const cartItemsCount = cartItems.reduce(
    (accumulator, item) => accumulator + item.quantity,
    0
  )

  return {
    id: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    image: userRecord.image,
    isEmailVerified: Boolean(userRecord.emailVerified),
    defaultCurrency,
    createdAtIso: userRecord.createdAt.toISOString(),
    stats: {
      tripsCount: trips.length,
      favoritesCount: favorites.length,
      cartItemsCount,
    },
  }
}
