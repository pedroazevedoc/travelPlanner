"use client"

import { useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Plus, Search, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  TRIP_STATUS_FILTER_OPTIONS,
  type TripStatusFilter,
} from "@/lib/trips/trip-constants"
import { TripFormDialog } from "./trip-form-dialog"

export interface TripsToolbarProps {
  initialQuery: string
  initialStatus: TripStatusFilter
  totalCount: number
}

export function TripsToolbar({
  initialQuery,
  initialStatus,
  totalCount,
}: TripsToolbarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(initialQuery)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [, startTransition] = useTransition()

  const updateUrlParams = (updates: {
    q?: string
    status?: TripStatusFilter
  }) => {
    const nextParams = new URLSearchParams(searchParams.toString())

    if (updates.q !== undefined) {
      const trimmed = updates.q.trim()
      if (trimmed) {
        nextParams.set("q", trimmed)
      } else {
        nextParams.delete("q")
      }
    }

    if (updates.status !== undefined) {
      if (updates.status === "all") {
        nextParams.delete("status")
      } else {
        nextParams.set("status", updates.status)
      }
    }

    const queryString = nextParams.toString()
    const targetUrl = queryString ? `/viagens?${queryString}` : "/viagens"

    startTransition(() => {
      router.replace(targetUrl, { scroll: false })
    })
  }

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    updateUrlParams({ q: query })
  }

  const handleClearSearch = () => {
    setQuery("")
    updateUrlParams({ q: "" })
  }

  const handleStatusChange = (nextValues: readonly string[]) => {
    const nextStatus = (nextValues[0] ?? "all") as TripStatusFilter
    updateUrlParams({ status: nextStatus })
  }

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="flex-1">
            <InputGroup className="h-9">
              <InputGroupAddon align="inline-start">
                <Search aria-hidden="true" />
              </InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por título ou destino da viagem..."
                aria-label="Buscar viagens"
              />
              {query ? (
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-xs"
                    onClick={handleClearSearch}
                    aria-label="Limpar busca"
                  >
                    <X aria-hidden="true" />
                  </InputGroupButton>
                </InputGroupAddon>
              ) : null}
            </InputGroup>
          </form>

          <Button
            type="button"
            size="lg"
            onClick={() => setIsCreateOpen(true)}
            className="sm:w-auto"
          >
            <Plus data-icon="inline-start" />
            <span>Nova viagem</span>
          </Button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <ToggleGroup
            value={[initialStatus]}
            onValueChange={handleStatusChange}
            variant="outline"
            size="sm"
            spacing={2}
            className="flex-wrap"
            aria-label="Filtrar viagens por status"
          >
            {TRIP_STATUS_FILTER_OPTIONS.map((option) => (
              <ToggleGroupItem key={option.value} value={option.value}>
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          <span className="text-xs text-muted-foreground">
            {totalCount} {totalCount === 1 ? "viagem exibida" : "viagens exibidas"}
          </span>
        </div>
      </div>

      <TripFormDialog isOpen={isCreateOpen} onOpenChange={setIsCreateOpen} />
    </>
  )
}
