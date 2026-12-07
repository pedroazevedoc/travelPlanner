import { Suspense } from "react"
import type { Metadata } from "next"

import { ProfileContent } from "./_components/profile-content"
import { ProfileSkeleton } from "./_components/profile-skeleton"

export const metadata: Metadata = {
  title: "Meu Perfil | Planejador de Viagens",
  description:
    "Gerencie seus dados de conta, moeda padrão e preferências no Planejador de Viagens.",
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent />
    </Suspense>
  )
}
