"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  validateCatalogItemInput,
  type ValidatedCatalogItemInput,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface ToggleFavoriteResult {
  ok: boolean
  isFavorited: boolean
  requiresAuth?: boolean
  message: string
}

export async function toggleFavoriteAction(
  rawInput: Partial<ValidatedCatalogItemInput>
): Promise<ToggleFavoriteResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      isFavorited: false,
      requiresAuth: true,
      message: "Faça login com o Google para salvar destinos nos favoritos.",
    }
  }

  const validation = validateCatalogItemInput(rawInput)
  if (!validation.ok) {
    return {
      ok: false,
      isFavorited: false,
      message: validation.error,
    }
  }

  const { data } = validation

  try {
    const existing = await db.orm.favorites
      .where({ userId: user.id, slug: data.slug })
      .first()

    if (existing) {
      await db.orm.favorites
        .where({ id: existing.id, userId: user.id })
        .deleteAndCount()

      revalidatePath("/explorar")
      revalidatePath("/favoritos")
      revalidatePath("/", "layout")

      return {
        ok: true,
        isFavorited: false,
        message: `${data.title} foi removido dos seus favoritos.`,
      }
    }

    await db.orm.favorites.create({
      userId: user.id,
      slug: data.slug,
      title: data.title,
      subtitle: data.subtitle,
      imageUrl: data.imageUrl,
      itemType: data.itemType,
      priceInCents: data.priceInCents,
      currency: data.currency,
      location: {
        name: data.location.name,
        address: null,
        city: data.location.city,
        country: data.location.country,
        latitude: null,
        longitude: null,
      },
    })

    revalidatePath("/explorar")
    revalidatePath("/favoritos")
    revalidatePath("/", "layout")

    return {
      ok: true,
      isFavorited: true,
      message: `${data.title} foi salvo nos seus favoritos.`,
    }
  } catch {
    return {
      ok: false,
      isFavorited: false,
      message: "Não foi possível atualizar seus favoritos no momento.",
    }
  }
}
