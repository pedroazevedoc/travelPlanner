import { notFound } from "next/navigation"

import { requireAuthenticatedUser } from "@/lib/get-authenticated-user"
import { getTripDetail } from "../data-access/get-trip-detail"
import { TripDetailHeader } from "./trip-detail-header"
import { TripDetailTabs } from "./trip-detail-tabs"

export interface TripDetailContentProps {
  params: Promise<{ id: string }>
}

export async function TripDetailContent({ params }: TripDetailContentProps) {
  const { id } = await params
  const user = await requireAuthenticatedUser(`/viagens/${id}`)
  const trip = await getTripDetail(id, user.id)

  if (!trip) {
    notFound()
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <TripDetailHeader trip={trip} />
      <TripDetailTabs trip={trip} />
    </div>
  )
}
