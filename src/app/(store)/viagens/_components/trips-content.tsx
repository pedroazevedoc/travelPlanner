import Link from "next/link"
import { Compass, PlaneTakeoff, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { requireAuthenticatedUser } from "@/lib/get-authenticated-user"
import { normalizeTripStatusFilter } from "@/lib/trips/trip-constants"
import {
  computeTripsStats,
  filterUserTrips,
  getUserTrips,
} from "../data-access/get-user-trips"
import { TripCard } from "./trip-card"
import { TripsStatsBar } from "./trips-stats-bar"
import { TripsToolbar } from "./trips-toolbar"

export interface TripsSearchParams {
  q?: string | string[]
  status?: string | string[]
}

export interface TripsContentProps {
  searchParams: Promise<TripsSearchParams>
}

export async function TripsContent({ searchParams }: TripsContentProps) {
  const [user, resolvedParams] = await Promise.all([
    requireAuthenticatedUser("/viagens"),
    searchParams,
  ])

  const allTrips = await getUserTrips(user.id)
  const stats = computeTripsStats(allTrips)

  const rawQuery = Array.isArray(resolvedParams.q)
    ? (resolvedParams.q[0] ?? "")
    : (resolvedParams.q ?? "")
  const statusFilter = normalizeTripStatusFilter(resolvedParams.status)

  const filteredTrips = filterUserTrips(allTrips, {
    query: rawQuery,
    status: statusFilter,
  })

  const hasActiveFilters = Boolean(rawQuery.trim()) || statusFilter !== "all"

  return (
    <div className="flex w-full flex-col gap-6">
      <TripsStatsBar stats={stats} />

      <TripsToolbar
        initialQuery={rawQuery}
        initialStatus={statusFilter}
        totalCount={filteredTrips.length}
      />

      {filteredTrips.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      ) : hasActiveFilters ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlaneTakeoff aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Nenhuma viagem encontrada</EmptyTitle>
            <EmptyDescription>
              Nenhuma das suas viagens corresponde aos filtros aplicados. Tente
              outro termo ou limpe os filtros.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/viagens" />}
            >
              <RotateCcw data-icon="inline-start" />
              <span>Limpar filtros</span>
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <PlaneTakeoff aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Você ainda não planejou nenhuma viagem</EmptyTitle>
            <EmptyDescription>
              Crie uma nova viagem pelo botão acima ou adicione destinos ao seu
              carrinho na vitrine Explorar e finalize o planejamento.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/explorar" />}
            >
              <Compass data-icon="inline-start" />
              <span>Explorar destinos</span>
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  )
}
