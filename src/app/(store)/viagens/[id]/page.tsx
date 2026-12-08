import { Suspense } from "react"
import type { Metadata } from "next"

import { TripDetailContent } from "./_components/trip-detail-content"
import { TripDetailSkeleton } from "./_components/trip-detail-skeleton"

export const metadata: Metadata = {
  title: "Detalhes da Viagem | Planejador de Viagens",
  description:
    "Gerencie o roteiro, checklist de preparação e controle de despesas da sua viagem.",
}

export interface TripDetailPageProps {
  params: Promise<{ id: string }>
}

export default function TripDetailPage({ params }: TripDetailPageProps) {
  return (
    <Suspense fallback={<TripDetailSkeleton />}>
      <TripDetailContent params={params} />
    </Suspense>
  )
}
