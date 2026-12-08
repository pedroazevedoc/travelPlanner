"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Calendar,
  Check,
  Compass,
  ListChecks,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
  Wallet,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { formatCurrencyFromCents } from "@/lib/formatters"
import {
  TRIP_STATUSES,
  TRIP_STATUS_META,
  calculateTripDays,
  formatIsoDateRange,
  type TripStatusValue,
} from "@/lib/trips/trip-constants"
import { updateTripStatusAction } from "../actions/trip-actions"
import type { UserTripSummary } from "../data-access/get-user-trips"
import { TripDeleteAlertDialog } from "./trip-delete-alert-dialog"
import { TripFormDialog } from "./trip-form-dialog"

export interface TripCardProps {
  trip: UserTripSummary
}

export function TripCard({ trip }: TripCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isUpdatingStatus, startStatusTransition] = useTransition()

  const statusMeta = TRIP_STATUS_META[trip.status]
  const durationDays = calculateTripDays(trip.startDate, trip.endDate)
  const checklistPercentage =
    trip.checklistTotal > 0
      ? Math.round((trip.checklistCompleted / trip.checklistTotal) * 100)
      : 0

  const handleStatusChange = (nextStatus: TripStatusValue) => {
    if (nextStatus === trip.status) return

    startStatusTransition(async () => {
      const result = await updateTripStatusAction({
        tripId: trip.id,
        status: nextStatus,
      })

      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? "Status atualizado" : "Erro ao alterar status",
        description: result.message,
      })
    })
  }

  return (
    <>
      <Card className="pt-0">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
          {trip.coverImageUrl ? (
            <Image
              src={trip.coverImageUrl}
              alt={trip.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">
              <Compass className="size-8 text-primary/70" aria-hidden="true" />
              <span className="text-xs font-medium">
                {trip.destination.name}
              </span>
            </div>
          )}

          <div className="absolute top-3 left-3">
            <Badge variant={statusMeta.badgeVariant}>{statusMeta.label}</Badge>
          </div>

          <div className="absolute top-3 right-3">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    disabled={isUpdatingStatus}
                    className="rounded-full"
                    aria-label={`Ações da viagem ${trip.title}`}
                  />
                }
              >
                {isUpdatingStatus ? (
                  <Spinner />
                ) : (
                  <MoreHorizontal aria-hidden="true" />
                )}
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Alterar status</DropdownMenuLabel>
                  {TRIP_STATUSES.map((statusOption) => (
                    <DropdownMenuItem
                      key={statusOption}
                      onClick={() => handleStatusChange(statusOption)}
                    >
                      <span className="flex-1">
                        {TRIP_STATUS_META[statusOption].label}
                      </span>
                      {trip.status === statusOption ? (
                        <Check aria-hidden="true" />
                      ) : null}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
                    <Pencil aria-hidden="true" />
                    <span>Editar detalhes</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setIsDeleteOpen(true)}
                  >
                    <Trash2 aria-hidden="true" />
                    <span>Excluir viagem</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <CardHeader>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{trip.destination.name}</span>
            </span>
            <span className="shrink-0">
              {durationDays} {durationDays === 1 ? "dia" : "dias"}
            </span>
          </div>

          <CardTitle className="line-clamp-1">{trip.title}</CardTitle>
          {trip.description ? (
            <CardDescription className="line-clamp-2">
              {trip.description}
            </CardDescription>
          ) : null}
        </CardHeader>

        <CardContent className="flex flex-1 flex-col justify-between gap-3">
          <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{formatIsoDateRange(trip.startDate, trip.endDate)}</span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <ListChecks className="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {trip.itineraryCount}{" "}
                  {trip.itineraryCount === 1
                    ? "item no roteiro"
                    : "itens no roteiro"}
                </span>
              </span>

              {trip.budgetCents !== null ? (
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Wallet className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {formatCurrencyFromCents(trip.budgetCents, trip.currency)}
                  </span>
                </span>
              ) : null}
            </div>
          </div>

          {trip.checklistTotal > 0 ? (
            <Progress value={checklistPercentage} className="gap-1.5">
              <ProgressLabel className="text-xs font-normal text-muted-foreground">
                Checklist ({trip.checklistCompleted}/{trip.checklistTotal})
              </ProgressLabel>
              <ProgressValue className="text-xs" />
            </Progress>
          ) : null}
        </CardContent>

        <CardFooter className="gap-2">
          <Button
            size="sm"
            nativeButton={false}
            render={<Link href={`/viagens/${trip.id}`} />}
            className="w-full"
          >
            <span>Abrir roteiro</span>
            <ArrowRight data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>

      <TripFormDialog
        isOpen={isEditOpen}
        onOpenChange={setIsEditOpen}
        trip={trip}
      />

      <TripDeleteAlertDialog
        tripId={trip.id}
        tripTitle={trip.title}
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
      />
    </>
  )
}
