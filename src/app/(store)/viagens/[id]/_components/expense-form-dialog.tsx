"use client"

import { useEffect, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import { Plus } from "lucide-react"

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
import {
  CURRENCY_OPTIONS,
  type SupportedCurrency,
} from "@/lib/travel-item-validation"
import { EXPENSE_CATEGORY_OPTIONS } from "@/lib/trips/trip-constants"
import {
  expenseFormSchema,
  type ExpenseFormValues,
  type ParsedExpenseFormValues,
} from "@/lib/trips/trip-schemas"
import { addExpenseAction } from "../actions/expense-actions"

export interface ExpenseFormDialogProps {
  tripId: string
  defaultCurrency: SupportedCurrency
  defaultSpentAt: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function ExpenseFormDialog({
  tripId,
  defaultCurrency,
  defaultSpentAt,
  isOpen,
  onOpenChange,
}: ExpenseFormDialogProps) {
  const [isPending, startTransition] = useTransition()

  const form = useForm<ExpenseFormValues, unknown, ParsedExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      title: "",
      category: "food",
      amount: "",
      currency: defaultCurrency,
      spentAt: defaultSpentAt,
      notes: "",
    },
  })

  useEffect(() => {
    if (!isOpen) return
    form.reset({
      title: "",
      category: "food",
      amount: "",
      currency: defaultCurrency,
      spentAt: defaultSpentAt,
      notes: "",
    })
  }, [defaultCurrency, defaultSpentAt, form, isOpen])

  const handleSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await addExpenseAction(tripId, values)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Erro ao registrar despesa",
          description: result.message,
        })
        return
      }

      toast.add({
        type: "success",
        title: "Despesa registrada",
        description: result.message,
      })
      onOpenChange(false)
    })
  })

  const { errors } = form.formState

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar despesa</DialogTitle>
          <DialogDescription>
            Controle os gastos reais da viagem para acompanhar o orçamento
            planejado.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field data-invalid={Boolean(errors.title) || undefined}>
              <FieldLabel htmlFor="expense-title">Descrição</FieldLabel>
              <Input
                id="expense-title"
                placeholder="Ex.: Jantar em Trastevere"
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
                <FieldLabel htmlFor="expense-category">Categoria</FieldLabel>
                <Controller
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <Select
                      items={EXPENSE_CATEGORY_OPTIONS}
                      value={field.value}
                      onValueChange={(value) => {
                        if (value) field.onChange(value)
                      }}
                      disabled={isPending}
                    >
                      <SelectTrigger id="expense-category" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} side="bottom">
                        <SelectGroup>
                          {EXPENSE_CATEGORY_OPTIONS.map((option) => (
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

              <Field data-invalid={Boolean(errors.spentAt) || undefined}>
                <FieldLabel htmlFor="expense-date">Data</FieldLabel>
                <Input
                  id="expense-date"
                  type="date"
                  aria-invalid={Boolean(errors.spentAt) || undefined}
                  disabled={isPending}
                  {...form.register("spentAt")}
                />
                {errors.spentAt ? (
                  <FieldError>{errors.spentAt.message}</FieldError>
                ) : null}
              </Field>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field data-invalid={Boolean(errors.amount) || undefined}>
                <FieldLabel htmlFor="expense-amount">Valor</FieldLabel>
                <Input
                  id="expense-amount"
                  placeholder="Ex.: 180,00"
                  aria-invalid={Boolean(errors.amount) || undefined}
                  disabled={isPending}
                  {...form.register("amount")}
                />
                {errors.amount ? (
                  <FieldError>{errors.amount.message}</FieldError>
                ) : null}
              </Field>

              <Field>
                <FieldLabel htmlFor="expense-currency">Moeda</FieldLabel>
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
                      <SelectTrigger id="expense-currency" className="w-full">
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

            <Field>
              <FieldLabel htmlFor="expense-notes">
                Observações (opcional)
              </FieldLabel>
              <Textarea
                id="expense-notes"
                rows={2}
                placeholder="Forma de pagamento ou detalhe adicional..."
                disabled={isPending}
                {...form.register("notes")}
              />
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
              <span>{isPending ? "Registrando..." : "Registrar despesa"}</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
