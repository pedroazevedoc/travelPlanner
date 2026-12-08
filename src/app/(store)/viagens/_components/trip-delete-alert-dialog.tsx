"use client"

import { useTransition } from "react"
import { Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { deleteTripAction } from "../actions/trip-actions"

export interface TripDeleteAlertDialogProps {
  tripId: string
  tripTitle: string
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}

export function TripDeleteAlertDialog({
  tripId,
  tripTitle,
  isOpen,
  onOpenChange,
  onDeleted,
}: TripDeleteAlertDialogProps) {
  const [isPending, startTransition] = useTransition()

  const handleConfirmDelete = () => {
    startTransition(async () => {
      const result = await deleteTripAction(tripId)

      if (!result.ok) {
        toast.add({
          type: "error",
          title: "Erro ao excluir viagem",
          description: result.message,
        })
        return
      }

      toast.add({
        type: "info",
        title: "Viagem excluída",
        description: result.message,
      })
      onOpenChange(false)
      onDeleted?.()
    })
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir esta viagem?</AlertDialogTitle>
          <AlertDialogDescription>
            A viagem <strong>{tripTitle}</strong> e todos os seus itens de
            roteiro, checklist e despesas serão removidos permanentemente. Esta
            ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={handleConfirmDelete}
          >
            {isPending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Trash2 data-icon="inline-start" />
            )}
            <span>{isPending ? "Excluindo..." : "Excluir viagem"}</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
