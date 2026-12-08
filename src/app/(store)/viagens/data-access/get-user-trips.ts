import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { isValidObjectId } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import type {
  TripStatusFilter,
  TripStatusValue,
} from "@/lib/trips/trip-constants"
import { db } from "@/prisma/db"

export interface UserTripSummary {
  id: string
  title: string
  description: string | null
  coverImageUrl: string | null
  destination: {
    name: string
    city: string | null
    country: string | null
  }
  startDate: string
  endDate: string
  status: TripStatusValue
  budgetCents: number | null
  currency: SupportedCurrency
  itineraryCount: number
  checklistTotal: number
  checklistCompleted: number
}

export interface UserTripsStats {
  total: number
  planning: number
  activeOrConfirmed: number
  completed: number
}

export async function getUserTrips(userId: string): Promise<UserTripSummary[]> {
  if (!isValidObjectId(userId)) {
    return []
  }

  await io()

  try {
    const trips = await db.orm.trips
      .where({ ownerId: userId })
      .orderBy({ startDate: 1 })
      .all()

    const summaries = await Promise.all(
      trips.map(async (trip): Promise<UserTripSummary> => {
        const [itineraryRows, checklistRows] = await Promise.all([
          db.orm.itinerary_items
            .where({ tripId: trip.id })
            .select("id")
            .all(),
          db.orm.checklist_items
            .where({ tripId: trip.id })
            .select("isCompleted")
            .all(),
        ])

        const checklistCompleted = checklistRows.filter(
          (item) => item.isCompleted
        ).length

        return {
          id: trip.id,
          title: trip.title,
          description: trip.description,
          coverImageUrl: trip.coverImageUrl,
          destination: {
            name: trip.destination.name,
            city: trip.destination.city ?? null,
            country: trip.destination.country ?? null,
          },
          startDate: trip.startDate,
          endDate: trip.endDate,
          status: trip.status,
          budgetCents: trip.budgetCents,
          currency: isSupportedCurrency(trip.currency) ? trip.currency : "BRL",
          itineraryCount: itineraryRows.length,
          checklistTotal: checklistRows.length,
          checklistCompleted,
        }
      })
    )

    return summaries
  } catch (err) {
    unstable_rethrow(err)
    return []
  }
}

export function computeTripsStats(
  trips: readonly UserTripSummary[]
): UserTripsStats {
  let planning = 0
  let activeOrConfirmed = 0
  let completed = 0

  for (const trip of trips) {
    if (trip.status === "planning") planning += 1
    else if (trip.status === "confirmed" || trip.status === "ongoing")
      activeOrConfirmed += 1
    else if (trip.status === "completed") completed += 1
  }

  return {
    total: trips.length,
    planning,
    activeOrConfirmed,
    completed,
  }
}

export function filterUserTrips(
  trips: readonly UserTripSummary[],
  {
    query = "",
    status = "all",
  }: { query?: string; status?: TripStatusFilter }
): UserTripSummary[] {
  const normalizedQuery = query.trim().toLowerCase()

  return trips.filter((trip) => {
    if (status !== "all" && trip.status !== status) {
      return false
    }

    if (!normalizedQuery) {
      return true
    }

    const haystack = [
      trip.title,
      trip.description ?? "",
      trip.destination.name,
      trip.destination.city ?? "",
      trip.destination.country ?? "",
    ]
      .join(" ")
      .toLowerCase()

    return haystack.includes(normalizedQuery)
  })
}
