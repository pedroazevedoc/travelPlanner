import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { isValidObjectId } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  isTravelItemCategory,
  type SupportedCurrency,
  type TravelItemCategory,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface CatalogOffer {
  id: string
  slug: string
  title: string
  subtitle: string
  description: string
  imageUrl: string
  location: {
    name: string
    city: string | null
    country: string | null
  }
  continent: string
  itemType: TravelItemCategory
  durationLabel: string
  recommendedSeason: string
  rating: number
  reviewCount: number
  maxGuests: number
  highlights: readonly string[]
  priceInCents: number
  originalPriceInCents: number | null
  currency: SupportedCurrency
  priceUnitLabel: string
  isFeatured: boolean
}

export type CatalogCategoryFilter = "all" | TravelItemCategory
export type CatalogSortOption = "featured" | "price-asc" | "price-desc" | "rating"

export interface CatalogFilterParams {
  query?: string
  category?: CatalogCategoryFilter
  sort?: CatalogSortOption
}

export function normalizeCategoryFilter(
  raw?: string | string[] | null
): CatalogCategoryFilter {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (!value || value === "all") return "all"
  return isTravelItemCategory(value) ? value : "all"
}

export function normalizeSortOption(
  raw?: string | string[] | null
): CatalogSortOption {
  const value = Array.isArray(raw) ? raw[0] : raw
  if (
    value === "price-asc" ||
    value === "price-desc" ||
    value === "rating"
  ) {
    return value
  }
  return "featured"
}

export async function getActiveCatalogOffers(): Promise<CatalogOffer[]> {
  await io()

  try {
    const rows = await db.orm.catalog_items
      .where({ isActive: true })
      .orderBy({ isFeatured: -1, rating: -1 })
      .all()

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      subtitle: row.subtitle,
      description: row.description,
      imageUrl: row.imageUrl,
      location: {
        name: row.location.name,
        city: row.location.city ?? null,
        country: row.location.country ?? null,
      },
      continent: row.continent,
      itemType: row.itemType,
      durationLabel: row.durationLabel,
      recommendedSeason: row.recommendedSeason,
      rating: row.rating,
      reviewCount: row.reviewCount,
      maxGuests: row.maxGuests,
      highlights: row.highlights,
      priceInCents: row.priceInCents,
      originalPriceInCents: row.originalPriceInCents,
      currency: isSupportedCurrency(row.currency) ? row.currency : "BRL",
      priceUnitLabel: row.priceUnitLabel,
      isFeatured: row.isFeatured,
    }))
  } catch (err) {
    unstable_rethrow(err)
    return []
  }
}

export async function getUserFavoriteSlugs(
  userId: string
): Promise<Set<string>> {
  if (!isValidObjectId(userId)) {
    return new Set()
  }

  await io()

  try {
    const rows = await db.orm.favorites
      .where({ userId })
      .select("slug")
      .all()
    return new Set(rows.map((row) => row.slug))
  } catch (err) {
    unstable_rethrow(err)
    return new Set()
  }
}

export function filterAndSortCatalogOffers(
  offers: readonly CatalogOffer[],
  { query = "", category = "all", sort = "featured" }: CatalogFilterParams
): CatalogOffer[] {
  const normalizedQuery = query.trim().toLowerCase()

  const filtered = offers.filter((offer) => {
    if (category !== "all" && offer.itemType !== category) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const searchableText = [
      offer.title,
      offer.subtitle,
      offer.location.name,
      offer.location.city ?? "",
      offer.location.country ?? "",
      offer.continent,
      ...offer.highlights,
    ]
      .join(" ")
      .toLowerCase()

    return searchableText.includes(normalizedQuery)
  })

  const sorted = [...filtered]
  switch (sort) {
    case "price-asc":
      sorted.sort((a, b) => a.priceInCents - b.priceInCents)
      break
    case "price-desc":
      sorted.sort((a, b) => b.priceInCents - a.priceInCents)
      break
    case "rating":
      sorted.sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
      )
      break
    case "featured":
    default:
      sorted.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          b.rating - a.rating ||
          b.reviewCount - a.reviewCount
      )
      break
  }

  return sorted
}
