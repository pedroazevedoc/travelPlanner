import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function ExploreSkeleton() {
  return (
    <div
      className="flex w-full flex-col gap-6"
      aria-busy="true"
      aria-label="Carregando catálogo de viagens"
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-9 flex-1 rounded-lg" />
        <Skeleton className="h-9 w-full rounded-lg sm:w-52" />
      </div>

      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-7 w-24 rounded-lg" />
        ))}
      </div>

      <Skeleton className="h-64 w-full rounded-xl" />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="pt-0">
            <Skeleton className="aspect-16/10 w-full rounded-none" />
            <CardHeader className="flex flex-col gap-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-5 w-28 self-end" />
            </CardContent>
            <CardFooter className="gap-2">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-7 flex-1" />
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
