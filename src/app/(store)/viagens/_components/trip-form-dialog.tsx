"use client"

import { useEffect, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { PlaneTakeoff, Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { CURRENCY_OPTIONS } from "@/lib/travel-item-validation"
import { TRIP_STATUS_SELECT_OPTIONS } from "@/lib/trips/trip-constants"
import {
  formatCentsToMoneyInput,
  tripFormSchema,
  type ParsedTripFormValues,
  type TripFormValues,
} from "@/lib/trips/trip-schemas"
import { createTripAction, updateTripAction } from "../actions/trip-actions"
import type { UserTripSummary } from "../data-access/get-user-trips"

function getRelativeIsoDate(daysFromToday: number): string {
  const target = new Date()
  target.setDate(target.getDate() + daysFromToday)
  const year = target.getFullYear()
  const month = String(target.getMonth() + 1).padStart(2, "0")
  const day = String(target.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function buildDefaultValues(trip?: UserTripSummary | null): TripFormValues {
  if (trip) {
    return {
      title: trip.title,
      destinationName: trip.destination.name,
      destinationCity: trip.destination.city ?? "",
      destinationCountry: trip.destination.country ?? "",
      startDate: trip.startDate,
      endDate: trip.endDate,
      status: trip.status,
      budgetAmount: formatCentsToMoneyInput(trip.budgetCents),
      currency: trip.currency,
      description: trip.description ?? "",
      coverImageUrl: trip.coverImageUrl ?? "",
    }
  }

  return {
    title: "",
    destinationName: "",
    destinationCity: "",
    destinationCountry: "",
    startDate: getRelativeIsoDate(14),
    endDate: getRelativeIsoDate(19),
    status: "planning",
    budgetAmount: "",
    currency: "BRL",
    description: "",
    coverImageUrl: "",
  }
}

export interface TripFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  trip?: UserTripSummary | null
}

export function TripFormDialog({
  isOpen,
  onOpenChange,
  trip = null,
}: TripFormDialogProps) {
  const isEditing = Boolean(trip)
  const [isPending, startTransition] = useTransition()

  const form = useForm<TripFormValues, unknown, ParsedTripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: buildDefaultValues(trip),
  })

  useEffect(() => {
    if (!isOpen) return
    form.reset(buildDefaultValues(trip))
  }, [form, isOpen, trip])

  const handleSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = trip
        ? await updateTripAction(trip.id, values)
        : await createTripAction(values)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: isEditing
            ? "Erro ao atualizar viagem"
            : "Erro ao criar viagem",
          description: result.message,
        })
        return
      }

      toast.add({
        type: "success",
        title: isEditing ? "Viagem atualizada" : "Viagem criada",
        description: result.message,
      })
      onOpenChange(false)
    })
  })

  const { errors } = form.formState

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Editar viagem" : "Nova viagem"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Atualize as datas, destino, orçamento ou status da sua viagem."
              : "Cadastre uma nova viagem para organizar roteiro, checklist e despesas."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.title) || undefined}>
              <FieldLabel htmlFor="trip-form-title">Título da viagem</FieldLabel>
              <Input
                id="trip-form-title"
                placeholder="Ex.: Roteiro de Outono em Lisboa"
                aria-invalid={Boolean(errors.title) || undefined}
                disabled={isPending}
                {...form.register("title")}
              />
              {errors.title ? (
                <FieldError>{errors.title.message}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(errors.destinationName) || undefined}>
              <FieldLabel htmlFor="trip-form-destination">
                Destino principal
              </FieldLabel>
              <Input
                id="trip-form-destination"
                placeholder="Ex.: Lisboa, Portugal"
                aria-invalid={Boolean(errors.destinationName) || undefined}
                disabled={isPending}
                {...form.register("destinationName")}
              />
              {errors.destinationName ? (
                <FieldError>{errors.destinationName.message}</FieldError>
              ) : null}
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.startDate) || undefined}>
                <FieldLabel htmlFor="trip-form-start">Data de início</FieldLabel>
                <Input
                  id="trip-form-start"
                  type="date"
                  aria-invalid={Boolean(errors.startDate) || undefined}
                  disabled={isPending}
                  {...form.register("startDate")}
                />
                {errors.startDate ? (
                  <FieldError>{errors.startDate.message}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.endDate) || undefined}>
                <FieldLabel htmlFor="trip-form-end">Data de término</FieldLabel>
                <Input
                  id="trip-form-end"
                  type="date"
                  aria-invalid={Boolean(errors.endDate) || undefined}
                  disabled={isPending}
                  {...form.register("endDate")}
                />
                {errors.endDate ? (
                  <FieldError>{errors.endDate.message}</FieldError>
                ) : null}
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="trip-form-status">Status</FieldLabel>
                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Select
                      items={TRIP_STATUS_SELECT_OPTIONS}
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                      disabled={isPending}
                    >
                      <SelectTrigger id="trip-form-status" className="w-full">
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
                  )}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="trip-form-currency">Moeda</FieldLabel>
                <Controller
                  control={form.control}
                  name="currency"
                  render={({ field }) => (
                    <Select
                      items={CURRENCY_OPTIONS}
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                      disabled={isPending}
                    >
                      <SelectTrigger id="trip-form-currency" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} side="bottom">
                        <SelectGroup>
                          {CURRENCY_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  )}
                />
              </Field>
            </div>

            <Field data-invalid={Boolean(errors.budgetAmount) || undefined}>
              <FieldLabel htmlFor="trip-form-budget">
                Orçamento estimado (opcional)
              </FieldLabel>
              <Input
                id="trip-form-budget"
                placeholder="Ex.: 4500,00"
                aria-invalid={Boolean(errors.budgetAmount) || undefined}
                disabled={isPending}
                {...form.register("budgetAmount")}
              />
              {errors.budgetAmount ? (
                <FieldError>{errors.budgetAmount.message}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(errors.description) || undefined}>
              <FieldLabel htmlFor="trip-form-description">
                Observações (opcional)
              </FieldLabel>
              <Textarea
                id="trip-form-description"
                rows={3}
                placeholder="Detalhes importantes, objetivos da viagem ou lembretes..."
                aria-invalid={Boolean(errors.description) || undefined}
                disabled={isPending}
                {...form.register("description")}
              />
              {errors.description ? (
                <FieldError>{errors.description.message}</FieldError>
              ) : null}
            </Field>
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Spinner data-icon="inline-start" />
              ) : isEditing ? (
                <Save data-icon="inline-start" />
              ) : (
                <PlaneTakeoff data-icon="inline-start" />
              )}
              <span>
                {isPending
                  ? "Salvando..."
                  : isEditing
                    ? "Salvar alterações"
                    : "Criar viagem"}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
