import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function LoginCardSkeleton() {
  return (
    <Card className="w-full max-w-md" aria-busy="true" aria-label="Carregando acesso">
      <CardHeader className="flex flex-col items-center gap-2">
        <Skeleton className="size-11 rounded-xl" />
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-4 w-72" />
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Skeleton className="h-9 w-full rounded-lg" />
        <Skeleton className="h-4 w-56 self-center" />
      </CardContent>
      <CardFooter className="justify-center">
        <Skeleton className="h-7 w-44" />
      </CardFooter>
    </Card>
  )
}
