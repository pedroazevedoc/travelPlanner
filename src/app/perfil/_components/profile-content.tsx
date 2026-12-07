import { redirect } from "next/navigation"

import { requireAuthenticatedUser } from "@/lib/get-authenticated-user"
import { getUserProfile } from "../data-access/get-user-profile"
import { ProfileAccountCard } from "./profile-account-card"
import { ProfilePreferencesForm } from "./profile-preferences-form"

export async function ProfileContent() {
  const sessionUser = await requireAuthenticatedUser("/perfil")
  const profile = await getUserProfile(sessionUser.id)

  if (!profile) {
    redirect("/login?callbackUrl=%2Fperfil")
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
          Meu perfil
        </h1>
        <p className="text-sm text-muted-foreground">
          Gerencie suas informações de conta Google e suas preferências padrão
          de planejamento.
        </p>
      </div>

      <ProfileAccountCard profile={profile} />

      <ProfilePreferencesForm
        initialName={profile.name ?? ""}
        email={profile.email}
        initialCurrency={profile.defaultCurrency}
      />
    </div>
  )
}
