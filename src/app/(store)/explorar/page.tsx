import { Suspense } from "react"
import type { Metadata } from "next"

import {
  ExploreResults,
  type ExploreSearchParams,
} from "./_components/explore-results"
import { ExploreSkeleton } from "./_components/explore-skeleton"

export const metadata: Metadata = {
  title: "Explorar Viagens | Planejador de Viagens",
  description:
    "Descubra pacotes, destinos, hospedagens e experiências curadas pelo mundo, salve favoritos e monte seu carrinho.",
}

export interface ExplorePageProps {
  searchParams: Promise<ExploreSearchParams>
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Explorar destinos e experiências
        </h1>
        <p className="text-sm text-muted-foreground">
          Encontre pacotes, hospedagens e roteiros selecionados, favorite suas
          preferências ou adicione diretamente ao carrinho.
        </p>
      </section>

      <Suspense fallback={<ExploreSkeleton />}>
        <ExploreResults searchParams={searchParams} />
      </Suspense>
    </div>
  )
}
