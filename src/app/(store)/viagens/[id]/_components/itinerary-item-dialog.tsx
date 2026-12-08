"use client"

import { useEffect, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
import { ITINERARY_CATEGORY_OPTIONS } from "@/lib/trips/trip-constants"
import {
  itineraryItemFormSchema,
  type ItineraryItemFormValues,
  type ParsedItineraryItemFormValues,
} from "@/lib/trips/trip-schemas"
import { addItineraryItemAction } from "../actions/itinerary-actions"

export interface ItineraryItemDialogProps {
  tripId: string
  defaultDayDate: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function ItineraryItemDialog({
  tripId,
  defaultDayDate,
  isOpen,
  onOpenChange,
}: ItineraryItemDialogProps) {
  const [isPending, startTransition] = useTransition()

  const form = useForm<
    ItineraryItemFormValues,
    unknown,
    ParsedItineraryItemFormValues
  >({
    resolver: zodResolver(itineraryItemFormSchema),
    defaultValues: {
      title: "",
      category: "activity",
      dayDate: defaultDayDate,
      startTime: "",
      endTime: "",
      locationName: "",
      bookingCode: "",
      estimatedCostAmount: "",
      notes: "",
      isConfirmed: false,
    },
  })

  useEffect(() => {
    if (!isOpen) return
    form.reset({
      title: "",
      category: "activity",
      dayDate: defaultDayDate,
      startTime: "",
      endTime: "",
      locationName: "",
      bookingCode: "",
      estimatedCostAmount: "",
      notes: "",
      isConfirmed: false,
    })
  }, [defaultDayDate, form, isOpen])

  const handleSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await addItineraryItemAction(tripId, values)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Erro ao adicionar item",
          description: result.message,
        })
        return
      }

      toast.add({
        type: "success",
        title: "Item adicionado",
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
          <DialogTitle>Adicionar item ao roteiro</DialogTitle>
          <DialogDescription>
            Registre voos, hospedagens, passeios, restaurantes ou transportes da
            sua viagem.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.title) || undefined}>
              <FieldLabel htmlFor="itinerary-title">Título</FieldLabel>
              <Input
                id="itinerary-title"
                placeholder="Ex.: Visita ao Templo Fushimi Inari"
                aria-invalid={Boolean(errors.title) || undefined}
                disabled={isPending}
                {...form.register("title")}
              />
              {errors.title ? (
                <FieldError>{errors.title.message}</FieldError>
              ) : null}
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="itinerary-category">Categoria</FieldLabel>
                <Controller
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      items={ITINERARY_CATEGORY_OPTIONS}
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                      disabled={isPending}
                    >
                      <SelectTrigger id="itinerary-category" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} side="bottom">
                        <SelectGroup>
                          {ITINERARY_CATEGORY_OPTIONS.map((option) => (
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

              <Field data-invalid={Boolean(errors.dayDate) || undefined}>
                <FieldLabel htmlFor="itinerary-date">Data</FieldLabel>
                <Input
                  id="itinerary-date"
                  type="date"
                  aria-invalid={Boolean(errors.dayDate) || undefined}
                  disabled={isPending}
                  {...form.register("dayDate")}
                />
                {errors.dayDate ? (
                  <FieldError>{errors.dayDate.message}</FieldError>
                ) : null}
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.startTime) || undefined}>
                <FieldLabel htmlFor="itinerary-start">
                  Horário início (opcional)
                </FieldLabel>
                <Input
                  id="itinerary-start"
                  type="time"
                  aria-invalid={Boolean(errors.startTime) || undefined}
                  disabled={isPending}
                  {...form.register("startTime")}
                />
                {errors.startTime ? (
                  <FieldError>{errors.startTime.message}</FieldError>
                ) : null}
              </Field>

              <Field data-invalid={Boolean(errors.endTime) || undefined}>
                <FieldLabel htmlFor="itinerary-end">
                  Horário término (opcional)
                </FieldLabel>
                <Input
                  id="itinerary-end"
                  type="time"
                  aria-invalid={Boolean(errors.endTime) || undefined}
                  disabled={isPending}
                  {...form.register("endTime")}
                />
                {errors.endTime ? (
                  <FieldError>{errors.endTime.message}</FieldError>
                ) : null}
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="itinerary-location">
                  Local (opcional)
                </FieldLabel>
                <Input
                  id="itinerary-location"
                  placeholder="Ex.: Bairro de Gion"
                  disabled={isPending}
                  {...form.register("locationName")}
                />
              </Field>

              <Field
                data-invalid={Boolean(errors.estimatedCostAmount) || undefined}
              >
                <FieldLabel htmlFor="itinerary-cost">
                  Custo estimado (opcional)
                </FieldLabel>
                <Input
                  id="itinerary-cost"
                  placeholder="Ex.: 250,00"
                  aria-invalid={
                    Boolean(errors.estimatedCostAmount) || undefined
                  }
                  disabled={isPending}
                  {...form.register("estimatedCostAmount")}
                />
                {errors.estimatedCostAmount ? (
                  <FieldError>{errors.estimatedCostAmount.message}</FieldError>
                ) : null}
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="itinerary-booking">
                Código da reserva (opcional)
              </FieldLabel>
              <Input
                id="itinerary-booking"
                placeholder="Ex.: ABC123"
                disabled={isPending}
                {...form.register("bookingCode")}
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="itinerary-notes">
                Observações (opcional)
              </FieldLabel>
              <Textarea
                id="itinerary-notes"
                rows={2}
                placeholder="Informações úteis, endereço ou instruções..."
                disabled={isPending}
                {...form.register("notes")}
              />
            </Field>

            <Field orientation="horizontal">
              <Controller
                control={form.control}
                name="isConfirmed"
                render={({ field }) => (
                  <Checkbox
                    id="itinerary-confirmed"
                    checked={Boolean(field.value)}
                    onCheckedChange={(checked) =>
                      field.onChange(Boolean(checked))
                    }
                    disabled={isPending}
                  />
                )}
              />
              <FieldLabel htmlFor="itinerary-confirmed" className="font-normal">
                Reserva já confirmada
              </FieldLabel>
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
              ) : (
                <Plus data-icon="inline-start" />
              )}
              <span>{isPending ? "Adicionando..." : "Adicionar item"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
