import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function TripDetailSkeleton() {
  return (
    <div
      className="flex w-full flex-col gap-6"
      aria-busy="true"
      aria-label="Carregando detalhes da viagem"
    >
      <Skeleton className="h-7 w-44" />

      <Card className="overflow-hidden pt-0">
        <Skeleton className="h-44 w-full rounded-none sm:h-56" />
        <CardContent className="flex flex-col gap-3 pt-5">
          <Skeleton className="h-4 w-72" />
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-4 w-full max-w-2xl" />
        </CardContent>
      </Card>

      <Skeleton className="h-9 w-80 rounded-lg" />

      <div className="flex flex-col gap-3">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    </div>
  )
}
