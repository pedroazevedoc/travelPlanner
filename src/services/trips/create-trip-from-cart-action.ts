"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import type { TravelItemCategory } from "@/lib/travel-item-validation"
import type { ItineraryCategoryValue } from "@/lib/trips/trip-constants"
import {
  parseMoneyInputToCents,
  tripFormSchema,
  type TripFormValues,
} from "@/lib/trips/trip-schemas"
import { db } from "@/prisma/db"

export interface CreateTripFromCartResult {
  ok: boolean
  tripId?: string
  message: string
}

function mapCatalogTypeToItineraryCategory(
  itemType: TravelItemCategory
): ItineraryCategoryValue {
  switch (itemType) {
    case "accommodation":
      return "accommodation"
    case "activity":
      return "activity"
    case "destination":
    case "package":
    default:
      return "other"
  }
}

export async function createTripFromCartAction(
  rawInput: TripFormValues
): Promise<CreateTripFromCartResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Faça login para transformar seu carrinho em uma viagem.",
    }
  }

  const parsed = tripFormSchema.safeParse({
    ...rawInput,
    status: "planning",
  })

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]
    return {
      ok: false,
      message: firstIssue?.message ?? "Verifique os dados informados.",
    }
  }

  const data = parsed.data
  const parsedBudgetCents = parseMoneyInputToCents(data.budgetAmount)
  if (parsedBudgetCents !== null && Number.isNaN(parsedBudgetCents)) {
    return {
      ok: false,
      message: "Informe um orçamento válido.",
    }
  }

  try {
    const cartItems = await db.orm.cart_items
      .where({ userId: user.id })
      .orderBy({ createdAt: 1 })
      .all()

    if (cartItems.length === 0) {
      return {
        ok: false,
        message: "Seu carrinho está vazio no momento.",
      }
    }

    const cartSubtotalCents = cartItems.reduce(
      (accumulator, item) => accumulator + item.priceInCents * item.quantity,
      0
    )

    const fallbackCoverImage =
      cartItems.find((item) => Boolean(item.imageUrl))?.imageUrl ?? null

    const createdTrip = await db.orm.trips.create({
      ownerId: user.id,
      title: data.title,
      description: data.description || null,
      coverImageUrl: data.coverImageUrl || fallbackCoverImage,
      destination: {
        name: data.destinationName,
        address: null,
        city: data.destinationCity || null,
        country: data.destinationCountry || null,
        latitude: null,
        longitude: null,
      },
      startDate: data.startDate,
      endDate: data.endDate,
      status: "planning",
      budgetCents: parsedBudgetCents ?? cartSubtotalCents,
      currency: data.currency,
    })

    for (const [index, item] of cartItems.entries()) {
      const notesParts = [
        item.subtitle ?? null,
        item.quantity > 1 ? `Quantidade selecionada: ${item.quantity}x` : null,
      ].filter(Boolean)

      await db.orm.itinerary_items.create({
        tripId: createdTrip.id,
        createdById: user.id,
        title: item.title,
        notes: notesParts.length > 0 ? notesParts.join(" · ") : null,
        category: mapCatalogTypeToItineraryCategory(item.itemType),
        dayDate: data.startDate,
        startTime: null,
        endTime: null,
        order: index,
        location: null,
        bookingCode: null,
        bookingUrl: null,
        isConfirmed: false,
        estimatedCostCents: item.priceInCents * item.quantity,
        currency: item.currency,
      })
    }

    await db.orm.cart_items.where({ userId: user.id }).deleteAndCount()

    revalidatePath("/viagens")
    revalidatePath("/", "layout")

    return {
      ok: true,
      tripId: createdTrip.id,
      message: `Viagem "${createdTrip.title}" criada em planejamento com ${cartItems.length} ${cartItems.length === 1 ? "item" : "itens"} do carrinho.`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível criar a viagem a partir do carrinho.",
    }
  }
}
