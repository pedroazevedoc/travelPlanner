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

export interface CartActionResult {
  ok: boolean
  requiresAuth?: boolean
  message: string
}

export async function addToCartAction(
  rawInput: Partial<ValidatedCatalogItemInput>
): Promise<CartActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      requiresAuth: true,
      message: "Faça login com o Google para adicionar itens ao carrinho.",
    }
  }

  const validation = validateCatalogItemInput(rawInput)
  if (!validation.ok) {
    return { ok: false, message: validation.error }
  }

  const { data } = validation

  try {
    const existingItem = await db.orm.cart_items
      .where({ userId: user.id, slug: data.slug })
      .first()

    if (existingItem) {
      await db.orm.cart_items
        .where({ id: existingItem.id })
        .update({ quantity: existingItem.quantity + 1 })
    } else {
      await db.orm.cart_items.create({
        userId: user.id,
        slug: data.slug,
        title: data.title,
        subtitle: data.subtitle,
        imageUrl: data.imageUrl,
        itemType: data.itemType,
        priceInCents: data.priceInCents,
        currency: data.currency,
        quantity: 1,
      })
    }

    revalidatePath("/", "layout")

    return {
      ok: true,
      message: `${data.title} foi adicionado ao seu carrinho.`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível atualizar o carrinho no momento.",
    }
  }
}

export async function removeCartItemAction(
  cartItemId: string
): Promise<CartActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  if (!isValidObjectId(cartItemId)) {
    return { ok: false, message: "Identificador do item inválido." }
  }

  try {
    await db.orm.cart_items
      .where({ id: cartItemId, userId: user.id })
      .deleteAndCount()

    revalidatePath("/", "layout")

    return {
      ok: true,
      message: "Item removido do carrinho.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível remover o item do carrinho.",
    }
  }
}

export async function clearCartAction(): Promise<CartActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  try {
    await db.orm.cart_items.where({ userId: user.id }).deleteAndCount()

    revalidatePath("/", "layout")

    return {
      ok: true,
      message: "Todos os itens foram removidos do carrinho.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível limpar o carrinho no momento.",
    }
  }
}
