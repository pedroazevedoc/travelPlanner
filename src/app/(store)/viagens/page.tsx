import { Suspense } from "react"
import type { Metadata } from "next"

import {
  TripsContent,
  type TripsSearchParams,
} from "./_components/trips-content"
import { TripsSkeleton } from "./_components/trips-skeleton"

export const metadata: Metadata = {
  title: "Minhas Viagens | Planejador de Viagens",
  description:
    "Gerencie suas viagens planejadas, confirmadas, em andamento e concluídas em um só lugar.",
}

export interface TripsPageProps {
  searchParams: Promise<TripsSearchParams>
}

export default function TripsPage({ searchParams }: TripsPageProps) {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Minhas viagens
        </h1>
        <p className="text-sm text-muted-foreground">
          Acompanhe seus planejamentos, altere o status conforme a viagem
          acontece e acesse roteiros, checklists e despesas.
        </p>
      </section>

      <Suspense fallback={<TripsSkeleton />}>
        <TripsContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
