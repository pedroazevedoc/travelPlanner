"use client"

import { useEffect, useTransition } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { PlaneTakeoff } from "lucide-react"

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
  FieldDescription,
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
import {
  CURRENCY_OPTIONS,
  isSupportedCurrency,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import {
  formatCentsToMoneyInput,
  tripFormSchema,
  type ParsedTripFormValues,
  type TripFormValues,
} from "@/lib/trips/trip-schemas"
import { createTripFromCartAction } from "@/services/trips/create-trip-from-cart-action"
import type { CartItem } from "./cart-types"

function getRelativeIsoDate(daysFromToday: number): string {
  const target = new Date()
  target.setDate(target.getDate() + daysFromToday)
  const year = target.getFullYear()
  const month = String(target.getMonth() + 1).padStart(2, "0")
  const day = String(target.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export interface CheckoutTripDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  items: readonly CartItem[]
  subtotalInCents: number
  primaryCurrency: string
  onSuccess: () => void
}

export function CheckoutTripDialog({
  isOpen,
  onOpenChange,
  items,
  subtotalInCents,
  primaryCurrency,
  onSuccess,
}: CheckoutTripDialogProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const safeCurrency: SupportedCurrency = isSupportedCurrency(primaryCurrency)
    ? primaryCurrency
    : "BRL"

  const firstItem = items[0]

  const form = useForm<TripFormValues, unknown, ParsedTripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: {
      title: firstItem ? `Viagem: ${firstItem.title}` : "Minha nova viagem",
      destinationName: firstItem?.title ?? "",
      destinationCity: "",
      destinationCountry: "",
      startDate: getRelativeIsoDate(14),
      endDate: getRelativeIsoDate(19),
      status: "planning",
      budgetAmount: formatCentsToMoneyInput(subtotalInCents),
      currency: safeCurrency,
      description: "",
      coverImageUrl: firstItem?.imageUrl ?? "",
    },
  })

  useEffect(() => {
    if (!isOpen) return

    form.reset({
      title: firstItem ? `Viagem: ${firstItem.title}` : "Minha nova viagem",
      destinationName: firstItem?.title ?? "",
      destinationCity: "",
      destinationCountry: "",
      startDate: getRelativeIsoDate(14),
      endDate: getRelativeIsoDate(19),
      status: "planning",
      budgetAmount: formatCentsToMoneyInput(subtotalInCents),
      currency: safeCurrency,
      description: "",
      coverImageUrl: firstItem?.imageUrl ?? "",
    })
  }, [firstItem, form, isOpen, safeCurrency, subtotalInCents])

  const handleSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await createTripFromCartAction(values)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Não foi possível finalizar",
          description: result.message,
        })
        return
      }

      toast.add({
        type: "success",
        title: "Viagem criada em planejamento",
        description: result.message,
      })

      onOpenChange(false)
      onSuccess()
      router.push(result.tripId ? `/viagens/${result.tripId}` : "/viagens")
      router.refresh()
    })
  })

  const { errors } = form.formState

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Transformar carrinho em viagem</DialogTitle>
          <DialogDescription>
            Defina as datas e os detalhes principais. Os {items.length}{" "}
            {items.length === 1 ? "item selecionado será" : "itens selecionados serão"}{" "}
            adicionados automaticamente ao roteiro da viagem com status{" "}
            <strong>Planejando</strong>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.title) || undefined}>
              <FieldLabel htmlFor="checkout-trip-title">
                Título da viagem
              </FieldLabel>
              <Input
                id="checkout-trip-title"
                placeholder="Ex.: Férias no Japão 2027"
                aria-invalid={Boolean(errors.title) || undefined}
                disabled={isPending}
                {...form.register("title")}
              />
              {errors.title ? (
                <FieldError>{errors.title.message}</FieldError>
              ) : null}
            </Field>

            <Field data-invalid={Boolean(errors.destinationName) || undefined}>
              <FieldLabel htmlFor="checkout-trip-destination">
                Destino principal
              </FieldLabel>
              <Input
                id="checkout-trip-destination"
                placeholder="Ex.: Kyoto, Japão"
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
                <FieldLabel htmlFor="checkout-trip-start">
                  Data de início
                </FieldLabel>
                <Input
                  id="checkout-trip-start"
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
                <FieldLabel htmlFor="checkout-trip-end">
                  Data de término
                </FieldLabel>
                <Input
                  id="checkout-trip-end"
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
              <Field data-invalid={Boolean(errors.budgetAmount) || undefined}>
                <FieldLabel htmlFor="checkout-trip-budget">
                  Orçamento estimado
                </FieldLabel>
                <Input
                  id="checkout-trip-budget"
                  placeholder="0,00"
                  aria-invalid={Boolean(errors.budgetAmount) || undefined}
                  disabled={isPending}
                  {...form.register("budgetAmount")}
                />
                {errors.budgetAmount ? (
                  <FieldError>{errors.budgetAmount.message}</FieldError>
                ) : (
                  <FieldDescription>
                    Pré-preenchido com o subtotal do carrinho.
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="checkout-trip-currency">Moeda</FieldLabel>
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
                      <SelectTrigger
                        id="checkout-trip-currency"
                        className="w-full"
                      >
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

            <Field data-invalid={Boolean(errors.description) || undefined}>
              <FieldLabel htmlFor="checkout-trip-notes">
                Observações (opcional)
              </FieldLabel>
              <Textarea
                id="checkout-trip-notes"
                rows={2}
                placeholder="Anotações sobre voos, companhia ou preferências..."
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
              ) : (
                <PlaneTakeoff data-icon="inline-start" />
              )}
              <span>{isPending ? "Criando viagem..." : "Criar viagem"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
