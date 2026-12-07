import { Suspense } from "react"
import type { Metadata } from "next"

import { AppHeader } from "@/components/app-header"
import { AppSidebar } from "@/components/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { ProfileContent } from "./_components/profile-content"
import { ProfileSkeleton } from "./_components/profile-skeleton"

export const metadata: Metadata = {
  title: "Meu Perfil | Planejador de Viagens",
  description:
    "Gerencie seus dados de conta, moeda padrão e preferências no Planejador de Viagens.",
}

export default function ProfilePage() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader currentPage="Meu perfil" />
        <main className="flex flex-1 flex-col p-4 sm:p-6">
          <Suspense fallback={<ProfileSkeleton />}>
            <ProfileContent />
          </Suspense>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
