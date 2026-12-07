import Link from "next/link"
import { Compass, ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export interface CartEmptyStateProps {
  onExplore: () => void
}

export function CartEmptyState({ onExplore }: CartEmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col justify-center p-4">
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <ShoppingBag aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Seu carrinho está vazio</EmptyTitle>
          <EmptyDescription>
            Adicione destinos, hospedagens ou experiências para montar o seu
            roteiro de viagem.
          </EmptyDescription>
        </EmptyHeader>

        <EmptyContent>
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/#destinos" onClick={onExplore} />}
          >
            <Compass data-icon="inline-start" />
            <span>Explorar destinos</span>
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
