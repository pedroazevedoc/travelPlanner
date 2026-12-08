"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { formatCurrencyFromCents } from "@/lib/formatters"
import {
  TRIP_STATUS_META,
  TRIP_STATUS_SELECT_OPTIONS,
  calculateTripDays,
  formatIsoDateRange,
  type TripStatusValue,
} from "@/lib/trips/trip-constants"
import { updateTripStatusAction } from "../../actions/trip-actions"
import { TripDeleteAlertDialog } from "../../_components/trip-delete-alert-dialog"
import { TripFormDialog } from "../../_components/trip-form-dialog"
import type { UserTripSummary } from "../../data-access/get-user-trips"
import type { TripDetailData } from "../data-access/get-trip-detail"

export interface TripDetailHeaderProps {
  trip: TripDetailData
}

export function TripDetailHeader({ trip }: TripDetailHeaderProps) {
  const router = useRouter()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isUpdatingStatus, startStatusTransition] = useTransition()

  const statusMeta = TRIP_STATUS_META[trip.status]
  const durationDays = calculateTripDays(trip.startDate, trip.endDate)

  const tripSummaryForDialog: UserTripSummary = {
    id: trip.id,
    title: trip.title,
    description: trip.description,
    coverImageUrl: trip.coverImageUrl,
    destination: trip.destination,
    startDate: trip.startDate,
    endDate: trip.endDate,
    status: trip.status,
    budgetCents: trip.budgetCents,
    currency: trip.currency,
    itineraryCount: trip.itineraryItems.length,
    checklistTotal: trip.checklistItems.length,
    checklistCompleted: trip.checklistItems.filter((item) => item.isCompleted)
      .length,
  }

  const handleStatusChange = (nextStatus: TripStatusValue | null) => {
    if (!nextStatus || nextStatus === trip.status) return

    startStatusTransition(async () => {
      const result = await updateTripStatusAction({
        tripId: trip.id,
        status: nextStatus,
      })

      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Status atualizado" : "Erro ao atualizar status",
        description: result.message,
      })
    })
  }

  const handleDeleted = () => {
    router.push("/viagens")
    router.refresh()
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/viagens" />}
          >
            <ArrowLeft data-icon="inline-start" />
            <span>Voltar para Minhas viagens</span>
          </Button>
        </div>

        <Card className="overflow-hidden pt-0">
          {trip.coverImageUrl ? (
            <div className="relative h-44 w-full bg-muted sm:h-56">
              <Image
                src={trip.coverImageUrl}
                alt={trip.title}
                fill
                priority
                sizes="(max-width: 1232px) 100vw, 1232px"
                className="object-cover"
              />
            </div>
          ) : null}

          <CardContent className="flex flex-col gap-4 pt-5">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={statusMeta.badgeVariant}>
                    {statusMeta.label}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>{trip.destination.name}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar
                      className="size-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {formatIsoDateRange(trip.startDate, trip.endDate)} (
                      {durationDays} {durationDays === 1 ? "dia" : "dias"})
                    </span>
                  </span>
                  {trip.budgetCents !== null ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                      <Wallet
                        className="size-3.5 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <span>
                        Orçamento:{" "}
                        {formatCurrencyFromCents(
                          trip.budgetCents,
                          trip.currency
                        )}
                      </span>
                    </span>
                  ) : null}
                </div>

                <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {trip.title}
                </h1>

                {trip.description ? (
                  <p className="max-w-3xl text-sm text-muted-foreground">
                    {trip.description}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="w-44">
                  <Select
                    items={TRIP_STATUS_SELECT_OPTIONS}
                    value={trip.status}
                    onValueChange={handleStatusChange}
                    disabled={isUpdatingStatus}
                  >
                    <SelectTrigger
                      aria-label="Status da viagem"
                      className="w-full"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} side="bottom">
                      <SelectGroup>
                        {TRIP_STATUS_SELECT_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditOpen(true)}
                >
                  <Pencil data-icon="inline-start" />
                  <span>Editar</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setIsDeleteOpen(true)}
                  aria-label="Excluir viagem"
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <TripFormDialog
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
        trip={tripSummaryForDialog}
      />

      <TripDeleteAlertDialog
        tripId={trip.id}
        tripTitle={trip.title}
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={handleDeleted}
      />
    </>
  )
}
