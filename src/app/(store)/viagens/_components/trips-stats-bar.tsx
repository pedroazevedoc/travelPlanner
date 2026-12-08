import { Briefcase, CalendarCheck, CheckCircle2, Compass } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import type { UserTripsStats } from "../data-access/get-user-trips"

export interface TripsStatsBarProps {
  stats: UserTripsStats
}

export function TripsStatsBar({ stats }: TripsStatsBarProps) {
  const items = [
    {
      label: "Total de viagens",
      value: stats.total,
      icon: Briefcase,
    },
    {
      label: "Em planejamento",
      value: stats.planning,
      icon: Compass,
    },
    {
      label: "Confirmadas / Ativas",
      value: stats.activeOrConfirmed,
      icon: CalendarCheck,
    },
    {
      label: "Concluídas",
      value: stats.completed,
      icon: CheckCircle2,
    },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon

        return (
          <Card key={item.label} size="sm">
            <CardContent className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col">
                <span className="text-lg font-semibold text-foreground tabular-nums">
                  {item.value}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {item.label}
                </span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
