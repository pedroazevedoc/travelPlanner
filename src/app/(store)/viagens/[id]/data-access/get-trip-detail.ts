import { io } from "next/cache"
import { unstable_rethrow } from "next/navigation"

import { isValidObjectId } from "@/lib/get-authenticated-user"
import {
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import type {
  ExpenseCategoryValue,
  ItineraryCategoryValue,
  TripStatusValue,
} from "@/lib/trips/trip-constants"
import { db } from "@/prisma/db"

export interface TripItineraryItemData {
  id: string
  title: string
  notes: string | null
  category: ItineraryCategoryValue
  dayDate: string
  startTime: string | null
  endTime: string | null
  order: number
  locationName: string | null
  bookingCode: string | null
  isConfirmed: boolean
  estimatedCostCents: number | null
  currency: SupportedCurrency
}

export interface TripChecklistItemData {
  id: string
  title: string
  group: string | null
  isCompleted: boolean
  order: number
}

export interface TripExpenseData {
  id: string
  title: string
  category: ExpenseCategoryValue
  amountCents: number
  currency: SupportedCurrency
  spentAt: string
  notes: string | null
}

export interface TripDetailData {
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
  itineraryItems: TripItineraryItemData[]
  checklistItems: TripChecklistItemData[]
  expenses: TripExpenseData[]
}

export async function getTripDetail(
  tripId: string,
  userId: string
): Promise<TripDetailData | null> {
  if (!isValidObjectId(tripId) || !isValidObjectId(userId)) {
    return null
  }

  await io()

  try {
    const trip = await db.orm.trips
      .where({ id: tripId, ownerId: userId })
      .first()

    if (!trip) {
      return null
    }

    const tripCurrency: SupportedCurrency = isSupportedCurrency(trip.currency)
      ? trip.currency
      : "BRL"

    const [rawItinerary, rawChecklist, rawExpenses] = await Promise.all([
      db.orm.itinerary_items
        .where({ tripId: trip.id })
        .orderBy({ dayDate: 1, order: 1 })
        .all(),
      db.orm.checklist_items
        .where({ tripId: trip.id })
        .orderBy({ order: 1, createdAt: 1 })
        .all(),
      db.orm.expenses
        .where({ tripId: trip.id })
        .orderBy({ spentAt: -1, createdAt: -1 })
        .all(),
    ])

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
      currency: tripCurrency,
      itineraryItems: rawItinerary.map((item) => ({
        id: item.id,
        title: item.title,
        notes: item.notes,
        category: item.category,
        dayDate: item.dayDate,
        startTime: item.startTime,
        endTime: item.endTime,
        order: item.order,
        locationName: item.location?.name ?? null,
        bookingCode: item.bookingCode,
        isConfirmed: item.isConfirmed,
        estimatedCostCents: item.estimatedCostCents,
        currency:
          item.currency && isSupportedCurrency(item.currency)
            ? item.currency
            : tripCurrency,
      })),
      checklistItems: rawChecklist.map((item) => ({
        id: item.id,
        title: item.title,
        group: item.group,
        isCompleted: item.isCompleted,
        order: item.order,
      })),
      expenses: rawExpenses.map((expense) => ({
        id: expense.id,
        title: expense.title,
        category: expense.category,
        amountCents: expense.amountCents,
        currency: isSupportedCurrency(expense.currency)
          ? expense.currency
          : tripCurrency,
        spentAt: expense.spentAt,
        notes: expense.notes,
      })),
    }
  } catch (err) {
    unstable_rethrow(err)
    return null
  }
}
