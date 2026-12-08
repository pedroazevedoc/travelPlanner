"use server"

import { revalidatePath } from "next/cache"

import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import {
  checklistItemFormSchema,
  objectIdSchema,
  type ChecklistItemFormValues,
} from "@/lib/trips/trip-schemas"
import { db } from "@/prisma/db"
import type { SubItemActionResult } from "./itinerary-actions"

export async function addChecklistItemAction(
  tripId: string,
  rawInput: ChecklistItemFormValues
): Promise<SubItemActionResult> {
  const user = await getAuthenticatedUser()
  if (!user) {
    return { ok: false, message: "Sua sessão expirou. Faça login novamente." }
  }

  const validTripId = objectIdSchema.safeParse(tripId)
  if (!validTripId.success) {
    return { ok: false, message: "Identificador da viagem inválido." }
  }

  const parsed = checklistItemFormSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Informe uma tarefa válida.",
    }
  }

  const data = parsed.data

  try {
    const trip = await db.orm.trips
      .where({ id: validTripId.data, ownerId: user.id })
      .first()

    if (!trip) {
      return { ok: false, message: "Viagem não encontrada." }
    }

    const existing = await db.orm.checklist_items
      .where({ tripId: trip.id })
      .select("id")
      .all()

    await db.orm.checklist_items.create({
      tripId: trip.id,
      assignedToId: user.id,
      title: data.title,
      group: data.group || null,
      isCompleted: false,
      order: existing.length,
    })

    revalidatePath(`/viagens/${trip.id}`)
    revalidatePath("/viagens")

    return { ok: true, message: "Tarefa adicionada ao checklist." }
  } catch {
    return {
      ok: false,
      message: "Não foi possível adicionar a tarefa ao checklist.",
    }
  }
}

export async function toggleChecklistItemAction(
  tripId: string,
  itemId: string,
  isCompleted: boolean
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

    await db.orm.checklist_items
      .where({ id: validItemId.data, tripId: trip.id })
      .update({ isCompleted })

    revalidatePath(`/viagens/${trip.id}`)
    revalidatePath("/viagens")

    return {
      ok: true,
      message: isCompleted ? "Tarefa concluída." : "Tarefa reaberta.",
    }
  } catch {
    return { ok: false, message: "Não foi possível atualizar a tarefa." }
  }
}

export async function deleteChecklistItemAction(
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

    await db.orm.checklist_items
      .where({ id: validItemId.data, tripId: trip.id })
      .deleteAndCount()

    revalidatePath(`/viagens/${trip.id}`)
    revalidatePath("/viagens")

    return { ok: true, message: "Tarefa removida do checklist." }
  } catch {
    return { ok: false, message: "Não foi possível remover a tarefa." }
  }
}
