"use client"

import { useState, useTransition } from "react"
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Plus,
  Ticket,
  Trash2,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { formatCurrencyFromCents } from "@/lib/formatters"
import {
  ITINERARY_CATEGORY_LABELS,
  formatIsoDate,
} from "@/lib/trips/trip-constants"
import {
  deleteItineraryItemAction,
  toggleItineraryConfirmedAction,
} from "../actions/itinerary-actions"
import type { TripItineraryItemData } from "../data-access/get-trip-detail"
import { ItineraryItemDialog } from "./itinerary-item-dialog"

export interface ItinerarySectionProps {
  tripId: string
  defaultDayDate: string
  items: readonly TripItineraryItemData[]
}

function formatTimeWindow(
  startTime: string | null,
  endTime: string | null
): string | null {
  const start = startTime?.slice(0, 5) ?? null
  const end = endTime?.slice(0, 5) ?? null
  if (start && end) return `${start} – ${end}`
  return start
}

export function ItinerarySection({
  tripId,
  defaultDayDate,
  items,
}: ItinerarySectionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [activeItemId, setActiveItemId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleToggleConfirmed = (item: TripItineraryItemData) => {
    setActiveItemId(item.id)
    startTransition(async () => {
      const result = await toggleItineraryConfirmedAction(
        tripId,
        item.id,
        !item.isConfirmed
      )
      setActiveItemId(null)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Roteiro atualizado" : "Erro ao atualizar",
        description: result.message,
      })
    })
  }

  const handleDelete = (itemId: string) => {
    setActiveItemId(itemId)
    startTransition(async () => {
      const result = await deleteItineraryItemAction(tripId, itemId)
      setActiveItemId(null)
      toast.add({
        type: result.ok ? "info" : "error",
        title: result.ok ? "Item removido" : "Erro ao remover",
        description: result.message,
      })
    })
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-heading text-lg font-medium text-foreground">
              Roteiro e reservas
            </h2>
            <p className="text-xs text-muted-foreground">
              Organize voos, hospedagens e passeios dia a dia e confirme suas
              reservas.
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => setIsDialogOpen(true)}
          >
            <Plus data-icon="inline-start" />
            <span>Adicionar item</span>
          </Button>
        </div>

        {items.length > 0 ? (
          <div className="flex flex-col gap-3">
            {items.map((item) => {
              const isItemBusy = isPending && activeItemId === item.id
              const timeWindow = formatTimeWindow(item.startTime, item.endTime)

              return (
                <Card key={item.id} size="sm">
                  <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">
                          {ITINERARY_CATEGORY_LABELS[item.category]}
                        </Badge>
                        <Badge
                          variant={item.isConfirmed ? "default" : "outline"}
                        >
                          {item.isConfirmed ? "Confirmado" : "Pendente"}
                        </Badge>
                        <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{formatIsoDate(item.dayDate)}</span>
                        </span>
                        {timeWindow ? (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{timeWindow}</span>
                          </span>
                        ) : null}
                      </div>

                      <h3 className="font-medium text-foreground">
                        {item.title}
                      </h3>

                      {item.notes ? (
                        <p className="text-xs text-muted-foreground">
                          {item.notes}
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {item.locationName ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{item.locationName}</span>
                          </span>
                        ) : null}
                        {item.bookingCode ? (
                          <span className="inline-flex items-center gap-1">
                            <Ticket
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span>Reserva: {item.bookingCode}</span>
                          </span>
                        ) : null}
                        {item.estimatedCostCents !== null ? (
                          <span className="font-medium text-foreground">
                            {formatCurrencyFromCents(
                              item.estimatedCostCents,
                              item.currency
                            )}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isItemBusy}
                        onClick={() => handleToggleConfirmed(item)}
                      >
                        {isItemBusy ? (
                          <Spinner data-icon="inline-start" />
                        ) : item.isConfirmed ? (
                          <CheckCircle2 data-icon="inline-start" />
                        ) : (
                          <Circle data-icon="inline-start" />
                        )}
                        <span>
                          {item.isConfirmed ? "Confirmado" : "Confirmar"}
                        </span>
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={isItemBusy}
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Remover ${item.title} do roteiro`}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Calendar aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Seu roteiro está vazio</EmptyTitle>
              <EmptyDescription>
                Adicione voos, hospedagens, restaurantes e atividades para
                estruturar os dias da sua viagem.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus data-icon="inline-start" />
                <span>Adicionar primeiro item</span>
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>

      <ItineraryItemDialog
        tripId={tripId}
        defaultDayDate={defaultDayDate}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </>
  )
}
