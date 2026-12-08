"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  expenseFormSchema,
  objectIdSchema,
  parseMoneyInputToCents,
  type ExpenseFormValues,
} from "@/lib/trips/trip-schemas"
import { db } from "@/prisma/db"
import type { SubItemActionResult } from "./itinerary-actions"

export async function addExpenseAction(
  tripId: string,
  rawInput: ExpenseFormValues
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const validTripId = objectIdSchema.safeParse(tripId)
  if (!validTripId.success) {
    return { ok: false, message: "Identificador da viagem inválido." }
  }

  const parsed = expenseFormSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message ?? "Verifique os dados da despesa.",
    }
  }

  const data = parsed.data
  const amountCents = parseMoneyInputToCents(data.amount)
  if (amountCents === null || Number.isNaN(amountCents) || amountCents <= 0) {
    return { ok: false, message: "Informe um valor maior que zero." }
  }

  try {
    const trip = await db.orm.trips
      .where({ id: validTripId.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.expenses.create({
      tripId: trip.id,
      paidById: user.id,
      itineraryItemId: null,
      title: data.title,
      category: data.category,
      amountCents,
      currency: data.currency,
      spentAt: data.spentAt,
      notes: data.notes || null,
    })

    revalidatePath(`/viagens/${trip.id}`)

    return { ok: true, message: `Despesa "${data.title}" registrada.` }
  } catch {
    return {
      ok: false,
      message: "Não foi possível registrar a despesa no momento.",
    }
  }
}

export async function deleteExpenseAction(
  tripId: string,
  expenseId: string
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const validTripId = objectIdSchema.safeParse(tripId)
  const validExpenseId = objectIdSchema.safeParse(expenseId)
  if (!validTripId.success || !validExpenseId.success) {
    return { ok: false, message: "Identificador inválido." }
  }

  try {
    const trip = await db.orm.trips
      .where({ id: validTripId.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    await db.orm.expenses
      .where({ id: validExpenseId.data, tripId: trip.id })
      .deleteAndCount()

    revalidatePath(`/viagens/${trip.id}`)

    return { ok: true, message: "Despesa removida." }
  } catch {
    return { ok: false, message: "Não foi possível remover a despesa." }
  }
}
