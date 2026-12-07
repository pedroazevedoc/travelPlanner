"use client"

import { useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type {
  CatalogCategoryFilter,
  CatalogSortOption,
} from "@/services/catalog/catalog-dal"

const CATEGORY_OPTIONS: readonly {
  value: CatalogCategoryFilter
  label: string
}[] = [
  { value: "all", label: "Todos" },
  { value: "package", label: "Pacotes" },
  { value: "destination", label: "Destinos" },
  { value: "accommodation", label: "Hospedagens" },
  { value: "activity", label: "Experiências" },
]

const SORT_OPTIONS: readonly {
  value: CatalogSortOption
  label: string
}[] = [
  { value: "featured", label: "Em destaque" },
  { value: "price-asc", label: "Menor preço" },
  { value: "price-desc", label: "Maior preço" },
  { value: "rating", label: "Melhor avaliação" },
]

export interface ExploreToolbarProps {
  initialQuery: string
  initialCategory: CatalogCategoryFilter
  initialSort: CatalogSortOption
  totalCount: number
}

export function ExploreToolbar({
  initialQuery,
  initialCategory,
  initialSort,
  totalCount,
}: ExploreToolbarProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [query, setQuery] = useState(initialQuery)
  const [isPending, startTransition] = useTransition()

  const updateUrlParams = (updates: {
    q?: string
    categoria?: CatalogCategoryFilter
    ordem?: CatalogSortOption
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

    if (updates.categoria !== undefined) {
      if (updates.categoria === "all") {
        nextParams.delete("categoria")
      } else {
        nextParams.set("categoria", updates.categoria)
      }
    }

    if (updates.ordem !== undefined) {
      if (updates.ordem === "featured") {
        nextParams.delete("ordem")
      } else {
        nextParams.set("ordem", updates.ordem)
      }
    }

    const queryString = nextParams.toString()
    const targetUrl = queryString ? `/explorar?${queryString}` : "/explorar"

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

  const handleCategoryChange = (nextValues: readonly string[]) => {
    const nextCategory = (nextValues[0] ?? "all") as CatalogCategoryFilter
    updateUrlParams({ categoria: nextCategory })
  }

  const handleSortChange = (nextSort: CatalogSortOption | null) => {
    if (nextSort) {
      updateUrlParams({ ordem: nextSort })
    }
  }

  return (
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
              placeholder="Buscar por cidade, país ou experiência..."
              aria-label="Buscar destinos e experiências"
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

        <div className="flex items-center gap-2 sm:w-52">
          <Select
            items={SORT_OPTIONS}
            value={initialSort}
            onValueChange={handleSortChange}
            disabled={isPending}
          >
            <SelectTrigger
              aria-label="Ordenar resultados"
              className="h-9 w-full"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} side="bottom">
              <SelectGroup>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ToggleGroup
          value={[initialCategory]}
          onValueChange={handleCategoryChange}
          variant="outline"
          size="sm"
          spacing={2}
          className="flex-wrap"
          aria-label="Filtrar por categoria"
        >
          {CATEGORY_OPTIONS.map((option) => (
            <ToggleGroupItem key={option.value} value={option.value}>
              {option.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <span className="text-xs text-muted-foreground">
          {totalCount}{" "}
          {totalCount === 1
            ? "opção disponível"
            : "opções disponíveis"}
        </span>
      </div>
    </div>
  )
}
