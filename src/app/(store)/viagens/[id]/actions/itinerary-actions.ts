"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  itineraryItemFormSchema,
  objectIdSchema,
  parseMoneyInputToCents,
  type ItineraryItemFormValues,
} from "@/lib/trips/trip-schemas"
import { db } from "@/prisma/db"

export interface SubItemActionResult {
  ok: boolean
  message: string
}

export async function addItineraryItemAction(
  tripId: string,
  rawInput: ItineraryItemFormValues
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const tripIdValidation = objectIdSchema.safeParse(tripId)
  if (!tripIdValidation.success) {
    return { ok: false, message: "Identificador da viagem inválido." }
  }

  const parsed = itineraryItemFormSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Verifique os dados do item.",
    }
  }

  const data = parsed.data
  const estimatedCostCents = parseMoneyInputToCents(data.estimatedCostAmount)
  if (estimatedCostCents !== null && Number.isNaN(estimatedCostCents)) {
    return { ok: false, message: "Informe um custo estimado válido." }
  }

  try {
    const trip = await db.orm.trips
      .where({ id: tripIdValidation.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    const existingItems = await db.orm.itinerary_items
      .where({ tripId: trip.id })
      .select("id")
      .all()

    await db.orm.itinerary_items.create({
      tripId: trip.id,
      createdById: user.id,
      title: data.title,
      notes: data.notes || null,
      category: data.category,
      dayDate: data.dayDate,
      startTime: data.startTime ? `${data.startTime}:00` : null,
      endTime: data.endTime ? `${data.endTime}:00` : null,
      order: existingItems.length,
      location: data.locationName
        ? {
            name: data.locationName,
            address: null,
            city: null,
            country: null,
            latitude: null,
            longitude: null,
          }
        : null,
      bookingCode: data.bookingCode || null,
      bookingUrl: null,
      isConfirmed: data.isConfirmed,
      estimatedCostCents,
      currency: trip.currency,
    })

    revalidatePath(`/viagens/${trip.id}`)
    revalidatePath("/viagens")

    return { ok: true, message: `"${data.title}" adicionado ao roteiro.` }
  } catch {
    return {
      ok: false,
      message: "Não foi possível adicionar o item ao roteiro.",
    }
  }
}

export async function toggleItineraryConfirmedAction(
  tripId: string,
  itemId: string,
  isConfirmed: boolean
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const validTripId = objectIdSchema.safeParse(tripId)
  const validItemId = objectIdSchema.safeParse(itemId)
  if (!validTripId.success || !validItemId.success) {
    return { ok: false, message: "Identificador inválido." }
  }

  try {
    const trip = await db.orm.trips
      .where({ id: validTripId.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.itinerary_items
      .where({ id: validItemId.data, tripId: trip.id })
      .update({ isConfirmed })

    revalidatePath(`/viagens/${trip.id}`)

    return {
      ok: true,
      message: isConfirmed
        ? "Item marcado como confirmado."
        : "Item marcado como pendente.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível atualizar o status do item.",
    }
  }
}

export async function deleteItineraryItemAction(
  tripId: string,
  itemId: string
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const validTripId = objectIdSchema.safeParse(tripId)
  const validItemId = objectIdSchema.safeParse(itemId)
  if (!validTripId.success || !validItemId.success) {
    return { ok: false, message: "Identificador inválido." }
  }

  try {
    const trip = await db.orm.trips
      .where({ id: validTripId.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.itinerary_items
      .where({ id: validItemId.data, tripId: trip.id })
      .deleteAndCount()

    revalidatePath(`/viagens/${trip.id}`)
    revalidatePath("/viagens")

    return { ok: true, message: "Item removido do roteiro." }
  } catch {
    return { ok: false, message: "Não foi possível remover o item." }
  }
}
