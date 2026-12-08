"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import { TRIP_STATUS_META } from "@/lib/trips/trip-constants"
import {
  objectIdSchema,
  parseMoneyInputToCents,
  tripFormSchema,
  updateTripStatusSchema,
  type TripFormValues,
} from "@/lib/trips/trip-schemas"
import { db } from "@/prisma/db"

export interface TripActionResult {
  ok: boolean
  tripId?: string
  message: string
}

export async function createTripAction(
  rawInput: TripFormValues
): Promise<TripActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  const parsed = tripFormSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Verifique os campos.",
    }
  }

  const data = parsed.data
  const budgetCents = parseMoneyInputToCents(data.budgetAmount)
  if (budgetCents !== null && Number.isNaN(budgetCents)) {
    return { ok: false, message: "Informe um orçamento válido." }
  }

  try {
    const created = await db.orm.trips.create({
      ownerId: user.id,
      title: data.title,
      description: data.description || null,
      coverImageUrl: data.coverImageUrl || null,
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
      status: data.status,
      budgetCents,
      currency: data.currency,
    })

    revalidatePath("/viagens")
    revalidatePath("/", "layout")

    return {
      ok: true,
      tripId: created.id,
      message: `Viagem "${created.title}" criada com sucesso.`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível criar a viagem no momento.",
    }
  }
}

export async function updateTripAction(
  tripId: string,
  rawInput: TripFormValues
): Promise<TripActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  const idValidation = objectIdSchema.safeParse(tripId)
  if (!idValidation.success) {
    return { ok: false, message: "Identificador da viagem inválido." }
  }

  const parsed = tripFormSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Verifique os campos.",
    }
  }

  const data = parsed.data
  const budgetCents = parseMoneyInputToCents(data.budgetAmount)
  if (budgetCents !== null && Number.isNaN(budgetCents)) {
    return { ok: false, message: "Informe um orçamento válido." }
  }

  try {
    const existing = await db.orm.trips
      .where({ id: idValidation.data, ownerId: user.id })
      .first()

    if (!existing) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.trips.where({ id: existing.id }).update({
      title: data.title,
      description: data.description || null,
      coverImageUrl: data.coverImageUrl || null,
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
      status: data.status,
      budgetCents,
      currency: data.currency,
    })

    revalidatePath("/viagens")
    revalidatePath(`/viagens/${existing.id}`)

    return {
      ok: true,
      tripId: existing.id,
      message: "Dados da viagem atualizados com sucesso.",
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível atualizar a viagem no momento.",
    }
  }
}

export async function updateTripStatusAction(rawInput: {
  tripId: string
  status: string
}): Promise<TripActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  const parsed = updateTripStatusSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Status inválido.",
    }
  }

  const { tripId, status } = parsed.data

  try {
    const existing = await db.orm.trips
      .where({ id: tripId, ownerId: user.id })
      .first()

    if (!existing) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.trips.where({ id: existing.id }).update({ status })

    revalidatePath("/viagens")
    revalidatePath(`/viagens/${existing.id}`)

    return {
      ok: true,
      tripId: existing.id,
      message: `Status alterado para "${TRIP_STATUS_META[status].label}".`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível alterar o status da viagem.",
    }
  }
}

export async function deleteTripAction(
  tripId: string
): Promise<TripActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return {
      ok: false,
      message: "Sua sessão expirou. Faça login novamente.",
    }
  }

  const idValidation = objectIdSchema.safeParse(tripId)
  if (!idValidation.success) {
    return { ok: false, message: "Identificador da viagem inválido." }
  }

  try {
    const existing = await db.orm.trips
      .where({ id: idValidation.data, ownerId: user.id })
      .first()

    if (!existing) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await Promise.all([
      db.orm.itinerary_items.where({ tripId: existing.id }).deleteAndCount(),
      db.orm.checklist_items.where({ tripId: existing.id }).deleteAndCount(),
      db.orm.expenses.where({ tripId: existing.id }).deleteAndCount(),
      db.orm.trip_members.where({ tripId: existing.id }).deleteAndCount(),
    ])

    await db.orm.trips.where({ id: existing.id }).deleteAndCount()

    revalidatePath("/viagens")
    revalidatePath("/", "layout")

    return {
      ok: true,
      message: `Viagem "${existing.title}" removida permanentemente.`,
    }
  } catch {
    return {
      ok: false,
      message: "Não foi possível excluir a viagem no momento.",
    }
  }
}
