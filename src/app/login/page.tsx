import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Compass } from "lucide-react"

import { ModeToggle } from "@/components/mode-toggle"
import { LoginCardSkeleton } from "./_components/login-card-skeleton"
import {
  LoginSessionGate,
  type LoginSearchParams,
} from "./_components/login-session-gate"

export const metadata: Metadata = {
  title: "Entrar | Planejador de Viagens",
  description:
    "Acesse sua conta no Planejador de Viagens com o Google para organizar roteiros, favoritos e reservas.",
}

export interface LoginPageProps {
  searchParams: Promise<LoginSearchParams>
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-bold tracking-tight text-foreground transition-opacity hover:opacity-90"
          >
            <Compass className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span>Planejador de Viagens</span>
          </Link>
          <ModeToggle />
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <Suspense fallback={<LoginCardSkeleton />}>
          <LoginSessionGate searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  )
}
