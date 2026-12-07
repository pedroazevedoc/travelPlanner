import type { ReactNode } from "react"

import { AppHeader } from "@/components/app-header"

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <AppHeader />
      <main className="mx-auto flex w-full max-w-[1232px] flex-1 flex-col px-5 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  )
}
