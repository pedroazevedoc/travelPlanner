import { io } from "next/cache"

import { isValidObjectId } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  type SupportedCurrency,
  type TravelItemCategory,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface FavoriteRecord {
  id: string
  slug: string
  title: string
  subtitle: string | null
  imageUrl: string | null
  itemType: TravelItemCategory
  priceInCents: number
  currency: SupportedCurrency
  location: {
    name: string
    city: string | null
    country: string | null
  }
}

export async function getUserFavorites(
  userId: string
): Promise<FavoriteRecord[]> {
  if (!isValidObjectId(userId)) {
    return []
  }

  await io()

  const rows = await db.orm.favorites
    .where({ userId })
    .orderBy({ createdAt: -1 })
    .all()

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    imageUrl: row.imageUrl,
    itemType: row.itemType,
    priceInCents: row.priceInCents,
    currency: isSupportedCurrency(row.currency) ? row.currency : "BRL",
    location: {
      name: row.location.name,
      city: row.location.city ?? null,
      country: row.location.country ?? null,
    },
  }))
}
