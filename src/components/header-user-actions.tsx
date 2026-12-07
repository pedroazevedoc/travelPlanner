import { CartSheet } from "@/components/cart-sheet"
import { ModeToggle } from "@/components/mode-toggle"
import { ProfileSheet } from "@/components/profile-sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { getAuthenticatedUser } from "@/lib/get-authenticated-user"
import { getUserHeaderSummary } from "@/services/cart/cart-dal"

export function HeaderUserActionsSkeleton() {
  return (
    <div className="flex items-center gap-2" aria-busy="true">
      <Skeleton className="size-8 rounded-lg" />
      <ModeToggle />
      <Skeleton className="size-8 rounded-full" />
    </div>
  )
}

export async function HeaderUserActions() {
  const user = await getAuthenticatedUser()
  const summary = user
    ? await getUserHeaderSummary(user.id)
    : { cartItems: [], favoritesCount: 0 }

  return (
    <div className="flex items-center gap-2">
      <CartSheet initialItems={summary.cartItems} />
      <ModeToggle />
      <ProfileSheet favoritesCount={summary.favoritesCount} />
    </div>
  )
}
