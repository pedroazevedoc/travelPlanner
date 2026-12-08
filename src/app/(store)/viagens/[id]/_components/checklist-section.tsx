"use client"

import { useOptimistic, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { ListChecks, Plus, Trash2 } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import {
  checklistItemFormSchema,
  type ChecklistItemFormValues,
  type ParsedChecklistItemFormValues,
} from "@/lib/trips/trip-schemas"
import { cn } from "@/lib/utils"
import {
  addChecklistItemAction,
  deleteChecklistItemAction,
  toggleChecklistItemAction,
} from "../actions/checklist-actions"
import type { TripChecklistItemData } from "../data-access/get-trip-detail"

type OptimisticChecklistAction =
  | { type: "toggle"; itemId: string; isCompleted: boolean }
  | { type: "delete"; itemId: string }

export interface ChecklistSectionProps {
  tripId: string
  items: readonly TripChecklistItemData[]
}

export function ChecklistSection({ tripId, items }: ChecklistSectionProps) {
  const [isAdding, startAddTransition] = useTransition()
  const [isMutating, startMutateTransition] = useTransition()
  const [optimisticItems, dispatchOptimistic] = useOptimistic<
    readonly TripChecklistItemData[],
    OptimisticChecklistAction
  >(items, (current, action) => {
    if (action.type === "delete") {
      return current.filter((item) => item.id !== action.itemId)
    }
    return current.map((item) =>
      item.id === action.itemId
        ? { ...item, isCompleted: action.isCompleted }
        : item
    )
  })

  const form = useForm<
    ChecklistItemFormValues,
    unknown,
    ParsedChecklistItemFormValues
  >({
    resolver: zodResolver(checklistItemFormSchema),
    defaultValues: {
      title: "",
      group: "",
    },
  })

  const completedCount = optimisticItems.filter(
    (item) => item.isCompleted
  ).length
  const totalCount = optimisticItems.length
  const completionPercentage =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const handleAddSubmit = form.handleSubmit((values) => {
    startAddTransition(async () => {
      const result = await addChecklistItemAction(tripId, values)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Erro ao adicionar tarefa",
          description: result.message,
        })
        return
      }

      form.reset({ title: "", group: "" })
      toast.add({
        type: "success",
        title: "Tarefa adicionada",
        description: result.message,
      })
    })
  })

  const handleToggleItem = (itemId: string, nextCompleted: boolean) => {
    startMutateTransition(async () => {
      dispatchOptimistic({
        type: "toggle",
        itemId,
        isCompleted: nextCompleted,
      })
      const result = await toggleChecklistItemAction(
        tripId,
        itemId,
        nextCompleted
      )

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Erro ao atualizar tarefa",
          description: result.message,
        })
      }
    })
  }

  const handleDeleteItem = (itemId: string) => {
    startMutateTransition(async () => {
      dispatchOptimistic({ type: "delete", itemId })
      const result = await deleteChecklistItemAction(tripId, itemId)

      toast.add({
        type: result.ok ? "info" : "error",
        title: result.ok ? "Tarefa removida" : "Erro ao remover",
        description: result.message,
      })
    })
  }

  const { errors } = form.formState

  return (
    <div className="flex flex-col gap-5">
      <Card size="sm">
        <CardContent className="flex flex-col gap-4">
          <Progress value={completionPercentage}>
            <ProgressLabel>
              Progresso do checklist ({completedCount}/{totalCount})
            </ProgressLabel>
            <ProgressValue />
          </Progress>

          <form
            onSubmit={handleAddSubmit}
            className="flex flex-col gap-3 sm:flex-row sm:items-start"
          >
            <FieldGroup className="flex-1 sm:flex-row sm:gap-3">
              <Field
                data-invalid={Boolean(errors.title) || undefined}
                className="flex-1"
              >
                <FieldLabel htmlFor="checklist-title" className="sr-only">
                  Nova tarefa
                </FieldLabel>
                <Input
                  id="checklist-title"
                  placeholder="Ex.: Conferir passaporte e seguro viagem..."
                  aria-invalid={Boolean(errors.title) || undefined}
                  disabled={isAdding}
                  {...form.register("title")}
                />
                {errors.title ? (
                  <FieldError>{errors.title.message}</FieldError>
                ) : null}
              </Field>

              <Field className="sm:w-44">
                <FieldLabel htmlFor="checklist-group" className="sr-only">
                  Grupo (opcional)
                </FieldLabel>
                <Input
                  id="checklist-group"
                  placeholder="Grupo (ex.: Bagagem)"
                  disabled={isAdding}
                  {...form.register("group")}
                />
              </Field>
            </FieldGroup>

            <Button type="submit" disabled={isAdding} className="sm:shrink-0">
              {isAdding ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <Plus data-icon="inline-start" />
              )}
              <span>Adicionar</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      {optimisticItems.length > 0 ? (
        <div className="flex flex-col gap-2">
          {optimisticItems.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-card-foreground"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <Checkbox
                  checked={item.isCompleted}
                  disabled={isMutating}
                  onCheckedChange={(checked) =>
                    handleToggleItem(item.id, Boolean(checked))
                  }
                />
                <span
                  className={cn(
                    "truncate text-sm",
                    item.isCompleted
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  )}
                >
                  {item.title}
                </span>
                {item.group ? (
                  <Badge variant="outline" className="shrink-0">
                    {item.group}
                  </Badge>
                ) : null}
              </label>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={isMutating}
                onClick={() => handleDeleteItem(item.id)}
                aria-label={`Remover tarefa ${item.title}`}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ListChecks aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>Nenhuma tarefa no checklist</EmptyTitle>
            <EmptyDescription>
              Adicione itens de bagagem, documentos ou check-ins acima para não
              esquecer nada antes do embarque.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
