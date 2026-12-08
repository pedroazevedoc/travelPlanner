"use client"

import { useState, useTransition } from "react"
import { Calendar, Plus, Trash2, Wallet } from "lucide-react"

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
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { formatCurrencyFromCents } from "@/lib/formatters"
import type { SupportedCurrency } from "@/lib/travel-item-validation"
import {
  EXPENSE_CATEGORY_LABELS,
  formatIsoDate,
} from "@/lib/trips/trip-constants"
import { deleteExpenseAction } from "../actions/expense-actions"
import type { TripExpenseData } from "../data-access/get-trip-detail"
import { ExpenseFormDialog } from "./expense-form-dialog"

export interface ExpensesSectionProps {
  tripId: string
  budgetCents: number | null
  tripCurrency: SupportedCurrency
  defaultSpentAt: string
  expenses: readonly TripExpenseData[]
}

export function ExpensesSection({
  tripId,
  budgetCents,
  tripCurrency,
  defaultSpentAt,
  expenses,
}: ExpensesSectionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [removingId, setRemovingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const totalSpentCents = expenses.reduce(
    (accumulator, expense) => accumulator + expense.amountCents,
    0
  )

  const hasBudget = budgetCents !== null && budgetCents > 0
  const budgetUsedPercentage = hasBudget
    ? Math.min(100, Math.round((totalSpentCents / budgetCents) * 100))
    : 0
  const isOverBudget = hasBudget && totalSpentCents > budgetCents

  const handleDeleteExpense = (expenseId: string) => {
    setRemovingId(expenseId)
    startTransition(async () => {
      const result = await deleteExpenseAction(tripId, expenseId)
      setRemovingId(null)
      toast.add({
        type: result.ok ? "info" : "error",
        title: result.ok ? "Despesa removida" : "Erro ao remover",
        description: result.message,
      })
    })
  }

  return (
    <>
      <div className="flex flex-col gap-5">
        <Card size="sm">
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">
                  Total gasto registrado
                </span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xl font-semibold text-foreground">
                    {formatCurrencyFromCents(totalSpentCents, tripCurrency)}
                  </span>
                  {hasBudget ? (
                    <span className="text-xs text-muted-foreground">
                      de {formatCurrencyFromCents(budgetCents, tripCurrency)}{" "}
                      previstos
                    </span>
                  ) : null}
                  {isOverBudget ? (
                    <Badge variant="destructive">Acima do orçamento</Badge>
                  ) : null}
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus data-icon="inline-start" />
                <span>Registrar despesa</span>
              </Button>
            </div>

            {hasBudget ? (
              <Progress value={budgetUsedPercentage}>
                <ProgressLabel>Consumo do orçamento</ProgressLabel>
                <ProgressValue />
              </Progress>
            ) : null}
          </CardContent>
        </Card>

        {expenses.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {expenses.map((expense) => {
              const isItemRemoving = isPending && removingId === expense.id

              return (
                <div
                  key={expense.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-3.5 text-card-foreground"
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary">
                        {EXPENSE_CATEGORY_LABELS[expense.category]}
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{formatIsoDate(expense.spentAt)}</span>
                      </span>
                    </div>

                    <span className="font-medium text-foreground">
                      {expense.title}
                    </span>

                    {expense.notes ? (
                      <span className="text-xs text-muted-foreground">
                        {expense.notes}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-semibold text-foreground tabular-nums">
                      {formatCurrencyFromCents(
                        expense.amountCents,
                        expense.currency
                      )}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={isItemRemoving}
                      onClick={() => handleDeleteExpense(expense.id)}
                      aria-label={`Remover despesa ${expense.title}`}
                    >
                      {isItemRemoving ? (
                        <Spinner />
                      ) : (
                        <Trash2 aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Wallet aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Nenhuma despesa registrada</EmptyTitle>
              <EmptyDescription>
                Registre alimentação, transporte, ingressos e compras para
                acompanhar quanto já foi investido na viagem.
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
                <span>Registrar primeira despesa</span>
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </div>

      <ExpenseFormDialog
        tripId={tripId}
        defaultCurrency={tripCurrency}
        defaultSpentAt={defaultSpentAt}
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </>
  )
}
