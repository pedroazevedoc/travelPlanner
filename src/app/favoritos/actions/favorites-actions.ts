"use server"

import { revalidatePath } from "next/cache"

import {
  getAuthenticatedUser,
  isValidObjectId,
} from "@/lib/get-authenticated-user"
import {
  validateCatalogItemInput,
  type ValidatedCatalogItemInput,
} from "@/lib/travel-item-validation"
import { db } from "@/prisma/db"

export interface FavoriteActionResult {
  ok: boolean
  message: string
}

export async function saveFavoriteAction(
  rawInput: Partial<ValidatedCatalogItemInput>
): Promise<FavoriteActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Faça login para salvar itens nos favoritos.",
    }
  }

  const validation = validateCatalogItemInput(rawInput)
  if (!validation.ok) {
    return { ok: false, message: validation.error }
  }

  const { data } = validation

  try {
    const existing = await db.orm.favorites
      .where({ userId: user.id, slug: data.slug })
      .first()

    if (existing) {
      return {
        ok: true,
        message: `${data.title} já está na sua lista de favoritos.`,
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

    revalidatePath("/favoritos")
    revalidatePath("/", "layout")

    return {
      ok: true,
      message: `${data.title} foi salvo nos seus favoritos.`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível salvar nos favoritos no momento.",
    }
  }
}

export async function removeFavoriteAction(
  favoriteId: string
): Promise<FavoriteActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  if (!isValidObjectId(favoriteId)) {
    return { ok: false, message: "Identificador do favorito inválido." }
  }

  try {
    await db.orm.favorites
      .where({ id: favoriteId, userId: user.id })
      .deleteAndCount()

    revalidatePath("/favoritos")
    revalidatePath("/", "layout")

    return {
      ok: true,
      message: "Item removido dos seus favoritos.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível remover o favorito no momento.",
    }
  }
}
